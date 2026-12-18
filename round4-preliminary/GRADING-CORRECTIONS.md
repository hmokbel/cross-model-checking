# Round 4: grading corrections

Generated 2026-12-14T04:18:08.627Z by adaptive/corrections.mjs. Format only: nothing here compares an answer with the key.

## Rules

- **Primary analysis (the main result):** the pre-registered pinned reading. grade.mjs `1fcea7b907f4` scores the stored `answer` field; extract.mjs `6aa42d45b6eb` produced that field when each model ran. An answer it cannot read counts as wrong for a model's accuracy and as no verdict for a checker.
- **Secondary analysis:** the amended reading, adaptive/reread.mjs `524b2df81940`. It changes only answers the pinned grader cannot read, using the same rules for every model and for the paid runs. It was written after seeing the formats of those answers (not whether any was right) and before any accuracy was looked at. The user decided it is secondary (adaptive/FROZEN.md, "Reading decision").
- **Earlier change, disclosed:** the benchmark session changed grade.mjs in commit b3ea29c after it had seen aggregate accuracy counts for two paid runs, before any open-model main result and before this study's freeze. Every later analysis uses the pinned version above.
- **Raw replies:** the runners stored the last 1,500 characters of each open-model reply (`text_end`), not the full reply. The paid runs (Claude subagents) stored the final answer and confidence only. Result files are never edited by either reading; both work from the stored files.

## Validation of the amended reading

- Known answers: 2479 checks, 0 failures. Every question's key, and a wrong value, was written in each format the amendment handles; the key must be graded right and the wrong value wrong.
- Real replies: where the pinned grader reads the stored answer, re-extracting from the stored reply end gives the same value in 4577 of 4582 (99.9%). The 5 that differ are replies whose answer line lies before the stored 1,500 characters, or a stored heading; the amendment does not touch readable answers, so they are unaffected.

## Counts per source

| Source | Answers | Unreadable (pinned) | Re-read by amendment | Still unreadable | Readable but look misread |
|---|---|---|---|---|---|
| deepseek-v4-pro@deepinfra | 800 | 2 | 2 | 0 | 0 |
| gemma-4-31b@deepinfra | 800 | 2 | 0 | 2 | 0 |
| gpt-oss-120b@groq | 800 | 6 | 6 | 0 | 0 |
| gpt-oss-20b@groq | 792 | 9 | 9 | 0 | 2 |
| gpt-oss_20b | 572 | 5 | 5 | 0 | 2 |
| mistral-small-2603@mistral | 800 | 12 | 10 | 2 | 0 |
| qwen3-32b@deepinfra | 772 | 33 | 25 | 8 | 2 |
| paid HA | 400 | 0 | 0 | 0 | 0 |
| paid HB | 400 | 0 | 0 | 0 | 0 |
| paid SA | 400 | 0 | 0 | 0 | 0 |
| paid SB | 400 | 0 | 0 | 0 | 0 |
| **All** | 6936 | 69 | 57 | 12 | 6 |

## Every answer the amendment re-reads (secondary analysis only)

| Source | Set | Pass | Question | Type | Stored answer | Amended reading | Rule |
|---|---|---|---|---|---|---|---|
| deepseek-v4-pro@deepinfra | external | 1 | E023 | int | "7.00" | "7" | reformat |
| deepseek-v4-pro@deepinfra | external | 2 | E023 | int | "7.00" | "7" | reformat |
| gpt-oss-120b@groq | main | 1 | G012 | frac | "\\(\\frac{1}{2}\\)" | "\\frac{1}{2}" | reformat |
| gpt-oss-120b@groq | main | 1 | G075 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| gpt-oss-120b@groq | main | 1 | G107 | frac | "\\(\\frac{1}{4}\\)" | "\\frac{1}{4}" | reformat |
| gpt-oss-120b@groq | main | 1 | G247 | frac | "\\(\\frac{1}{2}\\)" | "\\frac{1}{2}" | reformat |
| gpt-oss-120b@groq | main | 1 | G280 | frac | "\\(\\frac{1}{2}\\)**" | "\\frac{1}{2} **" | reformat |
| gpt-oss-120b@groq | main | 2 | G247 | frac | "\\(\\frac12\\)**" | "1/2 **" | reformat |
| gpt-oss-20b@groq | external | 1 | E023 | int | "7.00" | "7" | reformat |
| gpt-oss-20b@groq | external | 2 | E023 | int | "7.0" | "7" | reformat |
| gpt-oss-20b@groq | main | 1 | G192 | int | "A(20) = 6" | "6" | reformat |
| gpt-oss-20b@groq | main | 2 | G040 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| gpt-oss-20b@groq | main | 2 | G049 | int | "a(9)=7105" | "7105" | reformat |
| gpt-oss-20b@groq | main | 2 | G075 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| gpt-oss-20b@groq | main | 2 | G107 | frac | "** \\(\\frac14\\)" | "** 1/4" | reformat |
| gpt-oss-20b@groq | main | 2 | G282 | frac | "\\(\\frac{5}{2048}\\)" | "\\frac{5}{2048}" | reformat |
| gpt-oss-20b@groq | main | 2 | G287 | frac | "\\(\\frac14\\)" | "1/4" | reformat |
| gpt-oss_20b | main | 1 | G075 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| gpt-oss_20b | main | 1 | G221 | frac | "\\(\\frac{1}{324}\\)" | "\\frac{1}{324}" | reformat |
| gpt-oss_20b | main | 2 | G075 | frac | "The probability is \\(\\displaystyle \\frac{1}{8}\\)." | "1/8" | reformat |
| gpt-oss_20b | main | 2 | G221 | frac | "\\(\\frac{1}{324}\\)" | "\\frac{1}{324}" | reformat |
| gpt-oss_20b | main | 2 | G253 | frac | "\\(\\displaystyle \\frac{21}{256}\\)" | "\\frac{21}{256}" | reformat |
| mistral-small-2603@mistral | external | 1 | E023 | int | "7.00" | "7" | reformat |
| mistral-small-2603@mistral | main | 1 | G075 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| mistral-small-2603@mistral | main | 1 | G203 | frac | "\\(\\frac{11}{144}\\)" | "\\frac{11}{144}" | reformat |
| mistral-small-2603@mistral | main | 1 | G218 | frac | "\\(\\frac{3}{500}\\)" | "\\frac{3}{500}" | reformat |
| mistral-small-2603@mistral | main | 1 | G221 | frac | "\\(\\frac{7}{648}\\)" | "\\frac{7}{648}" | reformat |
| mistral-small-2603@mistral | main | 1 | G253 | frac | "\\(\\frac{21}{256}\\)" | "\\frac{21}{256}" | reformat |
| mistral-small-2603@mistral | main | 2 | G021 | frac | "\\(\\frac{5}{72}\\)" | "\\frac{5}{72}" | reformat |
| mistral-small-2603@mistral | main | 2 | G075 | frac | "\\(\\frac{1}{8}\\)" | "\\frac{1}{8}" | reformat |
| mistral-small-2603@mistral | main | 2 | G218 | frac | "\\(\\frac{3}{500}\\)" | "\\frac{3}{500}" | reformat |
| mistral-small-2603@mistral | main | 2 | G222 | frac | "\\(\\frac{5}{108}\\)" | "\\frac{5}{108}" | reformat |
| qwen3-32b@deepinfra | external | 1 | E016 | frac | "} \\boxed{17/50}" | "17/50" | reformat |
| qwen3-32b@deepinfra | external | 1 | E023 | int | "7.00" | "7" | reformat |
| qwen3-32b@deepinfra | external | 1 | E020 | int | "**" | "11" | re-extract (boxed) |
| qwen3-32b@deepinfra | external | 1 | E071 | int | "Final Answer" | "1005" | re-extract (bold) |
| qwen3-32b@deepinfra | external | 2 | E023 | int | "7.00" | "7" | reformat |
| qwen3-32b@deepinfra | external | 2 | E026 | int | "Final Answer" | "9990" | re-extract (math block) |
| qwen3-32b@deepinfra | external | 2 | E030 | int | "**" | "5" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G001 | dec | "**" | "8.16" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G020 | int | "$$" | "5282167660" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G074 | int | "$$" | "3464689583979" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G078 | dec | "$$" | "5.76" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G175 | dec | "$$" | "99.05" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G201 | int | "$$" | "3614" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G205 | dec | "$$" | "119.06" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G222 | frac | "**" | "\\dfrac{5}{108}" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G225 | dec | "$$" | "0.42" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G252 | dec | "**" | "11.24" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G294 | dec | "**" | "167.73" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 1 | G279 | dec | "$$" | "103751.90" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G020 | int | "**" | "5282167660" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G049 | int | "The exact value of $ a(9) $ is \\boxed{7105}." | "7105" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G047 | int | "$$" | "1033430" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G055 | dec | "$$" | "10.70" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G108 | dec | "$$" | "242.54" | re-extract (boxed) |
| qwen3-32b@deepinfra | main | 2 | G153 | dec | "$$" | "5216.79" | re-extract (boxed) |

## Still unreadable under both readings (count as wrong / no verdict in both)

| Source | Set | Pass | Question | Type | Stored answer |
|---|---|---|---|---|---|
| gemma-4-31b@deepinfra | main | 1 | G170 | int | "\\frac{18}{\\sqrt{17}} \\left[ \\left(\\frac{3+\\sqrt{17}}{2}\\right)^{21} - …" |
| gemma-4-31b@deepinfra | main | 2 | G170 | int | "-4((\\frac{3+\\sqrt{17}}{2})^{21} + (\\frac{3-\\sqrt{17}}{2})^{21}) + \\fra…" |
| mistral-small-2603@mistral | main | 1 | G014 | int | "Not computable" |
| mistral-small-2603@mistral | main | 2 | G047 | int | "[(5-3√3)/6]·(1+√3)^15 + [(5+3√3)/6]·(1-√3)^15 + 2/3" |
| qwen3-32b@deepinfra | external | 2 | E053 | int | "onto" |
| qwen3-32b@deepinfra | external | 2 | E094 | int | "Final Answer" |
| qwen3-32b@deepinfra | main | 1 | G223 | int | "2a(n-1) + 2a(n-2) + 4 \\quad \\text{for } n \\geq 3," |
| qwen3-32b@deepinfra | main | 1 | G033 | str | "**" |
| qwen3-32b@deepinfra | main | 1 | G032 | int | "3. From January 1, 1906 to March 13, 1906" |
| qwen3-32b@deepinfra | main | 2 | G266 | int | "**" |
| qwen3-32b@deepinfra | main | 2 | G170 | int | "3a(n-1) + 2a(n-2) \\text{ for } n \\geq 3," |
| qwen3-32b@deepinfra | main | 2 | G276 | dec | "range formula" |

## Readable answers that look misread (not corrected by either reading)

Found by a format scan. Both readings score these as read here; some may be scored wrong although the reply's final value differs from what is read. Listed so the size of this error is visible.

| Source | Set | Pass | Question | Type | Stored answer | Read as | Why listed |
|---|---|---|---|---|---|---|---|
| gpt-oss-20b@groq | main | 1 | G231 | str | "<just the answer>" | "<just the answer>" | heading or placeholder |
| gpt-oss-20b@groq | main | 2 | G035 | dec | "2033.1 psi ≈ 138.344 atm (rounded to three decimal places)" | "2033.1" | two values; the first is read |
| gpt-oss_20b | main | 1 | G141 | dec | "P = \\dfrac{nRT}{V} = \\dfrac{5 \\times 8.314 \\times 372}{37.7} \\approx 4…" | "5" | two values; the first is read |
| gpt-oss_20b | main | 2 | G262 | dec | "129.9 mph = 58.070 m/s (rounded to three decimal places)" | "129.9" | two values; the first is read |
| qwen3-32b@deepinfra | main | 1 | G194 | list | "Answer" | "Answer" | heading or placeholder |
| qwen3-32b@deepinfra | main | 2 | G285 | int | "Step 1: Analyze the Recurrence" | "1" | heading or placeholder |
