# Haiku validation (validation-b3): results of the frozen, pre-registered analysis

The run finished on 2026-12-18 at 20:09 UTC, and the analysis ran at 22:23 UTC with the frozen script after the user's go-ahead: "Proceed with the frozen, pre-registered analysis".

| Record | File | sha256 |
|---|---|---|
| Plan | `PREREG-DRAFT-v3.md` | `54d86bdf…1d7f` |
| Addendum 1, written before any model call | `ADDENDUM-1-before-the-run.md` | `06f36aea…eadd` |
| Analysis | `analysis.mjs` | `d7b079ae…4bce` |
| Parameters | `frozen-parameters.json` | `08a262aa…858a` |
| Grader | `grade2.mjs` | `daabcbac…659c` |

- **Hash check:** all 62 entries in `plan-and-frozen/FROZEN.md` matched immediately before and after the analysis. These cover the plan, the parameters, every code file, the 3,200 questions, Addendum 1, the approval files and the run data, which were locked before any accuracy was read.
- **No accuracy was looked at** before the analysis ran.
- **Reproducible:** a second run of the analysis gave identical output.

## In short

**On these questions, checking Claude Haiku with a different model (Gemma) beat asking Haiku itself again, in both detecting and correcting mistakes. Both primary tests passed, and so did all six cross-model comparisons.**

- **The self-check B3:**
  - It prevented 3.35 net errors per 100 answers [2.75, 3.95].
  - It wrongly changed 0.69 correct answers per 100 [0.47, 0.94], under the 1-per-100 limit.
- **The product question:** at the same review workload, Gemma's signal finds **14.9 more mistakes per 1,000 answers** than a third Claude answer does [11.5, 18.2].
  - That is above the 5-per-1,000 practical margin fixed before any data.
  - It costs less per answer ($0.0032 against $0.0048) but takes longer (median 18.6 s against 10.0 s).
- **Verdicts:** detection, *cross-model advantage*; correction, *cross-model advantage*.
- **What tempers this:**
  - The plan's check of whether the results would hold on other tasks keeps the self-check's gain and X6 above zero. It does not do so for the detection-score (AUROC) gains.
  - Gemma showed no detection advantage on numeric answers.
  - Haiku returned no answer at all for about 20% of calls.

## How to read this

- **Pre-registered** means fixed in the frozen plan before any data existed. Everything else is marked **descriptive** or **exploratory**.
- **What the figures are measured on.** All figures use the readable first answers from Claude runs A and B: 4,655 of the 6,400 possible.
  - 1,333 of them (28.6%) were wrong before any check.
  - An unavailable or unreadable first answer cannot be corrected by any pipeline (a pre-registered rule). The end-to-end figures below count it as wrong.
- **"Net"** is errors fixed minus correct answers broken, per 100 first answers.
- **AUROC** is the chance that a randomly chosen wrong answer gets a higher risk score than a randomly chosen right one. 0.5 is chance; 1.0 is perfect.
- **"Caught per 1,000 at the same review workload."** Suppose a reviewer checks the riskiest 5, 10, 20 or 30% of answers. This is how many more mistakes are among them, per 1,000 answers.
- **Intervals** are 95% percentile intervals from 10,000 resamples of whole questions (seed `validation-b3-boot`). The resamples are stratified by BIG-Bench Extra Hard task and Omni-MATH difficulty, and paired across every pipeline and model.
- **p** is the share of resamples at or beyond the null boundary. "0.0000" means none of the 10,000, so p < 0.0001.

**The pipelines** (plan §2). Each starts from one Claude answer and adds:

| Pipeline | Extra calls | Correction rule | Detection model |
|---|---|---|---|
| Claude alone | none | none | M1: stated confidence |
| C+C | a second Claude answer | **Claude-judged**: the higher stated confidence wins | M2: + Claude disagrees with itself |
| **C+C+G** (cross-model) | + Gemma | **B3**: switch to the second answer only if Gemma gives it | **M3**: + Gemma disagrees |
| **C+C+C** (same-model) | + a third Claude answer | switch only if the third Claude answer gives the second | **M3c**: + the third answer disagrees |
| C+C+G+G (cross-model at the third Claude answer's cost) | + two Gemma passes | the two passes vote | M3gg: + Gemma's second pass |

## Pre-registered results

### Primary (Holm, m = 2, one-sided family-wise 0.025): both supported

| Test | Estimate [95%] | p | Holm threshold | Result |
|---|---|---|---|---|
| H_C: B3 net > 0 **and** B3 broken < 1 per 100 | net 3.35 [2.75, 3.95]; broken 0.69 [0.47, 0.94] | 0.0067 | 0.025 | **supported** |
| H_D: AUROC(M3) − AUROC(M2) > 0 | 0.044 [0.029, 0.058] | < 0.0001 | 0.0125 | **supported** |

### Family A: Claude's own contribution and Gemma's increment (Holm, m = 6): 5 of 6 supported

| Test | What it measures | Estimate [95%] | p | Result |
|---|---|---|---|---|
| S1 | AUROC(M2) − AUROC(M1): Claude's self-disagreement adds to its confidence | 0.062 [0.051, 0.074] | < 0.0001 | supported |
| S2 | log-loss(M1) − log-loss(M2) | 0.045 [0.036, 0.054] | < 0.0001 | supported |
| S3 | log-loss(M2) − log-loss(M3): Gemma adds to Claude's two answers | 0.048 [0.032, 0.063] | < 0.0001 | supported |
| S4 | Claude-judged net, per 100 | 0.49 [−0.11, 1.11] | 0.059 | **not supported** |
| S5 | B3 net − Claude-judged net, per 100 | 2.86 [2.06, 3.68] | < 0.0001 | supported |
| S6 | B3 used only below stated confidence 90, net per 100 | 2.81 [2.25, 3.39] | < 0.0001 | supported |

Letting Claude settle its own disagreements by stated confidence (S4) was not shown to help. Letting Gemma settle them (B3) helped by 2.9 more net corrections per 100 (S5).

### Family B: cross-model against same-model

Each comparison is signed so that a positive value favours cross-model. Three claim types are tested, each with its own Holm across X1 to X6. The last column is Addendum 1's commercial reading, fixed before any data:
- **A**: statistically better, and the interval's lower end is above the margin;
- **B**: statistically better, but not shown to reach the margin.

| | Dimension | Estimate [95%] | Margin | p cross better | p same better | p equivalent | Class | Addendum 1 reading |
|---|---|---|---|---|---|---|---|---|
| X1 | Accuracy: net(C+C+G) − net(C+C+C), per 100 | 1.12 [0.42, 1.85] | 0.5 | 0.0009 | 0.9991 | 0.95 | cross-model better | B: statistically better; not shown to be commercially meaningful |
| X2 | Correct answers broken: C+C+C − C+C+G, per 100 | 0.77 [0.41, 1.14] | 0.5 | 0.0001 | 0.9999 | 0.93 | cross-model better | B |
| X3 | Error detection: AUROC(M3) − AUROC(M3c) | 0.036 [0.023, 0.050] | 0.02 | < 0.0001 | 1.0000 | 0.99 | cross-model better | **A: commercially meaningful** |
| X4 | Error detection at equal cost: AUROC(M3gg) − AUROC(M3c) | 0.042 [0.027, 0.056] | 0.02 | < 0.0001 | 1.0000 | 0.999 | cross-model better | **A** |
| X5 | Accuracy at equal cost: net(C+C+G+G) − net(C+C+C), per 100 | 1.59 [0.90, 2.31] | 0.5 | 0.0001 | 0.9999 | 0.999 | cross-model better | **A** |
| **X6** | **Extra mistakes caught per 1,000 answers at the same review workload, M3 − M3c (mean over 5/10/20/30%)** | **14.9 [11.5, 18.2]** | 5 | < 0.0001 | 1.0000 | 1.00 | cross-model better | **A** |

No comparison was equivalent within its margin, so none falls under "better, but smaller than the practical margin".

### The two verdicts (plan §4.6)

- **Detection (X3, X4, X6): cross-model advantage.** All three are cross-model better, none same-model better.
- **Correction (X1, X2, X5): cross-model advantage.** All three are cross-model better, none same-model better.

The statements cover Claude Haiku 5.5, these two question sources and these settings (plan §4.9).

### At each review rate (X6 is tested on the mean)

| Comparison, extra mistakes caught per 1,000 answers | 5% reviewed | 10% | 20% | 30% | Mean of the four |
|---|---|---|---|---|---|
| Gemma against a third Claude answer (M3 − M3c), X6 | 2.6 [0.2, 5.2] | 7.3 [3.6, 10.7] | 16.1 [9.4, 23.9] | 33.6 [25.0, 41.2] | 14.9 [11.5, 18.2] |
| Two Gemma passes against a third Claude answer, equal cost (M3gg − M3c) | 2.6 [0.4, 5.2] | 9.8 [5.6, 13.0] | 22.8 [15.7, 29.4] | 32.7 [24.2, 39.6] | 16.9 [13.2, 20.1] |
| Gemma against no third signal (M3 − M2) | 5.2 [2.7, 7.2] | 9.2 [6.1, 12.8] | 28.1 [22.3, 34.3] | 27.9 [18.1, 37.9] | 17.6 [13.9, 21.4] |

The advantage grows with the review workload. At 5% of answers reviewed it is small: its interval runs from about 0 to 5.

## Cost, latency and value (pre-registered, descriptive)

| Pipeline | Mean cost per Claude answer | Latency, median / 90th percentile (s) |
|---|---|---|
| detection M2 (a second Claude answer) | $0.00244 | 8.8 / 38.9 |
| **detection M3 (+ Gemma)** | **$0.00322** | **18.6 / 84.1** |
| detection M3c (+ a third Claude answer) | $0.00480 | 10.0 / 63.2 |
| detection M3gg (+ two Gemma passes) | $0.00400 | 20.1 / 91.6 |
| correction C+C | $0.00244 | 8.8 / 38.9 |
| correction C+C+G (B3) | $0.00257 | 10.7 / 66.3 |
| correction C+C+C | $0.00285 | 10.3 / 58.3 |
| correction C+C+G+G | $0.00270 | 10.9 / 67.4 |

**Gemma against a third Claude answer:**
- 14.9 more mistakes caught per 1,000 answers;
- $0.0016 **cheaper** per answer;
- 8.6 s slower (median).

**Gemma against no third signal:**
- 17.6 more mistakes caught per 1,000 answers;
- $0.00078 more per answer, which is 22.4 mistakes caught per extra dollar;
- 9.8 s slower (median).

**Equal cost.** Two Gemma passes cost 0.66 of one Claude answer here. The plan assumed 1.06, from the pilot's prices. Under the plan's rule, X4 and X5 are not redefined, so their "equal cost" comparisons gave Gemma less spend than a third Claude answer.

## Missing answers (pre-registered, descriptive)

| Call | Readable | Unavailable (no reply after 3 tries) | Unreadable |
|---|---|---|---|
| Claude run A | 2,315 | 644 | 241 |
| Claude run B | 2,340 | 637 | 223 |
| Claude run C | 2,348 | 613 | 239 |
| Gemma pass 1 | 2,957 | 0 | 243 |
| Gemma pass 2 | 2,952 | 0 | 248 |

- **Haiku's unavailable answers:** almost all came back as empty replies on every try. The pilot had 17.5% missing, which the plan lists as a limitation.
- **End to end:** over all 6,400 first-answer slots, with missing and unreadable answers counted wrong, accuracy was:

| Pipeline | Accuracy |
|---|---|
| No check | 51.9% |
| After B3 | 54.3% |
| After C+C+C | 53.5% |

## Pre-registered description and sensitivity (no tests)

**Would the results hold on other tasks?** The two-level bootstrap resamples tasks, then questions within them (seed `validation-b3-boot-two-level`).

| Measure | Two-level interval | Above zero? |
|---|---|---|
| B3 net | [1.78, 5.08] | Yes |
| X6 | [3.8, 19.4] | Yes, but the lower end is below the 5-per-1,000 margin |
| H_D | [−0.015, 0.101] | No |
| X3 | [−0.015, 0.086] | No |

So the gains in error-catching and correction look general across task types. The size of the detection-score gain depends on which tasks are included.

**By benchmark and answer type** (descriptive; full table by task in `analysis/validation-b3-results.md`):

| Group | Questions | B3 net per 100 [95%] | C+C+C net | Gemma against a third Claude answer, per 1,000 [95%] |
|---|---|---|---|---|
| BIG-Bench Extra Hard | 3,038 | 3.41 [2.78, 4.04] | 2.31 | 15.1 [11.6, 18.7] |
| Omni-MATH | 162 | 2.42 [0.68, 4.50] | 1.04 | 13.6 [1.6, 26.4] |
| Numeric answers | 1,373 | 3.29 [2.48, 4.13] | 3.19 | **−1.2 [−5.1, 2.7]** |
| Letter (multiple-choice) answers | 1,254 | 1.79 [0.79, 2.77] | 1.00 | 14.1 [8.1, 20.7] |
| Word answers | 573 | 5.58 [4.11, 7.02] | 2.16 | 16.9 [11.5, 24.9] |

- **Numeric answers:** Gemma gave no detection advantage over a third Claude answer, and B3 and C+C+C corrected about equally (3.29 against 3.19). The cross-model advantage comes from letter and word answers.
- **Tasks:** B3 net is at or above zero in every task but zebra puzzles. Among tasks with more than 100 answers, the largest gains are in spatial reasoning (10.3), boardgame QA (8.0) and Dyck languages (8.0). Shuffled objects shows 9.1, but on only 22 answers. Zebra puzzles had only 4 mistakes, so their negative figures carry little weight.

**Source-balanced** (the two benchmarks weighted equally): B3 net 2.92, AUROC M3 − M3c 0.047, 14.3 per 1,000.

**Missing stated confidence:** 94 answers had none. Setting it to 0 instead of 0.5 changes AUROC by at most 0.003, and H_D becomes 0.045.

## Exploratory (estimates and intervals, no tests)

- **Confidence alone against all three signals:** AUROC M3 − M1 is 0.106 [0.088, 0.125], and log-loss M1 − M3 is 0.093 [0.076, 0.110].
- **Correct answers broken per 100:**

| Pipeline | Broken per 100 [95%] | Against the 1-per-100 limit |
|---|---|---|
| Claude-judged | 2.04 [1.65, 2.46] | Above |
| C+C+C | 1.46 [1.13, 1.80] | Above |
| B3 | 0.69 [0.47, 0.94] | Below |

  Only the Gemma-settled pipeline stays under the limit.
- **A third Claude answer against none:** AUROC M3c − M2cv is 0.012 [0.004, 0.020]. Asking Claude again helps a little.
- **A second Gemma pass:** AUROC M3gg − M3cv is 0.006 [0.000, 0.011]. It adds little.

## Limits

- **Scope:** Haiku 5.5 only. 95% of the questions come from BIG-Bench Extra Hard, and both sources are public datasets.
- **Generalising:** beyond these tasks, the AUROC gains are uncertain (two-level intervals above). Numeric answers showed no detection advantage.
- **Missing answers:** about 20% of Haiku's calls returned no answer, and about 7% an unreadable one. The tests cover readable answers; end-to-end accuracy is reported separately.
- **Equal cost:** the equal-cost comparisons rest on the plan's price assumption. The measured ratio (0.66) was lower than planned (1.06).
- **Latency:** measured in a batch run, not in a live product.
- **Who wrote the plan:** the same analyst explored the pilot and wrote this plan. The hypotheses came from the pilot. The data here are fresh: none of the 3,200 questions was used before, and they are now excluded from any later draw.
- **The harness** is not byte-identical to the pilot's runner. It adds Deviation 3's crash-recovery reader and per-source passes, both hashed in the parameters.

## The run

- **Approval:** the user approved it on 2026-12-15 with a $75 incremental hard cap, every raw response kept, no change to the method and no interim accuracy. The approval is recorded in `plan-and-frozen/FROZEN.md` §7.
- **When:** started 2026-12-15 19:15 UTC and ended normally on 2026-12-18 at 20:09 UTC, 72.9 hours from one start. There were no restarts and no stops.
- **Completeness:** 3,200 of 3,200 questions complete for every source and pass. The cap was never reached.
- **Integrity:** OK. 14,106 saved answers match 14,106 complete raw responses, with 0 re-asks and 0 damaged records.
- **Spend:**

| Measure | Amount |
|---|---|
| The run's own call log, every billed attempt | $52.67 |
| The key's counter at run end, total | $76.16 against the $98.07 cap |
| The key's counter at run end, since approval | $53.09 against the $75 incremental cap |
| Since approval, after the provider's last charges settled | $53.11 |

  The difference from the call log is attempts cut off when the Mac slept: the provider still charged them.
- **Sleeps:**
  - The Mac slept 234 times, 47.5 hours in all.
  - 140 attempts were cut off. Each was logged as a local outage, not counted as a try, and asked again after waking. No question was answered twice.
  - Local-outage costs are kept out of pipeline costs, as the plan requires.
- **Backups:**
  - The run was copied every 10 minutes.
  - The final snapshot was verified file by file: 26 files, 0 mismatches (`run-records/final-backup-verified.json`).
  - Older snapshots were removed with the user's approval, each only after it was verified to hold nothing that was not also in the final snapshot and the live run.
- **Deviations:** none was recorded. Sleeps, a guard that could have run the documented resume script (it was never needed) and backup trimming changed no frozen file and no run data.
- **One stale label:** the analysis output's header ends "no paid run is approved". That is the text written into `frozen-parameters.json` when the plan was frozen, before the paid run was approved. The frozen file was left unchanged.

## What's in this folder

```
validation-b3-2026-12-18/
├── REPORT.md                      this report
├── analysis/
│   ├── validation-b3-results.md   the frozen analysis's own output (every table, by task as well)
│   ├── validation-b3-results.json the same, as data
│   └── ANALYSIS-RUN.md            how it was run: the command, the hash checks, the output hashes, the re-run
├── answers/<source>/              every answer: Claude Haiku runs A, B and C; Gemma passes 1 and 2
├── run-records/
│   ├── run.log                    the runner's log
│   ├── calls.jsonl                one line per API attempt, with its billed cost
│   ├── spend-ledger.jsonl         the spend ledger
│   ├── questions-complete.json    the questions finished, in order
│   ├── (local-gaps.jsonl)         omitted from the public copy: laptop sleep times
│   ├── starts.log                 the run's one start
│   └── final-backup-verified.json the final backup's file-by-file check
└── plan-and-frozen/
    └── FROZEN.md                  the frozen record, now with §7 (approval) and §8 (the locked run data)
```

**Already filed in `../validation-b3-draft-2026-12-15/` and byte-identical** (same sha256), so not copied again:
- the plan, Addendum 1 and the frozen parameters;
- the 3,200 questions;
- the code.

**Not copied:** the raw API logs, the full streamed reply to every request (658 MB compressed).
- Live copy: `~/replication/runs/validation-b3/raw/`.
- Hash-verified final backup: `~/replication/runs/validation-b3-backups/2026-12-18T20-17-23Z/`.
