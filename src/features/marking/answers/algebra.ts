import type { MathNode } from "mathjs";
import {
  asOperator,
  close,
  equivalentAt,
  evalReal,
  isSum,
  math,
  parseMath,
  some,
  symbolsIn,
  topLevelFactors,
  topLevelTerms,
  unwrap
} from "@/features/marking/expr";
import {
  CORRECT,
  wrong,
  type CheckResult,
  type EquationSpec,
  type ExpressionForm,
  type ExpressionSpec
} from "@/features/marking/types";

/** No product or power of a bracketed sum left: (x+1)(x+2) and (x+1)^2 aren't expanded. */
export function isExpanded(node: MathNode): boolean {
  return !some(node, (n) => {
    const o = asOperator(n);
    if (!o) return false;
    if (o.fn === "multiply") return o.args.some(isSum);
    if (o.fn === "pow") return isSum(o.args[0]);
    return false;
  });
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Integer polynomial coefficients (constant term first) for a one-variable factor, or null. */
function integerCoefficients(node: MathNode): number[] | null {
  try {
    const r = math.rationalize(node.toString(), {}, true) as unknown as {
      coefficients: MathNode[] | number[];
      variables: string[];
      denominator: MathNode | null;
    };
    if (r.variables.length !== 1 || (r.denominator && r.denominator.toString() !== "1")) return null;
    const coeffs = r.coefficients.map((c) => Number(typeof c === "number" ? c : (c as MathNode).evaluate()));
    return coeffs.every(Number.isInteger) ? coeffs : null;
  } catch {
    return null;
  }
}

/** Integer coefficients (constant term first) of a polynomial in at most one letter, or null. */
function polynomialCoefficients(node: MathNode): { coeffs: number[]; variable: string | null } | null {
  if (symbolsIn(node).size === 0) {
    const v = evalReal(node, {});
    return v !== null && Number.isInteger(v) ? { coeffs: [v], variable: null } : null;
  }
  if (symbolsIn(node).size !== 1) return null;
  const coeffs = integerCoefficients(node);
  return coeffs ? { coeffs, variable: [...symbolsIn(node)][0] } : null;
}

/** Remainder of p ÷ q (coefficients constant term first), dropping near-zero leading terms. */
function polyRemainder(p: number[], q: number[]): number[] {
  const r = [...p];
  while (r.length >= q.length) {
    const factor = r[r.length - 1] / q[q.length - 1];
    for (let i = 0; i < q.length; i++) r[r.length - q.length + i] -= factor * q[i];
    r.pop();
    while (r.length && Math.abs(r[r.length - 1]) < 1e-9) r.pop();
  }
  return r;
}

/** Degree of the highest common factor of two polynomials (0 when they only share numbers). */
function commonFactorDegree(p: number[], q: number[]): number {
  let [a, b] = [p, q];
  while (b.length) [a, b] = [b, polyRemainder(a, b)];
  return a.length - 1;
}

const isDivide = (n: MathNode) => asOperator(n)?.fn === "divide";

/**
 * A single fraction in its lowest terms (or no fraction at all): numerator and denominator are
 * integer polynomials in one letter with no common factor, neither a number (50 − 8x over 28)
 * nor a bracket ((x + 2) top and bottom), and no fraction inside either.
 */
export function isSingleFractionInLowestTerms(node: MathNode): boolean {
  let n = unwrap(node);
  const minus = asOperator(n);
  if (minus?.fn === "unaryMinus") n = unwrap(minus.args[0]);
  const o = asOperator(n);
  const [top, bottom] = o?.fn === "divide" ? [o.args[0], o.args[1]] : [n, null];
  if (some(top, isDivide) || (bottom && some(bottom, isDivide))) return false;
  const N = polynomialCoefficients(top);
  const D = bottom ? polynomialCoefficients(bottom) : { coeffs: [1], variable: null };
  if (!N || !D) return false;
  if (N.variable && D.variable && N.variable !== D.variable) return false;
  if ([...N.coeffs, ...D.coeffs].reduce((g, c) => gcd(g, c), 0) !== 1) return false;
  return commonFactorDegree(N.coeffs, D.coeffs) === 0;
}

function isPerfectSquare(n: number): boolean {
  if (n < 0) return false;
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
}

function divisors(n: number): number[] {
  const m = Math.abs(n);
  const out: number[] = [];
  for (let d = 1; d <= m; d += 1) if (m % d === 0) out.push(d, -d);
  return out;
}

/** The number multiplying a term: 12 in 12xy, 1 in x^2 (null if the term isn't a simple product). */
function numberInFront(term: MathNode): number | null {
  let k = 1;
  for (const f of topLevelFactors(term)) {
    const u = unwrap(f);
    if (u.type === "ConstantNode") k *= Number((u as unknown as { value: number }).value);
    else if (symbolsIn(u).size === 0) return null;
  }
  return k;
}

/** A sum factor that can't be factorised further over the integers. */
function isIrreducibleFactor(factor: MathNode, variables: string[]): boolean {
  const terms = topLevelTerms(factor);
  // common variable in every term: x^2 + 3x still has x in common
  for (const v of variables) {
    if (terms.every((t) => symbolsIn(t).has(v))) return false;
  }
  // whole numbers only, with no common factor: 9 + 12xy still has 3 in common; x + 0.5 isn't over the integers
  const numbers = terms.map(numberInFront);
  if (numbers.every((n) => n !== null)) {
    if (numbers.some((n) => !Number.isInteger(n))) return false;
    if (numbers.reduce((g: number, n) => gcd(g, n as number), 0) > 1) return false;
  }
  const coeffs = integerCoefficients(factor);
  if (!coeffs) return true; // multi-variable or non-polynomial: accept if no common factor above
  const nonZero = coeffs.filter((c) => c !== 0);
  if (nonZero.reduce((g, c) => gcd(g, c), 0) > 1) return false; // 2x + 4
  const degree = coeffs.length - 1;
  if (degree === 2) {
    const [c, b, a] = coeffs;
    return !isPerfectSquare(b * b - 4 * a * c);
  }
  if (degree >= 3) {
    // rational root theorem: a root p/q means a linear factor
    const lead = coeffs[degree];
    const constant = coeffs[0];
    if (constant === 0) return false;
    for (const p of divisors(constant)) {
      for (const q of divisors(lead)) {
        const x = p / q;
        const value = coeffs.reduce((sum, c, i) => sum + c * x ** i, 0);
        if (Math.abs(value) < 1e-9) return false;
      }
    }
  }
  return true;
}

/**
 * Fully factorised: a product (or a power of a bracket) where no factor can be
 * factorised further and no common number is left inside a bracket.
 */
export function isFullyFactorised(node: MathNode, variables: string[]): boolean {
  const o = asOperator(node);
  if (o && o.fn === "pow" && isSum(o.args[0])) return isIrreducibleFactor(unwrap(o.args[0]), variables);
  const factors = topLevelFactors(node);
  if (factors.length < 2) return false;
  if (!factors.some(isSum) && !factors.some((f) => asOperator(f)?.fn === "pow")) return false;
  return factors.every((f) => {
    const p = asOperator(f);
    const base = p && p.fn === "pow" ? unwrap(p.args[0]) : f;
    return isSum(base) ? isIrreducibleFactor(base, variables) : true;
  });
}

function nodeCount(node: MathNode): number {
  let count = 0;
  node.traverse((n) => {
    if (n.type !== "ParenthesisNode") count += 1;
  });
  return count;
}

/** No more complicated than the expected answer, and no like terms or number-only operations left. */
export function isSimplified(node: MathNode, expected: MathNode): boolean {
  if (nodeCount(node) > nodeCount(expected)) return false;
  return !some(node, (n) => {
    const o = asOperator(n);
    return !!o && o.fn !== "unaryMinus" && o.args.every((a) => symbolsIn(a).size === 0 && unwrap(a).type === "ConstantNode")
      && !(o.fn === "divide"); // 3/4 is a value, not an unfinished operation
  });
}

function meetsForm(node: MathNode, expected: MathNode, form: ExpressionForm, variables: string[]): boolean {
  switch (form) {
    case "any":
      return true;
    case "expanded":
      // no brackets left and like terms collected (no more terms than the expected answer)
      return isExpanded(node) && topLevelTerms(node).length <= topLevelTerms(expected).length;
    case "factorised":
      return isFullyFactorised(node, variables);
    case "simplified":
      return isSimplified(node, expected);
    case "prime-factors":
      return isPrimePowerProduct(node);
    case "fraction":
      return isSingleFractionInLowestTerms(node);
  }
}

function isPrimeNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

/** A prime as a written number (not 4, not 1, not 2·3 worked out). */
function primeConstant(node: MathNode): boolean {
  const n = unwrap(node);
  return n.type === "ConstantNode" && isPrimeNumber(Number((n as unknown as { value: unknown }).value));
}

/**
 * A product of primes and powers of primes, the powers anything (2^2 × 3^(x+1) × 7^x).
 * Repeated primes are fine (2 × 2 × 3^x); a composite number (4 × 3^x) or a sign isn't.
 */
export function isPrimePowerProduct(node: MathNode): boolean {
  if (asOperator(node)?.fn === "unaryMinus") return false;
  return topLevelFactors(node).every((factor) => {
    if (primeConstant(factor)) return true;
    const o = asOperator(factor);
    return o?.fn === "pow" && primeConstant(o.args[0]);
  });
}

function parseExpected(value: string): MathNode {
  const node = parseMath(value);
  if (!node) throw new Error(`spec value can't be parsed: ${value}`);
  return node;
}

/** "d = 2e + 1" or "2e + 1 = d" -> "2e + 1" when d is the spec's subject; anything else unchanged. */
function withoutSubject(raw: string, subject: string | undefined): string {
  if (!subject) return raw;
  const parts = raw.split("=");
  if (parts.length !== 2) return raw;
  const [left, right] = parts.map((p) => p.trim());
  if (left === subject) return right;
  if (right === subject) return left;
  return raw;
}

/** The constant of integration's letter in a canonical answer: c, unless the question uses c. */
function constantLetter(variables: readonly string[]): string {
  return ["c", "k", "A"].find((l) => !variables.includes(l)) as string;
}

/** The node with every `letter` replaced by a number. */
function substitute(node: MathNode, letter: string, value: number): MathNode {
  return node.transform((n) =>
    n.type === "SymbolNode" && (n as unknown as { name: string }).name === letter ? new math.ConstantNode(value) : n
  );
}

/** True if f(k = 1) − f(k = 0) is the same non-zero number everywhere: k is added, as + c is. */
function addsConstant(node: MathNode, letter: string, variables: string[]): boolean {
  const difference = math.parse(`(${substitute(node, letter, 1).toString()}) - (${substitute(node, letter, 0).toString()})`);
  let step: number | null = null;
  return equivalentAt(difference, math.parse("1"), variables, (x) => {
    if (close(x, 0)) return false;
    step ??= x;
    return close(x, step, 1e-7);
  });
}

export function checkExpression(spec: ExpressionSpec, input: string): CheckResult {
  const raw = withoutSubject(input, spec.subject);
  if (!raw.trim()) return wrong("empty");
  if (raw.includes("=")) return wrong("unreadable");
  const node = parseMath(raw);
  if (!node) return wrong("unreadable");
  const others = [...symbolsIn(node)].filter((name) => !spec.variables.includes(name));
  if (others.length > (spec.plusConstant ? 1 : 0)) return wrong("unknown-variable");
  const expected = parseExpected(spec.value);

  if (spec.plusConstant) {
    const [letter] = others;
    const withoutConstant = letter ? substitute(node, letter, 0) : node;
    if (!equivalentAt(withoutConstant, expected, spec.variables)) return wrong("wrong");
    if (!letter || !addsConstant(node, letter, spec.variables)) return wrong("constant");
    const expectedWithConstant = parseExpected(`${spec.value} + ${letter}`);
    if (!meetsForm(node, expectedWithConstant, spec.form ?? "any", spec.variables)) return wrong("form");
    return CORRECT;
  }

  if (!equivalentAt(node, expected, spec.variables)) return wrong("wrong");
  if (!meetsForm(node, expected, spec.form ?? "any", spec.variables)) return wrong(spec.form === "prime-factors" ? "prime-factors" : "form");
  return CORRECT;
}

function sides(raw: string): [MathNode, MathNode] | null {
  const parts = raw.split("=");
  if (parts.length !== 2) return null;
  const left = parseMath(parts[0]);
  const right = parseMath(parts[1]);
  return left && right ? [left, right] : null;
}

/** Only whole numbers written: no division, decimals, functions (surds, logs), π or e. */
export function writtenWithIntegers(node: MathNode): boolean {
  return !some(node, (n) => {
    if (n.type === "ConstantNode") return !Number.isInteger(Number((n as unknown as { value: unknown }).value));
    if (n.type === "FunctionNode") return true;
    if (n.type === "SymbolNode") return ["pi", "e"].includes((n as unknown as { name: string }).name);
    return asOperator(n)?.fn === "divide";
  });
}

/** Same equation if (lhs − rhs) of one is a non-zero constant multiple of the other's. */
export function checkEquation(spec: EquationSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  if (!raw.includes("=")) return wrong("not-equation");
  const student = sides(raw);
  if (!student) return wrong("unreadable");
  for (const node of student) {
    for (const name of symbolsIn(node)) {
      if (!spec.variables.includes(name)) return wrong("unknown-variable");
    }
  }
  const expected = sides(spec.value);
  if (!expected) throw new Error(`equation spec value can't be parsed: ${spec.value}`);

  const s = math.parse(`(${student[0].toString()}) - (${student[1].toString()})`);
  const e = math.parse(`(${expected[0].toString()}) - (${expected[1].toString()})`);

  let ratio: number | null = null;
  const sameUpToMultiple = (x: number, y: number) => {
    if (close(y, 0, 1e-12)) return close(x, 0, 1e-9);
    const r = x / y;
    if (ratio === null) {
      if (close(r, 0)) return false;
      ratio = r;
      return true;
    }
    return close(r, ratio, 1e-7);
  };
  if (spec.variables.length === 0 && evalReal(s) === null) return wrong("unreadable");
  if (!equivalentAt(s, e, spec.variables, sameUpToMultiple) || ratio === null) return wrong("wrong");
  if (spec.integerCoefficients && !student.every(writtenWithIntegers)) return wrong("form");
  return CORRECT;
}

export function canonicalAlgebra(spec: ExpressionSpec | EquationSpec): string {
  if (spec.type === "expression" && spec.plusConstant) return `${spec.value} + ${constantLetter(spec.variables)}`;
  return spec.value;
}
