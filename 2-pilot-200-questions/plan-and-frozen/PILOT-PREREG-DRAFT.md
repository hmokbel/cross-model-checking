# Pilot: 200 hard questions — pre-registration (DRAFT; frozen into ../replication/PLAN.md before any question
# is generated or any model is asked)

**Approved by the user:**
- "Proceed with the proposed 200-question pilot within the existing budget, but do not authorize the larger
  replication yet. Prioritize actual net accuracy improvement and safe correction over disagreement detection
  alone."
- "Keep both the frozen adaptive engine and disagreement-triggered escalation as separate candidate strategies.
  Compare their net accuracy, correction-induced errors, cost and stability across independent runs. Do not favor
  escalation simply because it performed well in the first exploratory pass. Include a deterministic verification
  baseline where problems can be checked using tools or executable code."

**What it is:** an independent test, on questions no strategy has seen, of candidate correction strategies.
- Round 4's evidence is exploratory: its holdout had already been examined (adaptive/correction.md).
- The pilot also measures what the larger replication's size depends on.
- The pilot is small, and we don't yet know how many paid mistakes it will contain. Every result is reported with
  its 95% interval. A positive result is stated as "supported in the pilot", never "confirmed".

## Questions

**200 hard questions** from two independently rated public sources. The user approved these downloads on
2026-12-14 and declined MathArena (non-commercial licence) and GPQA Diamond (gated):

| Source | File | Size | Licence | Pool used |
|---|---|---|---|---|
| BIG-Bench Extra Hard | huggingface.co/datasets/BBEH/bbeh, `bbeh_data.json` | 18.6 MB | Apache-2.0 (card) / CC-BY 4.0 (README) | the 23 tasks, items whose answers grader v2 can check exactly |
| Omni-MATH | huggingface.co/datasets/KbsdJames/Omni-MATH, `test.jsonl` | 7.5 MB | Apache-2.0 | the source's own difficulty ≥ 6, items whose answers grader v2 can check exactly |

**Selection rule** (fixed before download; it depends on answer format and the sources' own labels, never on any
model's answer):
- **Mix:** 100 from Omni-MATH (difficulty ≥ 6) and 100 from BBEH, spread as evenly as possible across its tasks.
- **Eligible answers:** integer, decimal, simple fraction, letter, single word, or a short exact string without
  LaTeX.
- **Draws:** seeded, with the seed recorded in PLAN.md before the draw.
- **Shortfall:** if a source has fewer than 100 eligible items, the other source fills the gap.
- **Exclusions:** no overlap with rounds 3 and 4.
- **Tagging:** the questions are tagged "pilot" (H001–H200) and are excluded from any later confirmatory analysis.

**Contamination:** both sources were released by February 2025, so every model may have seen them in training.
Results are read with that caveat.

## Sources (exact configurations in ../replication/config/sources.json)

- **Paid:**
  - Claude Haiku 5.5 (anthropic/claude-haiku-5.5-20261007), runs A and B;
  - Claude Sonnet 5.5 (anthropic/claude-sonnet-5.5-20260928), runs A and B;
  - one call per question, each in a fresh context;
  - adaptive thinking, effort "medium", max_tokens 9,000, the model's own temperature;
  - full raw logging.
  - **This differs from round 4's 50-question batches.** It is a deliberate change of conditions, not an identical
    repeat.
- **Open checkers:** round 4's six cloud models, unchanged, with two independent passes each. No laptop arm.
- **Program checker (new; the deterministic baseline's tool).**
  - gpt-oss-120b on Groq, pinned as for the other checkers, is asked for one self-contained Python program that
    prints only the final answer.
  - It sees the question only, never the paid answer, so it stays independent.
  - Two independent passes.
  - The program runs locally in a sandbox:
    - `python3 -I`, standard library only;
    - an empty environment with no API keys;
    - no network;
    - writes only to its own temporary folder;
    - a 20-second CPU limit and a memory limit.
  - Execution is deterministic. The printed output, read by grader v2, is the program checker's answer.
  - If no program is returned, it crashes or times out, or the output is unreadable, the result is "no verdict".
- **Direct execution, where applicable.** An item that contains a program and asks for its output is run directly
  in the same sandbox, with no model involved. Coverage is reported, and may be zero for the chosen hard sources.
- **Grader:** grader v2, frozen and validated (../replication/validation/AUDIT.md), the same for every source and
  strategy.

## Candidate strategies (both fixed now; neither is tuned on pilot results)

**C-E, the frozen adaptive engine.**
- Exactly as frozen in adaptive/FROZEN.md (commit 691f2a6), applied from its exported tables
  (adaptive/engine-frozen.json + adaptive/engine.mjs).
- The export reproduces all 8,000 of study.mjs's round-4 decisions exactly (adaptive/test/engine-export-check.mjs).
- Unseen categories back off to the engine's coarser levels, by its own frozen rule.
- **Primary operating point: β = 0.** This is the point frozen for round 4's claims C1 and C5.
- **Equal-budget point: β = 30.** Chosen by rule: its round-4 development cost ($0.00035 per answer) is the closest
  to C-S's round-4 cost ($0.00034).
- Its own correction rule applies: replace only when two checkers from different families give the same
  alternative.

**C-S, disagreement-triggered escalation (rule A).**
- Ask gemma-4-31b: round 4's cheapest checker, chosen by cost.
- If it disagrees, ask gpt-oss-120b: round 4's most accurate checker of another family, chosen by accuracy.
- Replace only if gpt-oss-120b gives the same alternative as gemma.
- If it sides with the paid answer, keep. If it gives a third answer, keep and send for review.
- The rule was defined by cost and accuracy, not by its rank among strategies.

The two candidates are treated identically in every test below. Neither is the "main" strategy.

**Baselines:**

| # | Baseline | Rule |
|---|---|---|
| B0 | No check | — |
| B1 | **Deterministic verification** | The program checker's executed answer (or direct execution, where it applies). (a) Flag only. (b) Replace when it disagrees. (c) Replace only when the executed answer agrees with a reasoning checker's alternative (gpt-oss-120b, pass 1). Reported on every question, with its coverage. |
| B2 | Full panel, majority | The most common answer among the paid answer and all six checkers replaces the paid answer only with strictly more votes. |
| B3 | Self-check with tie-break | The same paid model's other run. If they differ, gemma decides; if gemma matches neither, keep and send for review. |
| B4 | Fixed single checker | gpt-oss-120b: (a) flag only; (b) replace on disagreement. |
| B5 | Budget-matched versions of B1(b), B2, B3 and B4(b) | Each is cut to a candidate's cost per answer by checking the least-confident paid answers first, once at C-E's budget and once at C-S's budget. |

## Endpoints (correction first)

For every strategy, per 100 paid answers:
- accuracy before and after;
- absolute and relative error reduction;
- fixes;
- **correction-induced errors** (breakages: right answers replaced by wrong ones);
- **net errors prevented**;
- cost per answer, and cost per net error prevented;
- the share left for human review;
- latency.

Detection metrics (recall, false alarms) are reported next to these, as secondary. Intervals are 95%, from a
question bootstrap (2,000 resamples, seed `pilot-correction-boot`), paired across strategies.

**Stability across independent runs.** Each strategy is evaluated:
1. on checker pass 1;
2. on checker pass 2, a fully independent rerun of every checker and of the program checker;
3. on Claude run A answers;
4. on Claude run B answers.

Reported for each:
- net errors prevented, and correction-induced errors, under each run;
- the pass-1 minus pass-2 difference, with a paired interval;
- decision agreement: the share of paid answers where the strategy keeps, replaces or sends for review identically
  on both passes;
- replacement agreement: of the answers replaced on either pass, the share replaced on both.

## Pre-registered pilot tests (the same for C-E and C-S; Holm correction across the six tests T1–T3)

For X in {C-E at β = 0, C-S}:
- **T1(X), benefit:** net errors prevented > 0. The interval's lower end must be above 0.
- **T2(X), safety:** correction-induced errors < 1 per 100 paid answers. The interval's upper end must be below 1.
- **T3(X), budget:** X prevents more net errors than the full panel cut to X's budget (B5). The paired interval must
  be above 0.

Head-to-head and other comparisons:
- **T4, head-to-head at equal budget:** C-S against C-E at β = 30. Two-sided paired interval for the net difference,
  and separately for the difference in correction-induced errors. **No direction is predicted.**
- **T5, stability (descriptive, no threshold):** for each candidate, its T1 and T2 recomputed on checker pass 2, and
  on Claude runs A and B separately. A candidate whose T1 holds on pass 1 but not on pass 2 is reported as
  "unstable".
- **T6, against deterministic verification:** each candidate against B1(b) and B1(c), on all questions and on the
  questions where the program checker returned an answer. Paired intervals.

Exploratory, labelled as such:
- the engine at its other frozen β values;
- other escalation pairs;
- every result split by source and by answer type: numeric, letter (A–J), word.

On tasks with only a few possible answers (yes/no, a small letter set), two wrong checkers agree by chance more
often, so agreement-based correction may break more right answers there. Each answer type's number of possible
answers is reported with its results.

## What the pilot also measures, for the larger replication (not authorized)

These numbers feed the pre-registered sample-size rule in REPLICATION-PROPOSAL.md:
- the paid models' error rate on hard questions;
- each checker's error rate, and how often checkers share wrong answers;
- the program checker's coverage and accuracy;
- the strongest cost-matched baseline's recall and false alarms;
- tokens, cost and latency per call.

## Budget and stopping (the user's choice: fewer questions, every source)

- **The cap:** $25 of total key usage, of which round 4 used $3.26. The runner checks that the key is round 4's, so
  the cap counts round 4's spend.
- **The estimate:** about $19 realistic, more in the worst case, against about $21.7 left. The program checker adds
  about $0.30.
- **Stratified, fixed random order** (the user's instruction), so any prefix the budget allows stays diverse:
  - strata are source × sub-group: BBEH by task, Omni-MATH by its own difficulty level (6, 6.5, 7, …);
  - the order deals questions round-robin across the strata, each stratum shuffled with the seed;
  - the strata themselves are visited in a seeded order, keeping Omni-MATH and BBEH at 1:1 throughout;
  - the order is written to questions/pilot-order.json and hashed in PLAN.md before any call.
- **Question-major:** each question is finished by every source (both Claude runs, both checker passes, the program
  checker) before the next is started. The runner reserves a whole question's worst case across all sources before
  starting it.
- **At the cap:** it stops starting new questions, finishes those in flight, and the pilot is reported on the
  questions every source completed, marked incomplete if under 200.
- **Nothing is cut:** no source, run or setting is dropped or changed to save money. Both independent runs (Claude A and
  B; checker passes 1 and 2) and every comparison strategy are kept for every completed question.
- **No other spending.**
