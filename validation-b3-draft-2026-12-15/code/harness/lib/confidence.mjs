// The paid arms' stated confidence: the number on the last "CONFIDENCE:" line of the FULL reply, 0 to 100.
// "CONFIDENCE: 90", "CONFIDENCE: **85%**", "Confidence: 72.5" all read; anything else, or a value outside 0-100,
// is null (no stated confidence).
export function confidence(text) {
  const m = [...String(text ?? "").matchAll(/CONFIDENCE\s*:\s*\**\s*(\d{1,3}(?:\.\d+)?)\s*%?/gi)].pop();
  if (!m) return null;
  const v = Number(m[1]);
  return v >= 0 && v <= 100 ? v : null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t = (s, want) => { const got = confidence(s); if (got !== want) { console.log("FAIL", JSON.stringify(s), got, "want", want); process.exitCode = 1; } };
  t("ANSWER: 42\nCONFIDENCE: 90", 90);
  t("ANSWER: 42\nCONFIDENCE: **85%**", 85);
  t("Confidence: 72.5", 72.5);
  t("ANSWER: 42, CONFIDENCE: 60", 60);
  t("CONFIDENCE: 30\nlater\nCONFIDENCE: 95", 95);
  t("CONFIDENCE: 150", null);
  t("ANSWER: 42", null);
  t("CONFIDENCE: high", null);
  console.log(process.exitCode ? "confidence.mjs: FAILED" : "confidence.mjs: all self-tests pass");
}
