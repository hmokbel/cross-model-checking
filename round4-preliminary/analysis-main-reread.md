# Round 4 analysis (main, 300 questions)

Generated 2026-12-14T04:16:39.234Z. 95% intervals: bootstrap over questions, 2000 resamples.

**PRELIMINARY.** Round 4 is a preliminary study, not a final result. Its paid answers came from Claude subagents answering 50 questions per context with no pinned settings; only the last 1,500 characters of each open-model reply were kept; some reply formats could not be read by the pinned grader; and it is a single run of one design. A clean independent replication (fresh questions, one call per question for every model, full replies, a grader validated in advance) is being prepared.

**SECONDARY ANALYSIS, not pre-registered.** The primary result is the pre-registered pinned reading in analysis-main.md. Here the measures and the grader (grade.mjs) are the same, but every answer the pinned grader can't read was first re-read with adaptive/reread.mjs (sha256 524b2df81940...), the same function for every source, paid and open. Limitations: its rules were written after the unreadable formats had been seen (though before any accuracy was looked at); it re-reads only the stored end of each reply (the last 1,500 characters), so an answer stated earlier is missed, and paid answers have no stored reply text, so only its reformatting rules apply to them; it changes only unreadable answers, so a readable answer that was misread (for example "2033.1 psi = 138.344 atm" read as 2033.1) stays as it is. Answers changed: paid HA 0, paid HB 0, paid SA 0, paid SB 0, deepseek-v4-pro via DeepInfra (cloud) pass 1 0, deepseek-v4-pro via DeepInfra (cloud) pass 2 0, gemma-4-31b via DeepInfra (cloud) pass 1 0, gemma-4-31b via DeepInfra (cloud) pass 2 0, gpt-oss-120b via Groq (cloud) pass 1 5, gpt-oss-120b via Groq (cloud) pass 2 1, gpt-oss-20b via Groq (cloud) pass 1 1, gpt-oss-20b via Groq (cloud) pass 2 6, gpt-oss-20b on this laptop (Ollama) pass 1 2, gpt-oss-20b on this laptop (Ollama) pass 2 3, mistral-small-2603 via Mistral (cloud) pass 1 5, mistral-small-2603 via Mistral (cloud) pass 2 4, qwen3-32b via DeepInfra (cloud) pass 1 12, qwen3-32b via DeepInfra (cloud) pass 2 6.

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
- gpt-oss-20b on this laptop (Ollama) pass 1: digest f38aa0c53da5, 20.9B, MXFP4, Ollama 0.40.21, temperature 0.7, max 9000 tokens, num_ctx 16384, KV q8_0
- gpt-oss-20b on this laptop (Ollama) pass 2: digest f38aa0c53da5, 20.9B, MXFP4, Ollama 0.40.21, temperature 0.7, max 9000 tokens, num_ctx 16384, KV q8_0
- mistral-small-2603 via Mistral (cloud) pass 1: mistralai/mistral-small-2603 pinned to mistral/zdr (unknown) through OpenRouter, no fallback; $0.15/$0.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- mistral-small-2603 via Mistral (cloud) pass 2: mistralai/mistral-small-2603 pinned to mistral/zdr (unknown) through OpenRouter, no fallback; $0.15/$0.6 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- qwen3-32b via DeepInfra (cloud) pass 1: qwen/qwen3-32b pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.08/$0.28 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0
- qwen3-32b via DeepInfra (cloud) pass 2: qwen/qwen3-32b pinned to deepinfra/fp8 (fp8) through OpenRouter, no fallback; $0.08/$0.28 per 1M tokens; temperature 0.7, max 9000 tokens; router d43ebd0

## Accuracy

| Source | All | science | engineering | programming | practical | precision | math | No answer |
|---|---|---|---|---|---|---|---|---|
| HA (claude-haiku (subagent)) | 293/300 | 50/50 | 49/50 | 48/50 | 50/50 | 46/50 | 50/50 | 0 |
| HB (claude-haiku (subagent)) | 284/300 | 48/50 | 47/50 | 48/50 | 47/50 | 44/50 | 50/50 | 0 |
| SA (claude-sonnet (subagent)) | 296/300 | 50/50 | 50/50 | 48/50 | 50/50 | 49/50 | 49/50 | 0 |
| SB (claude-sonnet (subagent)) | 296/300 | 50/50 | 50/50 | 47/50 | 49/50 | 50/50 | 50/50 | 0 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | 260/300 | 46/50 | 44/50 | 43/50 | 44/50 | 33/50 | 50/50 | 0 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | 258/300 | 44/50 | 43/50 | 42/50 | 42/50 | 38/50 | 49/50 | 0 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | 277/300 | 45/50 | 47/50 | 50/50 | 44/50 | 42/50 | 49/50 | 0 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | 280/300 | 46/50 | 47/50 | 49/50 | 44/50 | 46/50 | 48/50 | 0 |
| gpt-oss-120b via Groq (cloud) pass 1 | 289/300 | 49/50 | 48/50 | 48/50 | 47/50 | 47/50 | 50/50 | 0 |
| gpt-oss-120b via Groq (cloud) pass 2 | 284/300 | 47/50 | 50/50 | 47/50 | 45/50 | 45/50 | 50/50 | 0 |
| gpt-oss-20b via Groq (cloud) pass 1 | 275/300 | 47/50 | 49/50 | 41/50 | 46/50 | 42/50 | 50/50 | 2 |
| gpt-oss-20b via Groq (cloud) pass 2 | 272/300 | 50/50 | 47/50 | 39/50 | 43/50 | 43/50 | 50/50 | 6 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | 263/300 | 46/50 | 47/50 | 40/50 | 41/50 | 39/50 | 50/50 | 16 |
| gpt-oss-20b on this laptop (Ollama) pass 2 | 267/300 | 46/50 | 45/50 | 42/50 | 45/50 | 39/50 | 50/50 | 12 |
| mistral-small-2603 via Mistral (cloud) pass 1 | 205/300 | 43/50 | 31/50 | 22/50 | 38/50 | 29/50 | 42/50 | 0 |
| mistral-small-2603 via Mistral (cloud) pass 2 | 206/300 | 40/50 | 36/50 | 27/50 | 39/50 | 22/50 | 42/50 | 0 |
| qwen3-32b via DeepInfra (cloud) pass 1 | 272/300 | 49/50 | 47/50 | 41/50 | 42/50 | 44/50 | 49/50 | 12 |
| qwen3-32b via DeepInfra (cloud) pass 2 | 261/300 | 47/50 | 48/50 | 37/50 | 42/50 | 39/50 | 48/50 | 18 |

## Second opinions: all questions

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 1200 | 31 (on 23 questions) | 96.0% | 6/1152 = 0.5% (0.0% to 1.2%) | 25/31 = 80.6% (63.0% to 100.0%) | 47.9% | 0 |
| the other paid model | 2400 | 62 (on 23 questions) | 95.3% | 0/2286 = 0.0% (at most 1.0%) | 62/62 = 100.0% (at least 87.8%) | 45.6% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 1200 | 31 (on 23 questions) | 85.4% | 2/1025 = 0.2% (0.0% to 0.6%) | 29/31 = 93.5% (81.8% to 100.0%) | 83.4% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 1200 | 31 (on 23 questions) | 84.5% | 0/1014 = 0.0% (at most 1.2%) | 31/31 = 100.0% (at least 87.8%) | 83.3% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 1200 | 31 (on 23 questions) | 90.5% | 0/1086 = 0.0% (at most 1.1%) | 31/31 = 100.0% (at least 87.8%) | 71.8% | 4 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 1200 | 31 (on 23 questions) | 91.3% | 0/1095 = 0.0% (at most 1.1%) | 31/31 = 100.0% (at least 87.8%) | 69.3% | 4 |
| gpt-oss-120b via Groq (cloud), pass 1 | 1200 | 31 (on 23 questions) | 94.1% | 0/1129 = 0.0% (at most 1.0%) | 31/31 = 100.0% (at least 87.8%) | 56.3% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 1200 | 31 (on 23 questions) | 92.7% | 0/1112 = 0.0% (at most 1.0%) | 31/31 = 100.0% (at least 87.8%) | 64.8% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 1200 | 31 (on 23 questions) | 90.1% | 1/1081 = 0.1% (0.0% to 0.3%) | 28/31 = 90.3% (75.0% to 100.0%) | 74.8% | 8 |
| gpt-oss-20b via Groq (cloud), pass 2 | 1200 | 31 (on 23 questions) | 89.4% | 1/1073 = 0.1% (0.0% to 0.3%) | 28/31 = 90.3% (75.9% to 100.0%) | 72.8% | 24 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 1200 | 31 (on 23 questions) | 86.6% | 0/1039 = 0.0% (at most 1.1%) | 23/31 = 74.2% (53.3% to 93.9%) | 76.3% | 64 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 1200 | 31 (on 23 questions) | 87.7% | 1/1052 = 0.1% (0.0% to 0.3%) | 23/31 = 74.2% (50.0% to 96.4%) | 77.0% | 48 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 1200 | 31 (on 23 questions) | 67.6% | 0/811 = 0.0% (at most 1.5%) | 31/31 = 100.0% (at least 87.8%) | 91.9% | 4 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 1200 | 31 (on 23 questions) | 68.0% | 0/816 = 0.0% (at most 1.4%) | 31/31 = 100.0% (at least 87.8%) | 91.8% | 4 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 1200 | 31 (on 23 questions) | 89.3% | 1/1072 = 0.1% (0.0% to 0.3%) | 24/31 = 77.4% (52.6% to 90.7%) | 66.7% | 56 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 1200 | 31 (on 23 questions) | 85.9% | 0/1031 = 0.0% (at most 1.1%) | 24/31 = 77.4% (55.6% to 96.9%) | 73.0% | 80 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = -0.3 points, 95% interval -0.9 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 12.9 points, 95% interval 0.0 to 26.1 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = -0.5 points, 95% interval -1.2 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 19.4 points, 95% interval 0.0 to 37.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = -0.5 points, 95% interval -1.2 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 19.4 points, 95% interval 0.0 to 37.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = -0.4 points, 95% interval -1.1 to 0.1 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 9.7 points, 95% interval -19.4 to 32.4 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -0.5 points, 95% interval -1.2 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -6.5 points, 95% interval -32.3 to 19.6 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = -0.5 points, 95% interval -1.2 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 19.4 points, 95% interval 0.0 to 37.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -0.4 points, 95% interval -1.1 to 0.1 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -3.2 points, 95% interval -36.7 to 22.9 (includes zero: not shown)

## Second opinions: science

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 2 (on 2 questions) | 98.0% | 0/196 = 0.0% (at most 5.8%) | 2/2 = 100.0% (at least 22.4%) | 50.0% | 0 |
| the other paid model | 400 | 4 (on 2 questions) | 98.0% | 0/392 = 0.0% (at most 5.8%) | 4/4 = 100.0% (at least 22.4%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 2 (on 2 questions) | 91.0% | 0/182 = 0.0% (at most 6.3%) | 2/2 = 100.0% (at least 22.4%) | 88.9% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 2 (on 2 questions) | 87.5% | 0/175 = 0.0% (at most 6.6%) | 2/2 = 100.0% (at least 22.4%) | 92.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 2 (on 2 questions) | 89.5% | 0/179 = 0.0% (at most 6.4%) | 2/2 = 100.0% (at least 22.4%) | 90.5% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 2 (on 2 questions) | 91.5% | 0/183 = 0.0% (at most 6.3%) | 2/2 = 100.0% (at least 22.4%) | 88.2% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 2 (on 2 questions) | 97.0% | 0/194 = 0.0% (at most 5.9%) | 2/2 = 100.0% (at least 22.4%) | 66.7% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 2 (on 2 questions) | 93.5% | 0/187 = 0.0% (at most 6.2%) | 2/2 = 100.0% (at least 22.4%) | 84.6% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 2 (on 2 questions) | 94.0% | 1/188 = 0.5% (0.0% to 1.5%) | 1/2 = 50.0% (0.0% to 100.0%) | 91.7% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 2 (on 2 questions) | 98.5% | 0/197 = 0.0% (at most 5.8%) | 2/2 = 100.0% (at least 22.4%) | 33.3% | 0 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 2 (on 2 questions) | 91.0% | 0/182 = 0.0% (at most 6.3%) | 2/2 = 100.0% (at least 22.4%) | 85.7% | 4 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 2 (on 2 questions) | 92.5% | 1/185 = 0.5% (0.0% to 1.6%) | 1/2 = 50.0% (0.0% to 100.0%) | 90.9% | 4 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 2 (on 2 questions) | 85.5% | 0/171 = 0.0% (at most 6.7%) | 2/2 = 100.0% (at least 22.4%) | 93.1% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 2 (on 2 questions) | 79.5% | 0/159 = 0.0% (at most 7.2%) | 2/2 = 100.0% (at least 22.4%) | 95.1% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 2 (on 2 questions) | 97.5% | 1/195 = 0.5% (0.0% to 1.8%) | 1/2 = 50.0% (0.0% to 100.0%) | 80.0% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 2 (on 2 questions) | 93.5% | 0/187 = 0.0% (at most 6.2%) | 1/2 = 50.0% (0.0% to 100.0%) | 0.0% | 12 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.5 points, 95% interval 0.0 to 1.5 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = -50.0 points, 95% interval -100.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.5 points, 95% interval 0.0 to 1.8 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -50.0 points, 95% interval -100.0 to 0.0 (includes zero: not shown)

## Second opinions: engineering

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 4 (on 4 questions) | 96.0% | 0/192 = 0.0% (at most 5.8%) | 4/4 = 100.0% (at least 47.3%) | 50.0% | 0 |
| the other paid model | 400 | 8 (on 4 questions) | 96.0% | 0/384 = 0.0% (at most 5.8%) | 8/8 = 100.0% (at least 47.3%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 4 (on 4 questions) | 86.0% | 0/172 = 0.0% (at most 6.6%) | 4/4 = 100.0% (at least 47.3%) | 85.7% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 4 (on 4 questions) | 84.5% | 0/169 = 0.0% (at most 6.7%) | 4/4 = 100.0% (at least 47.3%) | 87.1% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 4 (on 4 questions) | 92.0% | 0/184 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 47.3%) | 75.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 4 (on 4 questions) | 92.0% | 0/184 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 47.3%) | 75.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 4 (on 4 questions) | 94.0% | 0/188 = 0.0% (at most 6.1%) | 4/4 = 100.0% (at least 47.3%) | 66.7% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 4 (on 4 questions) | 98.0% | 0/196 = 0.0% (at most 5.8%) | 4/4 = 100.0% (at least 47.3%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 4 (on 4 questions) | 96.5% | 0/193 = 0.0% (at most 5.9%) | 4/4 = 100.0% (at least 47.3%) | 42.9% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 4 (on 4 questions) | 92.0% | 0/184 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 47.3%) | 75.0% | 0 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 4 (on 4 questions) | 92.5% | 0/185 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 47.3%) | 63.6% | 4 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 4 (on 4 questions) | 88.0% | 0/176 = 0.0% (at most 6.4%) | 4/4 = 100.0% (at least 47.3%) | 80.0% | 4 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 4 (on 4 questions) | 61.5% | 0/123 = 0.0% (at most 9.2%) | 4/4 = 100.0% (at least 47.3%) | 94.8% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 4 (on 4 questions) | 70.5% | 0/141 = 0.0% (at most 8.0%) | 4/4 = 100.0% (at least 47.3%) | 93.2% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 4 (on 4 questions) | 92.0% | 0/184 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 47.3%) | 0.0% | 12 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 4 (on 4 questions) | 94.0% | 0/188 = 0.0% (at most 6.1%) | 4/4 = 100.0% (at least 47.3%) | 0.0% | 8 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)

## Second opinions: programming

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 9 (on 6 questions) | 93.0% | 2/186 = 1.1% (0.0% to 3.2%) | 7/9 = 77.8% (25.0% to 100.0%) | 50.0% | 0 |
| the other paid model | 400 | 18 (on 6 questions) | 92.0% | 0/368 = 0.0% (at most 5.9%) | 18/18 = 100.0% (at least 60.7%) | 43.8% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 9 (on 6 questions) | 82.5% | 0/165 = 0.0% (at most 6.7%) | 9/9 = 100.0% (at least 60.7%) | 74.3% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 9 (on 6 questions) | 80.5% | 0/161 = 0.0% (at most 6.9%) | 9/9 = 100.0% (at least 60.7%) | 76.9% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 9 (on 6 questions) | 95.5% | 0/191 = 0.0% (at most 5.8%) | 9/9 = 100.0% (at least 60.7%) | 0.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 9 (on 6 questions) | 94.0% | 0/188 = 0.0% (at most 5.9%) | 9/9 = 100.0% (at least 60.7%) | 25.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 9 (on 6 questions) | 92.5% | 0/185 = 0.0% (at most 6.1%) | 9/9 = 100.0% (at least 60.7%) | 40.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 9 (on 6 questions) | 89.5% | 0/179 = 0.0% (at most 6.2%) | 9/9 = 100.0% (at least 60.7%) | 57.1% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 9 (on 6 questions) | 80.5% | 0/161 = 0.0% (at most 7.0%) | 7/9 = 77.8% (33.3% to 100.0%) | 80.0% | 4 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 9 (on 6 questions) | 77.0% | 0/154 = 0.0% (at most 7.4%) | 7/9 = 77.8% (33.3% to 100.0%) | 79.4% | 12 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 9 (on 6 questions) | 79.5% | 0/159 = 0.0% (at most 7.2%) | 4/9 = 44.4% (0.0% to 100.0%) | 81.0% | 20 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 9 (on 6 questions) | 82.0% | 0/164 = 0.0% (at most 6.9%) | 5/9 = 55.6% (11.1% to 100.0%) | 75.0% | 16 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 9 (on 6 questions) | 43.0% | 0/86 = 0.0% (at most 12.7%) | 9/9 = 100.0% (at least 60.7%) | 91.8% | 4 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 9 (on 6 questions) | 54.0% | 0/108 = 0.0% (at most 10.5%) | 9/9 = 100.0% (at least 60.7%) | 90.2% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 9 (on 6 questions) | 80.5% | 0/161 = 0.0% (at most 7.0%) | 7/9 = 77.8% (0.0% to 100.0%) | 77.4% | 8 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 9 (on 6 questions) | 73.5% | 0/147 = 0.0% (at most 7.8%) | 6/9 = 66.7% (26.7% to 100.0%) | 83.8% | 16 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 22.2 points, 95% interval 0.0 to 75.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 22.2 points, 95% interval 0.0 to 75.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 22.2 points, 95% interval 0.0 to 75.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval -66.7 to 75.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -33.3 points, 95% interval -80.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 22.2 points, 95% interval 0.0 to 75.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -1.1 points, 95% interval -3.2 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval -100.0 to 62.5 (includes zero: not shown)

## Second opinions: practical

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 4 (on 3 questions) | 96.0% | 0/192 = 0.0% (at most 5.9%) | 4/4 = 100.0% (at least 36.8%) | 50.0% | 0 |
| the other paid model | 400 | 8 (on 3 questions) | 96.5% | 0/386 = 0.0% (at most 5.8%) | 8/8 = 100.0% (at least 36.8%) | 42.9% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 4 (on 3 questions) | 87.5% | 0/175 = 0.0% (at most 6.6%) | 4/4 = 100.0% (at least 36.8%) | 84.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 4 (on 3 questions) | 83.5% | 0/167 = 0.0% (at most 6.9%) | 4/4 = 100.0% (at least 36.8%) | 87.9% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 4 (on 3 questions) | 88.0% | 0/176 = 0.0% (at most 6.4%) | 4/4 = 100.0% (at least 36.8%) | 83.3% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 4 (on 3 questions) | 87.5% | 0/175 = 0.0% (at most 6.6%) | 4/4 = 100.0% (at least 36.8%) | 84.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 4 (on 3 questions) | 93.0% | 0/186 = 0.0% (at most 6.2%) | 4/4 = 100.0% (at least 36.8%) | 71.4% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 4 (on 3 questions) | 89.0% | 0/178 = 0.0% (at most 6.4%) | 4/4 = 100.0% (at least 36.8%) | 81.8% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 4 (on 3 questions) | 90.0% | 0/180 = 0.0% (at most 6.3%) | 4/4 = 100.0% (at least 36.8%) | 75.0% | 4 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 4 (on 3 questions) | 85.5% | 0/171 = 0.0% (at most 6.7%) | 4/4 = 100.0% (at least 36.8%) | 76.5% | 12 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 4 (on 3 questions) | 81.5% | 0/163 = 0.0% (at most 7.0%) | 1/4 = 25.0% (0.0% to 100.0%) | 88.9% | 28 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 4 (on 3 questions) | 89.5% | 0/179 = 0.0% (at most 6.4%) | 1/4 = 25.0% (0.0% to 100.0%) | 88.9% | 12 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 4 (on 3 questions) | 75.5% | 0/151 = 0.0% (at most 7.6%) | 4/4 = 100.0% (at least 36.8%) | 91.8% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 4 (on 3 questions) | 77.5% | 0/155 = 0.0% (at most 7.4%) | 4/4 = 100.0% (at least 36.8%) | 91.1% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 4 (on 3 questions) | 83.5% | 0/167 = 0.0% (at most 6.9%) | 1/4 = 25.0% (0.0% to 100.0%) | 80.0% | 28 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 4 (on 3 questions) | 83.5% | 0/167 = 0.0% (at most 6.9%) | 1/4 = 25.0% (0.0% to 100.0%) | 0.0% | 32 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -75.0 points, 95% interval -100.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -75.0 points, 95% interval -100.0 to 0.0 (includes zero: not shown)

## Second opinions: precision

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 11 (on 7 questions) | 94.0% | 4/188 = 2.1% (0.0% to 5.6%) | 7/11 = 63.6% (33.3% to 100.0%) | 41.7% | 0 |
| the other paid model | 400 | 22 (on 7 questions) | 90.0% | 0/360 = 0.0% (at most 6.2%) | 22/22 = 100.0% (at least 65.2%) | 45.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 11 (on 7 questions) | 66.0% | 2/132 = 1.5% (0.0% to 4.5%) | 9/11 = 81.8% (42.9% to 100.0%) | 86.8% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 11 (on 7 questions) | 73.5% | 0/147 = 0.0% (at most 7.6%) | 11/11 = 100.0% (at least 65.2%) | 79.2% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 11 (on 7 questions) | 80.5% | 0/161 = 0.0% (at most 6.9%) | 11/11 = 100.0% (at least 65.2%) | 71.8% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 11 (on 7 questions) | 87.0% | 0/174 = 0.0% (at most 6.3%) | 11/11 = 100.0% (at least 65.2%) | 57.7% | 0 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 11 (on 7 questions) | 88.5% | 0/177 = 0.0% (at most 6.2%) | 11/11 = 100.0% (at least 65.2%) | 52.2% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 11 (on 7 questions) | 86.5% | 0/173 = 0.0% (at most 6.4%) | 11/11 = 100.0% (at least 65.2%) | 59.3% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 11 (on 7 questions) | 80.0% | 0/160 = 0.0% (at most 6.9%) | 11/11 = 100.0% (at least 65.2%) | 72.5% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 11 (on 7 questions) | 84.0% | 1/168 = 0.6% (0.0% to 1.7%) | 10/11 = 90.9% (70.0% to 100.0%) | 68.8% | 0 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 11 (on 7 questions) | 75.5% | 0/151 = 0.0% (at most 7.4%) | 11/11 = 100.0% (at least 65.2%) | 73.2% | 8 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 11 (on 7 questions) | 74.5% | 0/149 = 0.0% (at most 7.4%) | 11/11 = 100.0% (at least 65.2%) | 71.8% | 12 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 11 (on 7 questions) | 56.5% | 0/113 = 0.0% (at most 9.8%) | 11/11 = 100.0% (at least 65.2%) | 87.4% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 11 (on 7 questions) | 43.0% | 0/86 = 0.0% (at most 12.7%) | 11/11 = 100.0% (at least 65.2%) | 90.4% | 0 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 11 (on 7 questions) | 84.5% | 0/169 = 0.0% (at most 6.6%) | 11/11 = 100.0% (at least 65.2%) | 59.3% | 4 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 11 (on 7 questions) | 75.5% | 0/151 = 0.0% (at most 7.4%) | 11/11 = 100.0% (at least 65.2%) | 73.2% | 8 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = -0.6 points, 95% interval -3.0 to 1.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 18.2 points, 95% interval 0.0 to 42.9 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -2.1 points, 95% interval -5.6 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 36.4 points, 95% interval 0.0 to 66.7 (includes zero: not shown)

## Second opinions: math

| Second opinion | Paid answers | Paid mistakes | Agree | Paid wrong when they agree | Mistakes caught by a disagreement | False alarms | No second answer |
|---|---|---|---|---|---|---|---|
| same paid model, its other run | 200 | 1 (on 1 questions) | 99.0% | 0/198 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 50.0% | 0 |
| the other paid model | 400 | 2 (on 1 questions) | 99.0% | 0/396 = 0.0% (at most 5.8%) | 2/2 = 100.0% (at least 5.0%) | 50.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 1 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| deepseek-v4-pro via DeepInfra (cloud), pass 2 | 200 | 1 (on 1 questions) | 97.5% | 0/195 = 0.0% (at most 5.9%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 0 |
| gemma-4-31b via DeepInfra (cloud), pass 1 | 200 | 1 (on 1 questions) | 97.5% | 0/195 = 0.0% (at most 5.9%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 4 |
| gemma-4-31b via DeepInfra (cloud), pass 2 | 200 | 1 (on 1 questions) | 95.5% | 0/191 = 0.0% (at most 6.1%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 4 |
| gpt-oss-120b via Groq (cloud), pass 1 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-120b via Groq (cloud), pass 2 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 1 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b via Groq (cloud), pass 2 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b on this laptop (Ollama), pass 1 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| gpt-oss-20b on this laptop (Ollama), pass 2 | 200 | 1 (on 1 questions) | 99.5% | 0/199 = 0.0% (at most 5.8%) | 1/1 = 100.0% (at least 5.0%) | 0.0% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 1 | 200 | 1 (on 1 questions) | 83.5% | 0/167 = 0.0% (at most 6.9%) | 1/1 = 100.0% (at least 5.0%) | 97.0% | 0 |
| mistral-small-2603 via Mistral (cloud), pass 2 | 200 | 1 (on 1 questions) | 83.5% | 0/167 = 0.0% (at most 6.9%) | 1/1 = 100.0% (at least 5.0%) | 96.6% | 4 |
| qwen3-32b via DeepInfra (cloud), pass 1 | 200 | 1 (on 1 questions) | 98.0% | 0/196 = 0.0% (at most 5.9%) | 0/1 = 0.0% (0.0% to 0.0%) | n/a | 4 |
| qwen3-32b via DeepInfra (cloud), pass 2 | 200 | 1 (on 1 questions) | 95.5% | 0/191 = 0.0% (at most 6.1%) | 1/1 = 100.0% (at least 5.0%) | 80.0% | 4 |

- H1 (wrong when agreeing): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): deepseek-v4-pro via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gemma-4-31b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-120b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b via Groq (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): gpt-oss-20b on this laptop (Ollama), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): mistral-small-2603 via Mistral (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H1 (wrong when agreeing): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = 0.0 points, 95% interval 0.0 to 0.0 (includes zero: not shown)
- H2 (recall): qwen3-32b via DeepInfra (cloud), pass 1 minus same model asked again = -100.0 points, 95% interval -100.0 to -100.0 (excludes zero)

## Two passes of the same open model

| Model | Both passes agree with the paid answer | Passes agree with each other, not with it | Passes differ | No second answer |
|---|---|---|---|---|
| deepseek-v4-pro via DeepInfra (cloud) | 961 (0 paid wrong) | 59 (21 paid wrong) | 180 (10 paid wrong) | 0 |
| gemma-4-31b via DeepInfra (cloud) | 1066 (0 paid wrong) | 54 (23 paid wrong) | 76 (8 paid wrong) | 4 |
| gpt-oss-120b via Groq (cloud) | 1094 (0 paid wrong) | 38 (22 paid wrong) | 68 (9 paid wrong) | 0 |
| gpt-oss-20b via Groq (cloud) | 1032 (0 paid wrong) | 24 (16 paid wrong) | 120 (13 paid wrong) | 24 |
| gpt-oss-20b on this laptop (Ollama) | 989 (0 paid wrong) | 19 (11 paid wrong) | 104 (12 paid wrong) | 88 |
| mistral-small-2603 via Mistral (cloud) | 708 (0 paid wrong) | 44 (4 paid wrong) | 440 (27 paid wrong) | 8 |
| qwen3-32b via DeepInfra (cloud) | 1008 (0 paid wrong) | 12 (12 paid wrong) | 80 (10 paid wrong) | 100 |

## Error overlap

| A | B | A wrong | B wrong | Both wrong | Same wrong answer | Kappa |
|---|---|---|---|---|---|---|
| HA (claude-haiku (subagent)) | HB (claude-haiku (subagent)) | 7 | 16 | 3 | 2 | 0.24 |
| HA (claude-haiku (subagent)) | SA (claude-sonnet (subagent)) | 7 | 4 | 2 | 0 | 0.35 |
| HA (claude-haiku (subagent)) | SB (claude-sonnet (subagent)) | 7 | 4 | 0 | 0 | -0.02 |
| HA (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 7 | 40 | 3 | 1 | 0.09 |
| HA (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 7 | 42 | 2 | 0 | 0.04 |
| HA (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 7 | 23 | 2 | 0 | 0.10 |
| HA (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 7 | 20 | 1 | 0 | 0.04 |
| HA (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 7 | 11 | 0 | 0 | -0.03 |
| HA (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 7 | 16 | 1 | 0 | 0.06 |
| HA (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 7 | 25 | 2 | 0 | 0.09 |
| HA (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 7 | 28 | 4 | 1 | 0.20 |
| HA (claude-haiku (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 1 | 7 | 37 | 3 | 0 | 0.10 |
| HA (claude-haiku (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 2 | 7 | 33 | 2 | 0 | 0.06 |
| HA (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 7 | 95 | 5 | 0 | 0.06 |
| HA (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 7 | 94 | 5 | 0 | 0.06 |
| HA (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 7 | 28 | 3 | 0 | 0.14 |
| HA (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 7 | 39 | 4 | 0 | 0.14 |
| HB (claude-haiku (subagent)) | SA (claude-sonnet (subagent)) | 16 | 4 | 1 | 0 | 0.08 |
| HB (claude-haiku (subagent)) | SB (claude-sonnet (subagent)) | 16 | 4 | 2 | 0 | 0.18 |
| HB (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 16 | 40 | 9 | 1 | 0.27 |
| HB (claude-haiku (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 16 | 42 | 8 | 0 | 0.22 |
| HB (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 16 | 23 | 4 | 0 | 0.15 |
| HB (claude-haiku (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 16 | 20 | 3 | 0 | 0.11 |
| HB (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 16 | 11 | 1 | 0 | 0.03 |
| HB (claude-haiku (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 16 | 16 | 4 | 0 | 0.21 |
| HB (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 16 | 25 | 6 | 1 | 0.24 |
| HB (claude-haiku (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 16 | 28 | 6 | 0 | 0.22 |
| HB (claude-haiku (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 1 | 16 | 37 | 8 | 0 | 0.25 |
| HB (claude-haiku (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 2 | 16 | 33 | 7 | 1 | 0.23 |
| HB (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 16 | 95 | 11 | 0 | 0.12 |
| HB (claude-haiku (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 16 | 94 | 11 | 0 | 0.12 |
| HB (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 16 | 28 | 5 | 0 | 0.17 |
| HB (claude-haiku (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 16 | 39 | 7 | 0 | 0.19 |
| SA (claude-sonnet (subagent)) | SB (claude-sonnet (subagent)) | 4 | 4 | 1 | 1 | 0.24 |
| SA (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 4 | 40 | 1 | 0 | 0.02 |
| SA (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 4 | 42 | 1 | 0 | 0.02 |
| SA (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 4 | 23 | 1 | 0 | 0.05 |
| SA (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 4 | 20 | 0 | 0 | -0.02 |
| SA (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 4 | 11 | 1 | 0 | 0.12 |
| SA (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 4 | 16 | 1 | 0 | 0.08 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 4 | 25 | 2 | 0 | 0.12 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 4 | 28 | 3 | 0 | 0.17 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 1 | 4 | 37 | 3 | 0 | 0.13 |
| SA (claude-sonnet (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 2 | 4 | 33 | 2 | 0 | 0.09 |
| SA (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 4 | 95 | 2 | 0 | 0.02 |
| SA (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 4 | 94 | 3 | 0 | 0.04 |
| SA (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 4 | 28 | 3 | 0 | 0.17 |
| SA (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 4 | 39 | 3 | 0 | 0.12 |
| SB (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 1 | 4 | 40 | 2 | 0 | 0.07 |
| SB (claude-sonnet (subagent)) | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 4 | 42 | 2 | 0 | 0.06 |
| SB (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 1 | 4 | 23 | 1 | 0 | 0.05 |
| SB (claude-sonnet (subagent)) | gemma-4-31b via DeepInfra (cloud) pass 2 | 4 | 20 | 2 | 0 | 0.15 |
| SB (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 1 | 4 | 11 | 2 | 0 | 0.25 |
| SB (claude-sonnet (subagent)) | gpt-oss-120b via Groq (cloud) pass 2 | 4 | 16 | 1 | 0 | 0.08 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 1 | 4 | 25 | 2 | 0 | 0.12 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b via Groq (cloud) pass 2 | 4 | 28 | 3 | 0 | 0.17 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 1 | 4 | 37 | 4 | 0 | 0.18 |
| SB (claude-sonnet (subagent)) | gpt-oss-20b on this laptop (Ollama) pass 2 | 4 | 33 | 3 | 0 | 0.14 |
| SB (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 1 | 4 | 95 | 4 | 0 | 0.06 |
| SB (claude-sonnet (subagent)) | mistral-small-2603 via Mistral (cloud) pass 2 | 4 | 94 | 4 | 0 | 0.06 |
| SB (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 1 | 4 | 28 | 3 | 0 | 0.17 |
| SB (claude-sonnet (subagent)) | qwen3-32b via DeepInfra (cloud) pass 2 | 4 | 39 | 4 | 0 | 0.17 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | deepseek-v4-pro via DeepInfra (cloud) pass 2 | 40 | 42 | 26 | 11 | 0.58 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 1 | 40 | 23 | 14 | 1 | 0.38 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 2 | 40 | 20 | 13 | 1 | 0.38 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 1 | 40 | 11 | 4 | 1 | 0.11 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 40 | 16 | 11 | 3 | 0.34 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 40 | 25 | 10 | 0 | 0.23 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 40 | 28 | 14 | 0 | 0.34 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 1 | 40 | 37 | 18 | 0 | 0.39 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 2 | 40 | 33 | 16 | 0 | 0.36 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 40 | 95 | 31 | 2 | 0.33 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 40 | 94 | 33 | 3 | 0.38 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 40 | 28 | 11 | 0 | 0.24 |
| deepseek-v4-pro via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 40 | 39 | 18 | 1 | 0.37 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gemma-4-31b via DeepInfra (cloud) pass 1 | 42 | 23 | 13 | 0 | 0.33 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gemma-4-31b via DeepInfra (cloud) pass 2 | 42 | 20 | 15 | 0 | 0.43 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 1 | 42 | 11 | 5 | 2 | 0.14 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 2 | 42 | 16 | 11 | 2 | 0.33 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 42 | 25 | 12 | 0 | 0.28 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 42 | 28 | 16 | 0 | 0.39 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 1 | 42 | 37 | 20 | 1 | 0.43 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 2 | 42 | 33 | 14 | 0 | 0.29 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 42 | 95 | 34 | 3 | 0.38 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 42 | 94 | 35 | 2 | 0.40 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 42 | 28 | 13 | 0 | 0.29 |
| deepseek-v4-pro via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 42 | 39 | 19 | 0 | 0.39 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gemma-4-31b via DeepInfra (cloud) pass 2 | 23 | 20 | 15 | 8 | 0.67 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 1 | 23 | 11 | 4 | 1 | 0.20 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 23 | 16 | 7 | 0 | 0.32 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 23 | 25 | 5 | 0 | 0.14 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 23 | 28 | 8 | 0 | 0.25 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 1 | 23 | 37 | 10 | 0 | 0.26 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 2 | 23 | 33 | 10 | 0 | 0.29 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 23 | 95 | 18 | 2 | 0.21 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 23 | 94 | 20 | 2 | 0.25 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 23 | 28 | 11 | 0 | 0.38 |
| gemma-4-31b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 23 | 39 | 12 | 1 | 0.32 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 1 | 20 | 11 | 2 | 0 | 0.09 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-120b via Groq (cloud) pass 2 | 20 | 16 | 6 | 1 | 0.29 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 20 | 25 | 5 | 1 | 0.16 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 20 | 28 | 7 | 0 | 0.23 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 1 | 20 | 37 | 10 | 0 | 0.29 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 2 | 20 | 33 | 9 | 1 | 0.28 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 20 | 95 | 17 | 0 | 0.21 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 20 | 94 | 17 | 1 | 0.21 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 20 | 28 | 8 | 0 | 0.28 |
| gemma-4-31b via DeepInfra (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 20 | 39 | 11 | 0 | 0.31 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-120b via Groq (cloud) pass 2 | 11 | 16 | 6 | 4 | 0.42 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 1 | 11 | 25 | 3 | 0 | 0.12 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 11 | 28 | 5 | 0 | 0.22 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 1 | 11 | 37 | 6 | 0 | 0.21 |
| gpt-oss-120b via Groq (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 2 | 11 | 33 | 6 | 0 | 0.23 |
| gpt-oss-120b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 11 | 95 | 8 | 1 | 0.09 |
| gpt-oss-120b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 11 | 94 | 10 | 1 | 0.13 |
| gpt-oss-120b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 11 | 28 | 5 | 1 | 0.22 |
| gpt-oss-120b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 11 | 39 | 7 | 1 | 0.24 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 1 | 16 | 25 | 8 | 0 | 0.35 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b via Groq (cloud) pass 2 | 16 | 28 | 8 | 0 | 0.32 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 1 | 16 | 37 | 12 | 1 | 0.41 |
| gpt-oss-120b via Groq (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 2 | 16 | 33 | 10 | 0 | 0.36 |
| gpt-oss-120b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 16 | 95 | 15 | 2 | 0.20 |
| gpt-oss-120b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 16 | 94 | 15 | 2 | 0.20 |
| gpt-oss-120b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 16 | 28 | 10 | 1 | 0.41 |
| gpt-oss-120b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 16 | 39 | 12 | 0 | 0.39 |
| gpt-oss-20b via Groq (cloud) pass 1 | gpt-oss-20b via Groq (cloud) pass 2 | 25 | 28 | 14 | 3 | 0.48 |
| gpt-oss-20b via Groq (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 1 | 25 | 37 | 16 | 2 | 0.46 |
| gpt-oss-20b via Groq (cloud) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 2 | 25 | 33 | 15 | 5 | 0.47 |
| gpt-oss-20b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 25 | 95 | 19 | 2 | 0.21 |
| gpt-oss-20b via Groq (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 25 | 94 | 21 | 0 | 0.25 |
| gpt-oss-20b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 25 | 28 | 13 | 0 | 0.44 |
| gpt-oss-20b via Groq (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 25 | 39 | 15 | 0 | 0.41 |
| gpt-oss-20b via Groq (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 1 | 28 | 37 | 19 | 3 | 0.54 |
| gpt-oss-20b via Groq (cloud) pass 2 | gpt-oss-20b on this laptop (Ollama) pass 2 | 28 | 33 | 19 | 1 | 0.58 |
| gpt-oss-20b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 28 | 95 | 23 | 0 | 0.27 |
| gpt-oss-20b via Groq (cloud) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 28 | 94 | 25 | 0 | 0.31 |
| gpt-oss-20b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 28 | 28 | 14 | 0 | 0.45 |
| gpt-oss-20b via Groq (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 28 | 39 | 17 | 0 | 0.45 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | gpt-oss-20b on this laptop (Ollama) pass 2 | 37 | 33 | 20 | 2 | 0.52 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | mistral-small-2603 via Mistral (cloud) pass 1 | 37 | 95 | 27 | 0 | 0.28 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 37 | 94 | 31 | 1 | 0.36 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 37 | 28 | 18 | 0 | 0.50 |
| gpt-oss-20b on this laptop (Ollama) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 37 | 39 | 21 | 0 | 0.49 |
| gpt-oss-20b on this laptop (Ollama) pass 2 | mistral-small-2603 via Mistral (cloud) pass 1 | 33 | 95 | 25 | 0 | 0.27 |
| gpt-oss-20b on this laptop (Ollama) pass 2 | mistral-small-2603 via Mistral (cloud) pass 2 | 33 | 94 | 26 | 0 | 0.29 |
| gpt-oss-20b on this laptop (Ollama) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 33 | 28 | 12 | 0 | 0.33 |
| gpt-oss-20b on this laptop (Ollama) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 33 | 39 | 16 | 0 | 0.37 |
| mistral-small-2603 via Mistral (cloud) pass 1 | mistral-small-2603 via Mistral (cloud) pass 2 | 95 | 94 | 67 | 9 | 0.58 |
| mistral-small-2603 via Mistral (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 1 | 95 | 28 | 20 | 0 | 0.21 |
| mistral-small-2603 via Mistral (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 95 | 39 | 32 | 2 | 0.36 |
| mistral-small-2603 via Mistral (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 1 | 94 | 28 | 22 | 0 | 0.25 |
| mistral-small-2603 via Mistral (cloud) pass 2 | qwen3-32b via DeepInfra (cloud) pass 2 | 94 | 39 | 32 | 0 | 0.36 |
| qwen3-32b via DeepInfra (cloud) pass 1 | qwen3-32b via DeepInfra (cloud) pass 2 | 28 | 39 | 22 | 0 | 0.61 |

## Stated confidence

- claude-haiku (subagent): AUROC 0.66 over 600 answers. below 50: flags 1.2%, catches 8.7%; below 60: flags 3.0%, catches 8.7%; below 70: flags 5.8%, catches 13.0%; below 80: flags 13.8%, catches 30.4%; below 85: flags 23.8%, catches 39.1%; below 90: flags 51.0%, catches 65.2%; below 95: flags 80.5%, catches 100.0%; below 100: flags 100.0%, catches 100.0%
- claude-sonnet (subagent): AUROC 0.59 over 600 answers. below 50: flags 0.0%, catches 0.0%; below 60: flags 0.2%, catches 0.0%; below 70: flags 0.5%, catches 0.0%; below 80: flags 1.5%, catches 12.5%; below 85: flags 3.8%, catches 12.5%; below 90: flags 17.8%, catches 25.0%; below 95: flags 51.5%, catches 62.5%; below 100: flags 100.0%, catches 100.0%

## Mistakes

31 paid mistakes on 23 distinct questions. By kind: programming/strings 8, precision/letter count 5, precision/words 4, practical/loan 3, precision/days between 2, engineering/kinematics 2, engineering/gear train 2, programming/dictionaries 1, practical/schedule 1, science/half-life 1, science/genetics 1, math/recurrence 1

## Open-model cost

- deepseek-v4-pro via DeepInfra (cloud) pass 1: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 100586 tokens written, $0.2951 at list price ($0.9993 by the key's usage), 3.2 s per question on average (median 2.5 s, 4 at a time)
- deepseek-v4-pro via DeepInfra (cloud) pass 2: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 100912 tokens written, $0.2959 at list price ($0.2805 by the key's usage), 3.8 s per question on average (median 3.1 s, 4 at a time)
- gemma-4-31b via DeepInfra (cloud) pass 1: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 164857 tokens written, $0.0723 at list price ($0.0922 by the key's usage), 6.7 s per question on average (median 5.7 s, 4 at a time)
- gemma-4-31b via DeepInfra (cloud) pass 2: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 168697 tokens written, $0.0739 at list price ($0.0157 by the key's usage), 10.7 s per question on average (median 8.6 s, 4 at a time)
- gpt-oss-120b via Groq (cloud) pass 1: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 309327 tokens written, $0.2352 at list price ($0.6918 by the key's usage), 2.2 s per question on average (median 1.6 s, 4 at a time)
- gpt-oss-120b via Groq (cloud) pass 2: 300 questions, 0 unavailable, 0 unreadable, 1 read without an ANSWER line, 304949 tokens written, $0.2320 at list price ($0.6529 by the key's usage), 2.2 s per question on average (median 1.6 s, 4 at a time)
- gpt-oss-20b via Groq (cloud) pass 1: 300 questions, 2 unavailable, 0 unreadable, 86 read without an ANSWER line, 365959 tokens written, $0.1397 at list price ($0.6175 by the key's usage), 1.6 s per question on average (median 1.2 s, 4 at a time)
- gpt-oss-20b via Groq (cloud) pass 2: 300 questions, 5 unavailable, 1 unreadable, 77 read without an ANSWER line, 371168 tokens written, $0.1415 at list price ($0.8493 by the key's usage), 1.7 s per question on average (median 1.1 s, 4 at a time)
- gpt-oss-20b on this laptop (Ollama) pass 1: 300 questions, 0 unavailable, 16 unreadable, 108 read without an ANSWER line, 503265 tokens written, $0.0000 at list price, 211.2 s per question on average (median 95 s, 4 at a time)
- gpt-oss-20b on this laptop (Ollama) pass 2: 300 questions, 0 unavailable, 12 unreadable, 104 read without an ANSWER line, 471172 tokens written, $0.0000 at list price, 188.9 s per question on average (median 96 s, 4 at a time)
- mistral-small-2603 via Mistral (cloud) pass 1: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 126640 tokens written, $0.0808 at list price ($0.8673 by the key's usage), 2.5 s per question on average (median 2 s, 4 at a time)
- mistral-small-2603 via Mistral (cloud) pass 2: 300 questions, 0 unavailable, 0 unreadable, 0 read without an ANSWER line, 125062 tokens written, $0.0799 at list price ($0.3970 by the key's usage), 2.5 s per question on average (median 2 s, 4 at a time)
- qwen3-32b via DeepInfra (cloud) pass 1: 300 questions, 11 unavailable, 0 unreadable, 2 read without an ANSWER line, 957404 tokens written, $0.2704 at list price ($0.3619 by the key's usage), 115.8 s per question on average (median 91.5 s, 4 at a time)
- qwen3-32b via DeepInfra (cloud) pass 2: 300 questions, 17 unavailable, 0 unreadable, 6 read without an ANSWER line, 930236 tokens written, $0.2628 at list price ($0.4484 by the key's usage), 84.1 s per question on average (median 64.7 s, 4 at a time)
