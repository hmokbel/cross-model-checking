// Recomputes the validation's headline result from the public answer files, with the frozen grader.
// Usage (from the repository root): node scripts/check-headline.mjs
// Expected: 4655 answers, 1333 wrong, self-check fixed 188 and broke 32 -> net +3.35, broken 0.69 per 100.
import fs from "fs";
const ROOT = new URL("..", import.meta.url).pathname;
const { grade, same, norm } = await import(ROOT + "validation-b3-draft-2026-12-15/code/harness/lib/grade2.mjs");
const Q = JSON.parse(fs.readFileSync(ROOT + "validation-b3-draft-2026-12-15/questions/validation.json"));
const load = (src, pass) => JSON.parse(fs.readFileSync(`${ROOT}validation-b3-2026-12-18/answers/${src}/validation-pass${pass}.json`)).answers;
const haiku = [1, 2].map((p) => load("claude-haiku-5.5@anthropic", p)), gemma = load("gemma-4-31b@deepinfra", 1);
const readable = (q, a) => { if (!a || a.answer == null) return null; try { if (norm(q, a.answer) == null) return null; } catch { return null; } return a.answer; };
let n = 0, wrong = 0, fixed = 0, broken = 0;
for (const q of Q) {
  const g = readable(q, gemma[q.id]);
  for (const [i, j] of [[0, 1], [1, 0]]) {            // each Claude run takes a turn as the first answer
    const first = readable(q, haiku[i][q.id]), second = readable(q, haiku[j][q.id]);
    if (first == null) continue;                       // an unreadable first answer cannot be corrected
    n++; const ok = grade(q, first); if (!ok) wrong++;
    if (second != null && same(q, first, second) === false && g != null && same(q, second, g) === true) {
      if (!ok && grade(q, second)) fixed++; else if (ok && !grade(q, second)) broken++;
    }
  }
}
const per100 = (x) => (100 * x / n).toFixed(2);
console.log(`answers ${n}, wrong before any check ${wrong} (${(100 * wrong / n).toFixed(1)}%)`);
console.log(`self-check: fixed ${fixed}, broke ${broken} -> net ${per100(fixed - broken)} per 100, broken ${per100(broken)} per 100`);
