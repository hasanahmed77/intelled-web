// Shared helpers for the IAL Mathematics templates. Exact rational arithmetic and LaTeX helpers
// come from the Further Pure and Maths B libraries (same conventions), re-exported here.
import type { Template } from "@/features/content/template";
import type { ExactSpec, ExpressionSpec, NumberSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";

export { Q, add, sub, mul, div, neg, pow as qpow, isZero, eq, value, latex, text, integerQuadratic } from "../../further-pure/lib/rational";
export { joinTerms, linear, times, logL, num, sf3, equation, fracLatex, fracValue, fractionSpec, reduce } from "../../further-pure/lib/logs";
export { polyLatex, polyValue, mul as polyMul, add as polyAdd, trim, gcd } from "../../maths-b/lib/algebra";
export type { Poly } from "../../maths-b/lib/algebra";
import { fracLatex, fracValue } from "../../further-pure/lib/logs";
import type { Q as Rat } from "../../further-pure/lib/rational";

export type Pattern<P> = Pick<Template<P>, "pick" | "accept" | "build">;

/** ±1 */
export const sign = (rng: Rng) => (rng.bool() ? 1 : -1);

/** A non-zero integer in [-max, -min] ∪ [min, max]. */
export const nonZero = (rng: Rng, min: number, max: number) => rng.int(min, max) * sign(rng);

/** Exact answer that also accepts an equal terminating decimal. */
export const exactQ = (r: Rat): ExactSpec => ({ type: "exact", value: fracValue(r[0], r[1]), simplestFraction: true, decimalOk: true });

/** Any equal value (working boxes and values that are not asked in a form). */
export const valueQ = (r: Rat): ExactSpec => ({ type: "exact", value: fracValue(r[0], r[1]) });

export const expr = (value: string, variables: string[] = ["x"], extra: Partial<ExpressionSpec> = {}): ExpressionSpec => ({ type: "expression", value, variables, ...extra });

/** A number given to a number of decimal places. */
export const dp = (v: number, places: number): NumberSpec => ({ type: "number", value: Number(v.toFixed(places)), accuracy: { kind: "dp", dp: places } });

/** A number to n significant figures. */
export const sf = (v: number, figures: number): NumberSpec => ({ type: "number", value: Number(v.toPrecision(figures)), accuracy: { kind: "sf", sf: figures } });

/** A monomial k·xⁿ with rational k and n: LaTeX ("\frac{3}{2}x^{\frac{1}{3}}", "4x^{-2}", "x") and engine text. */
export function monoL(k: Rat, n: Rat, x = "x"): string {
  if (k[0] === 0) return "0";
  const nL = n[0] === 0 ? "" : n[0] === n[1] ? x : `${x}^{${fracLatex(n[0], n[1])}}`;
  if (!nL) return fracLatex(k[0], k[1]);
  const kL = k[0] === k[1] ? "" : k[0] === -k[1] ? "-" : fracLatex(k[0], k[1]);
  return `${kL}${nL}`;
}
export function monoV(k: Rat, n: Rat, x = "x"): string {
  if (n[0] === 0) return fracValue(k[0], k[1]);
  return `(${fracValue(k[0], k[1])})*${x}^(${fracValue(n[0], n[1])})`;
}

/** Signed term after the first: " + 3x", " - 2". */
export const signed = (c: number, body = "") => (c < 0 ? ` - ${Math.abs(c) === 1 && body ? "" : Math.abs(c)}${body}` : ` + ${c === 1 && body ? "" : c}${body}`);
