import type { MathNode } from "mathjs";
import {
  asOperator,
  close,
  evalReal,
  integerValue,
  parseMath,
  some,
  symbolsIn,
  unwrap
} from "@/features/marking/expr";
import { mixedNumber } from "@/features/marking/normalize";
import { CORRECT, wrong, type CheckResult, type ExactSpec } from "@/features/marking/types";

const isSqrt = (n: MathNode) =>
  n.type === "FunctionNode" &&
  ["sqrt", "nthRoot"].includes((n as unknown as { fn: { name?: string } }).fn.name ?? "");

const isPi = (n: MathNode) =>
  n.type === "SymbolNode" && (n as unknown as { name: string }).name === "pi";

const isIrrationalForm = (node: MathNode) => some(node, (n) => isSqrt(n) || isPi(n));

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

  if (spec.simplestFraction && !isSimplestFraction(node)) return wrong("form");
  if (spec.simplestSurd && !isSimplestSurd(node)) return wrong("form");
  if (spec.rationalised && !isRationalised(node)) return wrong("form");
  return CORRECT;
}

export function canonicalExact(spec: ExactSpec): string {
  return spec.value;
}
