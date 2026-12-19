# Validation analysis: validation-b3

3200 questions, 4655 Claude answers, 1333 wrong. 10000 resamples, stratified by stratum. Parameters: FROZEN 2026-12-15T18:36:50.373Z: pre-registration v3, approved for freezing by the user; no paid run is approved

## Primary

| Test | Estimate [95%] | p | Holm threshold | Result |
|---|---|---|---|---|
| H_C: B3 net > 0 and broken < 1 per 100 | net 3.35 [2.75, 3.95]; broken 0.69 [0.47, 0.94] | 0.0067 | 0.0250 | supported |
| H_D: AUROC(M3) − AUROC(M2) > 0 | 0.044 [0.029, 0.058] | 0.0000 | 0.0125 | supported |

## Family A: Claude's own contribution and Gemma's increment

| Test | Estimate [95%] | p | Result |
|---|---|---|---|
| S1 | 0.062 [0.051, 0.074] | 0.0000 | supported |
| S2 | 0.045 [0.036, 0.054] | 0.0000 | supported |
| S3 | 0.048 [0.032, 0.063] | 0.0000 | supported |
| S4 | 0.494 [−0.109, 1.114] | 0.0593 | not supported |
| S5 | 2.857 [2.058, 3.675] | 0.0000 | supported |
| S6 | 2.814 [2.249, 3.385] | 0.0000 | supported |

## Family B: cross-model vs same-model

| | Estimate [95%] | Margin | p cross better | p same better | p equivalent | Class |
|---|---|---|---|---|---|---|
| X1 | 1.117 [0.424, 1.845] | ±0.5 | 0.0009 | 0.9991 | 0.9523 | cross-model better |
| X2 | 0.773 [0.410, 1.141] | ±0.5 | 0.0001 | 0.9999 | 0.9270 | cross-model better |
| X3 | 0.036 [0.023, 0.050] | ±0.02 | 0.0000 | 1.0000 | 0.9909 | cross-model better |
| X4 | 0.042 [0.027, 0.056] | ±0.02 | 0.0000 | 1.0000 | 0.9990 | cross-model better |
| X5 | 1.590 [0.897, 2.313] | ±0.5 | 0.0001 | 0.9999 | 0.9992 | cross-model better |
| X6 | 14.917 [11.522, 18.185] | ±5 | 0.0000 | 1.0000 | 1.0000 | cross-model better |

**Detection verdict** (X3, X4, X6; "no practically meaningful advantage" needs X6 equivalent within ±5 per 1,000): cross-model advantage.

**Correction verdict** (X1, X2, X5; "no practically meaningful advantage" needs X1 equivalent within ±0.5 per 100): cross-model advantage.

## Practical: extra mistakes caught per 1,000 answers at the same review workload

Each review rate with its 95% interval, and the mean of the four (X6 is tested on the mean).

| Comparison | 5% reviewed | 10% reviewed | 20% reviewed | 30% reviewed | Mean of the four |
|---|---|---|---|---|---|
| Gemma vs asking Claude again (M3 − M3c), X6 | 2.6 [0.2, 5.2] | 7.3 [3.6, 10.7] | 16.1 [9.4, 23.9] | 33.6 [25.0, 41.2] | 14.9 [11.5, 18.2] |
| Two Gemma passes vs asking Claude again, equal cost (M3gg − M3c) | 2.6 [0.4, 5.2] | 9.8 [5.6, 13.0] | 22.8 [15.7, 29.4] | 32.7 [24.2, 39.6] | 16.9 [13.2, 20.1] |
| Gemma vs no third signal (M3 − M2) | 5.2 [2.7, 7.2] | 9.2 [6.1, 12.8] | 28.1 [22.3, 34.3] | 27.9 [18.1, 37.9] | 17.6 [13.9, 21.4] |

## Detection models (calibration and review-rate figures are exploratory)

| Model | AUROC | AUPRC | Log-loss | Brier | Recalibration intercept / slope | ECE | Caught at 10% review (precision) |
|---|---|---|---|---|---|---|---|
| M1 | 0.726 | 0.487 | 0.542 | 0.181 | 0.46 / 1.49 | 0.053 | 250.5 (0.54) |
| M2 | 0.789 | 0.603 | 0.497 | 0.163 | 0.07 / 1.03 | 0.073 | 344.5 (0.74) |
| M3 | 0.832 | 0.699 | 0.449 | 0.142 | 0.03 / 0.94 | 0.057 | 387.5 (0.83) |
| M2cv | 0.785 | 0.595 | 0.492 | 0.161 | 0.02 / 1.03 | 0.061 | 334.0 (0.72) |
| M3cv | 0.833 | 0.696 | 0.436 | 0.137 | 0.01 / 1.01 | 0.061 | 382.0 (0.82) |
| M3c | 0.797 | 0.625 | 0.478 | 0.155 | 0.02 / 1.02 | 0.041 | 348.0 (0.75) |
| M3gg | 0.839 | 0.713 | 0.426 | 0.133 | 0.01 / 1.01 | 0.038 | 393.5 (0.85) |

## Cost and latency per pipeline (actual, per Claude answer)

| Pipeline | Mean cost | Latency median / 90th pct (s) |
|---|---|---|
| correction CC | $0.00244 | 8.8 / 38.9 |
| correction CCG | $0.00257 | 10.7 / 66.3 |
| correction CCC | $0.00285 | 10.3 / 58.3 |
| correction CCGG | $0.00270 | 10.9 / 67.4 |
| detection M2 | $0.00244 | 8.8 / 38.9 |
| detection M3 | $0.00322 | 18.6 / 84.1 |
| detection M3c | $0.00480 | 10.0 / 63.2 |
| detection M3gg | $0.00400 | 20.1 / 91.6 |

Value: Gemma against no third signal catches 17.6 more mistakes per 1,000 answers for $0.00078 more per answer (22.4 mistakes per extra dollar) and 9.8 s more (median). Against a third Claude answer: 14.9 per 1,000, $−0.00158 per answer, 8.6 s (median). Measured cost of two Gemma passes relative to one Claude answer: 0.66 (1.06 in the pilot, where one Haiku answer cost as much as 1.88 Gemma calls).

## By benchmark and task (descriptive; intervals only with 20 or more questions)

| Group | Questions | Units | Mistakes | B3 net [95%] | C+C+C net | AUROC M3 − M3c [95%] | Gemma vs third Claude per 1,000 [95%] |
|---|---|---|---|---|---|---|---|
| BIG-Bench Extra Hard | 3038 | 4366 | 1270 | 3.41 [2.78, 4.04] | 2.31 | 0.035 [0.020, 0.049] | 15.1 [11.6, 18.7] |
| Omni-MATH | 162 | 289 | 63 | 2.42 [0.68, 4.50] | 1.04 | 0.060 [0.013, 0.120] | 13.6 [1.6, 26.4] |
| numeric | 1373 | 2038 | 331 | 3.29 [2.48, 4.13] | 3.19 | 0.025 [−0.004, 0.055] | −1.2 [−5.1, 2.7] |
| letter | 1254 | 1506 | 556 | 1.79 [0.79, 2.77] | 1.00 | 0.082 [0.059, 0.106] | 14.1 [8.1, 20.7] |
| word | 573 | 1111 | 446 | 5.58 [4.11, 7.02] | 2.16 | 0.074 [0.048, 0.099] | 16.9 [11.5, 24.9] |
| BBEH: shuffled objects | 190 | 22 | 7 | 9.09 [0.00, 20.00] | 4.55 | 0.238 [0.071, 0.469] | 27.3 [0.0, 59.6] |
| BBEH: movie recommendation | 189 | 378 | 54 | 1.85 [0.00, 3.70] | 2.65 | 0.030 [−0.026, 0.084] | 3.3 [−7.0, 15.7] |
| BBEH: nycc | 189 | 378 | 307 | 1.06 [−0.79, 2.91] | −0.79 | 0.077 [−0.004, 0.165] | 10.6 [0.0, 23.1] |
| BBEH: object properties | 190 | 130 | 8 | 3.08 [0.67, 6.21] | 1.54 | −0.016 [−0.073, 0.024] | −2.9 [−14.4, 6.0] |
| BBEH: object counting | 190 | 380 | 14 | 1.05 [0.26, 2.11] | 2.89 | −0.009 [−0.021, 0.001] | −1.3 [−5.9, 0.0] |
| BBEH: geometric shapes | 190 | 220 | 56 | 1.36 [−0.48, 3.48] | 0.00 | 0.068 [0.000, 0.140] | 22.7 [7.9, 45.0] |
| BBEH: word sorting | 95 | 172 | 80 | 0.58 [−1.19, 2.86] | 1.16 | 0.062 [−0.050, 0.169] | 24.1 [−8.3, 47.4] |
| BBEH: boolean expressions | 190 | 172 | 22 | 4.07 [1.27, 7.02] | 2.33 | 0.083 [−0.006, 0.177] | 12.8 [−2.6, 24.4] |
| BBEH: spatial reasoning | 128 | 242 | 86 | 10.33 [6.33, 14.47] | 6.61 | 0.095 [0.047, 0.145] | 14.0 [2.0, 30.1] |
| BBEH: multistep arithmetic | 190 | 232 | 36 | 5.17 [2.53, 8.06] | 4.31 | 0.016 [−0.007, 0.039] | 9.7 [0.0, 17.5] |
| BBEH: disambiguation qa | 115 | 229 | 103 | 1.75 [−1.75, 5.22] | 1.31 | 0.058 [0.000, 0.119] | 8.2 [−7.5, 26.3] |
| BBEH: buggy tables | 190 | 220 | 47 | 5.00 [2.40, 8.08] | 6.82 | −0.009 [−0.051, 0.031] | 1.1 [−14.1, 9.3] |
| BBEH: boardgame qa | 190 | 376 | 124 | 7.98 [4.79, 11.20] | 2.13 | 0.141 [0.088, 0.198] | 30.6 [15.1, 43.2] |
| BBEH: causal understanding | 189 | 370 | 177 | 1.62 [0.27, 3.23] | 0.27 | 0.015 [−0.023, 0.054] | 5.4 [−7.9, 17.0] |
| BBEH: linguini | 44 | 83 | 60 | 0.00 [0.00, 0.00] | 0.00 | 0.057 [−0.034, 0.162] | 3.0 [−4.9, 11.2] |
| BBEH: hyperbaton | 190 | 105 | 7 | 0.00 [0.00, 0.00] | 0.00 | 0.004 [−0.037, 0.055] | −3.0 [−12.2, 5.1] |
| BBEH: zebra puzzles | 190 | 281 | 4 | −0.36 [−1.15, 0.00] | 0.71 | −0.402 [−0.652, 0.000] | −10.7 [−25.7, 0.0] |
| BBEH: dyck languages | 189 | 376 | 78 | 7.98 [5.05, 10.88] | 5.05 | 0.061 [0.006, 0.116] | 15.4 [5.2, 28.3] |
| Omni-MATH 6–6.5 | 61 | 111 | 25 | 4.50 [0.92, 8.55] | 2.70 | 0.032 [−0.037, 0.128] | 5.1 [−8.8, 25.2] |
| Omni-MATH 7–7.5 | 48 | 85 | 18 | 0.00 [0.00, 0.00] | 1.18 | 0.003 [−0.070, 0.078] | −5.1 [−37.5, 22.2] |
| Omni-MATH 8–9.5 | 53 | 93 | 20 | 2.15 [−1.20, 6.52] | −1.08 | 0.141 [0.029, 0.279] | 20.7 [3.2, 43.5] |

Source-balanced (BIG-Bench Extra Hard and Omni-MATH weighted equally): B3 net 2.92, AUROC M3 − M3c 0.047, per 1,000 14.3.
Two-level intervals (resampling tasks, then questions): B3 net [1.78, 5.08], H_D [−0.015, 0.101], X3 [−0.015, 0.086], X6 [3.8, 19.4].

## Missing answers

| Call | Readable | Unavailable | Unreadable |
|---|---|---|---|
| Claude run A | 2315 | 644 | 241 |
| Claude run B | 2340 | 637 | 223 |
| Claude run C | 2348 | 613 | 239 |
| Gemma pass 1 | 2957 | 0 | 243 |
| Gemma pass 2 | 2952 | 0 | 248 |

End to end (all 6400 first-answer slots, missing counted wrong): no check 51.9%, B3 54.3%, C+C+C 53.5%.

## Retries and actual cost (per call, over the questions analysed)

| Call | Calls | Attempts | Calls retried | Cost (USD) | Local-outage cost (USD) | Outcomes |
|---|---|---|---|---|---|---|
| Claude run A | 3200 | 4818 | 894 | 15.5963 | 0.0000 | 429 1, empty 2261, ok 2504, no answer 52, local outage 24, held (waited, not a try) 2 |
| Claude run B | 3200 | 4764 | 848 | 15.2604 | 0.0000 | 429 4, empty 2197, ok 2507, no answer 56, local outage 24, held (waited, not a try) 1 |
| Claude run C | 3200 | 4705 | 829 | 15.0636 | 0.0000 | 429 4, empty 2114, ok 2527, no answer 60, local outage 36, held (waited, not a try) 16 |
| Gemma pass 1 | 3200 | 3217 | 7 | 3.3633 | 0.0000 | 429 17, ok 3163, held (waited, not a try) 17, no answer 37, local outage 26 |
| Gemma pass 2 | 3200 | 3216 | 7 | 3.3867 | 0.0000 | 429 16, ok 3154, held (waited, not a try) 35, no answer 46, local outage 30 |

Pipeline cost (every billed attempt, local outages apart): $52.6703; local outages $0.0000; everything billed for the questions started $52.6703.

## Exploratory (estimates and 95% intervals; no tests)

AUROC M3 − M1 0.106 [0.088, 0.125]; log-loss M1 − M3 0.093 [0.076, 0.110]; broken per 100 by Claude-judged 2.04 [1.65, 2.46] and by C+C+C 1.46 [1.13, 1.80]; a third Claude answer against none (AUROC M3c − M2cv) 0.012 [0.004, 0.020]; a second Gemma pass (AUROC M3gg − M3cv) 0.006 [0.000, 0.011].
Missing stated confidence set to 0 instead of 0.5 (94 answers): AUROC M1 0.725, M2 0.786, M3 0.831; H_D 0.045.
