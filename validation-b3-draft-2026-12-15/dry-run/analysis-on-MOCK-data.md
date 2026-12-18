> **MOCK DATA, NOT RESULTS.** This is the analysis's own report on the zero-cost dry run: 40 questions answered by
> a mock provider on this computer, with answers drawn at random. It shows what the final report will look like and
> that every part of the analysis runs. None of its numbers says anything about Claude, Gemma or the hypotheses.

# Validation analysis: run

40 questions, 80 Claude answers, 21 wrong. 1000 resamples, stratified by stratum. Parameters: DRAFT v3: becomes frozen only when the user approves v3 and the file's sha256 is recorded before any model call

## Primary

| Test | Estimate [95%] | p | Holm threshold | Result |
|---|---|---|---|---|
| H_C: B3 net > 0 and broken < 1 per 100 | net 2.50 [−2.50, 8.75]; broken 5.00 [1.25, 7.50] | 0.9970 | 0.0250 | not supported |
| H_D: AUROC(M3) − AUROC(M2) > 0 | −0.047 [−0.108, 0.007] | 0.9560 | 0.0125 | not supported |

## Family A: Claude's own contribution and Gemma's increment

| Test | Estimate [95%] | p | Result |
|---|---|---|---|
| S1 | 0.074 [0.016, 0.138] | 0.0060 | supported |
| S2 | 0.110 [0.065, 0.157] | 0.0000 | supported |
| S3 | −0.033 [−0.095, 0.037] | 0.8200 | not supported |
| S4 | 16.250 [12.500, 20.000] | 0.0000 | supported |
| S5 | −13.750 [−18.750, −7.500] | 1.0000 | not supported |
| S6 | 2.500 [−2.500, 8.750] | 0.2360 | not supported |

## Family B: cross-model vs same-model

| | Estimate [95%] | Margin | p cross better | p same better | p equivalent | Class |
|---|---|---|---|---|---|---|
| X1 | −2.500 [−6.250, 1.250] | ±0.5 | 0.9240 | 0.2070 | 0.7930 | inconclusive |
| X2 | −2.500 [−5.000, 0.000] | ±0.5 | 1.0000 | 0.0800 | 0.9200 | inconclusive |
| X3 | −0.014 [−0.038, 0.011] | ±0.02 | 0.8690 | 0.1520 | 0.3210 | inconclusive |
| X4 | 0.007 [−0.035, 0.044] | ±0.02 | 0.3780 | 0.6320 | 0.2650 | inconclusive |
| X5 | −1.250 [−6.250, 3.750] | ±0.5 | 0.7630 | 0.4080 | 0.5920 | inconclusive |
| X6 | −6.250 [−18.750, 3.125] | ±5 | 0.9260 | 0.1850 | 0.6390 | inconclusive |

**Detection verdict** (X3, X4, X6; "no practically meaningful advantage" needs X6 equivalent within ±5 per 1,000): inconclusive.

**Correction verdict** (X1, X2, X5; "no practically meaningful advantage" needs X1 equivalent within ±0.5 per 100): inconclusive.

## Practical: extra mistakes caught per 1,000 answers at the same review workload

Each review rate with its 95% interval, and the mean of the four (X6 is tested on the mean).

| Comparison | 5% reviewed | 10% reviewed | 20% reviewed | 30% reviewed | Mean of the four |
|---|---|---|---|---|---|
| Gemma vs asking Claude again (M3 − M3c), X6 | 0.0 [0.0, 0.0] | −12.5 [−37.5, 0.0] | −12.5 [−37.5, 12.5] | 0.0 [−25.0, 25.0] | −6.3 [−18.8, 3.1] |
| Two Gemma passes vs asking Claude again, equal cost (M3gg − M3c) | 0.0 [0.0, 0.0] | −12.5 [−25.0, 0.0] | 0.0 [−25.0, 25.0] | 0.0 [−25.0, 25.0] | −3.1 [−15.6, 9.4] |
| Gemma vs no third signal (M3 − M2) | 0.0 [0.0, 0.0] | 0.0 [−25.0, 0.0] | −25.0 [−62.5, 12.5] | −12.5 [−62.5, 25.0] | −9.4 [−28.1, 6.3] |

## Detection models (calibration and review-rate figures are exploratory)

| Model | AUROC | AUPRC | Log-loss | Brier | Recalibration intercept / slope | ECE | Caught at 10% review (precision) |
|---|---|---|---|---|---|---|---|
| M1 | 0.881 | 0.843 | 0.451 | 0.142 | 3.88 / 4.68 | 0.167 | 8.0 (1.00) |
| M2 | 0.955 | 0.899 | 0.340 | 0.099 | −0.76 / 2.42 | 0.169 | 8.0 (1.00) |
| M3 | 0.908 | 0.806 | 0.374 | 0.120 | −0.74 / 1.37 | 0.150 | 8.0 (1.00) |
| M2cv | 0.932 | 0.870 | 0.351 | 0.107 | 0.46 / 1.83 | 0.114 | 8.0 (1.00) |
| M3cv | 0.920 | 0.797 | 0.336 | 0.105 | 0.41 / 1.76 | 0.087 | 7.0 (0.88) |
| M3c | 0.933 | 0.852 | 0.321 | 0.100 | 0.34 / 1.67 | 0.129 | 8.0 (1.00) |
| M3gg | 0.940 | 0.837 | 0.310 | 0.097 | 0.25 / 1.50 | 0.097 | 7.0 (0.88) |

## Cost and latency per pipeline (actual, per Claude answer)

| Pipeline | Mean cost | Latency median / 90th pct (s) |
|---|---|---|
| correction CC | $0.00122 | 0.4 / 3.7 |
| correction CCG | $0.00198 | 0.7 / 5.3 |
| correction CCC | $0.00144 | 0.8 / 5.3 |
| correction CCGG | $0.00233 | 0.7 / 30.5 |
| detection M2 | $0.00122 | 0.4 / 3.7 |
| detection M3 | $0.00305 | 0.4 / 5.0 |
| detection M3c | $0.00210 | 0.5 / 30.6 |
| detection M3gg | $0.00352 | 0.5 / 30.6 |

Value: Gemma against no third signal catches −9.4 more mistakes per 1,000 answers for $0.00183 more per answer (−5.1 mistakes per extra dollar) and 0.0 s more (median). Against a third Claude answer: −6.3 per 1,000, $0.00094 per answer, 0.0 s (median). Measured cost of two Gemma passes relative to one Claude answer: 2.61 (1.06 in the pilot, where one Haiku answer cost as much as 1.88 Gemma calls).

## By benchmark and task (descriptive; intervals only with 20 or more questions)

| Group | Questions | Units | Mistakes | B3 net [95%] | C+C+C net | AUROC M3 − M3c [95%] | Gemma vs third Claude per 1,000 [95%] |
|---|---|---|---|---|---|---|---|
| BIG-Bench Extra Hard | 36 | 72 | 21 | 2.78 [−2.78, 9.72] | 5.56 | −0.018 [−0.045, 0.009] | −5.6 [−21.5, 4.9] |
| Omni-MATH | 4 | 8 | 0 | 0.00 | 0.00 | – | 0.0 |
| numeric | 18 | 36 | 9 | −2.78 | 0.00 | 0.000 | −11.1 |
| letter | 14 | 28 | 7 | 10.71 | 7.14 | 0.027 | 8.9 |
| word | 8 | 16 | 5 | 0.00 | 12.50 | −0.091 | −40.6 |
| BBEH: nycc | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: linguini | 2 | 4 | 2 | 0.00 | 25.00 | −0.250 | −12.5 |
| BBEH: movie recommendation | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: word sorting | 2 | 4 | 3 | 0.00 | 25.00 | 0.000 | 0.0 |
| BBEH: hyperbaton | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: dyck languages | 2 | 4 | 2 | −25.00 | 0.00 | 0.000 | 0.0 |
| BBEH: object counting | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: disambiguation qa | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: object properties | 2 | 4 | 1 | −25.00 | −25.00 | 0.000 | 0.0 |
| BBEH: multistep arithmetic | 2 | 4 | 2 | 0.00 | 0.00 | 0.000 | 0.0 |
| BBEH: boardgame qa | 2 | 4 | 1 | 25.00 | 25.00 | 0.000 | 0.0 |
| BBEH: spatial reasoning | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: geometric shapes | 2 | 4 | 2 | 0.00 | 0.00 | 0.000 | 0.0 |
| BBEH: causal understanding | 2 | 4 | 2 | −25.00 | 0.00 | −0.500 | −137.5 |
| BBEH: buggy tables | 2 | 4 | 1 | 25.00 | 0.00 | 0.000 | 0.0 |
| BBEH: zebra puzzles | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |
| BBEH: shuffled objects | 2 | 4 | 3 | 25.00 | 25.00 | 0.000 | 0.0 |
| BBEH: boolean expressions | 2 | 4 | 2 | 50.00 | 25.00 | 0.250 | 12.5 |
| Omni-MATH 6–6.5 | 1 | 2 | 0 | 0.00 | 0.00 | – | 0.0 |
| Omni-MATH 7–7.5 | 1 | 2 | 0 | 0.00 | 0.00 | – | 0.0 |
| Omni-MATH 8–9.5 | 2 | 4 | 0 | 0.00 | 0.00 | – | 0.0 |

Source-balanced (BIG-Bench Extra Hard and Omni-MATH weighted equally): B3 net 1.39, AUROC M3 − M3c –, per 1,000 −2.8.
Two-level intervals (resampling tasks, then questions): B3 net [−7.32, 12.50], H_D [−0.170, 0.040], X3 [−0.063, 0.031], X6 [−29.0, 9.4].

## Missing answers

| Call | Readable | Unavailable | Unreadable |
|---|---|---|---|
| Claude run A | 40 | 0 | 0 |
| Claude run B | 40 | 0 | 0 |
| Claude run C | 40 | 0 | 0 |
| Gemma pass 1 | 39 | 1 | 0 |
| Gemma pass 2 | 40 | 0 | 0 |

End to end (all 80 first-answer slots, missing counted wrong): no check 73.8%, B3 76.3%, C+C+C 78.8%.

## Retries and actual cost (per call, over the questions analysed)

| Call | Calls | Attempts | Calls retried | Cost (USD) | Local-outage cost (USD) | Outcomes |
|---|---|---|---|---|---|---|
| Claude run A | 40 | 50 | 9 | 0.0516 | 0.0000 | ok 40, empty 8, outage 2, held (waited, not a try) 6 |
| Claude run B | 40 | 50 | 9 | 0.0461 | 0.0000 | ok 40, outage 3, held (waited, not a try) 9, empty 7 |
| Claude run C | 40 | 49 | 7 | 0.0353 | 0.0000 | 429 1, ok 40, held (waited, not a try) 10, empty 5, outage 3 |
| Gemma pass 1 | 40 | 52 | 8 | 0.0730 | 0.0000 | ok 39, empty 12, outage 1, held (waited, not a try) 4 |
| Gemma pass 2 | 40 | 45 | 4 | 0.0190 | 0.0000 | ok 40, outage 3, held (waited, not a try) 8, empty 2 |

Pipeline cost (every billed attempt, local outages apart): $0.2250; local outages $0.0000; everything billed for the questions started $0.2250.

## Exploratory (estimates and 95% intervals; no tests)

AUROC M3 − M1 0.027 [−0.053, 0.111]; log-loss M1 − M3 0.077 [0.003, 0.155]; broken per 100 by Claude-judged 0.00 [0.00, 0.00] and by C+C+C 2.50 [0.00, 5.00]; a third Claude answer against none (AUROC M3c − M2cv) 0.002 [−0.026, 0.026]; a second Gemma pass (AUROC M3gg − M3cv) 0.021 [−0.019, 0.056].
Missing stated confidence set to 0 instead of 0.5 (0 answers): AUROC M1 0.881, M2 0.955, M3 0.908; H_D −0.047.
