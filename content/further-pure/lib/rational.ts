// Exact rational arithmetic for templates: a rational is [numerator, denominator] with denominator > 0.
import { gcd, lcm } from "../../maths-b/lib/number";
import { fracLatex, fracValue, reduce } from "./logs";

export type Q = [number, number];

export const Q = (n: number, d = 1): Q => reduce(n, d);
export const add = (a: Q, b: Q): Q => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const sub = (a: Q, b: Q): Q => add(a, neg(b));
export const mul = (a: Q, b: Q): Q => Q(a[0] * b[0], a[1] * b[1]);
export const div = (a: Q, b: Q): Q => Q(a[0] * b[1], a[1] * b[0]);
export const neg = (a: Q): Q => [-a[0], a[1]];
export const pow = (a: Q, n: number): Q => Q(a[0] ** n, a[1] ** n);
export const isZero = (a: Q) => a[0] === 0;
export const eq = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1];
export const value = (a: Q) => a[0] / a[1];
export const latex = (a: Q) => fracLatex(a[0], a[1]);
export const text = (a: Q) => fracValue(a[0], a[1]);

/** x² − Sx + P = 0 scaled to integer coefficients with no common factor and a positive x² term: [a, b, c]. */
export function integerQuadratic(S: Q, P: Q): [number, number, number] {
  const L = lcm(S[1], P[1]);
  let [a, b, c] = [L, (-S[0] * L) / S[1], (P[0] * L) / P[1]];
  const g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1;
  [a, b, c] = [a / g, b / g, c / g];
  return [a, b, c];
}
