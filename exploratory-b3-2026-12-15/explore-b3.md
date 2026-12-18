# B3, the self-check with Gemma breaking ties: exploratory analysis

Made 2026-12-15. **EXPLORATORY, not pre-registered.** B3 was singled out after the pilot's results were seen, and this analysis compares many variants, so no interval here is adjusted for multiplicity and nothing here is validated. It uses existing data only: the finished pilot (703 readable Claude answers on 200 hard questions, 146 of them wrong) and round 4 (1,600 answers, 37 wrong) as a second sample. No model was called, nothing was spent, and no frozen file was changed (their hashes were checked before and after).

**Reproduction first.** Before computing anything new, the script reproduces the frozen analysis's B3 numbers exactly: +1.85 [0.56, 3.16] per 100 answers on checker pass 1, +2.56 [1.45, 3.88] on pass 2, and +1.71 [0.56, 2.88] at the frozen engine's budget; and round 4's self-check, +1.25. Intervals are 95%, from the same 2,000 question resamples as the frozen analysis.

**What B3 does.** Claude answers the question twice, independently. If the two answers agree, the first stands. If they differ, Gemma answers too: if Gemma gives the second answer, it replaces the first; otherwise the first stands, and it is sent for review when Gemma matches neither.

## In brief

1. **The gain comes from the judge, not from asking twice.** When Claude's two answers differ, a rule that just takes the second answer, or flips a coin, changes nothing on average: exactly 0.00 here, because each run takes a turn as "first". Asking twice only creates the opportunity: 13.4% of answers had a differing twin. Whatever B3 gains depends on its tiebreaker choosing better than chance.
   - Of the 28 split pairs where exactly one of Claude's answers was right, Gemma picked the right one 16 times and the wrong one 3 times, and made no decision 9 times.
   - Claude's own stated confidence as the judge picked right 15 times and wrong 7, with 6 ties.
   - Judged by Claude's confidence alone, net was +1.14 [−0.14, 2.51] on the pilot and −0.25 [−0.75, 0.25] on round 4.
   - Gemma's advantage over confidence was +0.71 [−1.26, 2.58] on the pilot (not distinguishable) and +1.50 [0.75, 2.31] on round 4 (Gemma better).
2. **Self-check is blind to half of Claude's mistakes.** Of the 146 wrong answers, 74 (50.7%) were the same wrong answer on both runs, and 6 had an unreadable twin. Only 66 (45.2%) sat inside a disagreement. Even a perfect judge would gain only +3.98 per 100; B3 realised 46% of that.
3. **Checking only the less confident answers kept the gain at lower cost.** All of B3's fixes and breaks were on answers with stated confidence below 90.
   - Checking only those (69% of answers) gave the same +1.85 at $0.0066 per answer, against $0.0095 for checking everything.
   - Below 85 (48% checked): +1.71 [0.56, 2.88] at $0.0048.
   - Lower thresholds lost most of the gain.
   - A checked answer waited about 22 s longer on average (90th percentile 58 s); Claude's first answer took 9 s at the median.
4. **The gain was not even across groups.** Every group's estimate was positive on checker pass 2. On pass 1:
   - Haiku +2.42 [0.60, 4.26]; Sonnet +1.34 [−0.27, 3.00].
   - BIG-Bench Extra Hard +2.69 [0.92, 4.68]; Omni-MATH +1.08 [−0.78, 2.72].
   - Sonnet on Omni-MATH: 0.00.
   - The groups are small (16–94 mistakes each).
5. **Unreadable answers cost more than B3 gains.**
   - Counting all 800 answer slots, accuracy was 69.6% with no check and 71.3% with B3, because 97 answers were missing or unreadable.
   - Falling back to Claude's other run when the first fails gives 73.1%, with 19.2% of delivered answers wrong.
   - Also falling back to Gemma's answer gives 75.6%, but Gemma's fill-ins were more often wrong than right, so the wrong share among delivered answers rises to 22.0%.
   - 60% of Haiku's spend went on empty replies at the 9,000-token limit.
6. **Disagreement does carry information beyond stated confidence.** In out-of-sample predictions of which answers are wrong:
   - Confidence and model alone reached AUROC 0.775 [0.718, 0.831].
   - Adding whether Claude's two answers differ and whether Gemma disagrees raised it to 0.867, a gain of +0.092 [0.045, 0.140].
   - At stated confidence 85–94, 6% of answers were wrong when Claude's two answers agreed, against 53% when they differed.
7. **A narrow validation is affordable.**
   - The cheapest decisive test is B3 for Claude Haiku on about 1,194 fresh hard questions, at about $10.
   - Testing both Claude models needs about 866 questions and about $41.
   - Whether Gemma beats Claude's own confidence as the judge would need about 3,792 questions, too many for a narrow test.
   - None of this is authorised; see section 6.

## 1. Where the gain comes from

Every rule below keeps Claude's first answer when its two answers agree, and differs only in who decides when they don't. Pilot, 703 readable answers; checker pass 1 unless stated. Cost per answer includes Claude's second answer.

| When Claude's two answers differ | Net per 100 [95%] | Broken per 100 | Net, checker pass 2 | $ per answer | Sent for review, per 100 | B3 minus this [95%] |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Keep the first answer (no check) | 0.00 [0.00, 0.00] | 0.00 | 0.00 | $0.0000 | 0.00 | +1.85 [0.56, 3.16] |
| Flag disagreements only (never replace) | 0.00 [0.00, 0.00] | 0.00 | 0.00 | $0.0094 | 13.37 | +1.85 [0.56, 3.16] |
| Always take the second answer | 0.00 [0.00, 0.00] | 3.98 | 0.00 | $0.0094 | 0.00 | +1.85 [0.56, 3.16] |
| Higher stated confidence wins (no extra model) | +1.14 [−0.14, 2.51] | 1.00 | +1.14 | $0.0094 | 0.00 | +0.71 [−1.26, 2.58] |
| **Gemma breaks the tie (B3)** | +1.85 [0.56, 3.16] | 0.43 | +2.56 | $0.0095 | 7.11 | – |
| gpt-oss-120b breaks the tie | +1.56 [0.57, 2.74] | 0.14 | +1.42 | $0.0098 | 8.82 | +0.28 [−1.52, 1.72] |
| Program checker breaks the tie | +1.85 [0.85, 3.07] | 0.00 | +1.99 | $0.0098 | 8.53 | 0.00 [−1.81, 1.35] |
| The other Claude model breaks the tie | +1.99 [0.88, 3.17] | 0.57 | +1.99 | $0.0108 | 6.40 | −0.14 [−1.42, 1.15] |
| Majority of the 6 open checkers breaks the tie | +2.99 [1.71, 4.49] | 0.14 | +2.84 | $0.0109 | 5.12 | −1.14 [−2.92, 0.14] |
| Oracle: always pick the right one (upper bound) | +3.98 [2.58, 5.58] | 0.00 | +3.98 | $0.0094 | 0.00 | −2.13 [−4.08, −0.72] |
| A coin flip (expected value) | 0.00 [0.00, 0.00] | 1.99 | – | $0.0094 | – | +1.85 [0.56, 3.16] |

**Why "always take the second answer" nets exactly zero.** Each split pair is seen twice, once with each run as "first", so a rule that ignores which answer is right fixes and breaks equally. A judge earns +1 for each pair it settles correctly and −1 for each it settles wrongly.

| Judge, on the 28 split pairs with exactly one right answer | Picked the right one | Picked the wrong one | No decision |
| --- | ---: | ---: | ---: |
| Gemma (B3) | 16 | 3 | 9 |
| gpt-oss-120b | 12 | 1 | 15 |
| Claude's stated confidence | 15 | 7 | 6 (ties) |

The other 19 split pairs had two different wrong answers, which no tiebreak between them can fix.

**The same comparison on round 4** (easy questions; 1,600 answers, 37 wrong, 52 answers with a differing twin; primary reading, checker pass 1):

| When Claude's two answers differ | Net per 100 [95%] | Broken per 100 | B3 minus this [95%] |
| --- | ---: | ---: | --- |
| Always take the second answer | 0.00 [0.00, 0.00] | 1.56 | [0.69, 1.88] |
| Higher stated confidence wins (no extra model) | −0.25 [−0.75, 0.25] | 0.69 | [0.75, 2.31] |
| **Gemma breaks the tie (B3)** | +1.25 [0.69, 1.88] | 0.00 | – |
| gpt-oss-120b breaks the tie | +1.44 [0.88, 2.06] | 0.00 | [−0.44, 0.00] |
| Oracle: always pick the right one (upper bound) | +1.56 [0.94, 2.25] | 0.00 | [−0.69, −0.06] |

**Reading.** An independent judge is what turns Claude's second answer into fixes. Gemma, gpt-oss-120b, the program checker and the other Claude model performed within each other's intervals. The majority of the six open checkers was the best judge in this sample, +2.99 [1.71, 4.49], at about 15% more cost, but it was found by searching many variants. Claude's own confidence was a weaker judge: positive but not distinguishable from zero on the pilot, and slightly negative on round 4.

## 2. Checking only the less confident answers

Claude's second answer is requested only when the first answer's stated confidence is below the threshold; Gemma is asked only when the two differ. Pilot, checker pass 1 unless stated.

| Check when confidence is below | Answers checked | Mistakes among them (of 146) | Net per 100 [95%] | Net, checker pass 2 | Net with confidence as the judge instead | Broken per 100 | $ per answer | $ per net error | Extra wait per checked answer, mean / 90th pct (s) | Minus checking all [95%] |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 50 | 9% | 42 | +0.28 [0.00, 0.72] | +0.57 | +0.71 [0.14, 1.41] | 0.00 | $0.0004 | $0.15 | 23 / 56 | [−2.85, −0.29] |
| 60 | 11% | 50 | +0.28 [−0.28, 0.87] | +0.71 | +0.71 [0.00, 1.46] | 0.14 | $0.0005 | $0.19 | 21 / 56 | [−2.70, −0.56] |
| 70 | 19% | 69 | +0.71 [−0.28, 1.59] | +1.28 | +1.14 [0.41, 2.12] | 0.28 | $0.0014 | $0.20 | 25 / 54 | [−2.03, −0.29] |
| 75 | 28% | 87 | +1.00 [0.00, 1.99] | +1.71 | +1.00 [−0.14, 2.16] | 0.28 | $0.0020 | $0.20 | 24 / 58 | [−1.72, −0.14] |
| 80 | 29% | 89 | +1.14 [0.00, 2.16] | +1.71 | +1.00 [−0.14, 2.16] | 0.28 | $0.0022 | $0.19 | 24 / 59 | [−1.54, 0.00] |
| 85 | 48% | 121 | +1.71 [0.56, 2.88] | +2.56 | +1.00 [−0.29, 2.38] | 0.28 | $0.0048 | $0.28 | 24 / 61 | [−0.70, 0.29] |
| 90 | 69% | 136 | +1.85 [0.56, 3.16] | +2.56 | +1.14 [−0.14, 2.51] | 0.43 | $0.0066 | $0.36 | 22 / 58 | [0.00, 0.00] |
| 95 | 87% | 144 | +1.85 [0.56, 3.16] | +2.56 | +1.14 [−0.14, 2.51] | 0.43 | $0.0080 | $0.43 | 20 / 43 | [0.00, 0.00] |
| 100 | 100% | 146 | +1.85 [0.56, 3.16] | +2.56 | +1.14 [−0.14, 2.51] | 0.43 | $0.0095 | $0.51 | 19 / 40 | [0.00, 0.00] |
| check all | 100% | 146 | +1.85 [0.56, 3.16] | +2.56 | +1.14 [−0.14, 2.51] | 0.43 | $0.0095 | $0.51 | 19 / 40 | – |

**Reading.** In this sample, B3 made no fix or break on answers with stated confidence of 90 or more, so checking only below 90 matched checking everything at 69% of the cost. Below 85 kept nearly all of it at half the cost. These thresholds were chosen after seeing the data, and Haiku and Sonnet state confidence differently, so a threshold would need to be fixed in advance and validated.

## 3. By model and by source

| Group | Claude answers | Wrong | Accuracy before | B3 net, pass 1 [95%] | B3 net, pass 2 [95%] | Confidence as judge [95%] | B3 broken per 100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Claude Haiku 5.5 | 330 | 90 | 72.7% | +2.42 [0.60, 4.26] | +3.33 [1.55, 5.41] | +1.82 [0.00, 3.95] | 0.30 |
| Claude Sonnet 5.5 | 373 | 56 | 85.0% | +1.34 [−0.27, 3.00] | +1.88 [0.55, 3.46] | +0.54 [−1.08, 2.15] | 0.54 |
| BIG-Bench Extra Hard | 334 | 94 | 71.9% | +2.69 [0.92, 4.68] | +2.99 [1.36, 4.93] | +1.50 [−0.88, 3.86] | 0.30 |
| Omni-MATH | 369 | 52 | 85.9% | +1.08 [−0.78, 2.72] | +2.17 [0.78, 4.09] | +0.81 [−0.55, 2.31] | 0.54 |
| Haiku · BBEH | 156 | 54 | 65.4% | +2.56 [0.58, 5.33] | +3.85 [1.25, 7.10] | +1.92 [−1.27, 5.33] | 0.00 |
| Haiku · Omni-MATH | 174 | 36 | 79.3% | +2.30 [−0.56, 5.13] | +2.87 [0.66, 5.65] | +1.72 [−0.60, 4.41] | 0.57 |
| Sonnet · BBEH | 178 | 40 | 77.5% | +2.81 [0.00, 6.02] | +2.25 [0.51, 4.79] | +1.12 [−1.85, 4.17] | 0.56 |
| Sonnet · Omni-MATH | 195 | 16 | 91.8% | 0.00 [−1.58, 1.50] | +1.54 [0.00, 3.50] | 0.00 [−1.52, 1.52] | 0.51 |

**Reading.** Most of the gain came from Haiku and from BIG-Bench Extra Hard, where Claude erred most. Sonnet on Omni-MATH, with 16 mistakes, showed no net gain on pass 1 (+1.54 on pass 2). These cells are too small to tell apart.

## 4. The 97 unreadable Claude answers

Across all 800 answer slots (200 questions × 2 Claude models × 2 runs). The frozen rule lets no strategy fill a missing answer; the two fallbacks below are exploratory alternatives.

| Rule | Right | Wrong | Missing | Accuracy, all 800 | Wrong among delivered answers |
| --- | ---: | ---: | ---: | ---: | ---: |
| No check | 557 | 146 | 97 | 69.6% | 20.8% |
| B3 (frozen rule) | 570 | 133 | 97 | 71.3% | 18.9% |
| B3, falling back to Claude's other run | 585 | 139 | 76 | 73.1% | 19.2% |
| B3, then the other run, then Gemma's answer | 605 | 171 | 24 | 75.6% | 22.0% |

- **Why they were unreadable.** 56 had no reply after the allowed retries (53 of them Haiku's): the model reached the 9,000-token limit before answering. 41 replied without an answer the grader could read.
- **What the empty replies cost.** Haiku: $0.90 of its $1.51 (60%, 191 of 573 attempts). Sonnet: $1.21 of $7.78 (16%).
- **Reading.** For end-to-end reliability, missing answers mattered more than the self-check: 97 answers were missing, while B3's net gain was 13 answers. Retrying with Claude's other run recovered 15 right answers and 6 wrong ones. Gemma as a last resort delivered more wrong answers than right ones on these hard questions.

## 5. Does disagreement predict mistakes beyond stated confidence?

Logistic models predicting which of the 703 readable answers are wrong (146 are), with 10-fold cross-validation grouped by question, so every prediction is out of sample. Higher AUROC means better at ranking wrong answers above right ones; lower Brier score means better-calibrated probabilities.

| Predictors | AUROC [95%] | Brier score | Gain over confidence and model [95%] |
| --- | ---: | ---: | ---: |
| Confidence and model | 0.775 [0.718, 0.831] | 0.1378 | – |
| + Claude's two answers disagree | 0.834 [0.777, 0.889] | 0.1154 | +0.059 [0.031, 0.091] |
| + Gemma disagrees | 0.839 [0.773, 0.900] | 0.1162 | +0.064 [0.017, 0.112] |
| + Claude's two answers disagree + Gemma disagrees | 0.867 [0.803, 0.925] | 0.1016 | +0.092 [0.045, 0.140] |
| + share of the 6 open checkers that disagree | 0.845 [0.779, 0.902] | 0.1171 | +0.070 [0.029, 0.115] |
| + all of the above and the program checker | 0.873 [0.808, 0.930] | 0.0978 | +0.099 [0.050, 0.150] |

| Single signal, no model fitted | AUROC [95%] |
| --- | ---: |
| Stated confidence alone (lower = riskier) | 0.796 [0.734, 0.853] |
| Claude's two answers disagree | 0.701 [0.653, 0.757] |
| Gemma disagrees | 0.778 [0.711, 0.843] |
| Share of the 6 open checkers that disagree | 0.805 [0.739, 0.867] |
| Program checker disagrees | 0.667 [0.602, 0.736] |

Share of answers that were wrong, by stated confidence and by signal:

| Stated confidence | Claude's two answers agree | Claude's two answers differ | Gemma agrees | Gemma disagrees |
| --- | ---: | ---: | ---: | ---: |
| below 70 | 36% (32 of 90) | 87% (33 of 38) | 15% (6 of 41) | 67% (62 of 93) |
| 70–84 | 16% (26 of 158) | 62% (24 of 39) | 12% (14 of 116) | 47% (37 of 78) |
| 85–94 | 6% (14 of 247) | 53% (9 of 17) | 5% (9 of 198) | 23% (14 of 61) |
| 95 and up | 2% (2 of 93) | – | 1% (1 of 86) | 14% (1 of 7) |

**Reading.** Disagreement, from Claude's own second answer or from Gemma, added information that stated confidence lacked. The two signals were partly complementary. For triage, deciding which answers a person should look at, this is the clearest positive result in the exploration.

## 6. A narrow validation (recommended design; nothing authorised or spent)

**The question it would settle.** On fresh hard questions, does B3, exactly as frozen, raise Claude's accuracy without breaking more than 1 right answer per 100?

**Design.**
- **Questions.** Fresh questions drawn by the pilot's seeded rule from BIG-Bench Extra Hard and Omni-MATH (difficulty 6 and up), excluding the pilot's 200. Only 162 eligible Omni-MATH questions remain, so the mix would be mostly BIG-Bench Extra Hard. It must be fixed in advance and reported by source.
- **Sources.** Claude with the pilot's exact settings, two independent runs, and Gemma 4 31B with one pass. No other checkers.
- **Endpoints.**
  - Primary: B3's net errors prevented above zero (one-sided 0.025).
  - Co-primary safety: broken answers below 1 per 100.
  - Secondary: the confidence-below-90 version, and the predictive gain of disagreement over stated confidence.
- **Before any call.** The analysis code is written and hashed. The questions are excluded from every other use.

**Size and cost** (normal approximation from the pilot's per-question variability; one-sided 0.025; questions with no readable answer allowed for). The pilot's estimates were selected after the fact, so the plans assume smaller true effects:

| Design | Endpoint | Planned true effect | Questions, 80% / 90% power | Cost per question | Cost at 90% power |
| --- | --- | ---: | ---: | ---: | ---: |
| Haiku only | net > 0 | 1.25 per 100 | 892 / 1,194 | $0.0085 | $10 |
| Haiku only | broken < 1 per 100 | 0.30 per 100 | 297 / 398 | $0.0085 | $3 |
| Haiku and Sonnet | net > 0 | 1.00 per 100 | 647 / 866 | $0.0474 | $41 |
| Haiku and Sonnet | broken < 1 per 100 | 0.43 per 100 | 481 / 644 | $0.0474 | $31 |
| Sonnet only | net > 0 | 1.00 per 100 | 1,006 / 1,347 | $0.0399 | $54 |
| Haiku and Sonnet | Gemma beats confidence as the judge | 0.71 per 100 | 2,833 / 3,792 | $0.0474 | $180 |

**Recommendation.** Run the Haiku-only design first: about 1,194 questions, about $10 plus the usual worst-case reserve, and a few hours of running.
- **Why Haiku first.** It is the cheapest decisive test of the mechanism, an independent judge settling Claude's split answers. Haiku is also where the pilot saw the most mistakes and the largest estimate.
- **Then Sonnet,** only if the Haiku test passes. Sonnet is about 82% of the per-question cost, and its estimate was smaller.
- **Not as an endpoint:** whether Gemma beats Claude's own confidence as the judge. It needs thousands of questions; report it descriptively.
- **Keep the 9,000-token limit** for comparability with the pilot, even though it wastes a large share of Haiku's spend; report the empty replies.
- **Budget.** Only $1.93 remains under the current $25 cap, so any run needs a new approval.

## Method notes

- **Code.** `adaptive/explore-b3.mjs` (computations) and `adaptive/explore-b3-report.mjs` (this text); outputs `adaptive/explore-b3.json` and `.md`. The data loading, grading, evaluation, bootstrap and gating are copied verbatim from the frozen `adaptive/pilot-analysis.mjs`, and the script checks that it reproduces the frozen numbers before going further.
- **Round 4** uses its pinned grader and primary reading, as in the round-4 correction analysis, whose self-check result it reproduces. Its intervals use a separate seeded resampling.
- **Latency** is the second Claude answer's recorded time plus Gemma's when it is asked, run one after the other, because the threshold needs the first answer's confidence. Claude's first-answer time is not included.
- **Costs** per answer are the billed costs recorded with the answers. Costs per question for the validation come from every billed attempt in the pilot's call log, failed attempts included.
- **Signals** use logistic regression with an L2 penalty of 1, 10 folds grouped by question (seed `explore-b3-cv`). Intervals come from the 2,000 question resamples applied to the out-of-fold predictions, without refitting.
- **Sizing** uses a normal approximation for a ratio of per-question sums, with the per-question variability observed in the pilot. It does not model a different question mix.
