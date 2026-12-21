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

/** Functions a student may write without brackets (\sin 2x, ln x) or run into a word (sinx). */
const WORD_FUNCTIONS = ["sin", "cos", "tan", "ln", "log", "exp"];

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
    // Euler's number from a math keyboard
    .replace(/\\exponentialE|\\mathrm\{e\}|\\mathrm\s+e\b/g, "e")
    .replace(/\\operatorname\{(sin|cos|tan|ln|log|exp)\}/g, " $1 ")
    .replace(/\\(sin|cos|tan|ln|log|exp)(?![a-zA-Z])/g, " $1 ")
    .replace(/\\(?:dfrac|tfrac)/g, "\\frac")
    // words typed in a math box ("or" between inequalities): keep the word
    .replace(/\\(?:text|mathrm|textrm|operatorname)\{\s*(or|and)\s*\}/g, " $1 ")
    // \sqrt3 and \sqrt x: a single-character radicand without braces
    .replace(/\\sqrt\s*([0-9a-zA-Z])/g, "\\sqrt{$1}")
    .replace(/\\(?:,|:|;|!|>|quad|qquad| )/g, " ")
    .replace(/~/g, " ")
    // \frac12 and \frac1x: single-character arguments without braces
    .replace(/\\frac\s*([0-9a-zA-Z])\s*([0-9a-zA-Z])/g, "\\frac{$1}{$2}")
    .replace(/\\(?:le|leq|leqslant)(?![a-zA-Z])/g, "<=")
    .replace(/\\(?:ge|geq|geqslant)(?![a-zA-Z])/g, ">=")
    .replace(/\\(?:lt)(?![a-zA-Z])/g, "<")
    .replace(/\\(?:gt)(?![a-zA-Z])/g, ">");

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

  // ∛ is the same as √ below, as a cube root: ∛4 -> nthRoot(4,3), -∛(x+1) -> -nthRoot(x+1,3)
  s = s.replace(/∛\s*/g, "∛");
  for (let guard = 0; guard < 100 && s.includes("∛"); guard += 1) {
    const at = s.indexOf("∛");
    if (s[at + 1] === "(") {
      const close = matching(s, at + 1);
      if (close === -1) throw new Error("bad ∛");
      s = `${s.slice(0, at)}nthRoot(${s.slice(at + 2, close)},3)${s.slice(close + 1)}`;
      continue;
    }
    const m = /^(-?\d+(?:\.\d+)?|[a-zA-Z])/.exec(s.slice(at + 1));
    if (!m) throw new Error("bad ∛");
    s = `${s.slice(0, at)}nthRoot(${m[1]},3)${s.slice(at + 1 + m[1].length)}`;
  }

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

/** "sinx" -> sin, x; "2pir" -> 2, pi, r; "xy" -> x, y. Whole function names stay whole. */
function splitName(name: string): string[] {
  if (FUNCTIONS.has(name) || CONSTANTS.has(name)) return [name];
  const pieces: string[] = [];
  let rest = name;
  while (rest.length) {
    const word = [...WORD_FUNCTIONS, "pi"].find((w) => rest.startsWith(w));
    const piece = word ?? rest[0];
    pieces.push(piece);
    rest = rest.slice(piece.length);
  }
  return pieces;
}

const isName = (t: string | undefined) => t !== undefined && /^[a-zA-Z]+$/.test(t) && !FUNCTIONS.has(t);
const isNumber = (t: string | undefined) => t !== undefined && /^[\d.]+$/.test(t);

/** Index of the token that ends the group starting at i: its matching ")" or the token itself. Throws if unclosed. */
function groupEnd(tokens: string[], i: number): number {
  if (tokens[i] !== "(") return i;
  let depth = 0;
  for (let j = i; j < tokens.length; j += 1) {
    if (tokens[j] === "(") depth += 1;
    else if (tokens[j] === ")" && --depth === 0) return j;
  }
  throw new Error("unclosed bracket");
}

/**
 * Gives every function call explicit brackets, the way it is read on paper:
 *   sin 2x      -> sin(2x)          cos^2 x   -> (cos(x))^2
 *   ln x^2      -> ln(x^2)          log_2 8   -> log(8, 2)
 *   sin x cos x -> sin(x) cos(x)
 * Without brackets the argument is a number and letters (each with an optional power).
 */
function bracketFunctions(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const fn = tokens[i];
    if (!FUNCTIONS.has(fn)) {
      out.push(fn);
      continue;
    }
    let j = i + 1;
    let base: string[] | null = null;
    let power: string[] | null = null;
    if (tokens[j] === "_") {
      const end = groupEnd(tokens, j + 1);
      base = tokens.slice(j + 1, end + 1);
      j = end + 1;
    }
    if (tokens[j] === "^") {
      const end = groupEnd(tokens, j + 1);
      power = tokens.slice(j + 1, end + 1);
      j = end + 1;
    }
    let arg: string[];
    if (tokens[j] === "(") {
      const end = groupEnd(tokens, j);
      arg = tokens.slice(j + 1, end);
      j = end + 1;
    } else {
      const start = j;
      if (isNumber(tokens[j])) j += 1;
      while (isName(tokens[j])) {
        j += 1;
        if (tokens[j] === "^") j = groupEnd(tokens, j + 1) + 1;
      }
      arg = tokens.slice(start, j);
    }
    const call = [fn, "(", ...bracketFunctions(arg), ...(base ? [",", ...bracketFunctions(base)] : []), ")"];
    out.push(...(power ? ["(", ...call, ")", "^", ...power] : call));
    i = j - 1;
  }
  return out;
}

/**
 * Splits runs of letters that aren't known functions into single-letter
 * variables, brackets function arguments, and makes multiplication explicit
 * where mathjs would otherwise see a function call.
 */
function explicitProducts(input: string): string {
  const raw: string[] = [];
  const re = /[a-zA-Z]+|\d*\.\d+|\d+|\S/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) raw.push(...(/^[a-zA-Z]+$/.test(m[0]) ? splitName(m[0]) : [m[0]]));
  const tokens = bracketFunctions(raw);

  const out: string[] = [];
  const kind = (t: string | undefined) => {
    if (t === undefined) return "none";
    if (/^[a-zA-Z]+$/.test(t)) return FUNCTIONS.has(t) ? "fn" : "name";
    if (/^[\d.]+$/.test(t)) return "num";
    if (t === "(") return "open";
    if (t === ")") return "close";
    return "op";
  };

  for (const piece of tokens) {
    const pk = kind(out[out.length - 1]);
    const ck = kind(piece);
    const needsTimes =
      (pk === "num" || pk === "name" || pk === "close") &&
      (ck === "num" || ck === "name" || ck === "fn" || ck === "open");
    // number directly after number would be a different number ("1 3" is handled elsewhere)
    if (needsTimes && !(pk === "num" && ck === "num")) out.push("*");
    out.push(piece);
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
