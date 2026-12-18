# Pilot run notes (append-only record of the order of events)

All times are UTC, 2026-12-14.

| Time | Event |
|---|---|
| 06:30 | Plan frozen, version 1: PLAN.md `356da8ae…9a17`, seed `pilot-hard-20261214` (commit 7f804bf). |
| 06:33 | The 200 questions drawn. Plan frozen, version 2: PLAN.md `34d4a7aefe0107108210f39bf56ac2e57a9b993aaa0a732ae33da5f3f845b160`, `pilot.json` `8bf80da7…c5c9a`, `pilot-order.json` `d7a45a0b…257a` (commit d514b36). |
| 06:34 | The main session checked the hashes and gave the go-ahead, on the user's pilot approval quoted in PLAN.md. The key was copied (mode 600, git-ignored) and APPROVED.json written (scope pilot, cap $25 on total key usage, plan `34d4a7ae…b160`, min prior key usage $3.25). The key showed $3.2599 used. |
| 06:34:42 | Run started: `./start.sh runs/pilot --profile pilot`, pid 70084, under caffeinate. |
| 06:35 | All 9 sources answered, and every source-pass passed its version check: each of the 18 is served the pinned dated version. Claude's settings (`reasoning.enabled`, `verbosity` medium, no temperature) were accepted with no 400. |
| 06:39:24 | **Pilot analysis code written and hashed before any pilot result was read** (the main session): `reliability-bench/adaptive/pilot-analysis.mjs`, sha256 `309c69e298b011a0248bc7a3472a2e923e31926acd5017b1fe2e5da4a512fc31`, commit 3f939ce at 2026-12-14T06:39:24Z. It implements PLAN.md `34d4a7ae…b160`. It was tested only on the dry run's mock data and a copy with planted disagreements, and it refuses `.partial` results. Verified here at 06:39:36Z, when 2 of 200 questions were complete. |

**What this session has looked at during the run:** only the logs and saved files needed to report progress. That means version checks, call outcomes (retries, empty replies), token usage, reasoning-token counts, and spend. No answer has been compared with any key, and no correctness has been computed.

## Deviation 1: the Mac slept, 07:34–14:07 (repair at 14:13)

**What happened.** The Mac was on battery, and the lid was closed. caffeinate can't prevent that sleep. The power log
(`pmset -g log`, saved as `runs/pilot/sleep-periods-2026-12-14.json`) shows 28 sleep periods between 07:34:16 and
14:07:31, 386 minutes in all, broken only by dark wakes of 2–45 seconds. Questions completed: 17 by 07:34, then only 5
between 07:34 and 14:07.

**Outages.** All 128 outage failures in the run overlap a sleep period. None happened while the Mac was awake. They
are infrastructure failures of this machine, not model outcomes.

**Effect on the frozen retry rule.** The runner counts every failure as a try, so the sleep outages used up items' tries.
- 20 items were given up: 3 on outages alone, and 17 whose empty-reply count had been inflated by outages.
- One item still in progress (Qwen pass 2, H023) had 4 of its tries used.

**Repair** (`tools/repair-local-outages.mjs`, report `runs/pilot/local-outage-repair-2026-12-14T14-13-47-043Z.json`).
The runner was stopped (planned, pid 70084, 14:13). No frozen file was changed: not PLAN.md, FROZEN.md, run.mjs or the
config. Then, in each source-pass:
- The 128 sleep-timed outages were moved from `failures` to `failures_local_outage`. They no longer count as tries, and
  nothing was deleted.
- An unavailable answer was re-opened only if fewer than 3 model failures remained without the sleep outages. The old
  record is kept in `reopened_after_local_outage`.

**16 re-opened, and re-asked on resume with the same request and settings:**

| Source | Pass 1 | Pass 2 |
|---|---|---|
| gpt-oss-20b@groq | H025 | H025 |
| gpt-oss-120b@groq | H025, H026 | H025, H026 |
| qwen3-32b@deepinfra | H020, H021, H022 | H018, H019, H020, H021 |
| claude-haiku-5.5@anthropic | — | H023, H024 |
| gpt-oss-120b-program@groq | — | H025 |

**4 stay unavailable under the frozen rule** (3 model failures each): gpt-oss-20b@groq pass 1 H026 and H027; pass 2
H026 and H027.

**The cost of the sleeps.**
- At 14:12, key usage for the pilot was $3.0792, against $2.5147 of billed attempts in calls.jsonl. That is a gap of
  $0.5645.
- OpenRouter's generation records for the 126 attempts cut off after their stream began (121 found, 30 marked
  cancelled) show **$0.5983 billed**. Sonnet accounts for $0.31 of it. The providers finished, and billed, generations
  the client had dropped.
- The cap counts key usage, so this spend is inside it.
- The planned stop also abandoned the calls in flight at 14:13. They are billed, and their questions are re-asked.

**Prevention.** The Mac stays awake only on AC power, or with its lid open. The watcher now alerts on any
wall-clock gap of more than 2 minutes, which means a sleep.

## Deviation 2: sleep handled by the runner itself (deployed after a 50/50 dry run, about 16:45)

**Why.** The user: "keep going do not worry abour plugged in, ensure answerd are properly and fully be saved". And:
"Ensure completed API responses are saved immediately to avoid paying for duplicate requests. Preserve Qwen's timeouts
and retries in the research data. Keep the $25 spending cap unchanged. … I wouldn't sacrifice experimental consistency
to accelerate the benchmark." The Mac stays on battery, so it will sleep on and off until the end.

**run.mjs** was frozen in FROZEN.md version 1. It changes from
`9396ad75903ff6fcf1753de5ba1d2326263aae592ec792c37cbfa0fb7f9fdacb` to
`aa597ab8a13597cfb991719e964fdd2b52589f512faceafa67ac897e0caaa235`.
Infrastructure only:
- **Unchanged:** every request body (model, messages, settings, the provider pin), the prompts, the question order,
  and the frozen retry rule for model failures. Empty replies, 429s, provider outages and timeouts while the Mac is
  awake count as tries exactly as before, for Qwen and every other source. The only new thing in the request path is
  an abort signal chained to the router's own.
- **Gap detection.** A 1 s heartbeat records a local gap when the process has had no tick for more than 60 s, which
  means this machine was asleep or suspended. Gaps go to `runs/pilot/local-gaps.jsonl` and the run log. Every request
  checks for a gap too, just before it goes out. Calls in flight across a gap are cut, because their connections are
  dead.
- **Local outages.** An attempt of kind outage that overlaps a gap, or fails on a local network error (ENOTFOUND,
  EAI_AGAIN, ENETUNREACH, ENETDOWN, EHOSTUNREACH, EADDRNOTAVAIL, ENONET), is a local outage. It is logged under
  `failures_local_outage`, as an end record with outcome "local outage", and in calls.jsonl. It does not count as a try
  and is retried with backoff. This is an extra label, not a removal: every attempt's raw record is kept.
- **Awake gate.** After any gap, no request is sent until the machine has been awake for 60 s without a break. The gate
  sits just before each request goes out and before its start record. It keeps a dark wake of 2–45 s from starting
  calls that would be cut and billed.
- **Program checker, saved immediately.** Its reply is now appended to the raw log (a "reply" record, fsynced) before
  its program runs. If the process dies while the program runs, the resume re-runs the program locally from the logged
  reply, with no API call.

**Checked** (the main session's questions):
- (a) The end record is written as soon as the stream finishes, before the ledger, the answers file and the
  generation-id lookup. The only wait before it is for the copied stream to finish parsing (`settle`), which ends with
  the stream. Extraction and grading are synchronous. For the program checker, the reply record now comes before the
  program runs.
- (b) Recovery covers an end record whose ledger line is missing: the line is added and counted in spend.
- (c) No path re-sends a request whose end record says ok, no answer or no verdict. The resume takes such a record
  into the answers file. The question-major scheduler asks only source-passes without an answer. The repair tool
  re-opened only "unavailable" answers.
- **The one duplicate this can't avoid** is a generation the provider finished while the Mac slept, which this
  machine never received. Those are billed and then asked again. The awake gate reduces them; they are counted and
  billed from the generation records, as in Deviation 1.

**Dry run, 50 of 50** (`validation/DRY-RUN-REPORT-deviation2.json`), including four new checks:
- a simulated sleep (the event loop frozen 2.5 s, test thresholds 1.5 s and 3 s) cut 7 calls; all 7 were logged as
  local outages, 0 counted as tries, and every question was answered;
- the awake gate sent 0 requests inside the gate;
- a program-checker reply without its end record was recovered by re-running the program locally, with no new request;
- the integrity check passes on the finished mock pilot.

**Before deploying:** no outage of any kind since the 14:14 restart, and no sleep, so the repair tool had nothing to do.

**Also running:**
- Backups every 10 minutes: `tools/backup-pilot.mjs`, detached, rsync `--link-dest`. JSON caught mid-write keeps its
  last good copy. The last 12 snapshots and every hourly one are kept, and the final copy is verified by hash.
- `tools/integrity-check.mjs`, at each milestone and at the end.

## Milestones

| Time (UTC) | Event |
|---|---|
| 16:41:59 | Deviation 2 deployed: the planned stop of pid 73464, restart as pid 81059 under caffeinate, `run.mjs` sha256 `aa597ab8a13597cfb991719e964fdd2b52589f512faceafa67ac897e0caaa235`. Integrity check right after: OK (878 saved answers = 878 complete raw responses; the first 49 of the order complete; 0 damaged records). |
| 16:48:49 | **50 of 200 complete (25%)** (H050). Integrity check at 16:49:04: OK: 885 saved answers = 885 complete raw responses, 0 re-asks, 0 damaged raw records, the 50 complete questions are exactly the order's first 50. Key usage $8.9901 (pilot start $3.2599, so the pilot has used $5.7302 of key usage). Call log, every billed attempt: $5.1530; answers ledger: $3.5624. The $0.58 between the call log and the key is the generations cut off by Deviation 1's sleeps ($0.5983, billed but never received). No local outage and no sleep since the restart. Backups: 12 snapshots kept, the last at 16:45:30, 0 mid-write JSON. |
| 20:14:21 | **100 of 200 complete (50%)** (H097). |
| 20:14:44 | The integrity check reported a mismatch: 1,670 saved answers against 1,425 complete raw responses, and 4 "damaged" logs. **No data was lost.** All 18 raw logs decompress completely, member by member. The four flagged logs (gpt-oss-20b and qwen3-32b, both passes) had grown past V8's largest string: 624–771 MB decompressed against 536,870,888 characters. `lib/logio.mjs` `readGz` turns the whole file into one string, so for those files it returned no records. About 765 MB of the 771 MB is the end records' `requests`, the streamed HTTP exchange kept as the complete raw response. The live runner doesn't read raw logs: `readGz` runs only at startup, for crash recovery. |
| 20:17:39 | `tools/integrity-check.mjs` now reads raw logs as a stream, line by line (commit 3c537ab). On three logs under the limit, including the 443 MB gpt-oss-120b one, it gives the same records as `readGz`. Re-run: **OK**: 1,687 saved answers = 1,687 complete raw responses, 0 re-asks, 0 damaged records, and the 101 complete questions are exactly the order's first 101. Key usage $14.4276, so the pilot has used $11.1677. Call log, every billed attempt: $10.5652. Answers ledger: $6.7168. The gap to the key is still the $0.60 of sleep cut-offs from Deviation 1. No local outage, sleep, stop or alert since the 16:41:59 restart. Backups: 17 snapshots, the last at 20:15:38, 0 mid-write JSON. |
| 20:20 | **Open, nothing changed:** a restart of the runner would run crash recovery with `readGz`, which reads the four large logs as empty. The gpt-oss-120b and program-checker logs will pass the limit before the end. An answer whose end record was written but not yet saved when a crash hit would then be asked again, a duplicate paid request. `lib/logio.mjs` is frozen (sha256 `cfd400ec…a818`), so the fix is proposed to the main session as Deviation 3. No restart is planned. |
| 23:17:28 | **150 of 200 complete (75%)** (H148). |
| 23:18:46 | Integrity check: **OK**. 2,473 saved answers = 2,473 complete raw responses, 0 re-asks, 0 damaged records. The 150 complete questions are the order's first 149 plus one in the in-flight window. A run at 23:18:17 read one answer file a moment before that answer was saved: the check passed, with the count one apart. Key usage $18.5505, so the pilot has used $15.2906. Call log $14.6865, answers ledger $9.5486; the gap to the key is still Deviation 1's $0.60. No local outage, sleep, stop or alert. Backups: 20 snapshots, 2.4 GB, 33 GiB free. Deviation 3 (the raw-log reader for crash recovery) is still proposed, not made; no restart has happened. |
| 01:31 (15 Dec) | **Deviation 3 prepared and tested, on standby, NOT applied** (the user: "Keep Deviation 3 unapplied unless the runner requires a restart"). `run.mjs` (`aa597ab8…a235`) and `lib/logio.mjs` (`cfd400ec…a818`) are unchanged; the patched versions are `13b24600…221a` and `4226676e…bbee`. Dry run with the patch: 49/50 (the one failure is the sandbox home-folder check, only because the test copy sat outside the home folder). Crash recovery with logs past the limit: the patched runner restores 6 of 6 lost answers from the first logged response, with 0 new requests and $0 new charges, each cost once; the frozen runner re-asks all 6. Applied only if the runner needs a restart; if the pilot ends normally there is no Deviation 3. Details, hashes and how to apply: `deviations/dev3-standby/README.md`. |
| 02:49–03:29 | The Mac slept again, on and off (lid closed, on battery; the main session's pmset reading puts it at 02:45–03:31). The runner found 8 gaps of more than 60 s, 1,622 s in all: 02:49:16–02:54:16, 02:55:02–02:57:36, 02:58:23–03:07:02, 03:07:48–03:09:20, 03:10:06–03:11:54, 03:17:04–03:19:40, 03:22:08–03:23:56 and 03:26:04–03:29:09 (`runs/pilot/local-gaps.jsonl`). 8 calls were cut, all qwen3-32b. Each was logged as a local outage, not counted as a try, and asked again after the 60 s awake gate, as Deviation 2 intends. Qwen's last questions ended on empty replies after 3 tries while awake, which counted as tries. |
| 03:44:31 | **The run ended normally, 200 of 200 complete** (H200 last): "run ends after 662.5 min; spent $23.0668 of $25 (local total $19.2671, key usage $23.0668)". The cap was not reached. There was no budget stop and no stopped source, `questions-complete.json` lists the order's 200, and all 18 final answer files exist. |
| 03:46:32 | **Final integrity check (`node tools/integrity-check.mjs runs/pilot`): OK.** "3178 saved answers, 3178 complete raw responses, 0 extra complete responses (re-asks), 0 damaged raw records, 0 final member(s) mid-write, 0 response(s) from the last 2 min still being saved; 200 questions complete for every source (the first 200 of the order, plus 0 in the in-flight window); run ended". |
| 03:45 | **Final spend.** Key usage $23.0668; the key showed $3.2599 at the pilot's start, so the pilot used $19.8069 of key usage. Call log, every billed attempt: $19.1795. Answers ledger: $12.5895 over 3,178 answers. The $0.627 between the call log and the key is Deviation 1's $0.598 of sleep cut-offs, plus $0.03 not itemised (generations cut by the late sleeps, and attempts whose bill was not returned). Per source-pass, the "unavailable" counts (3 tries without an answer) and the billing are in `run.log`'s "finished" lines. |
| 03:45 | **Deviation 3 not applied; frozen hashes unchanged.** `run.mjs` is still `aa597ab8a13597cfb991719e964fdd2b52589f512faceafa67ac897e0caaa235` and `lib/logio.mjs` is still `cfd400ec863845e7b5334fc10fbded868277a7bddd20f698d9f852d76f33a818`. The runner was never restarted after 16:41:59, so the standby copies in `deviations/dev3-standby/` were not used, as the user asked ("If the pilot finishes normally, leave the frozen code untouched"). |
| 03:54:47 | **Final backup verified:** `runs/pilot-backups/2026-12-15T03-54-46Z/FINAL-VERIFIED.json` reports 67 files and 0 mismatches. An independent sha256 comparison of every file in `runs/pilot` against that snapshot also matches all 67; the snapshot's only extra file is its own `SNAPSHOT.txt`. The 10-minute backup loop then ended by itself. 24 snapshots are kept (3.3 GB). The complete raw logs are preserved, and nothing under `runs/pilot` was changed. |
