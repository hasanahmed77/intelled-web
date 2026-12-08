/**
 * Helpers for Fractions, percentages and ratio templates (pattern catalogue:
 * fractions-percentages-ratio.md): mixed numbers, ratios and percentage multipliers.
 */
import type { ExactSpec, NumberSpec } from "@/features/marking/types";
import { reduce } from "./surds";

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

/** p/q (positive) as a mixed number: 43/15 → "2 13/15"; whole numbers and proper fractions as they are. */
export function mixedValue(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  if (d === 1) return `${n}`;
  const whole = Math.trunc(n / d);
  const rest = Math.abs(n - whole * d);
  return whole === 0 ? `${n}/${d}` : `${whole} ${rest}/${d}`;
}

/** p/q as LaTeX, mixed when above 1: 43/15 → "2\frac{13}{15}". */
export function mixedLatex(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  if (d === 1) return `${n}`;
  const whole = Math.trunc(n / d);
  const rest = Math.abs(n - whole * d);
  return whole === 0 ? `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}` : `${whole}\\frac{${rest}}{${d}}`;
}

/** An improper fraction in LaTeX without reducing: 17/3 → "\frac{17}{3}". */
export const improperLatex = (p: number, q: number): string => (q === 1 ? `${p}` : `\\frac{${p}}{${q}}`);

/** A fraction answer in simplest form; mixed or improper both accepted (Pearson accepts either). */
export function simplestSpec(p: number, q: number): ExactSpec {
  return { type: "exact", value: mixedValue(p, q), simplestFraction: true };
}

/** Any equivalent fraction (a working box: e.g. an improper fraction not yet simplified). */
export function fractionValueSpec(p: number, q: number): ExactSpec {
  const [n, d] = reduce(p, q);
  return { type: "exact", value: d === 1 ? `${n}` : `${n}/${d}` };
}

/** A ratio a : b : c in simplest form (divided by the HCF of all its parts). */
export function simplifyRatio(parts: number[]): number[] {
  const g = parts.reduce((acc, x) => gcd(acc, x), 0) || 1;
  return parts.map((x) => x / g);
}

export const ratioText = (parts: number[]): string => parts.join(" : ");

/** A percentage answer: "26", "26%" or "26 percent". */
export function percentSpec(value: number, accuracy?: NumberSpec["accuracy"]): NumberSpec {
  return { type: "number", value: Number(value.toPrecision(12)), units: ["percent"], ...(accuracy ? { accuracy } : {}) };
}

/** The multiplier for a percentage change: +20 → 1.2, −8 → 0.92. */
export const multiplier = (percent: number): number => Number((1 + percent / 100).toPrecision(12));
