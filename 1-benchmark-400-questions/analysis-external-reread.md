# Round 4 analysis (external, 100 questions)

Generated 2026-12-14T04:16:41.279Z. 95% intervals: bootstrap over questions, 2000 resamples.

**PRELIMINARY.** Round 4 is a preliminary study, not a final result. Its paid answers came from Claude subagents answering 50 questions per context with no pinned settings; only the last 1,500 characters of each open-model reply were kept; some reply formats could not be read by the pinned grader; and it is a single run of one design. A clean independent replication (fresh questions, one call per question for every model, full replies, a grader validated in advance) is being prepared.

**SECONDARY ANALYSIS, not pre-registered.** The primary result is the pre-registered pinned reading in analysis-external.md. Here the measures and the grader (grade.mjs) are the same, but every answer the pinned grader can't read was first re-read with adaptive/reread.mjs (sha256 524b2df81940...), the same function for every source, paid and open. Limitations: its rules were written after the unreadable formats had been seen (though before any accuracy was looked at); it re-reads only the stored end of each reply (the last 1,500 characters), so an answer stated earlier is missed, and paid answers have no stored reply text, so only its reformatting rules apply to them; it changes only unreadable answers, so a readable answer that was misread (for example "2033.1 psi = 138.344 atm" read as 2033.1) stays as it is. Answers changed: paid HA 0, paid HB 0, paid SA 0, paid SB 0, deepseek-v4-pro via DeepInfra (cloud) pass 1 1, deepseek-v4-pro via DeepInfra (cloud) pass 2 1, gemma-4-31b via DeepInfra (cloud) pass 1 0, gemma-4-31b via DeepInfra (cloud) pass 2 0, gpt-oss-120b via Groq (cloud) pass 1 0, gpt-oss-120b via Groq (cloud) pass 2 0, gpt-oss-20b via Groq (cloud) pass 1 1, gpt-oss-20b via Groq (cloud) pass 2 1, mistral-small-2603 via Mistral (cloud) pass 1 1, mistral-small-2603 via Mistral (cloud) pass 2 0, qwen3-32b via DeepInfra (cloud) pass 1 4, qwen3-32b via DeepInfra (cloud) pass 2 3.

## Sources

- Paid HA: claude-haiku (subagent), 2026-12-13
- Paid HB: claude-haiku (subagent), 2026-12-13
- Paid SA: claude-sonnet (subagent), 2026-12-13
- Paid SB: claude-sonnet (subagent), 2026-12-13
- deepseek-v4-pro via DeepInfra (cloud) pass 1: deepseek/deepseek-v4-pro pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $1.3/$2.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- deepseek-v4-pro via DeepInfra (cloud) pass 2: deepseek/deepseek-v4-pro pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $1.3/$2.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gemma-4-31b via DeepInfra (cloud) pass 1: google/gemma-4-31b-it pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.19999999999999998/$0.39999999999999997 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gemma-4-31b via DeepInfra (cloud) pass 2: google/gemma-4-31b-it pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.19999999999999998/$0.39999999999999997 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gpt-oss-120b via Groq (cloud) pass 1: openai/gpt-oss-120b pinned to groq (unknown) through OpenRouter, no fallback; $0.33/$0.71 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gpt-oss-120b via Groq (cloud) pass 2: openai/gpt-oss-120b pinned to groq (unknown) through OpenRouter, no fallback; $0.33/$0.71 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gpt-oss-20b via Groq (cloud) pass 1: openai/gpt-oss-20b pinned to groq (unknown) through OpenRouter, no fallback; $0.16999999999999998/$0.36 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- gpt-oss-20b via Groq (cloud) pass 2: openai/gpt-oss-20b pinned to groq (unknown) through OpenRouter, no fallback; $0.16999999999999998/$0.36 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- mistral-small-2603 via Mistral (cloud) pass 1: mistralai/mistral-small-2603 pinned to mistral/zdr (unknown) through OpenRouter, no fallback; $0.15/$0.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- mistral-small-2603 via Mistral (cloud) pass 2: mistralai/mistral-small-2603 pinned to mistral/zdr (unknown) through OpenRouter, no fallback; $0.15/$0.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- qwen3-32b via DeepInfra (cloud) pass 1: qwen/qwen3-32b pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.08/$0.28 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- qwen3-32b via DeepInfra (cloud) pass 2: qwen/qwen3-32b pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.08/$0.28 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0

## Accuracy

| Source | All | cruxeval | math500 | gsm8k | No answer |
|---|---|---|---|---|---|
| HA (claude-haiku (subagent)) | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| HB (claude-haiku (subagent)) | 97/100 | 32/33 | 32/33 | 33/34 | 1 |
| SA (claude-sonnet (subagent)) | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| SB (claude-sonnet (subagent)) | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | 98/100 | 33/33 | 32/33 | 33/34 | 1 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | 95/100 | 30/33 | 32/33 | 33/34 | 1 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | 98/100 | 32/33 | 33/33 | 33/34 | 1 |
| gpt-oss-120b via Groq (cloud) pass 1 | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| gpt-oss-120b via Groq (cloud) pass 2 | 97/100 | 31/33 | 33/33 | 33/34 | 3 |
| gpt-oss-20b via Groq (cloud) pass 1 | 99/100 | 33/33 | 33/33 | 33/34 | 1 |
| gpt-oss-20b via Groq (cloud) pass 2 | 98/100 | 32/33 | 33/33 | 33/34 | 1 |
| mistral-small-2603 via Mistral (cloud) pass 1 | 95/100 | 29/33 | 33/33 | 33/34 | 1 |
| mistral-small-2603 via Mistral (cloud) pass 2 | 91/100 | 26/33 | 32/33 | 33/34 | 1 |
| qwen3-32b via DeepInfra (cloud) pass 1 | 98/100 | 33/33 | 31/33 | 34/34 | 1 |
| qwen3-32b via DeepInfra (cloud) pass 2 | 96/100 | 33/33 | 29/33 | 34/34 | 1 |

## Second opinions: all questions

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 396 | 6 (on 3 questions) | 99.0% | 4/392 = 1.0% (0.0% to 3.0%) | 2/6 = 33.3% (0.0% to 100.0%) | 50.0% | 0 |
| the other paid model | 792 | 12 (on 3 questions) | 99.0% | 8/784 = 1.0% (0.0% to 3.0%) | 4/12 = 33.3% (0.0% to 100.0%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 396 | 6 (on 3 questions) | 98.5% | 4/390 = 1.0% (0.0% to 3.1%) | 2/6 = 33.3% (0.0% to 100.0%) | 66.7% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 396 | 6 (on 3 questions) | 96.0% | 5/380 = 1.3% (0.0% to 3.3%) | 1/6 = 16.7% (0.0% to 100.0%) | 93.8% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 396 | 6 (on 3 questions) | 99.5% | 4/394 = 1.0% (0.0% to 3.0%) | 2/6 = 33.3% (0.0% to 100.0%) | 0.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 396 | 6 (on 3 questions) | 98.5% | 4/390 = 1.0% (0.0% to 3.0%) | 2/6 = 33.3% (0.0% to 100.0%) | 66.7% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 396 | 6 (on 3 questions) | 99.5% | 4/394 = 1.0% (0.0% to 3.0%) | 2/6 = 33.3% (0.0% to 100.0%) | 0.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 396 | 6 (on 3 questions) | 97.5% | 4/386 = 1.0% (0.0% to 3.1%) | 2/6 = 33.3% (0.0% to 100.0%) | 0.0% | 8 |
| gpt-oss-20b via Groq (cloud), pass 1 | 396 | 6 (on 3 questions) | 99.5% | 4/394 = 1.0% (0.0% to 3.0%) | 2/6 = 33.3% (0.0% to 100.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 396 | 6 (on 3 questions) | 98.5% | 4/390 = 1.0% (0.0% to 3.1%) | 2/6 = 33.3% (0.0% to 100.0%) | 66.7% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 396 | 6 (on 3 questions) | 95.5% | 4/378 = 1.1% (0.0% to 3.1%) | 2/6 = 33.3% (0.0% to 100.0%) | 88.9% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 396 | 6 (on 3 questions) | 91.7% | 4/363 = 1.1% (0.0% to 3.3%) | 2/6 = 33.3% (0.0% to 100.0%) | 93.9% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 396 | 6 (on 3 questions) | 96.5% | 0/382 = 0.0% (at most 3.1%) | 6/6 = 100.0% (at least 36.8%) | 57.1% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 396 | 6 (on 3 questions) | 94.4% | 0/374 = 0.0% (at most 3.1%) | 6/6 = 100.0% (at least 36.8%) | 57.1% | 8 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval -0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = -0.0 points, 95% interval -0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = -0.0 points, 95% interval -0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = -0.0 points, 95% interval -0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.1 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -1.0 points, 95% interval -3.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 66.7 points, 95% interval 0.0 to 100.0 (includes zero: not shown)

## Second opinions: cruxeval

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 128 | 1 (on 1 questions) | 98.4% | 0/126 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 50.0% | 0 |
| the other paid model | 256 | 2 (on 1 questions) | 98.4% | 0/252 = 0.0% (at most 8.9%) | 2/2 = 100.0% (at least 5.0%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 128 | 1 (on 1 questions) | 91.4% | 1/117 = 0.9% (0.0% to 3.2%) | 0/1 = 0.0% (0.0% to 0.0%) | 100.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 128 | 1 (on 1 questions) | 96.1% | 0/123 = 0.0% (at most 9.2%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 128 | 1 (on 1 questions) | 93.0% | 0/119 = 0.0% (at most 9.5%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 8 |
| gpt-oss-20b via Groq (cloud), pass 1 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 128 | 1 (on 1 questions) | 96.1% | 0/123 = 0.0% (at most 9.2%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 128 | 1 (on 1 questions) | 86.7% | 0/111 = 0.0% (at most 10.1%) | 1/1 = 100.0% (at least 5.0%) | 94.1% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 128 | 1 (on 1 questions) | 78.1% | 0/100 = 0.0% (at most 11.3%) | 1/1 = 100.0% (at least 5.0%) | 96.4% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 128 | 1 (on 1 questions) | 99.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)

## Second opinions: math500

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 132 | 1 (on 1 questions) | 98.5% | 0/130 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 50.0% | 0 |
| the other paid model | 264 | 2 (on 1 questions) | 98.5% | 0/260 = 0.0% (at most 8.7%) | 2/2 = 100.0% (at least 5.0%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 132 | 1 (on 1 questions) | 96.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 132 | 1 (on 1 questions) | 96.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 132 | 1 (on 1 questions) | 99.2% | 0/131 = 0.0% (at most 8.7%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 132 | 1 (on 1 questions) | 96.2% | 0/127 = 0.0% (at most 8.9%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 132 | 1 (on 1 questions) | 93.2% | 0/123 = 0.0% (at most 9.2%) | 1/1 = 100.0% (at least 5.0%) | 88.9% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 132 | 1 (on 1 questions) | 87.1% | 0/115 = 0.0% (at most 9.8%) | 1/1 = 100.0% (at least 5.0%) | 88.9% | 8 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)

## Second opinions: gsm8k

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| the other paid model | 272 | 8 (on 1 questions) | 100.0% | 8/272 = 2.9% (0.0% to 8.6%) | 0/8 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 136 | 4 (on 1 questions) | 100.0% | 4/136 = 2.9% (0.0% to 8.6%) | 0/4 = 0.0% (0.0% to 0.0%) | n/a | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 136 | 4 (on 1 questions) | 97.1% | 0/132 = 0.0% (at most 8.7%) | 4/4 = 100.0% (at least 5.0%) | 0.0% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 136 | 4 (on 1 questions) | 97.1% | 0/132 = 0.0% (at most 8.7%) | 4/4 = 100.0% (at least 5.0%) | 0.0% | 0 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -2.9 points, 95% interval -8.6 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 100.0 points, 95% interval 100.0 to 100.0 (excludes zero)

## Two passes of the same open model

| Model | Both passes agree with the paid answer | Passes agree with each other, not with it | Passes differ | No second answer |
|---|---|---|---|---|
| deepseek-v4-pro via DeepInfra (cloud) | 375 (4 paid wrong) | 1 (1 paid wrong) | 20 (1 paid wrong) | 0 |
| gemma-4-31b via DeepInfra (cloud) | 390 (4 paid wrong) | 2 (2 paid wrong) | 4 (0 paid wrong) | 0 |
| gpt-oss-120b via Groq (cloud) | 386 (4 paid wrong) | 2 (2 paid wrong) | 0 (0 paid wrong) | 8 |
| gpt-oss-20b via Groq (cloud) | 390 (4 paid wrong) | 2 (2 paid wrong) | 4 (0 paid wrong) | 0 |
| mistral-small-2603 via Mistral (cloud) | 359 (4 paid wrong) | 5 (1 paid wrong) | 32 (1 paid wrong) | 0 |
| qwen3-32b via DeepInfra (cloud) | 370 (0 paid wrong) | 6 (6 paid wrong) | 12 (0 paid wrong) | 8 |

## Error overlap

| A | B | A wrong | B wrong | Both wrong | Same wrong answer | Kappa |
|---|---|---|---|---|---|---|
| HA (claude-haiku (subagent)) | HB (claude-haiku (subagent)) | 1 | 3 | 1 | 1 | 0.49 |
| HA (claude-haiku (subagent)) | SA (claude-sonnet (subagent)) | 1 | 1 | 1 | 1 | 1.00 |
| HA (claude-haiku (subagent)) | SB (claude-sonnet (subagent)) | 1 | 1 | 1 | 1 | 1.00 |
| HA (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 1 | 2 | 1 | 1 | 0.66 |
| HA (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 1 | 5 | 1 | 1 | 0.32 |
| HA (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| HA (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| HA (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| HA (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 1 | 3 | 1 | 1 | 0.49 |
| HA (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| HA (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| HA (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| HA (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| HA (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| HA (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| HB (claude-haiku (subagent)) | SA (claude-sonnet (subagent)) | 3 | 1 | 1 | 1 | 0.49 |
| HB (claude-haiku (subagent)) | SB (claude-sonnet (subagent)) | 3 | 1 | 1 | 1 | 0.49 |
| HB (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 3 | 2 | 1 | 1 | 0.39 |
| HB (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 3 | 5 | 2 | 2 | 0.48 |
| HB (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 3 | 1 | 1 | 1 | 0.49 |
| HB (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 3 | 2 | 1 | 1 | 0.39 |
| HB (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 3 | 1 | 1 | 1 | 0.49 |
| HB (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 3 | 3 | 1 | 1 | 0.31 |
| HB (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 3 | 1 | 1 | 1 | 0.49 |
| HB (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 3 | 2 | 1 | 1 | 0.39 |
| HB (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 3 | 5 | 1 | 1 | 0.22 |
| HB (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 3 | 9 | 2 | 1 | 0.30 |
| HB (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 3 | 2 | 0 | 0 | -0.02 |
| HB (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 3 | 4 | 0 | 0 | -0.04 |
| SA (claude-sonnet (subagent)) | SB (claude-sonnet (subagent)) | 1 | 1 | 1 | 1 | 1.00 |
| SA (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 1 | 2 | 1 | 1 | 0.66 |
| SA (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 1 | 5 | 1 | 1 | 0.32 |
| SA (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SA (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| SA (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SA (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 1 | 3 | 1 | 1 | 0.49 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| SA (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| SA (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| SA (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| SA (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| SB (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 1 | 2 | 1 | 1 | 0.66 |
| SB (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 1 | 5 | 1 | 1 | 0.32 |
| SB (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SB (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| SB (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SB (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 1 | 3 | 1 | 1 | 0.49 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| SB (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| SB (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| SB (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| SB (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 2 | 5 | 1 | 1 | 0.26 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 1 | 2 | 1 | 1 | 1 | 0.66 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 2 | 2 | 2 | 1 | 1 | 0.49 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 1 | 2 | 1 | 1 | 1 | 0.66 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 2 | 3 | 1 | 1 | 0.39 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 2 | 1 | 1 | 1 | 0.66 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 2 | 2 | 1 | 1 | 0.49 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 2 | 5 | 1 | 1 | 0.26 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 2 | 9 | 1 | 1 | 0.15 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 2 | 2 | 1 | 0 | 0.49 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 2 | 4 | 0 | 0 | -0.03 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gemma-4-31b via DeepInfra (cloud) pass 1 | 5 | 1 | 1 | 1 | 0.32 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gemma-4-31b via DeepInfra (cloud) pass 2 | 5 | 2 | 1 | 1 | 0.26 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 1 | 5 | 1 | 1 | 1 | 0.32 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 2 | 5 | 3 | 1 | 1 | 0.22 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 5 | 1 | 1 | 1 | 0.32 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 5 | 2 | 1 | 1 | 0.26 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 5 | 5 | 1 | 1 | 0.16 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 5 | 9 | 3 | 2 | 0.39 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 5 | 2 | 1 | 0 | 0.26 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 5 | 4 | 1 | 0 | 0.19 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 1 | 3 | 1 | 1 | 0.49 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 1 | 2 | 1 | 1 | 1 | 0.66 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 2 | 2 | 3 | 1 | 1 | 0.39 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 2 | 1 | 1 | 1 | 0.66 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 2 | 2 | 1 | 1 | 0.49 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 2 | 5 | 2 | 1 | 0.56 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 2 | 9 | 2 | 1 | 0.34 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 2 | 2 | 0 | 0 | -0.02 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 2 | 4 | 0 | 0 | -0.03 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 1 | 3 | 1 | 1 | 0.49 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 1 | 1 | 1 | 1 | 1.00 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| gpt-oss-120b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| gpt-oss-120b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| gpt-oss-120b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| gpt-oss-120b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 3 | 1 | 1 | 1 | 0.49 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 3 | 2 | 1 | 1 | 0.39 |
| gpt-oss-120b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 3 | 5 | 1 | 1 | 0.22 |
| gpt-oss-120b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 3 | 9 | 2 | 1 | 0.30 |
| gpt-oss-120b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 3 | 2 | 0 | 0 | -0.02 |
| gpt-oss-120b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 3 | 4 | 0 | 0 | -0.04 |
| gpt-oss-20b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 1 | 2 | 1 | 1 | 0.66 |
| gpt-oss-20b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 1 | 5 | 1 | 1 | 0.32 |
| gpt-oss-20b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 1 | 9 | 1 | 1 | 0.19 |
| gpt-oss-20b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 1 | 2 | 0 | 0 | -0.01 |
| gpt-oss-20b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 1 | 4 | 0 | 0 | -0.02 |
| gpt-oss-20b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 2 | 5 | 1 | 1 | 0.26 |
| gpt-oss-20b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 2 | 9 | 1 | 1 | 0.15 |
| gpt-oss-20b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 2 | 2 | 0 | 0 | -0.02 |
| gpt-oss-20b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 2 | 4 | 0 | 0 | -0.03 |
| mistral-small-2603 via Mistral (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 5 | 9 | 4 | 2 | 0.54 |
| mistral-small-2603 via Mistral (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 5 | 2 | 0 | 0 | -0.03 |
| mistral-small-2603 via Mistral (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 5 | 4 | 0 | 0 | -0.05 |
| mistral-small-2603 via Mistral (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 9 | 2 | 0 | 0 | -0.03 |
| mistral-small-2603 via Mistral (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 9 | 4 | 0 | 0 | -0.06 |
| qwen3-32b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 2 | 4 | 1 | 0 | 0.32 |

## Stated confidence

- claude-haiku (subagent): AUROC 0.77 over 200 answers. below 50: flags 0.0%, catches 0.0%; below 60: flags 1.0%, catches 25.0%; below 70: flags 2.0%, catches 25.0%; below 80: flags 3.5%, catches 25.0%; below 85: flags 8.5%, catches 50.0%; below 90: flags 21.0%, catches 75.0%; below 95: flags 40.0%, catches 75.0%; below 100: flags 100.0%, catches 100.0%
- claude-sonnet (subagent): AUROC 0.93 over 200 answers. below 50: flags 0.0%, catches 0.0%; below 60: flags 0.0%, catches 0.0%; below 70: flags 0.0%, catches 0.0%; below 80: flags 1.0%, catches 0.0%; below 85: flags 1.0%, catches 0.0%; below 90: flags 2.0%, catches 0.0%; below 95: flags 10.5%, catches 100.0%; below 100: flags 100.0%, catches 100.0%

## Mistakes

6 paid mistakes on 3 distinct questions. By kind: gsm8k/gsm8k 4, cruxeval/cruxeval output 1, math500/math500 level 5 1

## Open-model cost

- deepseek-v4-pro via DeepInfra (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 19603 tokens written, $0.0650 at list price ($0.3823 by the key's usage), 2.1 s per question on average (median 1.7 s, 4 at a time)
- deepseek-v4-pro via DeepInfra (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 20749 tokens written, $0.0680 at list price ($0.0624 by the key's usage), 2.5 s per question on average (median 1.8 s, 4 at a time)
- gemma-4-31b via DeepInfra (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 34519 tokens written, $0.0164 at list price ($0.0047 by the key's usage), 8.0 s per question on average (median 7.2 s, 4 at a time)
- gemma-4-31b via DeepInfra (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 33628 tokens written, $0.0160 at list price ($0.0135 by the key's usage), 6.2 s per question on average (median 5 s, 4 at a time)
- gpt-oss-120b via Groq (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 7 read without an ANSWER line, 34754 tokens written, $0.0306 at list price ($0.0459 by the key's usage), 0.9 s per question on average (median 0.7 s, 4 at a time)
- gpt-oss-120b via Groq (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 4 read without an ANSWER line, 33415 tokens written, $0.0296 at list price ($0.0000 by the key's usage), 0.9 s per question on average (median 0.7 s, 4 at a time)
- gpt-oss-20b via Groq (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 41 read without an ANSWER line, 36975 tokens written, $0.0164 at list price ($0.1842 by the key's usage), 0.7 s per question on average (median 0.6 s, 4 at a time)
- gpt-oss-20b via Groq (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 36 read without an ANSWER line, 39180 tokens written, $0.0172 at list price ($0.0000 by the key's usage), 0.8 s per question on average (median 0.6 s, 4 at a time)
- mistral-small-2603 via Mistral (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 28767 tokens written, $0.0192 at list price ($0.2436 by the key's usage), 1.9 s per question on average (median 1.5 s, 4 at a time)
- mistral-small-2603 via Mistral (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 28319 tokens written, $0.0189 at list price ($0.0214 by the key's usage), 1.9 s per question on average (median 1.5 s, 4 at a time)
- qwen3-32b via DeepInfra (cloud) pass 1: 100 questions, 0 unavailable, 0 unreadable, 2 read without an ANSWER line, 144692 tokens written, $0.0415 at list price ($0.0446 by the key's usage), 36.9 s per question on average (median 21.1 s, 4 at a time)
- qwen3-32b via DeepInfra (cloud) pass 2: 100 questions, 0 unavailable, 0 unreadable, 4 read without an ANSWER line, 136019 tokens written, $0.0391 at list price ($0.0425 by the key's usage), 15.5 s per question on average (median 10.5 s, 4 at a time)
