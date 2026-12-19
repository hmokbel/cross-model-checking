// Planning numbers for pre-registration DRAFT v3. Reads prep-v2.json and the pilot (no model call, nothing spent);
// leaves every earlier file unchanged. Writes validation-b3/prep-v3.json.
// New in v3:
//   1. Power when a third Claude answer delivers k = 0, 25, 50, 75 or 100% of Gemma's measured incremental detection
//      benefit (and, as a sensitivity, with Gemma's benefit halved and with larger standard errors).
//   2. Symmetric decisions for the cross-model family: cross-model superiority, same-model superiority and equivalence
//      (two one-sided tests), each claim type with Holm at a one-sided family-wise 0.025; the power of each.
//   3. Why equal-cost accuracy (X5) has more power than ordinary accuracy (X1): the measured pilot counts behind each.
//   4. Expected units and mistakes per benchmark and task, for the subgroup plan.
// Every output is labelled "measured" (pilot data), "assumption" (a scenario) or "projection" (arithmetic from both).
//   node validation-b3/prep-v3.mjs
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, ".."), RUN = path.join(ROOT, "runs/pilot");
const J = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const V1 = J("prep.json"), V2 = J("prep-v2.json");
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const zOf = (a) => { let lo = -10, hi = 10; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (1 - Phi(mid) > a) lo = mid; else hi = mid; } return (lo + hi) / 2; };

// ---------- measured pilot inputs (Haiku; out-of-fold for detection) ----------
const Qp = V1.questionsWithHaikuAnswer, N = 3200, qShare = Qp / 200, share = V1.correction.questionsWithAnswerShare;
const se1 = (sePilot) => sePilot * Math.sqrt(Qp); // per-question SE from the pilot's bootstrap SE
const G = {
  auc: { est: V2.deltas["M3 − M2"].est, se1: se1(V2.deltas["M3 − M2"].se), basis: "measured: AUROC(M3) − AUROC(M2), pilot out-of-fold" },
  aucGG: { est: V2.deltas["M3gg − M2"].est, se1: se1(V2.deltas["M3gg − M2"].se), basis: "measured: AUROC(M3gg) − AUROC(M2)" },
  per1000: { est: V2.practical["M3 − M2 (Gemma vs no third signal)"].meanOverRates.est, se1: se1(V2.practical["M3 − M2 (Gemma vs no third signal)"].meanOverRates.se), basis: "measured: extra mistakes caught per 1,000 answers, M3 − M2, mean over the four review rates" },
};
must(Math.abs(G.auc.est - 0.0381944) < 1e-5, "Gemma's AUROC increment as in v2");
const COR = V2.correction.diffs; // measured: B3 − Claude-judged (net), Claude-judged − B3 (broken), B3gg − Claude-judged (net)

// ---------- decision thresholds (Holm's first step, the Bonferroni bound, in a family of 6, one-sided 0.025) ----------
const M = 6, A1 = 0.025 / M, Z = zOf(A1);
const seN = (s1, qs, infl = 1) => (infl * s1) / Math.sqrt(N * qs);
const pCross = (d, s) => Phi(d / s - Z), pSame = (d, s) => Phi(-d / s - Z);
const pEquiv = (d, s, m) => Math.max(0, Phi((m - d) / s - Z) + Phi((m + d) / s - Z) - 1); // TOST at α = 0.025/6 per side
const row = (d, s, m) => ({ trueDifference: d, crossModelBetter: pCross(d, s), sameModelBetter: pSame(d, s), equivalent: pEquiv(d, s, m), inconclusive: Math.max(0, 1 - pCross(d, s) - pSame(d, s) - pEquiv(d, s, m)) });

// ---------- 1. detection: a third Claude answer delivering k of Gemma's benefit ----------
const K = [0, 0.25, 0.5, 0.75, 1];
const detection = (gScale = 1, infl = 1) => ({
  X3: Object.fromEntries(K.map((k) => [k, row((1 - k) * gScale * G.auc.est, seN(G.auc.se1, qShare, infl), 0.02)])),
  X4: Object.fromEntries(K.map((k) => [k, row(gScale * (G.aucGG.est - k * G.auc.est), seN(G.aucGG.se1, qShare, infl), 0.02)])),
  X6: Object.fromEntries(K.map((k) => [k, row((1 - k) * gScale * G.per1000.est, seN(G.per1000.se1, qShare, infl), 5)])),
});
const detectionMain = detection(1, 1), detectionHalfGemma = detection(0.5, 1), detectionSE125 = detection(1, 1.25), detectionSE150 = detection(1, 1.5);

// ---------- correction under the same idea: the third Claude answer as judge recovers k of Gemma's advantage ----------
// Measured pilot (Haiku): B3 net − Claude-judged net = +0.61; B3gg net − Claude-judged net = +1.82; Claude-judged broken −
// B3 broken = 0.61. Scenario: C+C+C = Claude-judged + k × (B3 − Claude-judged).
const g1 = COR["B3 − Claude-judged (net)"], gg = COR["B3gg − Claude-judged (net)"], gb = COR["Claude-judged − B3 (broken)"];
const correction = {
  X1: Object.fromEntries(K.map((k) => [k, row((1 - k) * g1.est, seN(g1.se1, share), 0.5)])),
  X2: Object.fromEntries(K.map((k) => [k, row((1 - k) * gb.est, seN(gb.se1, share), 0.5)])),
  X5: Object.fromEntries(K.map((k) => [k, row(gg.est - k * g1.est, seN(gg.se1, share), 0.5)])),
  X5ifSecondGemmaPassAddsNothing: Object.fromEntries(K.map((k) => [k, row((1 - k) * g1.est, seN(gg.se1, share), 0.5)])),
};

// ---------- 3. why X5 has more power than X1: the measured counts ----------
const units = V1.units;
const counts = (netPer100, brokenPer100) => ({ net: Math.round((netPer100 * units) / 100), broken: Math.round((brokenPer100 * units) / 100), fixed: Math.round(((netPer100 + brokenPer100) * units) / 100) });
const why = {
  units,
  B3: counts(V2.correction.b3.net, V2.correction.b3.broken),
  B3gg: counts(V2.correction.b3TwoGemmaPasses.net, V2.correction.b3TwoGemmaPasses.broken),
  claudeJudged: counts(V2.correction.claudeJudged.net, V2.correction.claudeJudged.broken),
  X1: { difference: g1.est, perQuestionSE: g1.se1, standardized: g1.est / g1.se1 },
  X5: { difference: gg.est, perQuestionSE: gg.se1, standardized: gg.est / gg.se1 },
};
why.ratio = why.X5.standardized / why.X1.standardized;
why.fromEffect = gg.est / g1.est;
why.fromSE = g1.se1 / gg.se1;

// ---------- 4. expected units and mistakes per benchmark and task (projection from the pilot's rates) ----------
const eligible = { "task boardgame qa": 194, "task boolean expressions": 194, "task buggy tables": 195, "task causal understanding": 194, "task disambiguation qa": 115, "task dyck languages": 195, "task geometric shapes": 195, "task hyperbaton": 194, "task linguini": 44, "task movie recommendation": 195, "task multistep arithmetic": 194, "task nycc": 194, "task object counting": 194, "task object properties": 195, "task shuffled objects": 194, "task spatial reasoning": 128, "task word sorting": 95, "task zebra puzzles": 195 };
must(Object.values(eligible).reduce((a, b) => a + b, 0) === 3104, "eligible BBEH counts add up");
// The draw takes 3,038 of 3,104 BBEH: round-robin across tasks, so every task with fewer than its share is taken whole.
const takeRoundRobin = (pool, n) => { const take = Object.fromEntries(Object.keys(pool).map((k) => [k, 0])); let left = n; while (left > 0) { let moved = false; for (const k of Object.keys(pool)) { if (left === 0) break; if (take[k] < pool[k]) { take[k]++; left--; moved = true; } } if (!moved) break; } return take; };
const bbehTake = takeRoundRobin(eligible, 3038);
const unitsPerQ = V1.correction.answersPerQuestion * share; // readable Haiku answers per question drawn (pilot)
const pilotWrongRate = { bbeh: 54 / 156, omni: 36 / 174 }; // measured: Haiku wrong among readable answers by source (pilot)
const subgroups = { "BIG-Bench Extra Hard (all tasks)": { questions: 3038, units: Math.round(3038 * unitsPerQ), mistakes: Math.round(3038 * unitsPerQ * pilotWrongRate.bbeh) }, "Omni-MATH": { questions: 162, units: Math.round(162 * unitsPerQ), mistakes: Math.round(162 * unitsPerQ * pilotWrongRate.omni) } };
for (const [t, n] of Object.entries(bbehTake)) subgroups[t.replace("task ", "BBEH: ")] = { questions: n, units: Math.round(n * unitsPerQ), mistakes: Math.round(n * unitsPerQ * pilotWrongRate.bbeh) };

const out = {
  made_at: new Date().toISOString(), draft: "v3",
  labels: { measured: "computed from pilot data", assumption: "a scenario, not observed", projection: "arithmetic combining measured values and assumptions" },
  inputs: { G, correctionDifferences: COR, basis: "measured (pilot, Haiku); see prep-v2.json" },
  decisionRule: { family: "X1–X6", claimTypes: ["cross-model better", "same-model better", "equivalent within the margin"], perClaimType: "Holm across X1–X6 at a one-sided family-wise 0.025", powerUses: `Holm's first step, α = 0.025/6 = ${A1.toFixed(5)}, z = ${Z.toFixed(3)} (a lower bound on Holm's power)`, margins: { auroc: 0.02, per1000: 5, per100: 0.5 } },
  detection: { main: detectionMain, gemmaBenefitHalved: detectionHalfGemma, standardErrors125: detectionSE125, standardErrors150: detectionSE150, basis: "projection: measured Gemma benefit × (1 − k), where k is an assumption" },
  correction: { ...correction, basis: "projection: measured pilot differences; k is an assumption" },
  whyX5: why,
  subgroups: { expected: subgroups, basis: "projection: pool counts (measured) × pilot answer and error rates (measured on another question mix)" },
};
fs.writeFileSync(path.join(HERE, "prep-v3.json"), JSON.stringify(out, null, 1));
console.log("wrote validation-b3/prep-v3.json");
