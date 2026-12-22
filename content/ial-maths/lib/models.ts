// Shared by the exponential and logarithm templates: constants marked by value, and rounding guards.
import type { ExpressionSpec } from "@/features/marking/types";

/** An exact constant (logs, e, surds) marked by value: ln 5 / 2, e² - 1. */
export const konst = (value: string): ExpressionSpec => ({ type: "expression", value, variables: [] });
/** v isn't close to a rounding boundary at this many significant figures. */
export function safeSf(v: number, figures: number): boolean {
  if (v === 0) return false;
  const m = Math.abs(v) / 10 ** (Math.floor(Math.log10(Math.abs(v))) + 1 - figures);
  return Math.abs((m % 1) - 0.5) > 0.03;
}
export const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);
/** A coefficient before a letter or function: 1 → "", -1 → "-". */
export const co = (n: number) => (n === 1 ? "" : n === -1 ? "-" : `${n}`);
/** "+ 3x", "- x" */
export const sgCo = (n: number, body: string) => `${n < 0 ? "-" : "+"} ${co(Math.abs(n))}${body}`;
/** Short decimal without floating-point noise. */
export const dec = (n: number) => `${Number(n.toFixed(6))}`;
