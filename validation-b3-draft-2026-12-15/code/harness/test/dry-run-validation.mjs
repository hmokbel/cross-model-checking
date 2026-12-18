// Zero-cost dry run of the validation harness and analysis against the local mock provider. Nothing leaves this
// machine and nothing is spent. It uses a MOCK seed, never the plan's.
//   node validation-b3/harness/test/dry-run-validation.mjs [--params <json>] [--resamples 1000]
//     -> validation-b3/harness/test/out/dry-<time>/DRY-RUN-REPORT.json, and PASS/FAIL per check
// 1. Draws 40 questions (4 Omni-MATH, 36 BIG-Bench Extra Hard) with validation-b3/draw.mjs and the mock seed.
// 2. Starts the mock in "varied-slow" mode (answers and Claude's confidence vary by question, model and call; wrong
//    answers are correlated; empty replies, 429s and dropped streams are injected) and runs the validation-b3 profile:
//    Claude Haiku runs A, B and C, Gemma passes 1 and 2, question-major. Partway through it kills the runner with
//    SIGKILL, then resumes it to the end.
// 3. Checks the finished run: every question complete for every source and pass; Gemma has no pass 3; no saved answer
//    lost or asked again; raw logs whole; stored answers re-extract from the logged replies; every request carries its
//    configured settings, the strict pin and no key; Claude's stated confidence present; the integrity check passes.
// 4. Guards: the plan's seed refused before freezing; a draw never replaces an earlier one; a non-local provider
//    refused without approval; under an approval, questions not recorded in the frozen record refused; the cap stops
//    between questions with every started question complete.
// 5. Runs validation-b3/analysis.mjs (fewer resamples, for speed) and checks every section the plan reports; recounts
//    B3 and C+C+C independently; runs it twice to check it is reproducible; and runs it on a copy with answers removed
//    to check the missing-answer rules.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { readGz } from "../lib/logio.mjs";
import { extract } from "../lib/extract2.mjs";
import { extract as extractR4 } from "../lib/extract-r4.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname), HAR = path.resolve(HERE, ".."), VB3 = path.resolve(HAR, ".."), REPL = path.resolve(VB3, "..");
const { grade, same, norm } = await import(path.join(REPL, "lib", "grade2.mjs"));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PARAMS = path.resolve(opt("params", path.join(VB3, "frozen-parameters.draft-v3.json"))), RESAMPLES = String(opt("resamples", "1000"));
const MOCK_SEED = "validation-b3-dryrun-mock", PLAN_SEED = "validation-b3-haiku-20261215";
const OUT = path.join(HERE, "out", `dry-${new Date().toISOString().replace(/[:.]/g, "-")}`), RUN = path.join(OUT, "run");
const CONFIG = JSON.parse(fs.readFileSync(path.join(HAR, "config/sources.json"), "utf8")), PROF = CONFIG.profiles["validation-b3"];
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra", SET = "validation";
const PASSES = Object.fromEntries(PROF.sources.map((s) => [s, PROF.passes_by_source?.[s] ?? PROF.passes]));
const checks = [];
// Details name files relative to the replication folder, so the report carries no local path.
const local = (x) => String(x).split(REPL + path.sep).join("").split(REPL).join(".").split(os.homedir()).join("~");
const check = (name, ok, detail = "") => { const d = local(detail); checks.push({ name, ok: !!ok, detail: d.slice(0, 600) }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${d ? ` - ${d.slice(0, 300)}` : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ENV = { ...process.env, BACKOFF_SCALE: "0.005" }; delete ENV.OPENROUTER_API_KEY;
const node = (a, cwd = HAR) => spawnSync("node", a, { cwd, encoding: "utf8", env: ENV, maxBuffer: 256 << 20 });
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const readCalls = (dir) => { const f = path.join(dir, "calls.jsonl"); return fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
const RUNJS = path.join(HAR, "run.mjs");
fs.mkdirSync(OUT, { recursive: true });
const t00 = Date.now();

// ---------- 1. Questions (mock seed) ----------
const draw = node([path.join(VB3, "draw.mjs"), MOCK_SEED, RUN, "--mix", "omni=4,bbeh=36"], REPL);
const QF = path.join(RUN, "questions", "validation.json"), OF = path.join(RUN, "questions", "validation-order.json"), MF = path.join(RUN, "questions", "MANIFEST.json");
const QS = fs.existsSync(QF) ? J(QF) : [], ORD = fs.existsSync(OF) ? J(OF) : { order: [], report: { sources: {} } }, MAN = fs.existsSync(MF) ? J(MF) : { files: {} };
const bySrc = QS.reduce((m, q) => ((m[q.domain] = (m[q.domain] || 0) + 1), m), {});
check("40 questions drawn with the MOCK seed (4 Omni-MATH, 36 BIG-Bench Extra Hard), none used before", draw.status === 0 && QS.length === 40 && bySrc.omni === 4 && bySrc.bbeh === 36 && MAN.checks?.items_used_before === 0, (draw.stdout || draw.stderr).trim());
check("manifest hashes match the files; not the plan's seed", MAN.plan_seed === false && MAN.seed === MOCK_SEED && Object.keys(MAN.files).length === 3 && Object.entries(MAN.files).every(([f, h]) => sha(path.join(RUN, "questions", f)) === h));
const tasks = new Set(QS.filter((q) => q.domain === "bbeh").map((q) => q.stratum)), eligibleTasks = Object.keys(ORD.report.sources?.bbeh?.strata || {}).length;
check("ids V0001 onward in the run order; every eligible BIG-Bench Extra Hard task drawn (round-robin)", ORD.order.length === 40 && ORD.order.every((id, i) => id === `V${String(i + 1).padStart(4, "0")}` && QS[i].id === id) && tasks.size === eligibleTasks && QS.every((q) => q.validation === true && !("pilot" in q)), `${tasks.size} of ${eligibleTasks} tasks; types ${JSON.stringify(QS.reduce((m, q) => ((m[q.type] = (m[q.type] || 0) + 1), m), {}))}`);
const g1 = node([path.join(VB3, "draw.mjs"), PLAN_SEED, path.join(OUT, "guard-plan-seed")], REPL);
check("guard: the plan's seed is refused before freezing (nothing drawn)", g1.status === 5 && !fs.existsSync(path.join(OUT, "guard-plan-seed", "questions", "validation.json")), g1.stderr.trim());
const g2 = node([path.join(VB3, "draw.mjs"), MOCK_SEED, RUN, "--mix", "omni=4,bbeh=36"], REPL);
check("guard: a draw never replaces an earlier one", g2.status === 2 && sha(QF) === MAN.files["validation.json"], g2.stderr.trim());

// ---------- 2. Run against the mock; kill partway; resume ----------
const startMock = (port, mode) => new Promise((res, rej) => { const p = spawn("node", [path.join(HAR, "test/mock-provider.mjs"), String(port), path.join(RUN, "questions"), mode], { cwd: HAR, env: ENV }); p.stdout.once("data", () => res(p)); p.once("exit", (c) => rej(new Error(`mock exited ${c}`))); });
const PORT = 8960 + Math.floor(Math.random() * 30);
const mock = await startMock(PORT, "varied-slow");
const BASE = `http://127.0.0.1:${PORT}/api/v1`;
const runArgs = [RUNJS, "--profile", "validation-b3", "--run-dir", RUN, "--base", BASE, "--cap", "5"];
const countEnds = () => { let n = 0; const raw = path.join(RUN, "raw"); if (!fs.existsSync(raw)) return 0; for (const s of fs.readdirSync(raw)) for (const f of fs.readdirSync(path.join(raw, s))) n += readGz(path.join(raw, s, f)).filter((r) => r.type === "end").length; return n; };
const child = spawn("node", runArgs, { cwd: HAR, env: ENV, stdio: "ignore" });
const t0 = Date.now();
while (countEnds() < 70 && Date.now() - t0 < 180_000) await sleep(250);
child.kill("SIGKILL");
await sleep(600);
const passFiles = PROF.sources.flatMap((s) => PASSES[s].map((k) => ({ s, k, file: path.join(RUN, "results", s, `${SET}-pass${k}.json`), raw: path.join(RUN, "raw", s, `${SET}-pass${k}.jsonl.gz`) })));
const savedAtKill = {};
for (const p of passFiles) for (const f of [p.file, `${p.file}.partial`]) if (fs.existsSync(f)) for (const [id, a] of Object.entries(J(f).answers || {})) savedAtKill[`${p.s}|${p.k}|${id}`] = a.raw?.uid;
const endsAtKill = countEnds();
check("runner killed mid-run with SIGKILL", Object.keys(savedAtKill).length > 0 && Object.keys(savedAtKill).length < 200, `${Object.keys(savedAtKill).length} answers saved, ${endsAtKill} end records at the kill`);
const resume = node(runArgs);
check("resumed run finishes (exit 0)", resume.status === 0, (resume.stdout.trim().split("\n").pop() || resume.stderr.trim()).slice(25, 260));

// ---------- 3. Checks on the finished run ----------
const QC = fs.existsSync(path.join(RUN, "questions-complete.json")) ? J(path.join(RUN, "questions-complete.json")) : { complete: [], incomplete: ["missing file"] };
check("every question complete for every source and pass, in the run order; cap not reached", QC.complete.length === 40 && QC.incomplete.length === 0 && !QC.cap_reached && QC.complete.every((id, i) => id === ORD.order[i]), `${QC.complete.length} complete, ${QC.incomplete.length} incomplete`);
check("Claude Haiku runs A, B and C and Gemma passes 1 and 2 saved, 40 answers each", passFiles.every((p) => fs.existsSync(p.file) && Object.keys(J(p.file).answers).length === 40), passFiles.map((p) => `${p.s.split("@")[0]} p${p.k}: ${fs.existsSync(p.file) ? Object.keys(J(p.file).answers).length : "none"}`).join("; "));
const calls = readCalls(RUN);
check("Gemma has no pass 3 (no answers file, no raw log, no request)", !fs.existsSync(path.join(RUN, "results", GEMMA, `${SET}-pass3.json`)) && !fs.existsSync(path.join(RUN, "raw", GEMMA, `${SET}-pass3.jsonl.gz`)) && !calls.some((c) => c.source === GEMMA && c.pass === 3), `${calls.length} attempts logged`);
const expectBody = (name) => { const src = CONFIG.sources[name], want = { ...CONFIG.defaults.sent, ...(src.sent || {}) }; for (const k of src.unset || []) delete want[k]; return { want, unset: src.unset || [], system: src.system_prompt === "paid" ? CONFIG.paid_system_prompt : CONFIG.system_prompt }; };
let lost = 0, reasked = 0, abandoned = 0, truncated = 0, noEnd = 0, mismatch = 0, badReq = 0, requests = 0, total = 0, emptyContent = 0, noConf = 0, confAnswers = 0, unavailable = 0, notLocal = 0, got429 = 0;
for (const p of passFiles) {
  if (!fs.existsSync(p.file)) continue;
  const j = J(p.file), R = readGz(p.raw);
  truncated += R.truncated;
  const ends = new Map(R.filter((r) => r.type === "end").map((r) => [r.uid, r])), starts = R.filter((r) => r.type === "start");
  for (const uid of new Set(starts.map((r) => r.uid))) if (!ends.has(uid)) abandoned++;
  const okByQ = {};
  for (const e of ends.values()) if (e.outcome === "ok" || e.outcome === "no answer") okByQ[e.id] = (okByQ[e.id] || 0) + 1;
  reasked += Object.values(okByQ).filter((n) => n > 1).length;
  for (const e of ends.values()) for (const rq of e.requests || []) if (rq.status === 429) got429++; // the router retries a 429 within the attempt
  for (const r of starts) {
    requests++;
    const b = r.request.body, E = expectBody(p.s);
    const settingsOk = Object.entries(E.want).every(([k, v]) => JSON.stringify(b[k]) === JSON.stringify(v)) && E.unset.every((k) => !(k in b));
    if (!settingsOk || b.messages?.length !== 2 || b.messages?.[0]?.content !== E.system || b.model !== CONFIG.sources[p.s].model || b.provider?.allow_fallbacks !== false || b.provider?.only?.[0] !== CONFIG.sources[p.s].endpoint || r.request.header_names.some((h) => /authorization/i.test(h))) badReq++;
    if (!String(r.request.url || "").startsWith(`http://127.0.0.1:${PORT}/`)) notLocal++;
  }
  for (const [id, a] of Object.entries(j.answers)) {
    total++;
    const k = `${p.s}|${p.k}|${id}`;
    if (k in savedAtKill && savedAtKill[k] !== a.raw?.uid) lost++;
    const e = ends.get(a.raw?.uid);
    if (!e) { noEnd++; continue; }
    if (a.from === "unavailable") { unavailable++; continue; }
    if (CONFIG.sources[p.s].confidence) { confAnswers++; if (!(a.confidence >= 0 && a.confidence <= 100) || a.confidence !== e.confidence) noConf++; }
    if (!e.content) emptyContent++;
    if (extract(e.content).answer !== a.answer) mismatch++;
    if (extractR4(e.content).answer !== a.answer_pinned) mismatch++;
  }
}
check("no saved answer lost or replaced after the kill", lost === 0, `${lost} lost of ${Object.keys(savedAtKill).length} saved at the kill`);
check("no question answered twice in a pass", reasked === 0, `${reasked}`);
check("attempts cut off by the kill are findable (a start record without an end record)", abandoned > 0, `${abandoned} cut off`);
check("raw logs read back whole", truncated === 0, `${truncated} damaged records`);
check("every answer has its end record", noEnd === 0, `${total} answers, ${noEnd} without; ${unavailable} unavailable`);
check("stored answers re-extract from the logged full reply (v2 and pinned)", mismatch === 0, `${mismatch} mismatches`);
check("answered replies have their full text logged", emptyContent === 0, `${emptyContent} empty`);
check("every request has its configured settings, the strict pin to its endpoint, and no key in the log", requests > 0 && badReq === 0, `${requests} requests, ${badReq} bad`);
check("every request went to the local mock (127.0.0.1); nothing left this machine", requests > 0 && notLocal === 0, `${notLocal} elsewhere`);
check("Claude: every answer has its stated confidence (0-100), read from the full reply", confAnswers > 0 && noConf === 0, `${confAnswers} answers, ${noConf} without`);
const outcomes = calls.reduce((m, c) => ((m[c.outcome] = (m[c.outcome] || 0) + 1), m), {});
check("faults injected and recovered from: 429s, empty replies and dropped streams", got429 + (outcomes["429"] || 0) > 0 && (outcomes.empty || 0) > 0 && (outcomes.outage || 0) > 0 && QC.complete.length === 40, `${got429} requests answered 429 (retried by the router); attempt outcomes ${JSON.stringify(outcomes)}`);
const ic = node([path.join(HAR, "tools/integrity-check.mjs"), RUN, "validation-b3"]);
check("integrity check (the pilot's, with per-source passes) passes", ic.status === 0, ic.stdout.trim().split("\n")[0]);
// The varied mock: disagreements and mistakes for both models.
const A = (s, k) => J(path.join(RUN, "results", s, `${SET}-pass${k}.json`)).answers;
const HA = A(HAIKU, 1), HB = A(HAIKU, 2), HC = A(HAIKU, 3), G1 = A(GEMMA, 1), G2 = A(GEMMA, 2);
const okR = (q, a) => a && a.from !== "unavailable" && a.answer != null && (() => { try { return norm(q, a.answer) != null; } catch { return false; } })();
const rightR = (q, a) => okR(q, a) && (() => { try { return grade(q, a.answer) === true; } catch { return false; } })();
const sameR = (q, a, b) => { try { return same(q, a, b) === true; } catch { return false; } };
let dAB = 0, wH = 0, nH = 0, wG = 0, nG = 0;
for (const q of QS) { if (okR(q, HA[q.id]) && okR(q, HB[q.id]) && !sameR(q, HA[q.id].answer, HB[q.id].answer)) dAB++; for (const a of [HA, HB, HC]) if (okR(q, a[q.id])) { nH++; wH += rightR(q, a[q.id]) ? 0 : 1; } for (const a of [G1, G2]) if (okR(q, a[q.id])) { nG++; wG += rightR(q, a[q.id]) ? 0 : 1; } }
check("the varied mock produced disagreements and mistakes for both models", dAB > 0 && wH > 0 && wG > 0, `Claude runs A and B differ on ${dAB} of 40 questions; Claude wrong ${wH} of ${nH} (${((100 * wH) / nH).toFixed(0)}%; the mock aims at about 27%), Gemma wrong ${wG} of ${nG} (${((100 * wG) / nG).toFixed(0)}%; aims at about 38%)`);

// ---------- 4. Guards on the paid path ----------
const gn = node([RUNJS, "--profile", "validation-b3", "--run-dir", path.join(OUT, "guard-noapproval"), "--base", "https://192.0.2.1/api/v1"]);
check("guard: a non-local provider without APPROVED.json is refused before any request", gn.status === 5 && /Nothing was sent/.test(gn.stderr) && !fs.existsSync(path.join(OUT, "guard-noapproval", "calls.jsonl")), gn.stderr.trim());
// A TEST approval (scope validation-b3) against the mock: the paid run's own path, with the frozen-record check.
const GA = path.join(OUT, "guard-approval"), GRUN = path.join(GA, "run");
fs.mkdirSync(GA, { recursive: true }); fs.cpSync(path.join(RUN, "questions"), path.join(GRUN, "questions"), { recursive: true });
fs.writeFileSync(path.join(GA, "PLAN-TEST.md"), "Dry-run test plan. Not the plan.\n");
const keyNow = await fetch(`${BASE}/key`).then((r) => r.json()).then((j) => j.data.usage);
// The runner's worst case per question (run.mjs worstOf x tries), at the mock's listed prices: a test cap that fits the
// largest question plus about $0.03 of actual spend, so a run must stop partway, between questions.
const priceOf = async (s) => { const j = await fetch(`${BASE}/models/${CONFIG.sources[s].model}/endpoints`).then((r) => r.json()); const e = j.data.endpoints.find((x) => x.tag === CONFIG.sources[s].endpoint) || j.data.endpoints[0]; return { in: Number(e.pricing.prompt) * 1e6, out: Number(e.pricing.completion) * 1e6 }; };
const PRICES = Object.fromEntries(await Promise.all(PROF.sources.map(async (s) => [s, await priceOf(s)])));
const sysOf = (s) => (CONFIG.sources[s].system_prompt === "paid" ? CONFIG.paid_system_prompt : CONFIG.system_prompt), maxTokOf = (s) => ({ ...CONFIG.defaults.sent, ...(CONFIG.sources[s].sent || {}) }).max_tokens;
const worstQ = (q) => PROF.sources.reduce((t, s) => t + PASSES[s].length * PROF.question_major.billed_tries_reserved_per_call * (((Math.ceil((sysOf(s).length + q.prompt.length) / 3) + 50) * PRICES[s].in + maxTokOf(s) * PRICES[s].out) / 1e6), 0);
const maxWorst = Math.max(...QS.map(worstQ));
const capT = Number((keyNow + maxWorst + 0.03).toFixed(4));
fs.writeFileSync(path.join(GA, "APPROVED-TEST.json"), JSON.stringify({ scope: "validation-b3", user_words: "TEST ONLY: dry-run guard check against the local mock; not an approval", cap_usd: capT, plan_sha256: sha(path.join(GA, "PLAN-TEST.md")) }, null, 1));
fs.writeFileSync(path.join(GA, "FROZEN-TEST.md"), "Dry-run frozen record: nothing recorded yet.\n");
const gaArgs = [RUNJS, "--profile", "validation-b3", "--run-dir", GRUN, "--base", BASE, "--approval", path.join(GA, "APPROVED-TEST.json"), "--plan", path.relative(HAR, path.join(GA, "PLAN-TEST.md")), "--frozen", path.relative(HAR, path.join(GA, "FROZEN-TEST.md"))];
const ga = node(gaArgs);
check("guard: under an approval, questions not recorded in the frozen record are refused before any model request", ga.status === 5 && /isn't recorded/.test(ga.stdout + ga.stderr) && readCalls(GRUN).length === 0, (ga.stdout + ga.stderr).trim().split("\n").pop());
fs.appendFileSync(path.join(GA, "FROZEN-TEST.md"), `validation.json sha256 ${sha(path.join(GRUN, "questions/validation.json"))}\nvalidation-order.json sha256 ${sha(path.join(GRUN, "questions/validation-order.json"))}\n`);
const gb = node(gaArgs);
const gqc = fs.existsSync(path.join(GRUN, "questions-complete.json")) ? J(path.join(GRUN, "questions-complete.json")) : { complete: [], incomplete: [] };
const gSpent = readCalls(GRUN).reduce((s, c) => s + (Number(c.billed_usd) || 0), 0);
const gPartial = gqc.complete.filter((id) => !PROF.sources.every((s) => PASSES[s].every((k) => { const f = [`${SET}-pass${k}.json`, `${SET}-pass${k}.json.partial`].map((x) => path.join(GRUN, "results", s, x)).find((x) => fs.existsSync(x)); return f && id in J(f).answers; }))).length;
check("with the questions recorded, the approved path runs; the cap stops it between questions, every started question complete", gb.status === 6 && /CAP REACHED/.test(gb.stdout) && gqc.complete.length > 0 && gqc.complete.length < 40 && gqc.incomplete.length === 0 && gPartial === 0 && keyNow + gSpent <= capT + 1e-9, `exit ${gb.status}; ${gqc.complete.length} of 40 complete at a test cap of $${capT} (key usage before $${keyNow.toFixed(4)}, largest worst case per question $${maxWorst.toFixed(4)}, spent $${gSpent.toFixed(4)}); ${gPartial} partial`);
mock.kill();

// ---------- 5. The analysis ----------
const AN = path.join(OUT, "analysis"), AN2 = path.join(OUT, "analysis-repeat");
const an = node([path.join(VB3, "analysis.mjs"), "--run-dir", RUN, "--params", PARAMS, "--out", AN, "--resamples", RESAMPLES], REPL);
check("analysis runs on the finished run (exit 0)", an.status === 0, (an.stdout || an.stderr).trim().split("\n").pop());
const R = fs.existsSync(`${AN}.json`) ? J(`${AN}.json`) : {};
const has = (o, ks) => ks.every((k) => o && k in o);
const X = ["X1", "X2", "X3", "X4", "X5", "X6"], S = ["S1", "S2", "S3", "S4", "S5", "S6"], MODELS = ["M1", "M2", "M3", "M2cv", "M3cv", "M3c", "M3gg"], STRATS = ["B3", "claudeJudged", "CCC", "CCGG", "B3below90", "B3gemma2"];
const VERDICTS = ["cross-model advantage", "same-model advantage", "mixed", "no practically meaningful advantage", "inconclusive"];
const CLASSES = ["cross-model better", "same-model better", "cross-model better, within the margin", "same-model better, within the margin", "equivalent within the margin", "inconclusive"];
const sections = {
  "primary H_C (C1, C2) and H_D, Holm": has(R.primary?.tests, ["H_C", "H_D"]) && has(R.primary?.H_C, ["C1", "C2"]) && Array.isArray(R.primary?.H_D?.ci),
  "family A S1-S6, Holm": has(R.familyA?.tests, S) && has(R.familyA?.estimates, S),
  "family B X1-X6: three claim types, each with Holm": has(R.familyB?.crossModelBetter, X) && has(R.familyB?.sameModelBetter, X) && has(R.familyB?.equivalent, X),
  "family B classes, and separate detection and correction verdicts": X.every((k) => CLASSES.includes(R.familyB?.estimates?.[k]?.class) && R.familyB.estimates[k].margin > 0) && ["detection", "correction"].every((t) => VERDICTS.some((v) => R.familyB?.verdicts?.[t]?.verdict?.startsWith(v))) && R.familyB?.verdicts?.detection?.anchorForNoAdvantage === "X6" && R.familyB?.verdicts?.correction?.anchorForNoAdvantage === "X1",
  "detection models: AUROC, AUPRC, log-loss, Brier, calibration, review rates": MODELS.every((m) => has(R.models?.[m], ["auroc", "auprc", "logLoss", "brier", "calibration", "atReviewRates"]) && R.models[m].calibration.reliability.length === 10 && Object.keys(R.models[m].atReviewRates).length === 4),
  "practical: mistakes caught per 1,000 at each review rate with its interval, and the mean": ["gemmaVsThirdClaude", "twoGemmaPassesVsThirdClaude", "gemmaVsNoThird"].every((k) => R.practical?.[k]?.at?.length === 4 && R.practical[k].at.every((x) => Array.isArray(x.ci) && "rate" in x) && Array.isArray(R.practical[k].mean?.ci)),
  "correction strategies": has(R.correction, STRATS) && STRATS.every((s) => has(R.correction[s], ["net", "broken", "fixes", "accBefore", "accAfter", "review"])),
  "subgroups: both benchmarks, every task, Omni-MATH bands, answer types": has(R.subgroups, ["BIG-Bench Extra Hard", "Omni-MATH", "numeric", "letter", "word"]) && Object.keys(R.subgroups || {}).filter((k) => k.startsWith("BBEH: ")).length === tasks.size,
  "source-balanced summary and two-level intervals": has(R.sourceBalanced, ["B3net", "X3", "X6"]) && has(R.twoLevelIntervals, ["C1", "HD", "X3", "X6"]),
  "missing answers per call and end to end": Object.keys(R.missing?.bySource || {}).length === 5 && has(R.missing?.endToEnd, ["slots", "noCheck", "B3", "CCC"]),
  "retries and actual cost per call": Object.keys(R.retries || {}).length === 5 && has(R.runCost, ["pipelineCostUSD", "localOutageCostUSD", "allBilledUSD"]),
  "latency and cost per pipeline; value per dollar and per second": has(R.costLatency?.correction, ["CC", "CCG", "CCC", "CCGG"]) && has(R.costLatency?.detection, ["M2", "M3", "M3c", "M3gg"]) && has(R.value, ["gemmaVsNoThird", "gemmaVsThirdClaude", "equalCostRatio"]),
  "exploratory estimates, every pair of models, missing-confidence sensitivity": has(R.exploratory, ["M3vsM1AUROC", "logLossM1minusM3", "claudeJudgedBroken", "CCCbroken", "pairsPer1000", "missingConfidenceSensitivity"]) && Object.keys(R.exploratory.pairsPer1000).length === 21,
};
const missingSections = Object.entries(sections).filter(([, ok]) => !ok).map(([k]) => k);
check("every section the plan reports is present", an.status === 0 && missingSections.length === 0, missingSections.length ? `missing: ${missingSections.join("; ")}` : `${Object.keys(sections).length} sections`);
const mdText = fs.existsSync(`${AN}.md`) ? fs.readFileSync(`${AN}.md`, "utf8") : "";
check("the written report has every table and no unfilled value", ["## Primary", "## Family A", "## Family B", "**Detection verdict**", "**Correction verdict**", "## Practical", "5% reviewed", "Mean of the four", "## Detection models", "## Cost and latency", "## By benchmark and task", "## Missing answers", "## Retries and actual cost", "## Exploratory"].every((h) => mdText.includes(h)) && !/undefined|NaN|\[object/.test(mdText), `${mdText.split("\n").length} lines`);
// Independent recount of B3 and C+C+C from the answer files (the plan's definitions, written again here).
let units = 0, b3f = 0, b3b = 0, cf = 0, cb = 0, wrong0 = 0;
const done = new Set(QC.complete);
for (const q of QS) {
  if (!done.has(q.id)) continue;
  for (const [first, second] of [[HA, HB], [HB, HA]]) {
    const a = first[q.id], b = second[q.id];
    if (!okR(q, a)) continue;
    units++; const r0 = rightR(q, a); if (!r0) wrong0++;
    const differ = okR(q, b) && !sameR(q, a.answer, b.answer);
    const votes2 = (j) => differ && okR(q, j) && sameR(q, j.answer, b.answer);
    const fB3 = votes2(G1[q.id]) ? b.answer : a.answer, fC = votes2(HC[q.id]) ? b.answer : a.answer;
    const okB3 = (() => { try { return grade(q, fB3) === true; } catch { return false; } })(), okC = (() => { try { return grade(q, fC) === true; } catch { return false; } })();
    if (!r0 && okB3) b3f++; if (r0 && !okB3) b3b++; if (!r0 && okC) cf++; if (r0 && !okC) cb++;
  }
}
const near = (x, y) => Math.abs(x - y) < 1e-9;
check("independent recount matches the analysis: units, mistakes, B3 and C+C+C fixed and broken", units === R.units && wrong0 === R.mistakes && near(R.correction?.B3?.net, (100 * (b3f - b3b)) / units) && near(R.correction?.B3?.broken, (100 * b3b) / units) && near(R.correction?.CCC?.net, (100 * (cf - cb)) / units) && near(R.correction?.CCC?.broken, (100 * cb) / units), `${units} units, ${wrong0} wrong; B3 fixed ${b3f}, broke ${b3b}; C+C+C fixed ${cf}, broke ${cb}`);
const an2 = node([path.join(VB3, "analysis.mjs"), "--run-dir", RUN, "--params", PARAMS, "--out", AN2, "--resamples", RESAMPLES], REPL);
const strip = (f) => { const j = J(f); delete j.made_at; return JSON.stringify(j); };
check("the analysis is reproducible (a second run gives identical results)", an2.status === 0 && strip(`${AN}.json`) === strip(`${AN2}.json`));
// Missing answers: a copy of the run with answers removed or made unreadable.
const MR = path.join(OUT, "run-missing");
fs.cpSync(RUN, MR, { recursive: true, filter: (src) => !src.includes(`${path.sep}raw`) });
const edits = { [`${HAIKU}|3`]: 3, [`${GEMMA}|2`]: 2, [`${HAIKU}|2`]: 2, [`${GEMMA}|1`]: 1 };
const removed = {};
for (const [key, n] of Object.entries(edits)) {
  const [s, k] = key.split("|"), f = path.join(MR, "results", s, `${SET}-pass${k}.json`), j = J(f);
  const ids = Object.keys(j.answers).filter((id) => j.answers[id].from !== "unavailable").slice(0, n);
  for (const id of ids) j.answers[id] = { answer: null, answer_pinned: null, from: "unavailable", reason: "dry-run: removed to test the missing-answer rules", attempts: 3, raw: j.answers[id].raw };
  removed[key] = ids; fs.writeFileSync(f, JSON.stringify(j));
}
{ const f = path.join(MR, "results", HAIKU, `${SET}-pass1.json`), j = J(f), qOf = new Map(QS.map((q) => [q.id, q])), id = Object.keys(j.answers).find((x) => ["int", "dec", "frac"].includes(qOf.get(x)?.type) && okR(qOf.get(x), j.answers[x])); j.answers[id] = { ...j.answers[id], answer: "this is not an answer", answer_from: "dry-run", from: "dry-run unreadable" }; removed.unreadableA = [id]; fs.writeFileSync(f, JSON.stringify(j)); }
const am = node([path.join(VB3, "analysis.mjs"), "--run-dir", MR, "--params", PARAMS, "--out", path.join(OUT, "analysis-missing"), "--resamples", "200"], REPL);
const M = fs.existsSync(path.join(OUT, "analysis-missing.json")) ? J(path.join(OUT, "analysis-missing.json")) : {};
const base = R.missing?.bySource || {}, mm = M.missing?.bySource || {};
const dUn = (lab) => (mm[lab]?.unavailable ?? NaN) - (base[lab]?.unavailable ?? NaN);
check("missing answers: counted per call, the units shrink, the analysis completes", am.status === 0 && dUn("Claude run C") === 3 && dUn("Gemma pass 2") === 2 && dUn("Claude run B") === 2 && dUn("Gemma pass 1") === 1 && (mm["Claude run A"]?.unreadable ?? 0) - (base["Claude run A"]?.unreadable ?? 0) === 1 && M.units < R.units && M.missing.endToEnd.slots === R.missing.endToEnd.slots, `units ${R.units} -> ${M.units}; unavailable: run B +${dUn("Claude run B")}, run C +${dUn("Claude run C")}, Gemma 1 +${dUn("Gemma pass 1")}, Gemma 2 +${dUn("Gemma pass 2")}; ${(am.stdout || am.stderr).trim().split("\n").pop()}`);

// ---------- report ----------
const files = ["run.mjs", "config/sources.json", ...fs.readdirSync(path.join(HAR, "lib")).sort().map((f) => `lib/${f}`), "test/mock-provider.mjs", "test/dry-run-validation.mjs", "test/scale-test-analysis.mjs", "tools/integrity-check.mjs"].map((f) => [`validation-b3/harness/${f}`, sha(path.join(HAR, f))]);
for (const f of ["validation-b3/draw.mjs", "validation-b3/analysis.mjs", "gen/hard.mjs", "lib/grade2.mjs"]) files.push([f, sha(path.join(REPL, f))]);
const report = {
  made_at: new Date().toISOString(), minutes: Number(((Date.now() - t00) / 60000).toFixed(1)), result: checks.every((c) => c.ok) ? "PASS" : "FAIL", passed: checks.filter((c) => c.ok).length, of: checks.length,
  zeroCost: "every request went to a mock on 127.0.0.1; no API key was read; nothing was spent",
  mockSeed: MOCK_SEED, planSeedUsed: false, questions: QS.length, mix: bySrc, resamplesForSpeed: Number(RESAMPLES), resamplesInThePlan: 10000,
  params: { file: path.basename(PARAMS), sha256: sha(PARAMS), status: J(PARAMS).status },
  checks, run: { attempts: calls.length, outcomes, savedAtKill: Object.keys(savedAtKill).length, endsAtKill, answers: total, unavailable },
  analysisOnMock: { verdicts: { detection: R.familyB?.verdicts?.detection?.verdict, correction: R.familyB?.verdicts?.correction?.verdict }, units: R.units, mistakes: R.mistakes, note: "mock data: the numbers test the code path, not any hypothesis" },
  missingTest: { removed },
  codeSha256: Object.fromEntries(files),
};
fs.writeFileSync(path.join(OUT, "DRY-RUN-REPORT.json"), JSON.stringify(report, null, 1));
console.log(`\n${report.result}: ${report.passed} of ${report.of} checks, ${report.minutes} min -> ${path.relative(REPL, path.join(OUT, "DRY-RUN-REPORT.json"))}`);
process.exit(report.result === "PASS" ? 0 : 1);
