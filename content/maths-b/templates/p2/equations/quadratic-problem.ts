// EQ6: a shape leads to a quadratic equation; form it, solve it and use the sensible solution
// (pattern catalogue: equations.md; Nov 2024 P2 Q8(b)).
// (a) M1 a correct equation (working box: any correct form), A1 the quadratic ax² + bx + c = 0 with no
// common factor. (b) M1 both solutions of the quadratic (working box), M1 A1 the length asked for
// (the negative solution rejected; a correct length gets all 3).
// Easy: a rectangle's area. Medium: a triangle's area. Hard: a right-angled triangle (Pythagoras).
import { defineTemplate } from "@/features/content/template";
import { add, mul, polyLatex, polyValue } from "../../../lib/algebra";
import { primitive, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { x: number; a: number; b: number; t: number; k: number };

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
const lin = (b: number) => polyLatex([1, b]);

export default defineTemplate<Params>({
  id: "mb2-equations-quadratic-problem",
  subject: "maths-b",
  paper: 2,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ6: form a quadratic equation from a shape, solve it and choose the valid solution",
  pick: (rng) => ({ x: rng.int(3, 15), a: rng.int(1, 9), b: rng.int(1, 6), t: rng.int(0, TRIPLES.length - 1), k: rng.int(1, 3) }),
  accept: ({ x, a, b, t, k }, difficulty) => {
    if (difficulty === "easy") return x - b > 0 && a !== b;
    if (difficulty === "medium") return (x * (2 * x + a)) % 2 === 0 && a % 2 === 1;
    const [s, m, h] = TRIPLES[t].map((v) => v * k);
    if (h > 60) return false;
    // the other solution must give a side that isn't positive, so only one answer works
    const mid = b % 2 === 0;
    const xv = mid ? m : s;
    const p = mid ? s - m : m - s;
    const quad = add(add([1, 0, 0], mul([1, p], [1, p])), mul([1, h - xv], [1, h - xv]), -1);
    const other = -quad[1] / quad[0] - xv;
    return Math.min(other, other + p) <= 0;
  },
  build: ({ x, a, b, t, k }, difficulty) => {
    let stem: string;
    let eqValue: string;
    let eqLatex: string;
    let quad: number[];
    let askLatex: string;
    let ask: number;
    let askFrom: string;
    let other: [number, number];
    let xv = x;
    if (difficulty === "easy") {
      const A = (x + a) * (x - b);
      stem = `A rectangle has length \\((${lin(a)})\\) cm and width \\((${lin(-b)})\\) cm.\nThe area of the rectangle is ${A} cm².`;
      eqValue = `(${polyValue([1, a])})*(${polyValue([1, -b])}) = ${A}`;
      eqLatex = `(${lin(a)})(${lin(-b)}) = ${A}`;
      quad = primitive(add(mul([1, a], [1, -b]), [A], -1));
      askLatex = "the length of the rectangle";
      ask = x + a;
      askFrom = `length \\(= ${x} + ${a} = ${ask}\\) cm`;
    } else if (difficulty === "medium") {
      const A = (x * (2 * x + a)) / 2;
      stem = `A triangle has base \\((${polyLatex([2, a])})\\) cm and perpendicular height \\(x\\) cm.\nThe area of the triangle is ${A} cm².`;
      eqValue = `1/2*x*(${polyValue([2, a])}) = ${A}`;
      eqLatex = `\\frac{1}{2}x(${polyLatex([2, a])}) = ${A}`;
      quad = primitive([2, a, -2 * A]);
      askLatex = "the length of the base";
      ask = 2 * x + a;
      askFrom = `base \\(= 2 \\times ${x} + ${a} = ${ask}\\) cm`;
    } else {
      const [s, m, h] = TRIPLES[t].map((v) => v * k);
      // x is the shortest side, or (for even b) the middle one
      const mid = b % 2 === 0;
      xv = mid ? m : s;
      const p = mid ? s - m : m - s; // the other short side is x + p
      const q = h - xv;
      const sides = mid ? [`(${lin(p)})`, "x", `(${lin(q)})`] : ["x", `(${lin(p)})`, `(${lin(q)})`];
      stem = `A right-angled triangle has sides of length \\(${sides[0]}\\) cm, \\(${sides[1]}\\) cm and \\(${sides[2]}\\) cm.\nThe longest side is \\((${lin(q)})\\) cm.`;
      eqValue = `x^2 + (${polyValue([1, p])})^2 = (${polyValue([1, q])})^2`;
      eqLatex = mid ? `(${lin(p)})^{2} + x^{2} = (${lin(q)})^{2}` : `x^{2} + (${lin(p)})^{2} = (${lin(q)})^{2}`;
      quad = primitive(add(add([1, 0, 0], mul([1, p], [1, p])), mul([1, q], [1, q]), -1));
      askLatex = "the perimeter of the triangle";
      ask = s + m + h;
      askFrom = `the sides are ${s}, ${m} and ${h} cm, so the perimeter is ${ask} cm`;
    }
    // the other solution of the quadratic
    const [A2, B2] = quad;
    const sum: [number, number] = [-B2 * 1 - A2 * xv, A2]; // other = −b/a − x
    other = sum;
    const otherL = solutionLatex(other[0], other[1]);
    const roots = [solutionSpec(xv, 1), solutionSpec(other[0], other[1])];
    const qL = polyLatex(quad);
    const commonErrors = ask !== xv ? [{ match: { type: "number" as const, value: xv }, feedback: `\\(x = ${xv}\\), but the question asks for ${askLatex}.` }] : [];
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Form an equation in \\(x\\) and write it in the form \\(ax^{2} + bx + c = 0\\), where \\(a\\), \\(b\\) and \\(c\\) are integers with no common factor and \\(a > 0\\).",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: eqValue, variables: ["x"] } },
            { id: "quad", label: "\\(ax^{2} + bx + c =\\)", answer: { type: "expression", value: polyValue(quad), variables: ["x"], form: "expanded" } }
          ],
          rule: { kind: "final", final: "quad", marks: 2, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for a correct equation, e.g. \\(${eqLatex}\\)`, `A1 for \\(${qL} = 0\\)`],
          explanation: `\\(${eqLatex}\\)\nExpand and collect every term on one side: \\(${qL} = 0\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Solve your equation to find ${askLatex}.\nShow clear algebraic working.`,
          boxes: [
            { id: "roots", label: "Working: the solutions of \\(ax^{2} + bx + c = 0\\)", answer: { type: "set", items: roots } },
            { id: "ans", label: "", answer: { type: "number", value: ask, units: ["cm"] }, commonErrors: commonErrors.length ? commonErrors : undefined }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "roots", marks: 1 }] },
          markScheme: [`M1 for solving \\(${qL} = 0\\): \\(x = ${xv}\\) or \\(x = ${otherL}\\)`, `M1 A1 for ${ask} cm (the other solution rejected; both marks for the correct answer)`],
          explanation: `\\(${qL} = 0\\) gives \\(x = ${xv}\\) or \\(x = ${otherL}\\).\n\\(x = ${otherL}\\) would make a length negative (or zero), so \\(x = ${xv}\\) and ${askFrom}.`
        }
      ]
    };
  }
});
