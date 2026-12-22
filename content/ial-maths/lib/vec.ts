// Three-dimensional vectors with whole-number components: arithmetic, LaTeX and answer specs.
import type { ExactSpec, TupleSpec } from "@/features/marking/types";
import { gcd } from "./common";

export type V3 = [number, number, number];
export const vadd = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vmul = (k: number, a: V3): V3 => [k * a[0] + 0, k * a[1] + 0, k * a[2] + 0];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm2 = (a: V3) => dot(a, a);
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const isZero = (a: V3) => a.every((x) => x === 0);
export const parallel = (a: V3, b: V3) => isZero(cross(a, b));
/** The smallest whole-number vector in the same direction. */
export const primitive = (a: V3): V3 => { const g = gcd(gcd(a[0], a[1]), a[2]) || 1; return [a[0] / g, a[1] / g, a[2] / g]; };

export const colL = (a: Array<number | string>) => `\\begin{pmatrix} ${a.join(" \\\\ ")} \\end{pmatrix}`;
export const ptL = (a: V3) => `(${a.join(", ")})`;
/** 2i - j + 3k */
export function ijk(a: V3): string {
  const out = a.map((x, i) => (x === 0 ? "" : `${x < 0 ? "-" : "+"} ${Math.abs(x) === 1 ? "" : Math.abs(x)}\\mathbf{${"ijk"[i]}}`)).filter(Boolean).join(" ");
  return out.replace(/^\+ /, "").replace(/^- /, "-");
}
export const vecSpec = (a: V3, vector?: TupleSpec["vector"]): TupleSpec => ({ type: "tuple", items: a.map((value) => ({ type: "number" as const, value })), ...(vector ? { vector } : {}) });

/** √n = k√r in simplest form. */
export function surd(n: number): [number, number] {
  let k = 1;
  for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; break; }
  return [k, n / (k * k)];
}
export const rootL = (n: number) => { const [k, r] = surd(n); return r === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${r}}`; };
export const rootSpec = (n: number): ExactSpec => ({ type: "exact", value: `sqrt(${n})` });

/** r = a + λd as LaTeX. */
export const lineL = (a: V3, d: V3, s = "\\lambda") => `\\mathbf{r} = ${colL(a)} + ${s}${colL(d)}`;
/** The angle between two vectors in degrees; `acute` for the angle between two lines. */
export function angle(a: V3, b: V3, acute = false): number {
  const c = dot(a, b) / Math.sqrt(norm2(a) * norm2(b));
  return (Math.acos(acute ? Math.abs(c) : c) * 180) / Math.PI;
}
/** 2 × 3 + (-1) × 4 + … */
export const dotL = (a: V3, b: V3) => a.map((x, i) => `${x < 0 ? `(${x})` : x} \\times ${b[i] < 0 ? `(${b[i]})` : b[i]}`).join(" + ");
/** cos θ = n/(√p √q) as LaTeX. */
export const cosL = (n: number, p: number, q: number) => `\\frac{${n}}{${rootL(p)} \\times ${rootL(q)}}`;
