# Pilot: 200 hard questions — results of the frozen, pre-registered analysis

Run finished 2026-12-15 03:44 UTC. Analysis run 03:45 UTC with the frozen script.

- Plan: `plan-and-frozen/PLAN.md`, sha256 `34d4a7ae…b160`.
- Analysis: `pilot-analysis.mjs`, sha256 `309c69e2…2fc31`, written and hashed before any result was read.
- Frozen engine: `engine.mjs` `8c263843…b23c` with `engine-frozen.json` `05ebb7e7…d8ef`.
- Grader: `grade2.mjs` `daabcbac…659c`.

All matched their recorded hashes on 2026-12-15. Neither engine was retuned. No money was spent after the pilot ended.

## In short

**Neither candidate improved accuracy, and both broke correct answers at 3 to 4.5 per 100, well above the 1-per-100
safety limit. None of the six pre-registered tests passed.** The only strategy with a gain clearly above zero was a
baseline, the self-check (B3). It is listed under exploratory findings because it was singled out after seeing the
results.

## How to read this

- **Nothing here is "confirmed".** The frozen plan treats the pilot as exploratory as a whole, because round 4's
  holdout had already been looked at. Its rule: a positive result is "supported in the pilot", never "confirmed".
- **Pre-registered** means a test or comparison fixed before any result was read. Everything else is marked
  **exploratory**.
- **What the figures are measured on.** All figures use the 703 Claude answers the grader could read; 146 of them
  (20.8%) were wrong before any check. The 97 unreadable answers can't be corrected by any strategy (a pre-registered
  rule). Counting them as wrong, Claude's starting accuracy was 69.6%.
- **"Gain"** is the change in accuracy in percentage points. It equals net errors prevented per 100 answers.
- **"Net"** is errors fixed minus correct answers broken.
- **Intervals** are 95%: a question bootstrap paired across strategies, 2,000 resamples, seed `pilot-correction-boot`.

The candidates:
- **C-E** is the frozen adaptive engine. β=0 is its primary setting; β=30 was fixed in advance as its equal-budget
  setting.
- **C-S** is disagreement-triggered escalation: gemma first, then gpt-oss-120b; it replaces an answer only when both
  give the same alternative.

## Pre-registered results

### Six tests, Holm-corrected (none passed)

| Test | Frozen engine, β=0 (C-E) | Escalation (C-S) |
|---|---|---|
| T1: net errors prevented > 0 | 0.00 [−3.22, 2.81], p = 0.52 | −0.57 [−4.36, 2.94], p = 0.62 |
| T2: correct answers broken < 1 per 100 | 3.13 [1.14, 5.64], p = 0.98 | 4.55 [1.88, 7.55], p = 0.998 |
| T3: beats the full panel at the same cost | +0.14 [−3.07, 3.36], p = 0.50 | −0.14 [−4.09, 3.77], p = 0.53 |

On T2 both candidates' intervals lie entirely above the 1-per-100 limit, so both broke right answers at more than the
plan allows.

### Every pre-registered strategy, checker pass 1

| Strategy | Accuracy after | Gain, pts [95%] | Errors fixed | Correct broken, count (per 100 [95%]) | Net | Cost per answer | Cost per net error prevented [95%] |
|---|---|---|---|---|---|---|---|
| **C-E, β=0 (primary)** | 79.2% | **0.00 [−3.22, 2.81]** | 22 | 22 (3.13 [1.14, 5.64]) | 0 | $0.0033 | none prevented |
| **C-S** | 78.7% | **−0.57 [−4.36, 2.94]** | 28 | 32 (4.55 [1.88, 7.55]) | −4 | $0.0018 | none prevented |
| C-E, β=30 | 79.7% | +0.43 [−1.28, 2.18] | 11 | 8 (1.14 [0.28, 2.34]) | +3 | $0.0005 | $0.13 [$0.02, unbounded] |
| B1b Program checker replaces on any disagreement | 67.9% | −11.38 [−17.18, −5.77] | 32 | 112 (15.93 [11.13, 21.13]) | −80 | $0.0026 | none prevented |
| B1c Program checker, only if gpt-oss-120b agrees | 78.8% | −0.43 [−3.82, 2.78] | 25 | 28 (3.98 [1.71, 6.60]) | −3 | $0.0054 | none prevented |
| B2 Full panel, majority | 76.2% | −2.99 [−8.03, 1.74] | 41 | 62 (8.82 [5.13, 12.80]) | −21 | $0.0101 | none prevented |
| B3 Self-check, gemma breaks ties | 81.1% | +1.85 [0.56, 3.16] | 16 | 3 (0.43 [0.00, 1.25]) | +13 | $0.0095 | $0.52 [$0.30, $1.60] |
| B4b gpt-oss-120b replaces on any disagreement | 67.3% | −11.95 [−17.91, −5.96] | 43 | 127 (18.07 [12.94, 23.16]) | −84 | $0.0028 | none prevented |

- **Relative error reduction:** C-E 0%, C-S −2.7%, β=30 +2.1%, B3 +8.9%, B1b −55%, B4b −57%.
- **No check (B0), and the two flag-only baselines (B1a, B4a):** these change no answers. The flag-only ones would send
  27% and 33% of answers for human review.
- **Cost per net error:** this exists only where net is positive. "Unbounded" means some bootstrap resamples prevented
  no net errors.
- **Costs** are the checking costs per Claude answer. For B3 that includes a second Claude answer.

### T4: escalation against the frozen engine at β=30

- **Net:** −1.00 [−4.12, 1.92].
- **Correct answers broken:** escalation broke **3.41 more per 100 [0.98, 6.16]**.
- **The two weren't really at equal cost.** β=30 was chosen in advance because it matched escalation's cost in round
  4. In the pilot it cost $0.0005 per answer against escalation's $0.0018, so this compares escalation with a much
  cheaper engine setting.

### Equal-budget baselines (B5)

Each baseline is cut to the candidate's actual cost, checking the least-confident answers first. B1b and B4b already
cost less than C-E's budget, so they run uncut at that level.

| Baseline | At C-E's cost ($0.0033): net [95%] | C-E minus baseline [95%] | At C-S's cost ($0.0018): net [95%] | C-S minus baseline [95%] |
|---|---|---|---|---|
| B2 Full panel (T3) | −0.14 [−3.39, 3.17] | [−3.07, 3.36] | −0.43 [−3.00, 2.04] | [−4.09, 3.77] |
| B3 Self-check | +1.71 [0.56, 2.88] | [−5.03, 1.39] | +0.85 [−0.14, 1.84] | [−5.29, 2.17] |
| B1b Program checker replaces | −11.38 [−17.18, −5.77] | [5.62, 16.97] | −8.82 [−14.02, −3.86] | [3.09, 13.15] |
| B4b gpt-oss-120b replaces | −11.95 [−17.91, −5.96] | [6.92, 16.91] | −7.25 [−12.03, −2.46] | [2.71, 11.00] |

At C-E's cost, the trimmed self-check prevented a net error for $0.19 [$0.11, $0.59].

### T6: against the deterministic program checker

The program checker returned an answer for 538 of the 703 Claude answers.

| Comparison | All 703 answers: net difference [95%] | The 538 with a program result [95%] |
|---|---|---|
| C-E vs B1b (program replaces on disagreement) | +11.38 [5.62, 16.97] | +14.31 [6.77, 21.68] |
| C-S vs B1b | +10.81 [5.08, 16.38] | +12.45 [5.17, 19.66] |
| C-E vs B1c (program, only if gpt-oss-120b agrees) | +0.43 [−2.84, 3.70] | 0.00 [−4.13, 4.16] |
| C-S vs B1c | −0.14 [−3.38, 2.77] | −1.86 [−5.67, 1.74] |

Both candidates beat letting the program checker overrule Claude, but neither beat the stricter version that also
needs gpt-oss-120b to agree.

### T5: consistency across independent runs

Checker pass 2 is a fully independent rerun of every checker. Claude runs A and B are two independent Claude answers to
each question.

| Strategy | Net, checker pass 1 | Net, pass 2 | Pass 1 minus pass 2 [95%] | Net, Claude run A / run B | Same decision both passes | Same replacement both passes |
|---|---|---|---|---|---|---|
| C-E, β=0 | 0.00 [−3.22, 2.81] | −1.42 [−4.82, 1.87] | [−1.85, 4.53] | +0.29 / −0.28 | 68.6% | **25.0%** |
| C-S | −0.57 [−4.36, 2.94] | −0.28 [−3.86, 3.05] | [−3.35, 2.67] | −0.57 / −0.57 | 79.8% | 42.9% |
| C-E, β=30 | +0.43 [−1.28, 2.18] | +0.43 [−1.27, 2.20] | [−0.88, 0.86] | +0.29 / +0.57 | 91.0% | 63.0% |
| B1b | −11.38 | −7.97 [−13.21, −2.76] | [−9.09, 2.28] | −12.00 / −10.76 | 74.1% | 23.9% |
| B1c | −0.43 | −2.13 [−5.52, 1.12] | [−1.11, 4.53] | −0.29 / −0.57 | 75.1% | 33.9% |
| B2 | −2.99 | −5.69 [−10.54, −1.15] | [−1.58, 7.16] | −2.86 / −3.12 | 70.3% | 26.7% |
| B3 | +1.85 [0.56, 3.16] | +2.56 [1.45, 3.88] | [−2.41, 0.56] | +2.29 / +1.42 | 95.7% | 41.9% |
| B4b | −11.95 | −16.64 [−22.87, −10.57] | [−2.12, 11.46] | −12.29 / −11.61 | 64.7% | 16.6% |

- **Net results:** they held steady across runs, and no strategy differed detectably between passes. T1 passed on no
  run, so the plan's "unstable" label doesn't apply.
- **Individual corrections were not stable:** on the primary engine, only a quarter of replacements were repeated when
  the checkers were run again.
- **T2 on each run:** it failed on every run except C-E on Claude run A, whose interval [0.86, 5.41] reaches below 1.
  All the other runs broke 2.86 to 4.57 right answers per 100.

### Pre-registered description (no thresholds, small groups)

- **Accuracy by source:**
  - On the Omni-MATH questions, escalation fell 4.07 points and broke 6.23 right answers per 100; the frozen engine
    fell 1.36.
  - On the BBEH questions, both were positive (+3.29 and +1.50) but not significantly.
- **Word answers** (mostly tasks with only 3 possible answers): the primary engine broke 7.75 right answers per 100.
- **Claude accuracy, unreadable answers counted as wrong:** Sonnet 80.0% (run A) and 78.5% (run B); Haiku 59.5% and
  60.5%. On readable answers only: Sonnet 86.5% and 83.5%, Haiku 72.1% and 73.3%.
- **Calibration:** Sonnet's answers at stated confidence 95 or higher were all right (77 of 77). Below 70, Claude was
  right only 46–55% of the time.

Full per-source, per-answer-type and per-checker tables are in `analysis/pilot-results.md`.

## Exploratory (not pre-registered as tests)

1. **The self-check (B3) is the only strategy whose gain interval stays above zero on both checker passes.**
   - Its gain was +1.85 and +2.56, with 0.43 and 0 right answers broken per 100.
   - It was one of 41 strategies (11 pre-registered, 30 exploratory), and it was singled out after seeing the results,
     so this needs its own pre-registered test on new questions.
   - Most of its cost is a second Claude answer.
   - It is built on the run A/run B pairing, so its run consistency is not an independent check.
2. **None of the 30 variants marked exploratory in the plan had a gain interval above zero.** These are 3 other β
   settings and 27 other escalation pairs (pairs within one model family are left out).
   - Best: gemma with qwen, +0.85 [−1.03, 2.76].
   - Worst: the DeepSeek and Mistral pair, −6.54 [−10.82, −2.71], with 54 right answers broken. These two checkers were
     right only 39% and 31% of the time.
3. **Closest to a true cost match with escalation:** the exploratory β=10 setting ($0.0017 per answer against
   escalation's $0.0018).
   - Gain +0.57 [−1.69, 2.86], with 2.13 [0.85, 3.70] right answers broken per 100.
   - No paired comparison with escalation was computed.

## Limits

- **Wide intervals:** with 146 wrong answers in total, a true gain or loss of about 3 points can't be ruled out for
  either candidate. The pilot can rule out the safety target (fewer than 1 right answer broken per 100), not a small
  gain.
- **Missing intervals:** the frozen analysis gives 95% intervals for gains, broken answers and cost per net error, but
  not for the count of errors fixed. The plan says every result gets one, so that's a gap. Adding it would mean
  analysis code outside the frozen script, so it hasn't been added.
- **Checker gaps:** Qwen answered only 44–47% of questions and gpt-oss-20b 65–66%. Both mostly hit their 9,000-token
  limit and returned empty replies. Every attempt, retry and empty reply is in `analysis/pilot-attempts.md`.
- **Sleep interruptions:** the Mac slept at times during the run. Calls cut by sleep were logged as local outages and
  asked again without counting as a model's tries (Deviations 1 and 2, in `run-records/PILOT-RUN-NOTES.md`).
  Deviation 3 was prepared but never applied.

## The run

- **Questions:** 200 of 200 finished, in the fixed stratified order. The cap was not reached.
- **Integrity:** the final check passed. 3,178 saved answers match 3,178 complete raw responses, with no re-asks and no
  damaged records, and the 200 questions are exactly the first 200 of the order.
- **Backup:** the final backup was verified by hash, 67 files with no mismatches.
- **Spend:** the pilot used $19.81 of key usage. The account total is $23.07 of the $25 cap.
- **Not authorized:** the larger replication.
