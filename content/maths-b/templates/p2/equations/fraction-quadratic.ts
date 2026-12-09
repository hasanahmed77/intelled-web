// EQ7: a sharing or journey problem gives an equation with x in denominators, which becomes a
// quadratic (pattern catalogue: equations.md; May 2026 P1R Q24(b)(c)).
// (a) M1 the equation with fractions (working box: any correct form), M1 A1 the quadratic
// ax² + bx + c = 0 with no common factor (a correct quadratic gets all 3).
// (b) M1 both solutions of the quadratic (working box), A1 the quantity asked for (a correct answer
// gets both).
// Easy: x people share a cost; with one more person each pays d less. Medium: the same with k more
// people. Hard: a journey of D km at x km/h; s km/h faster takes t minutes less.
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex, polyValue } from "../../../lib/algebra";
import { primitive, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { x: number; k: number; d: number; s: number; t: number };

export default defineTemplate<Params>({
  id: "mb2-equations-fraction-quadratic",
  subject: "maths-b",
  paper: 2,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ7: a sharing or journey problem leading to a quadratic, then solved",
  pick: (rng, difficulty) => ({
    x: difficulty === "hard" ? rng.int(8, 30) : rng.int(4, 16),
    k: difficulty === "easy" ? 1 : rng.int(2, 4),
    d: rng.int(1, 12),
    s: rng.pick([2, 4, 5, 6, 10, 12, 15, 20]),
    t: rng.pick([10, 12, 15, 20, 30, 40, 45])
  }),
  accept: ({ x, k, d, s, t }, difficulty) => {
    if (difficulty !== "hard") {
      const C = (d * x * (x + k)) / k;
      return Number.isInteger(C) && C <= 600 && C % x === 0;
    }
    const D = (t * x * (x + s)) / (60 * s);
    return Number.isInteger(D) && D >= 4 && D <= 120 && (60 * D) % x === 0;
  },
  build: ({ x, k, d, s, t }, difficulty) => {
    let stem: string;
    let eqValue: string;
    let eqLatex: string;
    let quad: number[];
    let ask: number;
    let askText: string;
    let askFrom: string;
    let units: string[];
    let den: number;
    if (difficulty !== "hard") {
      const C = (d * x * (x + k)) / k;
      const more = k === 1 ? "one more person" : `${k} more people`;
      stem =
        `A group of \\(x\\) people share the cost of a ${C} dollar boat trip equally.\n` +
        `If there were ${more} in the group, each person would pay ${d} dollars less.`;
      eqValue = `${C}/x - ${C}/(x + ${k}) = ${d}`;
      eqLatex = `\\frac{${C}}{x} - \\frac{${C}}{x + ${k}} = ${d}`;
      // C(x + k) − Cx = d x(x + k)  →  d x² + d k x − C k = 0
      quad = primitive([d, d * k, -C * k]);
      ask = C / x;
      askText = "how much each person in the group pays";
      askFrom = `each person pays \\(${C} \\div ${x} = ${ask}\\) dollars`;
      units = ["dollars"];
      den = k;
    } else {
      const D = (t * x * (x + s)) / (60 * s);
      const g = gcd(t, 60);
      const tFrac = `\\frac{${t / g}}{${60 / g}}`;
      stem =
        `Ama cycles ${D} km at an average speed of \\(x\\) km/h.\n` +
        `If her average speed were ${s} km/h faster, the journey would take ${t} minutes less.`;
      eqValue = `${D}/x - ${D}/(x + ${s}) = ${t}/60`;
      eqLatex = `\\frac{${D}}{x} - \\frac{${D}}{x + ${s}} = ${tFrac}`;
      // 60 D s = t x(x + s)  →  t x² + t s x − 60 D s = 0
      quad = primitive([t, t * s, -60 * D * s]);
      ask = (60 * D) / x;
      askText = "the time Ama's journey takes, in minutes";
      askFrom = `the journey takes \\(${D} \\div ${x}\\) hours \\(= ${ask}\\) minutes`;
      units = ["minutes", "mins", "min"];
      den = s;
    }
    const [A2, B2] = quad;
    const other: [number, number] = [-B2 - A2 * x, A2];
    const otherL = solutionLatex(other[0], other[1]);
    const qL = polyLatex(quad);
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Form an equation in \\(x\\) and write it in the form \\(ax^{2} + bx + c = 0\\), where \\(a\\), \\(b\\) and \\(c\\) are integers with no common factor and \\(a > 0\\).",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\) (fractions allowed)", answer: { type: "equation", value: eqValue, variables: ["x"] } },
            { id: "quad", label: "\\(ax^{2} + bx + c =\\)", answer: { type: "expression", value: polyValue(quad), variables: ["x"], form: "expanded" } }
          ],
          rule: { kind: "final", final: "quad", marks: 3, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(${eqLatex}\\)`, `M1 A1 for \\(${qL} = 0\\) (multiplying every term by \\(x(x + ${den})\\); both marks for the quadratic)`],
          explanation:
            `\\(${eqLatex}\\)\n` +
            `Multiply every term by \\(x(x + ${den})\\)${difficulty === "hard" ? " and by 60" : ""}, then collect every term on one side:\n` +
            `\\(${qL} = 0\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Solve your equation to find ${askText}.\nShow clear algebraic working.`,
          boxes: [
            { id: "roots", label: "Working: the solutions of \\(ax^{2} + bx + c = 0\\)", answer: { type: "set", items: [solutionSpec(x, 1), solutionSpec(other[0], other[1])] } },
            {
              id: "ans",
              label: "",
              answer: { type: "number", value: ask, units },
              commonErrors: ask !== x ? [{ match: { type: "number", value: x }, feedback: `\\(x = ${x}\\), but the question asks for ${askText}.` }] : undefined
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "roots", marks: 1 }] },
          markScheme: [`M1 for \\(x = ${x}\\) or \\(x = ${otherL}\\)`, `A1 for ${ask}`],
          explanation: `\\(${qL} = 0\\) gives \\(x = ${x}\\) or \\(x = ${otherL}\\).\n\\(x\\) can't be negative, so \\(x = ${x}\\) and ${askFrom}.`
        }
      ]
    };
  }
});
