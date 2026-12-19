// Freezes pre-registration v3 of the Haiku validation. No model call; nothing spent. Run once:
//   node validation-b3/freeze.mjs
// 1. Checks that every code file still has the sha256 recorded in frozen-parameters.draft-v3.json, which is the code
//    the final mock dry run passed with. If any differs, it stops and freezes nothing.
// 2. Writes validation-b3/frozen-parameters.json: the draft-v3 parameters with only `status`, `frozen_at` and
//    `approval` added or changed.
// 3. Writes validation-b3/harness/FROZEN.md: the user's approval, and the sha256 of the plan (PREREG-DRAFT-v3.md, frozen
//    exactly as reviewed), the parameters, every code file and the planning records, in `shasum -a 256 -c` form.
// Later steps append to FROZEN.md, each before any model call: the drawn questions, the frozen dry run, addenda.
// It refuses to run if frozen-parameters.json or FROZEN.md already exists: a freeze is never repeated or replaced.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, "..");
const sha = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex");
const FP = path.join(HERE, "frozen-parameters.json"), REC = path.join(HERE, "harness", "FROZEN.md");
if (fs.existsSync(FP) || fs.existsSync(REC)) { console.error("STOP: already frozen (frozen-parameters.json or harness/FROZEN.md exists). Nothing was changed."); process.exit(2); }
const D = JSON.parse(fs.readFileSync(path.join(HERE, "frozen-parameters.draft-v3.json"), "utf8"));
const changed = Object.entries(D.code.files).filter(([f, h]) => !fs.existsSync(path.join(ROOT, f)) || sha(f) !== h).map(([f]) => f);
if (changed.length) { console.error(`STOP: ${changed.length} code file(s) differ from the hashes the final dry run passed with: ${changed.join(", ")}. Nothing was frozen.`); process.exit(3); }

const at = new Date().toISOString();
const approval = {
  user_words: [
    "Approved. Freeze v3, draw the 3,200 questions, record all hashes and complete the final frozen dry run. Preserve all previous results.",
    "No paid API calls or additional spending authorised yet.",
  ],
  covers: "freezing, the question draw and the frozen mock dry run, all at zero cost. It does NOT approve the paid run, which needs the user's separate go-ahead and a key top-up by the user",
};
const F = { ...D, status: `FROZEN ${at}: pre-registration v3, approved for freezing by the user; no paid run is approved`, frozen_at: at, approval };
fs.writeFileSync(FP, JSON.stringify(F, null, 1));

const plan = ["validation-b3/PREREG-DRAFT-v3.md", "validation-b3/frozen-parameters.json", "validation-b3/frozen-parameters.draft-v3.json"];
const planning = ["validation-b3/prep.json", "validation-b3/prep-v2.json", "validation-b3/prep-v3.json", "validation-b3/prep-v3-verdicts.json", "validation-b3/prep.mjs", "validation-b3/prep-v2.mjs", "validation-b3/prep-v3.mjs", "validation-b3/prep-v3-verdicts.mjs", "validation-b3/params-v3.mjs", "validation-b3/freeze.mjs"];
const block = (files) => ["```", ...files.map((f) => `${sha(f)}  ${f}`), "```"].join("\n");
const L = [
  "# FROZEN: the Haiku validation, pre-registration v3", "",
  `**Frozen at ${at}**, before the questions were drawn and before any model call of this study.`, "",
  "**The user's approval, in their words:**",
  ...approval.user_words.map((w) => `> ${w}`), "",
  `**What it covers:** ${approval.covers}. The runner refuses any non-local provider without \`harness/APPROVED.json\`, which only that separate go-ahead creates.`, "",
  "**How to check.** Every block below is in `shasum -a 256 -c` form, with paths from the `replication` folder:",
  "`cd ~/replication && sed -n '/^```$/,/^```$/p' validation-b3/harness/FROZEN.md | grep -v '```' | shasum -a 256 -c`", "",
  "## 1. The plan and the parameters", "",
  block(plan), "",
  "- `PREREG-DRAFT-v3.md` is frozen exactly as reviewed, so its status line still reads \"DRAFT v3\".",
  "- `frozen-parameters.json` is `frozen-parameters.draft-v3.json` with only `status`, `frozen_at` and `approval` added or changed.", "",
  "## 2. The code", "",
  "The same files, byte for byte, that passed the final mock dry run before freezing (32 of 32 checks):", "",
  block(Object.keys(D.code.files)), "",
  "## 3. Planning records (provenance; not used by the run or the analysis)", "",
  block(planning), "",
];
fs.mkdirSync(path.dirname(REC), { recursive: true });
fs.writeFileSync(REC, L.join("\n") + "\n");
console.log(`frozen at ${at}: frozen-parameters.json sha256 ${sha("validation-b3/frozen-parameters.json").slice(0, 12)}; ${plan.length + Object.keys(D.code.files).length + planning.length} files recorded in validation-b3/harness/FROZEN.md`);
