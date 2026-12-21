import type { MathNode } from "mathjs";
import { close, equivalentAt, evalReal, parseMath, symbolsIn } from "@/features/marking/expr";
import { latexToText } from "@/features/marking/normalize";
import { CORRECT, wrong, type CheckResult, type InequalitySpec } from "@/features/marking/types";

/** A real interval; ±Infinity for unbounded ends. */
export type Interval = { lo: number; loIn: boolean; hi: number; hiIn: boolean };

const OPS = /(<=|>=|=<|=>|<|>)/;

function normalizeOps(raw: string): string {
  let s = raw;
  try {
    s = latexToText(s);
  } catch {
    // leave as is; parsing below will fail cleanly
  }
  return s
    .replace(/[≤⩽]/g, "<=")
    .replace(/[≥⩾]/g, ">=")
    .replace(/=</g, "<=")
    .replace(/=>/g, ">=")
    .replace(/[−–—]/g, "-");
}

function endpoint(text: string): number | null {
  const node = parseMath(text);
  if (!node || symbolsIn(node).size > 0) return null;
  return evalReal(node);
}

/** One piece such as "x > 3", "3 < x", "-2 < x <= 5". */
function parsePiece(piece: string, variable: string): Interval | null {
  const parts = piece.split(OPS).map((p) => p.trim());
  // parts alternate: operand, op, operand[, op, operand]
  if (parts.length !== 3 && parts.length !== 5) return null;
  const operands = parts.filter((_, i) => i % 2 === 0);
  const ops = parts.filter((_, i) => i % 2 === 1);
  const varIndex = operands.findIndex((o) => o === variable);
  if (varIndex === -1 || operands.filter((o) => o === variable).length !== 1) return null;

  const interval: Interval = { lo: -Infinity, loIn: false, hi: Infinity, hiIn: false };
  const apply = (bound: string, op: string, boundIsLeft: boolean): boolean => {
    const value = endpoint(bound);
    if (value === null) return false;
    const inclusive = op.includes("=");
    // "a < x" (bound on left with <) and "x > a" (bound on right with >) are lower bounds
    const lower = boundIsLeft ? op.startsWith("<") : op.startsWith(">");
    if (lower) {
      interval.lo = value;
      interval.loIn = inclusive;
    } else {
      interval.hi = value;
      interval.hiIn = inclusive;
    }
    return true;
  };

  if (operands.length === 2) {
    const bound = operands[1 - varIndex];
    if (!apply(bound, ops[0], varIndex === 1)) return null;
  } else {
    if (varIndex !== 1) return null;
    // a < x > b is not a range; "5 > x > -2" is fine (apply() works out which end is which)
    if (ops[0].startsWith("<") !== ops[1].startsWith("<")) return null;
    if (!apply(operands[0], ops[0], true) || !apply(operands[2], ops[1], false)) return null;
  }
  return interval;
}

/** Parses an answer like "x < -1 or x >= 4" into sorted, merged intervals. */
export function parseInequality(raw: string, variable: string): Interval[] | null {
  const text = normalizeOps(raw);
  if (!text.trim()) return null;
  const pieces = text.split(/\bor\b|,|;|∪|\|\|/i).map((p) => p.trim()).filter(Boolean);
  const intervals: Interval[] = [];
  for (const piece of pieces) {
    const interval = parsePiece(piece, variable);
    if (!interval || interval.lo > interval.hi) return null;
    intervals.push(interval);
  }
  intervals.sort((a, b) => a.lo - b.lo);
  const merged: Interval[] = [];
  for (const i of intervals) {
    const last = merged[merged.length - 1];
    if (last && (i.lo < last.hi || (sameEnd(i.lo, last.hi) && (i.loIn || last.hiIn)))) {
      if (sameEnd(i.hi, last.hi)) {
        last.hiIn = last.hiIn || i.hiIn;
      } else if (i.hi > last.hi) {
        last.hi = i.hi;
        last.hiIn = i.hiIn;
      }
    } else {
      merged.push({ ...i });
    }
  }
  return merged;
}

/** Equal endpoints; infinities only equal themselves (a relative tolerance would accept anything). */
const sameEnd = (a: number, b: number) => (Number.isFinite(a) && Number.isFinite(b) ? close(a, b) : a === b);

export function sameIntervals(a: Interval[], b: Interval[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (x, i) =>
        sameEnd(x.lo, b[i].lo) &&
        sameEnd(x.hi, b[i].hi) &&
        (!Number.isFinite(x.lo) || x.loIn === b[i].loIn) &&
        (!Number.isFinite(x.hi) || x.hiIn === b[i].hiIn)
    )
  );
}

/** An inequality in several letters (linear or a curved boundary), as "f <= 0" or "f < 0": f and whether it's strict. */
export function parseLinearInequality(raw: string, variables: readonly string[]): { f: MathNode; strict: boolean } | null {
  const parts = normalizeOps(raw).split(OPS).map((p) => p.trim());
  if (parts.length !== 3) return null;
  const [left, op, right] = parts;
  const l = parseMath(left);
  const r = parseMath(right);
  if (!l || !r) return null;
  for (const node of [l, r]) for (const name of symbolsIn(node)) if (!variables.includes(name)) return null;
  // "a < b" and "a <= b" become a - b < 0; "a > b" becomes b - a < 0
  const f = op.startsWith("<") ? `(${l.toString()}) - (${r.toString()})` : `(${r.toString()}) - (${l.toString()})`;
  const node = parseMath(f);
  return node ? { f: node, strict: !op.includes("=") } : null;
}

function checkLinearInequality(spec: InequalitySpec & { variables: string[] }, raw: string): CheckResult {
  const student = parseLinearInequality(raw, spec.variables);
  if (!student) return wrong("unreadable");
  const expected = parseLinearInequality(spec.value, spec.variables);
  if (!expected) throw new Error(`inequality spec value can't be parsed: ${spec.value}`);
  if (student.strict !== expected.strict && !spec.condoneStrict) return wrong("wrong");
  // the same region: f is a positive multiple of the expected f
  let ratio: number | null = null;
  const samePositiveMultiple = (x: number, y: number) => {
    if (close(y, 0, 1e-12)) return close(x, 0, 1e-9);
    const k = x / y;
    if (ratio === null) {
      if (!(k > 0)) return false;
      ratio = k;
      return true;
    }
    return close(k, ratio, 1e-7);
  };
  return equivalentAt(student.f, expected.f, spec.variables, samePositiveMultiple) && ratio !== null ? CORRECT : wrong("wrong");
}

/** Writes each alias of the variable (e.g. "f(x)") as the variable itself. */
export function applyAliases(raw: string, aliases: readonly string[], variable: string): string {
  let out = raw;
  for (const alias of [...aliases].sort((a, b) => b.length - a.length)) {
    const pattern = [...alias]
      .filter((ch) => ch.trim())
      .map((ch) => (ch === "(" ? "(?:\\\\left)?\\(" : ch === ")" ? "(?:\\\\right)?\\)" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
      .join("\\s*");
    out = out.replace(new RegExp(pattern, "g"), ` ${variable} `);
  }
  return out;
}

export function checkInequality(spec: InequalitySpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  if (spec.variables) return checkLinearInequality({ ...spec, variables: spec.variables }, raw);
  if (spec.aliases) raw = applyAliases(raw, spec.aliases, spec.variable);
  const student = parseInequality(raw, spec.variable);
  if (!student) return wrong("unreadable");
  const expected = parseInequality(spec.value, spec.variable);
  if (!expected) throw new Error(`inequality spec value can't be parsed: ${spec.value}`);
  return sameIntervals(student, expected) ? CORRECT : wrong("wrong");
}

export function canonicalInequality(spec: InequalitySpec): string {
  return spec.value;
}
