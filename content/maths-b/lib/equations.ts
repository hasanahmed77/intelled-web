// Helpers for the equations templates (pattern catalogue: equations.md).
import type { ExactSpec, NumberSpec } from "@/features/marking/types";
import { gcd } from "./algebra";

/** p/q reduced, denominator positive. */
export function reduced(p: number, q: number): [number, number] {
  const g = gcd(p, q) || 1;
  const s = q < 0 ? -1 : 1;
  return [(s * p) / g, (s * q) / g];
}

/** An answer p/q: a whole number, or a fraction in its simplest form (decimals that equal it are accepted). */
export function solutionSpec(p: number, q: number): NumberSpec | ExactSpec {
  const [n, d] = reduced(p, q);
  return d === 1 ? { type: "number", value: n } : { type: "exact", value: `${n}/${d}`, simplestFraction: true, decimalOk: true };
}

/** p/q as LaTeX: -\frac{7}{3}, 4. */
export function solutionLatex(p: number, q: number): string {
  const [n, d] = reduced(p, q);
  return d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
}

/** k(...) with k = 1 or −1 written without the 1. */
export const coef = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);

/** A signed number to append: " + 3", " - 3". */
export const signed = (k: number) => (k < 0 ? ` - ${-k}` : ` + ${k}`);

/** A quadratic divided by the HCF of its coefficients, with a positive x² coefficient. */
export function primitive(q: number[]): number[] {
  const g = q.reduce((acc, c) => gcd(acc, c), 0) || 1;
  const s = q[0] < 0 ? -1 : 1;
  return q.map((c) => (s * c) / g);
}
