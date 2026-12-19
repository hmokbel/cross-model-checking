# Validation: Claude Haiku's self-check with Gemma (B3), and what Gemma adds — pre-registration DRAFT

**Status: DRAFT for approval. Nothing has been run and nothing spent.** Approval does not start any paid call. After
approval, this plan, `frozen-parameters.draft.json`, the analysis code and every harness file are hashed and recorded
before the first model call. A separate go-ahead and a raised key limit are needed before any money is spent.

Planning numbers come from `prep.mjs` / `prep.json`, which read only the finished pilot (no model call). Every pilot
figure below is the pilot's own estimate and is **exploratory**: it suggested these hypotheses, so this study uses fresh
questions.

## 0. The question this study serves

In the user's words: *"does introducing an open model provide enough additional value to justify its inclusion, or
could the paid AI achieve essentially the same result independently?"*

So every comparison below separates two contributions:

- **Claude's own:** what the paid AI achieves without an open model. That means its stated confidence, plus a second
  independent answer: the self-disagreement for detection, and Claude judging its own two answers for correction.
- **Gemma's increment:** what the open model adds on top of exactly that.

## 1. Objectives and hypotheses

**Objective 1, correction.** Does frozen B3 improve Claude Haiku's accuracy while breaking fewer than one correct
answer per 100?

**Objective 2, detection.** Does adding Gemma's disagreement improve error prediction beyond Claude's confidence and
self-disagreement combined?

| | Claude's own contribution | Gemma's increment |
|---|---|---|
| **Detection** | M1 → M2: does Claude's self-disagreement add to its stated confidence? (S1 AUROC, S2 log-loss) | M2 → M3: does Gemma's disagreement add beyond confidence and self-disagreement? (**H_D, AUROC, primary**; S3 log-loss) |
| **Correction** | Claude alone: its two answers, and its own confidence breaks ties (S4) | B3 minus Claude alone: the same two answers, with Gemma breaking ties (S5) |
| **Whole strategy** | — | **H_C:** B3 against no check, net gain above zero **and** fewer than 1 right answer broken per 100 (primary) |

**Detection models.** All three are logistic, with frozen coefficients:
- **M1:** stated confidence only.
- **M2:** M1 plus Claude's self-disagreement.
- **M3:** M2 plus Gemma's disagreement.

**AUROC is the primary detection metric, as specified.** Log-loss is evaluated alongside it as a pre-registered
secondary test, not as a replacement.

## 2. Design

### 2.1 Questions

- **Drawing.** Fresh questions drawn with the pilot's selection rule (`gen/hard.mjs`), seed
  `validation-b3-haiku-20261215`.
- **Exclusions.** Every item drawn for the pilot (`used-in-pilot.json`) and every round-4 item. Exact duplicates are
  removed before drawing.
- **Order and ids.** A stratified, fixed random order, as in the pilot; ids V0001 onward.
- **Mix.** Every remaining eligible Omni-MATH question at difficulty 6 or above (162), plus BIG-Bench Extra Hard spread
  across its eligible tasks:

| Option | Questions | BIG-Bench Extra Hard | Omni-MATH | Fresh questions left afterwards |
|---|---:|---:|---:|---|
| **A** | 1,600 | 1,438 | 162 | 1,666 BIG-Bench Extra Hard, no Omni-MATH |
| **B** | 3,200 | 3,038 | 162 | 66 BIG-Bench Extra Hard, no Omni-MATH |

### 2.2 Sources

Identical to the pilot: same models, pinned versions, endpoints, prompts, settings, retries, raw logging, outage and
sleep handling, and worst-case budget reservation.

- **Claude Haiku 5.5** (`anthropic/claude-haiku-5.5-20261007`), runs A and B.
  - Adaptive thinking, verbosity medium, up to 9,000 tokens, no tools.
  - One question per call, each in a fresh context.
- **Gemma 4 31B** (`google/gemma-4-31b-it-20260402`, deepinfra/fp8), passes 1 and 2.
  - Temperature 0.7, up to 9,000 tokens.
  - Pass 1 is used for every test; pass 2 only for a stability check.
- **Optional run C,** if approved: a third independent Haiku run with the same settings.
  - It lets Gemma be compared with simply asking Claude again.
  - There is no pilot data to size it, so it is exploratory.

**The harness.** The pilot's frozen runner, plus the crash-recovery reader prepared as "Deviation 3". That reader was
tested against the runner it replaces, gives identical results on smaller logs, and is needed because these logs will
be larger. A new profile lists only these sources. A zero-cost mock dry run is required before any paid call.

### 2.3 Units and repeated questions

- **The unit** is one readable Claude answer, the "first" answer. The other run of the same question is its "second".
  Each question gives up to two units (A checked by B, and B by A), as in the pilot's frozen B3 evaluation.
- **Repeated questions.** The two units of a question are correlated. Every interval and test therefore resamples
  whole questions.
- **No question repeats across studies.** The pilot's and round 4's items are excluded.

### 2.4 Strategies (correction)

- **B3, frozen exactly as in the pilot analysis** (`adaptive/pilot-analysis.mjs`, sha256 `309c69e2…`):
  - if the second answer is readable and differs from the first, Gemma (pass 1) is asked;
  - the second answer replaces the first only if Gemma gives it;
  - otherwise the first stands, and it is sent for review if Gemma matches neither.
- **Claude alone:**
  - the same two answers;
  - when they differ, the one with the higher stated confidence wins;
  - ties, and missing confidences, keep the first;
  - no open model is involved.
- **B3 below 90:** B3 applied only when the first answer's stated confidence is below 90.
- **Exploratory:** B3 using Gemma's pass 2; B3 below 85; with run C, a majority of Claude's three answers.

### 2.5 Detection models (frozen before any new data)

Features:
- **conf:** stated confidence ÷ 100.
- **self:** 1 if the other run is readable and differs.
- **selfMiss:** 1 if the other run is missing or unreadable.
- **gemma:** 1 if Gemma's pass 1 is readable and differs.
- **gemmaMiss:** 1 if Gemma's pass 1 is missing or unreadable.

The coefficients below were fitted once, on all 330 readable pilot Haiku answers (L2 penalty 1), and are applied
unchanged to the new questions:

| Model | Intercept | conf | self | selfMiss | gemma | gemmaMiss |
|---|---:|---:|---:|---:|---:|---:|
| M1 | 1.455827 | −3.298379 | | | | |
| M2 | 0.715762 | −2.918546 | 2.053409 | 0.299467 | | |
| M3 | −1.197988 | −1.582107 | 1.492444 | 0.280547 | 2.181347 | 0.227279 |

M1 ranks answers exactly as stated confidence does, so its AUROC does not depend on its coefficients; its log-loss
and calibration do.

### 2.6 What is reported

**Correction**, for each strategy:
- accuracy before and after;
- net errors prevented, fixed and broken per 100 answers;
- the share sent for review;
- cost per answer and per net error prevented;
- added latency;
- end-to-end accuracy, with missing answers counted wrong.

**Detection**, for each model, with 95% intervals and paired differences:
- AUROC and AUPRC;
- log-loss and Brier score;
- calibration: intercept and slope, expected calibration error over 10 equal-width bins, and a reliability table;
- errors captured, recall and precision when a person reviews the riskiest **5%, 10%, 20% and 30%** of answers (ties
  broken by a fixed hash);
- incremental cost and latency per answer: confidence is free; self-disagreement needs a second Claude answer; Gemma
  needs a Gemma call (on every answer for M3, only on disagreements for B3);
- errors captured per dollar of each increment.

## 3. Analysis

### 3.1 Inference

- **Resampling.** Question-level bootstrap, 10,000 resamples, seed `validation-b3-boot`, paired across strategies and
  models.
- **p-values.** One-sided: the share of resamples at or beyond the null boundary.
- **Intervals.** 95% percentile intervals.

### 3.2 Families and multiplicity

- **Primary family:** Holm across 2 hypotheses, at a one-sided family-wise 0.025.
  - **H_C:** B3 net > 0 **and** B3 broken < 1 per 100. Both must hold, so this is an intersection-union test with
    p = the larger of the two.
  - **H_D:** AUROC(M3) − AUROC(M2) > 0.
- **Secondary family:** Holm across 6 hypotheses, at a one-sided 0.025. All are reported regardless of the primary
  results.
  - S1: AUROC(M2) − AUROC(M1) > 0.
  - S2: log-loss(M1) − log-loss(M2) > 0.
  - S3: log-loss(M2) − log-loss(M3) > 0.
  - S4: Claude alone, net > 0.
  - S5: B3 − Claude alone, net > 0.
  - S6: B3 below 90, net > 0.
- **Exploratory, with estimates and intervals but no tests:**
  - AUPRC, Brier and calibration;
  - errors captured at each review rate;
  - AUROC(M3) − AUROC(M1);
  - the broken answers of Claude alone;
  - Gemma's pass 2;
  - results by source;
  - end-to-end accuracy;
  - the optional run C comparisons.

### 3.3 Interpretation, fixed in advance

For each of Gemma's increments, three outcomes are possible:
- **"Adds value":** its Holm-adjusted test passes.
- **"No practically meaningful added value":** the 95% upper bound falls below **0.02 AUROC** (detection) or
  **0.5 net per 100** (correction).
- **"Inconclusive":** anything else.

These thresholds are for interpretation only; they do not size the study.

Further rules:
- A log-loss result never replaces the AUROC result. If they disagree, both are reported as they are.
- No result is called confirmed beyond this population: Claude Haiku 5.5, these two sources, these settings.

### 3.4 Missing responses

- **A missing or unreadable first answer** is not a unit, under the frozen rule that no strategy fills a missing answer.
  Its rate is reported, and end-to-end accuracy (missing counted wrong) is a secondary outcome.
- **A missing second answer:** both strategies keep the first; the models see self = 0, selfMiss = 1.
- **A missing Gemma answer:** B3 keeps the first; the models see gemma = 0, gemmaMiss = 1.
- **A missing confidence:**
  - the models use 0.5;
  - it counts as below every B3 threshold;
  - Claude alone treats it as the lowest confidence;
  - a sensitivity analysis sets it to 0.
- **A question with no readable answer** contributes no unit, and its count is reported.
- **Pilot rates, for planning:**
  - 70 of 400 Haiku answers were unreadable, 53 of them empty after 3 tries;
  - among the 330 readable answers, the second answer was missing for 14 and Gemma's for 12, and 7 had no confidence.

### 3.5 Frozen before testing

All in `frozen-parameters.draft.json`:
- the seed, mix and exclusions;
- every model setting;
- B3's definition;
- the detection features and coefficients;
- the review rates and tie-break;
- the calibration bins;
- the confidence gate of 90 (and 85, exploratory);
- the safety limit;
- the families, α and Holm;
- the bootstrap settings;
- the practical thresholds;
- the planned effects;
- the budget cap;
- the stopping rule.

Nothing is tuned on the new data.

### 3.6 Stopping

- **Normal end.** The run ends when every question is complete.
- **At the cap.** If the hard cap would be passed, the run analyses the completed prefix of the fixed order and
  reports the power achieved.
- **No interim looks.** No accuracy or detection result is computed before the end; integrity checks count records
  only.

## 4. Sample size and power

**How power is estimated.**
- **Method.** A normal approximation for per-question sums. For detection, the pilot's question-bootstrap standard
  errors, scaled by the square root of the number of questions.
- **α.** The power figures use each family's Holm first step: 0.0125 for primary tests, 0.025/6 for secondary ones.
- **Planned effect.** Half the pilot's estimate, for every comparison, because the pilot's estimates were selected
  after the fact. Power at the pilot's own estimate is shown too.

| Test | What it measures | Pilot estimate [95%] | Planned effect | Questions for 80% / 90% power | Power, A: 1,600 (at the pilot effect) | Power, B: 3,200 (at the pilot effect) |
|---|---|---|---:|---:|---:|---:|
| **H_C1** | B3 net gain | +2.42 per 100 [0.60, 4.26] | +1.25 | 1,080 / 1,410 | **0.93** (1.00) | **1.00** (1.00) |
| **H_C2** | B3 safety | 0.30 broken per 100 | 0.5 broken | 700 / 920 | **0.99** (1.00) | **1.00** (1.00) |
| **H_D** | Gemma's increment, AUROC | +0.038 [−0.015, 0.093] | +0.019 | 4,030 / 5,260 | 0.38 (**0.95**) | 0.69 (**1.00**) |
| S1 | Self-disagreement, AUROC | +0.063 [0.015, 0.116] | +0.031 | 1,680 / 2,130 | 0.78 (1.00) | **0.99** (1.00) |
| S2 | Self-disagreement, log-loss | +0.066 [0.027, 0.106] | +0.033 | 900 / 1,140 | **0.98** (1.00) | **1.00** (1.00) |
| S3 | Gemma's increment, log-loss | +0.067 [0.015, 0.119] | +0.034 | 1,510 / 1,910 | **0.83** (1.00) | **0.99** (1.00) |
| S4 | Claude alone, net gain | +1.82 per 100 [0.00, 3.67] | +0.91 | 3,190 / 4,050 | 0.43 (0.99) | **0.80** (1.00) |
| S5 | Gemma's increment, correction | +0.61 per 100 [−1.84, 3.35] | +0.30 | over 20,000 | 0.02 (0.08) | 0.04 (0.20) |
| S6 | B3 below confidence 90 | +2.42 per 100 | +1.25 | 1,380 / 1,750 | **0.87** (1.00) | **1.00** (1.00) |

**Bold** marks power of at least 0.80. What that means for each option:
- **Option A.** H_C, S2, S3 and S6 are adequately powered. H_D, S1 and S4 are powered only if the pilot's effect holds.
  S5 is underpowered.
- **Option B.** H_C, S1, S2, S3, S4 and S6 are adequately powered. H_D is powered only if the pilot's effect holds
  (0.69 at half). S5 is underpowered.
- **Correction objective (H_C, both parts):** power at least 0.92 with A and 0.999 with B.
- **If B3's true gain is smaller:** at +1.0 per 100, power is 0.78 (A) and 0.98 (B); at +0.75, 0.50 (A) and 0.83 (B).

**Can it show Gemma adds nothing meaningful?** If Gemma truly adds nothing, this is the chance that the study shows its
increment is below the practical threshold:

| | Option A | Option B |
|---|---:|---:|
| Detection (AUROC below 0.02) | 0.53 | 0.82 |
| Correction (below 0.5 per 100) | 0.18 | 0.31 |

The 95% interval for Gemma's AUROC increment would be about ±0.019 wide with A and ±0.014 with B.

**What this means for the fundamental question.**
- **B3 as a whole:** both options can settle whether it helps, safely.
- **Detection:** only option B has a fair chance of settling Gemma's increment in either direction. Showing the
  smallest increment worth having (0.02 AUROC) with 80% power would need about 4,000 questions, more than the fresh
  pool (3,266).
- **Correction:** whether Gemma corrects more errors than Claude judging its own two answers **cannot be settled with
  any available set of hard questions**. The pilot's increment is +0.61 [−1.84, 3.35] per 100. If the open model's
  value is real, the evidence for it will have to come from detection.

## 5. Cost, time and budget

**Expected cost.** From every billed attempt in the pilot, failed attempts included: Haiku run A $0.00369, run B
$0.00385, Gemma pass 1 $0.00098 and pass 2 $0.00105 per question, so **$0.00957 per question**. Run C would add
$0.00377.

| | Expected | Proposed hard cap | With run C: expected / cap |
|---|---:|---:|---:|
| **A**, 1,600 questions | $15.31 | $25 | $21.34 / $35 |
| **B**, 3,200 questions | $30.62 | $50 | $42.68 / $70 |

**Before a run.** Each question reserves its worst case ($0.051) only while it is running. The OpenRouter key has $1.93
left under its $25 limit, so its limit must be raised, or a new key issued, before any run.

**Time.** About 3–6 hours for A and 6–12 hours for B, unattended. From the pilot, Haiku's median call took 10 s and
Gemma's 29 s, and empty replies are retried up to 3 times.

**What each signal costs in use** (pilot, per Claude answer):

| Signal | Extra cost | Extra wait |
|---|---|---|
| Stated confidence | nothing | nothing |
| A second Claude answer (self-disagreement, B3, Claude alone) | $0.0016 | median 10 s (90th percentile 29 s) |
| Gemma on every answer (M3) | $0.0008 | median 29 s (90th percentile 69 s), in parallel with the second answer |
| Gemma only when Claude's two answers differ (B3; 17% of answers) | $0.0002 | |

## 6. Limitations

- **Narrow scope.** Haiku 5.5 only, one open model (Gemma 4 31B), and one tiebreak rule. Nothing here transfers to
  Sonnet or other paid AIs without a further study.
- **A different question mix.** Mostly BIG-Bench Extra Hard (90% in A, 95% in B), against the pilot's 50/50. Omni-MATH
  is exhausted after this study, and option B leaves almost no fresh hard questions for a Sonnet follow-up.
- **The primary detection test is underpowered** if Gemma's real effect is half the pilot's: 0.38 with A, 0.69 with B.
  An inconclusive result is likely under A.
- **Gemma's correction increment over Claude alone cannot be resolved** at any feasible size.
- **Planned effects** come from the same pilot that suggested the hypotheses. Real effects may be smaller.
- **Frozen detection coefficients** were fitted on 330 answers. A shift in base error rate would worsen calibration and
  log-loss for every model; AUROC depends on the relative weights. A refit by cross-validation within the new data is
  reported, as exploratory.
- **The 9,000-token limit is kept** for comparability. In the pilot, 17.5% of Haiku answers were missing, so the units
  are answerable questions; end-to-end accuracy is reported.
- **The study pairs answers.** Each answer is checked by the other run of the same question. A product would have one
  first answer; this is equivalent in expectation, and clustering is handled.
- **Claude alone** means confidence as the judge. A third Claude answer is only in the optional run C.
- **Latency** is measured in a batch run with shared rate limits, not in a live product.
- **Public datasets** may be memorised; only exact answers are graded; the cost of human review is not measured.
- **The same analyst** explored the pilot and drafted this plan. Fresh questions and frozen code and thresholds are the
  safeguards; the plan should be reviewed before it is frozen.

## 7. What approval covers, and what happens next

**Approval of this plan covers:**
- the design;
- the hypotheses and families;
- the frozen thresholds;
- **option A or B**, with or without run C;
- the budget cap.

It authorises **zero-cost preparation only**:
1. A reviewed, tested generator option for "V" ids. Then draw the questions with the frozen seed and exclusions, and
   record their hashes.
2. A "validation-b3" profile with only these sources and the same settings.
3. The crash-recovery reader applied from the start.
4. The analysis code, written from this plan and tested on a zero-cost mock dry run.
5. Every hash recorded in FROZEN.md.
6. A request for the go-ahead, and for the key limit, before the first paid call.

## Appendix: pilot planning numbers (Haiku, out-of-fold, exploratory)

| Model | AUROC | AUPRC | Brier | Calibration slope / intercept | ECE | Errors caught reviewing 5% / 10% / 20% / 30% (of 90) |
|---|---:|---:|---:|---:|---:|---:|
| M1 | 0.736 | 0.524 | 0.174 | 1.52 / 0.49 | 0.070 | 12 / 24 / 37 / 46 |
| M2 | 0.799 | 0.644 | 0.147 | 1.20 / 0.19 | 0.043 | 14 / 23 / 47 / 59 |
| M3 | 0.837 | 0.737 | 0.121 | 1.05 / 0.02 | 0.017 | 15 / 29 / 48 / 66 |

**How these were measured.** 10-fold cross-validation grouped by question, with 2,000 question resamples for the
intervals.

**What they show.**
- B3's net gain for Haiku was +2.42 per 100 (exploratory analysis, `explore-b3.md`), with 0.30 broken.
- Claude alone broke 0.91 right answers per 100, against B3's 0.30. That difference is exploratory and too small to
  test here.
