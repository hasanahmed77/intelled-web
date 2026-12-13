import type { MathNode } from "mathjs";
import {
  asOperator,
  close,
  evalReal,
  integerValue,
  parseMath,
  some,
  symbolsIn,
  topLevelFactors,
  topLevelTerms,
  unwrap
} from "@/features/marking/expr";
import { mixedNumber } from "@/features/marking/normalize";
import { CORRECT, wrong, type CheckResult, type ExactSpec, type SurdForm } from "@/features/marking/types";

const isSqrt = (n: MathNode) =>
  n.type === "FunctionNode" &&
  ["sqrt", "nthRoot"].includes((n as unknown as { fn: { name?: string } }).fn.name ?? "");

const isPi = (n: MathNode) =>
  n.type === "SymbolNode" && (n as unknown as { name: string }).name === "pi";

const isE = (n: MathNode) =>
  n.type === "SymbolNode" && (n as unknown as { name: string }).name === "e";

const isTranscendental = (n: MathNode) =>
  n.type === "FunctionNode" &&
  ["ln", "log", "exp"].includes((n as unknown as { fn: { name?: string } }).fn.name ?? "");

/** Written with a surd, π, e or a logarithm: a calculator decimal of it isn't exact. */
const isIrrationalForm = (node: MathNode) => some(node, (n) => isSqrt(n) || isPi(n) || isE(n) || isTranscendental(n));

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Integer, or a/b with integer a, b, gcd 1, b > 1 (sign anywhere). */
export function isSimplestFraction(node: MathNode): boolean {
  const n = unwrap(node);
  if (integerValue(n) !== null && n.type === "ConstantNode") return true;
  const o = asOperator(n);
  if (!o) return false;
  if (o.fn === "unaryMinus") return isSimplestFraction(o.args[0]);
  if (o.fn === "add") {
    // mixed number written as (whole + a/b)
    return integerValue(o.args[0]) !== null && unwrap(o.args[0]).type === "ConstantNode" && isSimplestFraction(o.args[1]);
  }
  if (o.fn !== "divide") return false;
  // "-3/4" parses as (-3)/4
  const topOp = asOperator(o.args[0]);
  const top = topOp?.fn === "unaryMinus" ? unwrap(topOp.args[0]) : unwrap(o.args[0]);
  const bottom = unwrap(o.args[1]);
  const a = top.type === "ConstantNode" ? integerValue(top) : null;
  const b = bottom.type === "ConstantNode" ? integerValue(bottom) : null;
  return a !== null && b !== null && b > 1 && gcd(a, b) === 1;
}

function hasSquareFactor(n: number): boolean {
  for (let k = 2; k * k <= n; k += 1) {
    if (n % (k * k) === 0) return true;
  }
  return false;
}

/** Every square root of a whole number has a square-free radicand greater than 1. */
export function isSimplestSurd(node: MathNode): boolean {
  let ok = true;
  node.traverse((n) => {
    if (!ok || !isSqrt(n)) return;
    const fn = n as unknown as { fn: { name: string }; args: MathNode[] };
    if (fn.fn.name !== "sqrt") return;
    const radicand = integerValue(fn.args[0]);
    if (radicand !== null && (radicand <= 1 || hasSquareFactor(radicand))) ok = false;
  });
  return ok;
}

/** No surd appears in any denominator. */
export function isRationalised(node: MathNode): boolean {
  return !some(node, (n) => {
    const o = asOperator(n);
    return !!o && o.fn === "divide" && some(o.args[1], isSqrt);
  });
}

const wholeConstant = (n: MathNode) => unwrap(n).type === "ConstantNode" && integerValue(n) !== null;

/** The radicand of √n with a whole n > 1, or null. */
function sqrtOfWhole(node: MathNode): number | null {
  const n = unwrap(node);
  if (!isSqrt(n)) return null;
  const fn = n as unknown as { fn: { name: string }; args: MathNode[] };
  if (fn.fn.name !== "sqrt" || !wholeConstant(fn.args[0])) return null;
  const radicand = integerValue(fn.args[0]) as number;
  return radicand > 1 ? radicand : null;
}

/**
 * Written as Pearson's "a + b√c" (whole a, whole multiples of simplified surds, each surd
 * once) or "a + √b" (whole a, one surd with no multiplier). No fractions; either part may be left out.
 */
export function isSurdForm(node: MathNode, form: SurdForm): boolean {
  let wholes = 0;
  const radicands: number[] = [];
  for (const term of topLevelTerms(node)) {
    if (wholeConstant(term)) {
      wholes += 1;
      continue;
    }
    const factors = topLevelFactors(term);
    const surds = factors.map(sqrtOfWhole);
    const surdAt = surds.findIndex((r) => r !== null);
    if (surdAt < 0 || surds.filter((r) => r !== null).length > 1) return false;
    const others = factors.filter((_, i) => i !== surdAt);
    if (form === "a+√b" ? others.length > 0 : others.length > 1 || !others.every(wholeConstant)) return false;
    const radicand = surds[surdAt] as number;
    if (form === "a+b√c" && hasSquareFactor(radicand)) return false;
    radicands.push(radicand);
  }
  const maxSurds = form === "a+√b" ? 1 : radicands.length;
  return wholes <= 1 && radicands.length <= maxSurds && new Set(radicands).size === radicands.length;
}

/** A single decimal number such as 1.5, -0.25 or .75 (already known to equal the answer). */
const plainDecimal = (raw: string) => /^\s*[-\u2212]?\s*\d*\.\d+\s*$/.test(raw);

export function checkExact(spec: ExactSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const node = parseMath(raw);
  if (!node) return wrong("unreadable");
  if (symbolsIn(node).size > 0) return wrong("unreadable");
  const student = evalReal(node);
  if (student === null) return wrong("unreadable");

  const expectedNode = parseMath(spec.value);
  const expected = expectedNode ? evalReal(expectedNode) : null;
  if (expectedNode === null || expected === null) {
    throw new Error(`exact spec value can't be evaluated: ${spec.value}`);
  }

  // A calculator decimal for √3 or π can match to 1e-9, so don't accept decimals there.
  const typedDecimal = /\d\.\d|^\.\d|[^\d]\.\d/.test(raw) && !mixedNumber(raw);
  if (isIrrationalForm(expectedNode) && typedDecimal && !isIrrationalForm(node)) {
    return close(student, expected, 1e-3) ? wrong("not-exact") : wrong("wrong");
  }
  if (!close(student, expected)) return wrong("wrong");

  if (spec.simplestFraction && !(spec.decimalOk && plainDecimal(raw)) && !isSimplestFraction(node)) return wrong("form");
  if (spec.simplestSurd && !isSimplestSurd(node)) return wrong("form");
  if (spec.rationalised && !isRationalised(node)) return wrong("form");
  if (spec.form && !isSurdForm(node, spec.form)) return wrong("form");
  return CORRECT;
}

export function canonicalExact(spec: ExactSpec): string {
  return spec.value;
}
