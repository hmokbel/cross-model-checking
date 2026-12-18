// Planning numbers for ADDENDUM 1 (written after freezing, before any model call). Reads prep.json and prep-v3.json;
// calls no model. Same normal model and Holm rule as prep-v3-verdicts.mjs. Writes prep-v3-addendum.json:
//   1. the simulated false-positive rate when every true difference is zero;
//   2. where the detection verdict's "cross-model advantage" comes from, comparison by comparison, at each k;
//   3. statistical superiority against commercially meaningful improvement on X6 (the 95% interval's lower end above
//      the +5 mistakes per 1,000 margin), at each k.
//   node validation-b3/prep-v3-addendum.mjs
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
const chol3 = (rho) => { const L = [[1, 0, 0], [rho, Math.sqrt(1 - rho * rho), 0], [rho, 0, 0]]; L[2][1] = (rho - rho * rho) / L[1][1]; L[2][2] = Math.sqrt(1 - L[2][0] ** 2 - L[2][1] ** 2); return L; };
const holm = (ps, alpha = 0.025) => { const o = Object.entries(ps).sort((a, b) => a[1] - b[1]), rej = {}; let stop = false; o.forEach(([k, p], i) => { const r = !stop && p <= alpha / (o.length - i); if (!r) stop = true; rej[k] = r; }); return rej; };

function sim({ k, gScale = 1, infl = 1, rhoD = 0.7, rhoC = 0.5, allZero = false, draws = 200000, seed }) {
  const mu = allZero ? Object.fromEntries(XS.map((x) => [x, 0])) : { X1: (1 - k) * g1.est, X2: (1 - k) * gb.est, X5: gg.est - k * g1.est, X3: (1 - k) * gScale * G.auc.est, X4: gScale * (G.aucGG.est - k * G.auc.est), X6: (1 - k) * gScale * G.per1000.est };
  const se = { X1: infl * seN(g1.se1, share), X2: infl * seN(gb.se1, share), X5: infl * seN(gg.se1, share), X3: infl * seN(G.auc.se1, qShare), X4: infl * seN(G.aucGG.se1, qShare), X6: infl * seN(G.per1000.se1, qShare) };
  const LD = chol3(rhoD), LC = chol3(rhoC), r = rngOf(seed), c = { detCross: 0, detSame: 0, anyFalse: 0, corrCross: 0, corrSame: 0, by: { X3: 0, X4: 0, X6: 0 }, onlyX4: 0, x6Cross: 0, x6Meaningful: 0, x6CrossNotShown: 0, x6CrossWithin: 0 };
  for (let d = 0; d < draws; d++) {
    const zd = [normal(r), normal(r), normal(r)], zc = [normal(r), normal(r), normal(r)];
    const ed = LD.map((row) => row.reduce((s, v, i) => s + v * zd[i], 0)), ec = LC.map((row) => row.reduce((s, v, i) => s + v * zc[i], 0));
    const x = { X3: mu.X3 + se.X3 * ed[0], X4: mu.X4 + se.X4 * ed[1], X6: mu.X6 + se.X6 * ed[2], X1: mu.X1 + se.X1 * ec[0], X2: mu.X2 + se.X2 * ec[1], X5: mu.X5 + se.X5 * ec[2] };
    const pc = {}, ps = {}, pe = {};
    for (const key of XS) { const z = x[key] / se[key]; pc[key] = 1 - Phi(z); ps[key] = Phi(z); pe[key] = Math.max(Phi((x[key] - MARGIN[key]) / se[key]), Phi((-MARGIN[key] - x[key]) / se[key])); }
    const cr = holm(pc), sm = holm(ps), eq = holm(pe);
    const dc = ["X3", "X4", "X6"].filter((k2) => cr[k2]), ds = ["X3", "X4", "X6"].some((k2) => sm[k2]);
    if (dc.length && !ds) { c.detCross++; for (const k2 of dc) c.by[k2]++; if (dc.length === 1 && dc[0] === "X4") c.onlyX4++; }
    if (ds && !dc.length) c.detSame++;
    if (XS.some((k2) => cr[k2] || sm[k2])) c.anyFalse++;
    if (["X1", "X2", "X5"].some((k2) => cr[k2]) && !["X1", "X2", "X5"].some((k2) => sm[k2])) c.corrCross++;
    if (["X1", "X2", "X5"].some((k2) => sm[k2]) && !["X1", "X2", "X5"].some((k2) => cr[k2])) c.corrSame++;
    const lower = x.X6 - 1.959964 * se.X6; // the 95% interval's lower end (two-sided percentile interval, normal approximation)
    if (cr.X6) { c.x6Cross++; if (lower > MARGIN.X6) c.x6Meaningful++; else if (eq.X6) c.x6CrossWithin++; else c.x6CrossNotShown++; }
  }
  const p = (v) => Math.round((1000 * v) / draws) / 1000;
  return {
    trueDifferences: Object.fromEntries(Object.entries(mu).map(([a, b]) => [a, Number(b.toPrecision(3))])),
    detection: { crossModelAdvantage: p(c.detCross), sameModelAdvantage: p(c.detSame), crossClaimOn: { X3: p(c.by.X3), X4: p(c.by.X4), X6: p(c.by.X6) }, advantageFromX4Alone: p(c.onlyX4) },
    correction: { crossModelAdvantage: p(c.corrCross), sameModelAdvantage: p(c.corrSame) },
    anyDirectionalClaimOnAnyOfSix: p(c.anyFalse),
    X6: { statisticallyBetter: p(c.x6Cross), commerciallyMeaningful_lowerEndAbove5: p(c.x6Meaningful), betterButSizeNotShown: p(c.x6CrossNotShown), betterButSmallerThanMargin: p(c.x6CrossWithin) },
  };
}
const K = [0, 0.25, 0.5, 0.75, 1];
const grid = (o, tag) => Object.fromEntries(K.map((k) => [`k=${k * 100}%`, sim({ ...o, k, seed: `v3-addendum/${tag}/${k}` })]));
const out = {
  made_at: new Date().toISOString(), note: "planning projection for ADDENDUM 1; normal approximation; correlations 0.7 (detection) and 0.5 (correction) are assumptions",
  allEquivalent: sim({ k: 1, allZero: true, seed: "v3-addendum/allzero" }),
  allEquivalentSE125: sim({ k: 1, allZero: true, infl: 1.25, seed: "v3-addendum/allzero125" }),
  main: grid({}, "main"), gemmaBenefitHalved: grid({ gScale: 0.5 }, "half"), standardErrors125: grid({ infl: 1.25 }, "se125"),
};
fs.writeFileSync(path.join(HERE, "prep-v3-addendum.json"), JSON.stringify(out, null, 1));
console.log("all equivalent:", JSON.stringify(out.allEquivalent));
for (const [k, v] of Object.entries(out.main)) console.log(k, "det cross", v.detection.crossModelAdvantage, JSON.stringify(v.detection.crossClaimOn), "X4 alone", v.detection.advantageFromX4Alone, "| X6:", JSON.stringify(v.X6));
for (const sc of ["gemmaBenefitHalved", "standardErrors125"]) for (const [k, v] of Object.entries(out[sc])) console.log(sc, k, "X6:", JSON.stringify(v.X6));
