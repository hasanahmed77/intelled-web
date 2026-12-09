// V1, V4 on Paper 2: proportion in context (pattern catalogue: variation.md).
// (a) the formula (M1 M1 A1: constant working box 2, formula 3), (b) a value (M1 A1).
// Easy: direct proportion (y ∝ x or x²). Medium: inverse proportion (1/x or 1/x²), and the value of
// x for a given y. Hard: the percentage change in y when x changes by a given percentage (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { reduced, solutionLatex } from "../../../lib/equations";

type Ctx = { y: string; x: string; yName: string; xName: string; yUnit: string; xUnit: string; power: number; inverse: boolean };
type Params = { ctx: number; k: number; x0: number; x1: number; pct: number };

const CONTEXTS: Record<string, Ctx[]> = {
  easy: [
    { y: "E", x: "v", yName: "the kinetic energy, \\(E\\) joules, of a ball", xName: "the square of its speed, \\(v\\) m/s", yUnit: "joules", xUnit: "m/s", power: 2, inverse: false },
    { y: "C", x: "n", yName: "the cost, \\(C\\) dollars, of printing leaflets", xName: "the number of leaflets, \\(n\\)", yUnit: "dollars", xUnit: "", power: 1, inverse: false },
    { y: "d", x: "t", yName: "the distance, \\(d\\) metres, fallen by a stone", xName: "the square of the time, \\(t\\) seconds", yUnit: "metres", xUnit: "seconds", power: 2, inverse: false }
  ],
  medium: [
    { y: "T", x: "n", yName: "the time, \\(T\\) hours, to paint a fence", xName: "the number of painters, \\(n\\)", yUnit: "hours", xUnit: "", power: 1, inverse: true },
    { y: "I", x: "d", yName: "the brightness, \\(I\\) units, of a lamp", xName: "the square of the distance, \\(d\\) metres, from the lamp", yUnit: "units", xUnit: "metres", power: 2, inverse: true },
    { y: "F", x: "r", yName: "the force, \\(F\\) newtons, between two magnets", xName: "the square of the distance, \\(r\\) cm, between them", yUnit: "newtons", xUnit: "cm", power: 2, inverse: true }
  ],
  hard: [
    { y: "A", x: "r", yName: "the area, \\(A\\) cm², of a logo", xName: "the square of its width, \\(r\\) cm", yUnit: "cm²", xUnit: "cm", power: 2, inverse: false },
    { y: "V", x: "s", yName: "the volume, \\(V\\) cm³, of a box", xName: "the cube of its height, \\(s\\) cm", yUnit: "cm³", xUnit: "cm", power: 3, inverse: false },
    { y: "I", x: "d", yName: "the brightness, \\(I\\) units, of a lamp", xName: "the square of the distance, \\(d\\) metres, from the lamp", yUnit: "units", xUnit: "metres", power: 2, inverse: true }
  ]
};

export default defineTemplate<Params>({
  id: "mb2-variation-context",
  subject: "maths-b",
  paper: 2,
  topic: "variation",
  specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "V1, V4: direct or inverse proportion in a context; formula, values, percentage change",
  pick: (rng, difficulty) => ({ ctx: rng.int(0, CONTEXTS[difficulty].length - 1), k: rng.int(2, 15), x0: rng.int(2, 6), x1: rng.int(2, 10), pct: rng.pick([10, 20, 25, 50]) }),
  accept: ({ x0, x1 }) => x0 !== x1 && x1 + 2 !== x0,
  build: ({ ctx: ci, k, x0, x1, pct }, difficulty) => {
    const c = CONTEXTS[difficulty][ci];
    const xp = (v: number) => v ** c.power;
    const val = (v: number): [number, number] => (c.inverse ? reduced(k, xp(v)) : [k * xp(v), 1]);
    const base = c.power === 1 ? c.x : `${c.x}^{${c.power}}`;
    const formulaLatex = c.inverse ? `\\frac{${k}}{${base}}` : `${k}${base}`;
    const formula = c.inverse ? `${k}/${c.x}^${c.power}` : `${k}*${c.x}^${c.power}`;
    const y0 = val(x0);
    const y0Latex = solutionLatex(...y0);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Find a formula for \\(${c.y}\\) in terms of \\(${c.x}\\).`,
        boxes: [
          { id: "k", label: "Working: the constant of proportionality", answer: { type: "number", value: k } },
          { id: "formula", label: `\\(${c.y} =\\)`, answer: { type: "expression", value: formula, variables: [c.x] } }
        ],
        rule: { kind: "final", final: "formula", marks: 3, method: [{ box: "k", marks: 2 }] },
        markScheme: [`M1 for \\(${c.y} = ${c.inverse ? `\\frac{k}{${base}}` : `k${base}`}\\)`, `M1 for substituting \\(${c.x} = ${x0}\\), \\(${c.y} = ${y0Latex}\\)`, `A1 for \\(${c.y} = ${formulaLatex}\\)`],
        explanation: `\\(${c.y} = ${c.inverse ? `\\frac{k}{${base}}` : `k${base}`}\\)\n\\(${y0Latex} = ${c.inverse ? `\\frac{k}{${xp(x0)}}` : `${xp(x0)}k`}\\), so \\(k = ${k}\\)\n\\(${c.y} = ${formulaLatex}\\)`
      }
    ];
    if (difficulty === "easy") {
      const v = val(x1);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Work out the value of \\(${c.y}\\) when \\(${c.x} = ${x1}\\)`,
        boxes: [{ id: "y1", label: `\\(${c.y} =\\)`, answer: { type: "number", value: v[0] / v[1] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${v[0] / v[1]}`],
        explanation: `\\(${c.y} = ${k} \\times ${x1}${c.power === 1 ? "" : `^{${c.power}}`} = ${v[0] / v[1]}\\)`
      });
    } else if (difficulty === "medium") {
      const v = val(x1);
      const x2 = x1 + 2;
      const v2 = val(x2);
      parts.push(
        {
          id: "b",
          label: "(b)",
          stem: `Work out the value of \\(${c.y}\\) when \\(${c.x} = ${x1}\\)`,
          boxes: [{ id: "y1", label: `\\(${c.y} =\\)`, answer: v[1] === 1 ? { type: "number", value: v[0] } : { type: "exact", value: `${v[0]}/${v[1]}` } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(...v)}\\) (oe)`],
          explanation: `\\(${c.y} = \\frac{${k}}{${xp(x1)}} = ${solutionLatex(...v)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Work out the value of \\(${c.x}\\) when \\(${c.y} = ${solutionLatex(...v2)}\\)`,
          boxes: [{ id: "x2", label: `\\(${c.x} =\\)`, answer: { type: "number", value: x2 } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${base} = ${k} \\div ${solutionLatex(...v2)}\\)`, `A1 for ${x2}`],
          explanation: `\\(${solutionLatex(...v2)} = ${formulaLatex}\\), so \\(${base} = ${xp(x2)}\\) and \\(${c.x} = ${x2}\\)`
        }
      );
    } else {
      // x increases by pct%: y changes by factor (1 + pct/100)^power (or its reciprocal)
      const f = (1 + pct / 100) ** c.power;
      const change = c.inverse ? (1 / f - 1) * 100 : (f - 1) * 100;
      const rounded = Math.round(change * 10) / 10;
      parts.push({
        id: "b",
        label: "(b)",
        stem: `\\(${c.x}\\) is increased by ${pct}%.\nWork out the percentage ${c.inverse ? "decrease" : "increase"} in \\(${c.y}\\). Give your answer correct to 1 decimal place if necessary.`,
        boxes: [{ id: "pc", label: "Percentage:", answer: Number.isInteger(Math.abs(rounded)) ? { type: "number", value: Math.abs(rounded) } : { type: "number", value: Math.abs(rounded), accuracy: { kind: "dp", dp: 1 } }, commonErrors: [{ match: { type: "number", value: pct }, feedback: `\\(${c.y}\\) depends on \\(${base}\\), so the multiplier is \\(${1 + pct / 100}^{${c.power}}\\), not \\(${1 + pct / 100}\\).` }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for the multiplier \\(${c.inverse ? `\\frac{1}{${1 + pct / 100}^{${c.power}}}` : `${1 + pct / 100}^{${c.power}}`} = ${Math.round((c.inverse ? 1 / f : f) * 10000) / 10000}\\)`, `A1 for ${Math.abs(rounded)}%`],
        explanation: `Multiplying \\(${c.x}\\) by ${1 + pct / 100} multiplies \\(${c.y}\\) by \\(${c.inverse ? `1 \\div ${1 + pct / 100}^{${c.power}}` : `${1 + pct / 100}^{${c.power}}`} = ${Math.round((c.inverse ? 1 / f : f) * 10000) / 10000}\\)\nThat is a ${c.inverse ? "decrease" : "increase"} of ${Math.abs(rounded)}%`
      });
    }
    return {
      stem: `${c.yName.charAt(0).toUpperCase() + c.yName.slice(1)} is ${c.inverse ? "inversely" : "directly"} proportional to ${c.xName}.\nWhen \\(${c.x} = ${x0}\\), \\(${c.y} = ${y0Latex}\\)`,
      parts
    };
  }
});
