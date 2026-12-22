// Paired data for the S1 correlation and regression questions: whole-number data in believable contexts.
import type { Rng } from "@/shared/lib/rng";
import { sum } from "./stats";

export type Pair = { x: number[]; y: number[] };
export type PairContext = { intro: string; x: string; y: string; xName: string; yName: string; xUnit: string; yUnit: string; per: string; up: boolean; x0: number; dx: number; slope: number; y0: number; noise: number };

/** x is the explanatory variable, y the response. slope × x + y0 with some noise gives whole numbers. */
export const PAIRS: PairContext[] = [
  { intro: "A shop owner records the midday temperature, \\(x\\) °C, and the number of ice creams sold, \\(y\\)", x: "temperature", y: "ice creams sold", xName: "midday temperature", yName: "number of ice creams sold", xUnit: "°C", yUnit: "ice creams", per: "each extra 1 °C", up: true, x0: 14, dx: 20, slope: 6, y0: 10, noise: 14 },
  { intro: "A teacher records the number of hours, \\(x\\), that students revised and their mark, \\(y\\), in a test", x: "hours", y: "mark", xName: "number of hours of revision", yName: "mark", xUnit: "hours", yUnit: "marks", per: "each extra hour of revision", up: true, x0: 2, dx: 18, slope: 3, y0: 28, noise: 8 },
  { intro: "A dealer records the age, \\(x\\) years, and the price, \\(y\\) hundred dollars, of used cars", x: "age", y: "price", xName: "age", yName: "price", xUnit: "years", yUnit: "hundred dollars", per: "each extra year of age", up: false, x0: 1, dx: 12, slope: -9, y0: 150, noise: 12 },
  { intro: "A farmer records the mass of fertiliser, \\(x\\) kg, used on some plots and the mass of wheat, \\(y\\) kg, from each plot", x: "fertiliser", y: "wheat", xName: "mass of fertiliser", yName: "mass of wheat", xUnit: "kg", yUnit: "kg", per: "each extra 1 kg of fertiliser", up: true, x0: 5, dx: 25, slope: 4, y0: 60, noise: 16 },
  { intro: "A walker records the height, \\(x\\) hundred metres, and the temperature, \\(y\\) °C, at some places on a mountain", x: "height", y: "temperature", xName: "height", yName: "temperature", xUnit: "hundred metres", yUnit: "°C", per: "each extra 100 metres of height", up: false, x0: 3, dx: 22, slope: -1, y0: 30, noise: 3 }
];

export function pickPairs(rng: Rng, c: PairContext, n: number): Pair {
  const x = Array.from({ length: n }, () => c.x0 + rng.int(0, c.dx)).sort((a, b) => a - b);
  return { x, y: x.map((v) => Math.round(c.y0 + c.slope * v + rng.int(-c.noise, c.noise))) };
}

export function summary({ x, y }: Pair) {
  const n = x.length, sx = sum(x), sy = sum(y), sxx = sum(x.map((v) => v * v)), syy = sum(y.map((v) => v * v)), sxy = sum(x.map((v, i) => v * y[i]));
  const Sxx = sxx - (sx * sx) / n, Syy = syy - (sy * sy) / n, Sxy = sxy - (sx * sy) / n, b = Sxy / Sxx;
  return { n, sx, sy, sxx, syy, sxy, Sxx, Syy, Sxy, xbar: sx / n, ybar: sy / n, r: Sxy / Math.sqrt(Sxx * Syy), b, a: sy / n - (b * sx) / n };
}
/** Whether a value has at most `places` decimals. */
export const shortDecimal = (v: number, places = 2) => Math.abs(v * 10 ** places - Math.round(v * 10 ** places)) < 1e-6;
