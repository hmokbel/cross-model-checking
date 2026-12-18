// Writes validation-b3/frozen-parameters.draft-v3.json: v2's parameters (unchanged where not revised) plus the v3
// revisions asked for before freezing (2026-12-15): power when a third Claude answer delivers 25-100% of Gemma's
// measured benefit; symmetric decision rules for cross-model and same-model superiority with explicit equivalence
// tests; the subgroup plan; predefined rules for missing answers, retries, latency and actual cost; the seeds; and the
// sha256 of every harness and analysis file. DRAFT: frozen only when the user approves v3 and the file's sha256 is
// recorded before any model call. The v1 and v2 files are left unchanged.
//   node validation-b3/params-v3.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, "..");
const J = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
const P = J("frozen-parameters.draft-v2.json"), V3 = J("prep-v3.json");
const sha = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex");
const r3 = (x) => Math.round(x * 1000) / 1000;
const powerOf = (tab) => Object.fromEntries(Object.entries(tab).map(([k, v]) => [`k=${Number(k) * 100}%`, { trueDifference: Number(v.trueDifference.toPrecision(4)), crossModelBetter: r3(v.crossModelBetter), sameModelBetter: r3(v.sameModelBetter), equivalent: r3(v.equivalent), inconclusive: r3(v.inconclusive) }]));

P.status = "DRAFT v3: becomes frozen only when the user approves v3 and the file's sha256 is recorded before any model call";
P.version = "v3 (v2 plus the revisions asked for before freezing on 2026-12-15; v1 and v2 kept unchanged)";
P.labels = { measured: "computed from pilot data", assumption: "a scenario, not observed", projection: "arithmetic combining measured values and assumptions" };

// ---------- questions ----------
P.questions.drawScript = "validation-b3/draw.mjs: runs gen/hard.mjs unchanged with the plan's seed and mix, relabels the ids V0001 onward in the run order, checks that no item was used before (data/exclude-*.json) and none twice, and writes a manifest of sha256s. It refuses the plan's seed until this file is frozen (frozen-parameters.json, its sha256 recorded in harness/FROZEN.md)";
P.questions.afterRun = "used-in-validation.json is copied to data/exclude-validation.json, so no later set can draw these items";

// ---------- seeds ----------
P.seeds = {
  questions: "validation-b3-haiku-20261215 (the plan's; used once, after freezing)",
  dryRun: "validation-b3-dryrun-mock (the mock dry run only; its questions went only to the local mock)",
  crossValidation: "validation-b3-cv", bootstrap: "validation-b3-boot", twoLevelBootstrap: "validation-b3-boot-two-level",
  reviewTieBreak: "sha256 of 'v-b3-tie:<question id>|<run>'",
};

// ---------- decisions: symmetric, with equivalence ----------
const margins = { X1: { value: 0.5, unit: "net corrections per 100 answers" }, X2: { value: 0.5, unit: "broken answers per 100" }, X3: { value: 0.02, unit: "AUROC" }, X4: { value: 0.02, unit: "AUROC" }, X5: { value: 0.5, unit: "net corrections per 100 answers" }, X6: { value: 5, unit: "mistakes caught per 1,000 answers" } };
P.decisionRule = {
  pValue: "one-sided, from the 10,000 stratified question resamples: the share of resamples with the statistic at or beyond the null boundary",
  primary: "unchanged from v1: H_C and H_D, Holm at a one-sided family-wise 0.025; H_C enters with p = max(p_C1, p_C2) (C1: B3 net > 0; C2: B3 broken < 1 per 100)",
  familyA: "unchanged from v1: S1-S6, Holm at a one-sided family-wise 0.025",
  familyB: {
    sign: "X1-X6 are each signed so that a positive value favours cross-model (Claude + Claude + Gemma) over same-model (Claude + Claude + Claude)",
    claimTypes: {
      crossModelBetter: "H0: X <= 0 against X > 0; p = the share of resamples with X <= 0",
      sameModelBetter: "H0: X >= 0 against X < 0; p = the share of resamples with X >= 0",
      equivalent: "two one-sided tests (TOST): H0: |X| >= margin against |X| < margin; p = the larger of the shares with X >= +margin and with X <= -margin",
    },
    multiplicity: "each claim type on its own: Holm across X1-X6 at a one-sided family-wise 0.025. Cross-model and same-model superiority get the same alpha, the same family and the same procedure, so neither direction is favoured; together they form a two-sided test at 0.05. Error bound: at most 0.025 for each claim type, at most 0.075 across the three combined (union bound)",
    margins,
    marginsSource: "unchanged from v2 (practicalThresholds); fixed before any validation data",
    classes: {
      "cross-model better": "cross-model superiority rejected by Holm",
      "same-model better": "same-model superiority rejected by Holm",
      "cross-model better, within the margin": "cross-model superiority AND equivalence both rejected: a real difference smaller than the margin",
      "same-model better, within the margin": "the mirror image",
      "equivalent within the margin": "only equivalence rejected",
      inconclusive: "none rejected",
    },
    verdicts: {
      choice: "made by the user on 2026-12-15, before any data, in these words: 'Choose the practical measure in §12 for the overall detection verdict, while retaining all other pre-registered statistical comparisons. Require formal equivalence within ±5 mistakes per 1,000 before claiming no practically meaningful detection advantage. Keep correction and detection verdicts separate. Report results at each individual review rate as well as their average.'",
      detection: { comparisons: ["X3", "X4", "X6"], noAdvantageNeeds: "X6 equivalent within +-5 mistakes caught per 1,000 answers (two one-sided tests, Holm), and no directional claim on X3, X4 or X6" },
      correction: { comparisons: ["X1", "X2", "X5"], noAdvantageNeeds: "X1 equivalent within +-0.5 net corrections per 100 answers (two one-sided tests, Holm), and no directional claim on X1, X2 or X5. Projected chance about 0 at this size: a stated limitation" },
      rules: {
        mixed: "at least one comparison of the verdict cross-model better and at least one same-model better",
        "cross-model advantage": "at least one comparison of the verdict cross-model better, none same-model better; reported as 'smaller than the practical margin' when every such comparison is also equivalent within its margin",
        "same-model advantage": "the mirror image",
        "no practically meaningful advantage": "no directional claim within the verdict, and its practical measure (X6 for detection, X1 for correction) equivalent within its margin",
        inconclusive: "anything else",
      },
      multiplicity: "unchanged: Holm across all six comparisons for each claim type, so splitting the verdict does not loosen error control",
      replacesSingleOverallVerdict: "v3's earlier single verdict ('no measurable advantage either way' needing X3, X4 and X6 all equivalent) is replaced by the two verdicts above",
    },
  },
  intervals: "two-sided 95% percentile intervals from the same resamples for every estimate",
  replaces: "v2's 'reverse' class (descriptive, interval-based) is replaced by the tested same-model claim, and v2's 'no practically meaningful difference' (interval inside the margin) by the TOST equivalence test, each with its own Holm",
};

// ---------- power when a third Claude answer delivers k of Gemma's benefit ----------
P.plannedEffects.kScenarios = {
  label: "projection",
  k: "the share of Gemma's measured incremental detection benefit that a third Claude answer delivers (an assumption: the pilot had no third Claude answer). k = 0: a third Claude answer adds nothing; k = 100%: it matches Gemma",
  measuredInputs: {
    gemmaAUROCIncrement: { est: r3(V3.inputs.G.auc.est * 10) / 10, basis: V3.inputs.G.auc.basis },
    twoGemmaPassesAUROCIncrement: { est: r3(V3.inputs.G.aucGG.est * 10) / 10, basis: V3.inputs.G.aucGG.basis },
    gemmaMistakesCaughtPer1000: { est: Math.round(V3.inputs.G.per1000.est * 10) / 10, basis: V3.inputs.G.per1000.basis },
  },
  method: "normal approximation at 3,200 questions with the per-question standard errors measured in the pilot; alpha = 0.025/6 per claim (Holm's first step, a lower bound on Holm's power)",
  detection: { X3: powerOf(V3.detection.main.X3), X4: powerOf(V3.detection.main.X4), X6: powerOf(V3.detection.main.X6) },
  sensitivity: {
    gemmaBenefitHalved: { X3: powerOf(V3.detection.gemmaBenefitHalved.X3), X4: powerOf(V3.detection.gemmaBenefitHalved.X4), X6: powerOf(V3.detection.gemmaBenefitHalved.X6) },
    standardErrorsTimes1_25: { X3: powerOf(V3.detection.standardErrors125.X3), X4: powerOf(V3.detection.standardErrors125.X4), X6: powerOf(V3.detection.standardErrors125.X6) },
    standardErrorsTimes1_5: { X3: powerOf(V3.detection.standardErrors150.X3), X4: powerOf(V3.detection.standardErrors150.X4), X6: powerOf(V3.detection.standardErrors150.X6) },
  },
  correction: { X1: powerOf(V3.correction.X1), X2: powerOf(V3.correction.X2), X5: powerOf(V3.correction.X5), X5ifSecondGemmaPassAddsNothing: powerOf(V3.correction.X5ifSecondGemmaPassAddsNothing), assumption: "C+C+C = Claude-judged + k x (B3 - Claude-judged): the third Claude answer as judge recovers k of Gemma's measured correction advantage" },
};
const VD = JSON.parse(fs.readFileSync(path.join(HERE, "prep-v3-verdicts.json"), "utf8"));
const r2 = (x) => Math.round(x * 100) / 100, verdictGrid = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { detection: Object.fromEntries(Object.entries(v.detection).map(([a, b]) => [a, r2(b)])), correction: Object.fromEntries(Object.entries(v.correction).map(([a, b]) => [a, r2(b)])) }]));
P.plannedEffects.verdictScenarios = {
  label: "projection; k and the correlations between statistics are assumptions",
  method: VD.method, correlations: VD.correlations, source: "prep-v3-verdicts.json (prep-v3-verdicts.mjs)",
  main: verdictGrid(VD.main), detectionCorrelationLow: verdictGrid(VD.detectionCorrelationLow), detectionCorrelationHigh: verdictGrid(VD.detectionCorrelationHigh),
  gemmaBenefitHalved: verdictGrid(VD.gemmaBenefitHalved), standardErrors125: verdictGrid(VD.standardErrors125),
  correctionSecondGemmaPassAddsNothing: verdictGrid(VD.correctionSecondGemmaPassAddsNothing), correctionEffectsHalved: verdictGrid(VD.correctionEffectsHalved), correctionBoth: verdictGrid(VD.correctionBoth),
  allEquivalent: { main: verdictGrid({ x: VD.allEquivalent.main }).x, standardErrors125: verdictGrid({ x: VD.allEquivalent.standardErrors125 }).x },
};
P.plannedEffects.whyX5HasMorePowerThanX1 = {
  label: "measured (pilot, 330 Haiku answers) and projection",
  counts: { B3: V3.whyX5.B3, twoGemmaPassesVote: V3.whyX5.B3gg, claudeJudged: V3.whyX5.claudeJudged },
  X1: { planningDifferencePer100: r3(V3.whyX5.X1.difference), perQuestionSE: r3(V3.whyX5.X1.perQuestionSE), standardized: r3(V3.whyX5.X1.standardized) },
  X5: { planningDifferencePer100: r3(V3.whyX5.X5.difference), perQuestionSE: r3(V3.whyX5.X5.perQuestionSE), standardized: r3(V3.whyX5.X5.standardized) },
  ratio: { standardizedEffect: r3(V3.whyX5.ratio), fromEffectSize: r3(V3.whyX5.fromEffect), fromSmallerSE: r3(V3.whyX5.fromSE) },
  caveat: "X5's planning effect rests on a 4-answer pilot difference (the two-pass vote's net 12 against B3's net 8, of 330); if the second Gemma pass adds nothing, X5's power falls to that of X1 with X5's SE (0.31 at k = 0)",
};

// ---------- subgroups ----------
P.subgroups = {
  status: "descriptive; not tested; no subgroup result changes a pre-registered conclusion",
  groups: ["BIG-Bench Extra Hard (all tasks)", "Omni-MATH", "each BIG-Bench Extra Hard task (18)", "Omni-MATH difficulty 6-6.5, 7-7.5 and 8-9.5", "answer type: numeric, option letter, single word"],
  statistics: ["accuracy before correction", "B3 net and broken", "C+C+C net and broken", "Claude-judged net", "AUROC M3 - M2 (H_D)", "AUROC M3cv - M3c (X3)", "mistakes caught per 1,000, M3cv - M3c (X6)"],
  correlatedQuestions: "every interval resamples whole questions: the two Claude first answers of a question and every call on it move together. Subgroup intervals use the same stratified resamples restricted to the subgroup's questions (the first 2,000), and only for subgroups of 20 or more questions",
  twoLevelSensitivity: "resample strata (BBEH tasks, Omni-MATH difficulty levels), then questions within each drawn stratum (seed validation-b3-boot-two-level, 2,000 resamples), for B3 net, H_D, X3 and X6: how far results generalise beyond these particular tasks",
  sourceBalanced: "BIG-Bench Extra Hard is 95% of the questions (the pool, not a choice): a summary weighting the two benchmarks equally is reported beside the pooled one",
  projectedSizes: { label: "projection: pool counts (measured) x the pilot's answer and error rates (measured on another question mix)", groups: Object.fromEntries(Object.entries(V3.subgroups.expected).map(([k, v]) => [k, { questions: v.questions, units: v.units, mistakes: v.mistakes }])) },
};

// ---------- missing answers, retries, latency and actual cost ----------
P.practicalRules = {
  missingAnswers: {
    questionsUsed: "only questions complete for every source and pass (questions-complete.json); question-major mode finishes every question it starts",
    units: "a unit is a readable first answer from Claude run A or run B (each serves as first, the other as second). An unavailable (no reply after the allowed tries) or unreadable first answer is not a unit",
    secondAnswerMissing: "self = 0 and selfMiss = 1; every correction strategy keeps the first answer",
    judgeMissing: "a missing or unreadable judge (Gemma pass 1 for B3, Claude run C for C+C+C, either Gemma pass in the two-pass vote) casts no vote: the first answer is kept and, where the strategy flags disagreements for review, the answer is flagged",
    detectionFeatures: "gemma, third or gemma2 = 0 and the matching Miss indicator = 1",
    endToEnd: "accuracy over every first-answer slot (2 per question), missing and unreadable answers counted wrong: with no check, after B3, after C+C+C",
    reported: "per call (Claude runs A, B and C; Gemma passes 1 and 2): readable, unavailable, unreadable",
  },
  retries: {
    policy: "the runner's, unchanged from the pilot: up to 3 billed tries are reserved per call; it retries after a rate limit (429), an empty reply or a dropped stream; a call that fails every try is unavailable",
    cost: "every billed attempt counts toward a pipeline's actual cost, retries and failed attempts included",
    localOutages: "attempts cut off by this computer sleeping or losing its network ('local outage') are billed but are not a property of any pipeline: their cost is reported separately and left out of pipeline costs and latency",
  },
  latency: {
    perCall: "wall clock from the first attempt's start to the last attempt's end, minus time in local outages (retry waits are included)",
    correctionPipelines: "sequential: the second Claude answer, then, only when the first two differ, the judge. C+C: the second answer; C+C+G (B3): plus Gemma pass 1; C+C+C: plus Claude run C; C+C+G+G: plus the slower of the two Gemma passes (run in parallel)",
    detectionPipelines: "parallel: M2: the second Claude answer; M3: the slower of it and Gemma pass 1; M3c: the slower of it and Claude run C; M3gg: the slowest of it and both Gemma passes",
    reported: "median, 90th percentile and mean, per Claude first answer; the first answer's own latency is common to every pipeline and left out",
  },
  actualCost: {
    perPipeline: "mean billed USD per Claude first answer, counting the calls each pipeline uses. Every call is made for every question, so a pipeline that calls its judge only on disagreement is charged the judge's cost only where the first two answers differ",
    equalCost: "X4 and X5 compare two Gemma passes with one Claude answer, from the pilot's measured cost ratio (one Haiku answer cost about as much as 1.88 Gemma calls). The ratio actually measured is reported (equalCostRatio); X4 and X5 are not redefined if it differs",
    value: "extra mistakes caught per 1,000 answers at the same review rates (5, 10, 20, 30%), per extra dollar and per extra second, for Gemma against no third signal and against a third Claude answer",
  },
  reviewRates: "each review rate (5, 10, 20 and 30% of answers reviewed) is reported with its 95% interval, and the mean of the four; X6 is tested on the mean. The same table is reported for two Gemma passes against a third Claude answer (equal cost) and for Gemma against no third signal",
  decisionUse: "these measures are descriptive: they never change a test's result. Whether Gemma's value justifies its cost and latency is the user's product decision, made with them",
};

// ---------- code ----------
const files = ["validation-b3/harness/run.mjs", "validation-b3/harness/config/sources.json", ...fs.readdirSync(path.join(HERE, "harness/lib")).sort().map((f) => `validation-b3/harness/lib/${f}`),
  "validation-b3/harness/test/mock-provider.mjs", "validation-b3/harness/test/dry-run-validation.mjs", "validation-b3/harness/test/scale-test-analysis.mjs", "validation-b3/harness/tools/integrity-check.mjs",
  "validation-b3/draw.mjs", "validation-b3/analysis.mjs", "gen/hard.mjs", "lib/grade2.mjs"];
P.code = {
  note: "sha256 when this draft was written; recomputed and recorded in harness/FROZEN.md at freezing. Any change after freezing is a deviation, reported as such",
  harnessOrigin: "a copy of the pilot's runner with Deviation 3's crash-recovery reader (deviations/dev3-standby: run.dev3.mjs, logio.dev3.mjs; prepared and tested for the pilot, never applied there), plus one change: in question-major mode a profile may list passes per source (passes_by_source), so Claude Haiku gets runs A, B and C and Gemma passes 1 and 2. The pilot's own files are unchanged",
  files: Object.fromEntries(files.map((f) => [f, fs.existsSync(path.join(ROOT, f)) ? sha(f) : "MISSING"])),
};
P.dryRun = "required before freezing: the mock dry run (validation-b3/harness/test/dry-run-validation.mjs, mock seed, local mock only) passes every check with the files whose hashes are listed in code.files";
P.budget.status = "unchanged from v2, NOT authorised: the paid run needs the user's separate go-ahead after freezing, and a key top-up by the user";

fs.writeFileSync(path.join(HERE, "frozen-parameters.draft-v3.json"), JSON.stringify(P, null, 1));
const missing = Object.entries(P.code.files).filter(([, h]) => h === "MISSING").map(([f]) => f);
console.log(`wrote validation-b3/frozen-parameters.draft-v3.json; ${Object.keys(P.code.files).length} code files hashed${missing.length ? `; MISSING: ${missing.join(", ")}` : ""}`);
