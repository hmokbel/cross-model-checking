// Zero-cost check of the FROZEN analysis's false-positive rate under true equality. No model call, no mock server,
// nothing spent. Written after freezing, before any model call; it changes no frozen file.
//   node validation-b3/harness/test/null-check.mjs [--replicates 400] [--resamples 1000] [--parallel 6]
//     -> validation-b3/harness/test/out/null-<time>/NULL-CHECK-REPORT.json and .md
// Each replicate is a SYNTHETIC study at the planned size (3,200 questions, drawn once with a mock seed) in which all five
// answers to a question (Claude runs A, B, C; Gemma passes 1, 2) come from the same distribution: a hidden difficulty
// per question, the same error rate, 60% of wrong answers sharing one wrong value, 5% unavailable, 1% unreadable.
// Gemma pass 1 and Claude run C are then exchangeable, so X1, X2, X3 and X6 have a true difference of exactly zero.
// X4 and X5 set TWO Gemma passes against one Claude answer, so here they have a real (positive) difference: they are
// reported, but they are not counted as false positives.
// The frozen analysis (validation-b3/analysis.mjs, validation-b3/frozen-parameters.json) runs on every replicate.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname), VB3 = path.resolve(HERE, "..", ".."), REPL = path.resolve(VB3, "..");
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const R = Number(opt("replicates", 400)), B = String(opt("resamples", 1000)), PAR = Number(opt("parallel", 6));
const PARAMS = path.join(VB3, "frozen-parameters.json");
const OUT = path.join(HERE, "out", `null-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra", SET = "validation";
const h01 = (s) => parseInt(crypto.createHash("sha256").update(s).digest("hex").slice(0, 8), 16) / 4294967296;
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
fs.mkdirSync(OUT, { recursive: true });

// Questions, once, at the plan's mix, with a mock seed.
const d = spawnSync("node", [path.join(VB3, "draw.mjs"), "validation-b3-null-mock", path.join(OUT, "base")], { cwd: REPL, encoding: "utf8" });
if (d.status !== 0) { console.error(d.stderr || d.stdout); process.exit(1); }
const QDIR = path.join(OUT, "base", "questions"), QS = JSON.parse(fs.readFileSync(path.join(QDIR, "validation.json"), "utf8"));

function wrongValue(q, v) {
  if (q.type === "int") return String(BigInt(q.answer) + BigInt(v));
  if (q.type === "dec") return (Number(q.answer) + v * 10 * 10 ** -(q.k ?? 2)).toFixed(q.k ?? 2);
  if (q.type === "frac") { const [a, b] = q.answer.includes("/") ? q.answer.split("/") : [q.answer, "1"]; return `${Number(a) + v}/${b}`; }
  if (q.type === "letter") { const L = "ABCDEFGHIJ"; return L[(L.indexOf(q.answer) + v) % 10]; }
  const w = String(q.answer).toLowerCase();
  return v === 1 ? (w === "yes" ? "no" : w === "no" ? "yes" : `${q.answer}x`) : `${q.answer}y`;
}
function writeReplicate(r) {
  const dir = path.join(OUT, `r${r}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.symlinkSync(QDIR, path.join(dir, "questions"));
  for (const [src, p] of [[HAIKU, 1], [HAIKU, 2], [HAIKU, 3], [GEMMA, 1], [GEMMA, 2]]) {
    const answers = {};
    for (const q of QS) {
      const key = `null/${r}/${q.id}/${src}/${p}`, dif = h01(`null/${r}/difficulty/${q.id}`), miss = h01(`m|${key}`);
      if (miss < 0.05) { answers[q.id] = { answer: null, from: "unavailable" }; continue; }
      const wrong = h01(`u|${key}`) < 0.3 * (0.3 + 1.4 * dif), ans = miss < 0.06 ? "unreadable reply" : wrong ? wrongValue(q, h01(`v|${key}`) < 0.6 ? 1 : 2) : q.answer;
      answers[q.id] = { answer: ans, from: "synthetic", ...(src === HAIKU ? { confidence: wrong ? 40 + Math.floor(50 * h01(`c|${key}`)) : 70 + Math.floor(30 * h01(`c|${key}`)) } : {}) };
    }
    fs.mkdirSync(path.join(dir, "results", src), { recursive: true });
    fs.writeFileSync(path.join(dir, "results", src, `${SET}-pass${p}.json`), JSON.stringify({ set: SET, pass: p, synthetic: true, answers }));
  }
  fs.writeFileSync(path.join(dir, "questions-complete.json"), JSON.stringify({ complete: QS.map((q) => q.id), incomplete: [], of: QS.length }));
  return dir;
}
const runOne = (r) => new Promise((res) => {
  const dir = writeReplicate(r);
  const p = spawn("node", [path.join(VB3, "analysis.mjs"), "--run-dir", dir, "--params", PARAMS, "--out", path.join(dir, "analysis"), "--resamples", B], { cwd: REPL, stdio: ["ignore", "ignore", "pipe"] });
  let err = ""; p.stderr.on("data", (x) => (err += x));
  p.on("exit", (code) => {
    let row = { r, ok: false, err: err.slice(0, 300) };
    if (code === 0) {
      const A = JSON.parse(fs.readFileSync(path.join(dir, "analysis.json"), "utf8")), FB = A.familyB;
      row = { r, ok: true, units: A.units, est: Object.fromEntries(Object.entries(FB.estimates).map(([k, v]) => [k, v.est])), pCross: Object.fromEntries(Object.entries(FB.crossModelBetter).map(([k, v]) => [k, v.p])), pSame: Object.fromEntries(Object.entries(FB.sameModelBetter).map(([k, v]) => [k, v.p])), cross: Object.fromEntries(Object.entries(FB.crossModelBetter).map(([k, v]) => [k, v.rejected])), same: Object.fromEntries(Object.entries(FB.sameModelBetter).map(([k, v]) => [k, v.rejected])), equiv: Object.fromEntries(Object.entries(FB.equivalent).map(([k, v]) => [k, v.rejected])), verdicts: { detection: FB.verdicts.detection.verdict, correction: FB.verdicts.correction.verdict } };
    }
    fs.rmSync(dir, { recursive: true, force: true });
    res(row);
  });
});

const t0 = Date.now(), rows = [];
let next = 0;
await Promise.all(Array.from({ length: PAR }, async () => { while (next < R) { const r = next++; rows.push(await runOne(r)); if (rows.length % 50 === 0) console.log(`${rows.length} of ${R} replicates, ${((Date.now() - t0) / 60000).toFixed(1)} min`); } }));
const ok = rows.filter((x) => x.ok), n = ok.length;
const share = (f) => ok.filter(f).length / n;
const NULLS = ["X1", "X2", "X3", "X6"], ALT = ["X4", "X5"];
const per = Object.fromEntries([...NULLS, ...ALT].map((k) => [k, {
  meanEstimate: ok.reduce((s, x) => s + x.est[k], 0) / n,
  oneSidedP_at_0_025: { crossModelBetter: share((x) => x.pCross[k] <= 0.025), sameModelBetter: share((x) => x.pSame[k] <= 0.025) },
  oneSidedP_at_0_05: { crossModelBetter: share((x) => x.pCross[k] <= 0.05), sameModelBetter: share((x) => x.pSame[k] <= 0.05) },
  holmClaims: { crossModelBetter: share((x) => x.cross[k]), sameModelBetter: share((x) => x.same[k]), equivalent: share((x) => x.equiv[k]) },
}]));
const anyFalse = share((x) => NULLS.some((k) => x.cross[k] || x.same[k]));
const detFalse = share((x) => ["X3", "X6"].some((k) => x.cross[k] || x.same[k]));
const corrFalse = share((x) => ["X1", "X2"].some((k) => x.cross[k] || x.same[k]));
const ci95 = (p) => { const se = Math.sqrt((p * (1 - p)) / n); return [Math.max(0, p - 1.96 * se), Math.min(1, p + 1.96 * se)]; };
const verdictCounts = (t) => ok.reduce((m, x) => ((m[x.verdicts[t]] = (m[x.verdicts[t]] || 0) + 1), m), {});
const report = {
  made_at: new Date().toISOString(), minutes: Number(((Date.now() - t0) / 60000).toFixed(1)), replicates: R, completed: n, failed: rows.filter((x) => !x.ok).map((x) => ({ r: x.r, err: x.err })), resamplesPerReplicate: Number(B),
  synthetic: "answers drawn at random; Gemma pass 1 and Claude run C exchangeable, so X1, X2, X3 and X6 are truly zero; X4 and X5 are not (two Gemma passes against one Claude answer)",
  frozen: { analysis_sha256: sha(path.join(VB3, "analysis.mjs")), params_sha256: sha(PARAMS) },
  meanUnitsPerReplicate: ok.reduce((s, x) => s + x.units, 0) / n,
  falseDirectionalClaim: { anyOfX1X2X3X6: { rate: anyFalse, ci95: ci95(anyFalse) }, detectionX3orX6: { rate: detFalse, ci95: ci95(detFalse) }, correctionX1orX2: { rate: corrFalse, ci95: ci95(corrFalse) }, designBound: "at most 0.025 per claim type (Holm), 0.05 for the two directions together" },
  perComparison: per,
  verdicts: { detection: verdictCounts("detection"), correction: verdictCounts("correction"), note: "the detection verdict can be a true cross-model advantage here through X4 (two Gemma passes vs one Claude answer), and the correction verdict through X5" },
};
fs.writeFileSync(path.join(OUT, "NULL-CHECK-REPORT.json"), JSON.stringify(report, null, 1));
const f3 = (x) => x.toFixed(3);
const md = ["# False-positive check of the frozen analysis (synthetic data, zero cost)", "",
  `${n} synthetic studies of 3,200 questions each (${report.meanUnitsPerReplicate.toFixed(0)} Claude first answers on average), ${B} resamples each, analysed with the frozen \`analysis.mjs\` (sha256 ${report.frozen.analysis_sha256.slice(0, 12)}) and \`frozen-parameters.json\` (${report.frozen.params_sha256.slice(0, 12)}). Gemma pass 1 and Claude run C are exchangeable, so X1, X2, X3 and X6 are truly zero.`, "",
  `**False directional claims** (Holm, as the analysis decides) on X1, X2, X3 or X6: ${f3(anyFalse)} [${ci95(anyFalse).map(f3).join(", ")}]; on detection (X3, X6): ${f3(detFalse)}; on correction (X1, X2): ${f3(corrFalse)}. Design bound: 0.025 per claim type, 0.05 for both directions together.`, "",
  "| | Mean estimate | p ≤ 0.025, cross better | p ≤ 0.025, same better | p ≤ 0.05, cross | p ≤ 0.05, same | Holm: cross better | Holm: same better |", "|---|---|---|---|---|---|---|---|",
  ...[...NULLS, ...ALT].map((k) => { const v = per[k]; return `| ${k}${ALT.includes(k) ? " (not null here)" : ""} | ${f3(v.meanEstimate)} | ${f3(v.oneSidedP_at_0_025.crossModelBetter)} | ${f3(v.oneSidedP_at_0_025.sameModelBetter)} | ${f3(v.oneSidedP_at_0_05.crossModelBetter)} | ${f3(v.oneSidedP_at_0_05.sameModelBetter)} | ${f3(v.holmClaims.crossModelBetter)} | ${f3(v.holmClaims.sameModelBetter)} |`; }), "",
  "For a well-calibrated test the null rows read about 0.025 and 0.05 in the one-sided columns.", "",
  `Verdicts: detection ${JSON.stringify(report.verdicts.detection)}; correction ${JSON.stringify(report.verdicts.correction)}.`];
fs.writeFileSync(path.join(OUT, "NULL-CHECK-REPORT.md"), md.join("\n") + "\n");
console.log(md.join("\n"));
