// Polynomial and monomial helpers for the algebra templates (pattern catalogue: algebraic-manipulation.md).

/** A polynomial in one letter, highest power first: [6, 1, -12] is 6x² + x − 12. */
export type Poly = number[];

export function mul(p: Poly, q: Poly): Poly {
  const out = new Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
}

export const add = (p: Poly, q: Poly, sign = 1): Poly => {
  const n = Math.max(p.length, q.length);
  const pp = [...new Array(n - p.length).fill(0), ...p];
  const qq = [...new Array(n - q.length).fill(0), ...q];
  return pp.map((a, i) => a + sign * qq[i]);
};

/** Drops leading zero coefficients. */
export function trim(p: Poly): Poly {
  const i = p.findIndex((c) => c !== 0);
  return i === -1 ? [0] : p.slice(i);
}

function term(c: number, power: number, x: string, first: boolean): string {
  if (c === 0) return "";
  const sign = c < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
  const a = Math.abs(c);
  const coef = power > 0 && a === 1 ? "" : String(a);
  const letter = power === 0 ? "" : power === 1 ? x : `${x}^{${power}}`;
  return `${sign}${coef}${letter}`;
}

/** LaTeX: 6x^{2} + x - 12. */
export function polyLatex(p: Poly, x = "x"): string {
  const t = trim(p);
  let out = "";
  t.forEach((c, i) => {
    out += term(c, t.length - 1 - i, x, out === "");
  });
  return out || "0";
}

/** For the marking engine: 6x^2 + x - 12. */
export const polyValue = (p: Poly, x = "x") => polyLatex(p, x).replace(/\{(\d+)\}/g, "$1");

/** A linear bracket ax + b as LaTeX: (2x - 3), (x + 4). */
export const bracket = (a: number, b: number, x = "x") => `(${polyLatex([a, b], x)})`;

/** A monomial k·u^m·v^n as LaTeX: 8x^{6}y^{9}, x^{-2}, 5. */
export function monoLatex(k: number, letters: [string, number][]): string {
  const body = letters
    .filter(([, p]) => p !== 0)
    .map(([l, p]) => (p === 1 ? l : `${l}^{${p}}`))
    .join("");
  if (!body) return String(k);
  return `${k === 1 ? "" : k === -1 ? "-" : k}${body}`;
}

/** For the marking engine: 8*x^6*y^9 (negative powers in brackets). */
export function monoValue(k: number, letters: [string, number][]): string {
  const parts = letters.filter(([, p]) => p !== 0).map(([l, p]) => (p === 1 ? l : `${l}^(${p})`));
  return [String(k), ...parts].join("*");
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}
