// FR2: unknown coefficients from factor and remainder facts (pattern catalogue: factor-and-remainder-theorems.md).
// Spec: 2B The factor and remainder theorems.
import { defineTemplate } from "@/features/content/template";
import { Q, add, exactQ, fracLatex, mul, polyLatex, polyMul, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: f(x) = x³ + px² + cx + d with factor (x − a): find p.
 * medium: f(x) = x³ + px² + qx + d with factors (x − a) and (x − b): find p and q.
 * hard: f(x) = 2x³ + px² + qx + d with factor (x + a) and remainder R on dividing by (2x − 1).
 */
type Params = { a: number; b: number; c: number; p: number; q: number; d: number };

const at = (f: number[], x: [number, number]) => f.reduce<[number, number]>((acc, k) => add(mul(acc, x), Q(k)), Q(0));
const lin = (a: number) => `x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`;

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(4), b: nz(4), c: nz(5), p: rng.int(-6, 6), q: rng.int(-9, 9), d: rng.int(-12, 12) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.a !== v.b && new Set([v.a, v.b, v.c]).size === 3;
    if (difficulty === "easy") return v.p !== 0 && v.c !== 0;
    const qq = (-2 * v.a ** 3 + v.p * v.a * v.a + v.d) / v.a;
    return v.p !== 0 && v.d !== 0 && Number.isInteger(qq) && qq !== 0 && Math.abs(qq) <= 20;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const d = -(v.a ** 3 + v.p * v.a * v.a + v.c * v.a);
      const rest = polyLatex([v.c, d]);
      return {
        stem: `\\(f(x) = x^{3} + px^{2} ${rest.startsWith("-") ? `- ${rest.slice(1)}` : `+ ${rest}`}\\), where \\(p\\) is a constant. \\((${lin(v.a)})\\) is a factor of \\(f(x)\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(p\\).",
            boxes: [{ id: "p", label: "\\(p =\\)", answer: exactQ(Q(v.p)) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(f(${v.a}) = 0\\)`, `A1 (2 marks) for \\(p = ${v.p}\\)`],
            explanation: `By the factor theorem \\(f(${v.a}) = 0\\): \\(${v.a ** 3} + ${v.a * v.a}p ${v.c * v.a + d < 0 ? "-" : "+"} ${Math.abs(v.c * v.a + d)} = 0\\), so \\(p = ${v.p}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const f = polyMul(polyMul([1, -v.a], [1, -v.b]), [1, -v.c]);
      const [, p, q, d] = f;
      return {
        stem: `\\(f(x) = x^{3} + px^{2} + qx ${d < 0 ? "-" : "+"} ${Math.abs(d)}\\), where \\(p\\) and \\(q\\) are constants. \\((${lin(v.a)})\\) and \\((${lin(v.b)})\\) are both factors of \\(f(x)\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the values of \\(p\\) and \\(q\\).",
            boxes: [
              { id: "p", label: "\\(p =\\)", answer: exactQ(Q(p)) },
              { id: "q", label: "\\(q =\\)", answer: exactQ(Q(q)) }
            ],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 (on the paper) for \\(f(${v.a}) = 0\\) and \\(f(${v.b}) = 0\\) as two equations in \\(p\\) and \\(q\\)`, "M1 (on the paper) for solving them simultaneously", `A1 A1 (4 marks) for \\(p = ${p}\\), \\(q = ${q}\\)`],
            explanation: `\\(f(${v.a}) = 0\\): \\(${v.a * v.a}p ${v.a < 0 ? "-" : "+"} ${Math.abs(v.a)}q = ${-(v.a ** 3) - d}\\). \\(f(${v.b}) = 0\\): \\(${v.b * v.b}p ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}q = ${-(v.b ** 3) - d}\\). Solving: \\(p = ${p}\\), \\(q = ${q}\\). (Check: \\(f(x) = (${lin(v.a)})(${lin(v.b)})(${lin(v.c)})\\).)`.replace(/\b1([pq])/g, "$1")
          }
        ]
      };
    }
    const a = v.a;
    // f = 2x³ + p x² + q x + d with f(−a) = 0 → choose q from p and d
    const qq = (-2 * a ** 3 + v.p * a * a + v.d) / a; // f(−a) = −2a³ + p a² − q a + d = 0
    const f = [2, v.p, qq, v.d];
    const R = at(f, Q(1, 2));
    return {
      stem: `\\(f(x) = 2x^{3} + px^{2} + qx ${v.d < 0 ? "-" : "+"} ${Math.abs(v.d)}\\), where \\(p\\) and \\(q\\) are constants. \\((x ${a < 0 ? "-" : "+"} ${Math.abs(a)})\\) is a factor of \\(f(x)\\), and dividing \\(f(x)\\) by \\((2x - 1)\\) leaves \\(${fracLatex(R[0], R[1])}\\) over.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: exactQ(Q(v.p)) },
            { id: "q", label: "\\(q =\\)", answer: exactQ(Q(qq)) }
          ],
          rule: { kind: "all", marks: 5 },
          markScheme: [`M1 A1 (on the paper) for \\(f(${-a}) = 0\\)`, `M1 (on the paper) for \\(f\\left(\\frac{1}{2}\\right) = ${fracLatex(R[0], R[1])}\\)`, `M1 A1 (5 marks) for solving: \\(p = ${v.p}\\), \\(q = ${qq}\\)`],
          explanation: `\\(f(${-a}) = 0\\): \\(${-2 * a ** 3} + ${a * a}p ${-a < 0 ? "-" : "+"} ${Math.abs(a)}q ${v.d < 0 ? "-" : "+"} ${Math.abs(v.d)} = 0\\). \\(f\\left(\\frac{1}{2}\\right) = ${fracLatex(R[0], R[1])}\\): \\(\\frac{1}{4} + \\frac{1}{4}p + \\frac{1}{2}q ${v.d < 0 ? "-" : "+"} ${Math.abs(v.d)} = ${fracLatex(R[0], R[1])}\\). Solving together: \\(p = ${v.p}\\), \\(q = ${qq}\\).`.replace(/([ (])1([pq])/g, "$1$2")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-factor-remainder-coefficients",
  subject: "ial-maths",
  paper: 2,
  topic: "factor-and-remainder-theorems",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FR2: unknown coefficients from factor and remainder facts",
  ...neatly(pattern)
});
