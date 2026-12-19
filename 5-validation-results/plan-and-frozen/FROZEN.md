# FROZEN: the Haiku validation, pre-registration v3

**Frozen at 2026-12-15T18:36:50.373Z**, before the questions were drawn and before any model call of this study.

**The user's approval, in their words:**
> Approved. Freeze v3, draw the 3,200 questions, record all hashes and complete the final frozen dry run. Preserve all previous results.
> No paid API calls or additional spending authorised yet.

**What it covers:** freezing, the question draw and the frozen mock dry run, all at zero cost. It does NOT approve the paid run, which needs the user's separate go-ahead and a key top-up by the user. The runner refuses any non-local provider without `harness/APPROVED.json`, which only that separate go-ahead creates.

**How to check.** Every block below is in `shasum -a 256 -c` form, with paths from the `replication` folder:
`cd ~/replication && sed -n '/^```$/,/^```$/p' validation-b3/harness/FROZEN.md | grep -v '```' | shasum -a 256 -c`

## 1. The plan and the parameters

```
54d86bdf2275e5b2f1a7247760c771c50a3f6351ca0ce030d1e6627184081d7f  validation-b3/PREREG-DRAFT-v3.md
08a262aa3fc59ae06ba8d19cce6b2bedee00b79565c40a51f1b9fd0a5a72858a  validation-b3/frozen-parameters.json
fe01221d92b21924a2097abff9941c8376228675651ac45b5df9323113437a71  validation-b3/frozen-parameters.draft-v3.json
```

- `PREREG-DRAFT-v3.md` is frozen exactly as reviewed, so its status line still reads "DRAFT v3".
- `frozen-parameters.json` is `frozen-parameters.draft-v3.json` with only `status`, `frozen_at` and `approval` added or changed.

## 2. The code

The same files, byte for byte, that passed the final mock dry run before freezing (32 of 32 checks):

```
6add5c41382a91f9aec8c4dbc84527f0e91e2ef2081384681589b7c2f3a49b5c  validation-b3/harness/run.mjs
a41d10df4bfd3e15aadf1b232ecdf25a2f8b60a2be03c62cc196e5097e783f26  validation-b3/harness/config/sources.json
179729cc2241779400b9518ae47eb00205bfd663852438e4f3a2dd6fa2603b86  validation-b3/harness/lib/confidence.mjs
6aa42d45b6ebc9901c4f507f4585b1367b0444b913baa9d119d721501efcc0e3  validation-b3/harness/lib/extract-r4.mjs
7cb190aafdd38b1d00072124bc787f22737fa17db2e70a9d1fa5b6163ac45f83  validation-b3/harness/lib/extract2.mjs
daabcbacc077184aa91ac01fb088683dc939ae98921a7834485e8997972c659c  validation-b3/harness/lib/grade2.mjs
4226676eb3b3d4276fe6d2c3276d8df953d887ededb2432426a57ad82387bbee  validation-b3/harness/lib/logio.mjs
af2785a2ac31c07a307f55ffd208e978456ed43b72bd19a46dc1a7941faf818a  validation-b3/harness/lib/router@d43ebd0.mjs
c0e48418ffa884021d3f0b3a857b8cba3177eda607d4b737f580b9adeea35b28  validation-b3/harness/lib/sandbox.mjs
1b02b48bb40bcaf5276bb41008051115ee807acd490e607d4be7334426559da6  validation-b3/harness/lib/sandbox.sb
e1948ca9b9dae50ebb24aa8e2f9717654674674c70edc20ace30ce7b54efd1e1  validation-b3/harness/lib/sandbox_run.py
2861826967a57174d3b0384933ce7910576f00b5e642373e226b54b10ff25c9d  validation-b3/harness/test/mock-provider.mjs
864c7e1349011e7ea1b451ec7681ec4f127dd3400c6b9a9c8a9df50ddfcf2922  validation-b3/harness/test/dry-run-validation.mjs
1c5c5a80c259d48b8f096ea2cdde572523a74815628a47a6d332d1cfb7718e8a  validation-b3/harness/test/scale-test-analysis.mjs
61fc52b6239a7155b7831bf8ec58c749bcc60379d7b70120336746f662832f91  validation-b3/harness/tools/integrity-check.mjs
f17d37262d8221f9ac32ad6c408c713d7d9ef3bebb89cddd88857ba759d24934  validation-b3/draw.mjs
d7b079aeb66540a80b18b337e2514021b70cfc25bdb7e7ec8242dcf53b6a4bce  validation-b3/analysis.mjs
51fdb123078b88431a300af5747d5c0f1ed5850b32fd3a8731b1af5bc7be5156  gen/hard.mjs
daabcbacc077184aa91ac01fb088683dc939ae98921a7834485e8997972c659c  lib/grade2.mjs
```

## 3. Planning records (provenance; not used by the run or the analysis)

```
964f50e4866f92a9345b39e79fb429dbcd2ef25a7e727015dc4ee00d37bfb094  validation-b3/prep.json
d0f4f929eccf2e5d4167f2c464d2f8b642b7847faef304c725eb5560fc9d7fad  validation-b3/prep-v2.json
126b39ee11fbb84b193003d7923483a73820b549698377f72a2529cce33bbfa3  validation-b3/prep-v3.json
5759f3b69668e642b1ce2ea4c490b1bb8091d7eee6efa68e30b34a70adf6fe40  validation-b3/prep-v3-verdicts.json
c22bc3199a71dfd8fb6e641cf975dce907f12e475a157d0d1377c6d97c6b1b77  validation-b3/prep.mjs
b78531fc2046f3bcb23738d600c46fb7a600180c2a8da0d2d8d8dbf5a761e328  validation-b3/prep-v2.mjs
2a7321fb57006cce056341a81944b2a2b6f64f927c14787b6034730542e18955  validation-b3/prep-v3.mjs
a74f38e975bec34b4eb9321add3196d5ae45c62a4f785981d1ae543b0aabcf22  validation-b3/prep-v3-verdicts.mjs
5459f80f7f99d82f0ac7bc1bbb39937091463e94f11d6af81fe0ad827b4f4c38  validation-b3/params-v3.mjs
3838a36cff09ced2bff9d6c893ff456a5886590b971ee98343080d308d60d074  validation-b3/freeze.mjs
```

## 4. The questions

Drawn at 2026-12-15T18:36:57.921Z, after sections 1 to 3 were recorded, by `draw.mjs` with the plan's seed `validation-b3-haiku-20261215`:
- 3,200 questions: 3,038 BIG-Bench Extra Hard across its 18 eligible tasks, and 162 Omni-MATH;
- none used before by round 4 or the pilot;
- the first 50 and the first 100 questions are within ±1 of the planned mix.

The runner refuses a question or order file not recorded here.

```
dcef00751db34567f1220597e0e822bb2f83361ada78c5e53725eb1316e21b0e  runs/validation-b3/questions/validation.json
b8ef3294ceecd98c9e704db9d548a79d0583998c56fe7a071428b7ad1841e325  runs/validation-b3/questions/validation-order.json
bb78b493826241a1795dabb49b8df43adbeeff1c1d0d338eb3116b2cf58d89e6  runs/validation-b3/questions/used-in-validation.json
0e23dbe91dfac61ed4bf5bebf0ff6cdd51178e4abe75c923f0391aba5f8e8632  runs/validation-b3/questions/MANIFEST.json
```

## 5. The final frozen dry run (local mock, zero cost)

Run after sections 1 to 4, on exactly the code files in section 2 and on `frozen-parameters.json`.

**Result: 31 of 32 checks passed.**

**The one that did not is the pre-freeze guard** "the plan's seed is refused before freezing".
- Now that the plan is frozen, `draw.mjs` correctly accepts the seed, so the dry run drew the 3,200 questions into its own test folder.
- That test draw reproduced the recorded questions byte for byte. Its `validation.json`, `validation-order.json` and `used-in-validation.json` have the sha256 recorded in section 4, so the draw is exactly reproducible.
- Before freezing, the same guard passed (32 of 32).

Every other check passed: the run and resume, the guards on the paid path, the cap, the integrity check and the analysis.

```
328f60a1679aa6b54ce5d01aee25f7fd5f137bf7d9c53b3a8bcc35a9b3b14dac  validation-b3/harness/test/out/dry-2026-12-15T18-37-14-057Z/DRY-RUN-REPORT.json
```

## 6. Addendum 1 (after freezing, before any model call)

Written after sections 1 to 5 and before any model call. It changes no frozen file, test, threshold or verdict rule. It covers:
- the false-positive rate under true equality, including a check of the frozen analysis on 1,000 synthetic studies: 2.6% false directional claims, against a 5% bound;
- why the cross-model verdict comes out 6% of the time at k = 100%;
- a reading rule, fixed before any data, that separates statistical superiority from a commercially meaningful improvement.

```
06f36aea0ebfdfe979fb9cd7ccf1a4e06f4835570f607bc4938283b66131eadd  validation-b3/ADDENDUM-1-before-the-run.md
66695e6d7cd4518854432bc3185dd28bba2dc306e4c5104e19bc5e813a7fd5b9  validation-b3/prep-v3-addendum.mjs
f99467f0fa29da7802bd85de440f8e50a79367db2f56092ebcc25253e88e51d9  validation-b3/prep-v3-addendum.json
75bdb520715fc061daa33ae50e6104a50a98ea759dd9ef2566e5ff3ebc59265b  validation-b3/harness/test/null-check.mjs
941adccbb5f176ba1bf6cc5ede69b47419a9465e03b1a4259e59691ab431225f  validation-b3/harness/test/out/null-2026-12-15T18-38-21-812Z/NULL-CHECK-REPORT.json
a4c35972eae4effa395406313a6cabe5fe979607a48a3702a1a134338a38f820  validation-b3/harness/test/out/null-2026-12-15T18-38-21-812Z/NULL-CHECK-REPORT.md
```

## 7. The paid run's approval and operations

Written 2026-12-15T19:15:20.413Z, after the user's go-ahead and top-up, before the first model call of the paid run.

**The user's words:**
> Subject to that clarification, I approve the frozen v3 experiment once I have topped up the key. Maintain the $75 USD incremental hard cap, preserve all raw responses, and do not modify the frozen methodology or inspect interim accuracy results. Report progress, integrity and spending only until completion.

- **Cap:** the key's usage at approval was $23.0693, so the hard cap is **$98.0693** of total key usage: **$75 incremental**. Each question reserves its worst case while it runs, so no question can start beyond the cap.
- **Raw responses:** every request and full streamed reply is kept in `runs/validation-b3/raw/`, and the run is copied to `runs/validation-b3-backups/` every 10 minutes, with a final snapshot checked file by file.
- **During the run:** progress, integrity and spending only; no interim accuracy is looked at. The methodology above is unchanged.
- **Operational files** (not methodology):

```
3cee4964d391aaa55fcbc7e98020fac78911a531d8b987537367d34b35b37524  validation-b3/harness/APPROVED.json
680d79fc7180519608a44cbae7991ace280c564133dd6ab9260d379be4c3b0a2  validation-b3/approve-run.mjs
12945303d696ef90490280073f0b0464d3126ef115f12f01f581467d8214adec  validation-b3/start-validation.sh
fc081ba294158b06032f543e794ecdeef16b8c118717bd04ee618ed85bf2f788  validation-b3/harness/tools/backup-run.mjs
0c71c912455cb6086c0ed2088ba784a12c2c0da8b970533d24a3be2c4733fca0  validation-b3/harness/tools/status.mjs
```

## 8. The completed run (locked before any analysis)

The run ended normally at 2026-12-18T20:09:02Z ("run ends"). The final snapshot is runs/validation-b3-backups/2026-12-18T20-17-23Z, verified file by file: 26 files, 0 mismatches.

- **Completeness:** 3,200 of 3,200 questions complete for every source and pass. The cap was never reached and there was no budget stop.
- **Integrity:** OK. 14,106 saved answers match 14,106 complete raw responses; 0 re-asks; 0 damaged records.
- **Unavailable after every try:** Claude run A 644, run B 637, run C 613; Gemma 0.
- **Spend this run:** $52.67 billed. On the key's counter, $76.16 total against the $98.07 cap, so $53.09 incremental against the $75 incremental cap.
- **Exclusions:** `data/exclude-validation.json` is a copy of `used-in-validation.json`, so no later set can draw these 3,200 items.
- **No accuracy has been looked at.** The data below are fixed before the frozen analysis runs.

```
dba7aaeaec2e49cce480b0fc6c92110e1c412fd0aef44b04f2c62730519f302b  runs/validation-b3/results/claude-haiku-5.5@anthropic/validation-pass1.json
774724818bae0f0f7bfc7f9773c31fafc6da67ac488a2ded76c9ca537ca2f611  runs/validation-b3/results/claude-haiku-5.5@anthropic/validation-pass2.json
10a25d090cc679731ca2dc6429f93027811de112c1f0843ea7a98c334c4b5745  runs/validation-b3/results/claude-haiku-5.5@anthropic/validation-pass3.json
6e3171f2b828dd03ae606a5552b8aa506cbcc1b5821f9ad0aae3ef2a6acfa231  runs/validation-b3/results/gemma-4-31b@deepinfra/validation-pass1.json
62754a55046f58db1e7f6a08598c77648e75208cc9387a5fa33f7ef2d5e258a4  runs/validation-b3/results/gemma-4-31b@deepinfra/validation-pass2.json
505b996480ef9600480a97e10489fca9f93a6e5222048fdff5c93ce755c0eeca  runs/validation-b3/raw/claude-haiku-5.5@anthropic/validation-pass1.jsonl.gz
42503c7e344695797a0cb41e4e927d815134a9b10ffe8723f36206ff77a30f39  runs/validation-b3/raw/claude-haiku-5.5@anthropic/validation-pass2.jsonl.gz
0710f0a935d7ba22d0f48c0ff6f7fd712929aeb24969fa98a1b123ade7e94e76  runs/validation-b3/raw/claude-haiku-5.5@anthropic/validation-pass3.jsonl.gz
7c8dd95f780a15c406d1374bd828980a71a8d685f705f192b186d6a9fad17e23  runs/validation-b3/raw/gemma-4-31b@deepinfra/validation-pass1.jsonl.gz
8db17f0043610d142e62cce286dc1bb7cce5163900efc3e7c7a9c19820fc6325  runs/validation-b3/raw/gemma-4-31b@deepinfra/validation-pass2.jsonl.gz
d0fa0f398a62dbd56bba2475bbe6fd0b578d5924671aee3cd6cfdc3a0ba1ba8a  runs/validation-b3/calls.jsonl
ee395db48dd638e795e627992e3b58b8e46218d6a6f557fa574ecbd0f7c5f97a  runs/validation-b3/questions-complete.json
529a3a875afebbb75c4edf8f67b67c2d6be731438b3365d4dda11ecdc626b21b  runs/validation-b3/run.log
bb78b493826241a1795dabb49b8df43adbeeff1c1d0d338eb3116b2cf58d89e6  data/exclude-validation.json
```

