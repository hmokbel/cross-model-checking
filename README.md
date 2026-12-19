# Does a second opinion from a different AI model help?

A pre-registered study of cross-model checking for AI answers, by Husein Mokbel (December 2026).

**Read the paper:** [`paper/cross-model-checking.pdf`](paper/cross-model-checking.pdf) (8 pages)

## The short version

AI chatbots sometimes give wrong answers with confidence. A popular fix is to ask a second AI, from a different company, the same question and compare. This study tested that idea carefully on 3,400 hard reasoning and maths questions (plus 400 easier ones), for $76 in API calls.

- **Letting the second AI overrule the first makes things worse.** Every rule that did this lowered accuracy, some by about 12 correct answers in every 100.
- **A cautious version helps a little.** Ask Claude twice. If its two answers differ, ask a different model (Google's open Gemma) to break the tie. This fixed about 3 more answers per 100 than it broke, and broke fewer than 1 correct answer per 100.
- **A different model beat asking Claude a third time,** but mainly on tasks where the second model was about as good as Claude (an after-the-fact observation).
- **This confirms earlier research.** It is not a new method.

"Pre-registered" means the questions, the success criteria and the analysis code were written down and locked before any results were seen, so the results could not be tuned afterwards. Failed tests are reported alongside the successful ones.

## Results in numbers

| Stage | Questions | Result |
|---|---|---|
| Pilot | 200 hard questions, Claude Haiku 5.5 and Sonnet 5.5 | Both candidate correction rules **failed all six pre-registered tests**: no accuracy gain, and 3 to 4.5 correct answers broken per 100 (the limit was 1). |
| Validation | 3,200 new hard questions, Claude Haiku 5.5 | The cautious self-check **passed**: +3.35 net errors prevented per 100 answers (95% interval 2.75 to 3.95), 0.69 correct answers broken per 100 (0.47 to 0.94). |
| Validation: different model vs same model | same | Checking with Gemma beat asking Claude a third time on **all six** pre-registered comparisons. For example, it found 14.9 more mistakes per 1,000 answers at the same review workload (11.5 to 18.2). |

**Limits** (all discussed in the paper):
- Only one AI family was checked (Claude).
- The questions come from public benchmarks with exact answers (BIG-Bench Extra Hard and Omni-MATH).
- Claude Haiku returned no answer on about 20% of calls, and those calls are outside the tests.
- Some answers the benchmarks score as "mistakes" are errors in the benchmark's own answer key (three verified examples are in Appendix A of the paper).

## Check the main result yourself

With [Node.js](https://nodejs.org) 18 or later installed, from this folder (no API keys or internet needed):

```
node scripts/check-headline.mjs
```

It recomputes the main result from the answer files in this repository, using the study's own grading code, and prints:

```
answers 4655, wrong before any check 1333 (28.6%)
self-check: fixed 188, broke 32 -> net 3.35 per 100, broken 0.69 per 100
```

## What's in this repository

The folders are numbered in the order the study ran.

| Folder | What it is | Start with |
|---|---|---|
| [`paper/`](paper) | The write-up | `cross-model-checking.pdf` |
| [`1-benchmark-400-questions/`](1-benchmark-400-questions) | A first, easier 400-question benchmark. Results are marked preliminary because the setup had known weaknesses. | `ROUND4-PRELIMINARY-SUMMARY.md` |
| [`2-pilot-200-questions/`](2-pilot-200-questions) | The pre-registered pilot on hard questions: plan, every answer from 9 sources, analysis, run diary | `REPORT.md` |
| [`3-exploratory-follow-up/`](3-exploratory-follow-up) | An after-the-fact look at the pilot that suggested the self-check and sized the validation (not pre-registered) | `explore-b3.md` |
| [`4-validation-plan/`](4-validation-plan) | The validation's locked plan, the 3,200 questions, the analysis and harness code, and zero-cost test runs on fake data | `PREREG-DRAFT-v3.md` |
| [`5-validation-results/`](5-validation-results) | The validation run: every answer, the analysis output and the report | `REPORT.md` |
| [`scripts/`](scripts) | The check script above | |

**Reading notes**
- **"B3"** is the study's internal name for the self-check, so folder and file names such as `validation-b3` refer to it.
- **The final plan is `PREREG-DRAFT-v3.md`.** It keeps its "DRAFT" title because it was locked exactly as reviewed. v1 and v2 are earlier versions kept for the record.
- **The record files were written during the work** with AI assistants, for the study's author. They call him "the user" or "you", and quote his approvals before each step.
- **Hashes and paths in the records** refer to the original working folders, not to this repository's layout.

## Changes made for this public copy

- **A former working name and local folder paths were removed** from a few text files. Two of those files are in the locked record: the plan `PREREG-DRAFT-v3.md` (one sentence) and `code/freeze.mjs` (one folder path). **Those two no longer match the hashes recorded in `FROZEN.md`.** The originals are unchanged and available on request.
- **Logs of when the study's laptop was asleep were removed.**
- **The raw streamed model replies (about 900 MB compressed) are not included.**
- **Everything used to compute the results is otherwise as analysed:** the answers, questions, grading and analysis code, and outputs. `CHECKSUMS.sha256` fingerprints every file in this copy.

The repository contains no API keys or other credentials. The code reads keys from environment variables.

## Licences

- **Questions:** from [BIG-Bench Extra Hard](https://arxiv.org/abs/2502.19187) and [Omni-MATH](https://arxiv.org/abs/2410.07985), under their original licences.
- **Code:** MIT (see `LICENSE`).
- **Paper, reports and result files:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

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

The harness, the analysis code and drafts of the write-up were produced with AI coding and writing assistants. The author directed the study, approved each locked plan and each paid run before it started, and takes responsibility for the content.
