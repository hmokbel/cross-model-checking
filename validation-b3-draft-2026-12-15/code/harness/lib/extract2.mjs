// Extraction v2 for the replication. It always reads the FULL reply; the raw log keeps every reply whole,
// and nothing is read from a stored tail.
// The order is round 4's (reliability-bench/extract.mjs, sha256 6aa42d45...): the last ANSWER line, the last
// \boxed{...}, the last **bold** value, a reply that is one short line, then the value after the last "=" or
// "≈" in the final display-math block. Three fixes, taken from formats round 4 could not read (round 4's
// amended reading, rule 1, plus two from the format scan):
//   - An ANSWER line needs a value on the same line, and may be bold around the label ("**Answer**: x", "**Answer:** x").
//     Round 4 missed "**Answer**: ['utopia']".
//   - (continued) An ANSWER line needs a value on the same line. Round 4's "ANSWER:\s*" crossed a line break and captured
//     "$$" or "**" after "### Final Answer:".
//   - An "Answer"/"Final Answer" label with the value below it (next line, code block or math block), and a
//     reply ending with a code block, are read (round 4 left these unreadable or read an earlier value).
//   - A "Final Answer" heading with the value on the next line is read (round 4 read "Final Answer" itself, or an
//     earlier value, for "**Final Answer**\n202").
//   - The echoed placeholder "<just the answer>" from the instruction is not a value.
//   - Bold text that is a heading is skipped: it contains "answer", ends with ":", or starts "Step/Part/Case <n>".
//     Round 4 read "Step 1: Analyze the Recurrence" as 1.
//   extract(text) -> { answer, from }
const lastBoxed = (t) => {
  const i = t.lastIndexOf("\\boxed{");
  if (i < 0) return null;
  let depth = 0;
  const j = i + 7;
  for (let k = j; k < t.length; k++) { if (t[k] === "{") depth++; else if (t[k] === "}") { if (depth === 0) return t.slice(j, k).trim() || null; depth--; } }
  return null;
};
// A value is anything left once formatting marks are removed ($$, **, LaTeX commands and delimiters), so
// answers made only of punctuation ([], '', ',,,?') still count; "$$" and "**" alone do not.
const hasValue = (s) => String(s).replace(/\\[a-z]+/gi, "").replace(/\\[()[\]]/g, "").replace(/\*+|\$/g, "").trim() !== "";
const PLACEHOLDER = /^<?\s*just the answer\s*>?$/i;
const isHeading = (v) => /answer/i.test(v) || /:$/.test(v) || /^(step|part|case)\s*\d/i.test(v);

// The paid arms are asked for a CONFIDENCE line after the ANSWER line; a reply that puts both on one line
// ("ANSWER: 42, CONFIDENCE: 90") has the confidence part dropped from the answer.
const noConfidence = (v) => v.replace(/[\s,;|(]*\**\s*CONFIDENCE\s*:.*$/i, "").trim();

export function extract(text) {
  const t = String(text ?? "");
  const a = [...t.matchAll(/ANSWER\**\s*:\**[ \t]*([^\n]+)/gi)].map((m) => noConfidence(m[1].trim())).filter((v) => hasValue(v) && !PLACEHOLDER.test(v.replace(/\*\*/g, "").trim())).pop();
  if (a) return { answer: a, from: "ANSWER line" };
  // An "Answer" or "Final Answer" label on a line of its own (bold, ### or plain), with the value below it:
  // the next line ("**Final Answer**\n202"), a code block ("**Answer:**\n```python\n1\n```"), or a math block
  // ("### Final Answer\n\n$$\n540\n$$", the value after its last "="). Only the last such label counts.
  // A line holding \boxed{} is left to the \boxed{} rule ("The exact value of a(9) is \boxed{7105}." is 7105).
  // A lead-in sentence ("The exact value of a(15) is:") introduces the answer instead of stating it: skipped.
  const lab = [...t.matchAll(/(?:^|\n)[ \t#*]*(?:final )?answer[ \t*:]*\n/gi)].pop();
  // If a \boxed{} comes after the label, the reply's last statement is that box: left to the \boxed{} rule.
  if (lab && !t.slice(lab.index).includes("\\boxed{")) {
    const rest = t.slice(lab.index + lab[0].length).replace(/^(?:[ \t]*\n)*[ \t]*/, "");
    const code = /^```[^\n]*\n([\s\S]*?)\n?[ \t]*```/.exec(rest), math = /^(?:\$\$|\\\[)([\s\S]*?)(?:\$\$|\\\])/.exec(rest);
    let v = null;
    if (code) v = code[1].trim();
    else if (math) v = math[1].trim().split(/=|\\approx|≈/).pop().trim();
    else { const line = noConfidence(rest.split("\n")[0].trim()); if (!/:\s*$/.test(line) && !line.includes("\\boxed{")) v = line; }
    if (v && hasValue(v) && v.length <= 120 && !v.includes("\\boxed{")) return { answer: v, from: code ? "Answer label, code block below" : math ? "Answer label, math block below" : "Answer label, next line" };
  }
  // A reply that ends with a code block ends with its answer: "The program prints:\n```\n250\n```".
  const endCode = /```[^\n]*\n([\s\S]*?)\n?[ \t]*```\s*$/.exec(t);
  if (endCode && endCode[1].trim() && endCode[1].trim().length <= 120 && hasValue(endCode[1])) return { answer: endCode[1].trim(), from: "final code block" };
  const bx = lastBoxed(t);
  if (bx) return { answer: bx, from: "boxed" };
  const b = [...t.matchAll(/\*\*([^*\n]{1,80})\*\*/g)].map((m) => m[1].trim().replace(/\.$/, "")).filter((v) => !isHeading(v) && hasValue(v)).pop();
  if (b) return { answer: b, from: "bold" };
  // A one-line reply is the answer, unless it is an ANSWER label with no value (that's no answer).
  const s = noConfidence(t.trim());
  if (s && !s.includes("\n") && s.length <= 120 && !PLACEHOLDER.test(s) && !/ANSWER\s*:/i.test(s)) return { answer: s, from: "whole reply" };
  const m = [...t.matchAll(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g)].pop();
  if (m) { const v = (m[1] ?? m[2]).trim().split(/=|\\approx|≈/).pop().trim(); if (v && v.length <= 80) return { answer: v, from: "math block" }; }
  return { answer: null, from: "no answer" };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = (text, want) => { const got = extract(text).answer; if (got !== want) { console.log("FAIL", JSON.stringify(text.slice(-60)), "->", JSON.stringify(got), "want", JSON.stringify(want)); process.exitCode = 1; } };
  t("work\nANSWER: 42", "42");
  t("work\nANSWER: 41\nmore\nANSWER: 42", "42");
  t("### Final Answer:\n\n$$\n\\boxed{5.76}\n$$", "5.76");
  t("**Final Answer:**\n\n$$\n\\boxed{12}\n$$", "12");
  t("so\nANSWER: <just the answer>", null);
  t("x = 3\nANSWER: 3\nANSWER: <just the answer>", "3");
  t("**Step 1: Analyze the Recurrence**\nworking that was cut off", null);
  t("**Step 1: Analyze**\n... **17**", "17");
  t("The total is \\boxed{\\frac{3}{4}}.", "\\frac{3}{4}");
  t("42", "42");
  t("Long\nwork\n$$x = 7$$", "7");
  t("", null);
  t("work\nANSWER: 42\nCONFIDENCE: 90", "42");
  t("work\nANSWER: 42, CONFIDENCE: 90", "42");
  t("work\nANSWER: **42** (CONFIDENCE: 90)", "**42**");
  t("ANSWER: CONFIDENCE: 80", null);
  t("ANSWER: []", "[]");
  t("**Sorting**:\n   - done.\n\n**Answer**: `['utopia']`", "`['utopia']`");
  t("**Answer:** 1/2", "1/2");
  t("work\n\n**Final Answer**  \n202", "202");
  t("so 10^4 - 10 = 9990\n\n**Final Answer**  \n4", "4");
  t("### Final Answer\n\n42", "42");
  t("### Final Answer:\n\nThe exact value of $ a(9) $ is \\boxed{7105}.", "7105");
  t("count.\n\n**Answer:**  \n```python\n1\n```", "1");
  t("### Final Answer\n\n$$\n56^{39} \\equiv 69 \\pmod{71}\n$$\n\nThus the remainder is:\n\n$$\n\\boxed{69}\n$$", "69");
  t("**Answer:**  \n```  \n56\n```", "56");
  t("**Answer:**  \nERIYppAs.RedNow", "ERIYppAs.RedNow");
  t("It prints the two numbers separated by a space:\n\n```\n5 5\n```\n", "5 5");
  t("The program prints:\n```\n250\n```", "250");
  t("a **bold** word\n\n### Final Answer\n\n$$\n540\n$$", "540");
  t("Here is the code:\n```python\nprint(1)\n```\nIt prints 1.\n\nANSWER: 1", "1");
  t("### Final Answer\n\nThe exact value of $ a(15) $ is:\n\n$$\n\\boxed{1033430}\n$$", "1033430");
  t("### **Final Answer**\n\nRounded to **two decimal places**, the output torque is:\n\n$$\n\\boxed{437.89}\n$$", "437.89");
  t("### Final Answer:\n\n$$\n\\boxed{8}\n$$", "8");
  t("**Final Answer**:\n\n$$\\boxed{9}$$", "9");
  t("ANSWER: ''", "''");
  t("### Final Answer:\n\n$$\n\\boxed{7}\n$$", "7");
  console.log(process.exitCode ? "extract2.mjs: FAILED" : "extract2.mjs: all self-tests pass");
}
