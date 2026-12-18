// Writes validation-b3/frozen-parameters.draft-v2.json: v1's parameters (unchanged where not revised) plus the v2
// additions approved by the user (option B, a third Haiku answer, the cross-model vs same-model family). DRAFT: frozen
// only when the user approves v2 and the file's sha256 is recorded before any model call. v1's file is left unchanged.
//   node validation-b3/params-v2.mjs
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const P = JSON.parse(fs.readFileSync(path.join(HERE, "frozen-parameters.draft.json"), "utf8"));
const V2 = JSON.parse(fs.readFileSync(path.join(HERE, "prep-v2.json"), "utf8"));
P.status = "DRAFT v2: becomes frozen only when the user approves v2 and the file's sha256 is recorded before any model call";
P.version = "v2 (option B with a third Haiku answer, approved for preparation only; v1 kept unchanged)";
P.questions.count = 3200;
P.questions.mix = { "BIG-Bench Extra Hard": 3038, "Omni-MATH difficulty 6+": 162 };
P.questions.poolAfterExclusions = { "BIG-Bench Extra Hard": 3104, "Omni-MATH difficulty 6+": 162, checkedWith: "gen/hard.mjs --report-only, seed validation-b3-haiku-20261215, on a scratch copy" };
P.sources.haiku.runs = ["A", "B", "C"];
P.sources.runC = "run C: a third independent Haiku answer with identical settings; it is never a first answer, only the third signal (detection) or the judge (correction)";
delete P.sources.optionalRunC;
P.strategies.CCC = "same-model correction: when Claude's first two answers differ, replace with the second only if Claude's run C gives it; otherwise keep the first (send for review if run C matches neither); equal to a majority of three Claude answers with ties keeping the first";
P.strategies.CCGG = "cross-model correction at the third Claude answer's cost: when the first two differ, Gemma's two passes vote; replace with the second if more passes give the second than the first; ties keep the first";
P.detectionFeatures.third = "1 if Claude run C is readable and differs from this answer, else 0";
P.detectionFeatures.thirdMiss = "1 if Claude run C is missing or unreadable";
P.detectionFeatures.gemma2 = "1 if Gemma pass 2 is readable and differs from this answer, else 0";
P.detectionFeatures.gemma2Miss = "1 if Gemma pass 2 is missing or unreadable";
P.models.M3c = "confidence + Claude's self-disagreement + Claude run C's disagreement (same-model)";
P.models.M3gg = "M3 + Gemma pass 2's disagreement (cross-model at the third Claude answer's cost)";
P.crossModelFits = "for the cross-model family, M3, M3c and M3gg are fitted the same way within the new data: logistic, L2 penalty 1, 10-fold cross-validation grouped by question, seed validation-b3-cv; their out-of-fold predictions are compared. (M3c cannot be fitted in advance: the pilot has no third Claude answer.) The primary H_D keeps v1's frozen coefficients.";
P.tests.secondaryFamilyCrossModel = { alphaOneSided: 0.025, method: "Holm over 6 hypotheses", hypotheses: {
  X1: "correction accuracy: net(B3, Claude + Claude + Gemma) - net(Claude + Claude + Claude) > 0",
  X2: "incorrect corrections: broken(Claude + Claude + Claude) - broken(B3) > 0",
  X3: "detection: AUROC(M3) - AUROC(M3c) > 0",
  X4: "detection at equal cost: AUROC(M3gg) - AUROC(M3c) > 0",
  X5: "correction at equal cost: net(two Gemma passes vote) - net(Claude + Claude + Claude) > 0",
  X6: "practical: extra mistakes caught per 1,000 answers, M3 - M3c, mean over the 5%, 10%, 20% and 30% review rates > 0" } };
P.tests.exploratory += "; also: M3c - M2 (a third Claude answer against none), M3gg - M3, the per-1,000 benefit at each review rate for every pair of models, and latency and actual cost per pipeline";
P.practicalThresholds.correctionBrokenDifferencePer100 = 0.5;
P.practicalThresholds.mistakesCaughtPer1000 = 5;
P.decisionRule = {
  pValue: "one-sided: the share of the 10,000 question resamples with the statistic at or beyond the null boundary (net <= 0, broken >= 1 per 100 for C2, difference <= 0 otherwise)",
  holm: "within each family, order the p-values; reject the i-th smallest while p(i) <= 0.025 / (m - i + 1); stop at the first failure; H_C enters the primary family with p = max(p_C1, p_C2)",
  classes: [
    "supported (for X: cross-model better): rejected by Holm in its family; if the 95% interval also lies below the practical threshold, it is reported as supported but below the practical threshold",
    "reverse (for X: same-model better): the two-sided 95% percentile interval lies entirely on the other side of zero; descriptive, not a test",
    "no practically meaningful difference: the 95% interval lies entirely within plus or minus the practical threshold",
    "inconclusive: anything else",
  ],
  crossModelSummary: {
    "cross-model advantage": "at least one of X1-X6 is supported and none is reverse",
    "same-model advantage": "at least one of X1-X6 is reverse and none is supported",
    "no measurable advantage": "X3, X4 and X6 are each no practically meaningful difference, and neither X1 nor X5 is supported",
    mixed: "at least one supported and at least one reverse",
    inconclusive: "anything else",
  },
  inclusionNote: "whether Gemma's measured value justifies its cost and latency is the user's product decision; the study reports extra mistakes caught per 1,000 answers, per extra dollar and per extra second for every pipeline",
};
P.missing.runC = "a missing or unreadable run C: Claude + Claude + Claude keeps the first answer; for M3c, third = 0 and thirdMiss = 1";
P.missing.gemma2 = "a missing Gemma pass 2: in the two-pass vote it casts no vote; for M3gg, gemma2 = 0 and gemma2Miss = 1";
P.budget = { expectedUSD: Number(V2.cost.expectedUSD.toFixed(2)), hardCapUSD: 75, basis: "pilot billing per question by source, every billed attempt included: BIG-Bench Extra Hard $0.01499, Omni-MATH $0.01169 (run C estimated as the mean of runs A and B)", reservation: "each question reserves its worst case (" + V2.cost.worstCasePerQuestion.toFixed(4) + " USD: every call at max_tokens, 3 billed tries) only while it runs", keyLimit: "the OpenRouter key has $1.93 left; it needs at least $75 more before the run" };
P.plannedEffects.crossModelScenarios = "no pilot data exist for a third Claude answer: power is shown if a third Claude answer adds nothing beyond the first two (detection) or judges as Claude's stated confidence does (correction), and at half of those differences";
fs.writeFileSync(path.join(HERE, "frozen-parameters.draft-v2.json"), JSON.stringify(P, null, 1));
console.log("wrote validation-b3/frozen-parameters.draft-v2.json; budget", JSON.stringify(P.budget.expectedUSD), "cap", P.budget.hardCapUSD);
