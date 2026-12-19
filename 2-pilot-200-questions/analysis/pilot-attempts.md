# Pilot: every API attempt (descriptive; no answers read)

Sleep-interrupted attempts are this Mac's infrastructure failures (Deviations 1 and 2), shown separately and not removed. Everything else is the providers' and models' real behaviour, Qwen's timeouts and retries included.

| Source and pass | Attempts | Outcomes while awake | Sleep-interrupted | Retries | Gave up | OK median / p90 s |
|---|---|---|---|---|---|---|
| claude-haiku-5.5@anthropic pass 1 | 270 | ok 172, no answer 3, empty 89, held (waited, not a try) 1 | 5 | 69 | 25 | 11 / 32 |
| claude-haiku-5.5@anthropic pass 2 | 303 | ok 172, empty 102, held (waited, not a try) 13 | 16 | 89 | 30 | 11 / 30 |
| claude-sonnet-5.5@anthropic pass 1 | 207 | ok 194, no answer 5, empty 4 | 4 | 7 | 1 | 9 / 24 |
| claude-sonnet-5.5@anthropic pass 2 | 211 | ok 194, no answer 4, held (waited, not a try) 1, empty 9 | 3 | 10 | 2 | 9 / 26 |
| deepseek-v4-pro@deepinfra pass 1 | 223 | 429 15, ok 199, held (waited, not a try) 7 | 2 | 16 | 1 | 9 / 24 |
| deepseek-v4-pro@deepinfra pass 2 | 223 | 429 14, ok 197, held (waited, not a try) 7, no answer 2 | 3 | 16 | 1 | 10 / 28 |
| gemma-4-31b@deepinfra pass 1 | 209 | 429 1, ok 197, no answer 3, held (waited, not a try) 2 | 6 | 7 | 0 | 32 / 85 |
| gemma-4-31b@deepinfra pass 2 | 209 | 429 1, ok 196, no answer 4, held (waited, not a try) 2 | 6 | 7 | 0 | 32 / 88 |
| gpt-oss-120b-program@groq pass 1 | 245 | 429 13, ok 148, no verdict 47, held (waited, not a try) 9, empty 26 | 2 | 36 | 5 | 6 / 14 |
| gpt-oss-120b-program@groq pass 2 | 244 | 429 11, ok 154, no verdict 42, held (waited, not a try) 10, empty 23 | 4 | 34 | 5 | 7 / 15 |
| gpt-oss-120b@groq pass 1 | 293 | 429 14, ok 176, empty 92, held (waited, not a try) 7 | 4 | 86 | 26 | 9 / 17 |
| gpt-oss-120b@groq pass 2 | 280 | 429 9, ok 184, empty 76, held (waited, not a try) 7 | 4 | 73 | 18 | 9 / 18 |
| gpt-oss-20b@groq pass 1 | 403 | 429 10, ok 134, empty 244, held (waited, not a try) 6 | 9 | 197 | 67 | 5 / 9 |
| gpt-oss-20b@groq pass 2 | 386 | 429 6, ok 138, empty 233, held (waited, not a try) 2 | 7 | 184 | 63 | 6 / 9 |
| mistral-small-2603@mistral pass 1 | 217 | 429 1, ok 197, held (waited, not a try) 7, no answer 3, outage 3 | 6 | 10 | 0 | 11 / 24 |
| mistral-small-2603@mistral pass 2 | 206 | 429 1, ok 199, no answer 1, held (waited, not a try) 2 | 3 | 4 | 0 | 11 / 26 |
| qwen3-32b@deepinfra pass 1 | 490 | 429 63, ok 110, empty 259, held (waited, not a try) 31, no answer 1 | 26 | 255 | 92 | 151 / 282 |
| qwen3-32b@deepinfra pass 2 | 512 | 429 63, ok 102, empty 283, held (waited, not a try) 38 | 26 | 269 | 102 | 132 / 284 |
