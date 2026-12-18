# Addendum 1 to pre-registration v3: before the paid run

**Written on 15 Dec 2026, after freezing and before any model call.** Freezing is recorded in sections 1 to 4 of
`harness/FROZEN.md`. This addendum's sha256 is recorded there, in section 6, before any model call.

**What it does not change.** No test, threshold, verdict rule, seed or code file. The frozen analysis is unchanged.

**What it does.**
- It answers the three questions you asked before the paid run, in your words: "report the simulated false-positive
  rate under true equality, explain why the cross-model advantage verdict occurs 6% of the time at k=100%, and
  distinguish statistical superiority from commercially meaningful improvement."
- It fixes in advance, before any data, how results are read commercially (§3).

Labels as in the plan: **[measured]**, **[assumption]**, **[projection]**. Planning numbers come from
`prep-v3-addendum.json` (`prep-v3-addendum.mjs`). The empirical check comes from `NULL-CHECK-REPORT.json`
(`harness/test/null-check.mjs`).

## 1. The false-positive rate when cross-model and same-model collaboration are truly equal

**Planning simulation** [projection: every true difference set to zero; the plan's standard errors; Holm across the
six comparisons, as the analysis decides; 200,000 draws]:

| | Detection verdict | Correction verdict |
|---|---:|---:|
| False "cross-model advantage" | 0.010 | 0.011 |
| False "same-model advantage" | 0.010 | 0.012 |

- **Any false directional claim** on any of the six comparisons: 0.043. The design bound is 0.05 (0.025 per
  direction).
- **With standard errors 1.25 times larger:** unchanged (0.043). Holm controls the error rate whatever the size of
  the errors.

**Check of the frozen analysis itself** [synthetic data, zero cost]:
- 1,000 synthetic studies of 3,200 questions each, analysed by the frozen `analysis.mjs` and `frozen-parameters.json`.
- In them, Gemma's answers and Claude's third answer come from the same distribution. So accuracy (X1), broken
  answers (X2), AUROC (X3) and mistakes caught per 1,000 (X6) have a true difference of exactly zero.
- This checks the frozen bootstrap p-values, not the normal approximation of the planning simulation. That matters
  because the models are fitted by cross-validation and resampled without refitting.

| Comparison (true difference 0) | Mean estimate | One-sided p ≤ 0.025: cross-model better | same-model better | Holm claim: cross-model better | same-model better |
|---|---:|---:|---:|---:|---:|
| X1, accuracy | −0.011 | 0.023 | 0.029 | 0.007 | 0.005 |
| X2, broken answers | −0.006 | 0.022 | 0.022 | 0.007 | 0.003 |
| X3, AUROC | −0.000 | 0.014 | 0.016 | 0.002 | 0.002 |
| X6, mistakes caught per 1,000 | −0.061 | 0.027 | 0.033 | 0.008 | 0.007 |

**Any false directional claim** on X1, X2, X3 or X6 (Holm, as the analysis decides): **0.026** [95% interval 0.016 to
0.036]; detection only (X3 or X6): 0.016; correction only (X1 or X2): 0.017. The design bound is 0.05 for both
directions together.

**What this shows.**
- **False claims:** the frozen analysis made a false directional claim in 2.6% of 1,000 studies where the truth was
  "no difference". The design allows at most 5% for both directions together, so it is within the bound.
- **Calibration:** for each comparison and direction, a one-sided p of 0.025 or less should come up about 2.5% of the
  time. The highest share seen was 3.3% (X6, same-model better; 95% interval 2.2% to 4.4%). That is consistent with a
  well-calibrated test. Resampling the cross-validated models without refitting does not inflate the error rate
  measurably.
- **What these studies cannot show:** X4 and X5 set two Gemma passes against one Claude answer, so they are not null
  here. Their detection power was 99% (X4) and their correction power 68% (X5) on this synthetic data. These are not
  projections for the real study.
- **One caveat at a level no test uses:** at p ≤ 0.05, one share is above the nominal 5%: 7.0% (X6, same-model
  better). The frozen tests work at 0.025 and below, with Holm, and at those levels every share is consistent with
  nominal (table above).
- **The same studies illustrate §2 and §3.** Here two Gemma passes truly beat one Claude answer, by 0.014 AUROC on
  average (inside the ±0.02 margin). The detection verdict read "cross-model advantage" in 98.7% of the studies. Only
  27.6% also showed the advantage to be smaller than the practical margin. A real but commercially negligible edge is
  usually reported as an advantage, which is why the commercial reading in §3 is needed.

## 2. Why "cross-model advantage" comes out 6% of the time at k = 100%

**What k = 100% assumes.** A third Claude answer is exactly as good as ONE Gemma pass. The scenario still keeps the
pilot's measured extra value of a SECOND Gemma pass [assumption, from the measured +0.008 AUROC of M3gg over M3]. So
X4, which sets two Gemma passes against a third Claude answer at equal cost, has a true difference of **+0.008 AUROC**.
Every other comparison is zero in detection.

**Where the 6.3% comes from** [projection]:

| The detection verdict is "cross-model advantage" | Chance |
|---|---:|
| In all | 0.063 |
| Through X4 alone | 0.053 |
| With a false claim on X3 | 0.006 |
| With a false claim on X6 | 0.006 |

**What this means.**
- **Five of the six points are not false positives.** They detect a difference that is real in that scenario: two
  Gemma passes beat one Claude answer at equal cost.
- **But that difference is commercially negligible:** 0.008 AUROC, well inside the ±0.02 margin.
- **The study cannot show it is that small.** X4's equivalence test has almost no power, so the verdict would read
  "cross-model advantage", not "smaller than the practical margin".
- **Only about one point is a false positive,** the same rate as under full equality (§1).
- **This is why §3 separates statistical from commercial meaning.** Under §3, this outcome is reported as
  "statistically better; not shown to be commercially meaningful".

## 3. Statistical superiority against a commercially meaningful improvement

**Two different claims.**
- **Statistically superior:** the frozen test rejects "no improvement" (X ≤ 0) under Holm. The improvement is
  real, but it may be tiny.
- **Commercially meaningful:** the improvement is at least the practical margin fixed in the plan:
  - for detection, at least **5 more mistakes caught per 1,000 answers at the same review workload** (X6), or 0.02
    AUROC (X3, X4);
  - for correction, 0.5 more net corrections per 100 answers (X1, X5), or 0.5 fewer correct answers broken per 100
    (X2).

**The reading rule, fixed now before any data.** It uses only what the frozen analysis already reports: each
comparison's class and its two-sided 95% interval.

| Tier | Rule | Reported as |
|---|---|---|
| A | statistically superior, and the 95% interval's lower end lies above the margin | "a commercially meaningful improvement" |
| B | statistically superior, but the interval reaches below the margin | "statistically better; not shown to be commercially meaningful" |
| C | statistically superior and equivalent within the margin (the class "…, within the margin") | "statistically better, but smaller than the practical margin" |
| D | not statistically superior | the frozen class (equivalent, inconclusive, or same-model better) |

- The mirror image applies to same-model superiority.
- Tier A uses the unadjusted 95% interval. It is a reading of the frozen outputs, not an extra test; the formal
  decisions remain the frozen tests and verdicts.

**What the study can show on the product question (X6)** [projection; X6 true values 11.4 / 8.5 / 5.7 / 2.8 / 0 per
1,000]:

| k | 0 | 25% | 50% | 75% | 100% |
|---|---:|---:|---:|---:|---:|
| Statistically better (tiers A, B and C) | 1.00 | 1.00 | 0.95 | 0.33 | 0.006 |
| Tier A: commercially meaningful improvement shown | **1.00** | **0.73** | 0.07 | 0 | 0 |
| Tier B: better, size not shown | 0.003 | 0.27 | **0.88** | 0.33 | 0.006 |

**Cautious cases** (chance of tier A at k = 0 / 25 / 50%):
- Gemma's true benefit half the pilot's: 0.07 / 0.006 / 0.
- Standard errors 1.25 times the planned: 0.96 / 0.54 / 0.06.

**In plain terms.**
- **The study can show that Gemma catches more mistakes than asking Claude again** when it really catches about 6 or
  more extra per 1,000 answers.
- **It can show the extra is at least 5 per 1,000, with good odds, only when the true extra is about 8.5 or more**
  (0.73 at 8.5; 1.00 at 11.4). Between about 5 and 8, the likeliest result is "statistically better; not shown to be
  commercially meaningful".
- **For scale** [illustrative arithmetic]: 5 per 1,000 is 50 more mistakes caught per 10,000 answers, for the same
  human review effort.
- **A negative or inconclusive result still answers the business question.** It means that if Gemma's edge over
  asking Claude again exists, it is smaller than this study can confirm. You would know that before building around
  it.

## 4. Unchanged

Every frozen file, test, threshold, verdict rule and seed is as recorded in `harness/FROZEN.md`, sections 1 to 4. No
paid call is approved: the paid run needs your separate go-ahead and a key top-up by you.
