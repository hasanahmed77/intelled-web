// Standard form helpers for the Standard form templates (pattern catalogue: standard-form.md).
import type { NumberSpec } from "@/features/marking/types";

/** A number a × 10^e kept as its parts, so powers far beyond a calculator (10^250) stay exact. */
export type SF = { m: number; e: number };

/** Removes float noise: 0.1 + 0.2 → 0.3. */
export function tidy(n: number): number {
  return Number(n.toPrecision(12));
}

/** Puts a × 10^e into standard form: 1 ≤ |a| < 10. */
export function normal({ m, e }: SF): SF {
  if (m === 0) return { m: 0, e: 0 };
  let a = tidy(m);
  let p = e;
  while (Math.abs(a) >= 10) {
    a = tidy(a / 10);
    p += 1;
  }
  while (Math.abs(a) < 1) {
    a = tidy(a * 10);
    p -= 1;
  }
  return { m: a, e: p };
}

export const times = (x: SF, y: SF): SF => ({ m: tidy(x.m * y.m), e: x.e + y.e });
export const divide = (x: SF, y: SF): SF => ({ m: tidy(x.m / y.m), e: x.e - y.e });

/** x ± y, written with the smaller power: 5 × 10^100 − 7 × 10^99 = 43 × 10^99. */
export function add(x: SF, y: SF, sign: 1 | -1 = 1): SF {
  const e = Math.min(x.e, y.e);
  return { m: tidy(x.m * 10 ** (x.e - e) + sign * y.m * 10 ** (y.e - e)), e };
}

/** The value as a JavaScript number (fine for |e| ≤ 300). */
export const value = ({ m, e }: SF): number => tidy(m) * 10 ** e;

/** "3.6 \times 10^{205}" (LaTeX, for inside \( \)). */
export function latex({ m, e }: SF): string {
  return `${tidy(m)} \\times 10^{${e}}`;
}

/** The ordinary number with Pearson's spacing: 34 700 000, 0.000 006 37. */
export function ordinary({ m, e }: SF): string {
  const digits = String(tidy(Math.abs(m))).replace(".", "");
  const point = String(tidy(Math.abs(m))).split(".")[0].length + e; // digits before the decimal point
  let whole: string;
  let frac: string;
  if (point <= 0) {
    whole = "0";
    frac = "0".repeat(-point) + digits;
  } else if (point >= digits.length) {
    whole = digits + "0".repeat(point - digits.length);
    frac = "";
  } else {
    whole = digits.slice(0, point);
    frac = digits.slice(point);
  }
  frac = frac.replace(/0+$/, "");
  const groupWhole = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : whole; // 9800 but 25 100
  const groupFrac = frac.length > 4 ? frac.replace(/(\d{3})(?=\d)/g, "$1 ") : frac; // 0.0275 but 0.000 006 37
  return `${m < 0 ? "-" : ""}${groupWhole}${frac ? `.${groupFrac}` : ""}`;
}

/** The answer in standard form, checked exactly. */
export function sfSpec(x: SF, accuracy?: NumberSpec["accuracy"]): NumberSpec {
  return { type: "number", value: value(normal(x)), standardForm: true, ...(accuracy ? { accuracy } : {}) };
}

/** A correct value in any form (for the method mark). */
export function anyFormSpec(x: SF, accuracy?: NumberSpec["accuracy"]): NumberSpec {
  return { type: "number", value: value(normal(x)), ...(accuracy ? { accuracy } : {}) };
}

/** An ordinary number (no standard form, no working). */
export function ordinarySpec(x: SF): NumberSpec {
  return { type: "number", value: value(normal(x)), form: "plain" };
}
