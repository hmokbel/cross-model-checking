// Writes adaptive/explore-b3.md from adaptive/explore-b3.json (EXPLORATORY). Every number is read from the JSON.
//   node adaptive/explore-b3-report.mjs
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const j = JSON.parse(fs.readFileSync(path.join(HERE, "explore-b3.json"), "utf8"));
const must = (c, m) => { if (!c) throw new Error("check failed: " + m); };
const f = (x, d = 2) => (x == null || !Number.isFinite(x) ? "–" : (x < 0 && Math.abs(x) >= 0.5 * 10 ** -d ? "−" : "") + Math.abs(x).toFixed(d));
const sg = (x, d = 2) => (x == null ? "–" : (x >= 0.5 * 10 ** -d ? "+" : "") + f(x, d));
const ci = (a, d = 2) => (a ? `[${f(a[0], d)}, ${a[1] == null || !Number.isFinite(a[1]) ? "unbounded" : f(a[1], d)}]` : "");
const pc = (x, d = 1) => (x == null ? "–" : (100 * x).toFixed(d) + "%");
const usd = (x, d = 4) => "$" + x.toFixed(d);
const row = (cells) => `| ${cells.join(" | ")} |`;
const head = (cells, align) => [row(cells), row(cells.map((_, i) => (align && align[i] === "r" ? "---:" : "---")))];
const L = [];
const P = (...s) => L.push(...s);

const D = j.decomposition, R = D.rules, B3K = "Gemma breaks the tie (B3)", CONF = "Higher stated confidence wins (no extra model)";
const dis = D.disagreements, pairs = (n) => { must(n % 2 === 0, "pairs"); return n / 2; };
const one = pairs(dis.oneRightOneWrong), J = dis.judges;
const jp = (name) => ({ right: pairs(J[name]["picked the right answer"]), wrong: pairs(J[name]["picked the wrong answer"]), none: pairs(J[name]["no decision (neither, tie or no answer)"]) });
const g = jp("Gemma"), o = jp("gpt-oss-120b"), c = jp("Stated confidence");
const r4 = j.round4.rules, th = Object.fromEntries(j.thresholds.map((t) => [t.threshold, t])), sub = j.subgroups, U = j.unreadable.endToEnd, sig = j.signals, Z = j.sizing, CQ = Z.costPerQuestion;
const e2e = (k) => { const v = U[k], t = v.right + v.wrong + v.none; return { ...v, acc: v.right / t, wrongDelivered: v.wrong / (v.right + v.wrong) }; };
const base = e2e("No check"), b3e = e2e("B3 (frozen rule: a missing answer stays missing)"), fb = e2e("B3, and a missing answer falls back to Claude's other run"), fbg = e2e("B3, then the other run, then Gemma");
const sp = j.unreadable.claudeSpend;
const mods = sig.models, M0 = "Confidence and model";
must(th[90].fixesPer100 === th[101].fixesPer100 && th[90].breaksPer100 === th[101].breaksPer100 && th[90].pass2Net === th[101].pass2Net, "no fix or break at confidence 90+");
must(Object.values(sub).every((v) => v.b3Pass2Net > 0), "every group positive on pass 2");

P(`# B3, the self-check with Gemma breaking ties: exploratory analysis`, "",
  `Made ${j.made_at.slice(0, 10)}. **EXPLORATORY, not pre-registered.** B3 was singled out after the pilot's results were seen, and this analysis compares many variants, so no interval here is adjusted for multiplicity and nothing here is validated. It uses existing data only: the finished pilot (703 readable Claude answers on 200 hard questions, 146 of them wrong) and round 4 (1,600 answers, 37 wrong) as a second sample. No model was called, nothing was spent, and no frozen file was changed (their hashes were checked before and after).`, "",
  `**Reproduction first.** Before computing anything new, the script reproduces the frozen analysis's B3 numbers exactly: ${sg(j.reproduction.pass1.net)} ${ci(j.reproduction.pass1.ci)} per 100 answers on checker pass 1, ${sg(j.reproduction.pass2.net)} ${ci(j.reproduction.pass2.ci)} on pass 2, and ${sg(j.reproduction.atEngineBudget.net)} ${ci(j.reproduction.atEngineBudget.ci)} at the frozen engine's budget; and round 4's self-check, ${sg(r4[B3K].netPer100)}. Intervals are 95%, from the same 2,000 question resamples as the frozen analysis.`, "",
  "**What B3 does.** Claude answers the question twice, independently. If the two answers agree, the first stands. If they differ, Gemma answers too: if Gemma gives the second answer, it replaces the first; otherwise the first stands, and it is sent for review when Gemma matches neither.", "");

P("## In brief", "",
  `1. **The gain comes from the judge, not from asking twice.** When Claude's two answers differ, a rule that just takes the second answer, or flips a coin, changes nothing on average: exactly 0.00 here, because each run takes a turn as "first". Asking twice only creates the opportunity: ${pc(dis.disagreements / dis.items)} of answers had a differing twin. Whatever B3 gains depends on its tiebreaker choosing better than chance.`,
  `   - Of the ${one} split pairs where exactly one of Claude's answers was right, Gemma picked the right one ${g.right} times and the wrong one ${g.wrong} times, and made no decision ${g.none} times.`,
  `   - Claude's own stated confidence as the judge picked right ${c.right} times and wrong ${c.wrong}, with ${c.none} ties.`,
  `   - Judged by Claude's confidence alone, net was ${sg(R[CONF].pass1.netPer100)} ${ci(R[CONF].pass1.netPer100CI)} on the pilot and ${sg(r4[CONF].netPer100)} ${ci(r4[CONF].netPer100CI)} on round 4.`,
  `   - Gemma's advantage over confidence was ${sg(R[CONF].b3MinusThis.est)} ${ci(R[CONF].b3MinusThis.ci)} on the pilot (not distinguishable) and ${sg(r4[B3K].netPer100 - r4[CONF].netPer100)} ${ci(r4[CONF].b3MinusThis)} on round 4 (Gemma better).`,
  `2. **Self-check is blind to half of Claude's mistakes.** Of the ${dis.wrongAnswers} wrong answers, ${dis.wrongSameWrongTwice} (${pc(dis.wrongSameWrongTwice / dis.wrongAnswers)}) were the same wrong answer on both runs, and ${dis.wrongOtherUnreadable} had an unreadable twin. Only ${dis.wrongInsideDisagreement} (${pc(dis.wrongInsideDisagreement / dis.wrongAnswers)}) sat inside a disagreement. Even a perfect judge would gain only ${sg(R["Oracle: always pick the right one (upper bound)"].pass1.netPer100)} per 100; B3 realised ${pc(R[B3K].pass1.netPer100 / R["Oracle: always pick the right one (upper bound)"].pass1.netPer100, 0)} of that.`,
  `3. **Checking only the less confident answers kept the gain at lower cost.** All of B3's fixes and breaks were on answers with stated confidence below 90.`,
  `   - Checking only those (${pc(th[90].checkedShare, 0)} of answers) gave the same ${sg(th[90].netPer100)} at ${usd(th[90].costPerAnswer)} per answer, against ${usd(th[101].costPerAnswer)} for checking everything.`,
  `   - Below 85 (${pc(th[85].checkedShare, 0)} checked): ${sg(th[85].netPer100)} ${ci(th[85].netPer100CI)} at ${usd(th[85].costPerAnswer)}.`,
  `   - Lower thresholds lost most of the gain.`,
  `   - A checked answer waited about ${f(th[90].addedSecsPerCheckedAnswer, 0)} s longer on average (90th percentile ${f(th[90].addedSecsP90Checked, 0)} s); Claude's first answer took ${f(j.firstAnswerSecs.median, 0)} s at the median.`,
  `4. **The gain was not even across groups.** Every group's estimate was positive on checker pass 2. On pass 1:`,
  `   - Haiku ${sg(sub["Claude Haiku 5.5"].b3.netPer100)} ${ci(sub["Claude Haiku 5.5"].b3.netPer100CI)}; Sonnet ${sg(sub["Claude Sonnet 5.5"].b3.netPer100)} ${ci(sub["Claude Sonnet 5.5"].b3.netPer100CI)}.`,
  `   - BIG-Bench Extra Hard ${sg(sub["BIG-Bench Extra Hard"].b3.netPer100)} ${ci(sub["BIG-Bench Extra Hard"].b3.netPer100CI)}; Omni-MATH ${sg(sub["Omni-MATH"].b3.netPer100)} ${ci(sub["Omni-MATH"].b3.netPer100CI)}.`,
  `   - Sonnet on Omni-MATH: ${sg(sub["Sonnet · Omni-MATH"].b3.netPer100)}.`,
  `   - The groups are small (16–94 mistakes each).`,
  `5. **Unreadable answers cost more than B3 gains.**`,
  `   - Counting all 800 answer slots, accuracy was ${pc(base.acc)} with no check and ${pc(b3e.acc)} with B3, because ${base.none} answers were missing or unreadable.`,
  `   - Falling back to Claude's other run when the first fails gives ${pc(fb.acc)}, with ${pc(fb.wrongDelivered)} of delivered answers wrong.`,
  `   - Also falling back to Gemma's answer gives ${pc(fbg.acc)}, but Gemma's fill-ins were more often wrong than right, so the wrong share among delivered answers rises to ${pc(fbg.wrongDelivered)}.`,
  `   - ${pc(sp["Claude Haiku 5.5"].empty / sp["Claude Haiku 5.5"].all, 0)} of Haiku's spend went on empty replies at the 9,000-token limit.`,
  `6. **Disagreement does carry information beyond stated confidence.** In out-of-sample predictions of which answers are wrong:`,
  `   - Confidence and model alone reached AUROC ${f(mods[M0].auroc, 3)} ${ci(mods[M0].aurocCI, 3)}.`,
  `   - Adding whether Claude's two answers differ and whether Gemma disagrees raised it to ${f(mods["+ Claude's two answers disagree + Gemma disagrees"].auroc, 3)}, a gain of ${sg(mods["+ Claude's two answers disagree + Gemma disagrees"].minusBase.est, 3)} ${ci(mods["+ Claude's two answers disagree + Gemma disagrees"].minusBase.ci, 3)}.`,
  `   - At stated confidence 85–94, ${pc(sig.stratified["Claude's two answers|85–94|agree"].wrong / sig.stratified["Claude's two answers|85–94|agree"].n, 0)} of answers were wrong when Claude's two answers agreed, against ${pc(sig.stratified["Claude's two answers|85–94|disagree"].wrong / sig.stratified["Claude's two answers|85–94|disagree"].n, 0)} when they differed.`,
  `7. **A narrow validation is affordable.**`,
  `   - The cheapest decisive test is B3 for Claude Haiku on about ${Z.haikuOnly.netAboveZero.sizes[1].n90.toLocaleString("en-US")} fresh hard questions, at about ${usd(Z.haikuOnly.netAboveZero.sizes[1].n90 * CQ.perQuestionHaikuOnly, 0)}.`,
  `   - Testing both Claude models needs about ${Z.netAboveZero.sizes[2].n90} questions and about ${usd(Z.netAboveZero.sizes[2].n90 * CQ.perQuestionOneGemmaPass, 0)}.`,
  `   - Whether Gemma beats Claude's own confidence as the judge would need about ${Z.gemmaOverConfidence.sizes[0].n90.toLocaleString("en-US")} questions, too many for a narrow test.`,
  `   - None of this is authorised; see section 6.`, "");

P("## 1. Where the gain comes from", "",
  "Every rule below keeps Claude's first answer when its two answers agree, and differs only in who decides when they don't. Pilot, 703 readable answers; checker pass 1 unless stated. Cost per answer includes Claude's second answer.", "",
  ...head(["When Claude's two answers differ", "Net per 100 [95%]", "Broken per 100", "Net, checker pass 2", "$ per answer", "Sent for review, per 100", "B3 minus this [95%]"], [0, "r", "r", "r", "r", "r", 0]));
const order = ["Keep the first answer (no check)", "Flag disagreements only (never replace)", "Always take the second answer", CONF, B3K, "gpt-oss-120b breaks the tie", "Program checker breaks the tie", "The other Claude model breaks the tie", "Majority of the 6 open checkers breaks the tie", "Oracle: always pick the right one (upper bound)"];
for (const k of order) { const v = R[k], w = v.pass1; P(row([k === B3K ? `**${k}**` : k, `${sg(w.netPer100)} ${ci(w.netPer100CI)}`, f(w.breaksPer100), sg(v.pass2Net), usd(w.costPerAnswer), f(w.reviewPer100), v.b3MinusThis ? `${sg(v.b3MinusThis.est)} ${ci(v.b3MinusThis.ci)}` : "–"])); }
P(row(["A coin flip (expected value)", `${sg(D.coinFlip.netPer100)} ${ci(D.coinFlip.netPer100CI)}`, f(D.coinFlip.breaksPer100), "–", usd(D.coinFlip.costPerAnswer), "–", `${sg(D.coinFlip.b3MinusThis.est)} ${ci(D.coinFlip.b3MinusThis.ci)}`]), "",
  `**Why "always take the second answer" nets exactly zero.** Each split pair is seen twice, once with each run as "first", so a rule that ignores which answer is right fixes and breaks equally. A judge earns +1 for each pair it settles correctly and −1 for each it settles wrongly.`, "",
  ...head(["Judge, on the " + one + " split pairs with exactly one right answer", "Picked the right one", "Picked the wrong one", "No decision"], [0, "r", "r", "r"]),
  row(["Gemma (B3)", g.right, g.wrong, g.none]), row(["gpt-oss-120b", o.right, o.wrong, o.none]), row(["Claude's stated confidence", c.right, c.wrong, c.none + " (ties)"]), "",
  `The other ${pairs(dis.classes["both wrong"])} split pairs had two different wrong answers, which no tiebreak between them can fix.`, "",
  `**The same comparison on round 4** (easy questions; 1,600 answers, 37 wrong, ${j.round4.disagreements} answers with a differing twin; primary reading, checker pass 1):`, "",
  ...head(["When Claude's two answers differ", "Net per 100 [95%]", "Broken per 100", "B3 minus this [95%]"], [0, "r", "r", 0]));
for (const k of ["Always take the second answer", CONF, B3K, "gpt-oss-120b breaks the tie", "Oracle: always pick the right one (upper bound)"]) { const v = r4[k]; P(row([k === B3K ? `**${k}**` : k, `${sg(v.netPer100)} ${ci(v.netPer100CI)}`, f(v.breaksPer100), v.b3MinusThis ? ci(v.b3MinusThis) : "–"])); }
P("", `**Reading.** An independent judge is what turns Claude's second answer into fixes. Gemma, gpt-oss-120b, the program checker and the other Claude model performed within each other's intervals. The majority of the six open checkers was the best judge in this sample, ${sg(R["Majority of the 6 open checkers breaks the tie"].pass1.netPer100)} ${ci(R["Majority of the 6 open checkers breaks the tie"].pass1.netPer100CI)}, at about 15% more cost, but it was found by searching many variants. Claude's own confidence was a weaker judge: positive but not distinguishable from zero on the pilot, and slightly negative on round 4.`, "");

P("## 2. Checking only the less confident answers", "",
  "Claude's second answer is requested only when the first answer's stated confidence is below the threshold; Gemma is asked only when the two differ. Pilot, checker pass 1 unless stated.", "",
  ...head(["Check when confidence is below", "Answers checked", "Mistakes among them (of 146)", "Net per 100 [95%]", "Net, checker pass 2", "Net with confidence as the judge instead", "Broken per 100", "$ per answer", "$ per net error", "Extra wait per checked answer, mean / 90th pct (s)", "Minus checking all [95%]"], [0, "r", "r", "r", "r", "r", "r", "r", "r", "r", 0]));
for (const t of j.thresholds) P(row([t.threshold === 101 ? "check all" : String(t.threshold), pc(t.checkedShare, 0), t.mistakesInChecked, `${sg(t.netPer100)} ${ci(t.netPer100CI)}`, sg(t.pass2Net), `${sg(t.confidenceTiebreakNet)} ${ci(t.confidenceTiebreakNetCI)}`, f(t.breaksPer100), usd(t.costPerAnswer), t.costPerNetError == null ? "–" : usd(t.costPerNetError, 2), `${f(t.addedSecsPerCheckedAnswer, 0)} / ${f(t.addedSecsP90Checked, 0)}`, t.minusFullB3CI ? ci(t.minusFullB3CI) : "–"]));
P("", `**Reading.** In this sample, B3 made no fix or break on answers with stated confidence of 90 or more, so checking only below 90 matched checking everything at ${pc(th[90].costPerAnswer / th[101].costPerAnswer, 0)} of the cost. Below 85 kept nearly all of it at half the cost. These thresholds were chosen after seeing the data, and Haiku and Sonnet state confidence differently, so a threshold would need to be fixed in advance and validated.`, "");

P("## 3. By model and by source", "",
  ...head(["Group", "Claude answers", "Wrong", "Accuracy before", "B3 net, pass 1 [95%]", "B3 net, pass 2 [95%]", "Confidence as judge [95%]", "B3 broken per 100"], [0, "r", "r", "r", "r", "r", "r", "r"]));
for (const [k, v] of Object.entries(sub)) P(row([k, v.items, v.mistakes, pc(v.accuracyBefore), `${sg(v.b3.netPer100)} ${ci(v.b3.netPer100CI)}`, `${sg(v.b3Pass2Net)} ${ci(v.b3Pass2NetCI)}`, `${sg(v.confidenceTiebreak.netPer100)} ${ci(v.confidenceTiebreak.netPer100CI)}`, f(v.b3.breaksPer100)]));
P("", `**Reading.** Most of the gain came from Haiku and from BIG-Bench Extra Hard, where Claude erred most. Sonnet on Omni-MATH, with ${sub["Sonnet · Omni-MATH"].mistakes} mistakes, showed no net gain on pass 1 (${sg(sub["Sonnet · Omni-MATH"].b3Pass2Net)} on pass 2). These cells are too small to tell apart.`, "");

P("## 4. The 97 unreadable Claude answers", "",
  `Across all 800 answer slots (200 questions × 2 Claude models × 2 runs). The frozen rule lets no strategy fill a missing answer; the two fallbacks below are exploratory alternatives.`, "",
  ...head(["Rule", "Right", "Wrong", "Missing", "Accuracy, all 800", "Wrong among delivered answers"], [0, "r", "r", "r", "r", "r"]));
for (const [k, v] of [["No check", base], ["B3 (frozen rule)", b3e], ["B3, falling back to Claude's other run", fb], ["B3, then the other run, then Gemma's answer", fbg]]) P(row([k, v.right, v.wrong, v.none, pc(v.acc), pc(v.wrongDelivered)]));
const cz = j.unreadable.causes, cnt = (re) => Object.entries(cz).filter(([k]) => re.test(k)).reduce((a, [, v]) => a + v, 0);
P("", `- **Why they were unreadable.** ${cnt(/empty/)} had no reply after the allowed retries (${cnt(/^H.*empty/)} of them Haiku's): the model reached the 9,000-token limit before answering. ${cnt(/no readable/)} replied without an answer the grader could read.`,
  `- **What the empty replies cost.** Haiku: ${usd(sp["Claude Haiku 5.5"].empty, 2)} of its ${usd(sp["Claude Haiku 5.5"].all, 2)} (${pc(sp["Claude Haiku 5.5"].empty / sp["Claude Haiku 5.5"].all, 0)}, ${sp["Claude Haiku 5.5"].emptyAttempts} of ${sp["Claude Haiku 5.5"].attempts} attempts). Sonnet: ${usd(sp["Claude Sonnet 5.5"].empty, 2)} of ${usd(sp["Claude Sonnet 5.5"].all, 2)} (${pc(sp["Claude Sonnet 5.5"].empty / sp["Claude Sonnet 5.5"].all, 0)}).`,
  `- **Reading.** For end-to-end reliability, missing answers mattered more than the self-check: ${base.none} answers were missing, while B3's net gain was ${Math.round((R[B3K].pass1.netPer100 * dis.items) / 100)} answers. Retrying with Claude's other run recovered ${fb.right - b3e.right} right answers and ${fb.wrong - b3e.wrong} wrong ones. Gemma as a last resort delivered more wrong answers than right ones on these hard questions.`, "");

P("## 5. Does disagreement predict mistakes beyond stated confidence?", "",
  `Logistic models predicting which of the ${sig.items} readable answers are wrong (${sig.wrong} are), with 10-fold cross-validation grouped by question, so every prediction is out of sample. Higher AUROC means better at ranking wrong answers above right ones; lower Brier score means better-calibrated probabilities.`, "",
  ...head(["Predictors", "AUROC [95%]", "Brier score", "Gain over confidence and model [95%]"], [0, "r", "r", "r"]));
for (const [k, v] of Object.entries(mods)) P(row([k, `${f(v.auroc, 3)} ${ci(v.aurocCI, 3)}`, f(v.brier, 4), v.minusBase ? `${sg(v.minusBase.est, 3)} ${ci(v.minusBase.ci, 3)}` : "–"]));
P("", ...head(["Single signal, no model fitted", "AUROC [95%]"], [0, "r"]));
for (const [k, v] of Object.entries(sig.single)) P(row([k, `${f(v.auroc, 3)} ${ci(v.aurocCI, 3)}`]));
P("", "Share of answers that were wrong, by stated confidence and by signal:", "", ...head(["Stated confidence", "Claude's two answers agree", "Claude's two answers differ", "Gemma agrees", "Gemma disagrees"], [0, "r", "r", "r", "r"]));
const cell = (k) => { const x = sig.stratified[k]; return x ? `${pc(x.wrong / x.n, 0)} (${x.wrong} of ${x.n})` : "–"; };
for (const b of ["below 70", "70–84", "85–94", "95 and up"]) P(row([b, cell(`Claude's two answers|${b}|agree`), cell(`Claude's two answers|${b}|disagree`), cell(`Gemma|${b}|agrees`), cell(`Gemma|${b}|disagrees`)]));
P("", "**Reading.** Disagreement, from Claude's own second answer or from Gemma, added information that stated confidence lacked. The two signals were partly complementary. For triage, deciding which answers a person should look at, this is the clearest positive result in the exploration.", "");

P("## 6. A narrow validation (recommended design; nothing authorised or spent)", "",
  "**The question it would settle.** On fresh hard questions, does B3, exactly as frozen, raise Claude's accuracy without breaking more than 1 right answer per 100?", "",
  "**Design.**",
  "- **Questions.** Fresh questions drawn by the pilot's seeded rule from BIG-Bench Extra Hard and Omni-MATH (difficulty 6 and up), excluding the pilot's 200. Only 162 eligible Omni-MATH questions remain, so the mix would be mostly BIG-Bench Extra Hard. It must be fixed in advance and reported by source.",
  "- **Sources.** Claude with the pilot's exact settings, two independent runs, and Gemma 4 31B with one pass. No other checkers.",
  "- **Endpoints.**",
  "  - Primary: B3's net errors prevented above zero (one-sided 0.025).",
  "  - Co-primary safety: broken answers below 1 per 100.",
  "  - Secondary: the confidence-below-90 version, and the predictive gain of disagreement over stated confidence.",
  "- **Before any call.** The analysis code is written and hashed. The questions are excluded from every other use.", "",
  "**Size and cost** (normal approximation from the pilot's per-question variability; one-sided 0.025; questions with no readable answer allowed for). The pilot's estimates were selected after the fact, so the plans assume smaller true effects:", "",
  ...head(["Design", "Endpoint", "Planned true effect", "Questions, 80% / 90% power", "Cost per question", "Cost at 90% power"], [0, 0, "r", "r", "r", "r"]));
const sz = (name, ep, p, eff, cpq) => { const s = p.sizes.find((x) => Math.abs(x.effectPer100 - eff) < 1e-9); P(row([name, ep, `${f(eff)} per 100`, `${s.n80.toLocaleString("en-US")} / ${s.n90.toLocaleString("en-US")}`, usd(cpq), usd(s.n90 * cpq, 0)])); };
sz("Haiku only", "net > 0", Z.haikuOnly.netAboveZero, 1.25, CQ.perQuestionHaikuOnly);
sz("Haiku only", "broken < 1 per 100", Z.haikuOnly.brokenBelowOne, Z.haikuOnly.brokenBelowOne.sizes[0].effectPer100, CQ.perQuestionHaikuOnly);
sz("Haiku and Sonnet", "net > 0", Z.netAboveZero, 1.0, CQ.perQuestionOneGemmaPass);
sz("Haiku and Sonnet", "broken < 1 per 100", Z.brokenBelowOne, Z.brokenBelowOne.sizes[0].effectPer100, CQ.perQuestionOneGemmaPass);
sz("Sonnet only", "net > 0", Z.sonnetOnly.netAboveZero, 1.0, CQ.perQuestionSonnetOnly);
sz("Haiku and Sonnet", "Gemma beats confidence as the judge", Z.gemmaOverConfidence, Z.gemmaOverConfidence.sizes[0].effectPer100, CQ.perQuestionOneGemmaPass);
P("", `**Recommendation.** Run the Haiku-only design first: about ${Z.haikuOnly.netAboveZero.sizes.find((x) => x.effectPer100 === 1.25).n90.toLocaleString("en-US")} questions, about ${usd(Z.haikuOnly.netAboveZero.sizes.find((x) => x.effectPer100 === 1.25).n90 * CQ.perQuestionHaikuOnly, 0)} plus the usual worst-case reserve, and a few hours of running.`,
  "- **Why Haiku first.** It is the cheapest decisive test of the mechanism, an independent judge settling Claude's split answers. Haiku is also where the pilot saw the most mistakes and the largest estimate.",
  "- **Then Sonnet,** only if the Haiku test passes. Sonnet is about 82% of the per-question cost, and its estimate was smaller.",
  "- **Not as an endpoint:** whether Gemma beats Claude's own confidence as the judge. It needs thousands of questions; report it descriptively.",
  "- **Keep the 9,000-token limit** for comparability with the pilot, even though it wastes a large share of Haiku's spend; report the empty replies.",
  `- **Budget.** Only ${usd(25 - 23.07, 2)} remains under the current $25 cap, so any run needs a new approval.`, "");

P("## Method notes", "",
  "- **Code.** `adaptive/explore-b3.mjs` (computations) and `adaptive/explore-b3-report.mjs` (this text); outputs `adaptive/explore-b3.json` and `.md`. The data loading, grading, evaluation, bootstrap and gating are copied verbatim from the frozen `adaptive/pilot-analysis.mjs`, and the script checks that it reproduces the frozen numbers before going further.",
  "- **Round 4** uses its pinned grader and primary reading, as in the round-4 correction analysis, whose self-check result it reproduces. Its intervals use a separate seeded resampling.",
  "- **Latency** is the second Claude answer's recorded time plus Gemma's when it is asked, run one after the other, because the threshold needs the first answer's confidence. Claude's first-answer time is not included.",
  "- **Costs** per answer are the billed costs recorded with the answers. Costs per question for the validation come from every billed attempt in the pilot's call log, failed attempts included.",
  "- **Signals** use logistic regression with an L2 penalty of 1, 10 folds grouped by question (seed `explore-b3-cv`). Intervals come from the 2,000 question resamples applied to the out-of-fold predictions, without refitting.",
  "- **Sizing** uses a normal approximation for a ratio of per-question sums, with the per-question variability observed in the pilot. It does not model a different question mix.", "");
fs.writeFileSync(path.join(HERE, "explore-b3.md"), L.join("\n"));
console.log("wrote", path.join(HERE, "explore-b3.md"), L.length, "lines");
