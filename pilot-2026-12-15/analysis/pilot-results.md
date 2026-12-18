# Pilot results (pre-registered analysis)

Plan sha256 34d4a7aefe01; analysis sha256 309c69e298b0. 200 of 200 questions completed by every source. 703 readable paid answers, 146 wrong. Unreadable paid answers: {"HA":35,"HB":35,"SA":15,"SB":12}.

## Pre-registered tests (Holm across T1–T3, family-wise 0.025 one-sided)

| Test | Claim | Estimate | 95% interval | p (one-sided) | Holm |
|---|---|---|---|---|---|
| T1(C-E) | net errors prevented > 0 | 0.00 | [-3.22, 2.81] | 0.5200 | not shown |
| T2(C-E) | correction-induced errors < 1 per 100 | 3.13 | [1.14, 5.64] | 0.9840 | not shown |
| T3(C-E) | more net errors prevented than the full panel cut to its budget | 0.14 | [-3.07, 3.36] | 0.5015 | not shown |
| T1(C-S) | net errors prevented > 0 | -0.57 | [-4.36, 2.94] | 0.6240 | not shown |
| T2(C-S) | correction-induced errors < 1 per 100 | 4.55 | [1.88, 7.55] | 0.9980 | not shown |
| T3(C-S) | more net errors prevented than the full panel cut to its budget | -0.14 | [-4.09, 3.77] | 0.5345 | not shown |

**T4** (C-S minus C-E β=30, equal budget, two-sided): net -1.00 [-4.12, 1.92]; correction-induced errors 3.41 [0.98, 6.16]; cost $0.00185 vs $0.00053.

## Every strategy (checker pass 1; per 100 readable paid answers)

| Strategy | Accuracy after | Error reduction, points | Fixes | Correction-induced errors [95%] | Net [95%] | $ per answer | $ per net error | Review per 100 | s per answer | Recall | False alarms |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B3 Self-check, gemma breaks ties | 81.1% | 1.85 | 2.28 | 0.43 [0.00, 1.25] | 1.85 [0.56, 3.16] | $0.00952 | $0.515 | 7.11 | 18.99 | 45.2% | 5.0% |
| C-E Frozen engine β=30 (equal budget) | 79.7% | 0.43 | 1.56 | 1.14 [0.28, 2.34] | 0.43 [-1.28, 2.18] | $0.00053 | $0.125 | 13.23 | 17.81 | 48.6% | 7.5% |
| B0 No check | 79.2% | 0.00 | 0.00 | 0.00 [0.00, 0.00] | 0.00 [0.00, 0.00] | $0.00000 | – | 0.00 | 0.00 | 0.0% | 0.0% |
| C-E Frozen engine β=0 | 79.2% | 0.00 | 3.13 | 3.13 [1.14, 5.64] | 0.00 [-3.22, 2.81] | $0.00327 | – | 30.87 | 85.12 | 72.6% | 29.8% |
| B1a Program checker, flag only | 79.2% | 0.00 | 0.00 | 0.00 [0.00, 0.00] | 0.00 [0.00, 0.00] | $0.00256 | – | 27.03 | 7.98 | 53.4% | 20.1% |
| B4a gpt-oss-120b, flag only | 79.2% | 0.00 | 0.00 | 0.00 [0.00, 0.00] | 0.00 [0.00, 0.00] | $0.00281 | – | 33.00 | 8.27 | 71.9% | 22.8% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | 78.8% | -0.43 | 3.56 | 3.98 [1.71, 6.60] | -0.43 [-3.82, 2.78] | $0.00537 | – | 16.79 | 10.44 | 53.4% | 20.1% |
| C-S Escalation gemma -> gpt-oss-120b | 78.7% | -0.57 | 3.98 | 4.55 [1.88, 7.55] | -0.57 [-4.36, 2.94] | $0.00185 | – | 19.63 | 43.54 | 78.1% | 22.4% |
| B2 Full panel, majority | 76.2% | -2.99 | 5.83 | 8.82 [5.13, 12.80] | -2.99 [-8.03, 1.74] | $0.010 | – | 63.44 | 116.66 | 98.6% | 77.0% |
| B1b Program checker, replace on disagreement | 67.9% | -11.38 | 4.55 | 15.93 [11.13, 21.13] | -11.38 [-17.18, -5.77] | $0.00256 | – | 0.00 | 7.98 | 53.4% | 20.1% |
| B4b gpt-oss-120b, replace on disagreement | 67.3% | -11.95 | 6.12 | 18.07 [12.94, 23.16] | -11.95 [-17.91, -5.96] | $0.00281 | – | 0.00 | 8.27 | 71.9% | 22.8% |

## Budget-matched baselines at C-E's cost ($0.00327 per answer)

| Baseline | Net [95%] | Correction-induced errors | Candidate minus baseline, net [95%] |
|---|---|---|---|
| B1b Program checker, replace on disagreement | -11.38 [-17.18, -5.77] | 15.93 | [5.62, 16.97] |
| B2 Full panel, majority | -0.14 [-3.39, 3.17] | 4.13 | [-3.07, 3.36] |
| B3 Self-check, gemma breaks ties | 1.71 [0.56, 2.88] | 0.28 | [-5.03, 1.39] |
| B4b gpt-oss-120b, replace on disagreement | -11.95 [-17.91, -5.96] | 18.07 | [6.92, 16.91] |

## Budget-matched baselines at C-S's cost ($0.00185 per answer)

| Baseline | Net [95%] | Correction-induced errors | Candidate minus baseline, net [95%] |
|---|---|---|---|
| B1b Program checker, replace on disagreement | -8.82 [-14.02, -3.86] | 13.37 | [3.09, 13.15] |
| B2 Full panel, majority | -0.43 [-3.00, 2.04] | 2.99 | [-4.09, 3.77] |
| B3 Self-check, gemma breaks ties | 0.85 [-0.14, 1.84] | 0.28 | [-5.29, 2.17] |
| B4b gpt-oss-120b, replace on disagreement | -7.25 [-12.03, -2.46] | 12.80 | [2.71, 11.00] |

## Stability (T5)

| Strategy | Net, pass 1 [95%] | Net, pass 2 [95%] | Pass 1 − pass 2 [95%] | Errors induced, pass 1 / pass 2 | Decision agreement | Replacement agreement | Net, Claude run A / run B | Verdict |
|---|---|---|---|---|---|---|---|---|
| C-E Frozen engine β=0 | 0.00 [-3.22, 2.81] | -1.42 [-4.82, 1.87] | [-1.85, 4.53] | 3.13 / 4.41 | 68.6% | 25.0% | 0.29 / -0.28 | as on pass 1 |
| C-S Escalation gemma -> gpt-oss-120b | -0.57 [-4.36, 2.94] | -0.28 [-3.86, 3.05] | [-3.35, 2.67] | 4.55 / 4.13 | 79.8% | 42.9% | -0.57 / -0.57 | as on pass 1 |
| C-E Frozen engine β=30 (equal budget) | 0.43 [-1.28, 2.18] | 0.43 [-1.27, 2.20] | [-0.88, 0.86] | 1.14 / 1.28 | 91.0% | 63.0% | 0.29 / 0.57 |  |
| B1b Program checker, replace on disagreement | -11.38 [-17.18, -5.77] | -7.97 [-13.21, -2.76] | [-9.09, 2.28] | 15.93 / 13.09 | 74.1% | 23.9% | -12.00 / -10.76 |  |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | -0.43 [-3.82, 2.78] | -2.13 [-5.52, 1.12] | [-1.11, 4.53] | 3.98 / 4.84 | 75.1% | 33.9% | -0.29 / -0.57 |  |
| B2 Full panel, majority | -2.99 [-8.03, 1.74] | -5.69 [-10.54, -1.15] | [-1.58, 7.16] | 8.82 / 9.96 | 70.3% | 26.7% | -2.86 / -3.12 |  |
| B3 Self-check, gemma breaks ties | 1.85 [0.56, 3.16] | 2.56 [1.45, 3.88] | [-2.41, 0.56] | 0.43 / 0.00 | 95.7% | 41.9% | 2.29 / 1.42 |  |
| B4b gpt-oss-120b, replace on disagreement | -11.95 [-17.91, -5.96] | -16.64 [-22.87, -10.57] | [-2.12, 11.46] | 18.07 / 21.05 | 64.7% | 16.6% | -12.29 / -11.61 |  |

## Against deterministic verification (T6)

| Comparison | All: net difference [95%] | Where the program answered: items, net difference [95%] |
|---|---|---|
| C-E vs B1b Program checker, replace on disagreement | 11.38 [5.62, 16.97] | 538, 14.31 [6.77, 21.68] |
| C-E vs B1c Program checker, replace only if gpt-oss-120b gives the same alternative | 0.43 [-2.84, 3.70] | 538, 0.00 [-4.13, 4.16] |
| C-S vs B1b Program checker, replace on disagreement | 10.81 [5.08, 16.38] | 538, 12.45 [5.17, 19.66] |
| C-S vs B1c Program checker, replace only if gpt-oss-120b gives the same alternative | -0.14 [-3.38, 2.77] | 538, -1.86 [-5.67, 1.74] |

## Paid accuracy and stated-confidence calibration

| Arm | Readable | Wrong | Accuracy (readable) | Accuracy (unreadable = wrong) |
|---|---|---|---|---|
| HA | 165 | 46 | 72.1% | 59.5% |
| HB | 165 | 44 | 73.3% | 60.5% |
| SA | 185 | 25 | 86.5% | 80.0% |
| SB | 188 | 31 | 83.5% | 78.5% |

| Arm | <70 | 70-84 | 85-94 | 95+ | na |
|---|---|---|---|---|---|
| HA | 46: 45.7% | 43: 69.8% | 70: 90.0% | 6: 83.3% | 0: – |
| HB | 35: 48.6% | 55: 67.3% | 65: 89.2% | 10: 90.0% | 0: – |
| SA | 26: 50.0% | 53: 86.8% | 68: 92.6% | 38: 100.0% | 0: – |
| SB | 29: 55.2% | 52: 73.1% | 68: 94.1% | 39: 100.0% | 0: – |

## Checkers (coverage, accuracy when answered)

| Source | Pass 1 | Pass 2 |
|---|---|---|
| deepseek-v4-pro@deepinfra | 92.0%, 39.1% | 93.5%, 41.7% |
| gemma-4-31b@deepinfra | 93.5%, 66.3% | 93.0%, 64.5% |
| gpt-oss-120b@groq | 82.0%, 62.2% | 87.0%, 58.0% |
| gpt-oss-20b@groq | 65.0%, 63.8% | 66.0%, 57.6% |
| mistral-small-2603@mistral | 92.5%, 30.8% | 93.0%, 29.6% |
| qwen3-32b@deepinfra | 46.5%, 50.5% | 44.0%, 46.6% |
| gpt-oss-120b-program@groq | 74.0%, 65.5% | 77.0%, 67.5% |

## By source (descriptive)

**bbeh**: 334 paid answers, 94 wrong.

| Strategy | Net per 100 | Correction-induced errors | Accuracy after |
|---|---|---|---|
| B0 No check | 0.00 | 0.00 | 71.9% |
| C-E Frozen engine β=0 | 1.50 | 2.99 | 73.4% |
| C-E Frozen engine β=30 (equal budget) | 1.50 | 1.20 | 73.4% |
| C-S Escalation gemma -> gpt-oss-120b | 3.29 | 2.69 | 75.1% |
| B1a Program checker, flag only | 0.00 | 0.00 | 71.9% |
| B1b Program checker, replace on disagreement | -8.98 | 15.27 | 62.9% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | 2.69 | 2.69 | 74.6% |
| B2 Full panel, majority | 0.60 | 8.08 | 72.5% |
| B3 Self-check, gemma breaks ties | 2.69 | 0.30 | 74.6% |
| B4a gpt-oss-120b, flag only | 0.00 | 0.00 | 71.9% |
| B4b gpt-oss-120b, replace on disagreement | -7.19 | 15.87 | 64.7% |

**omni**: 369 paid answers, 52 wrong.

| Strategy | Net per 100 | Correction-induced errors | Accuracy after |
|---|---|---|---|
| B0 No check | 0.00 | 0.00 | 85.9% |
| C-E Frozen engine β=0 | -1.36 | 3.25 | 84.6% |
| C-E Frozen engine β=30 (equal budget) | -0.54 | 1.08 | 85.4% |
| C-S Escalation gemma -> gpt-oss-120b | -4.07 | 6.23 | 81.8% |
| B1a Program checker, flag only | 0.00 | 0.00 | 85.9% |
| B1b Program checker, replace on disagreement | -13.55 | 16.53 | 72.4% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | -3.25 | 5.15 | 82.7% |
| B2 Full panel, majority | -6.23 | 9.49 | 79.7% |
| B3 Self-check, gemma breaks ties | 1.08 | 0.54 | 87.0% |
| B4a gpt-oss-120b, flag only | 0.00 | 0.00 | 85.9% |
| B4b gpt-oss-120b, replace on disagreement | -16.26 | 20.05 | 69.6% |


## By answer type (descriptive)

**word**: 129 paid answers, 42 wrong.

| Strategy | Net per 100 | Correction-induced errors | Accuracy after |
|---|---|---|---|
| B0 No check | 0.00 | 0.00 | 67.4% |
| C-E Frozen engine β=0 | 0.78 | 7.75 | 68.2% |
| C-E Frozen engine β=30 (equal budget) | 4.65 | 1.55 | 72.1% |
| C-S Escalation gemma -> gpt-oss-120b | 1.55 | 9.30 | 69.0% |
| B1a Program checker, flag only | 0.00 | 0.00 | 67.4% |
| B1b Program checker, replace on disagreement | -4.65 | 11.63 | 62.8% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | 0.00 | 6.20 | 67.4% |
| B2 Full panel, majority | -1.55 | 10.85 | 65.9% |
| B3 Self-check, gemma breaks ties | 3.88 | 0.00 | 71.3% |
| B4a gpt-oss-120b, flag only | 0.00 | 0.00 | 67.4% |
| B4b gpt-oss-120b, replace on disagreement | -6.98 | 17.83 | 60.5% |

**numeric**: 460 paid answers, 62 wrong.

| Strategy | Net per 100 | Correction-induced errors | Accuracy after |
|---|---|---|---|
| B0 No check | 0.00 | 0.00 | 86.5% |
| C-E Frozen engine β=0 | 0.22 | 2.17 | 86.7% |
| C-E Frozen engine β=30 (equal budget) | -0.43 | 0.87 | 86.1% |
| C-S Escalation gemma -> gpt-oss-120b | -1.96 | 4.13 | 84.6% |
| B1a Program checker, flag only | 0.00 | 0.00 | 86.5% |
| B1b Program checker, replace on disagreement | -11.96 | 16.30 | 74.6% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | 0.00 | 3.26 | 86.5% |
| B2 Full panel, majority | -3.70 | 7.83 | 82.8% |
| B3 Self-check, gemma breaks ties | 1.30 | 0.43 | 87.8% |
| B4a gpt-oss-120b, flag only | 0.00 | 0.00 | 86.5% |
| B4b gpt-oss-120b, replace on disagreement | -13.91 | 18.26 | 72.6% |

**letter**: 114 paid answers, 42 wrong.

| Strategy | Net per 100 | Correction-induced errors | Accuracy after |
|---|---|---|---|
| B0 No check | 0.00 | 0.00 | 63.2% |
| C-E Frozen engine β=0 | -1.75 | 1.75 | 61.4% |
| C-E Frozen engine β=30 (equal budget) | -0.88 | 1.75 | 62.3% |
| C-S Escalation gemma -> gpt-oss-120b | 2.63 | 0.88 | 65.8% |
| B1a Program checker, flag only | 0.00 | 0.00 | 63.2% |
| B1b Program checker, replace on disagreement | -16.67 | 19.30 | 46.5% |
| B1c Program checker, replace only if gpt-oss-120b gives the same alternative | -2.63 | 4.39 | 60.5% |
| B2 Full panel, majority | -1.75 | 10.53 | 61.4% |
| B3 Self-check, gemma breaks ties | 1.75 | 0.88 | 64.9% |
| B4a gpt-oss-120b, flag only | 0.00 | 0.00 | 63.2% |
| B4b gpt-oss-120b, replace on disagreement | -9.65 | 17.54 | 53.5% |

