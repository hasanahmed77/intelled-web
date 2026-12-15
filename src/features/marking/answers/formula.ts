import type { MathNode } from "mathjs";
import { evalReal, math } from "@/features/marking/expr";
import { CORRECT, wrong, type CheckResult, type FormulaSpec } from "@/features/marking/types";
import { unitOf } from "@/features/marking/units";
import { createRng } from "@/shared/lib/rng";

/**
 * Formula recall (M-16): "state the formula linking …", in words ("speed = distance ÷ time"),
 * symbols ("v = s/t") or a mix, in any rearrangement ("s = vt"). Words and symbols are
 * mapped to the template's quantities, then the student's equation is checked by sampling:
 * with the other quantities chosen at random and the subject worked out from the template's
 * formula, the student's equation must hold, and it must fail when the subject is changed
 * (so "v = v" isn't a formula). Units written in place of quantities ("W = J/s") are refused.
 */

const FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt"]);
const SUBSCRIPTS: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4" };
const SYMBOL = /^[\p{L}][\p{L}\d]*$/u;

type Token =
  | { kind: "num"; text: string }
  | { kind: "sym"; index: number }
  | { kind: "fn"; name: string }
  | { kind: "op"; text: string };

type Reading = { tokens: Token[] } | { problem: "unreadable" | "unknown-quantity" | "units-not-quantities" };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every way of splitting a run of letters into the formula's symbols ("mgh" → m, g, h). */
function splitSymbols(run: string, symbols: readonly string[], ignoreCase: boolean): number[][] {
  const out: number[][] = [];
  const same = (a: string, b: string) => (ignoreCase ? a.toLowerCase() === b.toLowerCase() : a === b);
  const walk = (at: number, sofar: number[]) => {
    if (out.length > 4) return;
    if (at === run.length) {
      out.push(sofar);
      return;
    }
    symbols.forEach((symbol, index) => {
      if (same(run.slice(at, at + symbol.length), symbol)) walk(at + symbol.length, [...sofar, index]);
    });
  };
  walk(0, []);
  return out;
}

const withoutThe = (s: string) => s.replace(/(?<![\p{L}])the(?![\p{L}])/giu, " ");

function prepare(raw: string, symbols: readonly string[]): string {
  let s = raw
    .replace(/[₀₁₂₃₄]/g, (c) => SUBSCRIPTS[c])
    .replace(/[÷]/g, "/")
    .replace(/[×·∙]/g, "*")
    .replace(/[−–—]/g, "-")
    .replace(/½/g, "(1/2)")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\\times|\\cdot/g, "*")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\(sin|cos|tan|sqrt|lambda|rho|theta|Delta|alpha)/g, (_, w: string) =>
      ({ lambda: "λ", rho: "ρ", theta: "θ", Delta: "Δ", alpha: "α" })[w] ?? w
    )
    .replace(/[{}]/g, "")
    .replace(/%/g, "")
    .replace(/(?<![\p{L}])squared(?![\p{L}])/giu, "^2")
    .replace(/(?<![\p{L}])(?:divided\s+by|over)(?![\p{L}])/giu, "/")
    .replace(/(?<![\p{L}])(?:multiplied\s+by|times)(?![\p{L}])/giu, "*")
    .replace(/(?<![\p{L}])(?:is\s+equal\s+to|equals)(?![\p{L}])/giu, "=")
    .replace(/(?<![\p{L}])plus(?![\p{L}])/giu, "+")
    .replace(/(?<![\p{L}])minus(?![\p{L}])/giu, "-");
  s = withoutThe(s);
  // x as a times sign, unless it is one of the quantities
  if (!symbols.includes("x")) s = s.replace(/(?<![\p{L}])[xX](?![\p{L}])/gu, "*");
  return s;
}

/** Reads one side-free text into tokens, mapping words and symbols to quantity indexes. */
function read(raw: string, spec: FormulaSpec): Reading {
  const symbols = Object.keys(spec.quantities);
  let s = prepare(raw, symbols);
  // words first, longest first: "change in velocity" before "velocity"
  const phrases = symbols
    .flatMap((symbol, index) => spec.quantities[symbol].map((words) => ({ words: withoutThe(words).trim(), index })))
    .filter((p) => p.words)
    .sort((a, b) => b.words.length - a.words.length);
  for (const { words, index } of phrases) {
    const pattern = new RegExp(`(?<![\\p{L}])${escape(words).replace(/\s+/g, "\\s+")}(?![\\p{L}])`, "giu");
    s = s.replace(pattern, ` ⟦${index}⟧ `);
  }

  const tokens: Token[] = [];
  let at = 0;
  while (at < s.length) {
    const rest = s.slice(at);
    let m: RegExpExecArray | null;
    if ((m = /^\s+/.exec(rest))) {
      at += m[0].length;
    } else if ((m = /^⟦(\d+)⟧/.exec(rest))) {
      tokens.push({ kind: "sym", index: Number(m[1]) });
      at += m[0].length;
    } else if ((m = /^\d+(?:\.\d+)?/.exec(rest))) {
      tokens.push({ kind: "num", text: m[0] });
      at += m[0].length;
    } else if ((m = /^[+\-*/^=()]/.exec(rest))) {
      tokens.push({ kind: "op", text: m[0] });
      at += 1;
    } else if ((m = /^[\p{L}][\p{L}\d]*/u.exec(rest))) {
      const run = m[0];
      at += run.length;
      if (FUNCTIONS.has(run.toLowerCase())) {
        tokens.push({ kind: "fn", name: run.toLowerCase() });
        continue;
      }
      let splits = splitSymbols(run, symbols, false);
      if (splits.length === 0) {
        const loose = splitSymbols(run, symbols, true);
        // ignoring case only when that can't mix two symbols up
        if (loose.length === 1) splits = loose;
      }
      if (splits.length === 0) return { problem: unitOf(run) ? "units-not-quantities" : "unknown-quantity" };
      const best = splits.reduce((a, b) => (b.length < a.length ? b : a));
      for (const index of best) tokens.push({ kind: "sym", index });
    } else {
      return { problem: "unreadable" };
    }
  }
  return { tokens };
}

const operand = (t: Token | undefined) => t !== undefined && (t.kind === "num" || t.kind === "sym");

/** Tokens back to text mathjs reads: quantities as q0, q1 …, implied multiplication made explicit. */
function toText(tokens: Token[]): string {
  let out = "";
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    const prev = tokens[i - 1];
    const endsOperand = operand(prev) || (prev?.kind === "op" && prev.text === ")");
    const startsOperand = operand(t) || t.kind === "fn" || (t.kind === "op" && t.text === "(");
    if (endsOperand && startsOperand) out += " * ";
    if (t.kind === "fn") {
      const next = tokens[i + 1];
      // "sin i" → sin(i)
      if (operand(next)) {
        out += `${t.name}(${next.kind === "num" ? next.text : `q${next.index}`})`;
        i += 1;
      } else {
        out += t.name;
      }
    } else if (t.kind === "num") out += t.text;
    else if (t.kind === "sym") out += `q${t.index}`;
    else out += ` ${t.text} `;
  }
  return out;
}

type Equation = { left: MathNode; right: MathNode; used: Set<number> };

function equation(raw: string, spec: FormulaSpec): Equation | { problem: "unreadable" | "unknown-quantity" | "units-not-quantities" } {
  const reading = read(raw, spec);
  if ("problem" in reading) return reading;
  const at = reading.tokens.findIndex((t) => t.kind === "op" && t.text === "=");
  if (at < 0 || reading.tokens.findIndex((t, i) => i > at && t.kind === "op" && t.text === "=") >= 0) return { problem: "unreadable" };
  try {
    const left = math.parse(toText(reading.tokens.slice(0, at)));
    const right = math.parse(toText(reading.tokens.slice(at + 1)));
    const used = new Set(reading.tokens.flatMap((t) => (t.kind === "sym" ? [t.index] : [])));
    return { left, right, used };
  } catch {
    return { problem: "unreadable" };
  }
}

const holds = (eq: Equation, scope: Record<string, number>) => {
  const l = evalReal(eq.left, scope);
  const r = evalReal(eq.right, scope);
  if (l === null || r === null) return null;
  return Math.abs(l - r) <= 1e-7 * Math.max(1, Math.abs(l), Math.abs(r));
};

const SAMPLES = 12;
const MIN_VALID = 6;

/**
 * True if `student` is the same relation as `expected` (written subject = expression).
 * Sampling: the subject comes from `expected`; the student's equation must hold there
 * and fail with the subject changed.
 */
function sameRelation(expected: Equation, subject: number, student: Equation, count: number): boolean {
  const rng = createRng(20261215);
  let valid = 0;
  for (let attempt = 0; attempt < SAMPLES * 4 && valid < SAMPLES; attempt += 1) {
    const scope: Record<string, number> = {};
    for (let i = 0; i < count; i += 1) if (i !== subject) scope[`q${i}`] = 0.5 + rng.next() * 3 + (rng.bool() ? 0.137 : 0.291);
    const value = evalReal(expected.right, scope);
    if (value === null || value === 0) continue;
    scope[`q${subject}`] = value;
    const yes = holds(student, scope);
    if (yes === null) continue;
    if (!yes) return false;
    const off = holds(student, { ...scope, [`q${subject}`]: value * 1.37 + 0.05 });
    if (off !== false) return false;
    valid += 1;
  }
  return valid >= MIN_VALID;
}

/** The template's formula: one quantity on the left. */
function expectedEquation(value: string, spec: FormulaSpec): { eq: Equation; subject: number } | null {
  const eq = equation(value, spec);
  if ("problem" in eq) return null;
  const read_ = read(value.split("=")[0], spec);
  if ("problem" in read_ || read_.tokens.length !== 1 || read_.tokens[0].kind !== "sym") return null;
  return { eq, subject: read_.tokens[0].index };
}

export function validateFormula(spec: FormulaSpec): string[] {
  const problems: string[] = [];
  const symbols = Object.keys(spec.quantities);
  for (const symbol of symbols) {
    if (!SYMBOL.test(symbol) || FUNCTIONS.has(symbol.toLowerCase())) problems.push(`"${symbol}" can't be a quantity's symbol`);
    if (spec.quantities[symbol].length === 0) problems.push(`quantity ${symbol} needs at least one name in words`);
  }
  for (const value of [spec.value, ...(spec.alternatives ?? [])]) {
    const expected = expectedEquation(value, spec);
    if (!expected) {
      problems.push(`"${value}" must be one quantity = an expression in the quantities`);
      continue;
    }
    if (!sameRelation(expected.eq, expected.subject, expected.eq, symbols.length)) problems.push(`"${value}" can't be checked by sampling`);
  }
  return problems;
}

export function checkFormula(spec: FormulaSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const student = equation(raw, spec);
  if ("problem" in student) return wrong(student.problem);
  const count = Object.keys(spec.quantities).length;
  for (const value of [spec.value, ...(spec.alternatives ?? [])]) {
    const expected = expectedEquation(value, spec);
    if (!expected) throw new Error(`formula can't be read: ${value}`);
    if (sameRelation(expected.eq, expected.subject, student, count)) return CORRECT;
  }
  return wrong("wrong");
}
