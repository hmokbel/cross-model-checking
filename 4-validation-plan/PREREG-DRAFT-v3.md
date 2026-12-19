# Pre-registration DRAFT v3: Claude Haiku, B3, Gemma's added value, and cross-model vs same-model collaboration

**Status: DRAFT v3, the final plan for review before freezing.** Approved so far, in the user's words: "Approve
zero-cost preparation only." and "No paid API calls, additional credits or spending authorised."

**Your choice before freezing (15 Dec 2026),** in your words: "Choose the practical measure in §12 for the overall
detection verdict, while retaining all other pre-registered statistical comparisons. Require formal equivalence
within ±5 mistakes per 1,000 before claiming no practically meaningful detection advantage. Keep correction and
detection verdicts separate. Report results at each individual review rate as well as their average." This draft
applies it (§4, §5, §8).

- **Nothing has been run against a real model and nothing has been spent.** The mock dry run (§10) used a local mock
  provider on this computer and a mock question seed.
- **v1 (`PREREG-DRAFT.md`) and v2 (`PREREG-DRAFT-v2.md`) are kept unchanged**, as are every pilot and exploratory
  result. Their hashes were checked when this draft was filed.
- **Freezing** happens only when v3 is approved (§12).
- **A separate go-ahead, and a key top-up by you, are needed before any money is spent.**

**How numbers are labelled.**
- **[measured]**: computed from the pilot's data (exploratory, 330 Haiku answers on 172 questions).
- **[assumption]**: a scenario, not observed.
- **[projection]**: arithmetic combining measured values and assumptions.

Numbers without a label are design decisions, not evidence. Planning numbers come from `prep-v3.json` (written by
`prep-v3.mjs`, which reads `prep.json` and `prep-v2.json` unchanged). The parameters to be frozen are in
`frozen-parameters.draft-v3.json`.

## What changed from v2

1. **Power when a third Claude answer delivers 0, 25, 50, 75 or 100% of Gemma's measured detection benefit**, with
   sensitivity analyses (§5).
2. **Symmetric decisions.** Cross-model superiority, same-model superiority and equivalence (two one-sided tests) are
   each tested, each with its own Holm (§4). This replaces v2's descriptive "reverse" class and its unadjusted
   interval rule for "no practically meaningful difference".
3. **Two separate verdicts, as you chose:** one for detection (X3, X4, X6), one for correction (X1, X2, X5).
   - "No practically meaningful detection advantage" needs formal equivalence on X6, within ±5 mistakes caught per
     1,000 answers.
   - The chances of each verdict are projected by k (§5).
4. **Why equal-cost accuracy (X5) has much more power than ordinary accuracy (X1)**, from the pilot's counts (§6).
5. **Results by benchmark, task, difficulty and answer type**, with whole questions resampled (§7).
6. **Predefined rules for missing answers, retries, latency and actual cost** (§8). Every review rate is reported with
   its own interval, as well as the average.
7. **The code, written and tested before any data:**
   - a draw script (`draw.mjs`);
   - the harness copy (`harness/`);
   - the full analysis (`analysis.mjs`);
   - a mock dry run that exercises all of them end to end (§10).
8. **Analysis outputs v1 listed but the code did not yet produce:** calibration, precision at each review rate, every
   pair of models at each review rate, and the missing-confidence sensitivity.

**Unchanged from v2:**
- the design: 3,200 questions; Haiku runs A, B and C; Gemma passes 1 and 2;
- the hypotheses X1–X6 and their margins;
- the primary family and family A;
- the frozen M1–M3 coefficients, the review rates and the seeds;
- the budget: $47.44 expected, $75 hard cap.

## 0. The questions

- **The thesis question:** "does introducing an open model provide enough additional value to justify its inclusion,
  or could the paid AI achieve essentially the same result independently?"
- **The current priority:** "whether cross-model collaboration actually provides a measurable advantage over
  same-model collaboration."

## 1. Design (unchanged)

- **Questions.** 3,200 fresh questions, drawn by `draw.mjs` with the pilot's generator (`gen/hard.mjs`, unchanged),
  seed `validation-b3-haiku-20261215`.
  - 3,038 from BIG-Bench Extra Hard, as evenly as each of its 18 eligible tasks allows. 162 from Omni-MATH, every
    eligible problem at difficulty 6 or above.
  - Every item used by round 4 or the pilot is excluded.
  - Fixed stratified random order; ids V0001 onward.
  - `draw.mjs` refuses the plan's seed until the plan is frozen.
- **Calls per question,** all independent, with the pilot's settings and pinned versions: Claude Haiku 5.5 runs A, B
  and C; Gemma 4 31B passes 1 and 2.
- **Units.** A readable answer from run A or B is a "first" answer. The other of A and B is its "second"; run C is its
  "third". Up to 2 units per question, so all inference resamples whole questions.

## 2. What is compared (unchanged)

| Pipeline | Extra calls per first answer | Correction rule | Detection model |
|---|---|---|---|
| Claude, confidence only | none | none | M1: confidence |
| C+C | a second Claude answer | **Claude-judged**: the higher stated confidence wins | M2: + self-disagreement |
| **C+C+G** (cross-model) | + Gemma pass 1 | **B3**, frozen: replace with the second answer only if Gemma gives it | M3: + Gemma disagrees |
| **C+C+C** (same-model) | + Claude run C | replace with the second only if run C gives it (a majority of three; ties keep the first) | M3c: + run C disagrees |
| **C+C+G+G** (cross-model at the third Claude answer's cost) | + Gemma passes 1 and 2 | the two Gemma passes vote; replace if more give the second than the first | M3gg: M3 + Gemma pass 2 disagrees |

## 3. Hypotheses and families (unchanged)

- **Primary** (Holm, m = 2):
  - **H_C:** B3 net errors prevented per 100 > 0 **and** B3 broken < 1 per 100. Both must hold, so p is the larger
    of the two.
  - **H_D:** AUROC(M3) − AUROC(M2) > 0, with v1's frozen coefficients. AUROC stays the primary detection metric;
    log-loss is a secondary test, not a replacement.
- **Family A** (Holm, m = 6), Claude's own contribution and Gemma's increment:
  - S1: AUROC(M2) − AUROC(M1).
  - S2: log-loss(M1) − log-loss(M2).
  - S3: log-loss(M2) − log-loss(M3).
  - S4: Claude-judged net.
  - S5: B3 − Claude-judged net.
  - S6: B3 below confidence 90, net.
- **Family B,** cross-model vs same-model. Each X is signed so that a positive value favours cross-model:

| | Dimension | Statistic | Margin |
|---|---|---|---|
| X1 | Accuracy | net(C+C+G) − net(C+C+C), per 100 answers | 0.5 |
| X2 | Incorrect corrections | broken(C+C+C) − broken(C+C+G), per 100 | 0.5 |
| X3 | Error detection | AUROC(M3) − AUROC(M3c), out of fold | 0.02 |
| X4 | Error detection, equal cost | AUROC(M3gg) − AUROC(M3c) | 0.02 |
| X5 | Accuracy, equal cost | net(C+C+G+G) − net(C+C+C), per 100 | 0.5 |
| X6 | Practical benefit | extra mistakes caught per 1,000 answers at the same review workload, M3 − M3c: tested on the mean over the 5/10/20/30% review rates; each rate also reported with its own interval | 5 |

**Exploratory** (estimates and intervals, no tests). Everything listed in v1 and v2, now all produced by the code:
- AUPRC, Brier and calibration;
- errors caught and precision at each review rate;
- every pair of models at each review rate;
- AUROC(M3) − AUROC(M1) and log-loss(M1) − log-loss(M3);
- broken answers of Claude-judged and of C+C+C;
- M3c − M2 (a third Claude answer against none) and M3gg − M3 (a second Gemma pass);
- the missing-confidence sensitivity;
- latency and actual cost per pipeline.

## 4. Decision criteria (revised: symmetric, with equivalence tests)

1. **p-values.**
   - Method: 10,000 resamples of whole questions (seed `validation-b3-boot`), stratified by stratum (BIG-Bench Extra
     Hard task, Omni-MATH difficulty), paired across every pipeline and model.
   - Each p is the share of resamples at or beyond the null boundary.
2. **Primary family and family A: unchanged.** Holm at a one-sided family-wise 0.025.
3. **Family B: three claim types for every comparison, each with its own Holm across X1–X6** at a one-sided
   family-wise 0.025:

| Claim | Null hypothesis | p |
|---|---|---|
| Cross-model better | X ≤ 0 | the share of resamples with X ≤ 0 |
| Same-model better | X ≥ 0 | the share with X ≥ 0 |
| Equivalent within ± margin (two one-sided tests) | \|X\| ≥ margin | the larger of the shares with X ≥ +margin and X ≤ −margin |

4. **Symmetry.**
   - Cross-model and same-model superiority get the same α, the same family and the same procedure, so neither
     direction is favoured. Together they form a two-sided test at 0.05.
   - Error bounds: at most 0.025 for each claim type, and at most 0.075 across the three combined (union bound).
5. **Each comparison gets exactly one class:**
   - *cross-model better*;
   - *same-model better*;
   - *cross-model better, within the margin*: a real difference smaller than the margin; the mirror image applies to
     *same-model better, within the margin*;
   - *equivalent within the margin*;
   - *inconclusive*.

   Two-sided 95% intervals are reported for every estimate.
6. **Two verdicts, fixed now as you chose: one for detection, one for correction.** Each uses only its own
   comparisons:

| Verdict | Comparisons | "No practically meaningful advantage" needs |
|---|---|---|
| Detection | X3, X4, X6 | X6 formally equivalent within ±5 mistakes caught per 1,000 answers (two one-sided tests, Holm), and no directional claim on X3, X4 or X6 |
| Correction | X1, X2, X5 | X1 formally equivalent within ±0.5 net corrections per 100 answers (two one-sided tests, Holm), and no directional claim on X1, X2 or X5 |

   Within each verdict:

| Result pattern | Statement |
|---|---|
| At least one cross-model better and at least one same-model better | "Mixed" |
| At least one cross-model better, none same-model better | "Cross-model advantage". If every such comparison is also equivalent within its margin: "cross-model advantage, smaller than the practical margin" |
| At least one same-model better, none cross-model better | "Same-model advantage", with the same qualifier |
| No directional claim, and the verdict's practical measure equivalent within its margin | "No practically meaningful advantage" |
| Anything else | "Inconclusive" |

   - **Every other pre-registered comparison is kept** and reported with its own class, X3 and X4 included.
   - **Multiplicity is unchanged:** Holm across all six comparisons for each claim type. Splitting the verdict does
     not loosen error control.
   - **The detection verdict answers the product question:** at the same review workload, how many more AI mistakes
     can a cross-model checker catch than by simply asking Claude again (X6)?
7. **The correction verdict can hardly reach "no practically meaningful advantage".** Equivalence on X1 has a
   projected chance of about 0 at this size [projection]. This is a stated limitation, not hidden by the rule.
8. **What the stricter equivalence test costs** [projection]. v2's "no practically meaningful difference" used an
   unadjusted 95% interval. v3's two one-sided tests use Holm across six comparisons, which is stricter. If the two
   approaches are truly equal, the chance of showing equivalence falls:
   - X6: from 0.91 to 0.69;
   - X3: from 0.64 to 0.19.
9. **Scope.** Every statement covers Claude Haiku 5.5, these two question sources and these settings. Whether Gemma's
   value justifies its inclusion is your product decision. The study reports what you need for it (§8).

## 5. Power when a third Claude answer delivers k of Gemma's benefit

**Measured inputs** [measured, out of fold, 95% intervals]:
- Gemma's increment beyond confidence and self-disagreement, AUROC(M3) − AUROC(M2): +0.038 [−0.015, 0.093].
- Two Gemma passes, AUROC(M3gg) − AUROC(M2): +0.046 [−0.015, 0.105].
- Extra mistakes caught per 1,000 answers, M3 − M2, mean of the four review rates: +11.4 [1.5, 23.1].

**The scenario** [assumption]. The pilot has no third Claude answer, so how much a third Claude answer helps is
unknown. Call the share of Gemma's measured benefit it delivers **k**. At k = 0 it adds nothing; at k = 100% it
matches Gemma.

**Method** [projection]:
- the true cross-model difference = (1 − k) × Gemma's measured benefit;
- the variability comes from the pilot, scaled to 3,200 questions;
- the threshold is α = 0.025 ÷ 6 per claim, Holm's first step, so these powers are a lower bound.

The chance of a false "same-model better" claim is at most 0.004 in every column below.

**Detection** [projection]:

| | k = 0 | 25% | 50% | 75% | 100% |
|---|---:|---:|---:|---:|---:|
| **X3, AUROC M3 − M3c**: true difference | 0.038 | 0.029 | 0.019 | 0.010 | 0 |
| chance of "cross-model better" | 1.00 | **0.93** | **0.54** | 0.10 | 0.004 |
| chance of "equivalent" | 0 | 0 | 0.005 | 0.08 | 0.19 |
| **X4, AUROC M3gg − M3c (equal cost)**: true difference | 0.046 | 0.036 | 0.027 | 0.017 | 0.008 |
| chance of "cross-model better" | 1.00 | **0.98** | **0.82** | 0.36 | 0.05 |
| chance of "equivalent" | 0 | 0 | 0 | 0 | 0 |
| **X6, extra mistakes caught per 1,000**: true difference | 11.4 | 8.5 | 5.7 | 2.8 | 0 |
| chance of "cross-model better" | 1.00 | **1.00** | **0.94** | 0.29 | 0.004 |
| chance of "equivalent" | 0 | 0 | 0.001 | 0.14 | **0.69** |

X4 never reaches "equivalent". At k = 100% the scenario still leaves the two Gemma passes their measured edge over one
pass (0.008), and that is too close to the margin.

**Sensitivity: chance of "cross-model better" by k** (0 / 25 / 50 / 75%) [projection]:

| Scenario | X3 | X4 | X6 |
|---|---|---|---|
| As above | 1.00 / 0.93 / 0.54 / 0.10 | 1.00 / 0.98 / 0.82 / 0.36 | 1.00 / 1.00 / 0.94 / 0.29 |
| Gemma's true benefit is half the pilot's | 0.54 / 0.28 / 0.10 / 0.03 | 0.65 / 0.40 / 0.19 / 0.07 | 0.94 / 0.68 / 0.29 / 0.06 |
| Standard errors 1.25 times the planned | 0.96 / 0.75 / 0.33 / 0.06 | 0.99 / 0.88 / 0.58 / 0.21 | 1.00 / 0.99 / 0.75 / 0.16 |
| Standard errors 1.5 times the planned | 0.85 / 0.54 / 0.21 / 0.04 | 0.92 / 0.71 / 0.39 / 0.13 | 1.00 / 0.94 / 0.55 / 0.11 |

At k = 100%, equivalence on X6 has a 0.69 chance as planned, 0.23 with standard errors 1.25 times larger, and 0 at 1.5
times. On X3 it is 0.19, then 0.

**Correction,** under the same idea [assumption]: C+C+C judged by run C recovers k of B3's measured advantage over
Claude-judged. Chance of "cross-model better" [projection]:

| | k = 0 | 25% | 50% | 75% | 100% |
|---|---:|---:|---:|---:|---:|
| X1, accuracy (true difference 0.61 → 0 per 100) | 0.20 | 0.10 | 0.04 | 0.01 | 0.004 |
| X2, incorrect corrections (0.61 → 0 per 100) | 0.91 | 0.64 | 0.26 | 0.05 | 0.004 |
| X5, accuracy at equal cost (1.82 → 1.21 per 100) | 1.00 | 1.00 | 1.00 | 0.99 | 0.95 |
| X5, if the second Gemma pass adds nothing (0.61 → 0) | 0.31 | 0.15 | 0.06 | 0.02 | 0.004 |

Equivalence on X1 and X5 has no chance at this size. On X2 it reaches 0.49 at k = 100%.

**The chances of each verdict** [projection]:
- **Method:** a simulation of the six statistics, with Holm across all six for each claim type, decided exactly as
  the analysis decides (`prep-v3-verdicts.mjs`, 100,000 draws per cell).
- **Assumed correlations:** 0.7 among the detection statistics, 0.5 among the correction ones [assumption: the pilot
  cannot estimate them]. With 0.4 or 0.9 among the detection statistics, every detection chance below moves by at
  most 0.07.

**Detection verdict** [projection]:

| | k = 0 | 25% | 50% | 75% | 100% | All six truly equal |
|---|---:|---:|---:|---:|---:|---:|
| Cross-model advantage | 1.00 | 1.00 | **0.96** | 0.47 | 0.06 | 0.01 |
| No practically meaningful advantage | 0 | 0 | 0 | 0.14 | **0.69** | **0.71** |
| Inconclusive | 0 | 0 | 0.04 | 0.38 | 0.24 | 0.27 |
| Same-model advantage, or mixed | 0 | 0 | 0 | 0 | 0.01 | 0.01 |

How robust the detection verdict is (k = 0 / 25 / 50 / 75 / 100%) [projection]:

| Scenario | Cross-model advantage | No practically meaningful advantage |
|---|---|---|
| As planned | 1.00 / 1.00 / 0.96 / 0.47 / 0.06 | 0 / 0 / 0 / 0.14 / 0.69 |
| Gemma's true benefit is half the pilot's | 0.96 / 0.77 / 0.39 / 0.12 / 0.02 | 0 / 0.02 / 0.15 / 0.48 / 0.71 |
| Standard errors 1.25 times the planned | 1.00 / 0.99 / 0.83 / 0.30 / 0.04 | 0 / 0 / 0 / 0.06 / 0.22 |

**Correction verdict:** the chance of "cross-model advantage"; nearly all the rest is "inconclusive" [projection]:

| Scenario | k = 0 | 25% | 50% | 75% | 100% |
|---|---:|---:|---:|---:|---:|
| As planned (the pilot's correction differences hold) | 1.00 | 1.00 | 1.00 | 0.99 | 0.95 |
| The second Gemma pass adds nothing | 0.95 | 0.75 | 0.37 | 0.08 | 0.01 |
| The pilot's correction differences are half as large | 0.82 | 0.73 | 0.60 | 0.44 | 0.32 |
| Both | 0.39 | 0.22 | 0.10 | 0.04 | 0.01 |

The "as planned" row rests on pilot differences of 2 to 4 answers out of 330 (§6). Read the "both" row as the cautious
case.

**Primary and family A** (unchanged from v1) [projection]. Power at half the pilot's estimate:

| Test | Power |
|---|---:|
| H_C1, H_C2 | 1.00 each |
| **H_D** | **0.69** |
| S1 | 0.99 |
| S2 | 1.00 |
| S3 | 0.99 |
| S4 | 0.80 |
| **S5** | **0.04** |
| S6 | 1.00 |

**What this means.**
- **Detection, the product question.**
  - **If a third Claude answer recovers at most half of Gemma's benefit,** the detection verdict will very likely be
    "cross-model advantage" (0.96 to 1.00).
  - **At three quarters,** it is roughly even between "cross-model advantage" (0.47) and "inconclusive" (0.38).
    "No practically meaningful advantage" has 0.14, which would then be correct: the true difference of 2.8 per 1,000
    lies inside the ±5 margin.
  - **If asking Claude again is as good as Gemma,** the likeliest verdict is "no practically meaningful advantage"
    (0.69 to 0.71). An "advantage" verdict either way has at most 0.07.
  - **The weak point:** if the standard errors are 1.25 times the planned, the chance of "no practically meaningful
    advantage" falls to 0.22.
- **Correction.**
  - It shows a cross-model advantage only if the pilot's small differences are real. Otherwise it is mostly
    inconclusive.
  - It cannot conclude "no practically meaningful advantage" at this size.
- **AUROC equivalence (X3, X4) is still tested and reported** for each comparison, but the detection verdict no
  longer depends on it. Proving equivalence in AUROC within ±0.02 would need more fresh questions than the pool has
  (3,266).

## 6. Why X5 has much more power than X1

**The pilot's counts** [measured: Haiku, 330 first answers]. Claude-judged is the planning stand-in for C+C+C
[assumption].

| Rule | Fixed | Broken | Net | Net per 100 |
|---|---:|---:|---:|---:|
| Claude-judged (higher confidence wins) | 9 | 3 | 6 | 1.82 |
| B3 (one Gemma pass judges) | 9 | 1 | 8 | 2.42 |
| Two Gemma passes vote | 12 | 0 | 12 | 3.64 |

**Three reasons.**
- **A 3 times larger effect.** X1's planning difference is B3 minus Claude-judged: 2 answers of 330, or 0.61 per 100.
  X5's is the two-pass vote minus Claude-judged: 6 answers, or 1.82 per 100.
- **A 1.2 times smaller spread.** The per-question standard deviation is 17.8 for X1 and 14.8 for X5 [measured]. The
  two-pass vote broke no correct answer, so fewer answers move in the wrong direction and the difference varies less.
- **Together:** a standardized effect of 0.123 against 0.034, 3.6 times larger [projection]. The questions needed for
  the same power scale with its inverse square, so X5 needs about 13 times fewer.

**Why this is not a finding.** X5's advantage rests on **4 more net answers** in the pilot: the vote's net 12 against
B3's 8, from 3 more fixes and 1 fewer break. Its 95% interval against Claude-judged is [−0.30, 4.26] per 100
[measured].
- If the second Gemma pass really adds nothing, X5's power falls to 0.31 (last row of the correction table).
- The two-pass vote is a new rule, set here before any validation data.

## 7. Results by benchmark, task, difficulty and answer type

**What is reported** (descriptive, not tested; no subgroup result changes a conclusion):
- **Groups:**
  - BIG-Bench Extra Hard (all tasks), and Omni-MATH;
  - each of the 18 BIG-Bench Extra Hard tasks;
  - Omni-MATH difficulty 6–6.5, 7–7.5 and 8–9.5;
  - answer type: numeric, option letter, single word.
- **Statistics per group:**
  - accuracy before correction;
  - B3 net and broken; C+C+C net and broken; Claude-judged net;
  - H_D, X3 and X6.

**Correlated questions.**
- Every interval resamples whole questions. The two first answers of a question, and every call on it, move together.
- Subgroup intervals use the same stratified resamples, restricted to the subgroup's questions (the first 2,000). They
  are shown only for subgroups of 20 or more questions.
- **Sensitivity, generalising beyond these tasks:** a two-level bootstrap resamples strata, then questions within
  them (seed `validation-b3-boot-two-level`), for B3 net, H_D, X3 and X6.
- **Source-balanced summary:** BIG-Bench Extra Hard is 95% of the questions, so a summary weighting the two
  benchmarks equally is reported next to the pooled one.

**Expected sizes** [projection: pool counts (measured) × the pilot's answers per question (1.65) and error rates
(BIG-Bench Extra Hard 35%, Omni-MATH 21%), measured on a different question mix]:

| Group | Questions | First answers | Mistakes |
|---|---:|---:|---:|
| BIG-Bench Extra Hard, all tasks | 3,038 | 5,013 | 1,735 |
| Omni-MATH | 162 | 267 | 55 |
| A typical BIG-Bench Extra Hard task (14 of the 18) | 189–190 | 312–314 | 108–109 |
| BBEH spatial reasoning | 128 | 211 | 73 |
| BBEH disambiguation QA | 115 | 190 | 66 |
| BBEH word sorting | 95 | 157 | 54 |
| BBEH linguini | 44 | 73 | 25 |

**What these sizes allow.**
- Per task (about 190 questions), only large differences show; the intervals are wide.
- Omni-MATH, with about 55 mistakes, can only show the direction of an effect, not its size.

## 8. Missing answers, retries, latency and actual cost: the predefined rules

**Missing answers.**
- **Questions used:** only those complete for every source and pass. Question-major mode finishes every question it
  starts.
- **Units:** an unavailable first answer (no reply after the allowed tries) or an unreadable one is not a unit. Its
  rate is reported per call (Claude runs A, B and C; Gemma passes 1 and 2).
- **A missing second answer:** self = 0 and selfMiss = 1; every correction strategy keeps the first answer.
- **A missing or unreadable judge** (Gemma pass 1 for B3, run C for C+C+C, either pass in the two-pass vote): it casts
  no vote. The first answer is kept and, where the strategy flags disagreements for review, flagged.
- **Detection features:** gemma, third or gemma2 = 0, and the matching Miss indicator = 1.
- **A missing stated confidence:** 0.5 for the models (frozen in v1), with a sensitivity analysis that sets it to 0.
- **End to end:** accuracy over every first-answer slot (2 per question), with missing and unreadable answers counted
  wrong: no check, after B3, after C+C+C.

**Retries.**
- **Policy:** the runner's, unchanged from the pilot. Up to 3 billed tries are reserved per call. It retries after a
  rate limit, an empty reply or a dropped stream. A call that fails every try is unavailable.
- **Answers:** a retry never replaces a completed answer. The first complete answer is the one used.
- **Cost:** every billed attempt counts toward a pipeline's actual cost, retries and failed attempts included.
- **Local outages:** attempts cut off by this computer sleeping or losing its network are billed, but they are not a
  property of any pipeline. Their cost is reported separately, outside pipeline costs and latency.

**Latency.**
- **Per call:** wall clock from the first attempt's start to the last attempt's end, minus time in local outages.
  Retry waits are included.
- **Correction pipelines are sequential.** The second Claude answer comes first, then the judge, only when the first
  two answers differ:
  - C+C+G: plus Gemma pass 1;
  - C+C+C: plus run C;
  - C+C+G+G: plus the slower of the two Gemma passes, which run in parallel.
- **Detection pipelines run in parallel:**
  - M2: the second Claude answer;
  - M3: the slower of it and Gemma pass 1;
  - M3c: the slower of it and run C;
  - M3gg: the slowest of the three calls.
- **Reported:** the median, 90th percentile and mean per first answer. The first answer's own time is common to every
  pipeline and is left out.

**Actual cost.**
- **Per pipeline:** the mean billed USD per first answer, counting the calls each pipeline uses. The study makes every
  call for every question, so a pipeline that calls its judge only on disagreement is charged for the judge only
  where the first two answers differ.
- **Equal cost:**
  - X4 and X5 set two Gemma passes against one Claude answer. This rests on the pilot's measured prices: one Haiku
    answer cost as much as 1.88 Gemma calls, so two passes cost about 1.06 Claude answers.
  - The ratio actually measured is reported.
  - X4 and X5 are not redefined if the measured ratio differs.
- **Value:**
  - extra mistakes caught per 1,000 answers at each review rate (5, 10, 20 and 30% of answers reviewed), each with its
    own 95% interval, and the mean of the four (X6 is tested on the mean);
  - the same per extra dollar and per extra second;
  - for Gemma against a third Claude answer, for two Gemma passes against a third Claude answer (equal cost), and for
    Gemma against no third signal.

**How these enter the conclusions.** They are descriptive. They never change a test's result.

## 9. Budget (unchanged from v2; NOT authorised)

| | Per question | Questions | Total |
|---|---:|---:|---:|
| BIG-Bench Extra Hard | $0.01499 | 3,038 | $45.54 |
| Omni-MATH | $0.01169 | 162 | $1.89 |
| **Expected** [projection from the pilot's billing] | | 3,200 | **$47.44** |

- **Proposed hard cap: $75.** Each question reserves its worst case only while it runs, so the cap can only stop the
  run between questions.
- **The key has $1.93 left.** It would need at least $75 more, topped up by you, and only after a separate go-ahead.
- **Time:** about 6–12 hours, unattended.

## 10. Mock dry run (zero cost)

**Result: all 32 checks passed, on the same 19 code files whose hashes the parameters record.** The report is
`harness/test/out/dry-2026-12-15T18-13-55-262Z/DRY-RUN-REPORT.json`, copied to the results folder.
- Nothing went to a real provider: every request went to a mock server on this computer.
- No API key was read, and nothing was spent.
- The mock's numbers test the code; they are not results.

**What it did.**
1. **Questions.** `draw.mjs` drew 40 questions with the mock seed `validation-b3-dryrun-mock`: 4 Omni-MATH, and 36
   BIG-Bench Extra Hard, two from each of the 18 eligible tasks. None had been used before. The plan's seed was never
   used.
2. **The run.** The validation profile ran against the mock: Haiku runs A, B and C, Gemma passes 1 and 2,
   question-major. In the mock's test mode:
   - answers and Claude's stated confidence vary by question, model and call;
   - wrong answers are correlated (the mock aims at Claude wrong 27% of the time and Gemma 38%);
   - empty replies, rate limits and dropped streams are injected.

   The runner was killed with SIGKILL partway through, with 57 answers saved and 3 calls cut off mid-reply. It was
   then resumed to the end. The run made 283 attempts in all:
   - 199 answered;
   - 34 empty replies;
   - 12 dropped streams;
   - 1 rate limit;
   - 37 waits by the router, which do not count as tries.

   Another 19 requests got a rate limit and were retried by the router inside their attempt. One answer was
   unavailable after every try.
3. **Guards on the paid path:**
   - the plan's seed is refused before freezing;
   - a second draw is refused over the first;
   - a non-local provider is refused without approval;
   - under a test approval, questions not recorded in the frozen record are refused before any model request;
   - with them recorded, the approved path runs, and a test cap stops it between questions: 7 of 40 complete,
     none partial, spending within the cap.
4. **The analysis** ran on the finished run with 1,000 resamples (the plan uses 10,000):
   - every section the plan reports was present and filled;
   - an independent recount of B3 and C+C+C from the answer files matched: 80 units, 21 wrong; B3 fixed 6 and broke
     4; C+C+C fixed 6 and broke 2;
   - a second run gave identical results;
   - on a copy with 8 answers removed and 1 made unreadable, the missing-answer rules held, with the units falling
     from 80 to 77.
5. **Scale test.** The analysis on 3,200 synthetic questions with 10,000 resamples finished in 12 seconds, using 306
   MB of memory. All 26 subgroups got intervals.

**The checks:**

| # | Check | Result |
|---:|---|---|
| 1 | 40 questions drawn with the MOCK seed (4 Omni-MATH, 36 BIG-Bench Extra Hard), none used before | PASS |
| 2 | manifest hashes match the files; not the plan's seed | PASS |
| 3 | ids V0001 onward in the run order; every eligible BIG-Bench Extra Hard task drawn (round-robin) | PASS |
| 4 | guard: the plan's seed is refused before freezing (nothing drawn) | PASS |
| 5 | guard: a draw never replaces an earlier one | PASS |
| 6 | runner killed mid-run with SIGKILL | PASS |
| 7 | resumed run finishes (exit 0) | PASS |
| 8 | every question complete for every source and pass, in the run order; cap not reached | PASS |
| 9 | Claude Haiku runs A, B and C and Gemma passes 1 and 2 saved, 40 answers each | PASS |
| 10 | Gemma has no pass 3 (no answers file, no raw log, no request) | PASS |
| 11 | no saved answer lost or replaced after the kill | PASS |
| 12 | no question answered twice in a pass | PASS |
| 13 | attempts cut off by the kill are findable (a start record without an end record) | PASS |
| 14 | raw logs read back whole | PASS |
| 15 | every answer has its end record | PASS |
| 16 | stored answers re-extract from the logged full reply (v2 and pinned) | PASS |
| 17 | answered replies have their full text logged | PASS |
| 18 | every request has its configured settings, the strict pin to its endpoint, and no key in the log | PASS |
| 19 | every request went to the local mock (127.0.0.1); nothing left this machine | PASS |
| 20 | Claude: every answer has its stated confidence (0-100), read from the full reply | PASS |
| 21 | faults injected and recovered from: 429s, empty replies and dropped streams | PASS |
| 22 | integrity check (the pilot's, with per-source passes) passes | PASS |
| 23 | the varied mock produced disagreements and mistakes for both models | PASS |
| 24 | guard: a non-local provider without APPROVED.json is refused before any request | PASS |
| 25 | guard: under an approval, questions not recorded in the frozen record are refused before any model request | PASS |
| 26 | with the questions recorded, the approved path runs; the cap stops it between questions, every started question complete | PASS |
| 27 | analysis runs on the finished run (exit 0) | PASS |
| 28 | every section the plan reports is present | PASS |
| 29 | the written report has every table and no unfilled value | PASS |
| 30 | independent recount matches the analysis: units, mistakes, B3 and C+C+C fixed and broken | PASS |
| 31 | the analysis is reproducible (a second run gives identical results) | PASS |
| 32 | missing answers: counted per call, the units shrink, the analysis completes | PASS |

**Found and fixed during preparation, before this draft:**
- **Wording.** The overall statement for a same-model advantage read "did as well or better", weaker than the
  cross-model wording. Now both read "showed a measurable advantage".
- **Missing outputs.** v1 listed several outputs that the analysis did not yet produce. It now produces all of them:
  calibration, precision at each review rate, every pair of models, the missing-confidence sensitivity, and the
  retries and local-outage cost tables.
- **Formatting.** The report printed "−0.0" for tiny negative values. Fixed.
- **A check that was too strict.** One dry run failed a single check: every injected rate limit was retried by the
  router inside the same attempt, so no attempt ended with a "429" outcome. Its raw logs showed 19 requests answered
  with 429, and every one recovered. The check now counts those requests.
- **Your choice.** The verdicts and the per-rate intervals were added after the first dry run. This final run tests
  them.
- **Startup wait.** The runner waits 60 seconds after every start before its first call: the pilot's sleep-safety
  gate, working as designed. It adds a minute to each start and changes nothing else.

**What it cannot show:**
- how often the real models return empty replies, or how long they take;
- whether every detail of the real provider's responses matches the mock.

The pilot ran 200 questions against the real providers through the same code, apart from per-source passes and the
crash-recovery reader. That reader was tested in the pilot's crash-recovery dry run.

## 11. Limitations

**From v1 and v2** (unchanged):
- Haiku only.
- 95% of the questions come from BIG-Bench Extra Hard.
- The planned effects come from the same pilot that suggested the hypotheses.
- 17.5% of Haiku's answers were missing in the pilot.
- Latency is measured in a batch run.
- Public datasets.
- The same analyst explored the pilot and wrote this plan.
- The equal-cost match is approximate.
- The two-pass vote is a new rule.
- Option B uses almost every fresh question.

**New in v3:**
- **k is unknown,** and the pilot cannot inform it. Every cross-model power figure is conditional on it.
- **Equivalence is hard to show at this size,** especially with Holm across six comparisons. If a third Claude answer
  matches Gemma, the likeliest overall result is "inconclusive".
- **The planning standard errors for X3 and X4 come from nested comparisons.** The sensitivity rows show what larger
  ones cost.
- **X5's projected power rests on a 4-answer pilot difference** (§6). More broadly, the correction verdict's projected
  chances rest on pilot differences of 2 to 4 answers. Under cautious assumptions it is mostly inconclusive (§5).
- **Subgroup results are descriptive.** A typical task has about 190 questions.
- **The dry run tests the code, not the providers.** It shows that every path works on mock data. It cannot show how
  often the real models return empty replies, or how long they take.
- **The harness is not byte-identical to the pilot's frozen runner.** It adds Deviation 3's crash-recovery reader
  (tested for the pilot, never applied there) and per-source passes. Both are hashed in the parameters.

## 12. What approval of v3 covers

**Your choice, applied.**
- Detection and correction get separate verdicts.
- "No practically meaningful detection advantage" needs X6 formally equivalent within ±5 mistakes per 1,000.
- Every review rate is reported with its own interval, as well as the mean.

It is recorded in the parameters (`decisionRule.familyB.verdicts`, with your words). Every other comparison is
unchanged.

**Freezing, at zero cost:**
1. `frozen-parameters.draft-v3.json` becomes `frozen-parameters.json`, identical except its status line.
2. The sha256 of the following is recorded in `harness/FROZEN.md`:
   - that file and this one;
   - `analysis.mjs` and `draw.mjs`;
   - every harness file.
3. Draw the 3,200 questions with the plan's seed. Record the hashes of the question and order files in `FROZEN.md`
   (the runner refuses any question file not recorded there).
4. Re-run the mock dry run on the frozen files, to check nothing changed.

**Then a separate request:** your go-ahead and the key top-up, before the first paid call.
- Only then is `harness/APPROVED.json` written. It holds your words, the cap (counted on the key's total usage, so
  earlier spend counts) and the sha256 of the frozen plan.
- Without it, the runner refuses any non-local provider before sending anything; the dry run checks this.
