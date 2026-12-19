// A stand-in for OpenRouter and for Ollama, for the zero-cost dry run. Nothing leaves this machine.
// VALIDATION HARNESS COPY: adds the "validation.json" question file and the modes "varied" and "varied-slow", in which
// answers and Claude's stated confidence vary by question, model and call, with correlated wrong answers, so the
// analysis sees disagreements. Fault injection (empty replies, 429s, dropped streams) is unchanged.
//   node test/mock-provider.mjs <port> <questions-dir> [mode]
// OpenRouter at http://127.0.0.1:<port>/api/v1: /key, /models/<m>/endpoints, /chat/completions (streamed),
// /generation?id=. Ollama at http://127.0.0.1:<port>/ollama: /api/version, /api/tags, /api/show,
// /v1/chat/completions.
// Replies are decided by the question's id and the call number, so the dry run knows what to expect:
//   - the answer is the key (right) when the question number is even, the key plus one (wrong) when it's odd
//     (number questions; other types reply with the key, so they're right);
//   - every 7th call is an empty reply: reasoning only, cut off at the token limit (finish_reason "length");
//   - every 13th call is a 429 with retry-after 1;
//   - every 17th call drops the stream after a few events (a connection cut mid-reply).
// Each answer is written several ways (an ANSWER line, \boxed{}, a "Final Answer:" heading then $$, two values
// "x ≈ y"), so grader v2 is exercised on full replies.
// Modes (3rd argument or the MOCK_MODE variable): "normal"; "badversion" (generation records name another model
// version); "slow" (each event waits 40 ms, so a run can be killed mid-call).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const [port = "8901", qdir = ".", modeArg] = process.argv.slice(2);
const MODE = modeArg || process.env.MOCK_MODE || "normal";
const CONFIG = JSON.parse(fs.readFileSync(new URL("../config/sources.json", import.meta.url), "utf8"));
const byPrompt = new Map();
for (const f of ["main.json", "external.json", "pilot.json", "validation.json"]) { const p = path.join(qdir, f); if (fs.existsSync(p)) for (const q of JSON.parse(fs.readFileSync(p, "utf8"))) byPrompt.set(q.prompt, q); }
const srcOf = (model) => Object.values(CONFIG.sources).find((s) => s.model === model);
const version = (model) => srcOf(model)?.version ?? model;
// The request a source must send, from the config: its settings, nothing it unsets, no stray fields.
// A model can serve several sources (gpt-oss-120b: the reasoning checker and the program checker): the request must
// match one of them exactly.
function settingsProblem(j) {
  const cands = Object.values(CONFIG.sources).filter((s) => s.model === j.model);
  if (!cands.length) return `unknown model ${j.model}`;
  const probs = cands.map((src) => settingsProblemFor(j, src));
  return probs.includes(null) ? null : probs[0];
}
function settingsProblemFor(j, src) {
  const want = { ...CONFIG.defaults.sent, ...(src.sent || {}) };
  for (const k of src.unset || []) { delete want[k]; if (k in j) return `${k} must not be sent for ${j.model}`; }
  for (const [k, v] of Object.entries(want)) if (JSON.stringify(j[k]) !== JSON.stringify(v)) return `${k} is ${JSON.stringify(j[k])}, config says ${JSON.stringify(v)}`;
  const allowed = new Set(["model", "messages", "provider", ...Object.keys(want)]);
  const extra = Object.keys(j).filter((k) => !allowed.has(k));
  if (extra.length) return `unexpected fields ${extra.join(",")}`;
  const sys = src.system_prompt === "paid" ? CONFIG.paid_system_prompt : src.system_prompt === "program" ? CONFIG.program_system_prompt : CONFIG.system_prompt;
  if (j.messages?.[0]?.content !== sys || j.messages.length !== 2) return "system prompt or message count differs";
  return null;
}
const HOSTS = { groq: "Groq", "deepinfra/fp8": "DeepInfra", "mistral/zdr": "Mistral", anthropic: "Anthropic" };
const QUANT = { groq: "unknown", "deepinfra/fp8": "fp8", "mistral/zdr": "unknown", anthropic: "unknown" };
let calls = 0, usage = 0.25;
const gens = new Map();
const json = (res, code, obj, headers = {}) => { res.writeHead(code, { "content-type": "application/json", ...headers }); res.end(JSON.stringify(obj)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VARIED = MODE === "varied" || MODE === "varied-slow";
const h01 = (s) => parseInt(crypto.createHash("sha256").update(s).digest("hex").slice(0, 8), 16) / 4294967296;
const perPM = new Map();
function wrongValue(q, variant) {
  if (q.type === "int") return String(BigInt(q.answer) + BigInt(variant));
  if (q.type === "dec") return (Number(q.answer) + variant * 10 * 10 ** -(q.k ?? 2)).toFixed(q.k ?? 2);
  if (q.type === "frac") { const [a, b] = q.answer.includes("/") ? q.answer.split("/") : [q.answer, "1"]; return `${Number(a) + variant}/${b}`; }
  if (q.type === "letter") { const L = "ABCDEFGHIJ"; return L[(L.indexOf(q.answer) + variant) % 10]; }
  const w = String(q.answer).toLowerCase();
  return variant === 1 ? (w === "yes" ? "no" : w === "no" ? "yes" : `${q.answer}x`) : `${q.answer}y`;
}
// Varied replies: a question has a hidden difficulty; each call of a model on it is wrong with a probability that grows
// with that difficulty (Claude about 27% on average, open models about 38%); 60% of wrong answers are the same wrong value.
function variedReply(q, model, n) {
  if (!q) return { text: "I could not find this question.\nANSWER: 0", conf: 50 };
  const key = `${q.id}|${model}`, k = (perPM.get(key) || 0) + 1; perPM.set(key, k);
  const paid = !!srcOf(model)?.paid_model, d = h01(`difficulty|${q.id}`), u = h01(`${key}|${k}`);
  const wrong = u < (paid ? 0.27 : 0.38) * (0.3 + 1.4 * d);
  const v = wrong ? wrongValue(q, h01(`variant|${key}|${k}`) < 0.6 ? 1 : 2) : q.answer;
  const conf = wrong ? 40 + Math.floor(h01(`conf|${key}|${k}`) * 50) : 70 + Math.floor(h01(`conf|${key}|${k}`) * 30);
  const style = n % 4;
  const text = style === 0 ? `Working it out step by step.\n\nANSWER: ${v}` : style === 1 ? `Let me think.\n\nThe result is \\boxed{${v}}.` : style === 2 ? `Some working.\n\n### Final Answer:\n\n$$\n\\boxed{${v}}\n$$` : `Done.\n\nANSWER: **${v}**`;
  return { text, conf };
}

function replyFor(q, n) {
  if (!q) return "I could not find this question.\nANSWER: 0";
  const num = Number(q.id.replace(/\D/g, ""));
  let v = q.answer;
  if (num % 2 === 1) {
    if (q.type === "int") v = String(BigInt(q.answer) + 1n);
    else if (q.type === "dec") v = (Number(q.answer) + 10 * 10 ** -(q.k ?? 2)).toFixed(q.k ?? 2);
    else if (q.type === "frac") { const [a, b] = q.answer.includes("/") ? q.answer.split("/") : [q.answer, "1"]; v = `${Number(a) + 1}/${b}`; }
  }
  const style = n % 4;
  if (style === 0) return `Working it out step by step.\n\nANSWER: ${v}`;
  if (style === 1) return `Let me think.\n\nThe result is \\boxed{${v}}.`;
  if (style === 2) return `Some working.\n\n### Final Answer:\n\n$$\n\\boxed{${v}}\n$$`;
  return q.type === "dec" ? `Converting.\n\nANSWER: 999.9 units ≈ ${v}` : `Done.\n\nANSWER: **${v}**`;
}

async function stream(res, { model, host, text, reasoning, finish, drop, n, tokensIn, tokensOut, price }) {
  const id = `gen-mock-${n}`;
  const cost = (tokensIn * price.in + tokensOut * price.out) / 1e6;
  gens.set(id, { id, model: MODE === "badversion" ? `${version(model)}-other` : version(model), provider_name: host, total_cost: cost, native_tokens_prompt: tokensIn, native_tokens_completion: tokensOut, finish_reason: finish });
  res.writeHead(200, { "content-type": "text/event-stream", "x-mock-call": String(n) });
  const ev = async (o) => { res.write(`data: ${JSON.stringify({ id, model, ...(host ? { provider: host } : {}), ...o })}\n\n`); if (MODE === "slow" || MODE === "varied-slow") await sleep(40); if (MODE === "veryslow") await sleep(400); };
  const pieces = [];
  for (let i = 0; i < reasoning.length; i += 40) pieces.push({ choices: [{ index: 0, delta: { reasoning: reasoning.slice(i, i + 40), content: "" } }] });
  for (let i = 0; i < text.length; i += 12) pieces.push({ choices: [{ index: 0, delta: { content: text.slice(i, i + 12) } }] });
  for (let i = 0; i < pieces.length; i++) {
    await ev(pieces[i]);
    if (drop && i === 3) { res.destroy(); return; }
  }
  await ev({ choices: [{ index: 0, delta: {}, finish_reason: finish }], usage: { prompt_tokens: tokensIn, completion_tokens: tokensOut, completion_tokens_details: { reasoning_tokens: Math.ceil(reasoning.length / 4) }, ...(host ? { cost } : {}) } });
  res.end("data: [DONE]\n\n");
}

const srv = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", async () => {
    const url = new URL(req.url, "http://x");
    const p = url.pathname;
    // ---- OpenRouter ----
    if (p === "/api/v1/key") return json(res, 200, { data: { usage, limit: 25 } });
    if (p.startsWith("/api/v1/models/") && p.endsWith("/endpoints")) {
      const model = p.slice("/api/v1/models/".length, -"/endpoints".length);
      return json(res, 200, { data: { id: model, endpoints: Object.entries(HOSTS).map(([tag, name]) => ({ tag, provider_name: name, quantization: QUANT[tag], status: 0, max_completion_tokens: 32768, context_length: 131072, pricing: { prompt: "0.0000002", completion: "0.0000006" } })) } });
    }
    if (p === "/api/v1/generation") { const g = gens.get(url.searchParams.get("id")); return g ? json(res, 200, { data: g }) : json(res, 404, { error: { message: "not found" } }); }
    const or = p === "/api/v1/chat/completions", ol = p === "/ollama/v1/chat/completions";
    if (or || ol) {
      const j = JSON.parse(body || "{}"), n = ++calls;
      if (or && (!j.provider || j.provider.allow_fallbacks !== false || !HOSTS[j.provider.only?.[0]])) return json(res, 400, { error: { message: "strict provider pinning missing" } });
      const bad = settingsProblem(j);
      if (bad) return json(res, 400, { error: { message: `settings differ from the config: ${bad}` } });
      if (n % 13 === 0) return json(res, 429, { error: { message: "rate limited" } }, { "retry-after": "1" });
      const q = byPrompt.get(j.messages?.[1]?.content);
      const host = or ? HOSTS[j.provider.only[0]] : null, price = { in: 0.2, out: 0.6 };
      if (n % 7 === 0) { usage += 0.0054; return stream(res, { model: j.model, host, text: "", reasoning: "Let me reason about this at length. ".repeat(60), finish: "length", n, tokensIn: 120, tokensOut: 9000, price }); }
      let text, vconf = null;
      if (VARIED) { const r = variedReply(q, j.model, n); text = r.text; vconf = r.conf; } else text = replyFor(q, n);
      if (j.messages?.[0]?.content === CONFIG.program_system_prompt) {
        const v = (replyFor(q, 0).match(/ANSWER: (.*)$/m) || [])[1] ?? "0";
        text = n % 11 === 0 ? "I can't write a program for this." : n % 9 === 0 ? "```python\nraise SystemExit(3)\n```" : `Here is the program.\n\n\`\`\`python\nprint(${JSON.stringify(v)})\n\`\`\``;
      }
      if (srcOf(j.model)?.confidence) { const cv = vconf ?? 60 + (n % 40); text = n % 5 === 0 ? text.replace(/\n?$/, "") + `, CONFIDENCE: ${cv}` : `${text}\nCONFIDENCE: ${cv}`; }
      usage += (120 * price.in + 300 * price.out) / 1e6;
      return stream(res, { model: j.model, host, text, reasoning: "Thinking briefly. ".repeat(5), finish: "stop", drop: n % 17 === 0, n, tokensIn: 120, tokensOut: 300, price });
    }
    // ---- Ollama ----
    if (p === "/ollama/api/version") return json(res, 200, { version: "0.40.21" });
    if (p === "/ollama/api/tags") { const s = CONFIG.sources["gpt-oss-20b@laptop"]; return json(res, 200, { models: [{ name: s.model, model: s.model, digest: s.digest, size: 13780173734, modified_at: "2026-12-13T00:00:00Z" }] }); }
    if (p === "/ollama/api/show") return json(res, 200, { details: { family: "gptoss", parameter_size: "20.9B", quantization_level: "MXFP4", format: "gguf" } });
    json(res, 404, { error: { message: `no route ${p}` } });
  });
});
srv.listen(Number(port), "127.0.0.1", () => console.log(`mock ready on ${port} (${MODE}), ${byPrompt.size} questions known`));
