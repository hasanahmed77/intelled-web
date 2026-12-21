import { create, all, type MathNode } from "mathjs";
import { createRng } from "@/shared/lib/rng";
import { FUNCTIONS, normalizeExpression } from "@/features/marking/normalize";

export const math = create(all);

/** Parses student input. Returns null if it can't be read as maths. */
export function parseMath(input: string): MathNode | null {
  if (!input.trim()) return null;
  try {
    return math.parse(normalizeExpression(input));
  } catch {
    return null;
  }
}

/**
 * Variable names used in an expression (not functions, not pi, not e).
 * e is Euler's number unless a spec lists it as a variable: equivalentAt then
 * gives it values like any other letter.
 */
export function symbolsIn(node: MathNode): Set<string> {
  const names = new Set<string>();
  node.traverse((n, _path, parent) => {
    if (n.type !== "SymbolNode") return;
    const name = (n as unknown as { name: string }).name;
    const isCallee =
      parent?.type === "FunctionNode" && (parent as unknown as { fn: MathNode }).fn === n;
    if (isCallee || FUNCTIONS.has(name) || name === "pi" || name === "e") return;
    names.add(name);
  });
  return names;
}

/** True if the expression only uses functions we allow (no x(...) calls etc). */
export function usesOnlyKnownFunctions(node: MathNode): boolean {
  let ok = true;
  node.traverse((n) => {
    if (n.type === "FunctionNode") {
      const name = (n as unknown as { fn: { name?: string } }).fn.name;
      if (!name || !FUNCTIONS.has(name)) ok = false;
    }
  });
  return ok;
}

/** Evaluates to a finite real number, or null (complex, infinite, undefined). */
export function evalReal(node: MathNode, scope: Record<string, number> = {}): number | null {
  try {
    // mathjs returns a number for real results and a Complex object otherwise.
    const value: unknown = node.evaluate({ ...scope, ln: Math.log });
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

/** Relative closeness for comparing evaluated values. */
export function close(a: number, b: number, relative = 1e-9): boolean {
  return Math.abs(a - b) <= relative * Math.max(1, Math.abs(a), Math.abs(b));
}

const SAMPLE_POINTS = 12;
const MIN_VALID_POINTS = 6;
/** Width of the interval points come from. The wider ones are only tried when the first gives too few valid points, e.g. ln(x - 5). */
const SPREADS = [6, 30, 120];

/**
 * Compares two expressions by evaluating them at seeded random points.
 * Points where either side is undefined (e.g. sqrt of a negative) are
 * skipped; at least MIN_VALID_POINTS must agree, further from 0 if need be.
 */
export function equivalentAt(
  a: MathNode,
  b: MathNode,
  variables: readonly string[],
  compare: (x: number, y: number) => boolean = close
): boolean {
  if (variables.length === 0) {
    const x = evalReal(a);
    const y = evalReal(b);
    return x !== null && y !== null && compare(x, y);
  }
  const rng = createRng(20261202);
  let valid = 0;
  for (const spread of SPREADS) {
    for (let attempt = 0; attempt < SAMPLE_POINTS * 4 && valid < SAMPLE_POINTS; attempt += 1) {
      const scope: Record<string, number> = {};
      for (const v of variables) {
        // avoid 0 and small integers where special cases hide differences
        scope[v] = (rng.next() - 0.5) * spread + (rng.bool() ? 0.137 : -0.291);
      }
      const x = evalReal(a, scope);
      const y = evalReal(b, scope);
      if (x === null || y === null) continue;
      if (!compare(x, y)) return false;
      valid += 1;
    }
    if (valid >= MIN_VALID_POINTS) break;
  }
  return valid >= MIN_VALID_POINTS;
}

/** Removes redundant parentheses nodes so structure checks see the real shape. */
export function unwrap(node: MathNode): MathNode {
  let n = node;
  while (n.type === "ParenthesisNode") n = (n as unknown as { content: MathNode }).content;
  return n;
}

export type OperatorInfo = { op: string; fn: string; args: MathNode[] };

export function asOperator(node: MathNode): OperatorInfo | null {
  const n = unwrap(node);
  if (n.type !== "OperatorNode") return null;
  const o = n as unknown as OperatorInfo;
  return { op: o.op, fn: o.fn, args: o.args };
}

export function isSum(node: MathNode): boolean {
  const o = asOperator(node);
  return !!o && (o.fn === "add" || o.fn === "subtract");
}

/** Additive terms at the top level: a - b + c -> [a, -b, c] (signs ignored). */
export function topLevelTerms(node: MathNode): MathNode[] {
  const o = asOperator(node);
  if (o && (o.fn === "add" || o.fn === "subtract")) {
    return [...topLevelTerms(o.args[0]), ...topLevelTerms(o.args[1])];
  }
  if (o && o.fn === "unaryMinus") return topLevelTerms(o.args[0]);
  return [unwrap(node)];
}

/** Multiplicative factors at the top level: 2(x+1)(x-3) -> [2, x+1, x-3]. */
export function topLevelFactors(node: MathNode): MathNode[] {
  const o = asOperator(node);
  if (o && o.fn === "multiply") return [...topLevelFactors(o.args[0]), ...topLevelFactors(o.args[1])];
  if (o && o.fn === "unaryMinus") return topLevelFactors(o.args[0]);
  return [unwrap(node)];
}

/** True if any node in the tree satisfies the predicate. */
export function some(node: MathNode, predicate: (n: MathNode) => boolean): boolean {
  let found = false;
  node.traverse((n) => {
    if (!found && predicate(n)) found = true;
  });
  return found;
}

/** Constant integer value of a node, or null. */
export function integerValue(node: MathNode): number | null {
  if (symbolsIn(node).size > 0) return null;
  const v = evalReal(node);
  return v !== null && Number.isInteger(v) ? v : null;
}

export function isConstant(node: MathNode): boolean {
  return unwrap(node).type === "ConstantNode";
}
