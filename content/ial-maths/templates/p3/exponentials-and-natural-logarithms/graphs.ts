// EN2: intercepts and asymptotes of exponential and logarithm curves (pattern catalogue: exponentials-and-natural-logarithms.md).
// The sketch itself needs M-9, so its labelled features are asked as values.
// Spec: 3G The functions eˣ and ln x and their graphs.
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, polyLatex, type Pattern } from "../../../lib/common";
import { co, konst, sg } from "../../../lib/models";

/**
 * easy: y = a eˣ + c: asymptote, y-intercept.
 * medium: y = ln(bx + a), a > 1: asymptote and both intercepts.
 * hard: y = c - a e^{-bx}, a > c > 0: asymptote and both intercepts.
 */
type Params = { a: number; b: number; c: number };

const line = (value: string, variable: string): EquationSpec => ({ type: "equation", value, variables: [variable] });

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { a: rng.int(1, 9), b: 1, c: rng.pick([-1, 1]) * rng.int(1, 9) };
    return { a: rng.int(2, 12), b: rng.int(1, 6), c: rng.int(1, 9) };
  },
  accept: (v, difficulty) => (difficulty === "easy" ? v.a + v.c !== 0 : difficulty === "hard" ? v.a > v.c : true),
  build(v, difficulty) {
    const { a, b, c } = v;
    const X = b === 1 ? "x" : `${b}x`;
    if (difficulty === "easy") {
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${co(a)}e^{x} ${sg(c)}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the equation of the asymptote of \\(C\\), and the \\(y\\)-coordinate of the point where \\(C\\) crosses the \\(y\\)-axis.",
          boxes: [
            { id: "as", label: "Asymptote:", answer: line(`y = ${c}`, "y"), commonErrors: [{ match: line("y = 0", "y"), feedback: `The \\(${sg(c)}\\) moves the whole curve ${c > 0 ? "up" : "down"}, and the asymptote moves with it.` }] },
            { id: "y", label: "\\(y\\)-coordinate:", answer: { type: "number", value: a + c }, commonErrors: [{ match: { type: "number", value: c }, feedback: "\\(e^{0} = 1\\), not \\(0\\)." }] }
          ],
          rule: { kind: "each", marks: { as: 1, y: 1 } },
          markScheme: [`B1 (1 mark) for \\(y = ${c}\\)`, `B1 (1 mark) for \\(${a + c}\\)`],
          explanation: `As \\(x \\to -\\infty\\), \\(e^{x} \\to 0\\), so the asymptote is \\(y = ${c}\\). At \\(x = 0\\), \\(e^{0} = 1\\), so \\(y = ${a} ${sg(c)} = ${a + c}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const as = Q(-a, b), xi = Q(1 - a, b);
      return {
        stem: `The curve \\(C\\) has equation \\(y = \\ln(${polyLatex([b, a])})\\), \\(x > ${fracLatex(as[0], as[1])}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the equation of the asymptote of \\(C\\).",
            boxes: [{ id: "as", label: "Asymptote:", answer: line(`${b}*x = ${-a}`, "x") }],
            rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(x = ${fracLatex(as[0], as[1])}\\)`],
            explanation: `\\(\\ln u\\) has its asymptote where \\(u = 0\\): \\(${polyLatex([b, a])} = 0\\), so \\(x = ${fracLatex(as[0], as[1])}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find the exact values of the intercepts of \\(C\\) with the axes.",
            boxes: [
              { id: "x", label: "Crosses the \\(x\\)-axis at \\(x =\\)", answer: exactQ(xi), commonErrors: [{ match: exactQ(as), feedback: "\\(y = 0\\) means \\(\\ln(\\ldots) = 0\\), so the bracket equals \\(1\\), not \\(0\\)." }] },
              { id: "y", label: "Crosses the \\(y\\)-axis at \\(y =\\)", answer: konst(`ln(${a})`) }
            ],
            rule: { kind: "each", marks: { x: 2, y: 1 } },
            markScheme: [`M1 A1 (2 marks) for \\(${polyLatex([b, a])} = 1\\), \\(x = ${fracLatex(xi[0], xi[1])}\\)`, `B1 (1 mark) for \\(\\ln ${a}\\)`],
            explanation: `\\(y = 0\\) when \\(${polyLatex([b, a])} = 1\\), so \\(x = ${fracLatex(xi[0], xi[1])}\\). At \\(x = 0\\), \\(y = \\ln ${a}\\).`
          }
        ]
      };
    }
    const r = Q(a, c);
    const rL = r[1] === 1 ? `${r[0]}` : `\\left(${fracLatex(r[0], r[1])}\\right)`;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${c} - ${a}e^{-${X}}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find the equation of the asymptote of \\(C\\), and the \\(y\\)-coordinate of the point where \\(C\\) crosses the \\(y\\)-axis.",
          boxes: [
            { id: "as", label: "Asymptote:", answer: line(`y = ${c}`, "y") },
            { id: "y", label: "\\(y\\)-coordinate:", answer: { type: "number", value: c - a } }
          ],
          rule: { kind: "each", marks: { as: 1, y: 1 } },
          markScheme: [`B1 (1 mark) for \\(y = ${c}\\)`, `B1 (1 mark) for \\(${c - a}\\)`],
          explanation: `As \\(x \\to \\infty\\), \\(e^{-${X}} \\to 0\\), so the asymptote is \\(y = ${c}\\). At \\(x = 0\\), \\(y = ${c} - ${a} = ${c - a}\\).`
        },
        {
          id: "b", label: "(b)", stem: "Find the exact \\(x\\)-coordinate of the point where \\(C\\) crosses the \\(x\\)-axis.",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: konst(`ln(${a}/${c})/${b}`), commonErrors: [{ match: konst(`ln(${c}/${a})/${b}`), feedback: `\\(e^{-${X}} = \\frac{${c}}{${a}}\\) gives \\(-${X} = \\ln\\left(\\frac{${c}}{${a}}\\right)\\). Don't lose the minus sign.` }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(e^{-${X}} = ${fracLatex(...Q(c, a))}\\)`, "M1 (on the paper) for taking \\(\\ln\\) of both sides", `A1 (3 marks) for \\(x = ${b === 1 ? "" : `\\frac{1}{${b}}`}\\ln ${rL}\\)`],
          explanation: `\\(${a}e^{-${X}} = ${c}\\), so \\(e^{${X}} = ${fracLatex(r[0], r[1])}\\). Take \\(\\ln\\): \\(x = ${b === 1 ? "" : `\\frac{1}{${b}}`}\\ln ${rL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-e-and-ln-graphs",
  subject: "ial-maths", paper: 3, topic: "exponentials-and-natural-logarithms", specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "EN2: intercepts and asymptotes",
  ...pattern
});
