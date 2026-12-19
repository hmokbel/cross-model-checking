// EXPLORATORY, not pre-registered: what drives B3, the self-check (Claude answers twice; when its two answers differ,
// Gemma breaks the tie)? Uses existing data only: the finished pilot's answer files and call log, and round 4's
// stored answers. It calls no model, spends nothing and changes no frozen file. B3 was singled out after the pilot's
// results were seen and many variants are compared here, so no interval below is adjusted for multiplicity and
// nothing here is validated.
//   node adaptive/explore-b3.mjs   -> adaptive/explore-b3.json and adaptive/explore-b3.md
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname), RB = path.resolve(HERE, ".."), REPL = path.resolve(RB, "../replication"), RUN = path.join(REPL, "runs/pilot");
const OUT = path.join(HERE, "explore-b3");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const FROZEN = J(path.join(HERE, "pilot-results.json"));
must(FROZEN.partial === false && FROZEN.analysis_sha256.startsWith("309c69e298b0"), "frozen pilot results");

// =====================================================================================================
// Pilot data and helpers: copied verbatim from the frozen adaptive/pilot-analysis.mjs (sha256 309c69e2...).
// =====================================================================================================
const { grade, same, norm } = await import(path.join(REPL, "lib/grade2.mjs"));
const qf = J(path.join(RUN, "questions/pilot.json"));
const QS = (Array.isArray(qf) ? qf : qf.questions).map((q) => ({ ...q, cat: q.domain }));
const COMPLETE = new Set(J(path.join(RUN, "questions-complete.json")).complete);
const PAID = { haiku: "claude-haiku-5.5@anthropic", sonnet: "claude-sonnet-5.5@anthropic" };
const RUNLABEL = { HA: ["haiku", "1"], HB: ["haiku", "2"], SA: ["sonnet", "1"], SB: ["sonnet", "2"] };
const CHECKERS = ["deepseek-v4-pro@deepinfra", "gemma-4-31b@deepinfra", "gpt-oss-120b@groq", "gpt-oss-20b@groq", "mistral-small-2603@mistral", "qwen3-32b@deepinfra"];
const PROGRAM = "gpt-oss-120b-program@groq";
const C1 = "gemma-4-31b@deepinfra", C2 = "gpt-oss-120b@groq";
const res = {};
for (const s of [...Object.values(PAID), ...CHECKERS, PROGRAM]) for (const p of ["1", "2"]) ((res[s] ||= {})[p] = J(path.join(RUN, "results", s, `pilot-pass${p}.json`)).answers || {});
const safe = (fn, d) => (...a) => { try { return fn(...a); } catch { return d; } };
const readable = safe((q, a) => a != null && String(a).trim() !== "" && norm(q, a) != null, false);
const eq = safe((q, a, b) => same(q, a, b) === true, false);
const right = safe((q, a) => grade(q, a) === true, false);
const costRec = (r) => (r ? Number.isFinite(Number(r.billed_usd)) ? Number(r.billed_usd) : Number.isFinite(Number(r.costUSD)) ? Number(r.costUSD) : 0 : 0);
const secsRec = (r) => (r && Number(r.secs) > 0 ? Number(r.secs) : 0);
const confOf = (r) => (r && Number.isFinite(Number(r.confidence)) ? Number(r.confidence) : null);
// Items, as frozen; SLOTS adds the unreadable paid answers (all 800) for the end-to-end view.
const ITEMS = [], SLOTS = [];
for (const q of QS) {
  if (!COMPLETE.has(q.id)) continue;
  for (const [l, [m, p]] of Object.entries(RUNLABEL)) {
    const r = res[PAID[m]][p][q.id], ok = !!r && readable(q, r.answer);
    SLOTS.push({ q, l, m, run: p === "1" ? "A" : "B", r, ok });
    if (!ok) continue;
    const conf = Number.isFinite(Number(r.confidence)) ? Number(r.confidence) : null;
    ITEMS.push({ q, l, m, run: p === "1" ? "A" : "B", a: r.answer, conf, wrong: !right(q, r.answer), paidCost: costRec(r), paidSecs: secsRec(r) });
  }
}
must(ITEMS.length === FROZEN.items && ITEMS.filter((i) => i.wrong).length === FROZEN.mistakes && SLOTS.length === 800, "item counts match the frozen analysis");
const chk = (it, s, p) => { const r = res[s]?.[p]?.[it.q.id]; const x = r?.answer; const c = costRec(r), t = secsRec(r); if (!readable(it.q, x)) return { ok: false, cost: c, secs: t }; return { ok: true, agrees: eq(it.q, it.a, x), ans: x, cost: c, secs: t }; };
const ZERO = () => ({ n: 0, wrong0: 0, wrongF: 0, fix: 0, brk: 0, cost: 0, secs: 0, review: 0, flagW: 0, flagR: 0 });
function evaluate(fn, items, pass) {
  const m = new Map(), dec = new Map();
  for (const it of items) {
    const x = fn(it, pass), r = right(it.q, x.final);
    const row = m.get(it.q.id) || ZERO();
    row.n++; row.wrong0 += it.wrong; row.wrongF += !r; row.fix += it.wrong && r; row.brk += !it.wrong && !r; row.cost += x.cost || 0; row.secs += x.secs || 0; row.review += x.review ? 1 : 0; row.flagW += it.wrong && x.flag ? 1 : 0; row.flagR += !it.wrong && x.flag ? 1 : 0;
    m.set(it.q.id, row);
    dec.set(`${it.q.id}|${it.l}`, x.final === it.a ? (x.review ? "review" : "keep") : `replace:${x.final}`);
  }
  return { m, dec };
}
const sum = (m) => { const t = ZERO(); for (const r of m.values()) for (const k in t) t[k] += r[k]; return t; };
const metrics = (t) => ({
  n: t.n, accuracyBefore: t.n ? 1 - t.wrong0 / t.n : null, accuracyAfter: t.n ? 1 - t.wrongF / t.n : null,
  errorReductionPts: t.n ? (100 * (t.wrong0 - t.wrongF)) / t.n : null, errorReductionRel: t.wrong0 ? (t.wrong0 - t.wrongF) / t.wrong0 : null,
  fixesPer100: t.n ? (100 * t.fix) / t.n : null, breaksPer100: t.n ? (100 * t.brk) / t.n : null, netPer100: t.n ? (100 * (t.fix - t.brk)) / t.n : null,
  costPerAnswer: t.n ? t.cost / t.n : null, costPerNetError: t.fix - t.brk > 0 ? t.cost / (t.fix - t.brk) : null, reviewPer100: t.n ? (100 * t.review) / t.n : null, secsPerAnswer: t.n ? t.secs / t.n : null,
  recall: t.wrong0 ? t.flagW / t.wrong0 : null, falseAlarm: t.n - t.wrong0 ? t.flagR / (t.n - t.wrong0) : null,
});
const rng = (seed) => { let a = parseInt(crypto.createHash("sha256").update(seed).digest("hex").slice(0, 8), 16); return () => { let t = (a += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const B = 2000;
const IDS = [...new Set(ITEMS.map((i) => i.q.id))];
const DRAWS = (() => { const r = rng("pilot-correction-boot"), d = []; for (let b = 0; b < B; b++) { const x = new Array(IDS.length); for (let i = 0; i < IDS.length; i++) x[i] = IDS[Math.floor(r() * IDS.length)]; d.push(x); } return d; })();
const pct = (xs, p) => xs[Math.min(xs.length - 1, Math.max(0, Math.floor(p * xs.length)))];
const resample = (maps, stat) => DRAWS.map((draw) => { const ts = maps.map(() => ZERO()); for (const id of draw) maps.forEach((m, j) => { const r = m.get(id); if (r) for (const k in ts[j]) ts[j][k] += r[k]; }); return stat(ts); });
const ci = (xs) => { const s = [...xs].sort((a, b) => a - b); return [pct(s, 0.025), pct(s, 0.975)]; };
const netS = (t) => (t.n ? (100 * (t.fix - t.brk)) / t.n : 0), brkS = (t) => (t.n ? (100 * t.brk) / t.n : 0);
function withCI(m) { const t = sum(m); const x = metrics(t); const net = resample([m], ([a]) => netS(a)), brk = resample([m], ([a]) => brkS(a)), cpe = resample([m], ([a]) => (a.fix - a.brk > 0 ? a.cost / (a.fix - a.brk) : Infinity)), err = resample([m], ([a]) => (a.n ? (100 * (a.wrong0 - a.wrongF)) / a.n : 0)); return { ...x, netPer100CI: ci(net), breaksPer100CI: ci(brk), costPerNetErrorCI: ci(cpe), errorReductionPtsCI: ci(err) }; }
const diffCI = (ma, mb, stat) => ci(resample([ma, mb], ([a, b]) => stat(a) - stat(b)));
const hashF = (s) => parseInt(crypto.createHash("sha256").update(`pilot-gate:${s}`).digest("hex").slice(0, 8), 16) / 4294967296;
function gated(fn, budget, items, pass) {
  const order = [...items].sort((a, b) => (a.conf ?? 101) - (b.conf ?? 101) || hashF(`${a.q.id}|${a.l}`) - hashF(`${b.q.id}|${b.l}`));
  const on = new Set(); let spent = 0;
  for (const it of order) { const c = fn(it, pass).cost || 0; if (spent + c > budget * items.length + 1e-15) break; spent += c; on.add(it); }
  return (it, p) => (on.has(it) ? fn(it, p) : { final: it.a, cost: 0, secs: 0, review: false, flag: false });
}
// B3 exactly as frozen.
const PAIDK = PAID;
const B3 = (it, p) => {
  const other = res[PAIDK[it.m]][it.run === "A" ? "2" : "1"][it.q.id];
  const tc = costRec(other), ts = secsRec(other);
  if (!other || !readable(it.q, other.answer) || eq(it.q, it.a, other.answer)) return { final: it.a, cost: tc, secs: ts, review: false, flag: false };
  const g = chk(it, C1, p), cost = tc + g.cost, secs = ts + g.secs;
  if (g.ok && eq(it.q, g.ans, other.answer)) return { final: other.answer, cost, secs, review: false, flag: true };
  return { final: it.a, cost, secs, review: !(g.ok && g.agrees), flag: true };
};

// =====================================================================================================
// 0. Reproduce the frozen B3 numbers exactly before anything new.
// =====================================================================================================
const FB3 = "B3 Self-check, gemma breaks ties";
const close = (a, b) => Math.abs(a - b) < 1e-12;
const rep = {};
for (const p of ["1", "2"]) {
  const w = withCI(evaluate(B3, ITEMS, p).m), f = p === "1" ? FROZEN.strategies[FB3] : FROZEN.T5[FB3].pass2;
  must(close(w.netPer100, f.netPer100) && close(w.netPer100CI[0], f.netPer100CI[0]) && close(w.netPer100CI[1], f.netPer100CI[1]) && close(w.breaksPer100, f.breaksPer100) && close(w.costPerAnswer, f.costPerAnswer), `B3 pass ${p} reproduces`);
  rep[`pass${p}`] = { net: w.netPer100, ci: w.netPer100CI, matches: true };
}
{
  const budget = FROZEN.budgetMatched["C-E"].budgetPerAnswer, w = withCI(evaluate(gated(B3, budget, ITEMS, "1"), ITEMS, "1").m), f = FROZEN.budgetMatched["C-E"].strategies[FB3];
  must(close(w.netPer100, f.netPer100) && close(w.netPer100CI[0], f.netPer100CI[0]) && close(w.netPer100CI[1], f.netPer100CI[1]) && close(w.costPerAnswer, f.costPerAnswer), "B3 at C-E's budget reproduces");
  rep.atEngineBudget = { net: w.netPer100, ci: w.netPer100CI, cost: w.costPerAnswer, matches: true };
}
const out = { made_at: new Date().toISOString(), exploratory: true, frozenAnalysisSha256: FROZEN.analysis_sha256, reproduction: rep };

// =====================================================================================================
// A. Where does B3's gain come from: Claude answering twice, or Gemma's choice?
// Every rule below keeps Claude's first answer when its two answers agree (or the second can't be read). They
// differ only in who decides when the two answers differ.
// =====================================================================================================
const otherRec = (it) => res[PAID[it.m]][it.run === "A" ? "2" : "1"][it.q.id];
const twice = (pick) => (it, p) => {
  const other = otherRec(it), tc = costRec(other), ts = secsRec(other);
  if (!other || !readable(it.q, other.answer) || eq(it.q, it.a, other.answer)) return { final: it.a, cost: tc, secs: ts, review: false, flag: false };
  const d = pick(it, other, p);
  return { final: d.second ? other.answer : it.a, cost: tc + (d.cost || 0), secs: ts + (d.secs || 0), review: !!d.review, flag: true };
};
const byChecker = (s) => (it, other, p) => { const c = chk(it, s, p); const sec = c.ok && eq(it.q, c.ans, other.answer); return { second: sec, cost: c.cost, secs: c.secs, review: !sec && !(c.ok && c.agrees) }; };
const OTHERMODEL = { HA: ["sonnet", "1"], HB: ["sonnet", "2"], SA: ["haiku", "1"], SB: ["haiku", "2"] };
const RULES = {
  "Keep the first answer (no check)": (it) => ({ final: it.a, cost: 0, secs: 0, review: false, flag: false }),
  "Flag disagreements only (never replace)": twice(() => ({ second: false, review: true })),
  "Always take the second answer": twice(() => ({ second: true })),
  "Higher stated confidence wins (no extra model)": twice((it, other) => ({ second: (confOf(other) ?? -1) > (it.conf ?? -1) })),
  "Gemma breaks the tie (B3)": twice(byChecker(C1)),
  "gpt-oss-120b breaks the tie": twice(byChecker(C2)),
  "Program checker breaks the tie": twice(byChecker(PROGRAM)),
  "Majority of the 6 open checkers breaks the tie": twice((it, other, p) => {
    let v1 = 0, v2 = 0, cost = 0, secs = 0;
    for (const s of CHECKERS) { const c = chk(it, s, p); cost += c.cost; secs = Math.max(secs, c.secs); if (!c.ok) continue; if (c.agrees) v1++; else if (eq(it.q, c.ans, other.answer)) v2++; }
    return { second: v2 > v1, cost, secs, review: v2 === v1 };
  }),
  "The other Claude model breaks the tie": twice((it, other) => { const [mm, pp] = OTHERMODEL[it.l]; const r = res[PAID[mm]][pp][it.q.id]; const ok = !!r && readable(it.q, r.answer); return { second: ok && eq(it.q, r.answer, other.answer), cost: costRec(r), secs: secsRec(r), review: !(ok && (eq(it.q, r.answer, it.a) || eq(it.q, r.answer, other.answer))) }; }),
  "Oracle: always pick the right one (upper bound)": twice((it, other) => ({ second: it.wrong && right(it.q, other.answer) })),
};
// The tiebreak family must reproduce frozen B3 exactly.
for (const p of ["1", "2"]) { const a = sum(evaluate(B3, ITEMS, p).m), b = sum(evaluate(RULES["Gemma breaks the tie (B3)"], ITEMS, p).m); for (const k in a) must(close(a[k], b[k]), `tiebreak form equals B3 (${k}, pass ${p})`); }
const EV = {}; for (const p of ["1", "2"]) { EV[p] = {}; for (const [k, fn] of Object.entries(RULES)) EV[p][k] = evaluate(fn, ITEMS, p); }
const B3K = "Gemma breaks the tie (B3)";
out.decomposition = { rules: {}, coinFlip: {}, disagreements: {} };
for (const [k] of Object.entries(RULES)) {
  const w = withCI(EV["1"][k].m);
  out.decomposition.rules[k] = { pass1: w, pass2Net: netS(sum(EV["2"][k].m)), pass2NetCI: withCI(EV["2"][k].m).netPer100CI, b3MinusThis: k === B3K ? null : { est: netS(sum(EV["1"][B3K].m)) - netS(sum(EV["1"][k].m)), ci: diffCI(EV["1"][B3K].m, EV["1"][k].m, netS) } };
}
{ // A coin flip on each disagreement: exactly half of "always take the second answer", in expectation.
  const a = EV["1"]["Always take the second answer"].m, x = withCI(a), half = (v) => (v == null ? v : v / 2);
  const b3MinusCoin = ci(resample([EV["1"][B3K].m, a], ([g, s]) => netS(g) - netS(s) / 2));
  out.decomposition.coinFlip = { netPer100: half(x.netPer100), netPer100CI: x.netPer100CI.map(half), fixesPer100: half(x.fixesPer100), breaksPer100: half(x.breaksPer100), costPerAnswer: x.costPerAnswer, b3MinusThis: { est: netS(sum(EV["1"][B3K].m)) - x.netPer100 / 2, ci: b3MinusCoin } };
}
{ // The disagreements themselves.
  const D = ITEMS.map((it) => ({ it, o: otherRec(it) })).filter(({ it, o }) => o && readable(it.q, o.answer) && !eq(it.q, it.a, o.answer));
  const cls = (it, o) => { const r2 = right(it.q, o.answer); return !it.wrong && !r2 ? "first right, second wrong" : it.wrong && r2 ? "first wrong, second right" : !it.wrong && r2 ? "both right (formats differ)" : "both wrong"; };
  const counts = {}; for (const { it, o } of D) counts[cls(it, o)] = (counts[cls(it, o)] || 0) + 1;
  const wrongAll = ITEMS.filter((i) => i.wrong);
  const sameWrong = wrongAll.filter((it) => { const o = otherRec(it); return o && readable(it.q, o.answer) && eq(it.q, it.a, o.answer); }).length;
  const otherMissing = wrongAll.filter((it) => { const o = otherRec(it); return !(o && readable(it.q, o.answer)); }).length;
  // How each judge decides the disagreements where exactly one of Claude's two answers is right.
  const oneRight = D.filter(({ it, o }) => it.wrong !== !right(it.q, o.answer));
  const judge = {};
  for (const [name, fn] of [["Gemma", (it, o) => { const c = chk(it, C1, "1"); return !c.ok ? "no answer" : eq(it.q, c.ans, o.answer) ? "second" : c.agrees ? "first" : "neither"; }],
    ["gpt-oss-120b", (it, o) => { const c = chk(it, C2, "1"); return !c.ok ? "no answer" : eq(it.q, c.ans, o.answer) ? "second" : c.agrees ? "first" : "neither"; }],
    ["Stated confidence", (it, o) => { const a = it.conf ?? -1, b = confOf(o) ?? -1; return b > a ? "second" : a > b ? "first" : "tie"; }]]) {
    const t = { "picked the right answer": 0, "picked the wrong answer": 0, "no decision (neither, tie or no answer)": 0 };
    for (const { it, o } of oneRight) { const v = fn(it, o); const rightIsSecond = it.wrong; if (v === "second" || v === "first") t[(v === "second") === rightIsSecond ? "picked the right answer" : "picked the wrong answer"]++; else t["no decision (neither, tie or no answer)"]++; }
    judge[name] = t;
  }
  out.decomposition.disagreements = { items: ITEMS.length, disagreements: D.length, classes: counts, oneRightOneWrong: oneRight.length, judges: judge, wrongAnswers: wrongAll.length, wrongInsideDisagreement: wrongAll.length - sameWrong - otherMissing, wrongSameWrongTwice: sameWrong, wrongOtherUnreadable: otherMissing };
}

// =====================================================================================================
// B. Check only the riskier answers: a stated-confidence threshold, swept. Second Claude answer only when the first
// answer's stated confidence is below t; Gemma only when the two differ.
// =====================================================================================================
const THR = [50, 60, 70, 75, 80, 85, 90, 95, 100, 101];
const gate = (fn, t) => (it, p) => ((it.conf ?? 101) < t ? fn(it, p) : { final: it.a, cost: 0, secs: 0, review: false, flag: false });
const CONFK = "Higher stated confidence wins (no extra model)";
const fullB3 = EV["1"][B3K].m;
out.thresholds = THR.map((t) => {
  const e1 = evaluate(gate(RULES[B3K], t), ITEMS, "1"), e2 = evaluate(gate(RULES[B3K], t), ITEMS, "2"), ec = evaluate(gate(RULES[CONFK], t), ITEMS, "1");
  const w = withCI(e1.m), checked = ITEMS.filter((it) => (it.conf ?? 101) < t);
  const addSecs = checked.map((it) => RULES[B3K](it, "1").secs).sort((a, b) => a - b);
  return { threshold: t, checkedShare: checked.length / ITEMS.length, mistakesInChecked: checked.filter((i) => i.wrong).length, ...w, pass2Net: netS(sum(e2.m)), pass2NetCI: withCI(e2.m).netPer100CI, confidenceTiebreakNet: netS(sum(ec.m)), confidenceTiebreakNetCI: withCI(ec.m).netPer100CI, minusFullB3CI: t === 101 ? null : diffCI(e1.m, fullB3, netS), addedSecsPerCheckedAnswer: addSecs.length ? addSecs.reduce((a, b) => a + b, 0) / addSecs.length : 0, addedSecsP90Checked: addSecs.length ? pct(addSecs, 0.9) : 0 };
});
out.firstAnswerSecs = (() => { const s = ITEMS.map((i) => i.paidSecs).filter((x) => x > 0).sort((a, b) => a - b); return { median: pct(s, 0.5), p90: pct(s, 0.9) }; })();

// =====================================================================================================
// C. Does it hold separately for Haiku, Sonnet, BBEH and Omni-MATH?
// =====================================================================================================
const GROUPS = {
  "Claude Haiku 5.5": (i) => i.m === "haiku", "Claude Sonnet 5.5": (i) => i.m === "sonnet",
  "BIG-Bench Extra Hard": (i) => i.q.domain === "bbeh", "Omni-MATH": (i) => i.q.domain === "omni",
  "Haiku · BBEH": (i) => i.m === "haiku" && i.q.domain === "bbeh", "Haiku · Omni-MATH": (i) => i.m === "haiku" && i.q.domain === "omni",
  "Sonnet · BBEH": (i) => i.m === "sonnet" && i.q.domain === "bbeh", "Sonnet · Omni-MATH": (i) => i.m === "sonnet" && i.q.domain === "omni",
};
out.subgroups = Object.fromEntries(Object.entries(GROUPS).map(([g, f]) => {
  const its = ITEMS.filter(f), e1 = evaluate(RULES[B3K], its, "1"), e2 = evaluate(RULES[B3K], its, "2"), ec = evaluate(RULES[CONFK], its, "1"), eg = evaluate(gate(RULES[B3K], 90), its, "1");
  const w = withCI(e1.m);
  return [g, { items: its.length, mistakes: its.filter((i) => i.wrong).length, accuracyBefore: w.accuracyBefore, b3: w, b3Pass2Net: netS(sum(e2.m)), b3Pass2NetCI: withCI(e2.m).netPer100CI, confidenceTiebreak: withCI(ec.m), b3Below90: withCI(eg.m) }];
}));

// =====================================================================================================
// D. The 97 unreadable Claude answers, end to end over all 800 answer slots.
// =====================================================================================================
{
  const b3dec = new Map(); for (const it of ITEMS) b3dec.set(`${it.q.id}|${it.l}`, right(it.q, RULES[B3K](it, "1").final));
  const rows = { "No check": { right: 0, wrong: 0, none: 0 }, "B3 (frozen rule: a missing answer stays missing)": { right: 0, wrong: 0, none: 0 }, "B3, and a missing answer falls back to Claude's other run": { right: 0, wrong: 0, none: 0 }, "B3, then the other run, then Gemma": { right: 0, wrong: 0, none: 0 } };
  const cause = {};
  for (const s of SLOTS) {
    const key = `${s.q.id}|${s.l}`;
    if (s.ok) { const r0 = right(s.q, s.r.answer), r3 = b3dec.get(key); rows["No check"][r0 ? "right" : "wrong"]++; for (const k of Object.keys(rows).slice(1)) rows[k][r3 ? "right" : "wrong"]++; continue; }
    const why = !s.r ? "no record" : s.r.from === "unavailable" ? "no reply after the allowed retries (empty)" : "a reply with no readable answer";
    cause[`${s.l} · ${why}`] = (cause[`${s.l} · ${why}`] || 0) + 1;
    rows["No check"].none++; rows["B3 (frozen rule: a missing answer stays missing)"].none++;
    const o = res[PAID[s.m]][s.run === "A" ? "2" : "1"][s.q.id], ook = !!o && readable(s.q, o.answer);
    if (ook) rows["B3, and a missing answer falls back to Claude's other run"][right(s.q, o.answer) ? "right" : "wrong"]++; else rows["B3, and a missing answer falls back to Claude's other run"].none++;
    const g = res[C1]["1"][s.q.id], gok = !!g && readable(s.q, g.answer);
    if (ook) rows["B3, then the other run, then Gemma"][right(s.q, o.answer) ? "right" : "wrong"]++; else if (gok) rows["B3, then the other run, then Gemma"][right(s.q, g.answer) ? "right" : "wrong"]++; else rows["B3, then the other run, then Gemma"].none++;
  }
  // What the failed Claude attempts cost: every billed attempt in the call log.
  const calls = fs.readFileSync(path.join(RUN, "calls.jsonl"), "utf8").trim().split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const spend = {};
  for (const c of calls) { if (!/claude/.test(c.source)) continue; const k = MODELNAME(c.source); const b = Number(c.billed_usd) || 0; spend[k] ||= { all: 0, empty: 0, attempts: 0, emptyAttempts: 0 }; spend[k].all += b; spend[k].attempts++; if (c.outcome === "empty") { spend[k].empty += b; spend[k].emptyAttempts++; } }
  out.unreadable = { slots: SLOTS.length, causes: cause, endToEnd: rows, claudeSpend: spend };
}
function MODELNAME(s) { return /haiku/.test(s) ? "Claude Haiku 5.5" : /sonnet/.test(s) ? "Claude Sonnet 5.5" : s; }

// =====================================================================================================
// E. Does disagreement predict mistakes beyond stated confidence? Logistic models fitted with 10-fold
// cross-validation grouped by question; out-of-fold AUROC and Brier score, question-bootstrap intervals.
// =====================================================================================================
{
  const dis = (it, s, p = "1") => { const c = chk(it, s, p); return c.ok ? { d: c.agrees ? 0 : 1, miss: 0 } : { d: 0, miss: 1 }; };
  const F = ITEMS.map((it) => {
    const o = otherRec(it), ook = !!o && readable(it.q, o.answer);
    let n = 0, k = 0; for (const s of CHECKERS) { const c = chk(it, s, "1"); if (c.ok) { n++; k += c.agrees ? 0 : 1; } }
    const g = dis(it, C1), pr = dis(it, PROGRAM), son = it.m === "sonnet" ? 1 : 0, cf = (it.conf ?? 50) / 100;
    return { it, y: it.wrong ? 1 : 0, f: { conf: cf, sonnet: son, confXsonnet: cf * son, self: ook && !eq(it.q, it.a, o.answer) ? 1 : 0, selfMiss: ook ? 0 : 1, gemma: g.d, gemmaMiss: g.miss, share6: n ? k / n : 0, avail6: n / 6, prog: pr.d, progMiss: pr.miss } };
  });
  const SETS = {
    "Confidence and model": ["conf", "sonnet", "confXsonnet"],
    "+ Claude's two answers disagree": ["conf", "sonnet", "confXsonnet", "self", "selfMiss"],
    "+ Gemma disagrees": ["conf", "sonnet", "confXsonnet", "gemma", "gemmaMiss"],
    "+ Claude's two answers disagree + Gemma disagrees": ["conf", "sonnet", "confXsonnet", "self", "selfMiss", "gemma", "gemmaMiss"],
    "+ share of the 6 open checkers that disagree": ["conf", "sonnet", "confXsonnet", "share6", "avail6"],
    "+ all of the above and the program checker": ["conf", "sonnet", "confXsonnet", "self", "selfMiss", "gemma", "gemmaMiss", "share6", "avail6", "prog", "progMiss"],
  };
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r, i) => r[n] / r[i]); };
  const fit = (X, y, lambda = 1) => { const d = X[0].length; let w = new Array(d).fill(0); for (let iter = 0; iter < 100; iter++) { const g = new Array(d).fill(0), H = Array.from({ length: d }, () => new Array(d).fill(0)); for (let i = 0; i < X.length; i++) { const z = X[i].reduce((s, v, a) => s + v * w[a], 0), p = 1 / (1 + Math.exp(-z)), r = p - y[i], s = p * (1 - p); for (let a = 0; a < d; a++) { g[a] += r * X[i][a]; for (let b = 0; b < d; b++) H[a][b] += s * X[i][a] * X[i][b]; } } for (let a = 1; a < d; a++) { g[a] += lambda * w[a]; H[a][a] += lambda; } const st = solve(H, g); let mx = 0; for (let a = 0; a < d; a++) { w[a] -= st[a]; mx = Math.max(mx, Math.abs(st[a])); } if (mx < 1e-10) break; } return w; };
  const qids = [...new Set(F.map((r) => r.it.q.id))]; const r0 = rng("explore-b3-cv"); const shuffled = qids.map((q) => [r0(), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); const fold = new Map(shuffled.map((q, i) => [q, i % 10]));
  const auroc = (ps, ys) => { const idx = ps.map((p, i) => i).sort((a, b) => ps[a] - ps[b]); const rk = new Array(ps.length); for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && ps[idx[j + 1]] === ps[idx[i]]) j++; for (let k = i; k <= j; k++) rk[idx[k]] = (i + j) / 2 + 1; i = j + 1; } let n1 = 0, s1 = 0; ys.forEach((y, i) => { if (y) { n1++; s1 += rk[i]; } }); const n0 = ys.length - n1; return n1 && n0 ? (s1 - (n1 * (n1 + 1)) / 2) / (n1 * n0) : NaN; };
  const oof = {};
  for (const [name, feats] of Object.entries(SETS)) {
    const pred = new Array(F.length);
    for (let k = 0; k < 10; k++) { const tr = F.filter((r) => fold.get(r.it.q.id) !== k), te = F.map((r, i) => [r, i]).filter(([r]) => fold.get(r.it.q.id) === k); const w = fit(tr.map((r) => [1, ...feats.map((f) => r.f[f])]), tr.map((r) => r.y)); for (const [r, i] of te) { const z = [1, ...feats.map((f) => r.f[f])].reduce((s, v, a) => s + v * w[a], 0); pred[i] = 1 / (1 + Math.exp(-z)); } }
    oof[name] = pred;
  }
  // Single signals, no fitting: stated confidence (lower = riskier) and the raw disagreement indicators.
  const ys = F.map((r) => r.y), byQ = new Map(); F.forEach((r, i) => { const a = byQ.get(r.it.q.id) || []; a.push(i); byQ.set(r.it.q.id, a); });
  const boot = (fnStat) => DRAWS.map((draw) => { const ix = []; for (const q of draw) for (const i of byQ.get(q) || []) ix.push(i); return fnStat(ix); });
  const base = Object.keys(SETS)[0];
  const models = {};
  for (const [name, pred] of Object.entries(oof)) {
    const a = auroc(pred, ys), brier = pred.reduce((s, p, i) => s + (p - ys[i]) ** 2, 0) / ys.length;
    const bs = boot((ix) => [auroc(ix.map((i) => pred[i]), ix.map((i) => ys[i])), auroc(ix.map((i) => oof[base][i]), ix.map((i) => ys[i]))]);
    models[name] = { auroc: a, aurocCI: ci(bs.map((x) => x[0])), brier, minusBase: name === base ? null : { est: a - auroc(oof[base], ys), ci: ci(bs.map((x) => x[0] - x[1])) } };
  }
  const single = {};
  for (const [name, score] of [["Stated confidence alone (lower = riskier)", (r) => -r.f.conf], ["Claude's two answers disagree", (r) => r.f.self], ["Gemma disagrees", (r) => r.f.gemma], ["Share of the 6 open checkers that disagree", (r) => r.f.share6], ["Program checker disagrees", (r) => r.f.prog]]) {
    const sc = F.map(score); single[name] = { auroc: auroc(sc, ys), aurocCI: ci(boot((ix) => auroc(ix.map((i) => sc[i]), ix.map((i) => ys[i])))) };
  }
  // Stratified view: P(wrong) by confidence band and by whether Claude's two answers disagree / Gemma disagrees.
  const band = (c) => (c < 70 ? "below 70" : c < 85 ? "70–84" : c < 95 ? "85–94" : "95 and up");
  const strat = {};
  for (const r of F) { const b = band(r.f.conf * 100); for (const [sig, v] of [["Claude's two answers", r.f.selfMiss ? "second unreadable" : r.f.self ? "disagree" : "agree"], ["Gemma", r.f.gemmaMiss ? "no answer" : r.f.gemma ? "disagrees" : "agrees"]]) { const k = `${sig}|${b}|${v}`; strat[k] ||= { n: 0, wrong: 0 }; strat[k].n++; strat[k].wrong += r.y; } }
  out.signals = { items: F.length, wrong: ys.reduce((a, b) => a + b, 0), models, single, stratified: strat, note: "Out-of-fold predictions from 10-fold cross-validation grouped by question (seed explore-b3-cv); logistic regression with an L2 penalty of 1 on the slopes; intervals from the same 2,000 question resamples, without refitting." };
}

// =====================================================================================================
// F. Round 4, as a second sample (easy questions; exploratory; the pinned primary reading).
// =====================================================================================================
{
  const { grade: g4, same: s4, norm: n4 } = await import(path.join(RB, "grade.mjs"));
  const rd4 = safe((q, a) => a != null && n4(q, a) != null, false), eq4 = safe((q, a, b) => s4(q, a, b) === true, false), rt4 = safe((q, a) => g4(q, a), false);
  const Q4 = [...J(path.join(RB, "questions.json")).map((q) => ({ ...q, set: "main" })), ...J(path.join(RB, "external/questions.json")).map((q) => ({ ...q, set: "external" }))];
  const runs = J(path.join(RB, "paid/runs.json")), paid = {};
  for (const r of runs) { const a = {}; for (const f of fs.readdirSync(path.join(RB, "paid", r.label)).filter((f) => /^[a-z]\d+\.json$/.test(f))) Object.assign(a, J(path.join(RB, "paid", r.label, f))); paid[r.label] = { model: /sonnet/i.test(r.model) ? "sonnet" : "haiku", answers: a }; }
  const L4 = Object.keys(paid), twinOf = (l) => L4.find((x) => x !== l && paid[x].model === paid[l].model);
  const ans = (l, id) => { const v = paid[l].answers[id]; return v && typeof v === "object" ? v.answer ?? null : v ?? null; };
  const cnf = (l, id) => { const v = paid[l].answers[id]; const c = v && typeof v === "object" ? Number(v.confidence) : NaN; return Number.isFinite(c) ? c : null; };
  const r4 = {}; for (const s of ["gemma-4-31b@deepinfra", "gpt-oss-120b@groq"]) for (const set of ["main", "external"]) { const f = path.join(RB, "results", s, `${set}-pass1.json`); if (fs.existsSync(f)) Object.assign((r4[s] ||= {}), J(f).answers); }
  const I4 = []; for (const q of Q4) for (const l of L4) { const a = ans(l, q.id); if (!rd4(q, a)) continue; I4.push({ q, l, a, conf: cnf(l, q.id), wrong: !rt4(q, a) }); }
  must(I4.length === 1600 && I4.filter((i) => i.wrong).length === 37, "round-4 items match the correction analysis");
  const tb = (who) => (it) => {
    const a2 = ans(twinOf(it.l), it.q.id); if (!rd4(it.q, a2) || eq4(it.q, it.a, a2)) return it.a;
    if (who === "second") return a2; if (who === "oracle") return it.wrong && rt4(it.q, a2) ? a2 : it.a;
    if (who === "confidence") return (cnf(twinOf(it.l), it.q.id) ?? -1) > (it.conf ?? -1) ? a2 : it.a;
    const x = r4[who]?.[it.q.id]?.answer; return rd4(it.q, x) && eq4(it.q, x, a2) ? a2 : it.a;
  };
  const IDS4 = [...new Set(I4.map((i) => i.q.id))]; const r = rng("explore-b3-round4");
  const D4 = Array.from({ length: B }, () => Array.from({ length: IDS4.length }, () => IDS4[Math.floor(r() * IDS4.length)]));
  const ev4 = (fn) => { const m = new Map(); for (const it of I4) { const rr = rt4(it.q, fn(it)), row = m.get(it.q.id) || { n: 0, fix: 0, brk: 0 }; row.n++; row.fix += it.wrong && rr; row.brk += !it.wrong && !rr; m.set(it.q.id, row); } return m; };
  const st4 = (ms, f) => D4.map((d) => { const ts = ms.map(() => ({ n: 0, fix: 0, brk: 0 })); for (const id of d) ms.forEach((m, j) => { const x = m.get(id); if (x) { ts[j].n += x.n; ts[j].fix += x.fix; ts[j].brk += x.brk; } }); return f(ts); });
  const net4 = (t) => (100 * (t.fix - t.brk)) / t.n;
  const R4 = { "Always take the second answer": "second", "Higher stated confidence wins (no extra model)": "confidence", "Gemma breaks the tie (B3)": "gemma-4-31b@deepinfra", "gpt-oss-120b breaks the tie": "gpt-oss-120b@groq", "Oracle: always pick the right one (upper bound)": "oracle" };
  const M4 = Object.fromEntries(Object.entries(R4).map(([k, w]) => [k, ev4(tb(w))]));
  const tot = (m) => [...m.values()].reduce((a, x) => ({ n: a.n + x.n, fix: a.fix + x.fix, brk: a.brk + x.brk }), { n: 0, fix: 0, brk: 0 });
  const frozen4 = J(path.join(HERE, "correction.json")).strategies["Self-check, tie-break by cheapest checker"];
  must(close(net4(tot(M4["Gemma breaks the tie (B3)"])), frozen4.netPer100), "round-4 self-check reproduces the correction analysis");
  const disagree4 = I4.filter((it) => { const a2 = ans(twinOf(it.l), it.q.id); return rd4(it.q, a2) && !eq4(it.q, it.a, a2); }).length;
  out.round4 = { items: I4.length, mistakes: 37, disagreements: disagree4, rules: Object.fromEntries(Object.entries(M4).map(([k, m]) => { const t = tot(m); return [k, { netPer100: net4(t), fixesPer100: (100 * t.fix) / t.n, breaksPer100: (100 * t.brk) / t.n, netPer100CI: ci(st4([m], ([a]) => net4(a))), b3MinusThis: k === "Gemma breaks the tie (B3)" ? null : ci(st4([M4["Gemma breaks the tie (B3)"], m], ([a, b]) => net4(a) - net4(b))) }]; })), coinFlipNet: net4(tot(M4["Always take the second answer"])) / 2, reproduces: true };
}

// =====================================================================================================
// G. Sizing a narrow validation: per-question variability from the pilot (normal approximation, clustered by
// question), and cost per question from every billed attempt in the pilot's call log.
// =====================================================================================================
{
  const z = { a: 1.959964, p80: 0.841621, p90: 1.281552 };
  const perQ = (m) => [...m.values()].map((r) => ({ n: r.n, d: r.fix - r.brk, b: r.brk }));
  const plan = (m, field, effects, nullAt = 0) => {
    const rows = perQ(m), nbar = rows.reduce((a, r) => a + r.n, 0) / rows.length, rate = rows.reduce((a, r) => a + r[field], 0) / rows.reduce((a, r) => a + r.n, 0);
    const resid = rows.map((r) => r[field] - rate * r.n), sd = Math.sqrt(resid.reduce((a, e) => a + e * e, 0) / (resid.length - 1));
    const se1 = (100 * sd) / nbar; // SE of the per-100 rate from one question
    const share = rows.length / COMPLETE.size; // questions drawn that yield at least one readable answer of this kind
    return { answersPerQuestion: nbar, questionsWithAnAnswer: share, observedPer100: 100 * rate, sePer100OneQuestion: se1, sizes: effects.map((eff) => ({ effectPer100: eff, n80: Math.ceil(((z.a + z.p80) * se1 / Math.abs(eff - nullAt)) ** 2 / share), n90: Math.ceil(((z.a + z.p90) * se1 / Math.abs(eff - nullAt)) ** 2 / share) })) };
  };
  const b3 = EV["1"][B3K].m, obs = netS(sum(b3));
  const diffMap = (ma, mb) => { const m = new Map(); for (const [id, r] of ma) { const s = mb.get(id); m.set(id, { ...r, fix: r.fix - r.brk - (s.fix - s.brk), brk: 0 }); } return m; };
  const g90 = evaluate(gate(RULES[B3K], 90), ITEMS, "1").m;
  const calls = fs.readFileSync(path.join(RUN, "calls.jsonl"), "utf8").trim().split("\n").map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const billed = {}; for (const c of calls) { const k = `${c.source}|${c.pass}`; billed[k] = (billed[k] || 0) + (Number(c.billed_usd) || 0); }
  const perQuestion = (k) => (billed[k] || 0) / 200;
  const cost = { haikuTwoRuns: perQuestion(`${PAID.haiku}|1`) + perQuestion(`${PAID.haiku}|2`), sonnetTwoRuns: perQuestion(`${PAID.sonnet}|1`) + perQuestion(`${PAID.sonnet}|2`), gemmaOnePass: perQuestion(`${C1}|1`), gemmaTwoPasses: perQuestion(`${C1}|1`) + perQuestion(`${C1}|2`) };
  cost.perQuestionOneGemmaPass = cost.haikuTwoRuns + cost.sonnetTwoRuns + cost.gemmaOnePass;
  cost.perQuestionTwoGemmaPasses = cost.haikuTwoRuns + cost.sonnetTwoRuns + cost.gemmaTwoPasses;
  out.sizing = {
    method: "Normal approximation for a ratio of per-question sums (answers clustered within questions), one-sided alpha 0.025, from the pilot's B3 checker pass 1. The observed effect was selected after the fact, so smaller true effects are planned for.",
    netAboveZero: plan(b3, "d", [obs, 1.25, 1.0, 0.75]),
    netAboveZeroBelow90: plan(g90, "d", [netS(sum(g90)), 1.0, 0.75]),
    brokenBelowOne: plan(b3, "b", [brkS(sum(b3))], 1),
    gemmaOverConfidence: plan(diffMap(b3, EV["1"][CONFK].m), "d", [netS(sum(b3)) - netS(sum(EV["1"][CONFK].m)), 0.5]),
    costPerQuestion: cost,
    freshQuestionsLeft: { "BIG-Bench Extra Hard (eligible 3,204, pilot used 100)": 3104, "Omni-MATH difficulty 6+ (eligible 262, pilot used 100)": 162 },
  };
  // One Claude model only (each run checked by the model's other run), for a cheaper design.
  const byModel = (mm) => evaluate(RULES[B3K], ITEMS.filter((i) => i.m === mm), "1").m;
  const mh = byModel("haiku"), ms = byModel("sonnet");
  out.sizing.haikuOnly = { netAboveZero: plan(mh, "d", [netS(sum(mh)), 1.25, 1.0]), brokenBelowOne: plan(mh, "b", [brkS(sum(mh))], 1) };
  out.sizing.sonnetOnly = { netAboveZero: plan(ms, "d", [netS(sum(ms)), 1.0, 0.75]), brokenBelowOne: plan(ms, "b", [brkS(sum(ms))], 1) };
  cost.perQuestionHaikuOnly = cost.haikuTwoRuns + cost.gemmaOnePass;
  cost.perQuestionSonnetOnly = cost.sonnetTwoRuns + cost.gemmaOnePass;
}

fs.writeFileSync(`${OUT}.json`, JSON.stringify(out, null, 1));
console.log("wrote", `${OUT}.json`, "— reproduction:", JSON.stringify(out.reproduction));
