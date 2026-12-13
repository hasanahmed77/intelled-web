// Vectors in terms of a and b with exact fraction coefficients (patterns V3, V4).
import { reduce } from "./surds";

/** A fraction n/d in lowest terms with d > 0. */
export type Q = [number, number];
export const q = (n: number, d = 1): Q => reduce(n, d);
export const qadd = (x: Q, y: Q): Q => reduce(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
export const qsub = (x: Q, y: Q): Q => qadd(x, [-y[0], y[1]]);
export const qmul = (x: Q, y: Q): Q => reduce(x[0] * y[0], x[1] * y[1]);
export const qdiv = (x: Q, y: Q): Q => reduce(x[0] * y[1], x[1] * y[0]);
export const qnum = (x: Q) => x[0] / x[1];

/** A combination of vectors such as [[q(3, 5), "a"], [q(-2), "b"]]. */
export type Combo = Array<[Q, string]>;

function terms(c: Combo, coefficient: (size: Q) => string, letter: (l: string) => string, times: string): string {
  const parts = c.filter(([k]) => k[0] !== 0);
  if (parts.length === 0) return "0";
  return parts
    .map(([k, l], i) => {
      const size: Q = [Math.abs(k[0]), k[1]];
      const body = size[0] === 1 && size[1] === 1 ? letter(l) : `${coefficient(size)}${times}${letter(l)}`;
      if (i === 0) return k[0] < 0 ? `-${body}` : body;
      return `${k[0] < 0 ? " - " : " + "}${body}`;
    })
    .join("");
}

/** For the marking engine: "3/5*a - 2*b". */
export const comboExpr = (c: Combo) => terms(c, ([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`), (l) => l, "*");

/** LaTeX with bold letters: "\frac{3}{5}\mathbf{a} - 2\mathbf{b}". */
export const comboTex = (c: Combo) => terms(c, ([n, d]) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`), (l) => `\\mathbf{${l}}`, "");

/** A fraction in LaTeX: "\frac{3}{4}", "-\frac{1}{2}", "5". */
export const qTex = ([n, d]: Q) => (d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`);
/** A fraction as typed: "3/4", "-1/2", "5". */
export const qText = ([n, d]: Q) => (d === 1 ? `${n}` : `${n}/${d}`);
