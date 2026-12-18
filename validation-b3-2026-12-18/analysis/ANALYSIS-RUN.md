# The frozen analysis of validation-b3: run record

**The user's go-ahead (2026-12-18), in their words:**
> Proceed with the frozen, pre-registered analysis

## Before the analysis

- The run had ended normally at 2026-12-18T20:09:02Z. Integrity was OK: 14,106 saved answers matched 14,106 complete raw responses, with 0 re-asks.
- `harness/FROZEN.md`'s own check (`sed -n '/^```$/,/^```$/p' validation-b3/harness/FROZEN.md | grep -v '```' | shasum -a 256 -c`) gave **62 of 62 OK**. That covers the plan, the parameters, every code file, the questions, Addendum 1, the approval files and the locked run data in section 8.
- No accuracy was looked at before this point.

## The analysis, exactly as frozen

```
node validation-b3/analysis.mjs --run-dir runs/validation-b3 --params validation-b3/frozen-parameters.json \
  --out runs/validation-b3-analysis/validation-b3-results --resamples 10000
```

- **Run:** 2026-12-18T22:23:12Z to 22:23:21Z on Node v25.6.1, exit 0, 9.3 s, 341 MB peak memory.
- **Inputs:** the frozen `analysis.mjs` (sha256 `d7b079ae…`), the frozen `frozen-parameters.json` (`08a262aa…`) and the run data locked in FROZEN.md section 8. 10,000 resamples with the plan's seed. No parameter was changed and no model was called.
- **Output location:** a new folder, so the locked run directory `runs/validation-b3` gains no files. The script's default would have written into the run directory.
- **After the analysis:** FROZEN.md's check still gives 62 of 62 OK.
- **Reproducibility:** a second run into a scratch folder produced byte-identical Markdown, and JSON identical apart from the `made_at` timestamp.

## Outputs

```
040dcd2d993cd54d8d507f3e34f1b441c2005d924534f7e4a08f253a0287f63f  runs/validation-b3-analysis/validation-b3-results.json
dbb949abb693017488cd1fb9aa40334fb26d6c5fa54588a69f3b76f09de928ee  runs/validation-b3-analysis/validation-b3-results.md
```

`analysis-stdout.txt` is the script's one-line summary. `analysis-stderr.txt` holds only the timing from `/usr/bin/time`.

## A note on one label

The output's header line "Parameters: FROZEN …; no paid run is approved" is the `approval` text written into `frozen-parameters.json` when the plan was frozen, before the paid run. The paid run was approved later, and that approval is recorded in FROZEN.md section 7. The frozen file was left as it is.
