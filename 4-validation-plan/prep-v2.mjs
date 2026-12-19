// Planning numbers for pre-registration DRAFT v2 (option B + a third Haiku answer). Reads the finished pilot only; calls
// no model and spends nothing; leaves prep.json (v1) untouched. Writes validation-b3/prep-v2.json.
// New in v2: the cross-model vs same-model family (Claude + Claude + Gemma against Claude + Claude + Claude), equal-cost
// versions using Gemma's two passes, practical benefit per 1,000 answers at fixed review rates, cost by source, and
// latency per pipeline. A third Haiku answer was not collected in the pilot, so every same-model comparison is sized
// under stated scenarios; the measured pilot quantities used as proxies are named where they are used.
//   node validation-b3/prep-v2.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, ".."), RUN = path.join(ROOT, "runs/pilot");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const V1 = J(path.join(HERE, "prep.json"));
const { grade, same, norm } = await import(path.join(ROOT, "lib/grade2.mjs"));
const QS = (() => { const q = J(path.join(RUN, "questions/pilot.json")); return Array.isArray(q) ? q : q.questions; })();
const COMPLETE = new Set(J(path.join(RUN, "questions-complete.json")).complete);
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra";
const res = {}; for (const s of [HAIKU, GEMMA]) for (const p of ["1", "2"]) ((res[s] ||= {})[p] = J(path.join(RUN, "results", s, `pilot-pass${p}.json`)).answers);
const safe = (fn, d) => (...a) => { try { return fn(...a); } catch { return d; } };
const readable = safe((q, a) => a != null && String(a).trim() !== "" && norm(q, a) != null, false);
const eq = safe((q, a, b) => same(q, a, b) === true, false);
const right = safe((q, a) => grade(q, a) === true, false);
const costRec = (r) => (r ? Number.isFinite(Number(r.billed_usd)) ? Number(r.billed_usd) : Number.isFinite(Number(r.costUSD)) ? Number(r.costUSD) : 0 : 0);
const secsRec = (r) => (r && Number(r.secs) > 0 ? Number(r.secs) : 0);
const confOf = (r) => { const c = Number(r?.confidence); return r && r.confidence != null && Number.isFinite(c) ? Math.min(100, Math.max(0, c)) : null; };

// ---------- units (identical to v1), plus Gemma pass 2 ----------
const U = [];
for (const q of QS) {
  if (!COMPLETE.has(q.id)) continue;
  for (const [p, o] of [["1", "2"], ["2", "1"]]) {
    const r = res[HAIKU][p][q.id]; if (!r || !readable(q, r.answer)) continue;
    const r2 = res[HAIKU][o][q.id], ok2 = !!r2 && readable(q, r2.answer);
    const g1 = res[GEMMA]["1"][q.id], ok1 = !!g1 && readable(q, g1.answer), g2 = res[GEMMA]["2"][q.id], okg2 = !!g2 && readable(q, g2.answer);
    const c = confOf(r), differ = ok2 && !eq(q, r.answer, r2.answer);
    // Gemma's two passes as judges: a vote for the first answer, for the second, or for neither.
    const vote = (g, ok) => (!ok ? 0 : eq(q, g.answer, r2?.answer) ? 2 : eq(q, g.answer, r.answer) ? 1 : 0);
    const v1 = differ ? vote(g1, ok1) : 0, v2 = differ ? vote(g2, okg2) : 0;
    const forSecond = (v1 === 2) + (v2 === 2), forFirst = (v1 === 1) + (v2 === 1);
    U.push({ q, run: p === "1" ? "A" : "B", a: r.answer, y: right(q, r.answer) ? 0 : 1,
      x: { conf: c == null ? 0.5 : c / 100, self: differ ? 1 : 0, selfMiss: ok2 ? 0 : 1, gemma: ok1 && !eq(q, r.answer, g1.answer) ? 1 : 0, gemmaMiss: ok1 ? 0 : 1, gemma2: okg2 && !eq(q, r.answer, g2.answer) ? 1 : 0, gemma2Miss: okg2 ? 0 : 1 },
      b3: differ && v1 === 2 ? r2.answer : r.answer, // B3 as frozen (Gemma pass 1 decides)
      ct: differ && (confOf(r2) ?? -1) > (c ?? -1) ? r2.answer : r.answer, // Claude alone: stated confidence decides
      b3gg: differ && forSecond > forFirst ? r2.answer : r.answer, // two Gemma passes vote; ties keep the first
      differ, secs: { first: secsRec(r), second: secsRec(r2), g1: secsRec(g1), g2: secsRec(g2) }, cost: { second: costRec(r2), g1: costRec(g1), g2: costRec(g2) } });
  }
}
must(U.length === 330 && U.filter((u) => u.y).length === 90, "units match v1");
const QIDS = [...new Set(U.map((u) => u.q.id))], Qp = QIDS.length;
const byQ = new Map(); U.forEach((u, i) => { const a = byQ.get(u.q.id) || []; a.push(i); byQ.set(u.q.id, a); });

// ---------- shared helpers (as v1) ----------
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
const fit = (rows, feats, lambda = 1) => { const X = rows.map((u) => [1, ...feats.map((f) => u.x[f])]), y = rows.map((u) => u.y), d = X[0].length; let w = new Array(d).fill(0); for (let it = 0; it < 200; it++) { const g = new Array(d).fill(0), H = Array.from({ length: d }, () => new Array(d).fill(0)); for (let i = 0; i < X.length; i++) { const z = X[i].reduce((s, v, a) => s + v * w[a], 0), p = 1 / (1 + Math.exp(-z)), r = p - y[i], s = p * (1 - p); for (let a = 0; a < d; a++) { g[a] += r * X[i][a]; for (let b = 0; b < d; b++) H[a][b] += s * X[i][a] * X[i][b]; } } for (let a = 1; a < d; a++) { g[a] += lambda * w[a]; H[a][a] += lambda; } const st = solve(H, g); let mx = 0; for (let a = 0; a < d; a++) { w[a] -= st[a]; mx = Math.max(mx, Math.abs(st[a])); } if (mx < 1e-12) break; } return Object.fromEntries([["intercept", w[0]], ...feats.map((f, i) => [f, w[i + 1]])]); };
const predict = (coef, u) => { let z = coef.intercept; for (const [k, v] of Object.entries(coef)) if (k !== "intercept") z += v * u.x[k]; return 1 / (1 + Math.exp(-z)); };
const round6 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 1e6) / 1e6]));
const auroc = (ps, ys) => { const idx = ps.map((p, i) => i).sort((a, b) => ps[a] - ps[b]); const rk = new Array(ps.length); for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && ps[idx[j + 1]] === ps[idx[i]]) j++; for (let k = i; k <= j; k++) rk[idx[k]] = (i + j) / 2 + 1; i = j + 1; } let n1 = 0, s1 = 0; ys.forEach((y, i) => { if (y) { n1++; s1 += rk[i]; } }); const n0 = ys.length - n1; return n1 && n0 ? (s1 - (n1 * (n1 + 1)) / 2) / (n1 * n0) : NaN; };
const HC = new WeakMap(); const hashU = (u) => { let h = HC.get(u); if (h == null) { h = parseInt(crypto.createHash("sha256").update(`v-b3-tie:${u.q.id}|${u.run}`).digest("hex").slice(0, 8), 16); HC.set(u, h); } return h; };
const caught = (ps, ys, rate, units) => { const k = Math.round(rate * ps.length), order = ps.map((p, i) => i).sort((a, b) => ps[b] - ps[a] || hashU(units[a]) - hashU(units[b])); let tp = 0; for (let i = 0; i < k; i++) tp += ys[order[i]]; return tp; };
const seeded = (s) => { let a = parseInt(crypto.createHash("sha256").update(s).digest("hex").slice(0, 8), 16); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const sd = (xs) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1)); };
const pctl = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * s.length)))]; };
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const zOf = (a) => { let lo = -10, hi = 10; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (1 - Phi(mid) > a) lo = mid; else hi = mid; } return (lo + hi) / 2; };

// The v1 frozen coefficients must be reproduced exactly (v2 changes none of them).
const MODELS = { M1: ["conf"], M2: ["conf", "self", "selfMiss"], M3: ["conf", "self", "selfMiss", "gemma", "gemmaMiss"], M3gg: ["conf", "self", "selfMiss", "gemma", "gemmaMiss", "gemma2", "gemma2Miss"] };
const FIT = Object.fromEntries(Object.entries(MODELS).map(([m, f]) => [m, round6(fit(U, f))]));
for (const m of ["M1", "M2", "M3"]) must(JSON.stringify(FIT[m]) === JSON.stringify(V1.frozenCoefficients[m]), `v1 coefficients reproduce (${m})`);

// ---------- pilot out-of-fold predictions, as v1 (same seed), now with M3gg ----------
const r0 = seeded("v-b3-prep-cv"), fold = new Map(QIDS.map((q) => [q, r0()]).sort((a, b) => a[1] - b[1]).map(([q], i) => [q, i % 10]));
const ys = U.map((u) => u.y), OOF = {};
for (const [m, f] of Object.entries(MODELS)) { const pred = new Array(U.length); for (let k = 0; k < 10; k++) { const c = fit(U.filter((u) => fold.get(u.q.id) !== k), f); U.forEach((u, i) => { if (fold.get(u.q.id) === k) pred[i] = predict(c, u); }); } OOF[m] = pred; }
must(Math.abs(auroc(OOF.M3, ys) - V1.pilotOutOfFold.M3.auroc) < 1e-12, "v1 out-of-fold AUROC reproduces");
const r1 = seeded("v-b3-prep-boot"), DRAWS = Array.from({ length: 2000 }, () => Array.from({ length: Qp }, () => QIDS[Math.floor(r1() * Qp)]));
const boot = (fn) => DRAWS.map((d) => { const ix = []; for (const q of d) for (const i of byQ.get(q)) ix.push(i); return fn(ix); });
const deltaAuroc = (a, b) => { const bs = boot((ix) => auroc(ix.map((i) => OOF[a][i]), ix.map((i) => ys[i])) - auroc(ix.map((i) => OOF[b][i]), ix.map((i) => ys[i]))); return { est: auroc(OOF[a], ys) - auroc(OOF[b], ys), se: sd(bs), ci: [pctl(bs, 0.025), pctl(bs, 0.975)] }; };
const D = { "M3 − M2": deltaAuroc("M3", "M2"), "M3gg − M2": deltaAuroc("M3gg", "M2"), "M3gg − M3": deltaAuroc("M3gg", "M3") };
must(Math.abs(D["M3 − M2"].est - V1.pilotDeltas["M3 − M2"].auroc.est) < 1e-12, "v1 delta reproduces");

// ---------- practical benefit: extra mistakes caught per 1,000 answers at identical review rates ----------
const RATES = [0.05, 0.1, 0.2, 0.3];
// Extra mistakes caught per 1,000 answers when the same share of answers is reviewed; the pre-specified summary is the
// mean over the four review rates. Every resample computes all four rates, so the summary has its own interval.
const per1000 = (a, b) => {
  const at = (pa, pb, yy, units) => RATES.map((r) => (1000 * (caught(pa, yy, r, units) - caught(pb, yy, r, units))) / yy.length);
  const est = at(OOF[a], OOF[b], ys, U), bs = boot((ix) => at(ix.map((i) => OOF[a][i]), ix.map((i) => OOF[b][i]), ix.map((i) => ys[i]), ix.map((i) => U[i])));
  const outR = Object.fromEntries(RATES.map((r, j) => { const xs = bs.map((v) => v[j]); return [r, { est: est[j], se: sd(xs), ci: [pctl(xs, 0.025), pctl(xs, 0.975)] }]; }));
  const ms = bs.map((v) => v.reduce((s, x) => s + x, 0) / v.length);
  outR.meanOverRates = { est: est.reduce((s, x) => s + x, 0) / est.length, se: sd(ms), ci: [pctl(ms, 0.025), pctl(ms, 0.975)] };
  return outR;
};
const practical = { "M3 − M2 (Gemma vs no third signal)": per1000("M3", "M2"), "M3gg − M2 (two Gemma passes vs no third signal)": per1000("M3gg", "M2"), "M2 − M1 (Claude's self-disagreement vs confidence alone)": per1000("M2", "M1") };

// ---------- correction: rules and paired differences, per question ----------
const rowsOf = (pick) => { const m = new Map(); U.forEach((u) => { const ok = right(u.q, pick(u)), r = m.get(u.q.id) || { n: 0, fix: 0, brk: 0 }; r.n++; r.fix += u.y === 1 && ok ? 1 : 0; r.brk += u.y === 0 && !ok ? 1 : 0; m.set(u.q.id, r); }); return m; };
const R = { b3: rowsOf((u) => u.b3), ct: rowsOf((u) => u.ct), b3gg: rowsOf((u) => u.b3gg) };
const tot = (m, f) => [...m.values()].reduce((a, r) => a + f(r), 0), nAll = U.length;
const net = (m) => (100 * tot(m, (r) => r.fix - r.brk)) / nAll, brk = (m) => (100 * tot(m, (r) => r.brk)) / nAll;
must(Math.abs(net(R.b3) - V1.correction.netPer100) < 1e-9 && Math.abs(net(R.ct) - V1.design.claudeAlone.netPer100) < 1e-9, "v1 correction numbers reproduce");
const diffRows = (ma, mb, field) => new Map([...ma].map(([id, r]) => { const s = mb.get(id); const v = field === "net" ? r.fix - r.brk - (s.fix - s.brk) : s.brk - r.brk; return [id, { n: r.n, v }]; }));
const se1Of = (m) => { const rows = [...m.values()], n = rows.reduce((a, r) => a + r.n, 0), rate = rows.reduce((a, r) => a + r.v, 0) / n; return (100 * sd(rows.map((r) => r.v - rate * r.n))) / (n / rows.length); };
const estOf = (m) => (100 * [...m.values()].reduce((a, r) => a + r.v, 0)) / nAll;
const ciOf = (m) => { const b = DRAWS.map((d) => { let n = 0, t = 0; for (const q of d) { const r = m.get(q); if (r) { n += r.n; t += r.v; } } return n ? (100 * t) / n : 0; }); return [pctl(b, 0.025), pctl(b, 0.975)]; };
const CMP = {
  "B3 − Claude-judged (net)": diffRows(R.b3, R.ct, "net"),
  "Claude-judged − B3 (broken)": diffRows(R.b3, R.ct, "broken"),
  "B3gg − Claude-judged (net)": diffRows(R.b3gg, R.ct, "net"),
};
const correction = { b3: { net: net(R.b3), broken: brk(R.b3) }, claudeJudged: { net: net(R.ct), broken: brk(R.ct) }, b3TwoGemmaPasses: { net: net(R.b3gg), broken: brk(R.b3gg) }, diffs: Object.fromEntries(Object.entries(CMP).map(([k, m]) => [k, { est: estOf(m), ci: ciOf(m), se1: se1Of(m) }])) };

// ---------- cost by source, from every billed attempt in the pilot's call log ----------
const dom = new Map(QS.map((q) => [q.id, q.domain]));
const calls = fs.readFileSync(path.join(RUN, "calls.jsonl"), "utf8").trim().split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const billed = {}; for (const c of calls) { if (![HAIKU, GEMMA].includes(c.source)) continue; const k = `${c.source}|${c.pass}|${dom.get(c.id)}`; billed[k] = (billed[k] || 0) + (Number(c.billed_usd) || 0); }
const nByDom = { bbeh: QS.filter((q) => COMPLETE.has(q.id) && q.domain === "bbeh").length, omni: QS.filter((q) => COMPLETE.has(q.id) && q.domain === "omni").length };
const perQ = (src, pass, d) => (billed[`${src}|${pass}|${d}`] || 0) / nByDom[d];
const costBy = Object.fromEntries(["bbeh", "omni"].map((d) => { const hA = perQ(HAIKU, 1, d), hB = perQ(HAIKU, 2, d), g1 = perQ(GEMMA, 1, d), g2 = perQ(GEMMA, 2, d); return [d, { haikuA: hA, haikuB: hB, haikuC: (hA + hB) / 2, gemma1: g1, gemma2: g2, total: hA + hB + (hA + hB) / 2 + g1 + g2 }]; }));
const MIX = { bbeh: 3038, omni: 162 };
const expected = MIX.bbeh * costBy.bbeh.total + MIX.omni * costBy.omni.total;
const priceOut = { haiku: 0.5e-6, gemma: 0.4e-6 }, priceIn = { haiku: 0.1e-6, gemma: 0.2e-6 };
const worstPerQ = 3 * 3 * (9000 * priceOut.haiku + 1500 * priceIn.haiku) + 2 * 3 * (9000 * priceOut.gemma + 1500 * priceIn.gemma);
// Equal cost: one Haiku call against Gemma calls (per answer, pilot billed means).
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const perAnswer = { claudeCall: mean(U.map((u) => u.cost.second)), gemmaCall: mean(U.map((u) => (u.cost.g1 + u.cost.g2) / 2)) };
perAnswer.gemmaCallsPerClaudeCall = perAnswer.claudeCall / perAnswer.gemmaCall;

// ---------- latency per pipeline (pilot call times; the study will measure its own) ----------
const haikuSecs = U.map((u) => u.secs.second).filter((x) => x > 0), gemmaSecs = U.flatMap((u) => [u.secs.g1, u.secs.g2]).filter((x) => x > 0);
const r2 = seeded("v-b3-latency"), draw = (xs) => xs[Math.floor(r2() * xs.length)];
// Simulated added wait per first answer: the third call (Claude or Gemma) is made only when Claude's two answers differ
// (correction), or for every answer, in parallel with the second Claude answer (detection).
const sims = { correctionCCG: [], correctionCCC: [], detectionCCG: [], detectionCCC: [], detectionCCGG: [] };
for (let k = 0; k < 20; k++) for (const u of U) {
  const s2 = u.secs.second || draw(haikuSecs), third = draw(haikuSecs), g = draw(gemmaSecs), g2 = draw(gemmaSecs);
  sims.correctionCCG.push(s2 + (u.differ ? g : 0)); sims.correctionCCC.push(s2 + (u.differ ? third : 0));
  sims.detectionCCG.push(Math.max(s2, g)); sims.detectionCCC.push(Math.max(s2, third)); sims.detectionCCGG.push(Math.max(s2, g, g2));
}
const latency = Object.fromEntries(Object.entries(sims).map(([k, xs]) => [k, { median: pctl(xs, 0.5), p90: pctl(xs, 0.9), mean: mean(xs) }]));
latency.calls = { haikuMedian: pctl(haikuSecs, 0.5), haikuP90: pctl(haikuSecs, 0.9), gemmaMedian: pctl(gemmaSecs, 0.5), gemmaP90: pctl(gemmaSecs, 0.9) };

// ---------- power at N = 3,200 for every family ----------
const N = 3200, qShare = Qp / COMPLETE.size, share = V1.correction.questionsWithAnswerShare;
const pw = (se1, eff, alpha, qs) => Phi(Math.abs(eff) / (se1 / Math.sqrt(N * qs)) - zOf(alpha));
const eqBoth = (se1, thr, qs) => Math.max(0, 2 * Phi(thr / (se1 / Math.sqrt(N * qs)) - 1.959964) - 1); // both sides
const halfWidth = (se1, qs) => 1.959964 * se1 / Math.sqrt(N * qs);
const se1AucM3M2 = D["M3 − M2"].se * Math.sqrt(Qp), se1AucM3ggM2 = D["M3gg − M2"].se * Math.sqrt(Qp);
const A_X = 0.025 / 6; // Holm's first step in the six-hypothesis cross-model family
const X = {
  X1: { name: "Correction accuracy: net(C+C+G) − net(C+C+C) > 0", proxy: "B3 − Claude judging by its stated confidence (pilot)", ...correction.diffs["B3 − Claude-judged (net)"], qs: share, thr: 0.5 },
  X2: { name: "Incorrect corrections: broken(C+C+C) − broken(C+C+G) > 0", proxy: "Claude judging by confidence minus B3, broken per 100 (pilot)", ...correction.diffs["Claude-judged − B3 (broken)"], qs: share, thr: 0.5 },
  X3: { name: "Detection: AUROC(M3, Gemma) − AUROC(M3c, third Claude) > 0", proxy: "AUROC(M3) − AUROC(M2): a third Claude answer that adds nothing beyond the first two", est: D["M3 − M2"].est, ci: D["M3 − M2"].ci, se1: se1AucM3M2, qs: qShare, thr: 0.02 },
  X4: { name: "Detection, equal cost: AUROC(M3gg, two Gemma passes) − AUROC(M3c) > 0", proxy: "AUROC(M3gg) − AUROC(M2): a third Claude answer that adds nothing", est: D["M3gg − M2"].est, ci: D["M3gg − M2"].ci, se1: se1AucM3ggM2, qs: qShare, thr: 0.02 },
  X5: { name: "Correction, equal cost: net(two Gemma passes vote) − net(C+C+C) > 0", proxy: "B3gg − Claude judging by confidence (pilot)", ...correction.diffs["B3gg − Claude-judged (net)"], qs: share, thr: 0.5 },
  X6: { name: "Practical: extra mistakes caught per 1,000 answers, mean over the 5/10/20/30% review rates, M3 − M3c > 0", proxy: "M3 − M2 per 1,000 answers: a third Claude answer that adds nothing", est: practical["M3 − M2 (Gemma vs no third signal)"].meanOverRates.est, ci: practical["M3 − M2 (Gemma vs no third signal)"].meanOverRates.ci, se1: practical["M3 − M2 (Gemma vs no third signal)"].meanOverRates.se * Math.sqrt(Qp), qs: qShare, thr: 5 },
};
const crossModel = Object.fromEntries(Object.entries(X).map(([k, t]) => [k, { name: t.name, proxy: t.proxy, proxyEstimate: t.est, proxyCI: t.ci, practicalThreshold: t.thr,
  powerIfProxyHolds: pw(t.se1, t.est, A_X, t.qs), powerIfHalfProxy: pw(t.se1, t.est / 2, A_X, t.qs),
  chanceToShowNoMeaningfulDifferenceIfTrulyEqual: eqBoth(t.se1, t.thr, t.qs), halfWidth95: halfWidth(t.se1, t.qs) }]));

// The v1 families at N = 3,200 (unchanged; copied from prep.json for one place to read).
const v1Families = Object.fromEntries(Object.entries(V1.design.status).map(([k, s]) => [k, { name: s.name, family: s.family, powerPlanned: s.byN["3200"].powerPlanned, powerAtPilotEffect: s.byN["3200"].powerAtPilotEffect, label: s.byN["3200"].label }]));
// Practical-benefit precision at N = 3,200: the half-width of the 95% interval per 1,000 answers, by rate.
const benefitPrecision = Object.fromEntries(Object.entries(practical).map(([k, v]) => [k, Object.fromEntries([...RATES, "meanOverRates"].map((r) => [r, 1.959964 * v[r].se * Math.sqrt(Qp / (N * qShare))]))]));

const out = { made_at: new Date().toISOString(), draft: "v2", reproducesV1: true, units: U.length, wrong: ys.reduce((a, b) => a + b, 0), pilotOutOfFoldAuroc: Object.fromEntries(Object.keys(MODELS).map((m) => [m, auroc(OOF[m], ys)])), M3ggCoefficientsForReference: FIT.M3gg, deltas: D, practical, benefitPrecisionAt3200: benefitPrecision, correction, crossModel, alphaCrossModelFamilyFirstStep: A_X, v1Families, cost: { byDomainPerQuestion: costBy, mix: MIX, expectedUSD: expected, worstCasePerQuestion: worstPerQ, perAnswer }, latency, questionPool: { bbehEligibleAfterExclusions: 3104, omniEligibleAfterExclusions: 162, checkedWith: "gen/hard.mjs --report-only on a scratch copy, seed validation-b3-haiku-20261215" } };
fs.writeFileSync(path.join(HERE, "prep-v2.json"), JSON.stringify(out, null, 1));
console.log("wrote validation-b3/prep-v2.json (v1 reproduced)");
