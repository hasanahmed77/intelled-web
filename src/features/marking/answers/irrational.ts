import type { MathNode } from "mathjs";
import { asOperator, close, evalReal, parseMath, symbolsIn, unwrap } from "@/features/marking/expr";
import { CORRECT, wrong, type CheckResult, type IrrationalSpec } from "@/features/marking/types";

/**
 * "Write down an irrational number between a and b": any exact irrational value
 * strictly inside the range is right (√5, 2π, 1 + √3, e).
 *
 * Rationality is worked out from how the answer is built, not from its decimal:
 * literals are rational, π and e are irrational, √ and nth roots of a rational are
 * rational only for perfect powers, and the usual rules combine them (rational +
 * irrational is irrational, a non-zero rational times an irrational is irrational).
 * Only when two irrationals meet (√2 × √8, π − π) is the value tested numerically
 * against fractions with small denominators.
 */

type Kind = { kind: "rational"; value: number } | { kind: "irrational" } | { kind: "unknown" };

const RATIONAL = (value: number): Kind => ({ kind: "rational", value });
const IRRATIONAL: Kind = { kind: "irrational" };
const UNKNOWN: Kind = { kind: "unknown" };

/** The fraction p/q (q ≤ maxDen) within tolerance of x, by continued fractions; null if none. */
export function nearFraction(x: number, maxDen: number, tolerance: number): [number, number] | null {
  let [h0, h1, k0, k1] = [0, 1, 1, 0];
  let rest = x;
  for (let i = 0; i < 64; i += 1) {
    const a = Math.floor(rest);
    [h0, h1] = [h1, a * h1 + h0];
    [k0, k1] = [k1, a * k1 + k0];
    if (k1 > maxDen) return null;
    if (Math.abs(x - h1 / k1) <= tolerance * Math.max(1, Math.abs(x))) return [h1, k1];
    const frac = rest - a;
    if (frac < 1e-15) return null;
    rest = 1 / frac;
  }
  return null;
}

/** k-th root of a rational value: rational if numerator and denominator are perfect k-th powers. */
function rootKind(value: number, k: number): Kind {
  if (value < 0 && k % 2 === 0) return UNKNOWN; // not real; evaluation rejects it
  const sign = value < 0 ? -1 : 1;
  const f = nearFraction(Math.abs(value), 1e9, 1e-14);
  if (!f) return UNKNOWN;
  const [p, q] = f;
  const rp = Math.round(p ** (1 / k));
  const rq = Math.round(q ** (1 / k));
  return rp ** k === p && rq ** k === q ? RATIONAL((sign * rp) / rq) : IRRATIONAL;
}

function classify(node: MathNode): Kind {
  const n = unwrap(node);
  if (n.type === "ConstantNode") {
    const value = Number((n as unknown as { value: unknown }).value);
    return Number.isFinite(value) ? RATIONAL(value) : UNKNOWN;
  }
  if (n.type === "SymbolNode") {
    const name = (n as unknown as { name: string }).name;
    return name === "pi" || name === "e" ? IRRATIONAL : UNKNOWN;
  }
  if (n.type === "FunctionNode") {
    const fn = (n as unknown as { fn: { name?: string }; args: MathNode[] }).fn.name;
    const args = (n as unknown as { args: MathNode[] }).args;
    if (fn === "sqrt" && args.length === 1) {
      const inner = classify(args[0]);
      return inner.kind === "rational" ? rootKind(inner.value, 2) : UNKNOWN;
    }
    if (fn === "nthRoot" && args.length === 2) {
      const inner = classify(args[0]);
      const index = classify(args[1]);
      if (inner.kind === "rational" && index.kind === "rational" && Number.isInteger(index.value) && index.value >= 2) {
        return rootKind(inner.value, index.value);
      }
    }
    return UNKNOWN;
  }
  const o = asOperator(n);
  if (!o) return UNKNOWN;
  const args = o.args.map(classify);
  const [a, b] = args;
  const bothRational = args.every((x) => x.kind === "rational");
  const value = bothRational ? evalReal(n) : null;
  switch (o.fn) {
    case "unaryMinus":
    case "unaryPlus":
      return a;
    case "add":
    case "subtract":
      if (bothRational) return value === null ? UNKNOWN : RATIONAL(value);
      if ((a.kind === "rational" && b.kind === "irrational") || (a.kind === "irrational" && b.kind === "rational")) return IRRATIONAL;
      return UNKNOWN;
    case "multiply":
    case "divide": {
      if (bothRational) return value === null ? UNKNOWN : RATIONAL(value);
      const rational = [a, b].find((x) => x.kind === "rational") as { kind: "rational"; value: number } | undefined;
      const irrational = [a, b].some((x) => x.kind === "irrational");
      if (rational && irrational) return rational.value === 0 ? RATIONAL(0) : IRRATIONAL;
      return UNKNOWN;
    }
    case "pow":
      if (a.kind === "rational" && b.kind === "rational") {
        if (Number.isInteger(b.value)) return value === null ? UNKNOWN : RATIONAL(value);
        // a^(p/q) is the q-th root of a^p
        const f = nearFraction(b.value, 100, 1e-12);
        if (f) return rootKind(a.value ** f[0], f[1]);
      }
      return UNKNOWN;
    default:
      return UNKNOWN;
  }
}

/** True if the answer's value is irrational. */
export function isIrrational(node: MathNode): boolean {
  const kind = classify(node);
  if (kind.kind !== "unknown") return kind.kind === "irrational";
  // two irrationals combined (√2 × √8): rational if it is a simple fraction
  const value = evalReal(node);
  return value !== null && nearFraction(value, 1000, 1e-11) === null;
}

export function checkIrrational(spec: IrrationalSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const node = parseMath(raw);
  if (!node) return wrong("unreadable");
  if ([...symbolsIn(node)].some((s) => s !== "e")) return wrong("unknown-variable");
  const value = evalReal(node);
  if (value === null) return wrong("unreadable");
  const inside = value > spec.min && value < spec.max && !close(value, spec.min) && !close(value, spec.max);
  if (!isIrrational(node)) return wrong("rational");
  return inside ? CORRECT : wrong("wrong");
}

/** An irrational answer in the range: a square root if one fits, else min + (max − min)(√2 − 1). */
export function canonicalIrrational(spec: IrrationalSpec): string {
  for (let n = 2; n <= 10_000; n += 1) {
    const r = Math.sqrt(n);
    if (Number.isInteger(r)) continue;
    if (r > spec.min && r < spec.max) return `√${n}`;
    if (-r > spec.min && -r < spec.max) return `-√${n}`;
  }
  return `${spec.min} + ${Number((spec.max - spec.min).toPrecision(12))}(√2 - 1)`;
}
