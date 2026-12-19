# Pre-registration DRAFT v2: Claude Haiku, B3, Gemma's added value, and cross-model vs same-model collaboration

**Status: DRAFT v2 for final review before freezing.** What has been approved, in the user's words: "B with the third
Haiku answer, preparation only. No spending or API calls authorised."

- **Nothing has been run or spent.** The only computing so far is planning from the finished pilot, plus a report-only
  count of the question pool.
- **v1 (`PREREG-DRAFT.md`) is kept unchanged**, as are every pilot and exploratory result.
- **Freezing** happens only when this v2 is approved. Then this file, `frozen-parameters.draft-v2.json`, the analysis
  code and every harness file are hashed before the first model call.
- **A separate go-ahead** is needed before any money is spent.

**Planning sources.** Numbers come from `prep-v2.json`, written by `prep-v2.mjs`, which first reproduces every v1
number. Pilot figures are exploratory estimates.

## What changed from v1

1. **Option B:** 3,200 questions. The pool was checked with the generator's report-only mode: after excluding the pilot
   and round 4, **3,104 BIG-Bench Extra Hard and 162 Omni-MATH** questions are eligible.
2. **A third Haiku answer per question (run C).** It is used only as the third signal or as the judge, never as a
   first answer.
3. **A new pre-specified secondary family (X1–X6): cross-model vs same-model**, Claude + Claude + Gemma against
   Claude + Claude + Claude. It covers:
   - accuracy;
   - error detection;
   - incorrect corrections;
   - equal-cost versions;
   - a practical measure: extra mistakes caught per 1,000 answers at identical review rates.

   Latency and actual cost are reported for every pipeline.
4. **Exact decision criteria** for every hypothesis, and a fixed mapping from the results to the cross-model question.
5. **A final budget by source:** $47.44 expected, with a $75 hard cap.

**Unchanged from v1:**
- the primary family (H_C, H_D) and its metric, AUROC;
- secondary family A (S1–S6);
- the frozen M1–M3 coefficients;
- the missing-data rules, review rates, thresholds and seeds.

## 0. The questions

- **The thesis question:** "does introducing an open model provide enough additional value to justify its inclusion,
  or could the paid AI achieve essentially the same result independently?"
- **The current priority:** "whether cross-model collaboration actually provides a measurable advantage over
  same-model collaboration."

## 1. Design

- **Questions.** 3,200 fresh questions, drawn with the pilot's rule (`gen/hard.mjs`), seed
  `validation-b3-haiku-20261215`.
  - 3,038 from BIG-Bench Extra Hard, spread across its 18 tasks as far as each task allows.
  - All 162 Omni-MATH questions at difficulty 6 or above.
  - The pilot's and round 4's items are excluded.
  - Fixed stratified random order; ids V0001 onward.
- **Calls per question,** all independent, with the pilot's settings and pinned versions:
  - Claude Haiku 5.5 runs **A, B and C**;
  - Gemma 4 31B passes **1 and 2**.
- **Units.** A readable answer from run A or B, the "first" answer. The other of A and B is its "second"; run C is
  its "third". Up to 2 units per question, so all inference resamples whole questions.
- **Harness.** The pilot's frozen runner, plus the tested crash-recovery reader, plus a profile with these 5 sources.
  A zero-cost mock dry run comes before any paid call.

## 2. What is compared

| Pipeline | Extra calls per first answer | Correction rule | Detection model |
|---|---|---|---|
| Claude, confidence only | none | none | M1: confidence |
| C+C | a second Claude answer | **Claude-judged**: higher stated confidence wins | M2: + self-disagreement |
| **C+C+G** (cross-model) | + Gemma pass 1 | **B3**, frozen: replace with the second answer only if Gemma gives it | M3: + Gemma disagrees |
| **C+C+C** (same-model) | + Claude run C | replace with the second only if run C gives it (a majority of three; ties keep the first) | M3c: + run C disagrees |
| **C+C+G+G** (cross-model at the third Claude answer's cost) | + Gemma passes 1 and 2 | Gemma's two passes vote; replace if more give the second than the first | M3gg: M3 + Gemma pass 2 disagrees |

**Equal cost.** In the pilot, one Claude Haiku answer cost $0.00163 and one Gemma answer $0.00087, so one Claude call
costs as much as about 1.9 Gemma calls. Two Gemma passes are therefore the equal-cost counterpart of a third Claude
answer. The study measures and reports the actual costs.

**How the models are fitted.**
- **Primary H_D** uses v1's frozen M2 and M3 coefficients.
- **The cross-model family** compares M3, M3c and M3gg fitted the same way within the new data: logistic, L2 penalty
  1, 10-fold cross-validation grouped by question, seed `validation-b3-cv`, comparing out-of-fold predictions.
  M3c cannot be fitted in advance, because the pilot has no third Claude answer.

## 3. Hypotheses and families

Each family controls its error rate at one-sided 0.025 with Holm; the three families are not combined.
Primary-family results are never replaced by secondary ones.

**Primary (unchanged):**
- **H_C:** B3 net errors prevented per 100 > 0 **and** B3 broken < 1 per 100. Both must hold, so p = the larger of
  the two.
- **H_D:** AUROC(M3) − AUROC(M2) > 0, Gemma's increment beyond confidence and self-disagreement.

**Secondary A, the two contributions (unchanged):**
- S1: AUROC(M2) − AUROC(M1).
- S2: log-loss(M1) − log-loss(M2).
- S3: log-loss(M2) − log-loss(M3).
- S4: Claude-judged net > 0.
- S5: B3 − Claude-judged net > 0.
- S6: B3 below confidence 90, net > 0.

**Secondary B, cross-model vs same-model (new):**

| | Dimension | Hypothesis (cross-model better) | Practical threshold |
|---|---|---|---|
| X1 | Accuracy | net(C+C+G) − net(C+C+C) > 0 | 0.5 per 100 |
| X2 | Incorrect corrections | broken(C+C+C) − broken(C+C+G) > 0 | 0.5 per 100 |
| X3 | Error detection | AUROC(M3) − AUROC(M3c) > 0 | 0.02 |
| X4 | Error detection, equal cost | AUROC(M3gg) − AUROC(M3c) > 0 | 0.02 |
| X5 | Accuracy, equal cost | net(C+C+G+G) − net(C+C+C) > 0 | 0.5 per 100 |
| X6 | Practical benefit | extra mistakes caught per 1,000 answers by M3 over M3c, mean over the 5/10/20/30% review rates | 5 per 1,000 |

**Exploratory,** with estimates and intervals but no tests:
- everything listed in v1;
- M3c − M2 (does a third Claude answer help at all);
- M3gg − M3;
- the per-1,000 benefit at each review rate for every pair of models;
- latency and actual cost for every pipeline.

## 4. Exact decision criteria

1. **p-values.**
   - Method: 10,000 resamples of whole questions (seed `validation-b3-boot`), paired across pipelines and models.
   - Each p is the share of resamples with the statistic at or beyond the null boundary: net ≤ 0; broken ≥ 1 per 100
     for C2; otherwise difference ≤ 0.
2. **Holm, within each family.**
   - Order the p-values. Reject the i-th smallest while p(i) ≤ 0.025 ÷ (m − i + 1), and stop at the first failure.
   - Primary family: m = 2. Family A: m = 6. Family B: m = 6.
3. **Each result falls into exactly one class**, using its two-sided 95% percentile interval:
   - **Supported** (for X: *cross-model better*): rejected by Holm. If its whole interval also lies below the practical
     threshold, it is reported as *supported but below the practical threshold*.
   - **Reverse** (for X: *same-model better*): the interval lies entirely below zero. This is descriptive, not a test.
   - **No practically meaningful difference:** the interval lies entirely within ± the threshold.
   - **Inconclusive:** anything else.
4. **The answer to the cross-model question, fixed now:**

| Result pattern across X1–X6 | Statement |
|---|---|
| At least one supported, none reverse | "Cross-model collaboration showed a measurable advantage over same-model collaboration, on these dimensions" |
| At least one reverse, none supported | "Same-model collaboration did as well or better" |
| X3, X4 and X6 each "no practically meaningful difference", and neither X1 nor X5 supported | "No measurable advantage of cross-model over same-model collaboration" |
| Both supported and reverse results | "Mixed: an advantage on some dimensions, a disadvantage on others" |
| Anything else | "Inconclusive" |

5. **Scope of every statement:** Claude Haiku 5.5, these two question sources, these settings. No result is called
   confirmed beyond that.
6. **Whether Gemma's value justifies its inclusion** is a product decision. The study reports what it needs: extra
   mistakes caught per 1,000 answers, per extra dollar and per extra second, for every pipeline.

## 5. Power at 3,200 questions

Power uses each family's Holm first step: 0.0125 for primary tests and 0.025 ÷ 6 for secondary ones.

**Primary and secondary A** (unchanged from v1):

| Test | Power at half the pilot's estimate (at the pilot's estimate) | Status |
|---|---|---|
| H_C1, B3 net gain | 1.00 (1.00) | adequately powered |
| H_C2, B3 safety | 1.00 (1.00) | adequately powered |
| **H_D, Gemma's increment, AUROC** | **0.69** (1.00) | powered only if the pilot's effect holds |
| S1, self-disagreement, AUROC | 0.99 (1.00) | adequately powered |
| S2, self-disagreement, log-loss | 1.00 (1.00) | adequately powered |
| S3, Gemma's increment, log-loss | 0.99 (1.00) | adequately powered |
| S4, Claude-judged correction | 0.80 (1.00) | adequately powered |
| **S5, Gemma's increment, correction** | **0.04** (0.20) | underpowered |
| S6, B3 below confidence 90 | 1.00 (1.00) | adequately powered |

**Secondary B, cross-model vs same-model.**

There is no pilot data for a third Claude answer, so each line assumes a scenario, built on the nearest quantity the
pilot measured (the proxy):
- **Detection:** a third Claude answer adds nothing beyond the first two.
- **Correction:** the third Claude answer judges as Claude's stated confidence does.

Power is shown if that whole difference holds, and if half of it does. If the two approaches are truly equal, the last
column gives the chance of showing "no practically meaningful difference".

| | Pilot proxy [95%] | Power, whole difference | Power, half of it | Chance to show no meaningful difference if truly equal | 95% interval half-width |
|---|---|---:|---:|---:|---:|
| X1, accuracy | +0.61 per 100 [−1.84, 3.35] | 0.20 | 0.04 | 0.00 | ±0.67 |
| X2, incorrect corrections | 0.61 fewer per 100 [−0.60, 1.83] | 0.91 | 0.26 | 0.82 | ±0.30 |
| X3, detection | AUROC +0.038 [−0.015, 0.093] | 1.00 | 0.54 | 0.64 | ±0.014 |
| X4, detection at equal cost | AUROC +0.046 [−0.015, 0.105] | 1.00 | 0.65 | 0.50 | ±0.015 |
| X5, accuracy at equal cost | +1.82 per 100 [−0.30, 4.26] | 1.00 | 0.72 | 0.00 | ±0.55 |
| X6, practical benefit | +11.4 per 1,000 [1.5, 23.1] | 1.00 | 0.94 | 0.91 | ±2.7 per 1,000 |

**Reading this table.**
- **Detection, X3, X4 and X6.** These can settle the cross-model question in either direction, if the scenario is
  roughly right. X6, the practical measure, is the most sensitive: 0.94 power at half the pilot's difference, and a
  0.91 chance of showing "no meaningful difference" if the two approaches are equal.
- **Correction accuracy, X1.** It cannot be settled in either direction. Only the equal-cost version, X5, has useful
  power, and only if Gemma's two-pass vote really is better.
- **Possibly optimistic.** The variability of X3 and X4 is borrowed from a nested comparison; a non-nested comparison
  may vary more, so their power could be lower. And if a third Claude answer helps a lot, the true differences, and
  the power, shrink.

## 6. Practical benefit: extra mistakes caught per 1,000 answers at identical review rates

**Pilot estimates** (exploratory, out of sample, 95% intervals):

| Comparison | Review 5% | 10% | 20% | 30% | Mean of the four (pre-specified summary) |
|---|---:|---:|---:|---:|---:|
| Gemma vs no third signal (M3 − M2) | +3.0 [−6.0, 12.3] | +18.2 [0.0, 30.5] | +3.0 [−9.1, 31.0] | +21.2 [−3.0, 46.2] | **+11.4 [1.5, 23.1]** |
| Two Gemma passes vs no third signal (M3gg − M2) | +6.1 [−3.1, 18.2] | +24.2 [6.0, 36.0] | +3.0 [−9.0, 33.4] | +30.3 [0.0, 52.1] | **+15.9 [4.6, 27.0]** |
| Claude's self-disagreement vs confidence alone (M2 − M1) | +6.1 [−11.9, 24.0] | −3.0 [−15.2, 24.2] | +30.3 [−6.0, 54.1] | +39.4 [9.1, 66.3] | **+18.2 [2.3, 32.6]** |

**Expected precision at 3,200 questions** (±, per 1,000 answers):

| Comparison | 5% | 10% | 20% | 30% | Mean |
|---|---:|---:|---:|---:|---:|
| Gemma vs no third signal | 2.2 | 3.7 | 5.0 | 6.2 | 2.7 |
| Two Gemma passes vs no third signal | 2.6 | 3.7 | 5.3 | 6.7 | 2.8 |
| Self-disagreement vs confidence alone | 4.4 | 5.0 | 7.2 | 7.0 | 3.8 |

The same table is reported for M3 − M3c (Gemma vs a third Claude answer) and M3gg − M3c (equal cost). Those are the
cross-model comparisons, and they cannot be estimated from the pilot.

## 7. Latency and cost per pipeline

**Planning values** below are simulated from the pilot's measured call times. The study reports actual values.

| Pipeline | Extra cost per answer | Extra wait per answer, median / 90th percentile |
|---|---:|---:|
| Correction, C+C+G (Gemma only when Claude's two answers differ, 17% of answers) | $0.0016 + $0.0002 | 12 s / 44 s |
| Correction, C+C+C (run C only when they differ) | $0.0016 + about $0.0003 | 11 s / 33 s |
| Detection, C+C+G (Gemma on every answer, alongside the second answer) | $0.0016 + about $0.0009 | 31 s / 79 s |
| Detection, C+C+C (run C on every answer, alongside) | $0.0016 + $0.0016 | 16 s / 32 s |
| Detection, C+C+G+G (two Gemma passes, alongside) | $0.0016 + about $0.0017 | 44 s / 113 s |

**Call times.** A Haiku call took 10 s at the median (90th percentile 29 s), and a Gemma call 29 s (90th percentile
79 s). **Gemma is cheaper per call but slower.** At equal cost, C+C+G+G is about 2.7 times slower than C+C+C at the
median.

## 8. Final budget

| | Per question | Questions | Total |
|---|---:|---:|---:|
| BIG-Bench Extra Hard | $0.01499 | 3,038 | $45.54 |
| Omni-MATH | $0.01169 | 162 | $1.89 |
| **Expected** | | 3,200 | **$47.44** |

- **Per question, by call:**
  - BIG-Bench Extra Hard: Haiku A $0.00421, B $0.00444 and C about $0.00433; Gemma passes $0.00098 and $0.00103.
  - Omni-MATH: Haiku A $0.00316, B $0.00325 and C about $0.00321; Gemma passes $0.00099 and $0.00106.
  - These come from the pilot's billing, failed attempts included. Run C is estimated as the mean of runs A and B.
- **Proposed hard cap: $75.** That is 58% above the expected cost; the pilot finished 24% above its central estimate.
  Each question reserves its worst case ($0.0653: every call at the token limit, 3 tries) only while it runs.
- **The key needs topping up.** The OpenRouter key has $1.93 left, so it needs at least $75 more before the run. This
  is your action, and it comes after a separate go-ahead.
- **Time:** about 6–12 hours, unattended. Gemma's two passes set the pace.

## 9. Missing responses

As in v1, with two additions:
- **A missing run C:** C+C+C keeps the first answer; M3c sets third = 0 and thirdMiss = 1.
- **A missing Gemma pass 2:** that pass casts no vote; M3gg sets gemma2 = 0 and gemma2Miss = 1.

## 10. Limitations

**From v1:**
- Haiku only.
- Questions mostly from BIG-Bench Extra Hard: 95% here, against the pilot's 50/50.
- The planned effects come from the same pilot that suggested the hypotheses.
- 17.5% of Haiku's answers were missing in the pilot.
- Latency is measured in a batch run.
- Public datasets.
- The same analyst explored the pilot and wrote this plan.

**New:**
- **The cross-model power rests on scenarios.** No third Claude answer exists in the pilot, so a third answer that is
  much more informative than assumed would shrink every cross-model difference, and with it the power.
- **The equal-cost match is approximate.** Two Gemma calls cost about 7% more than one Claude call in the pilot, and
  prices can change. Actual costs are reported.
- **The two-pass Gemma vote is a new rule,** pre-specified here before any validation data; it was not tested in the
  pilot.
- **Option B uses almost every fresh question:** 66 of BIG-Bench Extra Hard and none of Omni-MATH would remain for a
  Sonnet follow-up.

## 11. What approval of v2 covers

**Zero-cost preparation only:**
1. A reviewed, tested option in the generator for "V" ids. Then draw the 3,200 questions and record their hashes.
2. The 5-source profile, with the pilot's settings.
3. The crash-recovery reader applied from the start.
4. The analysis code written from this plan (all three families, every rule and model, latency and cost), tested on a
   zero-cost mock dry run.
5. Every hash recorded in FROZEN.md.

**Then a separate request:** the go-ahead and the key top-up, before the first paid call.
