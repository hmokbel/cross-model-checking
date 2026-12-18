# Pilot: 200 hard questions — pre-registration (EXPLORATORY)

This plan folds in the main session's draft (`reliability-bench/adaptive/PILOT-PREREG-DRAFT.md`, commit `d029e46`).
It adds the harness's exact details: the seed, prompts, sandbox, order and budget mechanics. It is frozen in
FROZEN.md, together with the sha256 of every harness file. Questions are generated only after the seed is fixed
here. Then their hashes are appended (section *Questions as drawn*) and the plan is frozen again, before any model
is asked. Deviations from the draft are listed at the end.

Seed: pilot-hard-20261214

## Approved by the user

- "Proceed with the proposed 200-question pilot within the existing budget, but do not authorize the larger
  replication yet. Prioritize actual net accuracy improvement and safe correction over disagreement detection
  alone."
- "Keep both the frozen adaptive engine and disagreement-triggered escalation as separate candidate strategies.
  Compare their net accuracy, correction-induced errors, cost and stability across independent runs. Do not favor
  escalation simply because it performed well in the first exploratory pass. Include a deterministic verification
  baseline where problems can be checked using tools or executable code."
- "Treat this analysis as exploratory because round 4's holdout has already been examined. Validate any new
  strategy on independent questions."
- "Use a stratified, fixed random question order to maintain diversity if the budget cap is reached. Preserve both
  independent runs and all comparison strategies, and reserve sufficient budget to complete each question before
  starting it."
- Downloads: "Approve, skip MathArena". GPQA: "Skip GPQA". Budget: "Fewer questions, all sources".

**What it is.** An independent test, on questions no strategy has seen, of candidate correction strategies.

- Round 4's evidence is exploratory, because its holdout had already been examined (`adaptive/correction.md`).
- The pilot also measures what the larger replication's size depends on. That replication is not authorized.
- The pilot is small, and how many paid mistakes it will contain isn't known in advance.
- Every result comes with its 95% interval. A positive result is stated as "supported in the pilot", never
  "confirmed".

## Questions

| Source | File (downloaded 2026-12-14, user-approved) | sha256 | Licence |
|---|---|---|---|
| BIG-Bench Extra Hard | huggingface.co/datasets/BBEH/bbeh `bbeh_data.json`, 18,646,183 bytes | `0ba5d1607221fcbd3a5fc2d6de69c21c43e61bc6867b47f2de2022623566d73d` (equals HF's LFS hash) | Apache-2.0 (card) / CC-BY 4.0 (README) |
| Omni-MATH | huggingface.co/datasets/KbsdJames/Omni-MATH `test.jsonl`, 7,504,961 bytes | `7c87be8ee41ac7c7a597ef5a5500e84bd2b639a85a06db3da7f69bf9a32ef168` | Apache-2.0 |

The files sit in `data/hard-raw/<source>/`, git-ignored. `data/hard-raw/MANIFEST.json` records the hashes, and
`prepare.mjs` refuses files that don't match. They are untrusted data: only `gen/hard.mjs` reads them, and nothing
in them is executed.

### Selection rule

`gen/hard.mjs`, sha256 in FROZEN.md. It depends on the answer format and the sources' own labels, never on any
model's answer.

**Pools:**

- **Omni-MATH:** problems the dataset labels difficulty ≥ 6 (1,289 problems).
- **BBEH:** all 4,520 items, 23 tasks.

**Every eligibility decision below was made from the answer format or the answer key alone, never from a model's
answer.** No model has seen any pilot question.

**Eligible answers.** An item is eligible only if grader v2 can check its answer exactly:

- an integer;
- a decimal;
- a simple fraction (`a/b`, or `\frac{a}{b}`);
- an option letter A–J;
- a single word.

**Why free strings are left out.** Grader v2 compares them exactly, case and spacing included, so a right answer
written differently ("1, 1, 0" for "1,1,0") would grade wrong. They aren't exactly checkable. This covers lists
("no, yes, no", "1,1,0"), tuples ("(2, 1), (3, 1)"), phrases and expressions. Decided from the answer format.

**Option letters A–J.** BBEH's keys run to J (G 108, F 131, H 71, I 68, J 79 items), where round 4's grader read
only A–E. So grader v2's letter reading was extended to A–J, decided from the answer keys. It was re-validated before
this plan was frozen (`validation/LETTERS-A-J.md`):

- 1,100 known-answer checks over letters A–J, 0 failures. In 11 reply formats each key grades right, and each of the
  9 other letters grades wrong.
- Round 4 is unchanged: it had no letter questions, and 11,476 readings are identical before and after, with 0
  different.

**Single-answer strata.** A stratum of 5 or more eligible items that all share one key is left out, because it would
test one constant. This removes BBEH *time arithmetic*: its 45 eligible items all share the key "unanswerable".
Decided from the answer key.

**Eligible counts.** Computed on 2026-12-14, before anything was drawn.

- **Omni-MATH:** 262 eligible, by difficulty level:

  | Level | 6 | 6.25 | 6.5 | 7 | 7.5 | 8 | 8.5 | 9 | 9.5 |
  |---|---|---|---|---|---|---|---|---|---|
  | Eligible | 81 | 3 | 14 | 69 | 8 | 54 | 1 | 28 | 4 |

- **BBEH:** 3,204 eligible, over 18 tasks:

  | Task | Eligible | Task | Eligible |
  |---|---|---|---|
  | boardgame qa | 200 | multistep arithmetic | 200 |
  | boolean expressions | 200 | nycc | 200 |
  | buggy tables | 200 | object counting | 200 |
  | causal understanding | 200 | object properties | 200 |
  | disambiguation qa | 120 | shuffled objects | 200 |
  | dyck languages | 200 | spatial reasoning | 134 |
  | geometric shapes | 200 | word sorting | 100 |
  | hyperbaton | 200 | zebra puzzles | 200 |
  | linguini | 50 | movie recommendation | 200 |

  The excluded tasks are sarc triples, sportqa, temporal sequence and web of lies (comma lists only), and time
  arithmetic (a single answer).

**Mix:** 100 Omni-MATH and 100 BBEH. If a source had fewer eligible items, the other would fill.

**Draws, seeded with the seed above:**

- **BBEH:** 5 or 6 per task across its 18 tasks, dealt round-robin in a seeded task order. The first 10 tasks in
  that order get 6.
- **Omni-MATH:** stratified in proportion to its own difficulty levels (largest remainder), each level drawn in a
  seeded order.

**Tagging:** the questions are H001–H200, tagged `pilot: true`. `data/exclude-pilot.json` keeps them out of any later
confirmatory set.

**No overlap:**

- Rounds 3 and 4 used no BBEH or Omni-MATH items.
- `data/exclude-round4.json` is applied anyway.

**Programs in the questions:** none of the 4,520 + 1,289 items contains one, so the direct-execution baseline covers
0 questions. That is reported as zero coverage.

**Contamination:** both sources were public by February 2025, so every model may have seen them.

### Order

The order is stratified, fixed and random, as the user asked.

- **Strata:** source × sub-group, meaning BBEH by task and Omni-MATH by its own difficulty level.
- **Building the order:**
  1. Each stratum's drawn items are shuffled with the seed.
  2. Each source's items are dealt round-robin across its strata, visited in a seeded order.
  3. The two sources are interleaved to keep 1:1 at every point: the source furthest below its share goes next, and
     ties follow a seeded source order.
- **Ids:** H001 is the first question in run order.
- **Prefix check:** the first 50 and the first 100 questions must each be within ±1 of the planned 25/25 and 50/50.
  Otherwise `gen/hard.mjs` refuses to write the set.
- **Record:** the order is written to `questions/pilot-order.json`, and its sha256 is appended below before any call.

## Grader

Grader v2 (`lib/extract2.mjs`, `lib/grade2.mjs`), the same for every source and strategy. It was validated before
any pilot data existed: `validation/AUDIT.md`, `node validation/validate-v2.mjs`.

- **Known answers:** 10,458 checks over 410 questions, 0 failures. They include every option letter A–J in every
  reply format.
- **Round 4's 7,000 answers, read both ways:** 71 read differently. Against the key, 0 changed from right to wrong
  and 67 from wrong to right. All 71 were audited by hand.
- **Change since the round-4 validation:** option letters now run A–J, where round 4 read only A–E. BBEH's keys go
  up to J. An answer containing exactly one bracketed "(X)" reads as X. The round-4 comparison is unchanged.
- **Paid answers:** their stated confidence is read from the full reply (`lib/confidence.mjs`).

## Sources

Exact configurations are in `config/sources.json` (sha256 in FROZEN.md). All are called through OpenRouter in
strict mode: the pinned endpoint only, no fallback, and the served model and host must match. Every attempt is
logged raw and in full.

**The paid arms:** one call per question, each in a fresh context, runs A and B (passes 1 and 2).

| Arm | Model and version | Endpoint |
|---|---|---|
| Claude Haiku 5.5 | `anthropic/claude-haiku-5.5`, version `anthropic/claude-haiku-5.5-20261007` | `anthropic` |
| Claude Sonnet 5.5 | `anthropic/claude-sonnet-5.5`, version `anthropic/claude-sonnet-5.5-20260928` | `anthropic` |

- **Settings sent:** `reasoning: {"enabled": true}` (adaptive thinking), `verbosity: "medium"` (Anthropic
  `output_config.effort` medium), `max_tokens: 9000`, streaming.
- **Not sent:**
  - temperature: Claude 5.5 accepts only its default of 1.0;
  - seed;
  - `reasoning.effort` / `reasoning.max_tokens`, which OpenRouter turns into a manual budget that these models
    reject.
- **System prompt:** "Solve the question carefully. You have no tools: work it out yourself. End your reply with two
  lines: ANSWER: <just the answer>, then CONFIDENCE: <your confidence (0 to 100) that it is exactly right>"
- **A change of conditions from round 4's 50-question batches:** deliberate, a methodological improvement, and not
  an identical repeat.

**The open checkers:** round 4's six cloud models, unchanged, with two independent passes each. They are pinned
with their dated versions, checked against OpenRouter's generation record on the first answer of each pass.

| Source | Endpoint |
|---|---|
| gpt-oss-20b | groq |
| gpt-oss-120b | groq |
| Qwen3-32B | deepinfra/fp8 (`qwen/qwen3-32b-04-28`) |
| Gemma 4 31B | deepinfra/fp8 (`google/gemma-4-31b-it-20260402`) |
| Mistral Small 2603 | mistral/zdr |
| DeepSeek V4 Pro | deepinfra/fp8 (`deepseek/deepseek-v4-pro-20260423`) |

- **Settings:** max_tokens 9,000, temperature 0.7, provider defaults otherwise.
- **System prompt:** "Solve the question carefully. You have no tools: work it out yourself. End your reply with one
  line: ANSWER: <just the answer>"
- **No laptop arm.**

### The program checker

The deterministic baseline's tool: `gpt-oss-120b-program@groq`. Its model, version, endpoint and settings are
gpt-oss-120b@groq's, with two independent passes. It sees the question only, never any paid answer.

**Prompt (system), exactly:** "Write one self-contained Python 3 program that computes the answer to the question.
Use only the Python standard library. The program must print only the final answer, on a single line, in the form
the question asks for, and nothing else. It gets no input, no network and no files, and must finish within 20
seconds. Reply with the program in one ```python code block." The user message is the question, as for every
source.

**Program and answer:**

- **Program:** the reply's last ```python block (`programFrom`).
- **Answer:** the last non-empty line of the program's output, read by grader v2.
- **No verdict:** no program, a crash, a timeout, the memory or output limit, no output, or output grader v2 can't
  read.

**Sandbox** (`lib/sandbox.mjs`, `lib/sandbox_run.py`, `lib/sandbox.sb`; sha256 in FROZEN.md):

- **Command:** `/usr/bin/time -l /usr/bin/sandbox-exec -f <profile> <python> -I -B lib/sandbox_run.py <tmp>/prog.py 20`.
  The three run in their own process group, which any kill takes down whole. `time` runs outside the sandbox and
  reports the program's peak memory.
  - The working folder is a fresh temp folder, outside the home folder and outside every data folder. It is deleted
    afterwards.
  - Python is Homebrew's 3.15.3, run directly from its `Python.app` binary.
- **Environment:** empty apart from `PATH=/usr/bin:/bin`. macOS adds `LC_CTYPE` and `__CF_USER_TEXT_ENCODING` to
  every process; the second holds a text encoding and the numeric user id, not a secret.
- **Profile, exactly** (`@TMP@`, `@HOME@`, `@PY@`, `@LAUNCHER@` are filled in per run):

```
(version 1)
(allow default)
(deny network*)
(deny mach-lookup (global-name "com.apple.mDNSResponder") (global-name "com.apple.dnssd.service") (global-name "com.apple.mDNSResponderHelper"))
(deny file-write*)
(allow file-write* (subpath "@TMP@") (literal "/dev/null") (literal "/dev/zero") (literal "/dev/dtracehelper"))
(deny file-read* (subpath "@HOME@"))
(allow file-read* (literal "@LAUNCHER@"))
(deny process-fork)
(deny process-exec)
(allow process-exec (literal "@PY@"))
```

- **Limits:**

  | Limit | How |
  |---|---|
  | CPU, 20 s | `RLIMIT_CPU`, then SIGXCPU |
  | File size, 10 MB | `RLIMIT_FSIZE` |
  | Memory, 1,024 MB | macOS refuses `RLIMIT_AS`/`RLIMIT_DATA`, so the peak resident size reported by `/usr/bin/time -l` decides it: a run past the limit is "no verdict: memory", however fast. A poll of the process group every 100 ms also kills runaway growth early |
  | Output, 64 KB | Of stdout |
  | Wall clock, 30 s | Kill |

- **Logged raw:** the program, its stdout, its stderr (first 4 KB), the exit code, the signal and the duration.
- **Tested** by the zero-cost dry run (`test/dry-run.mjs`). These all fail: a socket (even to this machine), a DNS
  lookup (the kernel log shows the resolver socket denied), reads of `~/.ssh` and this project, writes outside the
  temp folder, fork and exec. The environment has no keys, tokens, HOME or USER. An infinite loop stops at the CPU
  limit, a sleeper at the wall clock, a 600 MB allocation at the memory limit, and a flood at the output cap.

## Candidate strategies, baselines, endpoints and tests

These are as in the draft (`reliability-bench/adaptive/PILOT-PREREG-DRAFT.md`, commit `d029e46`), reproduced here.
Neither candidate is tuned on pilot results.

**C-E, the frozen adaptive engine.**

- Exactly as frozen in `adaptive/FROZEN.md` (commit 691f2a6), applied from `adaptive/engine-frozen.json` +
  `adaptive/engine.mjs`.
- Verified against all 8,000 round-4 decisions.
- Unseen categories back off by its own frozen rule.
- **Primary operating point: β = 0.** **Equal-budget point: β = 30**, the closest round-4 development cost to
  C-S's.
- Its own correction rule applies: replace only when two checkers from different families give the same
  alternative.
- **Transfer caveat** (descriptive, no test). The frozen engine's p_err tables were fitted on round 4's
  batch-subagent answers and their stated confidence. In the pilot, Claude answers each question alone, so its
  stated confidence may be calibrated differently. The calibration of stated confidence against accuracy is reported
  per arm, so a C-E result can be read with this in mind. The engine is not refitted.

**C-S, disagreement-triggered escalation (rule A).**

1. Ask gemma-4-31b (pass 1).
2. If it disagrees, ask gpt-oss-120b (pass 1).
3. Replace only if gpt-oss-120b gives the same alternative as gemma.
4. If it sides with the paid answer, keep. If it gives a third answer, keep and send for review.

The two candidates are treated identically in every test.

**Baselines.**

| # | Baseline | Rule |
|---|---|---|
| B0 | No check | — |
| B1 | Deterministic verification | The program checker's executed answer, or direct execution where it applies (0 items here). (a) Flag only. (b) Replace when it disagrees. (c) Replace only when the executed answer agrees with gpt-oss-120b pass 1's alternative. Reported with its coverage. |
| B2 | Full panel, majority | The most common answer among the paid answer and all six checkers replaces the paid answer only with strictly more votes. |
| B3 | Self-check with tie-break | The same paid model's other run. If they differ, gemma decides; if gemma matches neither, keep and send for review. |
| B4 | Fixed single checker | gpt-oss-120b: (a) flag only; (b) replace on disagreement. |
| B5 | Budget-matched versions of B1(b), B2, B3 and B4(b) | Each is cut to a candidate's cost per answer, checking the least-confident paid answers first, at C-E's budget and at C-S's. |

**Endpoints**, per 100 paid answers:

- accuracy before and after;
- absolute and relative error reduction;
- fixes;
- **correction-induced errors**;
- **net errors prevented**;
- cost per answer and per net error prevented;
- the share sent for human review;
- latency.

Detection metrics (recall, false alarms) are secondary. Intervals are 95%, from a question bootstrap paired across
strategies (2,000 resamples, seed `pilot-correction-boot`).

**Paid answers grader v2 cannot read** (for example, a Claude reply cut off at 9,000 tokens, or one with no ANSWER
line):

- They are counted per arm and reported.
- Accuracy before any check is reported two ways: on readable paid answers only, and with unreadable ones counted as
  wrong.
- Correction strategies are evaluated on readable paid answers only, as in round 4.
- No strategy may replace a missing paid answer.

**Stability.** Each strategy is evaluated four ways:

1. on checker pass 1;
2. on checker pass 2, a fully independent rerun of every checker and of the program checker;
3. on Claude run A;
4. on Claude run B.

Reported for each:

- net errors prevented and correction-induced errors under each;
- the difference between pass 1 and pass 2, with a paired interval;
- decision agreement, and replacement agreement.

**Pre-registered tests.** Holm correction is applied across the six tests T1–T3 (two candidates × three tests). For
X in {C-E at β = 0, C-S}:

| Test | Claim | Passes if |
|---|---|---|
| T1(X) | Net errors prevented > 0 | The interval's lower end is above 0 |
| T2(X) | Correction-induced errors < 1 per 100 paid answers | The interval's upper end is below 1 |
| T3(X) | X prevents more net errors than the full panel cut to X's budget (B5) | The paired interval is above 0 |

**How Holm is applied.**

1. Each of T1–T3 gets a one-sided bootstrap p-value: the share of the 2,000 paired resamples at or beyond the test's
   threshold. That means ≤ 0 net for T1, ≥ 1 per 100 for T2, and a difference ≤ 0 for T3.
2. Holm's step-down is applied to the six p-values at a family-wise 0.025, one-sided, which matches the 95%
   intervals reported.
3. Each test is reported with its unadjusted interval, its p-value and its Holm verdict.

Head-to-head and other comparisons:

- **T4:** C-S against C-E at β = 30, at equal budget. Two-sided paired intervals for the net difference and for the
  difference in correction-induced errors. No direction is predicted.
- **T5, stability, descriptive:** T1 and T2 recomputed on pass 2 and on Claude runs A and B. A candidate whose T1
  holds on pass 1 but not on pass 2 is reported "unstable".
- **T6:** each candidate against B1(b) and B1(c), on all questions and on those where the program checker returned
  an answer. Paired intervals.

**Reported by answer type and by source** (descriptive, pre-registered, no threshold). Every strategy, baseline and
endpoint is reported by source (BBEH, Omni-MATH), and by answer type: numeric (integer, decimal, fraction), letter
(A–J) and word.

*Why:* many eligible BBEH tasks allow only 2–10 answers. There, two wrong checkers agree on the same wrong
alternative by chance far more often than on numeric questions, so agreement-based correction (both candidates) may
break more right answers. Each answer type's results come with how many distinct answers its key allows: "open" for
numeric questions, and for BBEH, the count from the task's keys. The counts below come from the keys alone.

| BBEH task | Answer type | Distinct answers in the task's keys |
|---|---|---|
| boardgame qa | word | 3 (proved, disproved, unknown) |
| causal understanding | word | 3 (yes, no, ambiguous) |
| boolean expressions | letter | 5 (A–E) |
| shuffled objects | letter | 7 (A–G) |
| disambiguation qa | letter | 8 (A–H) |
| geometric shapes, hyperbaton, movie recommendation, nycc | letter | 10 (A–J) |
| zebra puzzles | integer | 8 (1–8) |
| word sorting | integer / word | 11 (2–15, "no") |
| dyck languages | integer / word | 29 |
| object properties | integer | 46 |
| linguini | word / integer | 48 |
| spatial reasoning | word | 87 |
| buggy tables, multistep arithmetic, object counting | numeric | open (185–186 distinct) |

Omni-MATH's answers are numeric (open), apart from a few words (yes/no, a name) and letters, reported apart.

Exploratory, labelled so:

- other β values and other escalation pairs.

## Running

`run.mjs --profile pilot`, sha256 in FROZEN.md.

**Sources and passes:** 9 sources × passes 1 and 2:

- Claude Haiku and Sonnet, runs A and B;
- the six checkers, passes 1 and 2;
- the program checker, passes 1 and 2.

**Question-major order:**

- Questions run in the order of `questions/pilot-order.json`.
- Before a question starts, its **whole worst case is reserved**. That covers every source and pass it needs, each
  call at the input estimate (characters ÷ 3, plus 50 tokens) at the listed input price, plus 9,000 output tokens at
  the listed output price, times **3 billed tries** per call. An empty reply is retried up to 3 times; 429s and
  outages aren't billed.
- Up to **6 questions** run at once, and only while each one's reservation fits under the cap.
- Each attempt draws on its own question's reservation.
- Concurrency is **4 per model and endpoint**, as in round 4. The program checker shares gpt-oss-120b@groq's 4.

**At the cap:**

- No new question starts. Those in flight finish, so every started question is complete for every source and pass.
- `questions-complete.json` lists the completed questions, which are a prefix of the order.
- The analysis uses only those questions. The pilot is marked incomplete if there are fewer than 200.
- **Nothing is cut:** no source, run or setting.

**The cap itself:** $25 of the key's TOTAL usage at OpenRouter. Round 4 used $3.26, so about $21.7 remains.

- Spend is the larger of every billed attempt and the key's usage. That usage is re-read every minute.
- `min_prior_key_usage_usd` 3.25 proves the key is round 4's.

**Estimate:**

- **Realistic, about $19–21:** Sonnet about $14 at about 3,300 output tokens per call, Haiku about $1, the six
  checkers about $5, the program checker about $0.30.
- The cap may end the pilot a little before 200 questions. That is the "fewer questions, all sources" outcome the
  user chose.
- Each question reserves about $0.9 in the worst case, so the last such amount of budget can't start a question.

**Safety:**

- **Raw log:** every attempt in full, append-only, fsynced (`raw/<source>/pilot-pass<k>.jsonl.gz`).
- **Answers:** saved atomically, with round 4's field names next to v2's and the pinned extraction's.
- **Crashes:** a resume recovers any answer that reached the raw log but not the answers file, so it is never asked
  or paid for twice.
- **Detached:** `start.sh` runs the runner under caffeinate.

**Before any call, the runner refuses unless:**

- `APPROVED.json` quotes the user's words;
- its scope is `pilot`;
- its `cap_usd` is 25;
- its `plan_sha256` equals this file's;
- the key shows round 4's earlier spend;
- the sha256 of `questions/pilot.json` and `questions/pilot-order.json` are recorded in FROZEN.md.

**Zero-cost dry run** (`node test/dry-run.mjs`): 46 of 46 checks pass (`validation/DRY-RUN-REPORT.json`, sha256 in FROZEN.md).

## Deviations from the draft, for review

1. **Short exact strings are not eligible.** Grader v2 compares free strings case- and spacing-sensitively, so BBEH's
   comma lists and Omni-MATH's tuples and expressions aren't exactly checkable.
2. **Option letters run A–J in grader v2.** BBEH's keys go up to J. This was validated as above.
3. **Strata of 5 or more eligible items that all share one answer are left out.** That is BBEH time arithmetic.
4. **The question hashes are appended after the draw.** The seed is fixed in this plan's first frozen version, before
   the draw. The draw is then made, and the hashes are added in a second frozen version, before any call.

## Questions as drawn (appended 2026-12-14T06:33:29.534Z, after the draw, before any call)

Drawn by `prepare.mjs --profile pilot` with the seed above, from the files in `data/hard-raw/MANIFEST.json`, with
`gen/hard.mjs` as frozen in FROZEN.md version 1. No model has seen any of them.

| File | sha256 |
|---|---|
| `questions/pilot.json` | `8bf80da7a9ad362f624b1711153abb9674a6828f9d853a3758b34acbf41c5c9a` |
| `questions/pilot-order.json` | `d7a45a0b2d067d35b93b4889cff1176d2790c2a867cc9d6f37c4245f3457257a` |
| `questions/used-in-pilot.json` | `ec1822931225262c6d36d9b61bfee4f59fc084b6ba27aa9226b0df2db5bbe427` |
| `questions/MANIFEST.json` | `64675e6d1859a5a0ef9c47ce88981834fbc566063d8815af7103614d7c65e3d5` |
| `data/exclude-pilot.json` | `ec1822931225262c6d36d9b61bfee4f59fc084b6ba27aa9226b0df2db5bbe427` |

- **Questions:** 200 (H001–H200). By source: {"bbeh":100,"omni":100}.
- **By answer type:** {"word":35,"int":106,"frac":13,"letter":40,"dec":6}.
- **By stratum:** bbeh / task boardgame qa 6; bbeh / task boolean expressions 6; bbeh / task buggy tables 5; bbeh / task causal understanding 6; bbeh / task disambiguation qa 5; bbeh / task dyck languages 5; bbeh / task geometric shapes 5; bbeh / task hyperbaton 6; bbeh / task linguini 6; bbeh / task movie recommendation 5; bbeh / task multistep arithmetic 6; bbeh / task nycc 6; bbeh / task object counting 6; bbeh / task object properties 5; bbeh / task shuffled objects 6; bbeh / task spatial reasoning 6; bbeh / task word sorting 5; bbeh / task zebra puzzles 5; omni / difficulty 6 31; omni / difficulty 6.25 1; omni / difficulty 6.5 5; omni / difficulty 7 26; omni / difficulty 7.5 3; omni / difficulty 8 21; omni / difficulty 9 11; omni / difficulty 9.5 2.
- **Prefix check:** first 50: {"omni":25,"bbeh":25}; first 100: {"omni":50,"bbeh":50}. Both are within ±1 of 1:1.
- **Excluded strata:** bbeh task time arithmetic (all eligible items have the same answer ("unanswerable")).
- **Items containing a program:** 0.
