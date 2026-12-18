// Replication runner: every enabled source side by side in one process, with one shared budget.
// VALIDATION HARNESS COPY (validation-b3/harness): the pilot's frozen runner with Deviation 3's crash-recovery reader
// (run.dev3.mjs) and one change: in question-major mode a profile may list passes per source (passes_by_source), so
// Claude Haiku can have runs A, B and C while Gemma has passes 1 and 2. The pilot's own run.mjs is unchanged.
//   node run.mjs --run-dir runs/<name> [--sources a,b] [--sets main,external] [--passes 1,2]
//                [--base URL] [--ollama URL] [--cap USD]
// --base and --ollama default to OpenRouter and the local Ollama. Any provider not on localhost needs
// APPROVED.json in this folder: the user's approval, with the cap and the sha256 of the frozen PLAN.md (README.md).
// A localhost --base (the mock provider in test/) needs none and costs nothing.
//
// Requests go through round 4's router, unchanged (lib/router@d43ebd0.mjs, sha256 af2785a2...), so they are
// built exactly as in round 4. The router is given a fetch that passes everything through and also records it.
// For each attempt, raw/<source>/<set>-pass<k>.jsonl.gz gets, append-only and fsynced:
//   start  - the full request: url, method, header names (never the key), and the body as sent;
//   first  - as soon as the first stream event arrives: the generation id, served model and host, so an attempt
//            cut off by a crash can still be found and billed;
//   end    - the outcome, every stream event as received, the full reply and full reasoning text, usage with
//            OpenRouter's cost, the generation id, the response status and headers, the finish reason, timings,
//            and both extractions from the full reply (v2 and round 4's pinned extractor).
// The answers file (results/<source>/<set>-pass<k>.json) holds each answer and a pointer to its raw record.
// Strict mode, as round 4: the pinned endpoint only, no fallback; the served model and host must match.
// Version check: the first answered call of every pass is looked up in OpenRouter's generation record, and the
// model named there must equal the config's version, or that source stops.
// Budget: each call reserves its worst case against the cap. Spend counts every billed attempt, and the check
// uses the larger of that and the key's usage. A budget stop stops every source.
// Pass 2 of any source starts only after every source has finished pass 1, and only if the projected total fits.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { createRouter, classify } from "./lib/router@d43ebd0.mjs";
import { extract as extractV2 } from "./lib/extract2.mjs";
import { extract as extractR4 } from "./lib/extract-r4.mjs";
import { writeJsonAtomic, appendGz, readGz, readJsonl, closeAll } from "./lib/logio.mjs";
import { confidence } from "./lib/confidence.mjs";
import { runProgram, programFrom, sandboxInfo } from "./lib/sandbox.mjs";
import { norm as norm2 } from "./lib/grade2.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const CONFIG = JSON.parse(fs.readFileSync(path.join(HERE, "config/sources.json"), "utf8"));
const RUN = arg("run-dir");
if (!RUN) { console.error("usage: node run.mjs --run-dir runs/<name> [--sources ...] [--sets ...] [--passes ...] [--base URL]"); process.exit(2); }
const BASE = (arg("base", "https://openrouter.ai/api/v1")).replace(/\/$/, ""), OLLAMA = (arg("ollama", "http://localhost:11434")).replace(/\/$/, "");
const isLocal = (u) => /^http:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/.test(u);
// Tests only: BACKOFF_SCALE shortens retry waits, and only against a localhost provider.
const SCALE = () => (isLocal(BASE) ? Number(process.env.BACKOFF_SCALE || 1) : 1);
// Per-source request: the open models get round 4's prompt and settings; the paid (Claude) arms get the same prompt
// plus a CONFIDENCE line, and their own settings (config/sources.json: "sent" adds or overrides, "unset" removes).
const ROUTER_FIELDS = new Set(["max_tokens", "temperature", "stream", "stream_options"]); // what the router itself sends
const systemOf = (src) => (src.system_prompt === "paid" ? CONFIG.paid_system_prompt : src.system_prompt === "program" ? CONFIG.program_system_prompt : CONFIG.system_prompt);
const sentOf = (src) => { const x = { ...CONFIG.defaults.sent, ...(src.sent || {}) }; for (const k of src.unset || []) delete x[k]; return x; };
const extraOf = (src) => Object.fromEntries(Object.entries(sentOf(src)).filter(([k]) => !ROUTER_FIELDS.has(k)));
const STOP_KINDS = new Set(["substituted", "unverified", "auth", "no_credits", "budget", "model_unavailable", "bad_request", "wrong_host", "version_changed", "digest_changed"]);
const OUTCOME = { rate_limited: "429", outage: "outage", no_credits: "no_credits", wrong_host: "wrong host", empty: "empty", substituted: "substituted", unverified: "unverified", model_unavailable: "model unavailable", auth: "auth", bad_request: "bad request", budget: "budget" };

// ---- profile ----
// --profile pilot: the sources, sets and passes come from config/sources.json "profiles" (an explicit --sources
// may only narrow them).
const PROFILE = arg("profile"), PROF = PROFILE ? CONFIG.profiles?.[PROFILE] : null;
if (PROFILE && !PROF) { console.error(`STOP: no profile "${PROFILE}" in config/sources.json`); process.exit(2); }

// ---- approval, key and cap ----
// Any provider not on localhost needs APPROVED.json. --approval <file> applies the same checks against the mock
// (tests only). The approval must: quote the user's words; name its scope (a profile, e.g. "pilot"), and this run
// must be that profile; hold the cap, counted on the key's TOTAL usage at OpenRouter, so spend before this run (round
// 4's) counts; and hold the sha256 of the frozen plan (--plan, default PLAN.md). If it gives
// min_prior_key_usage_usd, the key must already show at least that much usage, which proves it is the same key
// whose earlier spend the cap allows for.
let CAP, KEY, APPROVAL = null;
const approvalFile = arg("approval") || (isLocal(BASE) ? null : path.join(HERE, "APPROVED.json"));
if (approvalFile) {
  if (!fs.existsSync(approvalFile)) { console.error("STOP: a real provider needs APPROVED.json (the user's approval, scope, cap and frozen-plan hash). Nothing was sent."); process.exit(5); }
  const A = (APPROVAL = JSON.parse(fs.readFileSync(approvalFile, "utf8")));
  const planFile = path.join(HERE, arg("plan", "PLAN.md"));
  const planHash = fs.existsSync(planFile) ? crypto.createHash("sha256").update(fs.readFileSync(planFile)).digest("hex") : null;
  if (!planHash || A.plan_sha256 !== planHash) { console.error(`STOP: the plan changed since approval, or is missing (approved ${A.plan_sha256?.slice(0, 12)}, now ${planHash?.slice(0, 12) ?? "none"}). Nothing was sent.`); process.exit(5); }
  if (!A.user_words || !String(A.user_words).trim()) { console.error("STOP: APPROVED.json must quote the user's approval in their own words. Nothing was sent."); process.exit(5); }
  if (!A.scope) { console.error("STOP: APPROVED.json must name its scope (for example \"pilot\"). Nothing was sent."); process.exit(5); }
  if (A.scope !== PROFILE) { console.error(`STOP: the approval covers "${A.scope}" only; this run is ${PROFILE ? `"${PROFILE}"` : "not a profile run"}. Nothing was sent.`); process.exit(5); }
  if (!(A.cap_usd > 0)) { console.error("STOP: APPROVED.json has no cap. Nothing was sent."); process.exit(5); }
  CAP = Math.min(A.cap_usd, Number(arg("cap", A.cap_usd)));
  KEY = isLocal(BASE) ? "mock-key-not-a-secret" : process.env.OPENROUTER_API_KEY || (/^OPENROUTER_API_KEY=(.+)$/m.exec(fs.existsSync(path.join(HERE, ".env")) ? fs.readFileSync(path.join(HERE, ".env"), "utf8") : "")?.[1] || "").trim().replace(/^["']|["']$/g, "");
  if (!KEY) { console.error("STOP: no OPENROUTER_API_KEY. Nothing was sent."); process.exit(5); }
} else { CAP = Number(arg("cap", 1000)); KEY = "mock-key-not-a-secret"; }

// ---- files ----
const QDIR = path.join(RUN, "questions"), RES = path.join(RUN, "results"), RAW = path.join(RUN, "raw");
const LEDGER = path.join(RUN, "spend-ledger.jsonl"), CALLS = path.join(RUN, "calls.jsonl"), LOG = path.join(RUN, "run.log");
for (const d of [RES, RAW]) fs.mkdirSync(d, { recursive: true });
const say = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(LOG, l + "\n"); };
const questions = (set) => JSON.parse(fs.readFileSync(path.join(QDIR, `${set}.json`), "utf8"));
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const harness = { router_sha256: sha(path.join(HERE, "lib/router@d43ebd0.mjs")), config_sha256: sha(path.join(HERE, "config/sources.json")), run_sha256: sha(path.join(HERE, "run.mjs")), extract2_sha256: sha(path.join(HERE, "lib/extract2.mjs")) };

// ---- shared budget ----
const ctx = { spent: readJsonl(LEDGER).reduce((s, r) => s + (r.costUSD || 0), 0) + readJsonl(CALLS).filter((c) => c.outcome !== "ok" && c.outcome !== "no answer").reduce((s, c) => s + (c.billed_usd || 0), 0), reserved: 0, inflight: { total: 0 }, budgetStop: null, keyUsage: null, spentAtKeyRead: 0, keyReadAt: 0 };
const keyInfo = async () => { try { const r = await fetch(`${BASE}/key`, { headers: { authorization: `Bearer ${KEY}` } }); return r.ok ? (await r.json()).data : { error: r.status }; } catch (x) { return { error: String(x.message || x) }; } };
async function refreshKey() { const k = await keyInfo(); if (typeof k?.usage === "number") { ctx.keyUsage = k.usage; ctx.spentAtKeyRead = ctx.spent; ctx.keyReadAt = Date.now(); } return k; }
const effectiveSpent = () => Math.max(ctx.spent, ctx.keyUsage == null ? 0 : ctx.keyUsage + (ctx.spent - ctx.spentAtKeyRead));

// ---- the recording fetch ----
const store = new AsyncLocalStorage();

// ---- local outages: this machine asleep, or its network down (Deviation 2, PILOT-RUN-NOTES.md) ----
// Infrastructure only: request bodies, settings, the question order and the accounting of model failures are unchanged.
// A heartbeat ticks every second. If it hasn't run for more than 60 s this process was frozen (the Mac slept): the gap
// is recorded, and calls in flight across it are cut (their connections are dead). An attempt that overlaps a gap, or
// fails on a local network error, is a LOCAL outage: logged in failures_local_outage, not a try, retried with backoff.
// After any gap, no call is sent until the machine has been awake for 60 s without a break (a dark wake of 2-45 s
// would otherwise start calls that are cut and billed).
const GAP_MS = isLocal(BASE) && process.env.TEST_GAP_MS ? Number(process.env.TEST_GAP_MS) : 60_000;
const AWAKE_MS = isLocal(BASE) && process.env.TEST_AWAKE_GATE_MS ? Number(process.env.TEST_AWAKE_GATE_MS) : 60_000;
const LOCAL_NET = new Set(["ENOTFOUND", "EAI_AGAIN", "ENETUNREACH", "ENETDOWN", "EHOSTUNREACH", "EADDRNOTAVAIL", "ENONET"]);
const gaps = [], inflightCtl = new Set();
let lastBeat = Date.now(), awakeSince = Date.now();
// checkGap is the heartbeat's tick, and every request calls it too: a request resumed right after a freeze, before the
// next scheduled tick, registers the gap itself and waits at the gate instead of going out.
const checkGap = () => {
  const now = Date.now();
  if (now - lastBeat > GAP_MS) {
    const g = { from: new Date(lastBeat).toISOString(), to: new Date(now).toISOString(), seconds: Math.round((now - lastBeat) / 1000), calls_cut: inflightCtl.size };
    gaps.push({ from: lastBeat, to: now }); awakeSince = now;
    fs.appendFileSync(path.join(RUN, "local-gaps.jsonl"), JSON.stringify(g) + "\n");
    say(`local gap: no tick for ${g.seconds} s (this machine asleep or suspended), ${g.from} to ${g.to}; ${g.calls_cut} calls in flight cut, to be retried; new calls wait for ${AWAKE_MS / 1000} s awake`);
    for (const c of inflightCtl) try { c.abort(); } catch {}
  }
  lastBeat = now;
};
setInterval(checkGap, 1000);
const awakeGate = async () => { for (;;) { checkGap(); if (Date.now() - awakeSince >= AWAKE_MS) return; await new Promise((r) => setTimeout(r, 1000)); } };
const overlapsGap = (a, b) => gaps.some((g) => g.from < b && g.to > a);
// Tests only (a localhost provider): block the event loop once, as a sleep would, after N requests have started.
const TEST_BLOCK_AFTER = isLocal(BASE) ? Number(process.env.TEST_BLOCK_AFTER_STARTS || 0) : 0, TEST_BLOCK_MS = Number(process.env.TEST_BLOCK_MS || 0);
let testStarts = 0;
const recordingFetch = async (url, opts = {}) => {
  const m = store.getStore();
  if (!m || !String(url).endsWith("/chat/completions")) return fetch(url, opts);
  if (m.extra || m.unset) {
    const b = JSON.parse(opts.body);
    for (const k of m.unset || []) delete b[k];
    Object.assign(b, m.extra || {});
    opts = { ...opts, body: JSON.stringify(b) };
  }
  // The gate again, right before the request goes out (and before its start record), so no request is sent within the
  // awake gate after a gap, however it got here.
  await awakeGate();
  const n = m.requests.length, rq = { n, url: String(url), method: opts.method || "GET", header_names: Object.keys(opts.headers || {}).filter((h) => h.toLowerCase() !== "authorization"), body: (() => { try { return JSON.parse(opts.body); } catch { return String(opts.body ?? ""); } })(), sent_at: new Date().toISOString(), status: null, headers: {}, events: [], content: "", reasoning: "", reasoning_details: [], usage: null, gen_id: null, served_model: null, host: null, finish_reason: null, ttfb_ms: null };
  m.requests.push(rq);
  appendGz(m.rawFile, { type: "start", uid: m.uid, req: n, source: m.source, set: m.set, pass: m.pass, id: m.id, attempt: m.attempt, at: rq.sent_at, request: { url: rq.url, method: rq.method, header_names: rq.header_names, body: rq.body } });
  const t0 = Date.now();
  if (TEST_BLOCK_AFTER && ++testStarts === TEST_BLOCK_AFTER) setTimeout(() => { const t = Date.now(); while (Date.now() - t < TEST_BLOCK_MS) {} }, 50);
  // Our own abort, chained to the router's (its timeout), so a gap can cut this call.
  const lc = new AbortController();
  if (opts.signal) { if (opts.signal.aborted) lc.abort(); else opts.signal.addEventListener("abort", () => lc.abort(), { once: true }); }
  inflightCtl.add(lc);
  opts = { ...opts, signal: lc.signal };
  let res;
  try { res = await fetch(url, opts); } catch (e) { inflightCtl.delete(lc); rq.fetch_error = String(e?.message || e).slice(0, 300); rq.fetch_error_code = e?.cause?.code ?? e?.code ?? null; throw e; }
  rq.status = res.status;
  rq.headers = Object.fromEntries([...res.headers].filter(([k]) => !/cookie/i.test(k)));
  if (!res.ok || !res.body) { inflightCtl.delete(lc); try { rq.error_body = (await res.clone().text()).slice(0, 4000); } catch {} return res; }
  const [mine, copy] = res.body.tee();
  rq.done = (async () => {
    const reader = copy.getReader(), dec = new TextDecoder();
    let buf = "";
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, k).trim();
          buf = buf.slice(k + 1);
          if (!line.startsWith("data:")) { if (line && !line.startsWith(":")) rq.events.push({ unparsed: line.slice(0, 2000) }); continue; }
          const data = line.slice(5).trim();
          if (data === "[DONE]") { rq.events.push("[DONE]"); continue; }
          let j;
          try { j = JSON.parse(data); } catch { rq.events.push({ unparsed: data.slice(0, 2000) }); continue; }
          rq.events.push(j);
          if (rq.ttfb_ms == null) {
            rq.ttfb_ms = Date.now() - t0; rq.gen_id = j.id ?? null; rq.served_model = j.model ?? null; rq.host = j.provider ?? null;
            appendGz(m.rawFile, { type: "first", uid: m.uid, req: n, at: new Date().toISOString(), gen_id: rq.gen_id, served_model: rq.served_model, host: rq.host });
          }
          if (j.model) rq.served_model = j.model;
          if (j.provider) rq.host = j.provider;
          if (j.usage) rq.usage = j.usage;
          const c = j.choices?.[0];
          if (c?.finish_reason) rq.finish_reason = c.finish_reason;
          const d = c?.delta;
          if (d) {
            rq.content += d.content || "";
            rq.reasoning += d.reasoning || d.reasoning_content || "";
            if (Array.isArray(d.reasoning_details)) rq.reasoning_details.push(...d.reasoning_details);
          }
        }
      }
    } catch (e) { rq.stream_error = String(e?.message || e).slice(0, 300); } finally { inflightCtl.delete(lc); }
  })();
  return new Response(mine, { status: res.status, statusText: res.statusText, headers: res.headers });
};
const settle = async (m) => { for (const rq of m.requests) if (rq.done) await Promise.race([rq.done, new Promise((r) => setTimeout(r, 10_000))]); };
const billing = (m, price) => {
  let usd = 0, basis = new Set(), unknown = 0;
  for (const rq of m.requests) {
    const u = rq.usage;
    if (typeof u?.cost === "number") { usd += u.cost; basis.add("openrouter usage.cost"); }
    else if (u?.prompt_tokens != null && u?.completion_tokens != null) { usd += (u.prompt_tokens * price.in + u.completion_tokens * price.out) / 1e6; basis.add("list price x reported tokens"); }
    else if (rq.status != null && rq.status !== 200) basis.add("http error, not billed");
    else { unknown++; basis.add(rq.status == null ? "no response" : "no usage received"); }
  }
  return { billed_usd: usd, billed_basis: [...basis].join("; ") || "no request sent", billed_unknown_requests: unknown };
};
const lastReq = (m) => m.requests[m.requests.length - 1] || {};

// ---- one source, one set, one pass ----
// openPass prepares a (source, set, pass): it checks the pinned endpoint (or the Ollama digest), records provenance,
// loads the saved answers (resuming), recovers answers from the raw log after a crash, and builds the router.
// ask(q, budget) then asks one question until it is answered, unavailable, or the source stops. Before every attempt
// budget.take(worst) must succeed: the shared cap check, or, in question-major mode, the question's own reservation.
// finish() writes the pass file once every question is answered, and otherwise leaves the partial, marked.
async function openPass(name, set, pass) {
  const src = CONFIG.sources[name];
  const SYSTEM = systemOf(src), SENT = sentOf(src), MAXTOK = SENT.max_tokens, TEMP = SENT.temperature, EXTRA = extraOf(src);
  const qs = questions(set);
  const dir = path.join(RES, name), file = path.join(dir, `${set}-pass${pass}.json`), partial = file + ".partial";
  const rawDir = path.join(RAW, name), rawFile = path.join(rawDir, `${set}-pass${pass}.jsonl.gz`);
  fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(rawDir, { recursive: true });
  if (fs.existsSync(file)) { const saved = JSON.parse(fs.readFileSync(file, "utf8")); return { status: "exists", name, set, pass, src, saved, costUSD: Object.values(saved.answers).reduce((s, a) => s + (a.billed_usd || 0), 0) }; }
  const ollama = src.provider === "ollama";
  let price = { in: 0, out: 0 }, live = {};
  if (ollama) {
    const get = async (p, body) => (await fetch(`${OLLAMA}${p}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {})).json();
    try {
      const version = (await get("/api/version")).version, tags = (await get("/api/tags")).models || [], tag = tags.find((t) => t.name === src.model || t.model === src.model), show = await get("/api/show", { model: src.model });
      if (!tag) return { status: "stopped", stop: { kind: "model_unavailable", note: `${src.model} isn't in Ollama` } };
      live = { ollama_version: version, digest: tag.digest, size_bytes: tag.size, quantization: show.details?.quantization_level, parameter_size: show.details?.parameter_size, family: show.details?.family };
      if (tag.digest !== src.digest) return { status: "stopped", stop: { kind: "digest_changed", note: `digest ${tag.digest} is not the pinned ${src.digest}` } };
    } catch (e) { return { status: "stopped", stop: { kind: "model_unavailable", note: `Ollama not reachable: ${e.message}` } }; }
  } else {
    const ep = await (await fetch(`${BASE}/models/${src.model}/endpoints`)).json().catch(() => null);
    const e = ep?.data?.endpoints?.find((x) => x.tag === src.endpoint);
    if (!e) return { status: "stopped", stop: { kind: "model_unavailable", note: `${src.model} is not listed on ${src.endpoint}. No fallback.` } };
    if (/^fp|^bf|^int/.test(src.quantization || "") && e.quantization !== src.quantization) return { status: "stopped", stop: { kind: "model_unavailable", note: `${src.endpoint} now serves ${e.quantization}, pinned ${src.quantization}` } };
    price = { in: Number(e.pricing.prompt) * 1e6, out: Number(e.pricing.completion) * 1e6 };
    live = { quantization: e.quantization, endpoint_status: e.status, max_completion_tokens: e.max_completion_tokens, context_length: e.context_length ?? null, price_per_1M: price };
  }
  const prov = { source: name, config: src, live, read_at: new Date().toISOString(), base: ollama ? OLLAMA : BASE, run_label: src.runs?.[String(pass)] ?? null, request: { system_prompt: systemOf(src), ...sentOf(src), unset: src.unset || [], not_sent: CONFIG.defaults.not_sent, strict: !ollama }, harness, ...(src.program_checker ? { sandbox: sandboxInfo } : {}), questions_sha256: sha(path.join(QDIR, `${set}.json`)) };
  const saved = fs.existsSync(partial) ? JSON.parse(fs.readFileSync(partial, "utf8")) : { provenance: prov, set, pass, started: new Date().toISOString(), answers: {}, failures: {}, version_check: null };
  if (saved.provenance.questions_sha256 !== prov.questions_sha256) return { status: "stopped", stop: { kind: "changed", note: "the question file changed since this pass started" } };
  (saved.resumed ||= []).push({ at: prov.read_at, live });
  const save = () => writeJsonAtomic(partial, saved);
  // The program checker: run the reply's program in the sandbox; the last non-empty line of its output is the answer.
  const execProgram = async (q, full) => {
    const code = programFrom(full), ex = await runProgram(code);
    const lines = ex.stdout.split("\n").map((x) => x.trim()).filter(Boolean), out = ex.status === "ok" && lines.length ? lines[lines.length - 1] : null;
    let readable = false; try { readable = out != null && norm2(q, out) != null; } catch {}
    return { program: code, exec: { status: ex.status, exit_code: ex.exit_code, signal: ex.signal, stdout: ex.stdout.slice(0, 4096), stderr: ex.stderr, ms: ex.ms, peak_rss_bytes: ex.peak_rss_bytes ?? null, cpu_limit_s: ex.cpu_limit_s, mem_limit_mb: ex.mem_limit_mb, out_limit_bytes: ex.out_limit_bytes, wall_limit_s: ex.wall_limit_s }, answer: readable ? out : null, verdict: readable ? "ok" : `no verdict: ${!code ? "no program" : ex.status !== "ok" ? ex.status : !lines.length ? "no output" : "unreadable output"}` };
  };
  const programRecord = (prog, x) => ({ answer: prog.answer, answer_from: prog.verdict === "ok" ? "program stdout" : prog.verdict, program_verdict: prog.verdict, program_exec_status: prog.exec.status, answer_pinned: null, answer_pinned_from: null, served_model: x.served_model, host: x.host ?? null, gen_id: x.gen_id ?? null, finish_reason: x.finish_reason ?? null, tokens_in: x.tokens_in, tokens_out: x.tokens_out, tokens_reasoning: x.usage?.completion_tokens_details?.reasoning_tokens ?? null, tokens_exact: x.tokens_exact, secs: x.secs, list_cost_usd: x.list_cost_usd, billed_usd: x.billed_usd, attempts: x.attempt, raw: { file: path.relative(RUN, rawFile), uid: x.uid }, from: prog.verdict === "ok" ? "program stdout" : prog.verdict, costUSD: x.billed_usd, text_end: String(x.content || "").slice(-1500) });
  // Crash recovery: an attempt whose end record reached the raw log but whose answer wasn't saved (the process died
  // in between) is taken from the raw log, so no question is asked, or paid for, twice. Its cost goes to the ledger
  // if the crash also cut that.
  {
    const ledgerUids = new Set(readJsonl(LEDGER).map((r) => r.uid).filter(Boolean));
    let recovered = 0;
    for (const e of readGz(rawFile, { omit: ["requests"] })) {
      if (e.type !== "end" || !(e.outcome === "ok" || e.outcome === "no answer" || e.outcome === "no verdict") || e.id in saved.answers) continue;
      saved.answers[e.id] = e.answer_record ?? { answer: e.extract_v2?.answer ?? null, answer_from: e.extract_v2?.from ?? null, ...(src.confidence ? { confidence: e.confidence ?? null } : {}), answer_pinned: e.extract_pinned?.answer ?? null, answer_pinned_from: e.extract_pinned?.from ?? null, served_model: e.served_model, host: e.host, gen_id: e.gen_id, finish_reason: e.finish_reason, tokens_in: e.usage?.prompt_tokens ?? null, tokens_out: e.usage?.completion_tokens ?? null, tokens_reasoning: e.usage?.completion_tokens_details?.reasoning_tokens ?? null, secs: Math.round(e.ms / 100) / 10, billed_usd: e.billed_usd, attempts: e.attempt, raw: { file: path.relative(RUN, rawFile), uid: e.uid }, from: e.extract_v2?.from ?? null, costUSD: e.billed_usd, text_end: String(e.content || "").slice(-1500) };
      saved.answers[e.id].recovered_from_raw_log = true;
      if (!ledgerUids.has(e.uid)) { fs.appendFileSync(LEDGER, JSON.stringify({ at: new Date().toISOString(), source: name, set, pass, id: e.id, costUSD: e.billed_usd, uid: e.uid, note: "recovered from the raw log after a crash" }) + "\n"); ctx.spent += e.billed_usd || 0; }
      recovered++;
    }
    // A program-checker reply that was saved but whose program never ran (the process died while running it): the
    // program is re-run here from the logged reply. No API call is made.
    if (src.program_checker) {
      const R = readGz(rawFile, { omit: ["requests"] }), endUids = new Set(R.filter((r) => r.type === "end").map((r) => r.uid)), byId = new Map(qs.map((x) => [x.id, x]));
      for (const e of R.filter((r) => r.type === "reply" && !endUids.has(r.uid))) {
        if (e.id in saved.answers || !byId.has(e.id)) continue;
        const prog = await execProgram(byId.get(e.id), e.content), rec = programRecord(prog, { ...e, secs: Math.round(e.ms / 100) / 10 });
        rec.recovered_from_raw_log = true;
        appendGz(rawFile, { type: "end", uid: e.uid, source: name, set, pass, id: e.id, attempt: e.attempt, at: new Date().toISOString(), ms: e.ms, outcome: prog.verdict === "ok" ? "ok" : "no verdict", error: null, note: "end record written at recovery: the program was re-run locally from the logged reply; no API call", content: e.content, usage: e.usage, gen_id: e.gen_id, served_model: e.served_model, host: e.host, finish_reason: e.finish_reason, program: prog.program, program_exec: prog.exec, program_verdict: prog.verdict, program_answer: prog.answer, answer_record: rec, billed_usd: e.billed_usd, billed_basis: e.billed_basis });
        saved.answers[e.id] = rec;
        if (!ledgerUids.has(e.uid)) { fs.appendFileSync(LEDGER, JSON.stringify({ at: new Date().toISOString(), source: name, set, pass, id: e.id, costUSD: e.billed_usd, uid: e.uid, note: "recovered from the raw log after a crash" }) + "\n"); ctx.spent += e.billed_usd || 0; }
        recovered++;
      }
    }
    if (recovered) { save(); say(`${name} ${set} pass ${pass}: ${recovered} answer(s) recovered from the raw log (written there just before a crash)`); }
  }
  const route = ollama ? { provider: "ollama", model: src.model, base: `${OLLAMA}/v1`, price } : { provider: "openrouter", model: src.model, via: src.endpoint, price, base: BASE };
  const router = createRouter({ routes: [route], keys: ollama ? {} : { openrouter: KEY }, limits: { maxUSD: CAP, maxRetryWaitMs: 30_000 }, strict: true, timeoutMs: 900_000, fetch: recordingFetch });
  const label = `${name} ${set} pass ${pass}${src.runs?.[String(pass)] ? ` (run ${src.runs[String(pass)]})` : ""}`;
  const describe = ollama ? `Ollama ${live.ollama_version}, digest ${live.digest.slice(0, 12)}` : `${src.endpoint} (${live.quantization}), $${price.in.toFixed(3)}/$${price.out.toFixed(3)} per 1M`;
  const worstOf = (q) => ((Math.ceil((SYSTEM.length + q.prompt.length) / 3) + 50) * price.in + MAXTOK * price.out) / 1e6; // MAXTOK covers thinking too
  let stop = null;
  ctx.inflight[name] ??= 0;

  async function ask(q, budget) {
    let attempt = (saved.failures[q.id] || []).length; // tries already made for this question, if resuming
    let localTries = 0;
    for (;;) {
      if (stop) return { status: "stopped" };
      if (q.id in saved.answers) return { status: saved.answers[q.id].from === "unavailable" ? "unavailable" : "answered" };
      await awakeGate();
      if (stop) return { status: "stopped" };
      const worst = worstOf(q);
      if (!ollama && Date.now() - ctx.keyReadAt > 60_000 && !ctx.keyReading) { ctx.keyReading = true; refreshKey().finally(() => (ctx.keyReading = false)); }
      if (!budget.take(worst)) { ctx.budgetStop ||= { kind: "budget", note: `the next call could pass the $${CAP} cap ($${effectiveSpent().toFixed(4)} spent, $${ctx.reserved.toFixed(4)} reserved). Ask the user before spending more.` }; return { status: "budget" }; }
      attempt++;
      const t0 = Date.now(), inSrc = ++ctx.inflight[name], inAll = ++ctx.inflight.total;
      const uid = `${name}|${set}|${pass}|${q.id}|${attempt}|${crypto.randomUUID().slice(0, 8)}`;
      const m = { uid, source: name, set, pass, id: q.id, attempt, rawFile, requests: [], extra: EXTRA, unset: src.unset };
      const base = { source: name, set, pass, id: q.id, uid, start: new Date(t0).toISOString(), attempt, inflight_source: inSrc, inflight_total: inAll };
      let r = null, err = null;
      try { r = await store.run(m, () => router.chat({ system: SYSTEM, user: q.prompt, maxTokens: MAXTOK, jsonMode: false, temperature: TEMP })); } catch (e) { err = e; }
      budget.release(worst); ctx.inflight[name]--; ctx.inflight.total--;
      await settle(m);
      const bill = billing(m, price), L = lastReq(m);
      ctx.spent += bill.billed_usd;
      const full = r ? r.text : L.content || "";
      const v2 = extractV2(full), r4 = extractR4(full);
      let kind = null, note = null;
      if (err) { kind = err?.kind || "outage"; note = err?.message || String(err); }
      else if (!ollama && (!r.host || r.host.toLowerCase() !== src.expected_host.toLowerCase())) { kind = "wrong_host"; note = `served by ${r.host || "an unnamed host"}, pinned ${src.expected_host}`; }
      if (r && L.content !== r.text) note = `${note ? note + "; " : ""}recorded stream text differs from the router's text`;
      const held = err && Array.isArray(err.attempts) && err.attempts.length && err.attempts.every((a) => a.skipped) && !STOP_KINDS.has(kind);
      // A local outage (this machine asleep, or its network down) is not a model outcome: it is not a try.
      const tEnd = Date.now(), localNet = m.requests.some((x) => LOCAL_NET.has(x.fetch_error_code));
      if (!held && kind === "outage" && (overlapsGap(t0, tEnd) || localNet)) {
        attempt--;
        const lo = { at: new Date().toISOString(), kind, note: String(note).slice(0, 300), ms: tEnd - t0, uid, cause: localNet ? "local network error" : "this machine asleep or suspended (event-loop gap)" };
        (saved.failures_local_outage ||= {})[q.id] = [...(saved.failures_local_outage?.[q.id] || []), lo];
        save();
        appendGz(rawFile, { type: "end", uid, source: name, set, pass, id: q.id, attempt: null, at: lo.at, ms: lo.ms, outcome: "local outage", error: { kind, note: lo.note, cause: lo.cause }, requests: m.requests.map(({ done, ...x }) => x), content: full, reasoning: L.reasoning || "", usage: L.usage ?? null, gen_id: L.gen_id ?? null, served_model: L.served_model ?? null, host: L.host ?? null, finish_reason: L.finish_reason ?? null, ...bill });
        fs.appendFileSync(CALLS, JSON.stringify({ ...base, attempt: null, end: lo.at, ms: lo.ms, outcome: "local outage", note: lo.cause, gen_id: L.gen_id ?? null, ...bill }) + "\n");
        localTries++;
        await new Promise((r) => setTimeout(r, Math.min(15_000 * 2 ** Math.min(localTries - 1, 4), 240_000) * SCALE()));
        continue;
      }
      // The program checker: its program runs in the sandbox; the last non-empty line of its output is the answer.
      let prog = null;
      if (src.program_checker && !kind && !held) {
        // The paid reply is saved (fsynced) before its program runs, so a crash while the program runs can't lose it.
        appendGz(rawFile, { type: "reply", uid, source: name, set, pass, id: q.id, attempt, at: new Date().toISOString(), ms: Date.now() - t0, requests: m.requests.map(({ done, ...x }) => x), content: full, reasoning: L.reasoning || "", usage: L.usage ?? null, gen_id: L.gen_id ?? null, served_model: r.servedModel ?? L.served_model ?? null, host: r.host ?? null, finish_reason: L.finish_reason ?? null, tokens_in: r.usage.in, tokens_out: r.usage.out, tokens_exact: r.usage.exact, list_cost_usd: r.costUSD, ...bill, note: "the program checker's reply, saved before its program runs" });
        prog = await execProgram(q, full);
      }
      const outcome = held ? "held (waited, not a try)" : kind ? OUTCOME[kind] || kind : prog ? (prog.verdict === "ok" ? "ok" : "no verdict") : v2.answer == null ? "no answer" : "ok";
      const record = !kind && !held ? (prog
        ? programRecord(prog, { served_model: r.servedModel ?? L.served_model, host: r.host ?? null, gen_id: L.gen_id ?? null, finish_reason: L.finish_reason ?? null, tokens_in: r.usage.in, tokens_out: r.usage.out, usage: L.usage, tokens_exact: r.usage.exact, secs: Math.round((Date.now() - t0) / 100) / 10, list_cost_usd: r.costUSD, billed_usd: bill.billed_usd, attempt, uid, content: full })
        : { answer: v2.answer, answer_from: v2.from, ...(src.confidence ? { confidence: confidence(full) } : {}), answer_pinned: r4.answer, answer_pinned_from: r4.from, served_model: r.servedModel ?? L.served_model, host: r.host ?? null, gen_id: L.gen_id ?? null, finish_reason: L.finish_reason ?? null, tokens_in: r.usage.in, tokens_out: r.usage.out, tokens_reasoning: L.usage?.completion_tokens_details?.reasoning_tokens ?? null, tokens_exact: r.usage.exact, secs: Math.round((Date.now() - t0) / 100) / 10, list_cost_usd: r.costUSD, billed_usd: bill.billed_usd, attempts: attempt, raw: { file: path.relative(RUN, rawFile), uid }, from: v2.from, costUSD: bill.billed_usd, text_end: full.slice(-1500) }) : null;
      if (!(held && !m.requests.length)) appendGz(rawFile, { type: "end", uid, source: name, set, pass, id: q.id, attempt: held ? null : attempt, at: new Date().toISOString(), ms: Date.now() - t0, outcome, error: kind ? { kind, note: String(note).slice(0, 1000) } : null, requests: m.requests.map(({ done, ...x }) => x), content: full, reasoning: L.reasoning || "", usage: L.usage ?? null, gen_id: L.gen_id ?? null, served_model: r?.servedModel ?? L.served_model ?? null, host: r?.host ?? L.host ?? null, finish_reason: L.finish_reason ?? null, extract_v2: v2, extract_pinned: r4, confidence: src.confidence ? confidence(full) : undefined, ...(prog ? { program: prog.program, program_exec: prog.exec, program_verdict: prog.verdict, program_answer: prog.answer } : {}), ...(record ? { answer_record: record } : {}), ...bill });
      const callLine = { ...base, end: new Date().toISOString(), ms: Date.now() - t0, outcome, gen_id: L.gen_id ?? null, finish_reason: L.finish_reason ?? null, usage_in: L.usage?.prompt_tokens ?? null, usage_out: L.usage?.completion_tokens ?? null, usage_reasoning: L.usage?.completion_tokens_details?.reasoning_tokens ?? null, ...bill };
      if (held) {
        attempt--;
        fs.appendFileSync(CALLS, JSON.stringify({ ...callLine, attempt: null }) + "\n");
        const until = router.status().routes[0].until, wait = Math.min(typeof until === "number" ? Math.max(1000, until - Date.now()) : 5000, 120_000);
        await new Promise((s) => setTimeout(s, wait)); continue;
      }
      if (!kind) {
        fs.appendFileSync(LEDGER, JSON.stringify({ at: new Date().toISOString(), source: name, set, pass, id: q.id, inTok: r.usage.in, outTok: r.usage.out, costUSD: bill.billed_usd, uid }) + "\n");
        saved.answers[q.id] = record;
        save();
        fs.appendFileSync(CALLS, JSON.stringify({ ...callLine, list_cost_usd: r.costUSD }) + "\n");
        // Version check on the first answered call of the pass.
        if (!ollama && !saved.version_check && L.gen_id) {
          let g = null;
          for (let i = 0; i < 8 && !g; i++) { const x = await fetch(`${BASE}/generation?id=${encodeURIComponent(L.gen_id)}`, { headers: { authorization: `Bearer ${KEY}` } }).catch(() => null); if (x?.ok) g = (await x.json()).data; else await new Promise((s) => setTimeout(s, 1500 * (i + 1))); }
          saved.version_check = { gen_id: L.gen_id, model: g?.model ?? null, provider_name: g?.provider_name ?? null, at: new Date().toISOString(), pinned: src.version };
          save();
          if (!g) stop = { kind: "unverified", note: `the generation record for ${L.gen_id} couldn't be read, so the model version is unverified` };
          else if (g.model !== src.version) stop = { kind: "version_changed", note: `OpenRouter served ${g.model}, pinned ${src.version}` };
        }
        return { status: "answered" };
      }
      (saved.failures[q.id] ||= []).push({ at: new Date().toISOString(), kind, note: String(note).slice(0, 300), ms: Date.now() - t0, uid });
      let wait = 0;
      if (STOP_KINDS.has(kind)) stop = { kind, note };
      else if (["rate_limited", "outage"].includes(kind) && attempt < 6) wait = Math.min(15_000 * 2 ** (attempt - 1), 240_000) * SCALE();
      else if (!["rate_limited", "outage"].includes(kind) && attempt < 3) wait = 0;
      else saved.answers[q.id] = { answer: null, answer_pinned: null, from: "unavailable", reason: `${kind}: ${note}`.slice(0, 300), attempts: attempt, raw: { file: path.relative(RUN, rawFile), uid } };
      save();
      fs.appendFileSync(CALLS, JSON.stringify({ ...callLine, note: String(note).slice(0, 160), retry_wait_ms: wait, gave_up: saved.answers[q.id]?.from === "unavailable" }) + "\n");
      if (stop) return { status: "stopped" };
      if (q.id in saved.answers) return { status: "unavailable" };
      if (wait) await new Promise((s) => setTimeout(s, wait));
    }
  }

  function finish() {
    const cost = Object.values(saved.answers).reduce((s, a) => s + (a.billed_usd || 0), 0);
    saved.cost = { billed_usd_answers: cost, spent_all_sources_usd: ctx.spent, key_usage_usd: ctx.keyUsage };
    const missing = qs.filter((q) => !(q.id in saved.answers)).length;
    if (stop || missing) { saved.incomplete = { missing, reason: stop ? `${stop.kind}: ${stop.note}` : ctx.budgetStop ? "the cap" : ctx.capReached ? "the cap: no further question could be reserved" : "not all questions were asked in this run", at: new Date().toISOString() }; save(); }
    else save();
    if (stop || ctx.budgetStop) return { status: "stopped", stop: stop || ctx.budgetStop, costUSD: cost };
    if (missing) return { status: "block-done", costUSD: cost };
    delete saved.incomplete;
    saved.finished = new Date().toISOString();
    writeJsonAtomic(file, saved);
    fs.renameSync(partial, file + ".done-partial");
    const un = Object.values(saved.answers).filter((a) => a.from === "unavailable").length, none = Object.values(saved.answers).filter((a) => a.from !== "unavailable" && a.answer == null).length;
    say(`${label}: finished; ${un} unavailable, ${none} with no readable answer${src.program_checker ? " (no verdict)" : ""}; $${cost.toFixed(4)} billed; total spend $${effectiveSpent().toFixed(4)} of $${CAP}`);
    return { status: "done", costUSD: cost };
  }
  return { status: "open", name, set, pass, src, qs, saved, label, describe, worstOf, ask, finish, stopped: () => stop };
}

// The per-pass mode (round 4's order): one source-pass at a time per source, 4 questions at once, each attempt
// checked against the shared cap.
const globalBudget = { take: (w) => { if (effectiveSpent() + ctx.reserved + w > CAP) return false; ctx.reserved += w; return true; }, release: (w) => { ctx.reserved -= w; } };
async function runSource(name, set, pass, { only = null } = {}) {
  const P = await openPass(name, set, pass);
  if (P.status !== "open") return P;
  const todo = P.qs.filter((q) => !(q.id in P.saved.answers) && (!only || only.has(q.id))), queue = [...todo];
  const conc = CONFIG.defaults.concurrency;
  say(`${P.label}: ${todo.length} to go, ${P.describe}, concurrency ${conc}`);
  const worker = async () => { while (queue.length && !P.stopped() && !ctx.budgetStop) { const q = queue.shift(); const r = await P.ask(q, globalBudget); if (r.status === "budget") { queue.unshift(q); break; } } };
  await Promise.all(Array.from({ length: conc }, worker));
  return P.finish();
}

// ---- orchestration ----
// Sources marked profile_only run only inside that profile (the program checker: the pilot).
const enabled = Object.entries(CONFIG.sources).filter(([, s]) => s.enabled && !s.profile_only).map(([n]) => n);
const base = PROF ? PROF.sources : enabled;
const want = arg("sources") ? arg("sources").split(",") : base;
if (PROF) for (const n of want) if (!PROF.sources.includes(n)) { console.error(`STOP: ${n} is not in the "${PROFILE}" profile. Nothing was sent.`); process.exit(2); }
for (const n of want) {
  const s = CONFIG.sources[n];
  if (!s) { console.error(`STOP: unknown source ${n}`); process.exit(2); }
  if (s.profile_only && s.profile_only !== PROFILE) { console.error(`STOP: ${n} runs only in the "${s.profile_only}" profile. Nothing was sent.`); process.exit(2); }
  if (!s.enabled || s.undecided?.length) { console.error(`STOP: ${n} is not enabled or has undecided settings (${(s.undecided || []).join("; ")}). Nothing was sent.`); process.exit(2); }
}
const SETS = PROF ? PROF.sets : (arg("sets", "main,external")).split(","), PASSES = PROF ? PROF.passes : (arg("passes", "1,2")).split(",").map(Number);
if (PROF && arg("sets") && arg("sets") !== PROF.sets.join(",")) { console.error(`STOP: the "${PROFILE}" profile runs only sets ${PROF.sets.join(",")}. Nothing was sent.`); process.exit(2); }
const setsOf = (n) => SETS.filter((s) => !CONFIG.sources[n].sets || CONFIG.sources[n].sets.includes(s));
const pass1Cost = {}, stopped = {}, done1 = {};
let release1; const allPass1 = new Promise((r) => (release1 = r));
const check1 = () => { if (want.every((n) => done1[n] || stopped[n])) release1(); };
async function sequence(n) {
  const run = async (set, pass) => {
    if (ctx.budgetStop || stopped[n]) return false;
    const r = await runSource(n, set, pass);
    if (r.status === "stopped") { stopped[n] = r.stop; say(`STOP ${n} ${set} pass ${pass} (${r.stop.kind}): ${r.stop.note}`); check1(); return false; }
    if (pass === 1) pass1Cost[n] = (pass1Cost[n] || 0) + r.costUSD;
    return true;
  };
  let ok = true;
  if (PASSES.includes(1)) for (const set of setsOf(n)) ok = ok && (await run(set, 1));
  done1[n] = ok; check1();
  if (!ok || !PASSES.includes(2)) return;
  await allPass1;
  await refreshKey();
  const unfinished = want.filter((s) => !stopped[s] && setsOf(s).some((set) => !fs.existsSync(path.join(RES, s, `${set}-pass2.json`))));
  const projected = effectiveSpent() + unfinished.reduce((t, s) => t + (pass1Cost[s] ?? 0), 0);
  if (projected > CAP * 0.95) { stopped[n] = { kind: "budget", note: "pass 2 skipped: projected total near the cap. Ask the user before spending more." }; say(`SKIP ${n} pass 2: projected $${projected.toFixed(4)} of $${CAP}; ask the user`); return; }
  for (const set of setsOf(n)) if (!(await run(set, 2))) return;
}
// Question-major mode (a profile with "question_major"; the user's choice "Fewer questions, all sources"). Questions go
// in the fixed stratified seeded order of the order file. Before a question starts, its whole worst case is reserved:
// every source and pass it still needs, each call at max_tokens, times the billed tries allowed per call. A few
// questions run at once only while each one's reservation fits. Each attempt draws on its question's reservation.
// At the cap no new question starts and those in flight are finished, so every started question is complete for every
// source. Concurrency is limited per model and endpoint (the program checker shares gpt-oss-120b@groq's 4).
async function runQuestionMajor() {
  const QM = PROF.question_major, set = SETS[0];
  const orderPath = path.join(RUN, QM.order_file);
  if (!fs.existsSync(orderPath)) { say(`STOP: ${QM.order_file} is missing (prepare.mjs writes it). Nothing was sent.`); process.exit(2); }
  const order = JSON.parse(fs.readFileSync(orderPath, "utf8")).order, byId = new Map(questions(set).map((q) => [q.id, q]));
  if (order.length !== byId.size || order.some((id) => !byId.has(id))) { say("STOP: the order file doesn't match the question file. Nothing was sent."); process.exit(2); }
  // Under an approval, the question file and the order must already be recorded (sha256) in the frozen record.
  if (APPROVAL) {
    const ff = path.join(HERE, arg("frozen", "FROZEN.md")), fz = fs.existsSync(ff) ? fs.readFileSync(ff, "utf8") : "";
    for (const f of [path.join(QDIR, `${set}.json`), orderPath]) if (!fz.includes(sha(f))) { say(`STOP: ${path.relative(RUN, f)} (sha256 ${sha(f).slice(0, 12)}) isn't recorded in ${arg("frozen", "FROZEN.md")}; the questions and their order must be recorded before any call. Nothing was sent.`); process.exit(5); }
  }
  const states = [];
  for (const n of want) for (const p of (PROF.passes_by_source?.[n] ?? PASSES)) { // validation harness: a profile may give one source its own passes
    const P = await openPass(n, set, p);
    if (P.status === "stopped") { say(`STOP ${n} ${set} pass ${p} (${P.stop.kind}): ${P.stop.note}. No question was started.`); process.exit(3); }
    states.push(P);
  }
  const open = states.filter((P) => P.status === "open");
  for (const P of open) say(`${P.label}: ${P.describe}`);
  const lim = QM.concurrency_per_model_endpoint, sem = {};
  const acquire = (key) => new Promise((res) => { const s = (sem[key] ||= { n: 0, q: [] }); if (s.n < lim) { s.n++; res(); } else s.q.push(res); });
  const releaseSem = (key) => { const s = sem[key], next = s.q.shift(); if (next) next(); else s.n--; };
  const TRIES = QM.billed_tries_reserved_per_call, W = QM.max_questions_in_flight;
  const complete = [], incomplete = [], running = new Set();
  let inFlight = 0;
  const anyStopped = () => open.some((P) => P.stopped());
  for (const id of order) {
    const q = byId.get(id), todo = open.filter((P) => !(q.id in P.saved.answers));
    if (!todo.length) { complete.push(id); continue; }
    const worstQ = todo.reduce((s, P) => s + P.worstOf(q) * TRIES, 0);
    for (;;) {
      if (ctx.budgetStop || anyStopped()) break;
      const fits = effectiveSpent() + ctx.reserved + worstQ <= CAP;
      if (fits && inFlight < W) break;
      if (!fits && inFlight === 0) { ctx.capReached = true; break; }
      await Promise.race(running);
    }
    if (ctx.capReached || ctx.budgetStop || anyStopped()) break;
    ctx.reserved += worstQ;
    let pool = worstQ;
    // An attempt draws on its question's reservation; past it (more retries than reserved) only if the cap still allows.
    const budget = { take: (w) => { if (pool >= w) { pool -= w; return true; } if (effectiveSpent() + ctx.reserved + w <= CAP) { ctx.reserved += w; return true; } return false; }, release: (w) => { ctx.reserved -= w; } };
    inFlight++;
    const job = (async () => {
      await Promise.all(todo.map(async (P) => { const key = `${P.src.model}|${P.src.endpoint ?? P.src.provider}`; await acquire(key); try { return await P.ask(q, budget); } finally { releaseSem(key); } }));
      ctx.reserved -= pool; pool = 0; inFlight--;
      const done = open.every((P) => q.id in P.saved.answers);
      (done ? complete : incomplete).push(id);
      say(`question ${id} (${q.kind}) ${done ? "complete for every source" : "INCOMPLETE"}; ${complete.length} complete of ${order.length}; spend $${effectiveSpent().toFixed(4)} of $${CAP}, reserved $${ctx.reserved.toFixed(4)}`);
    })();
    running.add(job); job.finally(() => running.delete(job));
  }
  await Promise.all(running);
  for (const P of open) P.finish();
  const inOrder = order.filter((id) => complete.includes(id));
  writeJsonAtomic(path.join(RUN, "questions-complete.json"), { note: "Questions every source and pass answered (answered or unavailable). The analysis uses only these.", complete: inOrder, incomplete, of: order.length, cap_reached: !!ctx.capReached, budget_stop: ctx.budgetStop ?? null, stopped_sources: open.filter((P) => P.stopped()).map((P) => ({ source: P.name, pass: P.pass, stop: P.stopped() })), at: new Date().toISOString() });
  if (ctx.capReached) say(`CAP REACHED: ${inOrder.length} of ${order.length} questions are complete for every source. No question was started without its whole worst case reserved, so none is partial.`);
}
const t0 = Date.now();
await refreshKey();
if (APPROVAL?.min_prior_key_usage_usd != null && !(ctx.keyUsage >= APPROVAL.min_prior_key_usage_usd)) {
  say(`STOP: the key shows $${ctx.keyUsage ?? "unknown"} of usage, below the $${APPROVAL.min_prior_key_usage_usd} already spent on it in round 4. This looks like a different key, so the cap would not count round 4's spend. Nothing was sent.`);
  process.exit(5);
}
say(`run starts${PROFILE ? ` [profile ${PROFILE}${PROF.exploratory ? ", exploratory" : ""}]` : ""}: ${want.length} sources (${want.join(", ")}); sets ${SETS.join(",")}; passes ${PASSES.join(",")}; base ${BASE}; spent so far $${effectiveSpent().toFixed(4)} of $${CAP}`);
if (PROF?.question_major) await runQuestionMajor(); else await Promise.all(want.map(sequence));
await refreshKey();
say(`run ends after ${((Date.now() - t0) / 60000).toFixed(1)} min; spent $${effectiveSpent().toFixed(4)} of $${CAP} (local total $${ctx.spent.toFixed(4)}, key usage ${ctx.keyUsage == null ? "n/a" : "$" + ctx.keyUsage.toFixed(4)})${ctx.budgetStop ? `; BUDGET STOP: ${ctx.budgetStop.note}` : ""}${Object.keys(stopped).length ? `; stopped: ${Object.entries(stopped).map(([s, x]) => `${s} (${x.kind})`).join(", ")}` : ""}`);
closeAll();
process.exit(ctx.budgetStop || ctx.capReached ? 6 : Object.keys(stopped).length ? 3 : 0);
