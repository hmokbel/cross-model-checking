# Round 4 correction analysis — EXPLORATORY (primary (pinned), checker pass 1)

The holdout has already been examined, so nothing here is validated. 1600 paid answers on 400 questions, 37 wrong before any check (accuracy 97.7%). Intervals: 95%, question bootstrap (2,000), paired across strategies.

Net = fixes (wrong -> right) minus breakages (right -> wrong), per 100 paid answers. Cost per net error prevented = total cost / net errors prevented (∞ when the net could be 0 or below).

## Every strategy (sorted by net errors prevented)

| Strategy | Accuracy after | Error reduction, points | Relative | Fixes | Breaks | Net per 100 [95%] | $ per answer | $ per net error prevented [95%] | Left for review per 100 |
|---|---|---|---|---|---|---|---|---|---|
| Full panel (6), majority answer | 99.3% | 1.63 | 70.3% | 1.63 | 0.00 | 1.63 [1.00, 2.31] | $0.00323 | $0.199 [$0.140, $0.333] | 29.44 |
| Self-check, tie-break by cheapest checker | 98.9% | 1.25 | 54.1% | 1.25 | 0.00 | 1.25 [0.75, 1.88] | $0.00526 | $0.421 [$0.281, $0.701] | 0.75 |
| Escalate gemma-4-31b@deepinfra -> gpt-oss-120b@groq | 98.9% | 1.19 | 51.4% | 1.44 | 0.25 | 1.19 [0.38, 1.94] | $0.00034 | $0.028 [$0.017, $0.094] | 1.25 |
| Escalate gpt-oss-120b@groq -> gemma-4-31b@deepinfra | 98.9% | 1.19 | 51.4% | 1.44 | 0.25 | 1.19 [0.38, 1.94] | $0.00067 | $0.057 [$0.034, $0.189] | 1.25 |
| Adaptive engine (frozen) β=30 | 98.9% | 1.19 | 51.4% | 1.19 | 0.00 | 1.19 [0.63, 1.75] | $0.00037 | $0.031 [$0.021, $0.058] | 0.00 |
| Escalate gpt-oss-20b@groq -> gemma-4-31b@deepinfra | 98.8% | 1.13 | 48.6% | 1.13 | 0.00 | 1.13 [0.63, 1.75] | $0.00041 | $0.036 [$0.023, $0.069] | 1.56 |
| Adaptive engine (frozen) β=100 | 98.8% | 1.06 | 45.9% | 1.06 | 0.00 | 1.06 [0.56, 1.69] | $0.00021 | $0.020 [$0.012, $0.038] | 0.00 |
| Escalate gemma-4-31b@deepinfra -> qwen3-32b@deepinfra | 98.7% | 1.00 | 43.2% | 1.00 | 0.00 | 1.00 [0.50, 1.56] | $0.00030 | $0.030 [$0.019, $0.060] | 3.50 |
| Escalate qwen3-32b@deepinfra -> gemma-4-31b@deepinfra | 98.7% | 1.00 | 43.2% | 1.00 | 0.00 | 1.00 [0.50, 1.56] | $0.00081 | $0.081 [$0.052, $0.160] | 1.00 |
| Adaptive engine (frozen) β=10 | 98.6% | 0.94 | 40.5% | 1.44 | 0.50 | 0.94 [-0.06, 1.81] | $0.00050 | $0.053 [$0.026, ∞] | 0.00 |
| Escalate gpt-oss-20b@groq -> qwen3-32b@deepinfra | 98.6% | 0.88 | 37.8% | 0.88 | 0.00 | 0.88 [0.44, 1.44] | $0.00047 | $0.054 [$0.033, $0.110] | 3.81 |
| Escalate qwen3-32b@deepinfra -> gpt-oss-20b@groq | 98.6% | 0.88 | 37.8% | 0.88 | 0.00 | 0.88 [0.44, 1.44] | $0.00085 | $0.097 [$0.059, $0.197] | 2.19 |
| Adaptive engine (frozen) β=0 | 98.6% | 0.88 | 37.8% | 1.38 | 0.50 | 0.88 [-0.13, 1.75] | $0.00074 | $0.084 [$0.041, ∞] | 0.00 |
| Escalate deepseek-v4-pro@deepinfra -> gemma-4-31b@deepinfra | 98.5% | 0.81 | 35.1% | 1.06 | 0.25 | 0.81 [0.06, 1.56] | $0.00093 | $0.115 [$0.060, $1.578] | 3.69 |
| Escalate gemma-4-31b@deepinfra -> deepseek-v4-pro@deepinfra | 98.5% | 0.81 | 35.1% | 1.06 | 0.25 | 0.81 [0.06, 1.56] | $0.00029 | $0.036 [$0.019, $0.517] | 3.69 |
| Escalate deepseek-v4-pro@deepinfra -> gpt-oss-120b@groq | 98.4% | 0.75 | 32.4% | 1.00 | 0.25 | 0.75 [0.00, 1.44] | $0.00107 | $0.143 [$0.075, ∞] | 1.56 |
| Escalate deepseek-v4-pro@deepinfra -> gpt-oss-20b@groq | 98.4% | 0.75 | 32.4% | 0.75 | 0.00 | 0.75 [0.31, 1.25] | $0.00099 | $0.133 [$0.080, $0.302] | 3.25 |
| Escalate deepseek-v4-pro@deepinfra -> qwen3-32b@deepinfra | 98.4% | 0.75 | 32.4% | 0.75 | 0.00 | 0.75 [0.38, 1.25] | $0.00103 | $0.137 [$0.083, $0.301] | 4.06 |
| Escalate gpt-oss-120b@groq -> deepseek-v4-pro@deepinfra | 98.4% | 0.75 | 32.4% | 1.00 | 0.25 | 0.75 [0.00, 1.44] | $0.00071 | $0.095 [$0.050, ∞] | 1.56 |
| Escalate gpt-oss-20b@groq -> deepseek-v4-pro@deepinfra | 98.4% | 0.75 | 32.4% | 0.75 | 0.00 | 0.75 [0.31, 1.25] | $0.00047 | $0.062 [$0.038, $0.138] | 2.88 |
| Escalate qwen3-32b@deepinfra -> deepseek-v4-pro@deepinfra | 98.4% | 0.75 | 32.4% | 0.75 | 0.00 | 0.75 [0.38, 1.25] | $0.00084 | $0.112 [$0.068, $0.248] | 1.38 |
| Escalate gemma-4-31b@deepinfra -> gpt-oss-20b@groq | 98.4% | 0.69 | 29.7% | 1.06 | 0.38 | 0.69 [-0.13, 1.44] | $0.00028 | $0.041 [$0.019, ∞] | 1.94 |
| Escalate gpt-oss-120b@groq -> qwen3-32b@deepinfra | 98.3% | 0.63 | 27.0% | 0.88 | 0.25 | 0.63 [-0.19, 1.25] | $0.00072 | $0.116 [$0.056, ∞] | 2.31 |
| Escalate qwen3-32b@deepinfra -> gpt-oss-120b@groq | 98.3% | 0.63 | 27.0% | 0.88 | 0.25 | 0.63 [-0.19, 1.25] | $0.00087 | $0.139 [$0.068, ∞] | 0.63 |
| Escalate mistral-small-2603@mistral -> qwen3-32b@deepinfra | 98.2% | 0.50 | 21.6% | 0.50 | 0.00 | 0.50 [0.19, 0.88] | $0.00053 | $0.105 [$0.060, $0.286] | 6.69 |
| Escalate qwen3-32b@deepinfra -> mistral-small-2603@mistral | 98.2% | 0.50 | 21.6% | 0.50 | 0.00 | 0.50 [0.19, 0.88] | $0.00081 | $0.162 [$0.095, $0.432] | 3.13 |
| Escalate gpt-oss-120b@groq -> mistral-small-2603@mistral | 98.1% | 0.44 | 18.9% | 0.69 | 0.25 | 0.44 [-0.31, 1.06] | $0.00068 | $0.154 [$0.064, ∞] | 2.88 |
| Escalate mistral-small-2603@mistral -> gpt-oss-120b@groq | 98.1% | 0.44 | 18.9% | 0.69 | 0.25 | 0.44 [-0.31, 1.06] | $0.00056 | $0.128 [$0.053, ∞] | 2.88 |
| Adaptive engine (frozen) β=300 | 97.9% | 0.25 | 10.8% | 0.25 | 0.00 | 0.25 [0.00, 0.56] | $0.00003 | $0.013 [$0.00585, ∞] | 0.00 |
| Escalate gemma-4-31b@deepinfra -> mistral-small-2603@mistral | 97.9% | 0.19 | 8.1% | 0.69 | 0.50 | 0.19 [-0.69, 0.88] | $0.00024 | $0.128 [$0.027, ∞] | 4.81 |
| Escalate mistral-small-2603@mistral -> gemma-4-31b@deepinfra | 97.9% | 0.19 | 8.1% | 0.69 | 0.50 | 0.19 [-0.69, 0.88] | $0.00032 | $0.170 [$0.035, ∞] | 4.81 |
| Escalate mistral-small-2603@mistral -> deepseek-v4-pro@deepinfra | 97.8% | 0.06 | 2.7% | 0.56 | 0.50 | 0.06 [-0.81, 0.81] | $0.00054 | $0.857 [$0.065, ∞] | 7.88 |
| No check | 97.7% | 0.00 | 0.0% | 0.00 | 0.00 | 0.00 [0.00, 0.00] | $0.00000 | – [∞, ∞] | 0.00 |
| Self-check, flag only | 97.7% | 0.00 | 0.0% | 0.00 | 0.00 | 0.00 [0.00, 0.00] | $0.00525 | – [∞, ∞] | 3.25 |
| Escalate gpt-oss-20b@groq -> mistral-small-2603@mistral | 97.7% | 0.00 | 0.0% | 0.50 | 0.50 | 0.00 [-0.88, 0.69] | $0.00041 | – [$0.063, ∞] | 4.75 |
| Escalate mistral-small-2603@mistral -> gpt-oss-20b@groq | 97.7% | 0.00 | 0.0% | 0.50 | 0.50 | 0.00 [-0.88, 0.69] | $0.00044 | – [$0.066, ∞] | 5.25 |
| Escalate deepseek-v4-pro@deepinfra -> mistral-small-2603@mistral | 97.5% | -0.19 | -8.1% | 0.56 | 0.75 | -0.19 [-1.25, 0.63] | $0.00094 | – [$0.143, ∞] | 7.88 |
| Fixed gpt-oss-120b@groq, replace on disagreement | 97.0% | -0.69 | -29.7% | 1.81 | 2.50 | -0.69 [-2.38, 0.94] | $0.00066 | – [$0.070, ∞] | 0.00 |
| Fixed qwen3-32b@deepinfra, replace on disagreement | 95.7% | -2.00 | -86.5% | 1.25 | 3.25 | -2.00 [-4.00, -0.25] | $0.00080 | – [∞, ∞] | 0.00 |
| Fixed gemma-4-31b@deepinfra, replace on disagreement | 94.3% | -3.38 | -145.9% | 1.56 | 4.94 | -3.38 [-5.75, -1.13] | $0.00022 | – [∞, ∞] | 0.00 |
| Fixed gpt-oss-20b@groq, replace on disagreement | 93.9% | -3.81 | -164.9% | 1.31 | 5.13 | -3.81 [-5.94, -1.75] | $0.00039 | – [∞, ∞] | 0.00 |
| Fixed deepseek-v4-pro@deepinfra, replace on disagreement | 89.5% | -8.19 | -354.1% | 1.13 | 9.31 | -8.19 [-11.00, -5.44] | $0.00090 | – [∞, ∞] | 0.00 |
| Fixed mistral-small-2603@mistral, replace on disagreement | 75.5% | -22.19 | -959.5% | 0.69 | 22.88 | -22.19 [-26.31, -18.13] | $0.00025 | – [∞, ∞] | 0.00 |

## Same budget as rule A ($0.00034 per answer): each strategy checks the least-confident answers first until it has spent that much

| Strategy | Accuracy after | Net per 100 [95%] | Breaks per 100 | $ per answer | Net difference vs rule A [95%] |
|---|---|---|---|---|---|
| A: Escalate gemma-4-31b@deepinfra -> gpt-oss-120b@groq | 98.9% | 1.19 [0.38, 1.94] | 0.25 | $0.00034 | — |
| Self-check, tie-break (gated) | 98.2% | 0.50 [0.19, 0.88] | 0.00 | $0.00034 | [-0.13, 1.44] |
| Full panel majority (gated) | 97.9% | 0.25 [0.06, 0.50] | 0.00 | $0.00034 | [0.13, 1.69] |
| Fixed deepseek-v4-pro@deepinfra (gated) | 91.8% | -5.94 [-8.19, -3.88] | 6.38 | $0.00034 | [4.88, 9.50] |
| Fixed gemma-4-31b@deepinfra (gated) | 94.3% | -3.38 [-5.75, -1.13] | 4.94 | $0.00022 | [2.56, 6.69] |
| Fixed gpt-oss-120b@groq (gated) | 97.2% | -0.50 [-1.69, 0.56] | 1.50 | $0.00034 | [0.69, 2.88] |
| Fixed gpt-oss-20b@groq (gated) | 94.3% | -3.38 [-5.31, -1.50] | 4.50 | $0.00034 | [2.50, 6.63] |
| Fixed mistral-small-2603@mistral (gated) | 75.5% | -22.19 [-26.31, -18.13] | 22.88 | $0.00025 | [19.25, 27.50] |
| Fixed qwen3-32b@deepinfra (gated) | 96.8% | -0.88 [-2.19, 0.19] | 1.63 | $0.00034 | [0.75, 3.44] |
| Adaptive engine (frozen) β=100 | 98.8% | 1.06 [0.56, 1.69] | 0.00 | $0.00021 | [-0.63, 0.75] |

## Same budget as rule B ($0.00067 per answer): each strategy checks the least-confident answers first until it has spent that much

| Strategy | Accuracy after | Net per 100 [95%] | Breaks per 100 | $ per answer | Net difference vs rule B [95%] |
|---|---|---|---|---|---|
| B: Escalate gpt-oss-120b@groq -> gemma-4-31b@deepinfra | 98.9% | 1.19 [0.38, 1.94] | 0.25 | $0.00067 | — |
| Self-check, tie-break (gated) | 98.3% | 0.63 [0.25, 1.00] | 0.00 | $0.00067 | [-0.19, 1.25] |
| Full panel majority (gated) | 98.1% | 0.38 [0.13, 0.69] | 0.00 | $0.00067 | [0.00, 1.56] |
| Fixed deepseek-v4-pro@deepinfra (gated) | 90.0% | -7.69 [-10.44, -5.06] | 8.63 | $0.00067 | [6.13, 11.75] |
| Fixed gemma-4-31b@deepinfra (gated) | 94.3% | -3.38 [-5.75, -1.13] | 4.94 | $0.00022 | [2.56, 6.69] |
| Fixed gpt-oss-120b@groq (gated) | 97.0% | -0.69 [-2.38, 0.94] | 2.50 | $0.00066 | [0.50, 3.50] |
| Fixed gpt-oss-20b@groq (gated) | 93.9% | -3.81 [-5.94, -1.75] | 5.13 | $0.00039 | [2.81, 7.31] |
| Fixed mistral-small-2603@mistral (gated) | 75.5% | -22.19 [-26.31, -18.13] | 22.88 | $0.00025 | [19.25, 27.50] |
| Fixed qwen3-32b@deepinfra (gated) | 96.0% | -1.69 [-3.50, -0.06] | 2.81 | $0.00067 | [1.13, 4.69] |
| Adaptive engine (frozen) β=0 | 98.6% | 0.88 [-0.13, 1.75] | 0.50 | $0.00074 | [0.00, 1.00] |

## Development vs holdout halves (net per 100; shows how unstable these estimates are). The frozen engine was fitted on the development half, so only its holdout column is out of sample.

| Strategy | Development | Holdout |
|---|---|---|
| Self-check, tie-break by cheapest checker | 1.23 (fixes 1.23, breaks 0.00) | 1.27 (fixes 1.27, breaks 0.00) |
| Full panel (6), majority answer | 1.35 (fixes 1.35, breaks 0.00) | 1.90 (fixes 1.90, breaks 0.00) |
| Escalate gemma-4-31b@deepinfra -> gpt-oss-120b@groq | 0.62 (fixes 1.11, breaks 0.49) | 1.78 (fixes 1.78, breaks 0.00) |
| Escalate gpt-oss-120b@groq -> gemma-4-31b@deepinfra | 0.62 (fixes 1.11, breaks 0.49) | 1.78 (fixes 1.78, breaks 0.00) |
| Adaptive engine (frozen) β=0 | 0.12 (fixes 1.11, breaks 0.99) | 1.65 (fixes 1.65, breaks 0.00) |
| Adaptive engine (frozen) β=10 | 0.25 (fixes 1.23, breaks 0.99) | 1.65 (fixes 1.65, breaks 0.00) |
| Adaptive engine (frozen) β=30 | 0.99 (fixes 0.99, breaks 0.00) | 1.40 (fixes 1.40, breaks 0.00) |
| Adaptive engine (frozen) β=100 | 0.99 (fixes 0.99, breaks 0.00) | 1.14 (fixes 1.14, breaks 0.00) |
| Adaptive engine (frozen) β=300 | 0.49 (fixes 0.49, breaks 0.00) | 0.00 (fixes 0.00, breaks 0.00) |
| Fixed deepseek-v4-pro@deepinfra, replace on disagreement | -8.87 (fixes 1.11, breaks 9.98) | -7.49 (fixes 1.14, breaks 8.63) |
| Fixed gemma-4-31b@deepinfra, replace on disagreement | -4.80 (fixes 1.35, breaks 6.16) | -1.90 (fixes 1.78, breaks 3.68) |
| Fixed gpt-oss-120b@groq, replace on disagreement | -1.97 (fixes 1.23, breaks 3.20) | 0.63 (fixes 2.41, breaks 1.78) |
| Fixed gpt-oss-20b@groq, replace on disagreement | -3.20 (fixes 1.11, breaks 4.31) | -4.44 (fixes 1.52, breaks 5.96) |
| Fixed mistral-small-2603@mistral, replace on disagreement | -23.15 (fixes 0.49, breaks 23.65) | -21.19 (fixes 0.89, breaks 22.08) |
| Fixed qwen3-32b@deepinfra, replace on disagreement | -1.72 (fixes 0.99, breaks 2.71) | -2.28 (fixes 1.52, breaks 3.81) |
