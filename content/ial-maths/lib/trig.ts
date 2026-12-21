// Solving fn(n·x + s) = c over an interval in degrees, for the IAL trig-equation templates.
import type { NumberSpec, SetSpec } from "@/features/marking/types";
import { dp } from "./common";

export type Fn = "sin" | "cos" | "tan";
const D = Math.PI / 180;

/** Every x in [lo, hi) (or [lo, hi] when closed) with fn(n x + s) = c, in degrees, ascending. */
export function solveDeg(fn: Fn, c: number, n = 1, s = 0, lo = 0, hi = 360, closed = false): number[] {
  if (fn !== "tan" && Math.abs(c) > 1 + 1e-12) return [];
  const p = (fn === "sin" ? Math.asin(c) : fn === "cos" ? Math.acos(Math.max(-1, Math.min(1, c))) : Math.atan(c)) / D;
  const base = fn === "sin" ? [p, 180 - p] : fn === "cos" ? [p, -p] : [p];
  const period = fn === "tan" ? 180 : 360;
  const out = new Set<number>();
  for (let m = -12; m <= 12; m++)
    for (const u of base) {
      const x = (u + period * m - s) / n;
      if (x >= lo - 1e-9 && (closed ? x <= hi + 1e-9 : x < hi - 1e-9)) out.add(Math.round(x * 1e6) / 1e6 + 0);
    }
  return [...out].sort((a, b) => a - b);
}
/** No solution sits within 0.01 of a rounding boundary at 1 d.p. */
export const safe1dp = (xs: number[]) => xs.every((x) => Math.abs(((x * 10) % 1 + 1) % 1 - 0.5) > 0.02);
export const setDp = (xs: number[]): SetSpec => ({ type: "set", items: xs.map((x) => dp(x, 1) as NumberSpec) });
export const listL = (xs: number[]) => xs.map((x) => `${Number(x.toFixed(1))}^{\\circ}`).join(", ");
/** solveDeg in radians: every x in [lo, hi) with fn(n x + s) = c. */
export const solveRad = (fn: Fn, c: number, n = 1, s = 0, lo = 0, hi = 2 * Math.PI): number[] =>
  solveDeg(fn, c, n, s / D, lo / D, hi / D).map((x) => x * D);
/** No value sits near a rounding boundary at the given number of decimal places. */
export const safeDp = (xs: number[], places: number) => xs.every((x) => Math.abs((((x * 10 ** places) % 1) + 1) % 1 - 0.5) > 0.03);
export const setPlaces = (xs: number[], places: number): SetSpec => ({ type: "set", items: xs.map((x) => dp(x, places) as NumberSpec) });
