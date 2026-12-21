// Straight-line helpers for the IAL Maths templates: lines as a x + b y + c = 0 with integer, primitive coefficients.
import type { EquationSpec } from "@/features/marking/types";
import { Q, div, fracLatex, joinTerms } from "./common";

export type Rat = [number, number];
/** a x + b y + c = 0 */
export type Line = [number, number, number];

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Primitive integer form with a > 0 (or b > 0 when a = 0). Accepts rational coefficients. */
export function primitive(coefs: [Rat, Rat, Rat]): Line {
  const l = coefs.reduce((m, [, d]) => (m * d) / gcd(m, d), 1);
  let ints = coefs.map(([n, d]) => (n * l) / d) as Line;
  const g = ints.reduce((x, y) => gcd(x, y), 0) || 1;
  ints = ints.map((x) => x / g) as Line;
  if (ints[0] < 0 || (ints[0] === 0 && ints[1] < 0)) ints = ints.map((x) => -x) as Line;
  return ints.map((x) => x + 0) as Line;
}
/** The line through two points. */
export function through(p: [Rat, Rat], q: [Rat, Rat]): Line {
  const a: Rat = [q[1][0] * p[1][1] - p[1][0] * q[1][1], q[1][1] * p[1][1]];
  const b: Rat = [p[0][0] * q[0][1] - q[0][0] * p[0][1], p[0][1] * q[0][1]];
  // c = −(a x1 + b y1)
  const ax: Rat = [a[0] * p[0][0], a[1] * p[0][1]];
  const by: Rat = [b[0] * p[1][0], b[1] * p[1][1]];
  const c: Rat = [-(ax[0] * by[1] + by[0] * ax[1]), ax[1] * by[1]];
  return primitive([a, b, c]);
}
/** The line with gradient m through (x0, y0). */
export function withGradient(m: Rat, p: [Rat, Rat]): Line {
  // y − y0 = m (x − x0)  →  m x − y + (y0 − m x0) = 0
  const mx0: Rat = [m[0] * p[0][0], m[1] * p[0][1]];
  const c: Rat = [p[1][0] * mx0[1] - mx0[0] * p[1][1], p[1][1] * mx0[1]];
  return primitive([m, Q(-1), c]);
}
export const gradient = (l: Line): Rat | null => (l[1] === 0 ? null : div(Q(-l[0]), Q(l[1])));
/** "3x - 4y + 12 = 0" */
export const lineL = (l: Line) => `${joinTerms([[l[0], "x"], [l[1], "y"], [l[2], ""]])} = 0`;
/** "y = \frac{3}{4}x + 3" (b ≠ 0) */
export function slopeL(l: Line): string {
  const m = div(Q(-l[0]), Q(l[1]));
  const c = div(Q(-l[2]), Q(l[1]));
  const mx = m[0] === 0 ? "" : m[0] === m[1] ? "x" : m[0] === -m[1] ? "-x" : `${fracLatex(m[0], m[1])}x`;
  if (!mx) return `y = ${fracLatex(c[0], c[1])}`;
  return `y = ${mx}${c[0] === 0 ? "" : ` ${c[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(c[0]), c[1])}`}`;
}
export const lineSpec = (l: Line, integer = false): EquationSpec => ({
  type: "equation",
  value: `${l[0]}*x + ${l[1]}*y + ${l[2]} = 0`,
  variables: ["x", "y"],
  ...(integer ? { integerCoefficients: true } : {})
});
/** Where two lines meet, or null if parallel. */
export function meet(l: Line, k: Line): [Rat, Rat] | null {
  const det = l[0] * k[1] - k[0] * l[1];
  if (det === 0) return null;
  return [div(Q(l[1] * k[2] - k[1] * l[2]), Q(det)), div(Q(k[0] * l[2] - l[0] * k[2]), Q(det))];
}
export const ptL = ([x, y]: [Rat, Rat]) => `(${fracLatex(x[0], x[1])}, ${fracLatex(y[0], y[1])})`;
/** Divide by the common factor and make the x (else y) coefficient positive: −4x + 2y + 20 → 2x − y − 10. */
export function norm(l: Line): Line {
  const g = l.reduce((x, y) => gcd(x, y), 0) || 1;
  const sg = l[0] < 0 || (l[0] === 0 && l[1] < 0) ? -1 : 1;
  return l.map((c) => (sg * c) / g + 0) as Line;
}
