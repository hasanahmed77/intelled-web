// L1, L2: the gradient and equation of the line through two points (pattern catalogue:
// straight-line-graphs.md). M1 gradient, M1 substituting a point (the intercept box), A1 y = mx + c;
// all 3 for the correct equation.
// Easy: whole-number gradient. Medium: negative, possibly fractional gradient, whole-number
// intercept. Hard: fractional gradient and intercept, or the line through the two intercepts.
import { defineTemplate } from "@/features/content/template";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { x1: number; y1: number; dx: number; dy: number; intercepts: boolean };

type Rat = [number, number];
const add = ([a, b]: Rat, [c, d]: Rat): Rat => reduced(a * d + c * b, b * d);
const mul = ([a, b]: Rat, [c, d]: Rat): Rat => reduced(a * c, b * d);
const text = ([p, q]: Rat) => (q === 1 ? `${p}` : `(${p}/${q})`);

/** y = m x + c as LaTeX. */
function lineLatex(m: Rat, c: Rat): string {
  const mPart = m[0] === 0 ? "" : m[1] === 1 && Math.abs(m[0]) === 1 ? (m[0] < 0 ? "-x" : "x") : `${solutionLatex(...m)}x`;
  const cPart = c[0] === 0 ? "" : c[0] < 0 ? ` - ${solutionLatex(-c[0], c[1])}` : mPart ? ` + ${solutionLatex(...c)}` : solutionLatex(...c);
  return `y = ${mPart}${cPart}` || "y = 0";
}

export default defineTemplate<Params>({
  id: "mb1-straight-line-graphs-equation",
  subject: "maths-b",
  paper: 1,
  topic: "straight-line-graphs",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "L1, L2: gradient and equation of a straight line through two points",
  pick: (rng) => ({ x1: rng.int(-6, 6), y1: rng.int(-8, 8), dx: rng.int(1, 6), dy: rng.int(-12, 12), intercepts: rng.bool() }),
  accept: ({ x1, y1, dx, dy }, difficulty) => {
    if (dy === 0) return false;
    const m = reduced(dy, dx);
    const c = add([y1, 1], mul(m, [-x1, 1]));
    if (difficulty === "easy") return m[1] === 1 && dy > 0 && c[1] === 1 && c[0] !== 0;
    if (difficulty === "medium") return dy < 0 && c[1] === 1 && c[0] !== 0 && m[1] <= 4;
    return m[1] > 1 && c[1] > 1;
  },
  build: ({ x1, y1, dx, dy, intercepts }, difficulty) => {
    let A: [number, number] = [x1, y1];
    let B: [number, number] = [x1 + dx, y1 + dy];
    let m = reduced(dy, dx);
    let c = add([y1, 1], mul(m, [-x1, 1]));
    if (difficulty === "hard" && intercepts) {
      // the line through (p, 0) and (0, q): gradient −q/p, intercept q
      const p = (dx + 1) * (dy > 0 ? 1 : -1);
      const q = y1 === 0 ? 5 : y1;
      A = [p, 0];
      B = [0, q];
      m = reduced(-q, p);
      c = [q, 1];
    }
    const eqLatex = lineLatex(m, c);
    const swapped = reduced(B[0] - A[0], B[1] - A[1]);
    return {
      stem: `The line \\(L\\) goes through the points \\((${A[0]}, ${A[1]})\\) and \\((${B[0]}, ${B[1]})\\)\nWrite the equation of \\(L\\) as \\(y = mx + c\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            {
              id: "m",
              label: "Working: the gradient",
              answer: solutionSpec(...m),
              commonErrors: swapped[1] !== 0 && (swapped[0] !== m[0] || swapped[1] !== m[1]) ? [{ match: solutionSpec(...reduced(swapped[0], swapped[1])), feedback: "Gradient = change in \\(y\\) ÷ change in \\(x\\), not the other way round." }] : undefined
            },
            { id: "c", label: "Working: the \\(y\\)-intercept \\(c\\)", answer: solutionSpec(...c) },
            {
              id: "eq",
              label: "\\(y =\\)",
              answer: { type: "expression", value: `${text(m)}*x + ${text(c)}`, variables: ["x"] },
              commonErrors: [{ match: { type: "expression", value: `${text([-m[0], m[1]])}*x + ${text(c)}`, variables: ["x"] }, feedback: "Check the sign of the gradient: does the line go up or down from left to right?" }]
            }
          ],
          rule: { kind: "final", final: "eq", marks: 3, method: [{ box: "m", marks: 1 }, { box: "c", marks: 1 }] },
          markScheme: [`M1 for the gradient \\(\\frac{${B[1]} - ${A[1] < 0 ? `(${A[1]})` : A[1]}}{${B[0]} - ${A[0] < 0 ? `(${A[0]})` : A[0]}} = ${solutionLatex(...m)}\\)`, `M1 for substituting a point to find \\(c = ${solutionLatex(...c)}\\) (or \\(y - y_1 = m(x - x_1)\\))`, `A1 for \\(${eqLatex}\\) (oe)`],
          explanation: `Gradient \\(m = \\frac{${B[1]} - ${A[1] < 0 ? `(${A[1]})` : A[1]}}{${B[0]} - ${A[0] < 0 ? `(${A[0]})` : A[0]}} = ${solutionLatex(...m)}\\)\nSubstitute \\((${A[0]}, ${A[1]})\\): \\(${A[1]} = ${solutionLatex(...m)} \\times ${A[0] < 0 ? `(${A[0]})` : A[0]} + c\\), so \\(c = ${solutionLatex(...c)}\\)\n\\(${eqLatex}\\)`
        }
      ]
    };
  }
});
