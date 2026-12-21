// Sums of powers k·xⁿ (rational k and n) for the IAL calculus templates: display, engine text, derivative, integral, exact values.
import type { Q as Rat } from "../../further-pure/lib/rational";
import { Q, add, fracLatex, mul } from "./common";
import { monoV } from "./common";

export type Term = [Rat, Rat]; // [k, n]

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const red = ([p, q]: Rat): Rat => {
  const g = gcd(p, q) || 1;
  const s = q < 0 ? -1 : 1;
  return [(s * p) / g + 0, (s * q) / g];
};
const same = (a: Rat, b: Rat) => a[0] * b[1] === b[0] * a[1];

/** Collect like powers, drop zeros, highest power first. */
export function tidy(terms: Term[]): Term[] {
  const out: Term[] = [];
  for (const [k, n] of terms) {
    const i = out.findIndex(([, m]) => same(m, n));
    if (i >= 0) out[i] = [add(out[i][0], k), out[i][1]];
    else out.push([red(k), red(n)]);
  }
  return out.filter(([k]) => k[0] !== 0).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]);
}
export const diff = (terms: Term[]): Term[] => tidy(terms.filter(([, n]) => n[0] !== 0).map(([k, n]) => [mul(k, n), add(n, Q(-1))]));
/** ∫ (n ≠ −1), without the constant. */
export const integrate = (terms: Term[]): Term[] => tidy(terms.map(([k, n]) => { const m = add(n, Q(1)); return [mul(k, [m[1], m[0]]), m]; }));
export const timesPower = (terms: Term[], p: Rat): Term[] => tidy(terms.map(([k, n]) => [k, add(n, p)]));
export const times = (a: Term[], b: Term[]): Term[] => tidy(a.flatMap(([k, n]) => b.map(([l, m]) => [mul(k, l), add(n, m)] as Term)));

/** Engine text: "(3)*x^(2) + (-1/2)*x^(-1/2)". */
export const termsV = (terms: Term[]) => (terms.length ? tidy(terms).map(([k, n]) => monoV(k, n)).join(" + ") : "0");

function body([n0, n1]: Rat): { top: string; bottom: string } {
  // x^n as something to put on top (n > 0) or underneath (n < 0)
  const m: Rat = [Math.abs(n0), n1];
  const s = m[1] === 1 ? (m[0] === 1 ? "x" : `x^{${m[0]}}`) : m[1] === 2 && m[0] === 1 ? "\\sqrt{x}" : `x^{${fracLatex(m[0], m[1])}}`;
  return n0 < 0 ? { top: "", bottom: s } : { top: s, bottom: "" };
}
/** "2x^{3} - 5x + \frac{3}{x^{2}} + 4\sqrt{x}" */
export function termsL(terms: Term[], opts: { negatives?: "fraction" | "power" } = {}): string {
  const t = tidy(terms);
  if (!t.length) return "0";
  return t
    .map(([k, n], i) => {
      const neg = k[0] < 0;
      const a: Rat = [Math.abs(k[0]), k[1]];
      let s: string;
      if (n[0] === 0) s = fracLatex(a[0], a[1]);
      else if (n[0] < 0 && opts.negatives !== "power") {
        const { bottom } = body(n);
        s = `\\frac{${a[0]}}{${a[1] === 1 ? "" : a[1]}${bottom}}`;
      } else {
        const x = n[0] < 0 ? `x^{${fracLatex(n[0], n[1])}}` : body(n).top;
        s = `${a[0] === a[1] ? "" : fracLatex(a[0], a[1])}${x}`;
      }
      return i === 0 ? `${neg ? "-" : ""}${s}` : ` ${neg ? "-" : "+"} ${s}`;
    })
    .join("");
}

/** xⁿ exactly for a rational x whose numerator and denominator are perfect q-th powers; null otherwise. */
export function rpow(x: Rat, n: Rat): Rat | null {
  if (n[0] === 0) return Q(1);
  const root = (v: number) => {
    if (v < 0 && n[1] % 2 === 0) return null;
    const r = Math.round(Math.sign(v) * Math.abs(v) ** (1 / n[1]));
    return r ** n[1] === v ? r : null;
  };
  const [a, b] = [root(x[0]), root(x[1])];
  if (a === null || b === null) return null;
  if (a === 0) return n[0] > 0 ? Q(0) : null;
  const p = Math.abs(n[0]);
  const v: Rat = red([a ** p, b ** p]);
  return n[0] < 0 ? red([v[1], v[0]]) : v;
}
/** Exact value of the sum at x, or null. */
export function evalAt(terms: Term[], x: Rat): Rat | null {
  let total: Rat = Q(0);
  for (const [k, n] of terms) {
    const p = rpow(x, n);
    if (!p) return null;
    total = add(total, mul(k, p));
  }
  return red(total);
}
export const ratL = (r: Rat) => fracLatex(r[0], r[1]);
