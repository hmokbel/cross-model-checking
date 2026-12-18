// Writes validation-b3/frozen-parameters.draft.json from validation-b3/prep.json (DRAFT; frozen only on approval).
//   node validation-b3/params.mjs
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const j = JSON.parse(fs.readFileSync(path.join(HERE, "prep.json"), "utf8"));
const o = j.design.options;
const P = {
  status: "DRAFT: becomes frozen only when the user approves and the file's sha256 is recorded before any model call",
  study: "Haiku-only validation of B3 (correction) and of disagreement signals (detection), separating Claude's own contribution from Gemma's",
  questions: {
    count: "1600 (option A) or 3200 (option B), chosen at approval",
    mix: { optionA: o["1600"].mix, optionB: o["3200"].mix },
    generator: "gen/hard.mjs, the pilot's selection rule",
    seed: "validation-b3-haiku-20261215",
    exclude: ["every item drawn for the pilot (runs/pilot/questions/used-in-pilot.json)", "every round-4 item"],
    order: "stratified fixed random order, as in the pilot; ids V0001 onward",
  },
  sources: {
    haiku: { model: "anthropic/claude-haiku-5.5", version: "anthropic/claude-haiku-5.5-20261007", endpoint: "anthropic", runs: ["A", "B"], settings: "identical to the pilot: reasoning enabled (adaptive), verbosity medium, max_tokens 9000, streaming, the pilot's system prompt" },
    gemma: { model: "google/gemma-4-31b-it", version: "google/gemma-4-31b-it-20260402", endpoint: "deepinfra/fp8", passes: [1, 2], settings: "identical to the pilot: temperature 0.7, max_tokens 9000, the pilot's checker prompt" },
    optionalRunC: "a third independent Haiku run with the same settings, an exploratory comparator, only if approved",
    retries: "as the pilot: an empty reply up to 3 tries; a 429 or an outage up to 6 tries with backoff; calls cut by local sleep asked again without counting as tries",
  },
  grader: "grader v2 (lib/grade2.mjs, sha256 daabcbacc077184aa91ac01fb088683dc939ae98921a7834485e8997972c659c)",
  strategies: {
    B3: "exactly the frozen pilot definition (adaptive/pilot-analysis.mjs, sha256 309c69e2...): Claude run r is the first answer and the other run the second; if the second is readable and differs, ask Gemma pass 1; replace with the second answer only if Gemma gives it; otherwise keep (and send for review if Gemma matches neither)",
    claudeAlone: "the same two Claude answers; when they differ, the one with the higher stated confidence wins (ties and missing confidences keep the first); no open model",
    b3Below90: "B3 applied only when the first answer's stated confidence is below 90 (a missing confidence counts as below)",
  },
  detectionFeatures: {
    conf: "stated confidence / 100, clamped to [0, 1]; missing -> 0.5",
    self: "1 if the other Claude run is readable and differs from this answer, else 0",
    selfMiss: "1 if the other Claude run is missing or unreadable",
    gemma: "1 if Gemma pass 1 is readable and differs from this answer, else 0",
    gemmaMiss: "1 if Gemma pass 1 is missing or unreadable",
  },
  models: { M1: "confidence only", M2: "confidence + Claude's self-disagreement", M3: "confidence + Claude's self-disagreement + Gemma's disagreement" },
  frozenCoefficients: j.frozenCoefficients,
  coefficientFit: "logistic regression with an L2 penalty of 1 on the slopes, fitted once on all 330 readable pilot Haiku answers (validation-b3/prep.mjs); applied unchanged to the new questions",
  primaryDetectionMetric: "AUROC, as specified by the user; log-loss is evaluated alongside it as a pre-registered secondary test, not as a replacement",
  reviewRates: [0.05, 0.1, 0.2, 0.3],
  reviewTieBreak: "answers with equal risk are ordered by sha256('v-b3-tie:' + question id + '|' + run)",
  calibration: "logistic recalibration intercept and slope; expected calibration error over 10 equal-width bins of predicted risk; a reliability table over the same bins",
  safetyLimitBrokenPer100: 1,
  tests: {
    primaryFamily: { alphaOneSided: 0.025, method: "Holm over 2 hypotheses", hypotheses: {
      H_C: "correction: B3 net errors prevented per 100 > 0 AND B3 broken per 100 < 1 (intersection-union: p = the larger of the two)",
      H_D: "detection, Gemma's increment: AUROC(M3) - AUROC(M2) > 0" } },
    secondaryFamily: { alphaOneSided: 0.025, method: "Holm over 6 hypotheses", hypotheses: {
      S1: "Claude's self-disagreement: AUROC(M2) - AUROC(M1) > 0",
      S2: "Claude's self-disagreement: log-loss(M1) - log-loss(M2) > 0",
      S3: "Gemma's increment: log-loss(M2) - log-loss(M3) > 0",
      S4: "Claude alone: net errors prevented per 100 > 0",
      S5: "Gemma's increment in correction: B3 net - Claude alone net > 0",
      S6: "B3 below confidence 90: net errors prevented per 100 > 0" } },
    exploratory: "everything else, as estimates with 95% intervals and no tests: AUPRC; Brier; calibration; errors captured and precision at each review rate; AUROC(M3) - AUROC(M1); log-loss(M1) - log-loss(M3); broken answers of Claude alone; Gemma pass 2; by source; end-to-end accuracy with missing answers counted wrong; the optional run C comparisons",
  },
  practicalThresholds: { detectionAUROCIncrement: 0.02, correctionNetIncrementPer100: 0.5, use: "for interpretation only: an increment is called not practically meaningful if its 95% upper bound is below the threshold; the thresholds are not used to size the study" },
  plannedEffects: { rule: "half the pilot's estimate for every comparison; B3 net rounded to +1.25 per 100; the safety limit planned at a true broken rate of 0.5 per 100", values: Object.fromEntries(Object.entries(j.design.status).map(([k, s]) => [k, Number(s.plannedEffect.toFixed(4))])) },
  bootstrap: { unit: "question (all answers to a question are resampled together)", resamples: 10000, seed: "validation-b3-boot", pValue: "the share of resamples at or beyond the null boundary", intervals: "percentile 95%" },
  missing: {
    firstAnswer: "a Claude answer that is missing or unreadable is not a unit of analysis (the frozen rule: no strategy replaces a missing answer); its rate is reported, and end-to-end accuracy with missing answers counted wrong is reported as a secondary outcome",
    secondAnswer: "B3 and Claude alone keep the first answer; for the models, self = 0 and selfMiss = 1",
    gemma: "B3 keeps the first answer; for the models, gemma = 0 and gemmaMiss = 1",
    confidence: "set to 0.5 for the models; counts as below every B3 threshold; Claude alone treats it as the lowest confidence; a sensitivity analysis sets it to 0",
    questions: "a question with no readable Claude answer contributes no unit; the count is reported",
  },
  budget: {
    optionA: { expectedUSD: Number(o["1600"].expectedCost.toFixed(2)), hardCapUSD: 25, withRunC: { expectedUSD: Number(o["1600"].expectedCostWithRunC.toFixed(2)), hardCapUSD: 35 } },
    optionB: { expectedUSD: Number(o["3200"].expectedCost.toFixed(2)), hardCapUSD: 50, withRunC: { expectedUSD: Number(o["3200"].expectedCostWithRunC.toFixed(2)), hardCapUSD: 70 } },
    reservation: "each question reserves its worst case (every call at max_tokens, 3 billed tries) before it starts",
  },
  stopping: "stop when every question is complete, or when the cap would be passed (then analyse the completed prefix of the fixed order and report the power achieved); no accuracy or detection result is looked at before the end",
};
fs.writeFileSync(path.join(HERE, "frozen-parameters.draft.json"), JSON.stringify(P, null, 1));
console.log("wrote validation-b3/frozen-parameters.draft.json", JSON.stringify(P.budget.optionA), JSON.stringify(P.budget.optionB));
