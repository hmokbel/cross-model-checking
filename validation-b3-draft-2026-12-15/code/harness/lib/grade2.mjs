// Grader v2 for the replication. It is validated before any replication data exists (validation/README.md).
// It is round 4's pinned grader (reliability-bench/grade.mjs, sha256 1fcea7b9...), whose types, tolerances and
// cleaning are unchanged, plus these changes:
//   1. LaTeX inline and display delimiters are stripped: \( \) \[ \] \displaystyle \left \right, and \frac12
//      is read as 1/2. (Round 4's amended reading, rule 2.)
//   2. Two values in one answer. For number questions (int, dec, frac), parenthesised asides are dropped first,
//      then the value after the last "=", "≈" or "\approx" is read: "2033.1 psi ≈ 138.344 atm" gives 138.344,
//      "129.9 mph = 58.070 m/s" gives 58.070, "a(9) = 7105" gives 7105. Round 4's pinned grader read the first
//      value.
//   3. Integer questions: "7.00" (a zero fraction) is 7. (Amended reading, rule 3.)
//   4. Fraction questions: an answer holding exactly one fraction a/b is that fraction. (Amended reading, rule 3.)
//   5. Python values (CRUXEval) are compared through a canonical-form table the caller supplies (setPycanon),
//      made by gen/pycanon2.py from the full set of answers. No file is looked up next to this module.
//   6. Option letters A-J (round 4 read A-E only); an answer with exactly one bracketed "(X)" reads as X.
//   grade(q, answer) -> true/false   same(q, a, b) -> true/false/null   norm(q, answer) -> comparable form or null
//   Self-test: node lib/grade2.mjs
let PYCANON = {};
export const setPycanon = (table) => { PYCANON = table || {}; };

export const clean = (s) => {
  if (s == null) return "";
  let t = String(s).replace(/^\s*ANSWER\s*:\s*/i, "").replace(/\*\*/g, "").replace(/`/g, "").trim();
  t = t.replace(/\\boxed\{([\s\S]*)\}/, "$1").replace(/\\(?:text|mathrm|textbf)\{([^{}]*)\}/g, "$1").replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, "$1/$2").replace(/\\[,;! ]/g, " ").replace(/\$/g, "").replace(/\\%/g, "%").trim();
  t = t.replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();
  // v2, change 1: LaTeX delimiters and sizing commands; \frac12.
  t = t.replace(/\\displaystyle|\\left|\\right/g, "").replace(/\\[()[\]]/g, " ").replace(/\\[dt]?frac(\d)(\d)/g, "$1/$2").replace(/\s+/g, " ").trim();
  return t.replace(/\.$/, "").trim();
};
export const answered = (s) => clean(s) !== "";

// v2, change 2: for number questions, the value after the last "=" or "≈", asides in brackets dropped first.
const lastValue = (s) => {
  let t = s, prev;
  do { prev = t; t = t.replace(/\([^()]*\)/g, " "); } while (t !== prev);
  if (!/=|≈|\\approx/.test(t)) return s;
  const v = t.split(/=|≈|\\approx/).pop().trim();
  return v || s;
};

const intOf = (s) => {
  const t = s.replace(/[,\s_]/g, "");
  if (/^-?\d+$/.test(t)) return BigInt(t).toString();
  const z = /^(-?\d+)\.0+$/.exec(t); // v2, change 3
  if (z) return BigInt(z[1]).toString();
  const toks = s.replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+/g);
  return toks && toks.length === 1 ? BigInt(toks[0]).toString() : null;
};
const numOf = (s) => {
  const m = s.replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};
const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
const fracCore = (s) => {
  const t = s.replace(/\s/g, "");
  let m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m) { const n = BigInt(m[1]), d = BigInt(m[2]); if (d === 0n) return null; const g = gcd(n, d) || 1n; return `${n / g}/${d / g}`; }
  if (/^-?\d+$/.test(t)) return `${BigInt(t)}/1`;
  m = /^(-?\d+)\.(\d+)$/.exec(t);
  if (m) { const d = 10n ** BigInt(m[2].length), n = BigInt(m[1] + m[2]); const g = gcd(n, d) || 1n; return `${n / g}/${d / g}`; }
  return null;
};
const fracOf = (s) => {
  const r = fracCore(s);
  if (r != null) return r;
  const f = s.match(/-?\d+\s*\/\s*\d+/g); // v2, change 4
  return f && f.length === 1 ? fracCore(f[0]) : null;
};
const baseOf = (s) => {
  const m = s.replace(/^0[xbo]/i, "").match(/[0-9A-Za-z]+/);
  return m ? m[0].toUpperCase().replace(/^0+(?=.)/, "") : null;
};

export function norm(q, raw) {
  if (q.type === "pyval") {
    if (raw == null || !String(raw).trim()) return null;
    const c = PYCANON[String(raw)];
    if (c === undefined) throw new Error(`no canonical form for ${JSON.stringify(raw)}: run gen/pycanon2.py on every answer first`);
    return c;
  }
  let s = clean(raw);
  if (!s) return null;
  // Fraction questions: an exact fraction stated anywhere wins over a decimal after "=" ("5/72 = 0.0694..." is 5/72).
  if (q.type === "frac") { const f = fracOf(s); if (f != null) return f; }
  if (q.type === "int" || q.type === "dec" || q.type === "frac") s = lastValue(s);
  switch (q.type) {
    case "int": return intOf(s);
    case "dec": { const x = numOf(s); return x == null ? null : x; }
    case "frac": return fracOf(s);
    case "list": return s.replace(/\s+/g, "");
    case "base": return baseOf(s);
    case "word": return s.toLowerCase().replace(/[^a-z]/g, "");
    case "letter": {
      // v2, change 6: option letters A-J (BBEH has up to J; round 4 read only A-E). In order: the whole answer is one
      // letter, "(C)" or "C."; exactly one bracketed "(X)" in the answer; then round 4's two rules, over A-J.
      const whole = /^\(?([A-Ja-j])\)?\.?$/.exec(s);
      if (whole) return whole[1].toUpperCase();
      const br = [...s.matchAll(/\(([A-J])\)/g)];
      if (br.length === 1) return br[0][1];
      const m = /^\(?([A-Ja-j1-5])\)?(?:[.):\s]|$)/.exec(s) || /\b(?:option|answer)\s*\(?([A-J])\b/i.exec(s);
      return m ? m[1].toUpperCase() : null;
    }
    case "time": { const m = /(\d{1,2}):(\d{2})\s*([ap]\.?m\.?)?/i.exec(s); if (!m) return null; let h = Number(m[1]); const ap = (m[3] || "").toLowerCase()[0]; if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0; return `${String(h % 24).padStart(2, "0")}:${m[2]}`; }
    case "str": return q.kind === "words" ? s.toLowerCase().replace(/\s+/g, " ") : s.replace(/\s+/g, " ");
    default: return s;
  }
}

const eq = (q, a, b) => (q.type === "dec" ? Math.abs(a - b) <= 1.01 * 10 ** -q.k : a === b);
const keyNorm = (q) => (q.type === "pyval" ? PYCANON[String(q.answer)] ?? (() => { throw new Error(`no canonical form for the key of ${q.id}`); })() : norm(q, q.answer));

export function grade(q, raw) {
  const a = norm(q, raw);
  if (a == null) return false;
  return eq(q, a, keyNorm(q));
}
export function same(q, x, y) {
  const a = norm(q, x), b = norm(q, y);
  if (a == null || b == null) return null;
  return eq(q, a, b);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = (q, a, want) => { const got = grade(q, a); if (got !== want) { console.log("FAIL", q.type, JSON.stringify(a), got, "want", want); process.exitCode = 1; } };
  // Round 4's pinned self-tests, unchanged: v2 must still pass every one.
  t({ type: "int", answer: "4335790871034" }, "4,335,790,871,034", true);
  t({ type: "int", answer: "42" }, "ANSWER: **42**", true);
  t({ type: "int", answer: "42" }, "41 or 42", false);
  t({ type: "dec", k: 2, answer: "611.02" }, "611.03 Ω", true);
  t({ type: "dec", k: 2, answer: "611.02" }, "611.04", false);
  t({ type: "frac", answer: "3/16" }, "6/32", true);
  t({ type: "frac", answer: "1/1" }, "1", true);
  t({ type: "frac", answer: "1/4" }, "0.25", true);
  t({ type: "list", answer: "[3, 7, 1]" }, "[3,7,1]", true);
  t({ type: "base", answer: "750FBE" }, "0x750fbe", true);
  t({ type: "word", answer: "Thursday" }, "thursday.", true);
  t({ type: "str", kind: "strings", answer: "NjmT" }, "njmt", false);
  t({ type: "str", kind: "words", answer: "eht esimorp" }, "Eht  esimorp", true);
  t({ type: "time", answer: "09:05" }, "9:05", true);
  t({ type: "time", answer: "21:05" }, "9:05 PM", true);
  t({ type: "time", answer: "00:10" }, "24:10", true);
  t({ type: "letter", answer: "B" }, "B", true);
  t({ type: "letter", answer: "B" }, "(B) the moon", true);
  t({ type: "letter", answer: "B" }, "Answer: C", false);
  t({ type: "dec", k: 2, answer: "164.99" }, "164.99\\ \\text{N·m}", true);
  t({ type: "frac", answer: "3/16" }, "\\frac{3}{16}", true);
  t({ type: "frac", answer: "3/16" }, "$\\dfrac{3}{16}$", true);
  t({ type: "int", answer: "5" }, "", false);
  t({ type: "int", answer: "5" }, null, false);
  // v2 changes.
  t({ type: "frac", answer: "1/2" }, "\\(\\frac{1}{2}\\)", true);
  t({ type: "frac", answer: "1/2" }, "\\(\\frac12\\)", true);
  t({ type: "frac", answer: "1/2" }, "\\[ \\displaystyle \\frac{1}{2} \\]", true);
  t({ type: "int", answer: "7" }, "7.00", true);
  t({ type: "int", answer: "7" }, "7.50", false);
  t({ type: "int", answer: "7105" }, "a(9)=7105", true);
  t({ type: "dec", k: 3, answer: "138.344" }, "2033.1 psi ≈ 138.344 atm", true);
  t({ type: "dec", k: 3, answer: "58.070" }, "129.9 mph = 58.070 m/s", true);
  t({ type: "dec", k: 3, answer: "58.070" }, "58.070 m/s (= 129.9 mph)", true);
  t({ type: "dec", k: 3, answer: "129.900" }, "129.9 mph = 58.070 m/s", false);
  t({ type: "frac", answer: "1/2" }, "The probability is \\(\\frac{1}{2}\\).", true);
  t({ type: "frac", answer: "1/2" }, "1/2 = 0.5", true);
  t({ type: "frac", answer: "1/2" }, "1/2 or 1/3", false);
  t({ type: "frac", answer: "5/72" }, "5/72 = 0.06944444444444445", true);
  t({ type: "frac", answer: "1/3" }, "2/6 = 1/3", true);
  t({ type: "frac", answer: "1/2" }, "0.5 = 1/2", true);
  t({ type: "letter", answer: "H" }, "(H)", true);
  t({ type: "letter", answer: "J" }, "J", true);
  t({ type: "letter", answer: "G" }, "The answer is (G) the tallest one", true);
  t({ type: "letter", answer: "C" }, "I think it is (C)", true);
  t({ type: "letter", answer: "I" }, "(I)", true);
  t({ type: "letter", answer: "F" }, "(E)", false);
  t({ type: "dec", k: 2, answer: "0.25" }, "P(X=2) = 0.25", true);
  setPycanon({ "'a'": "'a'", '"a"': "'a'", "{1: 2, 3: 4}": "{1:2,3:4}", "{3:4, 1:2}": "{1:2,3:4}" });
  t({ type: "pyval", answer: "'a'" }, '"a"', true);
  t({ type: "pyval", answer: "{1: 2, 3: 4}" }, "{3:4, 1:2}", true);
  if (same({ type: "int" }, "", "5") !== null) { console.log("FAIL: an empty answer must not compare"); process.exitCode = 1; }
  if (same({ type: "dec", k: 2 }, "1.00", "1.01") !== true) { console.log("FAIL: one unit apart should agree"); process.exitCode = 1; }
  console.log(process.exitCode ? "grade2.mjs: FAILED" : "grade2.mjs: all self-tests pass (round 4's pinned tests and the v2 tests)");
}
