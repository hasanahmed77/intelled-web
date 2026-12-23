/**
 * Text students read must be written for people. Shared by the per-subject text-style tests
 * (e.g. content/ial-physics/lib/text-style.test.ts): call `textStyleProblem` on every string in a
 * generated question (`readableStrings`). Inside \( … \) LaTeX anything goes.
 */
const E_NOTATION = /\d(?:\.\d+)?e[-+−]?\d/i;
const CARET = /10\^(?!\{)/;
/** A hyphen used as a minus sign: before a digit, at the start or after a space, "(", "=", "×", "÷" or "+". */
const HYPHEN_MINUS = /(^|[\s(=×÷+])-(?=\d|\.\d)/;
/** Two full stops that aren't an ellipsis ("p.d.." from a sentence that ends in an abbreviation). */
const DOUBLE_STOP = /(?<!\.)\.\.(?!\.)/;

function around(text: string, at: number): string {
  return text.slice(Math.max(0, at - 12), at + 10);
}

/** The first problem in one string, or null. */
export function textStyleProblem(text: string): string | null {
  // LaTeX is blanked out (same length, so positions still point into the text): anything goes inside \( … \)
  const plain = text.replace(/\\\(.*?\\\)/g, (m) => m.replace(/[^ ]/g, "x"));
  if (E_NOTATION.test(plain)) return `e-notation: ${around(text, plain.search(E_NOTATION))}`;
  if (CARET.test(plain)) return `plain-text power of ten: ${around(text, plain.search(CARET))}`;
  if (HYPHEN_MINUS.test(plain)) return `hyphen as a minus sign (use −): ${around(text, plain.search(HYPHEN_MINUS))}`;
  if (DOUBLE_STOP.test(plain)) return `double full stop: ${around(text, plain.search(DOUBLE_STOP))}`;
  return null;
}

/** Every human-readable string in a generated question: stems, labels, options, feedback, mark schemes, explanations. */
export function readableStrings(value: unknown, out: string[] = [], key = ""): string[] {
  if (typeof value === "string") {
    if (!["id", "answer", "kind", "type", "value", "variables", "accept", "reject"].includes(key)) out.push(value);
  } else if (Array.isArray(value)) value.forEach((v) => readableStrings(v, out, key));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) readableStrings(v, out, k);
  return out;
}
