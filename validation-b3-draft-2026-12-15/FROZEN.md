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

