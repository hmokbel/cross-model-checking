// Reads the final answer out of a model's reply. Same rules for every source; decided on pilot data.
// Order: the last "ANSWER:" line; the last \boxed{...}; the last **bold** value; a reply that is one short
// line; the value after the last "=" or "≈" in the final display-math block. Otherwise: no answer.
const lastBoxed = (t) => {
  const i = t.lastIndexOf("\\boxed{");
  if (i < 0) return null;
  let depth = 0, j = i + 7;
  for (let k = j; k < t.length; k++) { if (t[k] === "{") depth++; else if (t[k] === "}") { if (depth === 0) return t.slice(j, k).trim() || null; depth--; } }
  return null;
};
export function extract(text) {
  const a = [...text.matchAll(/ANSWER:\s*(.+)/gi)].pop();
  if (a) return { answer: a[1].trim(), from: "ANSWER line" };
  const bx = lastBoxed(text);
  if (bx) return { answer: bx, from: "boxed" };
  const b = [...text.matchAll(/\*\*([^*\n]{1,80})\*\*/g)].pop();
  if (b) return { answer: b[1].trim().replace(/\.$/, ""), from: "bold" };
  const t = text.trim();
  if (t && !t.includes("\n") && t.length <= 120) return { answer: t, from: "whole reply" };
  const m = [...text.matchAll(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g)].pop();
  if (m) { const v = (m[1] ?? m[2]).trim().split(/=|\\approx|≈/).pop().trim(); if (v && v.length <= 80) return { answer: v, from: "math block" }; }
  return { answer: null, from: "no answer" };
}
