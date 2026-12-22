// Statistics helpers for S1: tables as diagrams, quartiles, summaries and the Normal distribution.
import { renderValueTable } from "@/features/content/diagrams/table";
import type { ExactSpec, NumberSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { dp, fracValue, sf } from "./common";

export type Cell = number | string | null;
/** A table drawn as a diagram, with every value in the alt text. */
export function tableOf(rows: Array<[string, Cell[]]>): { svg: string; alt: string } {
  return { svg: renderValueTable({ rows: rows.map(([label, values]) => ({ label, values })) }), alt: rows.map(([label, values]) => `${label}: ${values.map((v) => (v === null ? "blank" : v)).join(", ")}`).join(". ") + "." };
}
export const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
export const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
/** Rounded to a few places, to clear binary rounding noise: 0.1 + 0.2 → 0.3. */
export const tidy = (x: number) => Number(x.toFixed(8)) + 0;
export const shown = (x: number, figures = 4) => `${Number(x.toPrecision(figures))}`;

/** Quartiles by the S1 rule: a whole position is averaged with the next one, otherwise round up. */
export function quartiles(data: number[]): [number, number, number] {
  const xs = sorted(data), at = (p: number) => { const k = xs.length * p; return Number.isInteger(k) ? (xs[k - 1] + xs[k]) / 2 : xs[Math.ceil(k) - 1]; };
  return [at(0.25), at(0.5), at(0.75)];
}

const half = (v: number, unit: number) => Math.abs((((v / unit) % 1) + 1) % 1 - 0.5);
/** A value far enough from a rounding edge at n significant figures. */
export function clearSf(v: number, figures: number, margin = 0.04): boolean {
  if (v === 0) return false;
  return half(v, 10 ** (Math.floor(Math.log10(Math.abs(v))) - figures + 1)) > margin;
}
/** An answer to 3 significant figures (awrt), exact when it terminates sooner. */
export const awrt = (v: number, figures = 3): NumberSpec => sf(v, figures);
export const near = (value: number, min: number, max: number): NumberSpec => ({ type: "number", value, accuracy: { kind: "range", min, max } });
export { dp };

/** Φ(z), accurate to about 1e-12. */
export function phi(z: number): number {
  if (z < 0) return 1 - phi(-z);
  if (z > 8) return 1;
  let term = z, total = z;
  for (let n = 1; n < 200; n++) { term *= (z * z) / (2 * n + 1); total += term; if (term < 1e-16) break; }
  return 0.5 + (total * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI);
}
/** The z value with Φ(z) = p. */
export function invPhi(p: number): number {
  let lo = -8, hi = 8;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (phi(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** P(Z > z) → z, as printed in the S1 percentage points table (4 d.p.). */
export const UPPER: Array<[number, number]> = [[0.4, 0.2533], [0.3, 0.5244], [0.2, 0.8416], [0.15, 1.0364], [0.1, 1.2816], [0.05, 1.6449], [0.025, 1.96], [0.01, 2.3263], [0.005, 2.5758]];

export const pickSome = <T,>(rng: Rng, xs: readonly T[], n: number): T[] => {
  const pool = [...xs], out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  return out;
};

/** Whether a fraction is a terminating decimal. */
export const terminates = (d: number) => { let n = Math.abs(d); while (n % 2 === 0) n /= 2; while (n % 5 === 0) n /= 5; return n === 1; };
/**
 * A probability: any equal fraction or decimal. When the decimal doesn't terminate, a decimal that
 * rounds to the same 3 significant figures is also right (Pearson's "awrt").
 */
export function prob(r: [number, number]): ExactSpec | NumberSpec {
  return terminates(r[1]) ? { type: "exact", value: fracValue(r[0], r[1]) } : sf(r[0] / r[1], 3);
}
/** A probability as LaTeX: 0.35 when it is a short decimal, otherwise a fraction. */
export const probL = (r: [number, number]) => { const v = r[0] / r[1]; return Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 ? `${tidy(v)}` : `\\frac{${r[0]}}{${r[1]}}`; };
