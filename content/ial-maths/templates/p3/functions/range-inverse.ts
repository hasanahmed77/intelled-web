// FN1 + FN2: the range of a function, and the inverse function with its domain (pattern catalogue: functions.md).
// Spec: 3B Functions: domain, range, inverse.
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { expr, polyLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: f(x) = ax + b on lo ≤ x ≤ hi: the range, then f⁻¹(x).
 * medium: f(x) = (ax + b)/(x + c), x > −c: f⁻¹(x).  Range of g(x) = p e^{x} + k (x ≥ 0).
 * hard: f(x) = x² + bx + c on lo ≤ x ≤ hi (vertex inside): the range; then g(x) = e^{x} + k: g⁻¹(x) and its domain.
 */
type Params = { a: number; b: number; c: number; lo: number; hi: number; k: number };

const range = (value: string): InequalitySpec => ({ type: "inequality", variable: "y", value, aliases: ["f(x)", "g(x)"] });
const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(5), b: nz(9), c: nz(6), lo: rng.int(-5, 0), hi: rng.int(1, 6), k: nz(6) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return Math.abs(v.a) > 1;
    if (difficulty === "medium") return v.a * v.c - v.b !== 0 && v.a !== 0;
    const vx = -v.b / 2;
    return v.b % 2 === 0 && vx > v.lo && vx < v.hi;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const f = (x: number) => v.a * x + v.b;
      const [m, M] = [Math.min(f(v.lo), f(v.hi)), Math.max(f(v.lo), f(v.hi))];
      const fL = polyLatex([v.a, v.b]);
      return {
        stem: `The function \\(f\\) is defined by \\(f(x) = ${fL}\\), \\(${v.lo} \\le x \\le ${v.hi}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the range of \\(f\\).",
            boxes: [{ id: "r", label: "Range:", answer: range(`${m} <= y <= ${M}`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(f(${v.lo}) = ${f(v.lo)}\\) and \\(f(${v.hi}) = ${f(v.hi)}\\)`, `A1 (2 marks) for \\(${m} \\le f(x) \\le ${M}\\)`],
            explanation: `\\(f\\) is a straight line, so its values run between the ends: \\(f(${v.lo}) = ${f(v.lo)}\\) and \\(f(${v.hi}) = ${f(v.hi)}\\). Range: \\(${m} \\le f(x) \\le ${M}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find \\(f^{-1}(x)\\).",
            boxes: [{ id: "i", label: "\\(f^{-1}(x) =\\)", answer: expr(`(x - (${v.b}))/(${v.a})`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(y = ${fL}\\) rearranged to \\(x = \\ldots\\)`, `A1 (2 marks) for \\(f^{-1}(x) = \\frac{x ${sg(-v.b)}}{${v.a}}\\)`],
            explanation: `Let \\(y = ${fL}\\). Then \\(x = \\frac{y ${sg(-v.b)}}{${v.a}}\\), so \\(f^{-1}(x) = \\frac{x ${sg(-v.b)}}{${v.a}}\\) (its domain is the range of \\(f\\)).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const fL = `\\frac{${polyLatex([v.a, v.b])}}{${polyLatex([1, v.c])}}`;
      const p = Math.abs(v.k);
      return {
        stem: `Two functions are \\(f(x) = ${fL}\\), \\(x > ${-v.c}\\), and \\(g(x) = ${p === 1 ? "" : p}e^{x} ${sg(v.b)}\\), \\(x \\ge 0\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(f^{-1}(x)\\).",
            boxes: [{ id: "i", label: "\\(f^{-1}(x) =\\)", answer: expr(`(${v.b} - ${v.c}*x)/(x - ${v.a})`) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(y(${polyLatex([1, v.c])}) = ${polyLatex([v.a, v.b])}\\)`, "M1 (on the paper) for collecting the \\(x\\) terms", `A1 (3 marks) for \\(f^{-1}(x) = \\frac{${polyLatex([-v.c, v.b])}}{${polyLatex([1, -v.a])}}\\)`],
            explanation: `Let \\(y = ${fL}\\): \\(xy ${sg(v.c)}y = ${polyLatex([v.a, v.b])}\\), so \\(x(y ${sg(-v.a)}) = ${polyLatex([-v.c, v.b], "y")}\\) and \\(x = \\frac{${polyLatex([-v.c, v.b], "y")}}{y ${sg(-v.a)}}\\). So \\(f^{-1}(x) = \\frac{${polyLatex([-v.c, v.b])}}{${polyLatex([1, -v.a])}}\\).`.replace(/1y/g, "y")
          },
          {
            id: "b", label: "(b)", stem: "Find the range of \\(g\\).",
            boxes: [{ id: "r", label: "Range:", answer: range(`y >= ${p + v.b}`), commonErrors: [{ match: range(`y > ${v.b}`), feedback: `For all real \\(x\\) the range would be \\(g(x) > ${v.b}\\), but here \\(x \\ge 0\\), so \\(e^{x} \\ge 1\\).` }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(g(0) = ${p + v.b}\\) and \\(g\\) increasing`, `A1 (2 marks) for \\(g(x) \\ge ${p + v.b}\\)`],
            explanation: `\\(e^{x}\\) is increasing and \\(e^{0} = 1\\), so for \\(x \\ge 0\\), \\(g(x) \\ge ${p} + (${v.b}) = ${p + v.b}\\).`
          }
        ]
      };
    }
    const f = (x: number) => x * x + v.b * x + v.c;
    const vx = -v.b / 2, m = f(vx), M = Math.max(f(v.lo), f(v.hi));
    const kk = v.k;
    return {
      stem: `Two functions are \\(f(x) = ${polyLatex([1, v.b, v.c])}\\), \\(${v.lo} \\le x \\le ${v.hi}\\), and \\(g(x) = e^{x} ${sg(kk)}\\), \\(x \\in \\mathbb{R}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find the range of \\(f\\).",
          boxes: [{ id: "r", label: "Range:", answer: range(`${m} <= y <= ${M}`), commonErrors: [{ match: range(`${Math.min(f(v.lo), f(v.hi))} <= y <= ${M}`), feedback: `The vertex at \\(x = ${vx}\\) is inside the domain, so the least value is \\(f(${vx}) = ${m}\\), not a value at an end.` }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for the minimum \\(f(${vx}) = ${m}\\) (completing the square)`, `M1 (on the paper) for the greatest value at an end: \\(f(${f(v.lo) >= f(v.hi) ? v.lo : v.hi}) = ${M}\\)`, `A1 (3 marks) for \\(${m} \\le f(x) \\le ${M}\\)`],
          explanation: `\\(f(x) = (x ${sg(-vx)})^{2} ${sg(m)}\\): the least value is \\(${m}\\) at \\(x = ${vx}\\), inside the domain. At the ends \\(f(${v.lo}) = ${f(v.lo)}\\) and \\(f(${v.hi}) = ${f(v.hi)}\\). Range: \\(${m} \\le f(x) \\le ${M}\\).`.replace("(x - 0)", "x").replace("(x + 0)", "x")
        },
        {
          id: "b", label: "(b)", stem: "Find \\(g^{-1}(x)\\) and state its domain.",
          boxes: [
            { id: "i", label: "\\(g^{-1}(x) =\\)", answer: expr(`ln(x - (${kk}))`) },
            { id: "d", label: "Domain of \\(g^{-1}\\):", answer: { type: "inequality", variable: "x", value: `x > ${kk}` } }
          ],
          rule: { kind: "each", marks: { i: 2, d: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(g^{-1}(x) = \\ln(x ${sg(-kk)})\\)`, `B1 (1 mark) for \\(x > ${kk}\\), the range of \\(g\\)`],
          explanation: `Let \\(y = e^{x} ${sg(kk)}\\): \\(e^{x} = y ${sg(-kk)}\\), \\(x = \\ln(y ${sg(-kk)})\\). So \\(g^{-1}(x) = \\ln(x ${sg(-kk)})\\). Its domain is the range of \\(g\\): \\(x > ${kk}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-functions-range-inverse",
  subject: "ial-maths",
  paper: 3,
  topic: "functions",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FN1 + FN2: range and inverse",
  ...neatly(pattern)
});
