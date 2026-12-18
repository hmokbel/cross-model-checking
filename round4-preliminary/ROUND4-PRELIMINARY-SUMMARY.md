# Round 4: summary of the pre-registered analysis — PRELIMINARY

**Every finding here is PRELIMINARY.** These are the reasons:

- The paid answers came from Claude subagents answering 50 questions per context, with no pinned settings.
- Only the last 1,500 characters of each open-model reply were kept.
- The pinned grader cannot read some reply formats.
- This is a single run of one design.

A clean independent replication is prepared in `../replication/` (not run, not approved).

**The adaptive study's holdout.** This file and the analysis files grade every main-set question, holdout questions included. Anyone tuning the adaptive engine on round 4 should not open them before its holdout run.

## Analyses

| | Main set (300 generated questions) | Public set (100: GSM8K, MATH-500, CRUXEval) |
|---|---|---|
| **Primary** (pre-registered: pinned grade.mjs `1fcea7b9` on the stored answers) | `analysis-main.md` / `.json` | `analysis-external.md` / `.json` |
| **Secondary** (amended reading `adaptive/reread.mjs` `524b2df8`, not pre-registered) | `analysis-main-reread.md` / `.json` | `analysis-external-reread.md` / `.json` |

- **The primary output is the frozen script's own output.** The primary JSON is byte-identical to what the frozen analyze.mjs (`d2e33a2c`) produced. The markdown adds only a PRELIMINARY banner (copies in `old/primary-frozen-run/`).
- **What the secondary reading changed.** It changed 57 answers the pinned grader could not read (45 main, 12 public) and left every readable answer as it was. Its limitations:
  - its rules were written after the unreadable formats had been seen;
  - it reads only the stored reply end;
  - it doesn't fix readable answers that were misread.

## Hypotheses (rule: supported only if the 95% bootstrap interval of the difference excludes zero)

Each open model is compared, on pass 1, with the same paid model asked again.

- **H1, P(paid wrong | the second opinion agrees) is lower: not shown for any model.** Every difference is small and negative, from −0.3 to −0.5 points. Every interval reaches zero; the upper ends are 0.0 to +0.1 points.
- **H2, recall of paid mistakes is higher: not shown for any model.**
  - DeepSeek V4 Pro +12.9 points, interval 0.0 to 26.1.
  - Gemma 4, gpt-oss-120b and Mistral Small each +19.4, interval 0.0 to 37.0. Their lower ends sit exactly at zero.
  - gpt-oss-20b (Groq) +9.7, interval −19.4 to 32.4.
  - gpt-oss-20b (laptop) −6.5, interval −32.3 to 19.6.
  - Qwen3-32B −9.7, interval −40.7 to 11.8.
- **H3, both hold in every domain with at least 10 paid mistakes: not shown.** Only "precision" (11 mistakes) qualifies, and neither hypothesis holds there.
- **The secondary reading gives the same verdicts.**
- **The public set can't test anything.** It has 6 paid mistakes on 3 questions, so every interval is wide or degenerate.

## What the data show (main set, primary reading, descriptive)

There were 31 paid mistakes on 23 distinct questions, out of 1,200 paid answers.

| Second opinion | Agrees | Paid wrong when it agrees | Mistakes caught | False alarms | No second answer |
|---|---|---|---|---|---|
| Same paid model, its other run | 96.0% | 6/1152 (0.5%) | 25/31 (80.6%) | 47.9% | 0% |
| **The other paid model** (Haiku ↔ Sonnet) | 95.3% | **0/2286** (≤1.0%) | **62/62 (100%)** | **45.6%** | 0% |
| gpt-oss-120b (Groq) | 92.4% | 0/1109 | 31/31 | 56.3% | 1.7% |
| Gemma 4 31B | 90.5% | 0/1086 | 31/31 | 71.8% | 0.3% |
| Mistral Small | 66.3% | 0/795 | 31/31 | 91.9% | 2.0% |
| DeepSeek V4 Pro | 85.4% | 2/1025 | 29/31 | 83.4% | 0% |
| gpt-oss-20b (Groq) | 89.8% | 1/1077 | 28/31 | 74.8% | 1.0% |
| gpt-oss-20b (laptop) | 85.9% | 0/1031 | 23/31 | 76.3% | 6.0% |
| Qwen3-32B | 85.5% | 0/1026 | 22/31 | 68.6% | 8.7% |

- **The other paid model was the strongest second opinion in round 4.** Haiku and Sonnet never shared a wrong answer: it caught every mistake with the fewest false alarms.
- **The best open models only matched it with more false alarms.** gpt-oss-120b, Gemma and Mistral caught every mistake too, at 56–92% false alarms.
- **Where an open model added nothing.** Asking the same paid model again caught 81% of its own mistakes. With so few mistakes (31, on 23 questions), an open model could not show an improvement on that baseline.

## Actual costs (cloud; the laptop and the paid subagents cost no API money)

| | Amount |
|---|---|
| Key usage at OpenRouter | $3.26 of the $25 cap |
| Ledger: calls whose answer was kept | $2.69 |
| All billed attempts | $3.20 (estimate) |
| Unexplained remainder | $0.06, within the $0.17 upper bound for calls cut off at the 3 planned restarts |

Since 2026-12-14 00:39Z each attempt is billed from OpenRouter's own `usage.cost`, which equals the listed price on 360 looked-up calls. Earlier failed attempts are estimated from their duration (`billing.json`).

| Model | Answered calls (incl. pilot) | All billed attempts |
|---|---|---|
| deepseek-v4-pro@deepinfra | $0.755 | $0.755 |
| gpt-oss-120b@groq | $0.558 | $0.561 |
| qwen3-32b@deepinfra | $0.646 | $1.040 (range $0.843–1.040) |
| gpt-oss-20b@groq | $0.329 | $0.437 (range $0.329–0.489) |
| mistral-small-2603@mistral | $0.207 | $0.207 |
| gemma-4-31b@deepinfra | $0.188 | $0.188 |
| Dropped hosts (Parasail Gemma, DeepInfra gpt-oss) | $0.012 | $0.012 |

The paid subagents used 1,305–1,475 tokens per question (`paid/runs.json`), batch overhead included.

## Limitations to state with any finding

- **Paid answers:** subagents, 50 questions per context, no pinned model version or settings, no raw replies.
- **Open-model replies:** only the last 1,500 characters are kept.
  - The pinned grader can't read 69 checker answers. 57 of these are recovered in the secondary reading.
  - Readable answers that were probably misread are listed in `adaptive/GRADING-CORRECTIONS.md`.
- **Fake shared error, E023.** It is an integer question, and 5 models answered "7.00". The pinned reading grades that wrong, which creates a fake shared error in the error-overlap figures.
- **Qwen3-32B and the 9,000-token limit.** 19.9% of its main-set tries were empty: reasoning cut off by the limit. Retries mean 39 of its main answers come from a 2nd or 3rd try, and 28 of 600 are unavailable.
- **Few mistakes.** 31 paid mistakes on 23 questions make every recall estimate wide. Exact bounds are given where a rate is exactly 0% or 100%.
- **Public set:** probably in training data, and only 6 paid mistakes.
- **Paid-only preview.** It was seen before the extractor change (FROZEN.md amendment b3ea29c), as disclosed there.

## Data

- Final manifest: `MANIFEST-final-2026-12-14T04-15-34Z.sha256`. It covers 126 files.
- Verified copy, outside backup pruning: `backups/final-2026-12-14T04-15-34Z/`.
