# Does a second opinion from a different model family help?

A pre-registered study of cross-model checking for LLM answers, by Husein Mokbel (December 2026).

**Paper:** [`paper/cross-model-checking.pdf`](paper/cross-model-checking.pdf) (8 pages)

## The question

When a language model answers a question, can an independent answer from a model of a *different family* tell you when the first answer is wrong, and can a fixed rule use it to correct answers without breaking right ones? The hypotheses, thresholds and analysis code for each test were fixed and hashed before any data existed.

## Results in brief

| Stage | Questions | Result |
|---|---|---|
| Pilot (pre-registered) | 200 hard questions, Claude Haiku 5.5 and Sonnet 5.5 | Both candidate correction strategies **failed all six tests**: no accuracy gain, and 3 to 4.5 correct answers broken per 100 (limit: 1). |
| Validation (pre-registered) | 3,200 fresh hard questions, Claude Haiku 5.5 | A conservative self-check **was supported**: +3.35 net errors prevented per 100 answers [95% CI 2.75, 3.95], 0.69 correct answers broken per 100 [0.47, 0.94]. |
| Validation, cross-model vs same-model | same | A different-family checker (Gemma 4 31B) beat asking Claude a third time on **all six** pre-registered comparisons, e.g. 14.9 more mistakes found per 1,000 answers at the same review workload [11.5, 18.2]. |

**The self-check:** ask Claude twice, independently. If the two answers agree, keep the first. If they differ, ask Gemma, and switch to Claude's second answer only if Gemma independently gives it.

**What this is and isn't.** It confirms, on current models and under pre-registration, effects reported in earlier work (SAC3, *Verify when Uncertain*, and others cited in the paper). It is not a new method. The negative results are reported the same way as the positive ones.

**Caveats worth knowing up front** (all discussed in the paper): one checked model family (Claude); public, exact-answer benchmarks (BIG-Bench Extra Hard and Omni-MATH); Haiku returned no answer on about 20% of calls, and those answers are outside the tests; the cross-family benefit appears only on tasks where the checker is about as accurate as the checked model; and some "mistakes" are benchmark label errors (three verified examples in Appendix A).

## Check the headline yourself

Needs Node.js 18 or later, no API keys and no network:

```
node scripts/check-headline.mjs
```

Expected output:

```
answers 4655, wrong before any check 1333 (28.6%)
self-check: fixed 188, broke 32 -> net 3.35 per 100, broken 0.69 per 100
```

It recomputes the result from the public answer files with the frozen grader.

## What's in this repository

| Folder | Contents | Evidence |
|---|---|---|
| `paper/` | The write-up | — |
| `validation-b3-draft-2026-12-15/` | The validation's frozen pre-registration: plan (`PREREG-DRAFT-v3.md`, frozen as reviewed despite the name), addendum, parameters, the 3,200 drawn questions, the analysis and harness code, and zero-cost dry runs on mock data | Pre-registered |
| `validation-b3-2026-12-18/` | The validation run: every answer (Claude Haiku runs A, B, C; Gemma passes 1, 2), the frozen analysis output, run logs and the report | Pre-registered |
| `pilot-2026-12-15/` | The 200-question pilot: plan, answers from 9 sources (2 Claude models, 6 open models, 1 program checker), analysis, run diary | Pre-registered |
| `exploratory-b3-2026-12-15/` | The post-hoc analysis of the pilot that proposed the validation | Exploratory |
| `round4-preliminary/` | An earlier 400-question benchmark and adaptive-engine study | Pre-registered, preliminary |
| `scripts/` | `check-headline.mjs` | — |

Start with the paper, then `validation-b3-2026-12-18/REPORT.md`. The record files inside the study folders were written during the work and refer to the person running it as "the user".

## Edits in this public copy

- A former working name and local folder paths were removed from nine text files. Two of them are hashed in the frozen record: `validation-b3-draft-2026-12-15/PREREG-DRAFT-v3.md` (one sentence) and `validation-b3-draft-2026-12-15/code/freeze.mjs` (one path). **Those two files no longer match the hashes recorded in `FROZEN.md`.** The analysed originals are unchanged and available on request.
- Logs of when the laptop running the study was asleep were removed (`local-gaps.jsonl` and the matching lines of the two `run.log` files).
- The raw streamed model replies (about 900 MB compressed) are not included.
- Everything used to compute the results (answers, questions, grader, analysis code and outputs) is otherwise as analysed. `CHECKSUMS.sha256` covers this copy.

No API keys or other credentials are in this repository; the harness reads keys from environment variables.

## Questions and licences

The questions come from [BIG-Bench Extra Hard](https://arxiv.org/abs/2502.19187) and [Omni-MATH](https://arxiv.org/abs/2410.07985) and remain under their original licences. The code in this repository is released under the MIT licence (`LICENSE`). The paper, reports and result files are released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Cite

```
@misc{mokbel2026crossmodel,
  title  = {Does a Second Opinion From a Different Model Family Help? A Pre-registered Study of Cross-Model Checking for LLM Answers},
  author = {Mokbel, Husein},
  year   = {2026},
  howpublished = {\url{https://github.com/hmokbel/cross-model-checking}}
}
```

## AI assistance

The harness, the analysis code and drafts of the write-up were produced with AI coding and writing assistants. The author directed the study, approved each pre-registration and each paid run before it started, and takes responsibility for the content.
