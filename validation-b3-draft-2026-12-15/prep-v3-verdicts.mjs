// Projected chances of each VERDICT (v3, after the user's choice of 2026-12-15: separate detection and correction
// verdicts; "no practically meaningful advantage" needs formal equivalence on X6 for detection, X1 for correction).
// Monte Carlo over the six family-B statistics with Holm across all six for each claim type, exactly as the analysis
// decides. Reads prep.json and prep-v3.json (measured pilot inputs); calls no model. Writes prep-v3-verdicts.json.
//   node validation-b3/prep-v3-verdicts.mjs
// Labels: the planned differences come from measured pilot values and the assumed k (projection); the correlations
// between the statistics are ASSUMPTIONS (the pilot has no third Claude answer to estimate them), so three are shown.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const J = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const V1 = J("prep.json"), V3 = J("prep-v3.json");
const N = 3200, qShare = V1.questionsWithHaikuAnswer / 200, share = V1.correction.questionsWithAnswerShare;
const seN = (s1, qs) => s1 / Math.sqrt(N * qs);
const G = V3.inputs.G, C = V3.inputs.correctionDifferences;
const g1 = C["B3 − Claude-judged (net)"], gb = C["Claude-judged − B3 (broken)"], gg = C["B3gg − Claude-judged (net)"];
const MARGIN = { X1: 0.5, X2: 0.5, X3: 0.02, X4: 0.02, X5: 0.5, X6: 5 }, XS = ["X1", "X2", "X3", "X4", "X5", "X6"];
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const seedOf = (s) => parseInt(crypto.createHash("sha256").update(s).digest("hex").slice(0, 8), 16);
const rngOf = (s) => { let a = seedOf(s); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const normal = (r) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const chol3 = (rho) => { const L = [[1, 0, 0], [rho, Math.sqrt(1 - rho * rho), 0], [rho, 0, 0]]; L[2][1] = (rho - rho * rho) / L[1][1]; L[2][2] = Math.sqrt(1 - L[2][0] ** 2 - L[2][1] ** 2); return L; }; // equicorrelated 3x3
const holm = (ps, alpha = 0.025) => { const o = Object.entries(ps).sort((a, b) => a[1] - b[1]), rej = {}; let stop = false; o.forEach(([k, p], i) => { const r = !stop && p <= alpha / (o.length - i); if (!r) stop = true; rej[k] = r; }); return rej; };
const verdictOf = (keys, anchor, cr, sm, eq) => { const c = keys.some((k) => cr[k]), s = keys.some((k) => sm[k]); return c && s ? "mixed" : c ? "cross-model advantage" : s ? "same-model advantage" : eq[anchor] ? "no practically meaningful advantage" : "inconclusive"; };
const VERDICTS = ["cross-model advantage", "same-model advantage", "mixed", "no practically meaningful advantage", "inconclusive"];

function scenario({ k, gScale = 1, cScale = 1, x5AddsNothing = false, infl = 1, rhoD, rhoC, allZero = false, draws = 100000, seed }) {
  const mu = allZero ? { X1: 0, X2: 0, X3: 0, X4: 0, X5: 0, X6: 0 } : { X1: cScale * (1 - k) * g1.est, X2: cScale * (1 - k) * gb.est, X5: cScale * (x5AddsNothing ? (1 - k) * g1.est : gg.est - k * g1.est), X3: (1 - k) * gScale * G.auc.est, X4: gScale * (G.aucGG.est - k * G.auc.est), X6: (1 - k) * gScale * G.per1000.est };
  const se = { X1: infl * seN(g1.se1, share), X2: infl * seN(gb.se1, share), X5: infl * seN(gg.se1, share), X3: infl * seN(G.auc.se1, qShare), X4: infl * seN(G.aucGG.se1, qShare), X6: infl * seN(G.per1000.se1, qShare) };
  const LD = chol3(rhoD), LC = chol3(rhoC), r = rngOf(seed), count = { detection: {}, correction: {} };
  for (const v of VERDICTS) count.detection[v] = count.correction[v] = 0;
  for (let d = 0; d < draws; d++) {
    const zd = [normal(r), normal(r), normal(r)], zc = [normal(r), normal(r), normal(r)];
    const ed = LD.map((row) => row.reduce((s, v, i) => s + v * zd[i], 0)), ec = LC.map((row) => row.reduce((s, v, i) => s + v * zc[i], 0));
    const x = { X3: mu.X3 + se.X3 * ed[0], X4: mu.X4 + se.X4 * ed[1], X6: mu.X6 + se.X6 * ed[2], X1: mu.X1 + se.X1 * ec[0], X2: mu.X2 + se.X2 * ec[1], X5: mu.X5 + se.X5 * ec[2] };
    const pc = {}, ps = {}, pe = {};
    for (const key of XS) { const z = x[key] / se[key]; pc[key] = 1 - Phi(z); ps[key] = Phi(z); pe[key] = Math.max(Phi((x[key] - MARGIN[key]) / se[key]), Phi((-MARGIN[key] - x[key]) / se[key])); }
    const cr = holm(pc), sm = holm(ps), eq = holm(pe);
    count.detection[verdictOf(["X3", "X4", "X6"], "X6", cr, sm, eq)]++;
    count.correction[verdictOf(["X1", "X2", "X5"], "X1", cr, sm, eq)]++;
  }
  const out = {}; for (const t of ["detection", "correction"]) out[t] = Object.fromEntries(VERDICTS.map((v) => [v, Math.round((1000 * count[t][v]) / draws) / 1000]));
  return { mean: Object.fromEntries(Object.entries(mu).map(([a, b]) => [a, Number(b.toPrecision(4))])), se: Object.fromEntries(Object.entries(se).map(([a, b]) => [a, Number(b.toPrecision(4))])), ...out };
}
const K = [0, 0.25, 0.5, 0.75, 1];
const grid = (opts, tag) => Object.fromEntries(K.map((k) => [`k=${k * 100}%`, scenario({ ...opts, k, seed: `v3-verdicts/${tag}/${k}` })]));
const out = {
  made_at: new Date().toISOString(), draft: "v3 (verdicts)",
  labels: { measured: "pilot inputs (prep-v3.json)", assumption: "k, and the correlations between statistics", projection: "the chances below" },
  method: "100,000 draws per cell from a normal model of the six statistics at 3,200 questions (pilot standard errors); one-sided normal p-values; Holm across X1-X6 for each claim type at 0.025, as in the analysis; then the two verdicts. The bootstrap p-values of the real analysis are approximated by normal ones.",
  correlations: { main: "0.7 among the detection statistics (X3, X4, X6), 0.5 among the correction statistics (X1, X2, X5), 0 between the blocks", low: "0.4 among detection", high: "0.9 among detection" },
  main: grid({ rhoD: 0.7, rhoC: 0.5 }, "main"),
  detectionCorrelationLow: grid({ rhoD: 0.4, rhoC: 0.5 }, "rho04"),
  detectionCorrelationHigh: grid({ rhoD: 0.9, rhoC: 0.5 }, "rho09"),
  gemmaBenefitHalved: grid({ rhoD: 0.7, rhoC: 0.5, gScale: 0.5 }, "half"),
  standardErrors125: grid({ rhoD: 0.7, rhoC: 0.5, infl: 1.25 }, "se125"),
  correctionSecondGemmaPassAddsNothing: grid({ rhoD: 0.7, rhoC: 0.5, x5AddsNothing: true }, "x5nothing"),
  correctionEffectsHalved: grid({ rhoD: 0.7, rhoC: 0.5, cScale: 0.5 }, "chalf"),
  correctionBoth: grid({ rhoD: 0.7, rhoC: 0.5, cScale: 0.5, x5AddsNothing: true }, "cboth"),
  allEquivalent: { note: "every true difference zero: cross-model and same-model collaboration truly equivalent on every dimension", main: scenario({ k: 1, allZero: true, rhoD: 0.7, rhoC: 0.5, seed: "v3-verdicts/allzero" }), standardErrors125: scenario({ k: 1, allZero: true, rhoD: 0.7, rhoC: 0.5, infl: 1.25, seed: "v3-verdicts/allzero125" }) },
};
fs.writeFileSync(path.join(HERE, "prep-v3-verdicts.json"), JSON.stringify(out, null, 1));
const show = (g, t) => Object.entries(g).map(([k, v]) => `${k}: ${VERDICTS.map((x) => v[t][x].toFixed(2)).join(" / ")}`).join("\n  ");
console.log(`detection (cross / same / mixed / no advantage / inconclusive), main:\n  ${show(out.main, "detection")}`);
console.log(`correction, main:\n  ${show(out.main, "correction")}`);
console.log("all equivalent, detection:", JSON.stringify(out.allEquivalent.main.detection), "correction:", JSON.stringify(out.allEquivalent.main.correction));
