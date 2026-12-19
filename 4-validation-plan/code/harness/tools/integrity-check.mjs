// Integrity check of the pilot's saved data (run at each milestone and at the end). Reads files only; no model call; no
// correctness is computed.
//   node tools/integrity-check.mjs <run-dir> [profile, default validation-b3]   -> prints a summary; exit 1 on any mismatch
// Checks, for every source-pass:
//   A. every saved answer (answered, no answer, or no verdict) has its complete raw record: a start record (the request)
//      and an end record with the same uid, a matching outcome, and the same generation id as the answer;
//   B. every complete raw response with an answer (end record: ok / no answer / no verdict) is in the answers file,
//      under its uid. A second complete response for a question already answered is listed as a duplicate (a
//      re-ask after an abandoned or lost attempt), not as missing;
//   C. no raw .jsonl.gz is damaged in a way that loses a completed attempt (A covers it: a lost end record shows as a
//      saved answer without one); damaged records are counted;
//   D. the questions complete for every source form the order's first questions, plus at most the in-flight window
//      (max_questions_in_flight - 1) while the run is going; at the end, questions-complete.json must be exactly a
//      prefix of the order.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import readline from "node:readline";

// The raw logs are read as a stream, line by line, keeping only the fields checked here. lib/logio.mjs's readGz turns
// the whole decompressed file into one string, and a log past V8's largest string (536,870,888 characters; the
// gpt-oss-20b and qwen3-32b logs passed it near question 100) then reads as empty. A final member still being written
// while the run goes on ends the stream early: it is counted as `cut`, and the records before it are kept.
const KEEP = ["type", "uid", "id", "outcome", "gen_id", "at"];
async function readRaw(file) {
  const out = []; out.truncated = 0; out.cut = 0;
  if (!fs.existsSync(file)) return out;
  const rl = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()), crlfDelay: Infinity });
  let last = null;
  try {
    for await (const line of rl) {
      if (!line) continue;
      if (last != null) out.truncated++; // an unparsable line that wasn't the last one
      try { const r = JSON.parse(line); out.push(Object.fromEntries(KEEP.filter((k) => k in r).map((k) => [k, r[k]]))); last = null; } catch { last = line; }
    }
  } catch { out.cut++; }
  if (last != null) out.cut++; // an unparsable last line: the end of a member cut while being written
  return out;
}

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.join(HERE, "..");
const RUN = path.resolve(ROOT, process.argv[2] || "runs/pilot");
// VALIDATION HARNESS COPY: the profile is an argument (default validation-b3), with passes per source.
const PROFILE = process.argv[3] || "validation-b3";
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "config/sources.json"), "utf8")), P = C.profiles[PROFILE];
const SETN = P.sets[0], passesOf = (s) => P.passes_by_source?.[s] ?? P.passes;
const order = JSON.parse(fs.readFileSync(path.join(RUN, P.question_major.order_file), "utf8")).order;
const problems = [], notes = [];
let answers = 0, ends = 0, damaged = 0, cutNow = 0, dup = 0, saving = 0;
const NOW = Date.now();
const answeredBy = {};
for (const s of P.sources) for (const k of passesOf(s)) {
  const f = [`${SETN}-pass${k}.json`, `${SETN}-pass${k}.json.partial`].map((x) => path.join(RUN, "results", s, x)).find((x) => fs.existsSync(x));
  const rawF = path.join(RUN, "raw", s, `${SETN}-pass${k}.jsonl.gz`);
  if (!f) { if (fs.existsSync(rawF)) problems.push(`${s} p${k}: raw log but no answers file`); continue; }
  const j = JSON.parse(fs.readFileSync(f, "utf8")), R = await readRaw(rawF);
  damaged += R.truncated; cutNow += R.cut;
  // Read again after the raw log: an end record written after the first read has its answer saved a moment later.
  const j2 = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : j;
  const starts = new Set(R.filter((r) => r.type === "start").map((r) => r.uid)), firsts = new Map(R.filter((r) => r.type === "first").map((r) => [r.uid, r]));
  const E = R.filter((r) => r.type === "end"), endBy = new Map(E.map((r) => [r.uid, r]));
  for (const [id, a] of Object.entries(j.answers)) {
    (answeredBy[id] ||= new Set()).add(`${s}|${k}`);
    if (a.from === "unavailable") continue;
    answers++;
    const uid = a.raw?.uid, e = endBy.get(uid);
    if (!uid || !e) { problems.push(`A ${s} p${k} ${id}: saved answer without its raw end record (uid ${uid})`); continue; }
    if (!starts.has(uid)) problems.push(`A ${s} p${k} ${id}: no raw start record (request) for ${uid}`);
    if (!["ok", "no answer", "no verdict"].includes(e.outcome)) problems.push(`A ${s} p${k} ${id}: raw outcome is "${e.outcome}"`);
    if ((a.gen_id ?? null) !== (e.gen_id ?? null)) problems.push(`A ${s} p${k} ${id}: generation id differs (answer ${a.gen_id}, raw ${e.gen_id})`);
    const fr = firsts.get(uid); if (fr && fr.gen_id && e.gen_id && fr.gen_id !== e.gen_id) problems.push(`A ${s} p${k} ${id}: first and end records name different generations`);
  }
  // A program-checker reply saved before its program ran must have its end record, or be answered (recovered).
  for (const r of R.filter((x) => x.type === "reply")) if (!endBy.has(r.uid) && !j.answers[r.id]) problems.push(`B ${s} p${k} ${r.id}: a saved program-checker reply (uid ${r.uid}) has no end record and no answer`);
  for (const e of E.filter((r) => ["ok", "no answer", "no verdict"].includes(r.outcome))) {
    ends++;
    const a = j2.answers[e.id];
    if (!a && NOW - Date.parse(e.at) < 120_000) { saving++; continue; } // written in the last 2 minutes: being saved
    if (!a) problems.push(`B ${s} p${k} ${e.id}: complete raw response (uid ${e.uid}) not in the answers file`);
    else if (a.raw?.uid !== e.uid) { dup++; notes.push(`${s} p${k} ${e.id}: an extra complete response ${e.uid} (the saved one is ${a.raw?.uid})`); }
  }
}
// D. completed questions and the order.
const all = P.sources.flatMap((s) => passesOf(s).map((k) => `${s}|${k}`));
const complete = order.filter((id) => all.every((x) => answeredBy[id]?.has(x)));
const lastIdx = complete.length ? Math.max(...complete.map((id) => order.indexOf(id))) : -1;
const prefixLen = (() => { let n = 0; while (n < order.length && complete.includes(order[n])) n++; return n; })();
const outside = complete.length - prefixLen, W = P.question_major.max_questions_in_flight;
const qcF = path.join(RUN, "questions-complete.json");
const ended = fs.existsSync(path.join(RUN, "run.log")) && (() => { const L = fs.readFileSync(path.join(RUN, "run.log"), "utf8").split("\n"); const i = L.map((l, n) => (/run starts/.test(l) ? n : -1)).filter((n) => n >= 0).pop() ?? -1; return L.slice(i + 1).some((l) => /run ends/.test(l)); })();
if (ended && fs.existsSync(qcF)) {
  const qc = JSON.parse(fs.readFileSync(qcF, "utf8"));
  if (!qc.complete.every((id, i) => id === order[i])) problems.push("D questions-complete.json is not exactly a prefix of the order");
  if (qc.complete.length !== complete.length) problems.push(`D questions-complete.json lists ${qc.complete.length}, the answers files show ${complete.length}`);
} else if (outside > W - 1) problems.push(`D ${outside} complete questions lie beyond the order's complete prefix (${prefixLen}); at most ${W - 1} may, while running`);
console.log(`integrity ${problems.length ? "PROBLEMS" : "OK"} at ${new Date().toISOString()}: ${answers} saved answers, ${ends} complete raw responses, ${dup} extra complete responses (re-asks), ${damaged} damaged raw records, ${cutNow} final member(s) mid-write, ${saving} response(s) from the last 2 min still being saved; ${complete.length} questions complete for every source (the first ${prefixLen} of the order, plus ${outside} in the in-flight window)${ended ? "; run ended" : ""}`);
for (const p of problems.slice(0, 40)) console.log("  " + p);
if (notes.length) console.log(`  notes: ${notes.slice(0, 10).join("; ")}${notes.length > 10 ? ` (+${notes.length - 10} more)` : ""}`);
process.exit(problems.length ? 1 : 0);
