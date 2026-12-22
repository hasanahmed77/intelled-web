// Shared by the M1 templates: i, j vectors, answers that use g = 9.8, and slopes with exact sines.
import type { NumberSpec, TupleSpec } from "@/features/marking/types";
import { near, tidy } from "./stats";
import { ijk } from "./vec";

export const g = 9.8;
/** Told to the student whenever a question needs g. */
export const G_NOTE = "Use \\(g = 9.8\\) m s\\(^{-2}\\), and give answers that use \\(g\\) to 2 or 3 significant figures.";

const place = (v: number) => 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2);
/**
 * An answer worked out with g = 9.8. Pearson accepts 2 or 3 significant figures, so the range covers
 * both roundings of the value and a small slip from rounding early.
 */
export function byG(v: number): NumberSpec {
  const two = Number(v.toPrecision(2)), t = 0.6 * place(v);
  return near(Number(v.toPrecision(3)), tidy(Math.min(v, two) - t), tidy(Math.max(v, two) + t));
}
/** An exact or 3 significant figure answer that doesn't use g, with room for rounding early. */
export const about = (v: number): NumberSpec => near(Number(v.toPrecision(3)), tidy(v - 0.75 * place(v)), tidy(v + 0.75 * place(v)));
export const plain = (value: number): NumberSpec => ({ type: "number", value: tidy(value) });
export const s3 = (v: number) => `${Number(v.toPrecision(3))}`;
/** Whether v has at most `places` decimals. */
export const neatTo = (v: number, places = 1) => Math.abs(v * 10 ** places - Math.round(v * 10 ** places)) < 1e-6;

export type V2 = [number, number];
/** 3i - 2j */
export const ij = (v: V2) => ijk([v[0], v[1], 0]);
export const ijSpec = (v: V2): TupleSpec => ({ type: "tuple", items: v.map((x) => plain(x)) });
export const mag = (v: V2) => Math.hypot(v[0], v[1]);
export const HOW_IJ = "Give the \\(\\mathbf{i}\\) and \\(\\mathbf{j}\\) parts as a pair, such as \\((3, -2)\\) for \\(3\\mathbf{i} - 2\\mathbf{j}\\).";

/** tan α = p/q with an exact sine and cosine. */
export const SLOPES = [
  { tan: "\\frac{3}{4}", sin: 0.6, cos: 0.8, sinL: "\\frac{3}{5}", cosL: "\\frac{4}{5}" },
  { tan: "\\frac{4}{3}", sin: 0.8, cos: 0.6, sinL: "\\frac{4}{5}", cosL: "\\frac{3}{5}" },
  { tan: "\\frac{5}{12}", sin: 5 / 13, cos: 12 / 13, sinL: "\\frac{5}{13}", cosL: "\\frac{12}{13}" },
  { tan: "\\frac{7}{24}", sin: 0.28, cos: 0.96, sinL: "\\frac{7}{25}", cosL: "\\frac{24}{25}" }
];
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
