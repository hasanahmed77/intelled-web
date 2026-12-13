// Surds and fractions for the Indices and surds templates (patterns IS1–IS9).
import type { ExactSpec, SurdForm } from "@/features/marking/types";
import { gcd } from "./number";

/** √n = k√m with m square-free (m = 1 when n is a square). */
export function simplifyRoot(n: number): { k: number; m: number } {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f += 1) {
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  }
  return { k, m };
}

export const isSquareFree = (n: number) => n > 1 && simplifyRoot(n).k === 1;

/** a + b√c in LaTeX: "1 + 2\sqrt{2}", "-4 + \sqrt{15}", "3\sqrt{5}", "-\sqrt{2}", "7". */
export function surdLatex(a: number, b: number, c: number): string {
  const root = (coefficient: number) => {
    const size = Math.abs(coefficient);
    return `${size === 1 ? "" : size}\\sqrt{${c}}`;
  };
  if (b === 0) return `${a}`;
  if (a === 0) return `${b < 0 ? "-" : ""}${root(b)}`;
  return `${a} ${b < 0 ? "-" : "+"} ${root(b)}`;
}

/** The same value for the marking engine, also shown as the answer: "1 + 2√2", "3 − √5" as "3 - √5". */
export function surdValue(a: number, b: number, c: number): string {
  if (b === 0) return `${a}`;
  const size = Math.abs(b);
  const root = `${size === 1 ? "" : size}√${c}`;
  if (a === 0) return `${b < 0 ? "-" : ""}${root}`;
  return `${a} ${b < 0 ? "-" : "+"} ${root}`;
}

/** An exact answer a + b√c, simplified, in Pearson's "a + b√c" form. */
export const surdSpec = (a: number, b: number, c: number, form: SurdForm = "a+b√c"): ExactSpec => ({
  type: "exact",
  value: surdValue(a, b, c),
  ...(form === "a+b√c" ? { simplestSurd: true } : {}),
  form
});

/** a + √n with no multiplier, the "a + √b" form: "13 + √175". */
export const rootFormSpec = (a: number, n: number): ExactSpec => ({
  type: "exact",
  value: a === 0 ? `√${n}` : `${a} + √${n}`,
  form: "a+√b"
});

export const rootFormLatex = (a: number, n: number) => (a === 0 ? `\\sqrt{${n}}` : `${a} + \\sqrt{${n}}`);

/** p/q in lowest terms with q > 0. */
export function reduce(p: number, q: number): [number, number] {
  if (q === 0) throw new Error("zero denominator");
  const g = gcd(p, q) || 1;
  const sign = q < 0 ? -1 : 1;
  return [(sign * p) / g, (sign * q) / g];
}

/** "\frac{3}{4}", "-\frac{1}{2}", "5" (reduced first). */
export function fracLatex(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  if (d === 1) return `${n}`;
  return `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
}

/** "3/4", "-1/2", "5" (reduced first). */
export function fracValue(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  return d === 1 ? `${n}` : `${n}/${d}`;
}

/** A value as a simplest fraction or whole number (for questions that ask for a fraction: no decimals). */
export const fractionSpec = (p: number, q: number): ExactSpec => ({ type: "exact", value: fracValue(p, q), simplestFraction: true });

/** base^(p/q) in LaTeX, the power reduced: "8^{\frac{2}{3}}", "2^{-3}", "5^{0}". */
export function powerLatex(base: string | number, p: number, q = 1): string {
  return `${base}^{${fracLatex(p, q)}}`;
}
