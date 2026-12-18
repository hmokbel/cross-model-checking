// Planning numbers for the Haiku-only B3 validation (DRAFT pre-registration). Reads the finished pilot only; calls
// no model and spends nothing. Outputs validation-b3/prep.json:
//   - the frozen detection models M1-M3 (logistic coefficients fitted on all of the pilot's readable Haiku answers);
//   - the pilot's out-of-fold (cross-validated) detection results for M1-M3, as planning estimates;
//   - per-question variability for every endpoint, and the power of each pre-registered test at candidate sizes;
//   - cost and latency per question from every billed attempt in the pilot's call log.
//   node validation-b3/prep.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, ".."), RUN = path.join(ROOT, "runs/pilot");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const { grade, same, norm } = await import(path.join(ROOT, "lib/grade2.mjs"));
const qf = J(path.join(RUN, "questions/pilot.json"));
const QS = (Array.isArray(qf) ? qf : qf.questions);
const COMPLETE = new Set(J(path.join(RUN, "questions-complete.json")).complete);
const HAIKU = "claude-haiku-5.5@anthropic", GEMMA = "gemma-4-31b@deepinfra";
const res = {}; for (const s of [HAIKU, GEMMA]) for (const p of ["1", "2"]) ((res[s] ||= {})[p] = J(path.join(RUN, "results", s, `pilot-pass${p}.json`)).answers);
// As in the frozen pilot analysis.
const safe = (fn, d) => (...a) => { try { return fn(...a); } catch { return d; } };
const readable = safe((q, a) => a != null && String(a).trim() !== "" && norm(q, a) != null, false);
const eq = safe((q, a, b) => same(q, a, b) === true, false);
const right = safe((q, a) => grade(q, a) === true, false);
const costRec = (r) => (r ? Number.isFinite(Number(r.billed_usd)) ? Number(r.billed_usd) : Number.isFinite(Number(r.costUSD)) ? Number(r.costUSD) : 0 : 0);
const secsRec = (r) => (r && Number(r.secs) > 0 ? Number(r.secs) : 0);
const confOf = (r) => { const c = Number(r?.confidence); return r && r.confidence != null && Number.isFinite(c) ? Math.min(100, Math.max(0, c)) : null; };

// ---------- units: every readable Haiku answer ("first answer"), its other run ("second"), Gemma pass 1 ----------
const U = [];
for (const q of QS) {
  if (!COMPLETE.has(q.id)) continue;
  for (const [p, o] of [["1", "2"], ["2", "1"]]) {
    const r = res[HAIKU][p][q.id]; if (!r || !readable(q, r.answer)) continue;
    const r2 = res[HAIKU][o][q.id], ok2 = !!r2 && readable(q, r2.answer), g = res[GEMMA]["1"][q.id], okg = !!g && readable(q, g.answer);
    const c = confOf(r);
    U.push({ q, run: p === "1" ? "A" : "B", a: r.answer, y: right(q, r.answer) ? 0 : 1,
      x: { conf: c == null ? 0.5 : c / 100, confMiss: c == null ? 1 : 0, self: ok2 && !eq(q, r.answer, r2.answer) ? 1 : 0, selfMiss: ok2 ? 0 : 1, gemma: okg && !eq(q, r.answer, g.answer) ? 1 : 0, gemmaMiss: okg ? 0 : 1 },
      // B3 as frozen: switch to the second answer only if Gemma (pass p of the checker; here pass 1) gives it.
      b3: (() => { if (!ok2 || eq(q, r.answer, r2.answer)) return r.answer; return okg && eq(q, g.answer, r2.answer) ? r2.answer : r.answer; })(),
      // Claude alone: the same two answers, and Claude's own stated confidence breaks the tie (higher wins; ties keep the first).
      ct: (() => { if (!ok2 || eq(q, r.answer, r2.answer)) return r.answer; return (confOf(r2) ?? -1) > (c ?? -1) ? r2.answer : r.answer; })(),
      secsFirst: secsRec(r), secsSecond: secsRec(r2), secsGemma: secsRec(g), costSecond: costRec(r2), costGemma: costRec(g), needGemma: ok2 && !eq(q, r.answer, r2.answer) });
  }
}
must(U.length === 330 && U.filter((u) => u.y).length === 90, "Haiku units match the frozen analysis (330 readable, 90 wrong)");
const QIDS = [...new Set(U.map((u) => u.q.id))];
const byQ = new Map(); U.forEach((u, i) => { const a = byQ.get(u.q.id) || []; a.push(i); byQ.set(u.q.id, a); });

// ---------- logistic models ----------
const MODELS = { M1: ["conf"], M2: ["conf", "self", "selfMiss"], M3: ["conf", "self", "selfMiss", "gemma", "gemmaMiss"] };
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
const fit = (rows, feats, lambda = 1) => { const X = rows.map((u) => [1, ...feats.map((f) => u.x[f])]), y = rows.map((u) => u.y), d = X[0].length; let w = new Array(d).fill(0); for (let it = 0; it < 200; it++) { const g = new Array(d).fill(0), H = Array.from({ length: d }, () => new Array(d).fill(0)); for (let i = 0; i < X.length; i++) { const z = X[i].reduce((s, v, a) => s + v * w[a], 0), p = 1 / (1 + Math.exp(-z)), r = p - y[i], s = p * (1 - p); for (let a = 0; a < d; a++) { g[a] += r * X[i][a]; for (let b = 0; b < d; b++) H[a][b] += s * X[i][a] * X[i][b]; } } for (let a = 1; a < d; a++) { g[a] += lambda * w[a]; H[a][a] += lambda; } const st = solve(H, g); let mx = 0; for (let a = 0; a < d; a++) { w[a] -= st[a]; mx = Math.max(mx, Math.abs(st[a])); } if (mx < 1e-12) break; } return Object.fromEntries([["intercept", w[0]], ...feats.map((f, i) => [f, w[i + 1]])]); };
const predict = (coef, u) => { let z = coef.intercept; for (const [k, v] of Object.entries(coef)) if (k !== "intercept") z += v * u.x[k]; return 1 / (1 + Math.exp(-z)); };
const round6 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 1e6) / 1e6]));
// FROZEN coefficients: fitted once on all 330 readable pilot Haiku answers, rounded to 6 decimals.
const FROZEN = Object.fromEntries(Object.entries(MODELS).map(([m, f]) => [m, round6(fit(U, f))]));

// ---------- metrics ----------
const auroc = (ps, ys) => { const idx = ps.map((p, i) => i).sort((a, b) => ps[a] - ps[b]); const rk = new Array(ps.length); for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && ps[idx[j + 1]] === ps[idx[i]]) j++; for (let k = i; k <= j; k++) rk[idx[k]] = (i + j) / 2 + 1; i = j + 1; } let n1 = 0, s1 = 0; ys.forEach((y, i) => { if (y) { n1++; s1 += rk[i]; } }); const n0 = ys.length - n1; return n1 && n0 ? (s1 - (n1 * (n1 + 1)) / 2) / (n1 * n0) : NaN; };
const HC = new WeakMap(); const hashU = (u) => { let h = HC.get(u); if (h == null) { h = parseInt(crypto.createHash("sha256").update(`v-b3-tie:${u.q.id}|${u.run}`).digest("hex").slice(0, 8), 16); HC.set(u, h); } return h; };
// Average precision: answers ranked by risk, highest first; equal risks ordered by a fixed hash (as for review rates).
const ap = (ps, ys, units) => { const order = ps.map((p, i) => i).sort((a, b) => ps[b] - ps[a] || hashU(units[a]) - hashU(units[b])); const P = ys.reduce((a, b) => a + b, 0); let tp = 0, s = 0; order.forEach((i, k) => { if (ys[i]) { tp++; s += tp / (k + 1); } }); return P ? s / P : NaN; };
// Errors captured when a person reviews the riskiest k% of answers (ties broken by a fixed hash).
const capture = (ps, ys, rate, units) => { const n = ps.length, k = Math.round(rate * n), order = ps.map((p, i) => i).sort((a, b) => ps[b] - ps[a] || hashU(units[a]) - hashU(units[b])); let tp = 0; for (let i = 0; i < k; i++) tp += ys[order[i]]; const P = ys.reduce((a, b) => a + b, 0); return { reviewed: k, errorsCaught: tp, recall: P ? tp / P : NaN, precision: k ? tp / k : NaN }; };
const calib = (ps, ys) => { // logistic recalibration (intercept, slope), Brier, ECE with 10 equal-width bins
  const lg = (p) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, p)) / (1 - Math.min(1 - 1e-9, Math.max(1e-9, p))));
  const rows = ps.map((p, i) => ({ x: { lp: lg(p) }, y: ys[i] })), c = fit(rows, ["lp"], 0);
  const brier = ps.reduce((s, p, i) => s + (p - ys[i]) ** 2, 0) / ps.length;
  const bins = Array.from({ length: 10 }, () => ({ n: 0, p: 0, y: 0 })); ps.forEach((p, i) => { const b = Math.min(9, Math.floor(p * 10)); bins[b].n++; bins[b].p += p; bins[b].y += ys[i]; });
  const ece = bins.reduce((s, b) => s + (b.n ? (b.n / ps.length) * Math.abs(b.p / b.n - b.y / b.n) : 0), 0);
  return { calibrationIntercept: c.intercept, calibrationSlope: c.lp, brier, ece };
};

// ---------- pilot out-of-fold predictions (10 folds grouped by question) = honest planning estimates ----------
const r0 = (() => { let a = parseInt(crypto.createHash("sha256").update("v-b3-prep-cv").digest("hex").slice(0, 8), 16); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const fold = new Map(QIDS.map((q) => [q, r0()]).sort((a, b) => a[1] - b[1]).map(([q], i) => [q, i % 10]));
const ys = U.map((u) => u.y), OOF = {};
for (const [m, f] of Object.entries(MODELS)) { const pred = new Array(U.length); for (let k = 0; k < 10; k++) { const c = fit(U.filter((u) => fold.get(u.q.id) !== k), f); U.forEach((u, i) => { if (fold.get(u.q.id) === k) pred[i] = predict(c, u); }); } OOF[m] = pred; }
// Question-bootstrap (2,000) for planning SEs.
const r1 = (() => { let a = parseInt(crypto.createHash("sha256").update("v-b3-prep-boot").digest("hex").slice(0, 8), 16); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const DRAWS = Array.from({ length: 2000 }, () => Array.from({ length: QIDS.length }, () => QIDS[Math.floor(r1() * QIDS.length)]));
const boot = (fn) => DRAWS.map((d) => { const ix = []; for (const q of d) for (const i of byQ.get(q)) ix.push(i); return fn(ix); });
const sd = (xs) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1)); };
const pctl = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * s.length)))]; };
const RATES = [0.05, 0.1, 0.2, 0.3];
const detect = {};
for (const m of Object.keys(MODELS)) detect[m] = { auroc: auroc(OOF[m], ys), auprc: ap(OOF[m], ys, U), ...calib(OOF[m], ys), capture: Object.fromEntries(RATES.map((r) => [r, capture(OOF[m], ys, r, U)])) };
const pairs = { "M3 − M2": ["M3", "M2"], "M2 − M1": ["M2", "M1"], "M3 − M1": ["M3", "M1"] };
const deltas = {};
for (const [name, [a, b]] of Object.entries(pairs)) {
  const bs = boot((ix) => auroc(ix.map((i) => OOF[a][i]), ix.map((i) => ys[i])) - auroc(ix.map((i) => OOF[b][i]), ix.map((i) => ys[i])));
  const bp = boot((ix) => ap(ix.map((i) => OOF[a][i]), ix.map((i) => ys[i]), ix.map((i) => U[i])) - ap(ix.map((i) => OOF[b][i]), ix.map((i) => ys[i]), ix.map((i) => U[i])));
  const bc = Object.fromEntries(RATES.map((r) => [r, boot((ix) => capture(ix.map((i) => OOF[a][i]), ix.map((i) => ys[i]), r, ix.map((i) => U[i])).recall - capture(ix.map((i) => OOF[b][i]), ix.map((i) => ys[i]), r, ix.map((i) => U[i])).recall)]));
  // Proper scoring rules (positive = the larger model is better): mean log-loss and Brier score improvement per answer.
  const ll = (p, y) => -(y ? Math.log(Math.max(1e-12, p)) : Math.log(Math.max(1e-12, 1 - p)));
  const mo = (ix, fn) => ix.reduce((t, i) => t + fn(i), 0) / ix.length, all = U.map((u, i) => i);
  const dLL = (ix) => mo(ix, (i) => ll(OOF[b][i], ys[i]) - ll(OOF[a][i], ys[i])), dBr = (ix) => mo(ix, (i) => (OOF[b][i] - ys[i]) ** 2 - (OOF[a][i] - ys[i]) ** 2);
  const bl = boot(dLL), bb = boot(dBr);
  deltas[name] = { logLossImprovement: { est: dLL(all), se: sd(bl), ci: [pctl(bl, 0.025), pctl(bl, 0.975)] }, brierImprovement: { est: dBr(all), se: sd(bb), ci: [pctl(bb, 0.025), pctl(bb, 0.975)] }, auroc: { est: detect[a].auroc - detect[b].auroc, se: sd(bs), ci: [pctl(bs, 0.025), pctl(bs, 0.975)] }, auprc: { est: detect[a].auprc - detect[b].auprc, se: sd(bp), ci: [pctl(bp, 0.025), pctl(bp, 0.975)] }, captureRecall: Object.fromEntries(RATES.map((r) => [r, { est: detect[a].capture[r].recall - detect[b].capture[r].recall, se: sd(bc[r]), ci: [pctl(bc[r], 0.025), pctl(bc[r], 0.975)] }])) };
}
// In-sample (frozen-coefficient) AUROCs on the pilot, for the record (optimistic by construction).
const inSample = Object.fromEntries(Object.keys(MODELS).map((m) => [m, auroc(U.map((u) => predict(FROZEN[m], u)), ys)]));

// ---------- correction (B3) per-question variability ----------
const qrow = new Map(); U.forEach((u) => { const r = qrow.get(u.q.id) || { n: 0, fix: 0, brk: 0 }; const ok = right(u.q, u.b3); r.n++; r.fix += u.y === 1 && ok ? 1 : 0; r.brk += u.y === 0 && !ok ? 1 : 0; qrow.set(u.q.id, r); });
const rowsQ = [...qrow.values()], nU = rowsQ.reduce((a, r) => a + r.n, 0);
const net = (100 * rowsQ.reduce((a, r) => a + r.fix - r.brk, 0)) / nU, brk = (100 * rowsQ.reduce((a, r) => a + r.brk, 0)) / nU;
must(Math.abs(net - 2.4242424242) < 1e-6 && Math.abs(brk - 0.3030303) < 1e-6, "B3 Haiku pass-1 numbers reproduce the exploration (+2.42 net, 0.30 broken)");
const nbar = nU / rowsQ.length, share = rowsQ.length / COMPLETE.size;
const sePer100 = (field, rate) => { const e = rowsQ.map((r) => (field === "net" ? r.fix - r.brk : r.brk) - (rate / 100) * r.n); return (100 * sd(e)) / nbar; };
const se1 = { net: sePer100("net", net), brk: sePer100("brk", brk) };
// Detection SE per question: bootstrap SE at the pilot's number of questions, scaled by sqrt.
const Qp = QIDS.length;

// ---------- power at candidate sizes ----------
const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const zOf = (a) => { let lo = -10, hi = 10; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (1 - Phi(mid) > a) lo = mid; else hi = mid; } return (lo + hi) / 2; };
const A1 = 0.0125, A2 = 0.025; // Holm over two primary objectives at a family-wise one-sided 0.025: the first step uses 0.0125
const powerAt = (N, se1q, effect, alpha, qShare) => { const Neff = N * qShare; return Phi(Math.abs(effect) / (se1q / Math.sqrt(Neff)) - zOf(alpha)); };
const PLAN = {
  C1: { name: "B3 net errors prevented > 0", se1: se1.net, effects: { pilot: net, planned: 1.25 }, qShare: share },
  C2: { name: "B3 broken < 1 per 100 (distance to the limit)", se1: se1.brk, effects: { pilot: 1 - brk, planned: 1 - 0.5 }, qShare: share },
  D1: { name: "AUROC(M3) − AUROC(M2) > 0", se1: deltas["M3 − M2"].auroc.se * Math.sqrt(Qp), effects: { pilot: deltas["M3 − M2"].auroc.est, planned: deltas["M3 − M2"].auroc.est / 2 }, qShare: Qp / COMPLETE.size, perQuestionBase: true },
  D1ll: { name: "log-loss(M2) − log-loss(M3) > 0", se1: deltas["M3 − M2"].logLossImprovement.se * Math.sqrt(Qp), effects: { pilot: deltas["M3 − M2"].logLossImprovement.est, planned: deltas["M3 − M2"].logLossImprovement.est / 2 }, qShare: Qp / COMPLETE.size },
  D1brier: { name: "Brier(M2) − Brier(M3) > 0", se1: deltas["M3 − M2"].brierImprovement.se * Math.sqrt(Qp), effects: { pilot: deltas["M3 − M2"].brierImprovement.est, planned: deltas["M3 − M2"].brierImprovement.est / 2 }, qShare: Qp / COMPLETE.size },
  D2ll: { name: "log-loss(M1) − log-loss(M2) > 0", se1: deltas["M2 − M1"].logLossImprovement.se * Math.sqrt(Qp), effects: { pilot: deltas["M2 − M1"].logLossImprovement.est, planned: deltas["M2 − M1"].logLossImprovement.est / 2 }, qShare: Qp / COMPLETE.size },
  D3ll: { name: "log-loss(M1) − log-loss(M3) > 0", se1: deltas["M3 − M1"].logLossImprovement.se * Math.sqrt(Qp), effects: { pilot: deltas["M3 − M1"].logLossImprovement.est, planned: deltas["M3 − M1"].logLossImprovement.est / 2 }, qShare: Qp / COMPLETE.size },
  D2: { name: "AUROC(M2) − AUROC(M1) > 0", se1: deltas["M2 − M1"].auroc.se * Math.sqrt(Qp), effects: { pilot: deltas["M2 − M1"].auroc.est, planned: deltas["M2 − M1"].auroc.est / 2 }, qShare: Qp / COMPLETE.size, perQuestionBase: true },
  D3: { name: "AUROC(M3) − AUROC(M1) > 0", se1: deltas["M3 − M1"].auroc.se * Math.sqrt(Qp), effects: { pilot: deltas["M3 − M1"].auroc.est, planned: deltas["M3 − M1"].auroc.est / 2 }, qShare: Qp / COMPLETE.size, perQuestionBase: true },
};
// Detection SEs above are per "question that yields a Haiku answer"; correction SEs per question with a readable Haiku answer.
const SIZES = [800, 1000, 1200, 1400, 1600, 2000, 2400, 3000];
const power = {};
for (const [k, p] of Object.entries(PLAN)) power[k] = { ...p, power: Object.fromEntries(SIZES.map((N) => [N, { planned_a0125: powerAt(N, p.se1, p.effects.planned, A1, p.qShare), planned_a025: powerAt(N, p.se1, p.effects.planned, A2, p.qShare), pilot_a0125: powerAt(N, p.se1, p.effects.pilot, A1, p.qShare) }])) };
const needN = (p, target, alpha, eff) => { for (let N = 50; N <= 20000; N += 10) if (powerAt(N, p.se1, eff, alpha, p.qShare) >= target) return N; return null; };
const required = Object.fromEntries(Object.entries(PLAN).map(([k, p]) => [k, { n80_planned_a0125: needN(p, 0.8, A1, p.effects.planned), n90_planned_a0125: needN(p, 0.9, A1, p.effects.planned), n80_planned_a025: needN(p, 0.8, A2, p.effects.planned), n90_planned_a025: needN(p, 0.9, A2, p.effects.planned) }]));

// ---------- cost and latency ----------
const calls = fs.readFileSync(path.join(RUN, "calls.jsonl"), "utf8").trim().split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const billed = {}; for (const c of calls) { const k = `${c.source}|${c.pass}`; billed[k] = (billed[k] || 0) + (Number(c.billed_usd) || 0); }
const perQ = (k) => (billed[k] || 0) / COMPLETE.size;
const cost = { haikuRunA: perQ(`${HAIKU}|1`), haikuRunB: perQ(`${HAIKU}|2`), gemmaPass1: perQ(`${GEMMA}|1`), gemmaPass2: perQ(`${GEMMA}|2`) };
cost.perQuestionStudy = cost.haikuRunA + cost.haikuRunB + cost.gemmaPass1 + cost.gemmaPass2;
// Worst case per question (what the runner reserves before starting a question): every call at max_tokens, 3 billed tries.
const priceOut = { haiku: 0.5e-6, gemma: 0.4e-6 }, priceIn = { haiku: 0.1e-6, gemma: 0.2e-6 }, maxTok = 9000, inTok = 1500;
cost.worstCasePerQuestion = 2 * 3 * (maxTok * priceOut.haiku + inTok * priceIn.haiku) + 2 * 3 * (maxTok * priceOut.gemma + inTok * priceIn.gemma);
// Incremental cost and latency per first answer, as a product would incur them: second Haiku answer for every answer
// (M2 and B3), Gemma for every answer (M3) or only on disagreement (B3).
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const lat = { firstAnswerSecsMedian: pctl(U.map((u) => u.secsFirst).filter((x) => x > 0), 0.5), secondAnswerSecsMedian: pctl(U.map((u) => u.secsSecond).filter((x) => x > 0), 0.5), secondAnswerSecsP90: pctl(U.map((u) => u.secsSecond).filter((x) => x > 0), 0.9), gemmaSecsMedian: pctl(U.map((u) => u.secsGemma).filter((x) => x > 0), 0.5), gemmaSecsP90: pctl(U.map((u) => u.secsGemma).filter((x) => x > 0), 0.9) };
const incr = { M2_or_B3_secondAnswerCostPerAnswer: mean(U.map((u) => u.costSecond)), M3_gemmaCostPerAnswer: mean(U.map((u) => u.costGemma)), B3_gemmaCostPerAnswer: mean(U.map((u) => (u.needGemma ? u.costGemma : 0))), B3_gemmaShareOfAnswers: mean(U.map((u) => (u.needGemma ? 1 : 0))) };

// ---------- missingness in the pilot (Haiku) ----------
const slots = [...COMPLETE].length * 2; let unread = 0, empty = 0; for (const q of QS) { if (!COMPLETE.has(q.id)) continue; for (const p of ["1", "2"]) { const r = res[HAIKU][p][q.id]; if (!r || !readable(q, r.answer)) { unread++; if (r?.from === "unavailable") empty++; } } }
const gemmaMissing = U.filter((u) => u.x.gemmaMiss).length, selfMissing = U.filter((u) => u.x.selfMiss).length, confMissing = U.filter((u) => u.x.confMiss).length;

// ---------- the proposed design: size, test families, and the power of every pre-registered test ----------
// B3 checked only below stated confidence 90 (a missing confidence counts as below every threshold).
const gRows = new Map(); U.forEach((u) => { const c = u.x.confMiss ? -1 : u.x.conf * 100, fin = c < 90 ? u.b3 : u.a, ok = right(u.q, fin), r = gRows.get(u.q.id) || { n: 0, fix: 0, brk: 0 }; r.n++; r.fix += u.y === 1 && ok ? 1 : 0; r.brk += u.y === 0 && !ok ? 1 : 0; gRows.set(u.q.id, r); });
const gR = [...gRows.values()], netG = (100 * gR.reduce((a, r) => a + r.fix - r.brk, 0)) / gR.reduce((a, r) => a + r.n, 0);
const seG = (100 * sd(gR.map((r) => r.fix - r.brk - (netG / 100) * r.n))) / (gR.reduce((a, r) => a + r.n, 0) / gR.length);
// Claude alone (the same two answers; Claude's stated confidence breaks ties) and Gemma's increment over it, per question.
const rowsOf = (pick) => { const m = new Map(); U.forEach((u) => { const ok = right(u.q, pick(u)), r = m.get(u.q.id) || { n: 0, fix: 0, brk: 0 }; r.n++; r.fix += u.y === 1 && ok ? 1 : 0; r.brk += u.y === 0 && !ok ? 1 : 0; m.set(u.q.id, r); }); return m; };
const netOf = (m) => { const R = [...m.values()]; return (100 * R.reduce((a, r) => a + r.fix - r.brk, 0)) / R.reduce((a, r) => a + r.n, 0); };
const seNet = (m) => { const R = [...m.values()], n = R.reduce((a, r) => a + r.n, 0), rate = R.reduce((a, r) => a + r.fix - r.brk, 0) / n; return (100 * sd(R.map((r) => r.fix - r.brk - rate * r.n))) / (n / R.length); };
const bootNet = (m) => DRAWS.map((d) => { let n = 0, t = 0; for (const q of d) { const r = m.get(q); if (r) { n += r.n; t += r.fix - r.brk; } } return n ? (100 * t) / n : 0; });
const rB3 = rowsOf((u) => u.b3), rCT = rowsOf((u) => u.ct);
const rD = new Map([...rB3].map(([id, r]) => { const c = rCT.get(id); return [id, { n: r.n, fix: r.fix - r.brk - (c.fix - c.brk), brk: 0 }]; }));
must(Math.abs(netOf(rB3) - net) < 1e-9, "B3 rows agree");
const claudeAlone = { netPer100: netOf(rCT), ci: (() => { const b = bootNet(rCT); return [pctl(b, 0.025), pctl(b, 0.975)]; })(), brokenPer100: (100 * [...rCT.values()].reduce((a, r) => a + r.brk, 0)) / U.length, se1: seNet(rCT) };
const gemmaIncrement = { netPer100: netOf(rD), ci: (() => { const b = bootNet(rD); return [pctl(b, 0.025), pctl(b, 0.975)]; })(), se1: seNet(rD) };

// Families and the power of every test. Planned effects: half the pilot's estimate for every comparison (B3 net
// rounded to +1.25 per 100); for the safety limit, a true broken rate of 0.5 per 100 (pilot 0.30).
const N_OPTIONS = [1600, 3200];
const FAMILY_ALPHA = { primary: 0.025 / 2, secondary: 0.025 / 6 }; // Holm's first step (the Bonferroni bound) in each family
const qS = PLAN.D1.qShare;
const TESTS = {
  H_C1: { name: "B3 net errors prevented per 100 > 0", objective: "Correction", part: "B3: Claude twice + Gemma", family: "primary", se1: se1.net, pilot: net, planned: 1.25, qShare: share },
  H_C2: { name: "B3 broken per 100 < 1", objective: "Correction", part: "B3 safety", family: "primary", se1: se1.brk, pilot: 1 - brk, planned: 1 - 0.5, qShare: share, note: "effect = distance below the limit" },
  H_D: { name: "AUROC(M3) − AUROC(M2) > 0", objective: "Detection", part: "Gemma's increment", family: "primary", se1: PLAN.D1.se1, pilot: PLAN.D1.effects.pilot, planned: PLAN.D1.effects.pilot / 2, qShare: qS, threshold: 0.02 },
  S1: { name: "AUROC(M2) − AUROC(M1) > 0", objective: "Detection", part: "Claude's self-disagreement", family: "secondary", se1: PLAN.D2.se1, pilot: PLAN.D2.effects.pilot, planned: PLAN.D2.effects.pilot / 2, qShare: qS },
  S2: { name: "log-loss(M1) − log-loss(M2) > 0", objective: "Detection", part: "Claude's self-disagreement", family: "secondary", se1: PLAN.D2ll.se1, pilot: PLAN.D2ll.effects.pilot, planned: PLAN.D2ll.effects.pilot / 2, qShare: qS },
  S3: { name: "log-loss(M2) − log-loss(M3) > 0", objective: "Detection", part: "Gemma's increment", family: "secondary", se1: PLAN.D1ll.se1, pilot: PLAN.D1ll.effects.pilot, planned: PLAN.D1ll.effects.pilot / 2, qShare: qS },
  S4: { name: "Claude alone (confidence breaks ties): net per 100 > 0", objective: "Correction", part: "Claude alone", family: "secondary", se1: claudeAlone.se1, pilot: claudeAlone.netPer100, planned: claudeAlone.netPer100 / 2, qShare: share },
  S5: { name: "B3 − Claude alone: net per 100 > 0", objective: "Correction", part: "Gemma's increment", family: "secondary", se1: gemmaIncrement.se1, pilot: gemmaIncrement.netPer100, planned: gemmaIncrement.netPer100 / 2, qShare: share, threshold: 0.5 },
  S6: { name: "B3 checked only below stated confidence 90: net per 100 > 0", objective: "Correction", part: "B3, cheaper", family: "secondary", se1: seG, pilot: netG, planned: 1.25, qShare: share },
};
const seAt = (t, N) => t.se1 / Math.sqrt(N * t.qShare);
const status = Object.fromEntries(Object.entries(TESTS).map(([k, t]) => {
  const a = FAMILY_ALPHA[t.family];
  const byN = Object.fromEntries(N_OPTIONS.map((N) => {
    const pp = powerAt(N, t.se1, t.planned, a, t.qShare), pf = powerAt(N, t.se1, t.pilot, a, t.qShare);
    // For an increment with a practical threshold: chance that the 95% upper bound falls below it if the true increment is 0.
    const noValue = t.threshold ? Phi(t.threshold / seAt(t, N) - 1.959964) : null;
    return [N, { powerPlanned: pp, powerAtPilotEffect: pf, label: pp >= 0.8 ? "adequately powered" : pf >= 0.8 ? "powered only if the pilot's effect holds" : "underpowered", chanceToShowNoMeaningfulValueIfTrueIncrementIsZero: noValue, halfWidth95: 1.959964 * seAt(t, N) }];
  }));
  return [k, { name: t.name, objective: t.objective, part: t.part, family: t.family, alphaUsedForPower: a, pilotEffect: t.pilot, plannedEffect: t.planned, practicalThreshold: t.threshold ?? null, n80: needN({ se1: t.se1, qShare: t.qShare }, 0.8, a, t.planned), n90: needN({ se1: t.se1, qShare: t.qShare }, 0.9, a, t.planned), byN }];
}));
const objectivePower = Object.fromEntries(N_OPTIONS.map((N) => [N, { correction: Math.max(0, status.H_C1.byN[N].powerPlanned + status.H_C2.byN[N].powerPlanned - 1), detectionAUROC: status.H_D.byN[N].powerPlanned }]));
const c1Sensitivity = Object.fromEntries(N_OPTIONS.map((N) => [N, Object.fromEntries([1.0, 0.75, 0.5].map((e) => [e, powerAt(N, PLAN.C1.se1, e, FAMILY_ALPHA.primary, PLAN.C1.qShare)]))]));
const thirdRun = { perQuestion: (cost.haikuRunA + cost.haikuRunB) / 2, note: "optional run C (a third independent Haiku answer): lets Gemma be compared with simply asking Claude again; no pilot data, so exploratory" };
const design = {
  options: Object.fromEntries(N_OPTIONS.map((N) => [N, { questions: N, mix: { "BIG-Bench Extra Hard": N - 162, "Omni-MATH difficulty 6+": 162 }, freshLeftAfter: { "BIG-Bench Extra Hard": 3104 - (N - 162), "Omni-MATH difficulty 6+": 0 }, expectedUnits: Math.round(N * share * nbar), expectedWrong: Math.round(N * share * nbar * (90 / 330)), expectedCost: N * cost.perQuestionStudy, expectedCostWithRunC: N * (cost.perQuestionStudy + thirdRun.perQuestion) }])),
  freshEligible: { "BIG-Bench Extra Hard": 3104, "Omni-MATH difficulty 6+": 162 }, status, objectivePower, c1Sensitivity, thirdRun, claudeAlone, gemmaIncrement,
};

const out = { made_at: new Date().toISOString(), draft: true, units: U.length, wrong: ys.reduce((a, b) => a + b, 0), questionsWithHaikuAnswer: Qp, frozenCoefficients: FROZEN, lambda: 1, pilotInSampleAuroc: inSample, pilotOutOfFold: detect, pilotDeltas: deltas, correction: { netPer100: net, brokenPer100: brk, answersPerQuestion: nbar, questionsWithAnswerShare: share, sePer100OneQuestion: se1, gatedBelow90NetPer100: netG }, plan: power, required, cost, latency: lat, incremental: incr, missing: { haikuSlots: slots, unreadable: unread, emptyAfterRetries: empty, gemmaMissingAmongUnits: gemmaMissing, secondAnswerMissingAmongUnits: selfMissing, confidenceMissing: confMissing }, design };
fs.writeFileSync(path.join(HERE, "prep.json"), JSON.stringify(out, null, 1));
console.log("wrote validation-b3/prep.json");
