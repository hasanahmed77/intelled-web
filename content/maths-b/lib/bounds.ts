/**
 * Helpers for Accuracy and bounds templates (pattern catalogue: accuracy-and-bounds.md):
 * rounding to decimal places / significant figures as written, and the bounds of a value
 * given to a degree of accuracy.
 */
import type { NumberSpec, TextSpec } from "@/features/marking/types";

/** How a measurement was rounded: to the nearest `unit` (10, 5, 0.5, 1 …), to dp decimal places or to sf significant figures. */
export type Rounding = { kind: "nearest"; unit: number } | { kind: "dp"; dp: number } | { kind: "sf"; sf: number };

/** Removes float noise: 25.450000000000003 → 25.45. */
export const clean = (n: number): number => Number(n.toPrecision(12));

/** The size of one rounding step for this value (half of it either side gives the bounds). */
export function step(value: number, r: Rounding): number {
  if (r.kind === "nearest") return r.unit;
  if (r.kind === "dp") return 10 ** -r.dp;
  const magnitude = Math.floor(Math.log10(Math.abs(value)) + 1e-9);
  return 10 ** (magnitude - r.sf + 1);
}

/** [lower bound, upper bound] of a rounded value. */
export function bounds(value: number, r: Rounding): [number, number] {
  const half = step(value, r) / 2;
  return [clean(value - half), clean(value + half)];
}

const ORD = ["", "1", "2", "3", "4", "5"];

/** "to the nearest 5 g", "to 1 decimal place", "to 2 significant figures". */
export function roundingText(r: Rounding, unit = ""): string {
  if (r.kind === "nearest") return `to the nearest ${clean(r.unit)}${unit ? ` ${unit}` : ""}`;
  if (r.kind === "dp") return `to ${ORD[r.dp]} decimal place${r.dp === 1 ? "" : "s"}`;
  return `to ${ORD[r.sf]} significant figure${r.sf === 1 ? "" : "s"}`;
}

/** Rounds to dp decimal places (half away from zero), as a number. */
export function roundDp(n: number, dp: number): number {
  const f = 10 ** dp;
  return clean(Math.round((Math.abs(n) + 1e-9) * f) / f) * Math.sign(n);
}

/** The value written to dp decimal places, keeping trailing zeros: (5.896, 2) → "5.90". */
export function writeDp(n: number, dp: number): string {
  return roundDp(n, dp).toFixed(dp);
}

/**
 * The value written to sf significant figures, keeping the zeros that count and
 * no others: (0.046993, 3) → "0.0470", (3456789, 3) → "3460000", (9.996, 3) → "10.0".
 */
export function writeSf(n: number, sf: number): string {
  if (n === 0) return "0";
  const rounded = Number(Math.abs(n).toPrecision(sf));
  const magnitude = Math.floor(Math.log10(rounded) + 1e-9);
  const dp = Math.max(0, sf - 1 - magnitude);
  return `${n < 0 ? "-" : ""}${rounded.toFixed(dp)}`;
}

/** "3460000" → "3,460,000" (for accepting either way of grouping). */
export const withCommas = (s: string, sep = ","): string => s.replace(/^(-?\d+)/, (w) => w.replace(/\B(?=(\d{3})+$)/g, sep));

/** A rounded answer where the written form matters: "0.0470" (not 0.047), "5.90". */
export function writtenSpec(written: string): TextSpec {
  return { type: "text", accept: [...new Set([written, withCommas(written), withCommas(written, " ")])] };
}

/** A bound as a number box (exact). */
export function boundSpec(value: number, units: readonly string[] = []): NumberSpec {
  return { type: "number", value: clean(value), ...(units.length ? { units: [...units] } : {}) };
}

/** A final bound to 3 s.f. (awrt), with units if any. */
export function sf3Spec(value: number, units: readonly string[] = []): NumberSpec {
  return { type: "number", value: clean(value), accuracy: { kind: "sf", sf: 3 }, ...(units.length ? { units: [...units] } : {}) };
}

/** A number for display in text or LaTeX without float noise. */
export const show = (n: number): string => String(clean(n));

/** A calculated value for working: the value itself if it has at most 7 significant figures, else 7 figures and "…". */
export function approx(v: number): string {
  const seven = Number(v.toPrecision(7));
  return clean(v) === seven ? show(seven) : `${show(seven)}\\ldots`;
}
