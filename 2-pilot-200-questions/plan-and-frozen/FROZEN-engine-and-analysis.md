# Adaptive-verification study: frozen before any round-4 result was looked at

Frozen at 2026-12-13T19:28:59Z. No round-4 results file (results/, paid/*/c*.json, spend-ledger.jsonl, analysis-main.*) had been opened for this study when this was written; only the question files and the harness's code were read, to learn the file formats.

```
2376ff9471213ba69bed741f8e287a24598120c8e6b6df493d1944193e7d1833  adaptive/ADAPTIVE-PLAN.md
313e5289c803ae6c1dc9b92ca672fc734df24be9500c8e7971fbdedaaca6e826  adaptive/split.mjs
c4d7f07fd6c2a6d0f2a365c30c42faba4adfa879a72866714e7e04bce0fc69ea  adaptive/split.json
2907960be0d7a95bfb15f6e5de93f31c858dce331e06ccc3b18405170c598419  questions.json
9175e5b15ff423160cd7f70e6ce5142874ca4b2b0c27e9388b48258181eba1b5  external/questions.json
```

Holdout is computed once, after the engine and the comparisons C1-C4 are frozen below.

## Engine and comparisons frozen for holdout

Frozen after the development run (adaptive/study-dev.json), before any holdout number was computed. Development showed 12 paid mistakes on 10 questions, so recall is near ceiling for several policies; C5's rule (recall interval above 0) is kept exactly as recorded before any result, although it can then hardly hold. Its false-alarm and net-value differences are reported with intervals either way.

```json
{
 "frozen_at": "2026-12-14T04:19:10.995Z",
 "study_mjs_sha256": "5f99a3fed6d7d7841338bb7ce1d56be33de25fa091f24a6d2984eb26c09e9f18",
 "engine": "P5 as in ADAPTIVE-PLAN.md, cloud checkers only, tables fitted on development items by study.mjs (deterministic from the frozen data and code)",
 "paid_price_flag": "--paid-usd-per-mtok haiku=0.38,sonnet=7.6",
 "C1": {
  "beta": 0,
  "budget_per_q": 0.0010646364604359078,
  "compare": "P4 blanket panel (any disagrees)"
 },
 "C2": {
  "checker": "gemma-4-31b@deepinfra",
  "compare": "paid:twin (Sonnet)"
 },
 "C3_vs_P1": {
  "beta": 0,
  "budget_per_q": 0.0052476240125
 },
 "C3_vs_bestSingle": {
  "checker": "deepseek-v4-pro@deepinfra",
  "beta": 0,
  "budget_per_q": 0.0009214566502463059
 },
 "C4": {
  "model": "logistic, L2 C=1, features as in ADAPTIVE-PLAN.md, fitted on development disagreements"
 },
 "C5": {
  "added": "2026-12-14 at the user request, before any result; holds rule as recorded in this file",
  "engineBeta": 0,
  "budget_per_q": 0.0007362839296909993,
  "baseline": {
   "name": "gated gpt-oss-120b@groq",
   "kind": "checkers",
   "checkers": [
    "gpt-oss-120b@groq"
   ],
   "T": 102,
   "phi": 1
  }
 },
 "C5_weights": {
  "1": {
   "engineBeta": 0,
   "budget_per_q": 0.0005552573410210483,
   "baseline": {
    "name": "gated ask the paid AI again",
    "kind": "reask",
    "checkers": [],
    "T": 88,
    "phi": 0.31931733968667686
   }
  },
  "0.1": {
   "engineBeta": 1,
   "budget_per_q": 0.0005360486677115991,
   "baseline": {
    "name": "gated gpt-oss-120b@groq",
    "kind": "checkers",
    "checkers": [
     "gpt-oss-120b@groq"
    ],
    "T": 95,
    "phi": 0.6087347539141774
   }
  },
  "0.2": {
   "engineBeta": 0,
   "budget_per_q": 0.0007362839296909993,
   "baseline": {
    "name": "gated gpt-oss-120b@groq",
    "kind": "checkers",
    "checkers": [
     "gpt-oss-120b@groq"
    ],
    "T": 102,
    "phi": 1
   }
  },
  "0.5": {
   "engineBeta": 0,
   "budget_per_q": 0.0006685242375727724,
   "baseline": {
    "name": "gated ask the paid AI again",
    "kind": "reask",
    "checkers": [],
    "T": 88,
    "phi": 0.7859424913767725
   }
  }
 }
}
```

## Pre-analysis amendment (before any result was looked at)

Prices for P1 recorded in PRICES.md: daf5822b2723a8221ce8ca28260972557f961a8231fce74674fc3f304b73f20c

## Grader pinned (2026-12-13T19:36:33Z, still before any result was looked at)

Both analyses score the stored `answer` fields with the same grade.mjs. The answer extractor (extract.mjs) runs when each model runs, and its output is what's stored.

```
1fcea7b907f47a9c3c3a4f919c5c2f58e4b81485c7a4061421a17718fe7a3651  grade.mjs
6aa42d45b6ebc9901c4f507f4585b1367b0444b913baa9d119d721501efcc0e3  extract.mjs
```

The benchmark session disclosed that its grading change (b3ea29c) was made after it had seen aggregate accuracy counts for two paid runs, before any open-model main result. That predates this study's freeze. study.mjs now reports any later change to grade.mjs.

## Reading decision (2026-12-14T03:46:33Z, user's decision, before any round-4 accuracy was looked at)

A data-quality check (format only; no answer was compared with the key) found 69 checker answers the pinned
grade.mjs cannot read: LaTeX \( \) around fractions, "7.00" for an integer, "a(9) = 7105", and replies with
"Final Answer:" before a line break, where the pinned extractor stored "$$" or "**". Paid answers: all readable.

The user decided: **the PRIMARY analysis is the pre-registered pinned reading**, reported as the main result
whatever it shows. The amended reading is a SECONDARY analysis only (study.mjs --reread, outputs
study-<split>-reread.*), always labelled as such, with these limitations:
- Its rules were written after seeing the formats of the 69 unreadable answers (not whether any answer is
  right), so they fit this data's formats and were not pre-registered.
- It re-extracts from text_end, the stored last part of each reply, not the full reply.
- It changes only answers the pinned grader cannot read (57 of 69 become readable; 0 readable answers change).
  It can turn "no verdict" into a verdict either way; it cannot turn a right answer wrong.
- The engine and comparisons (frozen in the section "Engine and comparisons frozen for holdout") are fitted on
  the primary reading; the secondary holdout run reuses
  them unchanged.

```
524b2df8194058ffeb057336d3f7381e95baa75860d2a3e37a254bb782bb83ef  adaptive/reread.mjs
```

## Comparison C5 added (2026-12-14T04:06:59Z, user's request, before any round-4 accuracy or holdout number was computed)

C5: the engine (at the C1 operating point) against the strongest COST-MATCHED baseline. This is not part of the
original pre-registration and is always reported as added. Defined in study.mjs (commit 3931ca7):
- Candidates: each cloud checker alone, each pair from different families (flag if either disagrees), and asking
  the paid AI again. Each spends at most the engine's development budget per paid answer, by checking the paid
  answers with the lowest stated confidence first. The confidence threshold is fitted on development.
- Strongest: the highest development net value (mistakes caught minus 0.2 x false alarms, per 100 paid answers;
  the engine's own 5:1 weighting), within budget.
- Holds on holdout if: the recall difference 95% interval is above 0; the false-alarm difference interval's upper
  end is below +2 points; and the engine spends at most 10% more than the baseline.

## Further additions (2026-12-14T04:17:57Z, user's request, before any round-4 accuracy or holdout number was computed)

Also not part of the original pre-registration; reported as added:
- Error-cost sensitivity: a false alarm weighted 0.1, 0.2 (primary), 0.5 and 1.0 against a missed mistake. For
  each weight, the engine's beta (best development net value within the C1 budget) and the strongest cost-matched
  baseline (same net value) are chosen on development and frozen with the rest below.
- Absolute and relative improvements, each with a 95% paired question-bootstrap interval:
  - recall difference in points;
  - relative change in mistakes caught;
  - relative reduction in missed mistakes;
  - false-alarm difference;
  - cost ratio.
- Detection vs correction. Detection is a mistake being flagged. Correction is a fixed rule replacing the paid
  answer with a right one; broken answers (right replaced by wrong) are counted too. The rules:
  - engine and checker pairs: replace only when two checkers from different families give the same alternative;
  - a single checker: its answer replaces the paid one when it disagrees;
  - the panel: its most common answer, if it out-votes the paid answer;
  - asking the paid AI again: never replaces.

## Disclosure (2026-12-14T04:18:08Z)

Data collection is complete. While confirming that the laptop had finished, its runner's last log line was seen,
showing its own all-question pass-2 score (264/300 right, 12 no answer). No other accuracy figure had been seen.
The laptop model is not in the primary engine (cloud-only); it appears only in the exploratory laptop variant.

## Engine export for the pilot (2026-12-14T05:22:41Z, after the holdout run)

study.mjs gained two output-only options after the holdout run: --items records each policy's final answer, and
--export-engine writes the frozen engine's fitted tables. Neither changes the engine or any existing output.
- adaptive/engine-frozen.json: the engine fitted on round 4's development half, the same tables as frozen above.
- adaptive/engine.mjs: applies it to new questions.
- adaptive/test/engine-export-check.mjs: the export reproduces all 8,000 round-4 decisions of study.mjs (β 0, 10, 30,
  100, 300 × 1,600 paid answers) with 0 mismatches.

```
05ebb7e795b241ffcacf7d9240f0f20d7821486f8565d91e010c8cc98b08d8ef adaptive/engine-frozen.json
8c2638438e065d5cebfe75f99caf9e352a1b10152ceb1cd80403ccb0dddfb23c adaptive/engine.mjs
```

## Pilot analysis code (2026-12-14T06:39:24Z, written while the pilot was running, before any pilot result was read)

adaptive/pilot-analysis.mjs implements the frozen pilot plan (../replication/PLAN.md, sha256 34d4a7ae...b160).
- It was tested only on the zero-cost dry run's mock data, and on a copy of it with planted disagreements. The counts
  match the hand-worked expectations: escalation fixes 4, breaks 4, reviews 4; the single checker that replaces
  fixes 4, breaks 4; the panel makes no change and reviews 16.
- It refuses partial pilot results.

```
309c69e298b011a0248bc7a3472a2e923e31926acd5017b1fe2e5da4a512fc31  adaptive/pilot-analysis.mjs
```
