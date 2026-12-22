// LaTeX for exact values such as 3π/4, 2π(e⁴ - 1) and a fraction in front of a function.
import { Q, fracLatex } from "./common";

type R = [number, number];
/** A multiple of π: 1/3 → π/3, 6 → 6π. */
export const piL = (r: R) => {
  const n = Math.abs(r[0]), s = r[0] < 0 ? "-" : "";
  if (r[0] === 0) return "0";
  return r[1] === 1 ? `${s}${n === 1 ? "" : n}\\pi` : `${s}\\frac{${n === 1 ? "" : n}\\pi}{${r[1]}}`;
};
/** A fraction used as a coefficient: 1 → "", -1 → "-", 3/2 → \frac{3}{2}. */
export const lead = (n: number, d = 1) => { const r = Q(n, d), s = fracLatex(r[0], r[1]); return s === "1" ? "" : s === "-1" ? "-" : s; };
/** "+ 3/2 body" or "- body" */
export const plusL = (n: number, d: number, body: string) => `${n * d < 0 ? "-" : "+"} ${body ? lead(Math.abs(n), Math.abs(d)) : fracLatex(...Q(Math.abs(n), Math.abs(d)))}${body}`;
/** ln of a fraction or whole number. */
export const lnL = (r: R) => (r[1] === 1 ? `\\ln ${r[0]}` : `\\ln\\left(${fracLatex(r[0], r[1])}\\right)`);
