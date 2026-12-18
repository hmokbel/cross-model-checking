// Zero-cost scale test of the validation analysis at the planned size: 3,200 questions and 10,000 resamples. No model
// call, no mock server, nothing spent. Answers are SYNTHETIC: drawn at random, with the planned error rates and
// correlated mistakes, to check that the analysis finishes, how long it takes and how much memory it needs, and that
// every section is filled at full size (subgroup intervals included). The numbers it produces mean nothing.
//   node validation-b3/harness/test/scale-test-analysis.mjs [--resamples 10000]
//     -> validation-b3/harness/test/out/scale-<time>/SCALE-TEST-REPORT.json
// The questions are drawn with draw.mjs and a MOCK seed (never the plan's), at the plan's mix.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname), HAR = path.resolve(HERE, ".."), VB3 = path.resolve(HAR, ".."), REPL = path.resolve(VB3, "..");
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const RESAMPLES = String(opt("resamples", "10000")), PARAMS = path.join(VB3, "frozen-parameters.draft-v3.json");
const OUT = path.join(HERE, "out", `scale-${new Date().toISOString().replace(/[:.]/g, "-")}`), RUN = path.join(OUT, "run");
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra", SET = "validation";
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const h01 = (s) => parseInt(crypto.createHash("sha256").update(s).digest("hex").slice(0, 8), 16) / 4294967296;
fs.mkdirSync(OUT, { recursive: true });

// 1. Questions at the plan's mix, mock seed.
const d = spawnSync("node", [path.join(VB3, "draw.mjs"), "validation-b3-scale-mock", RUN], { cwd: REPL, encoding: "utf8" });
if (d.status !== 0) { console.error(d.stderr || d.stdout); process.exit(1); }
const QS = J(path.join(RUN, "questions", "validation.json"));

// 2. Synthetic answers (the mock's rule: a hidden difficulty per question; Claude wrong about 27%, Gemma about 38%;
// 60% of wrong answers share one wrong value); 5% of calls unavailable, 1% unreadable.
function wrongValue(q, v) {
  if (q.type === "int") return String(BigInt(q.answer) + BigInt(v));
  if (q.type === "dec") return (Number(q.answer) + v * 10 * 10 ** -(q.k ?? 2)).toFixed(q.k ?? 2);
  if (q.type === "frac") { const [a, b] = q.answer.includes("/") ? q.answer.split("/") : [q.answer, "1"]; return `${Number(a) + v}/${b}`; }
  if (q.type === "letter") { const L = "ABCDEFGHIJ"; return L[(L.indexOf(q.answer) + v) % 10]; }
  const w = String(q.answer).toLowerCase();
  return v === 1 ? (w === "yes" ? "no" : w === "no" ? "yes" : `${q.answer}x`) : `${q.answer}y`;
}
const calls = [];
let t = Date.parse("2026-12-16T00:00:00Z");
for (const [src, passes, paid, rate, cost, secs] of [[HAIKU, [1, 2, 3], true, 0.27, 0.0043, 10], [GEMMA, [1, 2], false, 0.38, 0.001, 29]]) for (const p of passes) {
  const answers = {};
  for (const q of QS) {
    const key = `${q.id}|${src}|${p}`, u = h01(`u|${key}`), dif = h01(`difficulty|${q.id}`), miss = h01(`miss|${key}`);
    const tries = miss < 0.05 ? 3 : h01(`retry|${key}`) < 0.08 ? 2 : 1, ms = Math.round(1000 * secs * (0.4 + 1.2 * h01(`ms|${key}`)));
    for (let a = 1; a <= tries; a++) { const st = t; t += 1000; calls.push({ source: src, set: SET, pass: p, id: q.id, attempt: a, start: new Date(st).toISOString(), end: new Date(st + ms).toISOString(), ms, outcome: a < tries || miss < 0.05 ? (a % 2 ? "empty" : "429") : "ok", billed_usd: a < tries && a % 2 === 0 ? 0 : cost }); }
    if (miss < 0.05) { answers[q.id] = { answer: null, answer_pinned: null, from: "unavailable", reason: "synthetic", attempts: 3, raw: { uid: key } }; continue; }
    const wrong = u < rate * (0.3 + 1.4 * dif), ans = miss < 0.06 ? "unreadable reply" : wrong ? wrongValue(q, h01(`v|${key}`) < 0.6 ? 1 : 2) : q.answer;
    answers[q.id] = { answer: ans, from: "synthetic", ...(paid ? { confidence: wrong ? 40 + Math.floor(50 * h01(`c|${key}`)) : 70 + Math.floor(30 * h01(`c|${key}`)) } : {}), raw: { uid: key } };
  }
  fs.mkdirSync(path.join(RUN, "results", src), { recursive: true });
  fs.writeFileSync(path.join(RUN, "results", src, `${SET}-pass${p}.json`), JSON.stringify({ set: SET, pass: p, synthetic: true, answers }));
}
fs.writeFileSync(path.join(RUN, "calls.jsonl"), calls.map((c) => JSON.stringify(c)).join("\n") + "\n");
fs.writeFileSync(path.join(RUN, "questions-complete.json"), JSON.stringify({ note: "synthetic scale test", complete: QS.map((q) => q.id), incomplete: [], of: QS.length, cap_reached: false }));

// 3. The analysis at full size, timed, with its peak memory.
const t0 = Date.now();
const an = spawnSync("/usr/bin/time", ["-l", "node", path.join(VB3, "analysis.mjs"), "--run-dir", RUN, "--params", PARAMS, "--out", path.join(OUT, "analysis"), "--resamples", RESAMPLES], { cwd: REPL, encoding: "utf8", maxBuffer: 64 << 20 });
const minutes = (Date.now() - t0) / 60000, rss = Number(/(\d+)\s+maximum resident set size/.exec(an.stderr)?.[1] ?? NaN);
const R = fs.existsSync(path.join(OUT, "analysis.json")) ? J(path.join(OUT, "analysis.json")) : {};
const subs = Object.entries(R.subgroups || {}), withCI = subs.filter(([, v]) => v.B3net?.ci).length;
const report = {
  made_at: new Date().toISOString(), synthetic: "answers drawn at random: the numbers test size, time and completeness, nothing else",
  questions: QS.length, units: R.units, mistakes: R.mistakes, resamples: Number(RESAMPLES), exit: an.status, minutes: Number(minutes.toFixed(2)), peakMemoryMB: Number((rss / 1048576).toFixed(0)),
  subgroups: subs.length, subgroupsWithIntervals: withCI, subgroupsUnder20Questions: subs.filter(([, v]) => v.questions < 20).map(([k]) => k),
  overallOnSyntheticData: R.familyB?.overall, lastLine: (an.stdout || "").trim().split("\n").pop()?.replace(REPL, "."),
};
fs.writeFileSync(path.join(OUT, "SCALE-TEST-REPORT.json"), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
process.exit(an.status === 0 ? 0 : 1);
