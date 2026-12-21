// TR1: key points of a transformed sine or cosine curve (pattern catalogue: trigonometric-graphs.md).
// Spec: 1L Graphs of sine, cosine and tangent; transformations.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import type { Pattern } from "../../../lib/common";

/**
 * easy: y = a cos x for 0 ≤ x ≤ 360° (degrees): the minimum and the first x-axis crossing.
 * medium: y = cos(x + k) or sin(x − k) for 0 ≤ x ≤ 2π, k a nice fraction of π: the y-intercept and the minimum.
 * hard: y = sin(x + k) + c or cos(x − k) + c: the maximum and the minimum.
 */
type Params = { fn: "sin" | "cos"; a: number; k: [number, number]; sign: 1 | -1; c: number };

const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
/** p/q π, reduced, as LaTeX and engine text. */
function piQ(p: number, q: number): { L: string; V: string; n: number } {
  const g = gcd(p, q) || 1;
  [p, q] = [p / g, q / g];
  if (q < 0) [p, q] = [-p, -q];
  const n = (p / q) * Math.PI;
  if (p === 0) return { L: "0", V: "0", n };
  const top = `${p < 0 ? "-" : ""}${Math.abs(p) === 1 ? "" : Math.abs(p)}\\pi`;
  return { L: q === 1 ? top : `${p < 0 ? "-" : ""}\\frac{${Math.abs(p) === 1 ? "" : Math.abs(p)}\\pi}{${q}}`, V: q === 1 ? `${p}*pi` : `${p}*pi/${q}`, n };
}
const ex = (value: string): ExactSpec => ({ type: "exact", value });
const point = (x: string, y: string) => ({ type: "tuple" as const, items: [ex(x), ex(y)] });
const EXACT: Record<string, { L: string; V: string }> = {
  "cos6": { L: "\\frac{\\sqrt{3}}{2}", V: "sqrt(3)/2" }, "cos4": { L: "\\frac{\\sqrt{2}}{2}", V: "sqrt(2)/2" }, "cos3": { L: "\\frac{1}{2}", V: "1/2" },
  "sin6": { L: "\\frac{1}{2}", V: "1/2" }, "sin4": { L: "\\frac{\\sqrt{2}}{2}", V: "sqrt(2)/2" }, "sin3": { L: "\\frac{\\sqrt{3}}{2}", V: "sqrt(3)/2" }
};

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const fn = rng.pick(["sin", "cos"] as const);
    if (difficulty === "easy") return { fn, a: rng.pick([-1, 1]) * rng.int(2, 7), k: [0, 1], sign: 1, c: 0 };
    const k: [number, number] = [1, rng.pick([6, 4, 3])];
    return { fn, a: difficulty === "medium" ? rng.int(1, 4) : 1, k, sign: rng.pick([1, -1] as const), c: difficulty === "hard" ? rng.pick([-3, -2, 2, 3, 4]) : 0 };
  },
  accept: () => true,
  build(v, difficulty) {
    if (difficulty === "easy") {
      // y = a fn x in degrees. Base max/min x: sin 90/270, cos 360 (interval 0 < x ≤ 360)/180. a < 0 swaps them.
      const [hi, lo] = v.fn === "sin" ? ["90", "270"] : ["360", "180"];
      const [maxX, minX] = v.a > 0 ? [hi, lo] : [lo, hi];
      const A = Math.abs(v.a);
      const range = v.fn === "sin" ? "0 \\le x \\le 360^{\\circ}" : "0 < x \\le 360^{\\circ}";
      const ptL = (x: string, y: number) => `\\((${x}^{\\circ}, ${y})\\)`;
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${v.a}\\${v.fn} x\\), for \\(${range}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write down the coordinates of the maximum point and of the minimum point of \\(C\\).",
            boxes: [
              { id: "max", label: "Maximum point:", answer: point(maxX, `${A}`) },
              { id: "min", label: "Minimum point:", answer: point(minX, `${-A}`), commonErrors: v.a < 0 ? [{ match: point(maxX, `${-A}`), feedback: `The minus sign reflects the curve in the \\(x\\)-axis: the minimum of \\(${v.a}\\${v.fn} x\\) is where \\(\\${v.fn} x\\) is largest.` }] : [] }
            ],
            rule: { kind: "each", marks: { max: 2, min: 2 } },
            markScheme: [`B1 B1 (2 marks) for the maximum ${ptL(maxX, A)}`, `B1 B1 (2 marks) for the minimum ${ptL(minX, -A)}`],
            explanation: `In this interval \\(\\${v.fn} x\\) is largest (\\(1\\)) at \\(${hi}^{\\circ}\\) and smallest (\\(-1\\)) at \\(${lo}^{\\circ}\\). Multiplying by \\(${v.a}\\) ${v.a < 0 ? "swaps these round and " : ""}stretches the \\(y\\)-values to \\(\\pm ${A}\\): maximum ${ptL(maxX, A)}, minimum ${ptL(minX, -A)}.`
          }
        ]
      };
    }
    // y = fn(x + s k) + c, s = sign. Shift: x-values move by −s k.
    const [p, q] = v.k;
    const s = v.sign;
    const kL = piQ(p, q).L;
    const inner = `x ${s > 0 ? "+" : "-"} ${kL}`;
    const eqL = `${v.a === 1 ? "" : v.a}\\${v.fn}\\left(${inner}\\right)${v.c ? ` ${v.c > 0 ? "+" : "-"} ${Math.abs(v.c)}` : ""}`;
    // Peak of the base curve in [0, 2π): sin at π/2, cos at 0 (and 2π); trough: sin 3π/2, cos π.
    const wrap = (num: number, den: number): [number, number] => {
      // num/den (in units of π) into [0, 2)
      let n = num % (2 * den);
      if (n < 0) n += 2 * den;
      return [n, den];
    };
    const at = (base: [number, number]) => wrap(base[0] * q - s * p * base[1], base[1] * q);
    const maxX = at(v.fn === "sin" ? [1, 2] : [0, 1]);
    const minX = at(v.fn === "sin" ? [3, 2] : [1, 1]);
    const wrongMin = wrap((v.fn === "sin" ? 3 : 2) * q + s * p * (v.fn === "sin" ? 2 : 2), 2 * q);
    const mx = piQ(maxX[0], maxX[1]), mn = piQ(minX[0], minX[1]), wm = piQ(wrongMin[0], wrongMin[1]);
    const c = v.c;
    if (difficulty === "medium") {
      // y-intercept: fn(s k)
      const key = `${v.fn}${q}`;
      const base = EXACT[key];
      const neg = v.fn === "sin" && s < 0;
      // a × base: base is 1/2, √2/2 or √3/2
      const root = base.V.startsWith("sqrt") ? base.V.slice(5, 6) : "";
      const half = (n: number) => (n % 2 === 0 ? `${n / 2 === 1 && root ? "" : n / 2}${root ? `\\sqrt{${root}}` : ""}` : `\\frac{${n === 1 && root ? "" : n}${root ? `\\sqrt{${root}}` : ""}}{2}`);
      const yV = `${neg ? "-" : ""}${v.a}*(${base.V})`;
      const yL = `${neg ? "-" : ""}${half(v.a)}`;
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${eqL}\\), for \\(0 \\le x \\le 2\\pi\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the exact coordinates of the point where \\(C\\) meets the \\(y\\)-axis.",
            boxes: [{ id: "y", label: "Point:", answer: point("0", yV) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(\\left(0, ${yL}\\right)\\)`],
            explanation: `At \\(x = 0\\): \\(y = ${v.a === 1 ? "" : v.a}\\${v.fn}\\left(${s > 0 ? "" : "-"}${kL}\\right) = ${yL}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the exact coordinates of the minimum point of \\(C\\).",
            boxes: [{ id: "min", label: "Minimum point:", answer: point(mn.V, `${-v.a}`), commonErrors: wm.V !== mn.V ? [{ match: point(wm.V, `${-v.a}`), feedback: `\\(y = f(x ${s > 0 ? "+" : "-"} a)\\) moves the curve ${s > 0 ? "left" : "right"}, not ${s > 0 ? "right" : "left"}.` }] : [] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B1 B1 (2 marks) for \\(\\left(${mn.L}, ${-v.a}\\right)\\)`],
            explanation: `\\(${v.a === 1 ? "" : v.a}\\${v.fn} u\\) has its minimum \\(${-v.a}\\) at \\(u = ${v.fn === "sin" ? "\\frac{3\\pi}{2}" : "\\pi"}\\). Here \\(u = ${inner}\\), so \\(x = ${mn.L}\\) (the curve is moved ${s > 0 ? "left" : "right"} by \\(${kL}\\)): \\(\\left(${mn.L}, ${-v.a}\\right)\\).`
          }
        ]
      };
    }
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${eqL}\\), for \\(0 \\le x < 2\\pi\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the exact coordinates of the maximum point and of the minimum point of \\(C\\).",
          boxes: [
            { id: "max", label: "Maximum point:", answer: point(mx.V, `${1 + c}`) },
            { id: "min", label: "Minimum point:", answer: point(mn.V, `${-1 + c}`), commonErrors: wm.V !== mn.V ? [{ match: point(wm.V, `${-1 + c}`), feedback: `\\(y = f(x ${s > 0 ? "+" : "-"} a)\\) moves the curve ${s > 0 ? "left" : "right"}.` }] : [] }
          ],
          rule: { kind: "each", marks: { max: 2, min: 2 } },
          markScheme: [`B1 B1 (2 marks) for the maximum \\(\\left(${mx.L}, ${1 + c}\\right)\\)`, `B1 B1 (2 marks) for the minimum \\(\\left(${mn.L}, ${-1 + c}\\right)\\)`],
          explanation: `The curve is \\(y = \\${v.fn} x\\) moved ${s > 0 ? "left" : "right"} by \\(${kL}\\) and ${c > 0 ? "up" : "down"} by \\(${Math.abs(c)}\\). Its largest value is \\(1 ${c > 0 ? "+" : "-"} ${Math.abs(c)} = ${1 + c}\\), at \\(x = ${mx.L}\\); its smallest is \\(-1 ${c > 0 ? "+" : "-"} ${Math.abs(c)} = ${-1 + c}\\), at \\(x = ${mn.L}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-trig-graphs-key-points",
  subject: "ial-maths",
  paper: 1,
  topic: "trigonometric-graphs",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR1: key points of a transformed sine or cosine curve",
  ...pattern
});
