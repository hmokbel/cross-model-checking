# Deviation 3: on standby, NOT applied

**Status (2026-12-15 01:31 UTC):** prepared and tested. Not applied: `run.mjs` and `lib/logio.mjs` are unchanged and
still match their frozen hashes, and the live pilot (pid 81059) runs the frozen code.

**The user's decision, in their words:** "Approved. Keep Deviation 3 unapplied unless the runner requires a restart.
Complete the crash-recovery dry run and record both file hashes beforehand. Verify that recovery preserves the first
completed response without duplicate requests or charges. If the pilot finishes normally, leave the frozen code
untouched."

## When it applies

**Only if the pilot runner stops before the pilot ends and has to be restarted.** If the pilot finishes normally, this
folder is never used and there is no Deviation 3.

## The problem it fixes

At startup, the runner reads every raw log to recover answers a crash cut off: an end record (or, for the program
checker, a reply) that reached the raw log before the answer was saved. Live answers never go through this path.

The frozen `readGz` decompresses each whole log into one string. A log past V8's largest string (536,870,888
characters) then reads as **empty**, and the runner doesn't notice.

At 00:40 UTC on 15 Dec, **8 of the 18 pilot logs** were past that size, at 580–1,230 MB decompressed:
- gpt-oss-120b, both passes;
- the program checker, both passes;
- gpt-oss-20b, both passes;
- qwen3-32b, both passes.

After a crash and restart, the frozen runner would **ask again, and pay again,** for any answer from those logs that
was logged but not yet saved. The second reply would replace the first in the results, and when the crash had also cut
the ledger line, the first reply's cost would be missing from the ledger.

## The change (2 files; diffs in `logio.diff` and `run.diff`)

**`lib/logio.mjs`, `readGz`:**
- decompresses to a Buffer and parses it line by line, never as one string;
- gains an optional `{ omit }` that drops named top-level fields from each record as it is read;
- with no `omit`, it returns exactly what the frozen reader returns, record for record, damage count included.

**`run.mjs`:** the two crash-recovery calls (lines 265 and 275) pass `{ omit: ["requests"] }`.
- `requests` is the full streamed HTTP exchange: nearly all of each log's size, and never used by recovery.
- Dropping it bounds memory.

**Unchanged:** what is sent to any model, retries, failure counting, grading, what is logged, and the cap.

## Hashes (sha256)

| File | Frozen (running now) | Deviation 3 |
|---|---|---|
| `run.mjs` | `aa597ab8a13597cfb991719e964fdd2b52589f512faceafa67ac897e0caaa235` | `13b24600a3efc0907ff8e4efd417eb542a334ea46d482e09c09f30ae5f53221a` (`run.dev3.mjs` here) |
| `lib/logio.mjs` | `cfd400ec863845e7b5334fc10fbded868277a7bddd20f698d9f852d76f33a818` | `4226676eb3b3d4276fe6d2c3276d8df953d887ededb2432426a57ad82387bbee` (`logio.dev3.mjs` here) |

## Tests (all at zero cost; nothing left this machine)

**1. Reader comparison** (`test-reader.mjs`, output in `test-reader-output.txt`). Run on copies of all 18 live raw logs
at 00:40 UTC:

| Logs | Result |
|---|---|
| 10 under the limit | The new reader matches the frozen one, every record identical and the same damage count. Holds with and without `omit`. |
| 8 over the limit | The frozen reader returns 0 records. The new one returns 707–1,166 each, identical to an independent streaming reader. |
| A log cut mid-write at 3 points | Same records and damage count as the frozen reader. |

A restart-style read of all 18 logs took 19 s, with a peak of 4.1 GB of memory, within Node's default heap limit.

**2. The full existing dry run** on a copy of the code with Deviation 3 applied (`dry-run-report-patched.json`):
**49 of 50 checks pass.** These include:
- SIGKILL mid-run, then resume;
- an answer in the raw log but not yet saved is recovered, not asked again;
- the program checker's reply is recovered by re-running its program locally, with no new request;
- a raw log cut mid-record;
- the cap;
- the sleep/outage handling;
- the integrity check.

The one failure is the sandbox check that a file under the home folder can't be read. It fails only because the test
copy sat outside the home folder, under /private/tmp. The same sandbox code, run on a file in this repo, is refused
("Operation not permitted"). `lib/sandbox.mjs` is identical in both copies, and only the two files above differ.

**3. Crash recovery with logs past the limit, frozen against patched** (`test-crash-recovery.mjs`,
`crash-recovery-report.json`).
- **Setup:** the dry run's finished pilot run. The qwen3-32b pass 1, Claude Haiku pass 2 (run B) and program-checker
  pass 1 logs were padded past the limit (600 MB each), in `requests`, the way the real logs grew.
- **Simulated crash:**
  - 3 qwen answers and 2 Haiku answers were logged but not saved, and one qwen answer's ledger line was also lost;
  - one program-checker reply was logged with no end record and no saved answer.

| | Frozen runner | Deviation 3 runner |
|---|---|---|
| Lost answers restored from the **first** logged response | 0 of 6 (all 6 asked again; e.g. Haiku's stated confidence 90 became 64, 96 became 62) | **6 of 6**, identical field by field (program checker: same reply, generation id, cost and answer) |
| New requests | 6 | **0** |
| New charges at the (mock) provider | $0.001224 | **$0** |
| Ledger | the first reply's cost missing for the answer whose line was lost; new costs added | **each cost exactly once**; total equal to before the crash |
| Integrity check | OK, with 5 re-asks | OK, 0 re-asks |

The same test on an earlier dry run's output (`crash-recovery-trial-on-earlier-dry-run.json`) gave the same result.

## How to apply it (only if a restart is needed)

1. Confirm the runner has stopped: `pgrep -f "run.mjs --run-dir runs/pilot"` prints nothing.
2. Copy `run.dev3.mjs` over `run.mjs`, and `logio.dev3.mjs` over `lib/logio.mjs`.
3. Check both sha256 values against the table above.
4. Record the time and hashes in PILOT-RUN-NOTES.md as Deviation 3. A resumed pass file does not record the runner's
   hash, so the notes are the record.
5. Restart exactly as before. The cap, approval and order are unchanged.
6. Run `tools/integrity-check.mjs`, then confirm in `run.log` that any recovered answers were taken from the raw log and
   that no new start records were written for them.
