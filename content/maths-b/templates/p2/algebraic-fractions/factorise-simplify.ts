// AF2/AF4 on Paper 2: factorise non-monic quadratics, then simplify a fraction, a product or a
// quotient (pattern catalogue: algebraic-fractions.md; from the specification, the factorising steps
// of Nov 2025 P1 Q24). Each factorising is a mark with its own box.
// Easy: (a) factorise ax² + bx + c (B2), (b) hence simplify it over x² − v² (M1 A1).
// Medium: (a) factorise (B2), (b) hence simplify a product (M1 the other quadratic factorised, A1).
// Hard: factorise both quadratics (B1 B1), then a quotient: M1 A1 for the answer.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { bracketsLatex, bracketsValue, fractionSpec } from "../../../lib/fractions-algebra";

type Params = { a: number; u: number; v: number; w: number; t: number };

const A = [2, 3, 5];
const factorised = (value: string): ExpressionSpec => ({ type: "expression", value, variables: ["x"], form: "factorised" });
const frac = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;
const lin = (a: number, b: number) => polyLatex([a, b]);
const linV = (a: number, b: number) => polyValue([a, b]);

export default defineTemplate<Params>({
  id: "mb2-algebraic-fractions-factorise-simplify",
  subject: "maths-b",
  paper: 2,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF2/AF4: factorise non-monic quadratics, then simplify a fraction, product or quotient",
  pick: (rng) => ({ a: A[rng.int(0, 2)], u: rng.int(-7, 7), v: rng.int(-7, 7), w: rng.int(-7, 7), t: rng.int(-7, 7) }),
  accept: ({ a, u, v, w, t }) => {
    if ([u, v, w, t].some((n) => n === 0)) return false;
    if (gcd(a, Math.abs(u)) !== 1) return false;
    return new Set([v, w, t, -v]).size === 4 && u !== a * v && u !== a * w && u !== a * t && Math.abs(v) <= 6;
  },
  build: ({ a, u, v, w, t }, difficulty) => {
    // the non-monic quadratic (a x + u)(x + v)
    const quadF: [number, number][] = [[a, u], [1, v]];
    const quad = mul([a, u], [1, v]);
    const quadL = polyLatex(quad);

    if (difficulty === "easy") {
      // (a x + u)(x + v) / ((x − v)(x + v)) = (a x + u)/(x − v)
      const bottom: Poly = [1, 0, -v * v];
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Factorise \\(${quadL}\\)`,
            boxes: [{ id: "ans", answer: factorised(bracketsValue(quadF)) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B2 for \\(${bracketsLatex(quadF)}\\)`],
            explanation: `Two numbers that multiply to \\(${a} \\times ${quad[2] < 0 ? `(${quad[2]})` : quad[2]} = ${a * quad[2]}\\) and add to \\(${quad[1]}\\) are \\(${a * v}\\) and \\(${u}\\), so \\(${quadL} = ${bracketsLatex(quadF)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Hence simplify fully \\(${frac(quadL, polyLatex(bottom))}\\)`,
            boxes: [
              { id: "bottom", label: `Working: \\(${polyLatex(bottom)}\\) factorised`, answer: factorised(bracketsValue([[1, -v], [1, v]])) },
              { id: "ans", answer: fractionSpec(`(${linV(a, u)})/(${linV(1, -v)})`) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "bottom", marks: 1 }] },
            markScheme: [`M1 for \\(${bracketsLatex([[1, -v], [1, v]])}\\)`, `A1 for \\(${frac(lin(a, u), lin(1, -v))}\\)`],
            explanation: `\\(${polyLatex(bottom)} = ${bracketsLatex([[1, -v], [1, v]])}\\) (a difference of two squares). Cancel \\((${lin(1, v)})\\): \\(${frac(lin(a, u), lin(1, -v))}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      // (a x + u)(x + v)/((x + w)(x + t)) × (x + w)/(x + v) = (a x + u)/(x + t)
      const other = mul([1, w], [1, t]);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Factorise \\(${quadL}\\)`,
            boxes: [{ id: "ans", answer: factorised(bracketsValue(quadF)) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B2 for \\(${bracketsLatex(quadF)}\\)`],
            explanation: `\\(${quadL} = ${bracketsLatex(quadF)}\\). Check by expanding.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Hence simplify fully \\(${frac(quadL, polyLatex(other))} \\times ${frac(lin(1, w), lin(1, v))}\\)`,
            boxes: [
              { id: "other", label: `Working: \\(${polyLatex(other)}\\) factorised`, answer: factorised(bracketsValue([[1, w], [1, t]])) },
              { id: "ans", answer: fractionSpec(`(${linV(a, u)})/(${linV(1, t)})`) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "other", marks: 1 }] },
            markScheme: [`M1 for \\(${bracketsLatex([[1, w], [1, t]])}\\)`, `A1 for \\(${frac(lin(a, u), lin(1, t))}\\)`],
            explanation: `\\(${frac(bracketsLatex(quadF), bracketsLatex([[1, w], [1, t]]))} \\times ${frac(lin(1, w), lin(1, v))}\\). Cancel \\((${lin(1, v)})\\) and \\((${lin(1, w)})\\): \\(${frac(lin(a, u), lin(1, t))}\\).`
          }
        ]
      };
    }

    // [(a x + u)(x + v)] / [(x + w)(x + t)]  ÷  (a x + u)/(x + w)  =  (x + v)/(x + t)
    const other = mul([1, w], [1, t]);
    return {
      stem: `Simplify fully \\(${frac(quadL, polyLatex(other))} \\div ${frac(lin(a, u), lin(1, w))}\\)\nShow clear algebraic working.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "top", label: `Working: \\(${quadL}\\) factorised`, answer: factorised(bracketsValue(quadF)) },
            { id: "bottom", label: `Working: \\(${polyLatex(other)}\\) factorised`, answer: factorised(bracketsValue([[1, w], [1, t]])) },
            { id: "ans", answer: fractionSpec(`(${linV(1, v)})/(${linV(1, t)})`) }
          ],
          rule: { kind: "final", final: "ans", marks: 4, method: [{ box: "top", marks: 1 }, { box: "bottom", marks: 1 }] },
          markScheme: [
            `B1 for \\(${bracketsLatex(quadF)}\\)`,
            `B1 for \\(${bracketsLatex([[1, w], [1, t]])}\\)`,
            `M1 A1 for multiplying by the reciprocal and cancelling to \\(${frac(lin(1, v), lin(1, t))}\\) (both marks for the final answer)`
          ],
          explanation:
            `Factorise: \\(${frac(bracketsLatex(quadF), bracketsLatex([[1, w], [1, t]]))}\\).\n` +
            `Dividing by \\(${frac(lin(a, u), lin(1, w))}\\) is multiplying by \\(${frac(lin(1, w), lin(a, u))}\\).\n` +
            `Cancel \\((${lin(a, u)})\\) and \\((${lin(1, w)})\\): \\(${frac(lin(1, v), lin(1, t))}\\).`
        }
      ]
    };
  }
});
