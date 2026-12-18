# Round 4 adaptive-verification study: results (PRELIMINARY)

Every finding here is **preliminary**. Round 4 is one run of one design, its paid answers came from Claude subagents
answering 50 questions per context, and its questions turned out to be too easy for the paid models (below). The
engine and every comparison were frozen on the development half (adaptive/FROZEN.md, commit 691f2a6) and the
holdout half was evaluated **once** (commit ac753f2). Nothing was changed afterwards.

Files:
- the plan: ADAPTIVE-PLAN.md;
- the freeze and every addition, with times: FROZEN.md;
- outputs: study-dev.*, study-holdout.*, study-all.*;
- secondary reading: *-reread.*;
- price sensitivity: study-holdout-paidprice-x*.*;
- grading corrections: GRADING-CORRECTIONS.md;
- power analysis: power-*.json.

## The data in one line

The data: 400 questions, 1,600 paid answers (Haiku ×2 runs, Sonnet ×2 runs), and **37 paid mistakes on 26 questions**
(97.7% accuracy).
- Development half: 12 mistakes on 10 questions.
- Holdout half: 25 mistakes on 16 questions.

With this few mistakes, every recall figure has a wide interval, and several policies are at the ceiling.

## Validated claims (holdout, evaluated once; 95% paired question-bootstrap intervals)

| Claim | Result | Numbers on holdout |
|---|---|---|
| **C1** engine at ≤1/3 of a blanket panel's cost, recall within 5 points | **not shown** | Cost is 23% of the panel's, but recall is −20 points [−46, 0]. The panel caught 25/25 with 29.6% false alarms; the engine caught 20/25 with 2.9%. |
| **C2** cheapest checker beating Sonnet's own rerun beats it again | **not shown** | Sonnet made 3 holdout mistakes, and gemma and the rerun each caught 2; difference [0, 0]. Untestable at this size. |
| **C3** engine vs asking the paid AI again, at equal or lower cost | **not shown** | Recall +12 points [−10, +36]; cost 14% of a rerun. |
| **C3** engine vs the best single checker (DeepSeek V4 Pro) | **not shown** on recall | Recall +4 [−12.5, +26]. False alarms −6.0 points [−10.2, −2.1] (fewer); cost 85%. |
| **C4** disagreement model separates real mistakes from false alarms | **holds** | AUROC **0.96** [0.89, 1.00]. |
| **C5** (added before holdout) engine vs strongest cost-matched baseline | **not shown** | The baseline was always asking gpt-oss-120b. Recall −4 points [−14, 0]; false alarms +1.0 [−1.2, +3.4]; cost 1.10×. |

Robustness:
- The verdicts are identical under the amended (secondary) reading.
- They are also identical with the paid-AI price at ×0.5 and ×2.

## The headline negative finding

**The frozen engine did not beat the simplest strong option.** That option is to always ask one cheap model from a
different family (gpt-oss-120b on Groq, $0.00068 per answer).
- On holdout it caught 84% of paid mistakes with 1.8% false alarms; the engine caught 80% with 2.9%.
- On development the engine had 61% fewer false alarms (1.3% vs 3.3%), with both catching all 12 mistakes. **That
  advantage did not replicate on holdout**: the direction reversed, and the interval includes zero.

## Improvements on holdout: absolute and relative

| Engine vs | Recall, points | Mistakes caught, relative | Missed mistakes, relative reduction | False alarms, points | Cost ratio |
|---|---|---|---|---|---|
| Blanket panel (C1) | −20.0 [−46.2, 0.0] | −20% [−46, 0] | – (panel missed none) | **−26.7 [−32.9, −20.9]** | 0.23 |
| Asking the paid AI again (C3) | +12.0 [−10.0, +36.4] | +18% [−12, +70] | 38% [−50, 100] | +0.9 [−1.1, +3.2] | 0.14 |
| Best single checker, DeepSeek (C3) | +4.0 [−12.5, +26.1] | +5% [−14, +42] | 17% [−50, 100] | **−6.0 [−10.2, −2.1]** | 0.85 |
| Strongest cost-matched, gpt-oss-120b (C5) | −4.0 [−14.3, 0.0] | −5% [−16, 0] | −25% [−75, 0] | +1.0 [−1.2, +3.4] | 1.10 |

## Detection is not correction

Detection means a mistake is flagged. Correction means a fixed rule replaces the paid answer and the new answer is
right.

| Policy (holdout) | Mistakes flagged | Mistakes fixed | Right answers broken | Net fixes per 100 answers |
|---|---|---|---|---|
| Engine (C5 point) | 80% | 52% | **0.0%** | +1.65 |
| Always gpt-oss-120b, replace when it disagrees | 84% | 76% | 1.8% | +0.63 |
| Always DeepSeek V4 Pro, replace when it disagrees | 76% | 36% | 8.9% | −7.49 |
| Blanket panel, majority answer | 100% | 60% | 0.0% | +1.90 |
| Asking the paid AI again (never replaces) | 68% | 0% | 0% | 0 |

- **What this shows.** Flagging is far ahead of fixing. A single checker that overrules the paid AI whenever it
  disagrees breaks right answers, which can cost more than it fixes.
- **The engine's rule.** It replaces an answer only when two checkers from different families agree on the same
  alternative. On holdout it never broke a right answer, but it fixed only half the mistakes.
- **No validated difference.** Engine vs gpt-oss-120b on net fixes: [−0.76, +3.17] per 100 answers.

## Sensitivity to how a false alarm is weighted against a missed mistake

The engine and the baseline were chosen on development for each weighting and frozen before holdout.

| False alarm weight | Baseline chosen | Recall, points | False alarms, points | Net value per 100, difference |
|---|---|---|---|---|
| 0.1 (a miss costs 10×) | gpt-oss-120b, gated | +8.0 [0.0, +19.2] | [−0.7, +3.7] | +0.11 [−0.23, +0.53] |
| **0.2 (primary, 5×)** | gpt-oss-120b, always | −4.0 [−14.3, 0.0] | [−1.2, +3.4] | −0.33 [−0.84, +0.13] |
| 0.5 (2×) | asking the paid AI again, gated | **+40.0 [+8.8, +72.2]** | [−0.5, +3.0] | +0.70 [−0.70, +2.16] |
| 1.0 (1×) | asking the paid AI again, gated | **+36.0 [+8.6, +65.2]** | [−0.5, +2.5] | +0.25 [−1.65, +2.03] |

- **When the engine wins.** It clearly beats a strategy of re-asking the paid AI, but only when false alarms are
  weighted heavily, because then re-asking is the chosen baseline.
- **When it doesn't.** It never beats a cheap cross-family checker. No weighting shows a net-value advantage with an
  interval above zero.

## Exploratory findings (not validated)

- **Diminishing returns** (all questions; average over all checker subsets of each size):

  | Checkers | Recall | Cost per answer |
  |---|---|---|
  | 1 | 85% | $0.00054 |
  | 2 | 92% | |
  | 3 | 95% | |
  | 6 | 100% | $0.0032 |

  - "Paid answer wrong although every checker agreed" falls from 0.27% (1 checker) to 0% (6 checkers).
  - Majority vote rarely overturns a right answer: at most 0.18 per 100 answers, against up to 1.6 fixed.
- **Which disagreements are real** (holdout, 542 disagreements):
  - When two checkers agree on the same alternative, the paid answer is wrong **79%** of the time; otherwise 13%.
  - A checker that repeats its own answer on both passes: 51% against 15%.
  - "Off by a rounding step" is not a useful signal (21% against 27%).
- **The other paid model as the second opinion** (from the benchmark's pre-registered analysis, main set):
  - Haiku and Sonnet never shared a wrong answer: 62/62 mistakes caught, with the fewest false alarms.
  - The best open models caught as many, but with more false alarms.
  - The other paid model was not a candidate in this study's engine.

## Pre-registered benchmark hypotheses (H1–H3, separate analysis, PRELIMINARY)

- **H1 and H2 were not shown for any open model.** Several H2 intervals start at exactly 0.0 (for example gpt-oss-120b
  +19.4 points [0.0, 37.0] over the paid model asked again).
- **H3** (both hold in every domain with at least 10 mistakes) was not shown.
- See ROUND4-PRELIMINARY-SUMMARY.md.

## What this means for a checking product (balanced)

**For.**
- The **disagreement signal is real and validated** (C4, AUROC 0.96). When checkers disagree, a product can tell
  which disagreements deserve attention. That is the "less unnecessary verification" angle.
- One cheap cross-family check (about $0.0007 per answer) caught 84–100% of the paid models' mistakes. This is
  roughly **5× cheaper than a blanket 6-model panel** and has **11–16× fewer false alarms** than flagging when any
  panel member disagrees (2.6% vs 29.5% on all questions; 1.8% vs 29.6% on holdout). A product does not need Fusion-style panels to get most of the safety.
- The engine's correction rule never broke a right answer on holdout.

**Against.**
- There is **no validated evidence that adaptive checker selection beats a fixed good checker**.
- The "61% fewer false alarms" seen on development did not hold on holdout.
- Blanket panels catch more mistakes (100%) at about 4–5× the cost, but with many false alarms.
- On these questions the paid models were rarely wrong, so the room for any verifier to add value was small.

**What would change the picture:** harder, independently chosen questions where the paid models err more often, and
enough of them to measure differences of a size that matters commercially (see the replication proposal).

## Limitations

- **Few paid mistakes** (37 on 26 questions), so every recall interval is wide. The development half had 12 mistakes.
- **Paid answers came from subagents** (50 questions per context, unpinned settings), not individual API calls.
- **Partial replies.** Only the last 1,500 characters of each open-model reply were kept. 69 answers are unreadable
  under the pinned grader (57 recovered in the secondary reading), and about 5 readable answers are probably misread.
- **Questions added after pre-registration.** C5, the weight sensitivity and the correction analysis were added at the
  user's request, before any result was seen; they are not part of the original pre-registration.
- **One accuracy figure was seen early.** The laptop's own pass-2 score appeared in its log before the freeze
  (disclosed in FROZEN.md). The laptop is not in the primary engine.
- **The public set is probably memorised** and had 6 paid mistakes.
