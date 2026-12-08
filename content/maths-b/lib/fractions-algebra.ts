// Helpers for algebraic fraction templates (pattern catalogue: algebraic-fractions.md).
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd, polyLatex, polyValue, trim, type Poly } from "./algebra";

/** The highest common factor of a polynomial's coefficients (positive). */
export const content = (p: Poly) => trim(p).reduce((g, c) => gcd(g, c), 0);

/** A polynomial over a whole number, cancelled and with a positive denominator: [poly, number]. */
export function reduceOverNumber(p: Poly, d: number): [Poly, number] {
  const g = gcd(content(p), d) * Math.sign(d);
  return [trim(p).map((c) => c / g), d / g];
}

/** LaTeX for top over bottom, where each is LaTeX already. */
export const fracLatex = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;

/** A polynomial over a number as LaTeX (no fraction when the number is 1). */
export function polyOverNumberLatex(p: Poly, d: number, x = "x"): string {
  return d === 1 ? polyLatex(p, x) : fracLatex(polyLatex(p, x), String(d));
}

/** For the marking engine: (25 - 4x)/14. */
export function polyOverNumberValue(p: Poly, d: number, x = "x"): string {
  return d === 1 ? polyValue(p, x) : `(${polyValue(p, x)})/${d}`;
}

/** An expression box for a single fraction in its lowest terms. */
export const fractionSpec = (value: string, x = "x"): ExpressionSpec => ({ type: "expression", value, variables: [x], form: "fraction" });

/** An expression box in any equivalent form. */
export const anySpec = (value: string, x = "x"): ExpressionSpec => ({ type: "expression", value, variables: [x] });

/** LaTeX for a product of linear brackets, e.g. (x + 2)(x - 3); a = coefficient of x. */
export function bracketsLatex(factors: [number, number][], x = "x"): string {
  return factors.map(([a, b]) => `(${polyLatex([a, b], x)})`).join("");
}

/** The same for the marking engine. */
export function bracketsValue(factors: [number, number][], x = "x"): string {
  return factors.map(([a, b]) => `(${polyValue([a, b], x)})`).join("*");
}
