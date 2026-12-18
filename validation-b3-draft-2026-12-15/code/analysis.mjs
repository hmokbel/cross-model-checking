// Analysis of the Haiku validation (pre-registration v3). Written before any validation data exists; frozen with the
// plan. It reads one finished run directory and the frozen parameters, calls no model, and writes <out>.json and <out>.md.
//   node validation-b3/analysis.mjs --run-dir <dir> --params <frozen-parameters json> [--out <prefix>] [--resamples 10000]
// Families (each with Holm at a one-sided family-wise 0.025):
//   primary   H_C (B3 net > 0 AND broken < 1 per 100; p = the larger), H_D (AUROC M3 − M2, frozen coefficients)
//   A         S1–S6: Claude's own contribution and Gemma's increment
//   B         X1–X6: cross-model (Claude + Claude + Gemma) vs same-model (Claude + Claude + Claude); for each comparison three
//             claim types are tested, each with its own Holm across X1–X6: cross-model better, same-model better, and
//             equivalence within the margin (two one-sided tests)
// Inference: 10,000 resamples of questions, stratified by stratum (BBEH task, Omni-MATH difficulty), paired across
// every strategy and model; p = the share of resamples at or beyond the null boundary; 95% percentile intervals.
// Models fitted inside the data (M3cv, M3c, M3gg, M2cv) use 10-fold cross-validation grouped by question; their
// out-of-fold predictions are resampled without refitting.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const RUN = path.resolve(arg("run-dir", "")), PARAMS = JSON.parse(fs.readFileSync(path.resolve(arg("params", "")), "utf8"));
const OUT = path.resolve(arg("out", path.join(RUN, "analysis"))), B = Number(arg("resamples", 10000));
const HERE = path.dirname(new URL(import.meta.url).pathname);
const { grade, same, norm } = await import(path.join(HERE, "..", "lib", "grade2.mjs"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra", SET = "validation";
const safe = (fn, d) => (...a) => { try { return fn(...a); } catch { return d; } };
const readable = safe((q, a) => a != null && String(a).trim() !== "" && norm(q, a) != null, false);
const eq = safe((q, a, b) => same(q, a, b) === true, false);
const right = safe((q, a) => grade(q, a) === true, false);
const confOf = (r) => { const c = Number(r?.confidence); return r && r.confidence != null && Number.isFinite(c) ? Math.min(100, Math.max(0, c)) : null; };
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const rng = (seed) => { let a = parseInt(sha(seed).slice(0, 8), 16); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- data ----------
const QS = J(path.join(RUN, "questions", `${SET}.json`));
const done = J(path.join(RUN, "questions-complete.json")), COMPLETE = new Set(done.complete);
const resOf = (s, p) => { const f = path.join(RUN, "results", s, `${SET}-pass${p}.json`); must(fs.existsSync(f), `missing ${path.relative(RUN, f)}: the run has not finished`); return J(f).answers || {}; };
const H = { 1: resOf(HAIKU, 1), 2: resOf(HAIKU, 2), 3: resOf(HAIKU, 3) }, G = { 1: resOf(GEMMA, 1), 2: resOf(GEMMA, 2) };
const Q = QS.filter((q) => COMPLETE.has(q.id)), QI = new Map(Q.map((q, i) => [q.id, i]));
const answerType = (q) => (["int", "dec", "frac"].includes(q.type) ? "numeric" : q.type === "letter" ? "letter" : "word");
const omniBand = (q) => { const d = Number(String(q.stratum).match(/difficulty ([\d.]+)/)?.[1]); return !Number.isFinite(d) ? null : d < 7 ? "Omni-MATH 6–6.5" : d < 8 ? "Omni-MATH 7–7.5" : "Omni-MATH 8–9.5"; };

// ---------- units: readable first answers from Claude runs A and B ----------
const U = [];
for (const q of Q) for (const [p, o] of [[1, 2], [2, 1]]) {
  const r = H[p][q.id]; if (!r || !readable(q, r.answer)) continue;
  const r2 = H[o][q.id], r3 = H[3][q.id], g1 = G[1][q.id], g2 = G[2][q.id];
  const ok2 = !!r2 && readable(q, r2.answer), ok3 = !!r3 && readable(q, r3.answer), okg1 = !!g1 && readable(q, g1.answer), okg2 = !!g2 && readable(q, g2.answer);
  const c = confOf(r), differ = ok2 && !eq(q, r.answer, r2.answer);
  const judge = (x, ok) => (!differ || !ok ? 0 : eq(q, x.answer, r2.answer) ? 2 : eq(q, x.answer, r.answer) ? 1 : 0); // vote: 2 second, 1 first, 0 neither
  const vg1 = judge(g1, okg1), vg2 = judge(g2, okg2), vc = judge(r3, ok3);
  const fin = (second) => (second ? r2.answer : r.answer);
  const gs = (vg1 === 2) + (vg2 === 2), gf = (vg1 === 1) + (vg2 === 1);
  U.push({ q, qi: QI.get(q.id), run: p === 1 ? "A" : "B", y: right(q, r.answer) ? 0 : 1, conf: c, differ,
    x: { conf: c == null ? 0.5 : c / 100, self: differ ? 1 : 0, selfMiss: ok2 ? 0 : 1, gemma: okg1 && !eq(q, r.answer, g1.answer) ? 1 : 0, gemmaMiss: okg1 ? 0 : 1, gemma2: okg2 && !eq(q, r.answer, g2.answer) ? 1 : 0, gemma2Miss: okg2 ? 0 : 1, third: ok3 && !eq(q, r.answer, r3.answer) ? 1 : 0, thirdMiss: ok3 ? 0 : 1 },
    final: {
      B3: fin(vg1 === 2),
      claudeJudged: fin(differ && (confOf(r2) ?? -1) > (c ?? -1)),
      CCC: fin(vc === 2),
      CCGG: fin(gs > gf),
      B3below90: (c ?? -1) < 90 ? fin(vg1 === 2) : r.answer,
      B3gemma2: fin(vg2 === 2),
    },
    review: { B3: differ && vg1 === 0, CCC: differ && vc === 0, CCGG: differ && gs === gf, claudeJudged: false, B3below90: (c ?? -1) < 90 && differ && vg1 === 0, B3gemma2: differ && vg2 === 0 } });
}
must(U.length > 0, "no readable Claude answers");
const ys = U.map((u) => u.y), NQ = Q.length;

// ---------- detection models ----------
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
const fit = (rows, feats, lambda = 1) => { const X = rows.map((u) => [1, ...feats.map((f) => u.x[f])]), y = rows.map((u) => u.y), d = X[0].length; let w = new Array(d).fill(0); for (let it = 0; it < 200; it++) { const g = new Array(d).fill(0), Hm = Array.from({ length: d }, () => new Array(d).fill(0)); for (let i = 0; i < X.length; i++) { const z = X[i].reduce((s, v, a) => s + v * w[a], 0), p = 1 / (1 + Math.exp(-z)), r = p - y[i], s = p * (1 - p); for (let a = 0; a < d; a++) { g[a] += r * X[i][a]; for (let b2 = 0; b2 < d; b2++) Hm[a][b2] += s * X[i][a] * X[i][b2]; } } for (let a = 1; a < d; a++) { g[a] += lambda * w[a]; Hm[a][a] += lambda; } const st = solve(Hm, g); let mx = 0; for (let a = 0; a < d; a++) { w[a] -= st[a]; mx = Math.max(mx, Math.abs(st[a])); } if (mx < 1e-12) break; } return Object.fromEntries([["intercept", w[0]], ...feats.map((f, i) => [f, w[i + 1]])]); };
const predict = (coef, u) => { let z = coef.intercept; for (const [k, v] of Object.entries(coef)) if (k !== "intercept") z += v * u.x[k]; return 1 / (1 + Math.exp(-z)); };
const FROZEN = PARAMS.frozenCoefficients;
const FEATS = { M2cv: ["conf", "self", "selfMiss"], M3cv: ["conf", "self", "selfMiss", "gemma", "gemmaMiss"], M3c: ["conf", "self", "selfMiss", "third", "thirdMiss"], M3gg: ["conf", "self", "selfMiss", "gemma", "gemmaMiss", "gemma2", "gemma2Miss"] };
const PRED = { M1: U.map((u) => predict(FROZEN.M1, u)), M2: U.map((u) => predict(FROZEN.M2, u)), M3: U.map((u) => predict(FROZEN.M3, u)) };
{ // 10-fold cross-validation grouped by question, seed validation-b3-cv
  const r = rng("validation-b3-cv"), ids = [...new Set(U.map((u) => u.q.id))];
  const fold = new Map(ids.map((q) => [q, r()]).sort((a, b) => a[1] - b[1]).map(([q], i) => [q, i % 10]));
  for (const [m, f] of Object.entries(FEATS)) { const pr = new Array(U.length); for (let k = 0; k < 10; k++) { const tr = U.filter((u) => fold.get(u.q.id) !== k); if (!tr.length) continue; const c = fit(tr, f); U.forEach((u, i) => { if (fold.get(u.q.id) === k) pr[i] = predict(c, u); }); } PRED[m] = pr.map((x) => x ?? 0.5); }
}
const MODELS = Object.keys(PRED);
// Calibration (exploratory): logistic recalibration of y on logit(p) (intercept and slope), the intercept with the slope
// fixed at 1 (calibration in the large), the expected calibration error over 10 equal-width bins, and the reliability table.
const logit = (p) => { const x = Math.min(1 - 1e-9, Math.max(1e-9, p)); return Math.log(x / (1 - x)); };
const calib = (m) => {
  const z = PRED[m].map(logit); let a = 0, b = 1;
  for (let it = 0; it < 100; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (let i = 0; i < U.length; i++) { const p = 1 / (1 + Math.exp(-(a + b * z[i]))), w = p * (1 - p), r = ys[i] - p; ga += r; gb += r * z[i]; haa += w; hab += w * z[i]; hbb += w * z[i] * z[i]; } const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) { a = b = NaN; break; } const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; }
  let a1 = 0; for (let it = 0; it < 100; it++) { let g = 0, h = 0; for (let i = 0; i < U.length; i++) { const p = 1 / (1 + Math.exp(-(a1 + z[i]))); g += ys[i] - p; h += p * (1 - p); } if (!(h > 0)) break; const d = g / h; a1 += d; if (Math.abs(d) < 1e-12) break; }
  const bins = Array.from({ length: 10 }, (_, k) => ({ bin: `${(k / 10).toFixed(1)}-${((k + 1) / 10).toFixed(1)}`, n: 0, meanPredicted: 0, observed: 0 }));
  PRED[m].forEach((p, i) => { const k = Math.min(9, Math.max(0, Math.floor(p * 10))); bins[k].n++; bins[k].meanPredicted += p; bins[k].observed += ys[i]; });
  let ece = 0; for (const x of bins) if (x.n) { x.meanPredicted /= x.n; x.observed /= x.n; ece += (x.n / U.length) * Math.abs(x.observed - x.meanPredicted); }
  return { recalibrationIntercept: a, recalibrationSlope: b, interceptWithSlope1: a1, ece, reliability: bins };
};
const aurocOf = (pred) => { const idx = pred.map((_, i) => i).sort((a, b) => pred[a] - pred[b]); let cumNeg = 0, num = 0, P = 0, N = 0; for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && pred[idx[j + 1]] === pred[idx[i]]) j++; let pw = 0, nw = 0; for (let t = i; t <= j; t++) if (ys[idx[t]]) pw++; else nw++; num += pw * (cumNeg + 0.5 * nw); cumNeg += nw; P += pw; N += nw; i = j + 1; } return P && N ? num / (P * N) : NaN; };
// Sensitivity (frozen in v1): a missing stated confidence set to 0 instead of 0.5, for the frozen models.
const confSensitivity = (() => { const noConf = U.filter((u) => u.conf == null).length, pr = (m) => U.map((u) => predict(FROZEN[m], { x: { ...u.x, conf: u.conf == null ? 0 : u.x.conf } })); const a = { M1: aurocOf(pr("M1")), M2: aurocOf(pr("M2")), M3: aurocOf(pr("M3")) }; return { answersWithoutConfidence: noConf, aurocWithMissingConfidenceAs0: a, HD: a.M3 - a.M2 }; })();
// Fixed orders for weighted metrics: tie groups ascending (AUROC); risk descending with the frozen tie hash (review rates).
const tieHash = U.map((u) => parseInt(sha(`v-b3-tie:${u.q.id}|${u.run}`).slice(0, 8), 16));
const GROUPS = Object.fromEntries(MODELS.map((m) => { const idx = U.map((_, i) => i).sort((a, b) => PRED[m][a] - PRED[m][b]); const gr = []; for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && PRED[m][idx[j + 1]] === PRED[m][idx[i]]) j++; gr.push(idx.slice(i, j + 1)); i = j + 1; } return [m, gr]; }));
const DESC = Object.fromEntries(MODELS.map((m) => [m, U.map((_, i) => i).sort((a, b) => PRED[m][b] - PRED[m][a] || tieHash[a] - tieHash[b])]));
const RATES = PARAMS.reviewRates;
const unitW = (w) => U.map((u) => w[u.qi]);
const wAuroc = (m, uw, groups = GROUPS[m]) => { let cumNeg = 0, num = 0, P = 0, N = 0; for (const g of groups) { let pw = 0, nw = 0; for (const i of g) { if (ys[i]) pw += uw[i]; else nw += uw[i]; } num += pw * (cumNeg + 0.5 * nw); cumNeg += nw; P += pw; N += nw; } return P && N ? num / (P * N) : NaN; };
const wCaught = (m, uw, rate, desc = DESC[m]) => { let W = 0; for (const i of desc) W += uw[i]; const target = rate * W; let cum = 0, c = 0; for (const i of desc) { if (cum >= target) break; const take = Math.min(uw[i], target - cum); c += take * ys[i]; cum += take; } return { caught: c, reviewed: cum, W }; };
const wLoss = (m, uw) => { let ll = 0, br = 0, W = 0; U.forEach((u, i) => { const p = Math.min(1 - 1e-12, Math.max(1e-12, PRED[m][i])); ll += uw[i] * -(ys[i] ? Math.log(p) : Math.log(1 - p)); br += uw[i] * (p - ys[i]) ** 2; W += uw[i]; }); return { logLoss: ll / W, brier: br / W }; };
const wAp = (m, uw) => { let tp = 0, cum = 0, s = 0, P = 0; for (const i of DESC[m]) P += uw[i] * ys[i]; for (const i of DESC[m]) { if (!uw[i]) continue; cum += uw[i]; if (ys[i]) { tp += uw[i]; s += uw[i] * (tp / cum); } } return P ? s / P : NaN; };
const per1000 = (a, b, uw, R = null) => { const da = R ? R.desc[a] : DESC[a], db = R ? R.desc[b] : DESC[b]; let W = 0; for (const i of da) W += uw[i]; const at = RATES.map((r) => (W ? (1000 * (wCaught(a, uw, r, da).caught - wCaught(b, uw, r, db).caught)) / W : NaN)); return { at, mean: at.reduce((x, y) => x + y, 0) / at.length }; };

// ---------- correction rows per question ----------
const STRATS = ["B3", "claudeJudged", "CCC", "CCGG", "B3below90", "B3gemma2"];
const rows = Object.fromEntries(STRATS.map((s) => [s, Array.from({ length: NQ }, () => ({ n: 0, wrong0: 0, fix: 0, brk: 0, review: 0 }))]));
for (const u of U) for (const s of STRATS) { const r = rows[s][u.qi], ok = right(u.q, u.final[s]); r.n++; r.wrong0 += u.y; r.fix += u.y && ok ? 1 : 0; r.brk += !u.y && !ok ? 1 : 0; r.review += u.review[s] ? 1 : 0; }
const corr = (s, w) => { let n = 0, f = 0, b = 0, w0 = 0, rv = 0; rows[s].forEach((r, i) => { const k = w[i]; if (!k) return; n += k * r.n; f += k * r.fix; b += k * r.brk; w0 += k * r.wrong0; rv += k * r.review; }); return { n, net: n ? (100 * (f - b)) / n : NaN, broken: n ? (100 * b) / n : NaN, fixes: n ? (100 * f) / n : NaN, accBefore: n ? 1 - w0 / n : NaN, accAfter: n ? 1 - (w0 - f + b) / n : NaN, review: n ? (100 * rv) / n : NaN }; };

// ---------- every statistic, from one set of question weights ----------
const STAT = (w, sub = null) => {
  const ww = sub ? w.map((k, i) => (sub(Q[i]) ? k : 0)) : w, uw = unitW(ww);
  const c = Object.fromEntries(STRATS.map((s) => [s, corr(s, ww)]));
  const auc = Object.fromEntries(MODELS.map((m) => [m, wAuroc(m, uw)])), loss = Object.fromEntries(["M1", "M2", "M3"].map((m) => [m, wLoss(m, uw)]));
  const x6 = per1000("M3cv", "M3c", uw), g6 = per1000("M3", "M2", uw), gg6 = per1000("M3gg", "M3c", uw);
  return {
    C1: c.B3.net, C2: c.B3.broken, HD: auc.M3 - auc.M2,
    S1: auc.M2 - auc.M1, S2: loss.M1.logLoss - loss.M2.logLoss, S3: loss.M2.logLoss - loss.M3.logLoss, S4: c.claudeJudged.net, S5: c.B3.net - c.claudeJudged.net, S6: c.B3below90.net,
    X1: c.B3.net - c.CCC.net, X2: c.CCC.broken - c.B3.broken, X3: auc.M3cv - auc.M3c, X4: auc.M3gg - auc.M3c, X5: c.CCGG.net - c.CCC.net, X6: x6.mean,
    gemmaPer1000: g6.mean, gemmaPer1000At: g6.at, x6At: x6.at, GG6: gg6.mean, ...Object.fromEntries(RATES.flatMap((r, i) => [[`X6_${r}`, x6.at[i]], [`G6_${r}`, g6.at[i]], [`GG6_${r}`, gg6.at[i]]])), thirdClaudeVsNone: auc.M3c - auc.M2cv, M3vsM1: auc.M3 - auc.M1, LL13: loss.M1.logLoss - loss.M3.logLoss, claudeJudgedBroken: c.claudeJudged.broken, CCCbroken: c.CCC.broken, M3ggVsM3: auc.M3gg - auc.M3cv,
    auc, loss, corr: c,
  };
};
const ones = new Array(NQ).fill(1), EST = STAT(ones);

// ---------- resampling: stratified by stratum ----------
const strata = new Map(); Q.forEach((q, i) => { const s = q.stratum ?? q.domain; (strata.get(s) || strata.set(s, []).get(s)).push(i); });
const rb = rng("validation-b3-boot"), BOOT = [];
const KEYS = ["C1", "C2", "HD", "S1", "S2", "S3", "S4", "S5", "S6", "X1", "X2", "X3", "X4", "X5", "X6", "gemmaPer1000", "thirdClaudeVsNone", "M3ggVsM3", "M3vsM1", "LL13", "claudeJudgedBroken", "CCCbroken", "GG6", ...RATES.flatMap((r) => [`X6_${r}`, `G6_${r}`, `GG6_${r}`])];
const SUBS = { "BIG-Bench Extra Hard": (q) => q.domain === "bbeh", "Omni-MATH": (q) => q.domain === "omni", numeric: (q) => answerType(q) === "numeric", letter: (q) => answerType(q) === "letter", word: (q) => answerType(q) === "word" };
for (const t of [...new Set(Q.filter((q) => q.domain === "bbeh").map((q) => q.stratum))]) SUBS[`BBEH: ${String(t).replace(/^bbeh \/ task /, "")}`] = (q) => q.stratum === t;
for (const b of ["Omni-MATH 6–6.5", "Omni-MATH 7–7.5", "Omni-MATH 8–9.5"]) SUBS[b] = (q) => q.domain === "omni" && omniBand(q) === b;
const SUBKEYS = ["accuracyBefore", "B3net", "B3broken", "CCCnet", "CCCbroken", "claudeJudgedNet", "HD", "X3", "X6"];
const SUBIDX = {};
const restrict = (f) => { const inSub = U.map((u) => f(u.q)); const groups = {}, desc = {}; for (const m of ["M2", "M3", "M3cv", "M3c"]) { groups[m] = GROUPS[m].map((g) => g.filter((i) => inSub[i])).filter((g) => g.length); desc[m] = DESC[m].filter((i) => inSub[i]); } return { groups, desc, qmask: Q.map((q) => f(q)) }; };
const subStat = (w, f, key) => {
  const R = (SUBIDX[key] ||= restrict(f)), ww = w.map((k, i) => (R.qmask[i] ? k : 0)), uw = unitW(ww);
  const b3 = corr("B3", ww), ccc = corr("CCC", ww), cj = corr("claudeJudged", ww);
  const a = (m) => wAuroc(m, uw, R.groups[m]);
  return { accuracyBefore: b3.accBefore, B3net: b3.net, B3broken: b3.broken, CCCnet: ccc.net, CCCbroken: ccc.broken, claudeJudgedNet: cj.net, HD: a("M3") - a("M2"), X3: a("M3cv") - a("M3c"), X6: per1000("M3cv", "M3c", uw, R).mean };
};
const SUBBOOT = Object.fromEntries(Object.keys(SUBS).map((k) => [k, []]));
for (let b = 0; b < B; b++) {
  const w = new Array(NQ).fill(0);
  for (const idx of strata.values()) for (let j = 0; j < idx.length; j++) w[idx[Math.floor(rb() * idx.length)]]++;
  const s = STAT(w); BOOT.push(Object.fromEntries(KEYS.map((k) => [k, s[k]])));
  if (b < Math.min(B, 2000)) for (const [k, f] of Object.entries(SUBS)) SUBBOOT[k].push(subStat(w, f, k));
}
const share = (arr, pred) => arr.filter(pred).length / arr.length;
const pctl = (xs, p) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.floor(p * s.length)))] : NaN; };
const ci = (k) => [pctl(BOOT.map((x) => x[k]), 0.025), pctl(BOOT.map((x) => x[k]), 0.975)];
const holm = (ps, alpha = 0.025) => { const order = Object.entries(ps).sort((a, b) => a[1] - b[1]); const out = {}; let stop = false; order.forEach(([k, p], i) => { const thr = alpha / (order.length - i); const rej = !stop && p <= thr; if (!rej) stop = true; out[k] = { p, threshold: thr, rejected: rej }; }); return out; };

// ---------- families ----------
const pC1 = share(BOOT, (x) => !(x.C1 > 0)), pC2 = share(BOOT, (x) => !(x.C2 < PARAMS.safetyLimitBrokenPer100)), pD = share(BOOT, (x) => !(x.HD > 0));
const primary = holm({ H_C: Math.max(pC1, pC2), H_D: pD });
const A = holm(Object.fromEntries(["S1", "S2", "S3", "S4", "S5", "S6"].map((k) => [k, share(BOOT, (x) => !(x[k] > 0))])));
const MARGIN = { X1: PARAMS.practicalThresholds.correctionNetIncrementPer100, X2: PARAMS.practicalThresholds.correctionBrokenDifferencePer100, X3: PARAMS.practicalThresholds.detectionAUROCIncrement, X4: PARAMS.practicalThresholds.detectionAUROCIncrement, X5: PARAMS.practicalThresholds.correctionNetIncrementPer100, X6: PARAMS.practicalThresholds.mistakesCaughtPer1000 };
const XS = Object.keys(MARGIN);
const crossP = Object.fromEntries(XS.map((k) => [k, share(BOOT, (x) => !(x[k] > 0))])), sameP = Object.fromEntries(XS.map((k) => [k, share(BOOT, (x) => !(x[k] < 0))]));
const equivP = Object.fromEntries(XS.map((k) => [k, Math.max(share(BOOT, (x) => !(x[k] < MARGIN[k])), share(BOOT, (x) => !(x[k] > -MARGIN[k])))]));
const Bcross = holm(crossP), Bsame = holm(sameP), Bequiv = holm(equivP);
const classify = (k) => { const c = Bcross[k].rejected, s = Bsame[k].rejected, e = Bequiv[k].rejected; return c && e ? "cross-model better, within the margin" : s && e ? "same-model better, within the margin" : c ? "cross-model better" : s ? "same-model better" : e ? "equivalent within the margin" : "inconclusive"; };
const XC = Object.fromEntries(XS.map((k) => [k, classify(k)]));
// Two separate verdicts (the user's choice, 2026-12-15): detection from X3, X4 and X6; correction from X1, X2 and X5.
// "No practically meaningful advantage" needs formal equivalence on the practical measure of each (X6 within +-5
// mistakes caught per 1,000 answers; X1 within +-0.5 net corrections per 100) and no directional claim in that verdict.
// Multiplicity is unchanged: Holm across all six comparisons for each claim type.
const verdictOf = (keys, anchor) => {
  const cr = keys.filter((k) => Bcross[k].rejected), sm = keys.filter((k) => Bsame[k].rejected);
  const small = (ks) => ks.every((k) => Bequiv[k].rejected);
  const verdict = cr.length && sm.length ? "mixed" : cr.length ? `cross-model advantage${small(cr) ? ", smaller than the practical margin" : ""}` : sm.length ? `same-model advantage${small(sm) ? ", smaller than the practical margin" : ""}` : Bequiv[anchor].rejected ? "no practically meaningful advantage" : "inconclusive";
  return { verdict, comparisons: keys, anchorForNoAdvantage: anchor, crossModelBetter: cr, sameModelBetter: sm, anchorEquivalent: Bequiv[anchor].rejected };
};
const verdicts = { detection: verdictOf(["X3", "X4", "X6"], "X6"), correction: verdictOf(["X1", "X2", "X5"], "X1") };
const overall = `detection: ${verdicts.detection.verdict}; correction: ${verdicts.correction.verdict}`;

// ---------- subgroups (descriptive), source-balanced summary, two-level sensitivity ----------
const subgroups = Object.fromEntries(Object.entries(SUBS).map(([k, f]) => {
  const nq = Q.filter(f).length, est = subStat(ones, f, k), bs = SUBBOOT[k];
  return [k, { questions: nq, units: U.filter((u) => f(u.q)).length, mistakes: U.filter((u) => f(u.q) && u.y).length, ...Object.fromEntries(SUBKEYS.map((s) => [s, { est: est[s], ci: nq >= 20 ? [pctl(bs.map((x) => x[s]), 0.025), pctl(bs.map((x) => x[s]), 0.975)] : null }])) }];
}));
const balanced = Object.fromEntries(SUBKEYS.map((s) => [s, (subgroups["BIG-Bench Extra Hard"][s].est + subgroups["Omni-MATH"][s].est) / 2]));
const two = (() => { // resample strata, then questions within each drawn stratum (generalising beyond these tasks)
  const r2 = rng("validation-b3-boot-two-level"), keys = [...strata.keys()], acc = [];
  for (let b = 0; b < Math.min(B, 2000); b++) { const w = new Array(NQ).fill(0); for (let j = 0; j < keys.length; j++) { const idx = strata.get(keys[Math.floor(r2() * keys.length)]); for (let t = 0; t < idx.length; t++) w[idx[Math.floor(r2() * idx.length)]]++; } const s = STAT(w); acc.push(Object.fromEntries(["C1", "HD", "X3", "X6"].map((k) => [k, s[k]]))); }
  return Object.fromEntries(["C1", "HD", "X3", "X6"].map((k) => [k, [pctl(acc.map((x) => x[k]), 0.025), pctl(acc.map((x) => x[k]), 0.975)]]));
})();

// ---------- missing answers, retries, latency and actual cost ----------
const calls = fs.existsSync(path.join(RUN, "calls.jsonl")) ? fs.readFileSync(path.join(RUN, "calls.jsonl"), "utf8").trim().split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
const callOf = new Map(); // `${source}|${pass}|${id}` -> { cost, sleepCost, latency, attempts, outcomes }
for (const c of calls) {
  if (c.set && c.set !== SET) continue;
  const k = `${c.source}|${c.pass}|${c.id}`, e = callOf.get(k) || { cost: 0, sleepCost: 0, start: Infinity, end: -Infinity, sleepMs: 0, attempts: 0, outcomes: {} };
  const local = /local outage/.test(c.outcome || ""), held = /held/.test(c.outcome || "");
  if (local) { e.sleepCost += Number(c.billed_usd) || 0; e.sleepMs += Number(c.ms) || 0; } else e.cost += Number(c.billed_usd) || 0;
  if (!held) { e.start = Math.min(e.start, Date.parse(c.start)); e.end = Math.max(e.end, Date.parse(c.end)); e.attempts += local ? 0 : 1; }
  e.outcomes[c.outcome] = (e.outcomes[c.outcome] || 0) + 1; callOf.set(k, e);
}
const cl = (s, p, id) => { const e = callOf.get(`${s}|${p}|${id}`); return e ? { cost: e.cost, latency: Number.isFinite(e.start) ? Math.max(0, (e.end - e.start - e.sleepMs) / 1000) : 0 } : { cost: 0, latency: 0 }; };
const pipe = { correction: { CC: [], CCG: [], CCC: [], CCGG: [] }, detection: { M2: [], M3: [], M3c: [], M3gg: [] } };
for (const u of U) {
  const o = u.run === "A" ? 2 : 1, id = u.q.id, s2 = cl(HAIKU, o, id), c3 = cl(HAIKU, 3, id), g1 = cl(GEMMA, 1, id), g2 = cl(GEMMA, 2, id);
  pipe.correction.CC.push({ cost: s2.cost, latency: s2.latency });
  pipe.correction.CCG.push({ cost: s2.cost + (u.differ ? g1.cost : 0), latency: s2.latency + (u.differ ? g1.latency : 0) });
  pipe.correction.CCC.push({ cost: s2.cost + (u.differ ? c3.cost : 0), latency: s2.latency + (u.differ ? c3.latency : 0) });
  pipe.correction.CCGG.push({ cost: s2.cost + (u.differ ? g1.cost + g2.cost : 0), latency: s2.latency + (u.differ ? Math.max(g1.latency, g2.latency) : 0) });
  pipe.detection.M2.push({ cost: s2.cost, latency: s2.latency });
  pipe.detection.M3.push({ cost: s2.cost + g1.cost, latency: Math.max(s2.latency, g1.latency) });
  pipe.detection.M3c.push({ cost: s2.cost + c3.cost, latency: Math.max(s2.latency, c3.latency) });
  pipe.detection.M3gg.push({ cost: s2.cost + g1.cost + g2.cost, latency: Math.max(s2.latency, g1.latency, g2.latency) });
}
const summ = (xs) => { const c = xs.map((x) => x.cost), l = xs.map((x) => x.latency); return { meanCost: c.reduce((a, b) => a + b, 0) / c.length, latencyMedian: pctl(l, 0.5), latencyP90: pctl(l, 0.9), latencyMean: l.reduce((a, b) => a + b, 0) / l.length }; };
const costLatency = { correction: Object.fromEntries(Object.entries(pipe.correction).map(([k, v]) => [k, summ(v)])), detection: Object.fromEntries(Object.entries(pipe.detection).map(([k, v]) => [k, summ(v)])) };
const equalCostRatio = costLatency.detection.M3gg.meanCost - costLatency.detection.M2.meanCost > 0 ? (costLatency.detection.M3gg.meanCost - costLatency.detection.M2.meanCost) / Math.max(1e-12, costLatency.detection.M3c.meanCost - costLatency.detection.M2.meanCost) : null;
const extraPer1000PerDollar = (mistakesPer1000, extraCostPerAnswer) => (extraCostPerAnswer > 0 ? mistakesPer1000 / 1000 / extraCostPerAnswer : null);
const value = {
  gemmaVsNoThird: { extraMistakesPer1000: EST.gemmaPer1000, extraCostPerAnswer: costLatency.detection.M3.meanCost - costLatency.detection.M2.meanCost, extraMistakesPerDollar: extraPer1000PerDollar(EST.gemmaPer1000, costLatency.detection.M3.meanCost - costLatency.detection.M2.meanCost), extraSecondsMedian: costLatency.detection.M3.latencyMedian - costLatency.detection.M2.latencyMedian },
  gemmaVsThirdClaude: { extraMistakesPer1000: EST.X6, costDifferencePerAnswer: costLatency.detection.M3.meanCost - costLatency.detection.M3c.meanCost, secondsDifferenceMedian: costLatency.detection.M3.latencyMedian - costLatency.detection.M3c.latencyMedian },
  equalCostRatio,
};
const missing = (() => {
  const m = {}; for (const [lab, s, p] of [["Claude run A", HAIKU, 1], ["Claude run B", HAIKU, 2], ["Claude run C", HAIKU, 3], ["Gemma pass 1", GEMMA, 1], ["Gemma pass 2", GEMMA, 2]]) {
    const R = s === HAIKU ? H[p] : G[p]; let ok = 0, unavailable = 0, unreadable = 0; for (const q of Q) { const r = R[q.id]; if (!r || r.from === "unavailable") unavailable++; else if (!readable(q, r.answer)) unreadable++; else ok++; }
    m[lab] = { readable: ok, unavailable, unreadable };
  }
  const slots = Q.length * 2, delivered = U.length, rightB0 = U.filter((u) => !u.y).length, rightB3 = U.filter((u) => right(u.q, u.final.B3)).length, rightCCC = U.filter((u) => right(u.q, u.final.CCC)).length;
  return { bySource: m, endToEnd: { slots, delivered, noCheck: rightB0 / slots, B3: rightB3 / slots, CCC: rightCCC / slots } };
})();
// Retries and actual cost per call, over the questions analysed; local outages (this computer asleep) apart.
const CALLSETS = [["Claude run A", HAIKU, 1], ["Claude run B", HAIKU, 2], ["Claude run C", HAIKU, 3], ["Gemma pass 1", GEMMA, 1], ["Gemma pass 2", GEMMA, 2]];
const retries = Object.fromEntries(CALLSETS.map(([lab, s, p]) => {
  const es = Q.map((q) => callOf.get(`${s}|${p}|${q.id}`)).filter(Boolean), outcomes = {};
  for (const e of es) for (const [k, v] of Object.entries(e.outcomes)) outcomes[k] = (outcomes[k] || 0) + v;
  return [lab, { calls: es.length, attempts: es.reduce((a, e) => a + e.attempts, 0), callsRetried: es.filter((e) => e.attempts > 1).length, outcomes, costUSD: es.reduce((a, e) => a + e.cost, 0), localOutageCostUSD: es.reduce((a, e) => a + e.sleepCost, 0) }];
}));
const runCost = { pipelineCostUSD: Object.values(retries).reduce((a, r) => a + r.costUSD, 0), localOutageCostUSD: Object.values(retries).reduce((a, r) => a + r.localOutageCostUSD, 0), allBilledUSD: calls.filter((c) => !c.set || c.set === SET).reduce((a, c) => a + (Number(c.billed_usd) || 0), 0), note: "pipeline cost counts every billed attempt (retries and failed attempts included) except attempts cut off by a local outage, which are reported apart; allBilledUSD covers every question started" };
// Mistakes caught for every pair of models at the same review rates (exploratory, estimates only).
const PM = ["M1", "M2", "M3", "M2cv", "M3cv", "M3c", "M3gg"], pairsPer1000 = {};
for (let i = 0; i < PM.length; i++) for (let j = i + 1; j < PM.length; j++) { const r = per1000(PM[j], PM[i], unitW(ones)); pairsPer1000[`${PM[j]} − ${PM[i]}`] = { at: r.at, mean: r.mean }; }

// ---------- output ----------
const pick = (k) => ({ est: EST[k], ci: ci(k) });
const TOTALM = ys.reduce((a, b) => a + b, 0);
const out = {
  made_at: new Date().toISOString(), run: path.basename(RUN), paramsStatus: PARAMS.status, resamples: B, questions: NQ, units: U.length, mistakes: ys.reduce((a, b) => a + b, 0),
  primary: { tests: primary, H_C: { C1: { ...pick("C1"), p: pC1 }, C2: { ...pick("C2"), p: pC2 } }, H_D: { ...pick("HD"), p: pD } },
  familyA: { tests: A, estimates: Object.fromEntries(["S1", "S2", "S3", "S4", "S5", "S6"].map((k) => [k, pick(k)])) },
  familyB: { estimates: Object.fromEntries(XS.map((k) => [k, { ...pick(k), margin: MARGIN[k], class: XC[k] }])), crossModelBetter: Bcross, sameModelBetter: Bsame, equivalent: Bequiv, verdicts, overall },
  practical: { reviewRates: RATES, note: "extra mistakes caught per 1,000 answers at the same review rate: each rate with its 95% interval, and the mean of the four (X6 is tested on the mean)",
    gemmaVsThirdClaude: { at: RATES.map((r) => ({ rate: r, ...pick(`X6_${r}`) })), mean: pick("X6") },
    twoGemmaPassesVsThirdClaude: { at: RATES.map((r) => ({ rate: r, ...pick(`GG6_${r}`) })), mean: pick("GG6") },
    gemmaVsNoThird: { at: RATES.map((r) => ({ rate: r, ...pick(`G6_${r}`) })), mean: pick("gemmaPer1000") },
    exploratory: { thirdClaudeVsNoneAUROC: pick("thirdClaudeVsNone"), twoGemmaPassesVsOneAUROC: pick("M3ggVsM3") } },
  models: Object.fromEntries(MODELS.map((m) => [m, { auroc: EST.auc[m], ...wLoss(m, unitW(ones)), auprc: wAp(m, unitW(ones)), atReviewRates: Object.fromEntries(RATES.map((r) => { const x = wCaught(m, unitW(ones), r); return [r, { reviewed: x.reviewed, caught: x.caught, precision: x.reviewed ? x.caught / x.reviewed : NaN, shareOfMistakesCaught: TOTALM ? x.caught / TOTALM : NaN }]; })), calibration: calib(m) }])),
  exploratory: { M3vsM1AUROC: pick("M3vsM1"), logLossM1minusM3: pick("LL13"), claudeJudgedBroken: pick("claudeJudgedBroken"), CCCbroken: pick("CCCbroken"), pairsPer1000, missingConfidenceSensitivity: confSensitivity },
  correction: EST.corr, subgroups, sourceBalanced: balanced, twoLevelIntervals: two, missing, retries, runCost, costLatency, value,
};
fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 1));
const f = (x, d = 2) => { if (x == null || !Number.isFinite(x)) return "–"; const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) !== 0 ? "−" : "") + s; }, c = (a, d = 2) => (a ? ` [${f(a[0], d)}, ${f(a[1], d)}]` : "");
const L = [`# Validation analysis: ${out.run}`, "", `${NQ} questions, ${U.length} Claude answers, ${out.mistakes} wrong. ${B} resamples, stratified by stratum. Parameters: ${PARAMS.status}`, "",
  "## Primary", "", "| Test | Estimate [95%] | p | Holm threshold | Result |", "|---|---|---|---|---|",
  `| H_C: B3 net > 0 and broken < 1 per 100 | net ${f(EST.C1)}${c(ci("C1"))}; broken ${f(EST.C2)}${c(ci("C2"))} | ${f(primary.H_C.p, 4)} | ${f(primary.H_C.threshold, 4)} | ${primary.H_C.rejected ? "supported" : "not supported"} |`,
  `| H_D: AUROC(M3) − AUROC(M2) > 0 | ${f(EST.HD, 3)}${c(ci("HD"), 3)} | ${f(primary.H_D.p, 4)} | ${f(primary.H_D.threshold, 4)} | ${primary.H_D.rejected ? "supported" : "not supported"} |`, "",
  "## Family A: Claude's own contribution and Gemma's increment", "", "| Test | Estimate [95%] | p | Result |", "|---|---|---|---|",
  ...["S1", "S2", "S3", "S4", "S5", "S6"].map((k) => `| ${k} | ${f(EST[k], 3)}${c(ci(k), 3)} | ${f(A[k].p, 4)} | ${A[k].rejected ? "supported" : "not supported"} |`), "",
  "## Family B: cross-model vs same-model", "", "| | Estimate [95%] | Margin | p cross better | p same better | p equivalent | Class |", "|---|---|---|---|---|---|---|",
  ...XS.map((k) => `| ${k} | ${f(EST[k], 3)}${c(ci(k), 3)} | ±${MARGIN[k]} | ${f(Bcross[k].p, 4)} | ${f(Bsame[k].p, 4)} | ${f(Bequiv[k].p, 4)} | ${XC[k]} |`), "",
  `**Detection verdict** (X3, X4, X6; "no practically meaningful advantage" needs X6 equivalent within ±${MARGIN.X6} per 1,000): ${verdicts.detection.verdict}.`, "",
  `**Correction verdict** (X1, X2, X5; "no practically meaningful advantage" needs X1 equivalent within ±${MARGIN.X1} per 100): ${verdicts.correction.verdict}.`, "",
  "## Practical: extra mistakes caught per 1,000 answers at the same review workload", "", "Each review rate with its 95% interval, and the mean of the four (X6 is tested on the mean).", "",
  `| Comparison | ${RATES.map((r) => `${r * 100}% reviewed`).join(" | ")} | Mean of the four |`, `|---|${RATES.map(() => "---").join("|")}|---|`,
  ...[["Gemma vs asking Claude again (M3 − M3c), X6", "X6_", "X6"], ["Two Gemma passes vs asking Claude again, equal cost (M3gg − M3c)", "GG6_", "GG6"], ["Gemma vs no third signal (M3 − M2)", "G6_", "gemmaPer1000"]].map(([lab, pre, m]) => `| ${lab} | ${RATES.map((r) => `${f(EST[pre + r], 1)}${c(ci(pre + r), 1)}`).join(" | ")} | ${f(EST[m], 1)}${c(ci(m), 1)} |`), "",
  "## Detection models (calibration and review-rate figures are exploratory)", "", "| Model | AUROC | AUPRC | Log-loss | Brier | Recalibration intercept / slope | ECE | Caught at 10% review (precision) |", "|---|---|---|---|---|---|---|---|",
  ...MODELS.map((m) => { const x = out.models[m], r10 = x.atReviewRates[0.1]; return `| ${m} | ${f(x.auroc, 3)} | ${f(x.auprc, 3)} | ${f(x.logLoss, 3)} | ${f(x.brier, 3)} | ${f(x.calibration.recalibrationIntercept)} / ${f(x.calibration.recalibrationSlope)} | ${f(x.calibration.ece, 3)} | ${f(r10?.caught, 1)} (${f(r10?.precision)}) |`; }), "",
  "## Cost and latency per pipeline (actual, per Claude answer)", "", "| Pipeline | Mean cost | Latency median / 90th pct (s) |", "|---|---|---|",
  ...Object.entries(costLatency.correction).map(([k, v]) => `| correction ${k} | $${f(v.meanCost, 5)} | ${f(v.latencyMedian, 1)} / ${f(v.latencyP90, 1)} |`),
  ...Object.entries(costLatency.detection).map(([k, v]) => `| detection ${k} | $${f(v.meanCost, 5)} | ${f(v.latencyMedian, 1)} / ${f(v.latencyP90, 1)} |`), "",
  `Value: Gemma against no third signal catches ${f(value.gemmaVsNoThird.extraMistakesPer1000, 1)} more mistakes per 1,000 answers for $${f(value.gemmaVsNoThird.extraCostPerAnswer, 5)} more per answer (${f(value.gemmaVsNoThird.extraMistakesPerDollar, 1)} mistakes per extra dollar) and ${f(value.gemmaVsNoThird.extraSecondsMedian, 1)} s more (median). Against a third Claude answer: ${f(value.gemmaVsThirdClaude.extraMistakesPer1000, 1)} per 1,000, $${f(value.gemmaVsThirdClaude.costDifferencePerAnswer, 5)} per answer, ${f(value.gemmaVsThirdClaude.secondsDifferenceMedian, 1)} s (median). Measured cost of two Gemma passes relative to one Claude answer: ${f(value.equalCostRatio)} (1.06 in the pilot, where one Haiku answer cost as much as 1.88 Gemma calls).`, "",
  "## By benchmark and task (descriptive; intervals only with 20 or more questions)", "", "| Group | Questions | Units | Mistakes | B3 net [95%] | C+C+C net | AUROC M3 − M3c [95%] | Gemma vs third Claude per 1,000 [95%] |", "|---|---|---|---|---|---|---|---|",
  ...Object.entries(subgroups).map(([k, v]) => `| ${k} | ${v.questions} | ${v.units} | ${v.mistakes} | ${f(v.B3net.est)}${c(v.B3net.ci)} | ${f(v.CCCnet.est)} | ${f(v.X3.est, 3)}${c(v.X3.ci, 3)} | ${f(v.X6.est, 1)}${c(v.X6.ci, 1)} |`), "",
  `Source-balanced (BIG-Bench Extra Hard and Omni-MATH weighted equally): B3 net ${f(balanced.B3net)}, AUROC M3 − M3c ${f(balanced.X3, 3)}, per 1,000 ${f(balanced.X6, 1)}.`,
  `Two-level intervals (resampling tasks, then questions): B3 net${c(two.C1)}, H_D${c(two.HD, 3)}, X3${c(two.X3, 3)}, X6${c(two.X6, 1)}.`, "",
  "## Missing answers", "", "| Call | Readable | Unavailable | Unreadable |", "|---|---|---|---|", ...Object.entries(missing.bySource).map(([k, v]) => `| ${k} | ${v.readable} | ${v.unavailable} | ${v.unreadable} |`), "",
  `End to end (all ${missing.endToEnd.slots} first-answer slots, missing counted wrong): no check ${f(100 * missing.endToEnd.noCheck, 1)}%, B3 ${f(100 * missing.endToEnd.B3, 1)}%, C+C+C ${f(100 * missing.endToEnd.CCC, 1)}%.`, "",
  "## Retries and actual cost (per call, over the questions analysed)", "", "| Call | Calls | Attempts | Calls retried | Cost (USD) | Local-outage cost (USD) | Outcomes |", "|---|---|---|---|---|---|---|",
  ...Object.entries(retries).map(([k, v]) => `| ${k} | ${v.calls} | ${v.attempts} | ${v.callsRetried} | ${f(v.costUSD, 4)} | ${f(v.localOutageCostUSD, 4)} | ${Object.entries(v.outcomes).map(([o, n]) => `${o} ${n}`).join(", ")} |`), "",
  `Pipeline cost (every billed attempt, local outages apart): $${f(runCost.pipelineCostUSD, 4)}; local outages $${f(runCost.localOutageCostUSD, 4)}; everything billed for the questions started $${f(runCost.allBilledUSD, 4)}.`, "",
  "## Exploratory (estimates and 95% intervals; no tests)", "",
  `AUROC M3 − M1 ${f(EST.M3vsM1, 3)}${c(ci("M3vsM1"), 3)}; log-loss M1 − M3 ${f(EST.LL13, 3)}${c(ci("LL13"), 3)}; broken per 100 by Claude-judged ${f(EST.claudeJudgedBroken)}${c(ci("claudeJudgedBroken"))} and by C+C+C ${f(EST.CCCbroken)}${c(ci("CCCbroken"))}; a third Claude answer against none (AUROC M3c − M2cv) ${f(EST.thirdClaudeVsNone, 3)}${c(ci("thirdClaudeVsNone"), 3)}; a second Gemma pass (AUROC M3gg − M3cv) ${f(EST.M3ggVsM3, 3)}${c(ci("M3ggVsM3"), 3)}.`,
  `Missing stated confidence set to 0 instead of 0.5 (${confSensitivity.answersWithoutConfidence} answers): AUROC M1 ${f(confSensitivity.aurocWithMissingConfidenceAs0.M1, 3)}, M2 ${f(confSensitivity.aurocWithMissingConfidenceAs0.M2, 3)}, M3 ${f(confSensitivity.aurocWithMissingConfidenceAs0.M3, 3)}; H_D ${f(confSensitivity.HD, 3)}.`];
fs.writeFileSync(`${OUT}.md`, L.join("\n") + "\n");
console.log(`wrote ${OUT}.json/.md: ${NQ} questions, ${U.length} units, ${out.mistakes} wrong; overall: ${overall}`);
