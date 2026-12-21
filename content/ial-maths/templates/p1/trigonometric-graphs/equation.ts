// TR2: the equation of a sine or cosine curve from its features (pattern catalogue: trigonometric-graphs.md).
// Spec: 1L Graphs of sine, cosine and tangent; transformations.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, type Pattern } from "../../../lib/common";

/**
 * easy: y = a sin x through a given point; find a, then the minimum point.
 * medium: y = sin bx (or cos bx) with a given first x-axis crossing; find b and the period.
 * hard: y = p cos x + q from its maximum and minimum points; p may be negative.
 */
type Params = { a: number; at: 6 | 2; b: number; fn: "sin" | "cos"; p: number; q: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const fn = rng.pick(["sin", "cos"] as const);
    return {
      a: rng.pick([-1, 1]) * rng.int(2, 9),
      at: rng.pick([6, 2] as const),
      b: rng.int(2, 10),
      fn,
      p: rng.pick([-1, 1]) * rng.int(2, 6),
      q: rng.pick([-1, 1]) * rng.int(1, 6)
    };
    void difficulty;
  },
  accept: (v) => Math.abs(v.p) !== Math.abs(v.q),
  build(v, difficulty) {
    if (difficulty === "easy") {
      // through (π/6, a/2) or (π/2, a)
      const y = v.at === 6 ? Q(v.a, 2) : Q(v.a);
      const xL = v.at === 6 ? "\\frac{\\pi}{6}" : "\\frac{\\pi}{2}";
      const minX = v.a > 0 ? "3*pi/2" : "pi/2";
      const minXL = v.a > 0 ? "\\frac{3\\pi}{2}" : "\\frac{\\pi}{2}";
      return {
        stem: `The curve \\(C\\) has equation \\(y = a\\sin x\\), for \\(0 \\le x \\le 2\\pi\\), where \\(a\\) is a constant. \\(C\\) passes through the point \\(\\left(${xL}, ${fracLatex(y[0], y[1])}\\right)\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the value of \\(a\\).",
            boxes: [{ id: "a", label: "\\(a =\\)", answer: exactQ(Q(v.a)), commonErrors: v.at === 6 ? [{ match: exactQ(Q(v.a, 4)), feedback: "\\(\\sin \\frac{\\pi}{6} = \\frac{1}{2}\\), so divide by \\(\\frac{1}{2}\\): that doubles." }] : [] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(a = ${v.a}\\)`],
            explanation: `\\(${fracLatex(y[0], y[1])} = a\\sin ${xL} = ${v.at === 6 ? "\\frac{1}{2}a" : "a"}\\), so \\(a = ${v.a}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the exact coordinates of the minimum point of \\(C\\).",
            boxes: [{ id: "min", label: "Minimum point:", answer: { type: "tuple", items: [{ type: "exact", value: minX }, { type: "exact", value: `${-Math.abs(v.a)}` }] } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B1 B1 (2 marks) for \\(\\left(${minXL}, ${-Math.abs(v.a)}\\right)\\)`],
            explanation: `\\(${v.a}\\sin x\\) is smallest where \\(\\sin x = ${v.a > 0 ? "-1" : "1"}\\), at \\(x = ${minXL}\\): the point \\(\\left(${minXL}, ${-Math.abs(v.a)}\\right)\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // first positive root of sin bx is π/b; of cos bx is π/(2b)
      const root = v.fn === "sin" ? Q(1, v.b) : Q(1, 2 * v.b);
      const rootL = `\\frac{\\pi}{${root[1]}}`;
      const period = Q(2, v.b);
      const perL = period[1] === 1 ? `${period[0] === 1 ? "" : period[0]}\\pi` : `\\frac{${period[0] === 1 ? "" : period[0]}\\pi}{${period[1]}}`;
      return {
        stem: `The curve \\(C\\) has equation \\(y = \\${v.fn} bx\\), where \\(b\\) is a positive constant. For \\(x > 0\\), \\(C\\) first meets the \\(x\\)-axis at \\(x = ${rootL}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the value of \\(b\\).",
            boxes: [{ id: "b", label: "\\(b =\\)", answer: exactQ(Q(v.b)), commonErrors: [{ match: exactQ(Q(1, v.b)), feedback: "\\(\\sin bx\\) squashes the graph: a larger \\(b\\) means the roots come sooner." }] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(b = ${v.b}\\)`],
            explanation: `\\(\\${v.fn} u = 0\\) first for \\(u > 0\\) at \\(u = ${v.fn === "sin" ? "\\pi" : "\\frac{\\pi}{2}"}\\). So \\(b \\times ${rootL} = ${v.fn === "sin" ? "\\pi" : "\\frac{\\pi}{2}"}\\), and \\(b = ${v.b}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Write down the period of \\(C\\), in terms of \\(\\pi\\).",
            boxes: [{ id: "period", label: "Period:", answer: { type: "exact", value: `${period[0]}*pi/${period[1]}` } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(${perL}\\)`],
            explanation: `The period of \\(\\${v.fn} bx\\) is \\(\\frac{2\\pi}{b} = ${perL}\\).`
          }
        ]
      };
    }
    // y = p cos x + q on 0 ≤ x ≤ 2π: cos x = 1 at 0, −1 at π
    const atZero = v.p + v.q, atPi = -v.p + v.q;
    const [maxPt, minPt] = atZero > atPi ? [["0", atZero], ["\\pi", atPi]] : [["\\pi", atPi], ["0", atZero]];
    return {
      stem: `The curve \\(C\\) has equation \\(y = p\\cos x + q\\), for \\(0 \\le x < 2\\pi\\), where \\(p\\) and \\(q\\) are constants. \\(C\\) has a maximum point at \\((${maxPt[0]}, ${maxPt[1]})\\) and a minimum point at \\((${minPt[0]}, ${minPt[1]})\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the values of \\(p\\) and \\(q\\), and so write down an equation of \\(C\\).",
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: exactQ(Q(v.p)), commonErrors: [{ match: exactQ(Q(-v.p)), feedback: `At \\(x = 0\\), \\(\\cos x = 1\\), so \\(y = p + q\\) there.` }] },
            { id: "q", label: "\\(q =\\)", answer: exactQ(Q(v.q)) },
            { id: "f", label: "\\(y =\\)", answer: expr(`${v.p}*cos(x) + ${v.q}`) }
          ],
          rule: { kind: "each", marks: { p: 1, q: 1, f: 1 } },
          markScheme: [`B1 (1 mark) for \\(q = ${v.q}\\), the middle of \\(${atZero}\\) and \\(${atPi}\\)`, `B1 (1 mark) for \\(p = ${v.p}\\)`, `B1 (1 mark) for \\(y = ${v.p}\\cos x ${v.q > 0 ? "+" : "-"} ${Math.abs(v.q)}\\)`],
          explanation: `At \\(x = 0\\): \\(p + q = ${atZero}\\). At \\(x = \\pi\\): \\(-p + q = ${atPi}\\). Adding: \\(2q = ${atZero + atPi}\\), so \\(q = ${v.q}\\) and \\(p = ${v.p}\\)${v.p < 0 ? " (negative: the curve is upside down, with its maximum at \\(\\pi\\))" : ""}. So \\(y = ${v.p}\\cos x ${v.q > 0 ? "+" : "-"} ${Math.abs(v.q)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-trig-graphs-equation",
  subject: "ial-maths",
  paper: 1,
  topic: "trigonometric-graphs",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR2: the equation of a trig curve from its features",
  ...pattern
});
