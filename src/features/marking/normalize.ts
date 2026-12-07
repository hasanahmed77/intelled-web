/**
 * Turns what a student types (plain text, Unicode symbols, or LaTeX from a
 * math keyboard) into an expression string mathjs can parse.
 *
 *   "2√3"            -> "2*sqrt(3)"
 *   "x(x+1)"         -> "x*(x+1)"        (mathjs would read x(...) as a function call)
 *   "3xy²"           -> "3*x*y^2"        (mathjs would read xy as one name)
 *   "\frac{1}{2}π"   -> "((1)/(2))*pi"
 *   "1 3/4"          -> "(1+3/4)"        (mixed number)
 */

export const FUNCTIONS = new Set(["sqrt", "nthRoot", "sin", "cos", "tan", "abs", "ln", "log", "exp"]);
const CONSTANTS = new Set(["pi"]);

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-"
};

/** Finds the index of the brace/bracket that closes the one at `open`. */
function matching(text: string, open: number): number {
  const pairs: Record<string, string> = { "{": "}", "(": ")", "[": "]" };
  const close = pairs[text[open]];
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === text[open]) depth += 1;
    else if (text[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Rewrites \frac, \sqrt, \sqrt[n] and simple LaTeX commands. Throws on unbalanced braces. */
export function latexToText(input: string): string {
  let s = input
    .replace(/\\left|\\right/g, "")
    .replace(/\\(?:cdot|times)/g, "*")
    .replace(/\\div/g, "/")
    .replace(/\\pi/g, "pi")
    .replace(/\\(?:dfrac|tfrac)/g, "\\frac")
    .replace(/\\(?:,|:|;|!|>|quad|qquad| )/g, " ")
    .replace(/~/g, " ")
    // \frac12 and \frac1x: single-character arguments without braces
    .replace(/\\frac\s*([0-9a-zA-Z])\s*([0-9a-zA-Z])/g, "\\frac{$1}{$2}")
    .replace(/\\(?:le|leq|leqslant)\b/g, "<=")
    .replace(/\\(?:ge|geq|geqslant)\b/g, ">=")
    .replace(/\\(?:lt)\b/g, "<")
    .replace(/\\(?:gt)\b/g, ">");

  for (let guard = 0; guard < 200; guard += 1) {
    const frac = s.indexOf("\\frac{");
    const sqrt = s.indexOf("\\sqrt");
    if (frac === -1 && sqrt === -1) break;

    if (frac !== -1 && (sqrt === -1 || frac < sqrt)) {
      const aOpen = frac + "\\frac".length;
      const aClose = matching(s, aOpen);
      if (aClose === -1 || s[aClose + 1] !== "{") throw new Error("bad \\frac");
      const bClose = matching(s, aClose + 1);
      if (bClose === -1) throw new Error("bad \\frac");
      const a = s.slice(aOpen + 1, aClose);
      const b = s.slice(aClose + 2, bClose);
      s = `${s.slice(0, frac)}((${a})/(${b}))${s.slice(bClose + 1)}`;
      continue;
    }

    let i = sqrt + "\\sqrt".length;
    let index: string | null = null;
    if (s[i] === "[") {
      const close = matching(s, i);
      if (close === -1) throw new Error("bad \\sqrt");
      index = s.slice(i + 1, close);
      i = close + 1;
    }
    if (s[i] !== "{") throw new Error("bad \\sqrt");
    const close = matching(s, i);
    if (close === -1) throw new Error("bad \\sqrt");
    const radicand = s.slice(i + 1, close);
    const replacement = index ? `nthRoot(${radicand},${index})` : `sqrt(${radicand})`;
    s = `${s.slice(0, sqrt)}${replacement}${s.slice(close + 1)}`;
  }

  if (/\\[a-zA-Z]/.test(s)) throw new Error("unsupported LaTeX");
  return s.replace(/\{/g, "(").replace(/\}/g, ")");
}

/** Unicode maths symbols to ASCII. */
function unicodeToText(input: string): string {
  // Superscripts first: NFKC would turn ² into a plain 2 and lose the power.
  let s = input
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUPERSCRIPTS[c]).join("")})`)
    .normalize("NFKC")
    .replace(/[−–—]/g, "-")
    .replace(/[×✕✖·⋅∗]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/[≤⩽]/g, "<=")
    .replace(/[≥⩾]/g, ">=");

  // √ applies to a bracket, a number, or a single letter.
  s = s.replace(/√\s*/g, "√");
  for (let guard = 0; guard < 100 && s.includes("√"); guard += 1) {
    const at = s.indexOf("√");
    const next = s[at + 1];
    if (next === "(") {
      const close = matching(s, at + 1);
      if (close === -1) throw new Error("bad √");
      s = `${s.slice(0, at)}sqrt${s.slice(at + 1)}`;
      continue;
    }
    const m = /^(\d+(?:\.\d+)?|[a-zA-Z])/.exec(s.slice(at + 1));
    if (!m) throw new Error("bad √");
    s = `${s.slice(0, at)}sqrt(${m[1]})${s.slice(at + 1 + m[1].length)}`;
  }
  return s;
}

/**
 * Splits runs of letters that aren't known functions into single-letter
 * variables and makes multiplication explicit where mathjs would otherwise
 * see a function call.
 */
function explicitProducts(input: string): string {
  const tokens: string[] = [];
  const re = /[a-zA-Z]+|\d*\.\d+|\d+|\S/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) tokens.push(m[0]);

  const out: string[] = [];
  const kind = (t: string | undefined) => {
    if (t === undefined) return "none";
    if (/^[a-zA-Z]+$/.test(t)) return FUNCTIONS.has(t) ? "fn" : "name";
    if (/^[\d.]+$/.test(t)) return "num";
    if (t === "(") return "open";
    if (t === ")") return "close";
    return "op";
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    let pieces = [t];
    if (kind(t) === "name" && !CONSTANTS.has(t)) {
      // "xy" -> x * y, but keep "pi" inside e.g. "2pir" -> 2 * pi * r
      pieces = [];
      let rest = t;
      while (rest.length) {
        if (rest.startsWith("pi")) {
          pieces.push("pi");
          rest = rest.slice(2);
        } else {
          pieces.push(rest[0]);
          rest = rest.slice(1);
        }
      }
    }
    for (const piece of pieces) {
      const prev = out[out.length - 1];
      const pk = kind(prev);
      const ck = kind(piece);
      const needsTimes =
        (pk === "num" || pk === "name" || pk === "close") &&
        (ck === "num" || ck === "name" || ck === "fn" || ck === "open");
      // number directly after number would be a different number ("1 3" is handled elsewhere)
      if (needsTimes && !(pk === "num" && ck === "num")) out.push("*");
      out.push(piece);
    }
  }
  return out.join("");
}

/** "1 3/4" or "-2 1/2" as a mixed number. Returns null if the input isn't one. */
export function mixedNumber(input: string): string | null {
  const m = /^\s*(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)\s*$/.exec(input);
  if (!m) return null;
  return `${m[1]}(${m[2]}+${m[3]}/${m[4]})`;
}

/**
 * Normalises a student's answer into a mathjs-parseable string.
 * Throws if the input is malformed (unbalanced brackets, unknown LaTeX).
 */
export function normalizeExpression(input: string): string {
  const trimmed = input.trim();
  const mixed = mixedNumber(trimmed);
  if (mixed) return mixed;

  let s = latexToText(trimmed);
  s = unicodeToText(s);
  s = s.replace(/\*\*/g, "^");
  // "3.2 x 10^5" uses x for times only in this standard-form shape
  s = s.replace(/(\d)\s*[xX]\s*10\s*\^/g, "$1*10^");
  return explicitProducts(s);
}
