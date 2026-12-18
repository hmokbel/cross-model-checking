// Draws the validation questions with the pilot's generator (gen/hard.mjs, unchanged) and relabels them for the
// validation. Reads the local copies of the two datasets; no model call, no download, nothing spent.
//   node validation-b3/draw.mjs <seed> <run-dir> [--mix omni=162,bbeh=3038]
//     -> <run-dir>/questions/validation.json         the questions, V0001 first, in the fixed run order
//        <run-dir>/questions/validation-order.json   the order, the strata and the generator's report
//        <run-dir>/questions/used-in-validation.json every item drawn (to exclude from any later set)
//        <run-dir>/questions/MANIFEST.json           sha256 of each file, the seed, the exclusion files, the checks
// The generator is the pilot's: the same eligibility rule, the same stratified seeded order, and the exclusion of every
// item in data/exclude-*.json (round 4 and the pilot). Its random streams are named "<seed>/pilot/..." inside
// gen/hard.mjs; that name is part of the unchanged generator, and the seed makes the draw new.
// The plan's seed is refused until the plan is frozen (validation-b3/frozen-parameters.json, with its sha256 recorded
// in validation-b3/harness/FROZEN.md). The dry run uses a mock seed.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, "..");
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const pos = []; for (let i = 0; i < args.length; i++) { if (args[i].startsWith("--")) { i++; continue; } pos.push(args[i]); }
const [seed, runArg] = pos;
if (!seed || !runArg) { console.error("usage: node validation-b3/draw.mjs <seed> <run-dir> [--mix omni=162,bbeh=3038]"); process.exit(2); }
const PLAN_SEED = "validation-b3-haiku-20261215", PLAN_MIX = "omni=162,bbeh=3038", MIX = opt("mix", PLAN_MIX);
const RUN = path.resolve(runArg), QDIR = path.join(RUN, "questions");
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

if (seed === PLAN_SEED) {
  const fp = path.join(HERE, "frozen-parameters.json"), rec = path.join(HERE, "harness", "FROZEN.md");
  if (!fs.existsSync(fp) || !fs.existsSync(rec) || !fs.readFileSync(rec, "utf8").includes(sha(fp))) { console.error("STOP: the plan's seed is used only after the plan is frozen (validation-b3/frozen-parameters.json, its sha256 recorded in validation-b3/harness/FROZEN.md). Nothing was drawn."); process.exit(5); }
  if (MIX !== PLAN_MIX) { console.error(`STOP: with the plan's seed the mix is the plan's (${PLAN_MIX}). Nothing was drawn.`); process.exit(5); }
}
if (fs.existsSync(path.join(QDIR, "validation.json"))) { console.error(`STOP: ${path.join(QDIR, "validation.json")} already exists; a draw never replaces an earlier one. Nothing was drawn.`); process.exit(2); }

// 1. The pilot's generator, unchanged, into a scratch folder inside the run directory.
const tmp = path.join(RUN, ".draw-scratch");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const g = spawnSync("node", ["gen/hard.mjs", seed, tmp, "--mix", MIX], { cwd: ROOT, encoding: "utf8" });
if (g.status !== 0) { console.error(`STOP: gen/hard.mjs failed (exit ${g.status}): ${(g.stderr || g.stdout).trim().slice(0, 400)}`); process.exit(3); }
const P = J(path.join(tmp, "pilot.json")), O = J(path.join(tmp, "pilot-order.json")), Used = J(path.join(tmp, "used-in-pilot.json"));

// 2. Relabel: V0001 onward in the run order; marked as validation questions, not pilot ones.
const must = (c, m) => { if (!c) { console.error("STOP: " + m); process.exit(4); } };
must(O.order.length === P.length && O.order.every((id, i) => id === P[i].id), "the generator's order does not match its question file");
const idOf = new Map(P.map((q, i) => [q.id, `V${String(i + 1).padStart(4, "0")}`]));
const qs = P.map(({ id, pilot, ...rest }) => ({ id: idOf.get(id), validation: true, ...rest }));
const order = { seed, mix: MIX, generator: "gen/hard.mjs (the pilot's generator, unchanged)", generator_sha256: sha(path.join(ROOT, "gen/hard.mjs")),
  note: "The fixed run order: V0001 first. Strata are source x sub-group (BIG-Bench Extra Hard task, Omni-MATH difficulty); each stratum is shuffled with the seed and dealt round-robin across strata; the two sources are interleaved at the planned ratio.",
  order: O.order.map((id) => idOf.get(id)), strata: O.strata, report: O.report };
const used = { note: "Items drawn for the Haiku validation (pre-registration v3). Exclude them from any later confirmatory set (copy this file to data/exclude-validation.json after the run).", seed,
  items: { validation: Used.items.pilot.map((x) => ({ dataset: x.dataset, index: x.index, id: idOf.get(x.id) })) } };

// 3. Checks: no item used before; no item drawn twice; every id unique.
const excl = new Map();
const dataDir = path.join(ROOT, "data");
for (const f of fs.readdirSync(dataDir).filter((x) => /^exclude-.*\.json$/.test(x))) {
  const j = J(path.join(dataDir, f));
  for (const [name, list] of Object.entries(j.round4 || j.items || {})) for (const x of list) excl.set(`${x.dataset ?? name}|${x.source_index ?? x.index}`, f);
}
const keys = qs.map((q) => `${q.dataset}|${q.source_index}`);
const reused = keys.filter((k) => excl.has(k));
must(reused.length === 0, `${reused.length} drawn item(s) were used before: ${reused.slice(0, 5).join(", ")}`);
must(new Set(keys).size === keys.length, "an item was drawn twice");
must(new Set(qs.map((q) => q.id)).size === qs.length, "duplicate ids");

// 4. Write, with a manifest.
fs.mkdirSync(QDIR, { recursive: true });
const files = { "validation.json": qs, "validation-order.json": order, "used-in-validation.json": used };
for (const [f, v] of Object.entries(files)) fs.writeFileSync(path.join(QDIR, f), JSON.stringify(v, null, 1));
const bySource = qs.reduce((m, q) => ((m[q.domain] = (m[q.domain] || 0) + 1), m), {});
const manifest = { made_at: new Date().toISOString(), seed, plan_seed: seed === PLAN_SEED, mix: MIX, questions: qs.length, by_source: bySource,
  files: Object.fromEntries(Object.keys(files).map((f) => [f, sha(path.join(QDIR, f))])),
  generator_sha256: order.generator_sha256, draw_script_sha256: sha(new URL(import.meta.url).pathname),
  exclusion_files: Object.fromEntries(fs.readdirSync(dataDir).filter((x) => /^exclude-.*\.json$/.test(x)).map((f) => [f, sha(path.join(dataDir, f))])),
  checks: { items_used_before: reused.length, drawn_twice: 0, order_matches_questions: true } };
fs.writeFileSync(path.join(QDIR, "MANIFEST.json"), JSON.stringify(manifest, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${qs.length} validation questions drawn, seed ${seed}${seed === PLAN_SEED ? " (the plan's)" : " (not the plan's)"}: ${JSON.stringify(bySource)}; none used before (${excl.size} excluded items in ${Object.keys(manifest.exclusion_files).length} files); validation.json sha256 ${manifest.files["validation.json"].slice(0, 12)}`);
