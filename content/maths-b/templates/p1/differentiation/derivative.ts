// D1, D2: differentiate; the gradient at a point (pattern catalogue: differentiation.md).
// Easy: a cubic: dy/dx (B2) and the gradient at x = a (B1).
// Medium: a polynomial plus k/x: dy/dx (M1 writing k x⁻¹, A1 all terms: 2 marks, the answer box) and
// the gradient at x = a (B1, fraction possible).
// Hard: a product to expand first plus k/x²: dy/dx (3 marks: working box the expanded y, 1) and the
// gradient at x = ±1 or ±2 (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; d: number; k: number; x0: number; p: number; q: number };

/** Polynomial with coefficients for x³, x², x, 1 as mathjs text. */
const polyText = (cs: number[]) => cs.map((c, i) => `${c}*x^${cs.length - 1 - i}`).join(" + ");

export default defineTemplate<Params>({
  id: "mb1-differentiation-derivative",
  subject: "maths-b",
  paper: 1,
  topic: "differentiation",
  specRefs: ["4L", "4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "D1, D2: differentiate a polynomial with negative powers; gradient at a point",
  pick: (rng) => ({ a: rng.int(1, 4), b: rng.int(-6, 6), c: rng.int(-12, 12), d: rng.int(-9, 9), k: rng.int(2, 12), x0: rng.int(-3, 3), p: rng.int(1, 5), q: rng.int(-5, 5) }),
  accept: ({ b, c, d, x0, p, q }, difficulty) => {
    if (c === 0 || d === 0) return false;
    if (difficulty === "easy") return b !== 0 && x0 !== 0;
    if (difficulty === "medium") return x0 !== 0 && b !== 0;
    // hard: y = (x + p)(x + q) + k/x²: dy/dx = 2x + (p + q) − 2k/x³, evaluated at x = ±1 or ±2
    return q !== 0 && p + q !== 0 && [1, 2].includes(Math.abs(x0));
  },
  build: ({ a, b, c, d, k, x0, p, q }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const y = [a, b, c, d];
      const dy = [3 * a, 2 * b, c];
      const g = 3 * a * x0 * x0 + 2 * b * x0 + c;
      stem = `\\(y = ${polyLatex(y)}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\frac{dy}{dx}\\)",
          boxes: [
            {
              id: "dy",
              label: "\\(\\frac{dy}{dx} =\\)",
              answer: { type: "expression", value: polyText(dy), variables: ["x"] },
              commonErrors: [{ match: { type: "expression", value: `${polyText(dy)} + ${d}`, variables: ["x"] }, feedback: `The constant ${d} differentiates to 0.` }]
            }
          ],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${polyLatex(dy)}\\) (B1 for two terms correct)`],
          explanation: `Multiply by the power, then reduce the power by 1; the constant goes.\n\\(\\frac{dy}{dx} = ${polyLatex(dy)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the gradient of the curve when \\(x = ${x0}\\)`,
          boxes: [{ id: "g", label: "", answer: { type: "number", value: g } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${g}`],
          explanation: `\\(${polyLatex(dy).replace(/x/g, `(${x0})`)} = ${g}\\)`
        }
      );
    } else if (difficulty === "medium") {
      // y = a x³ + b x² + c x + k/x
      stem = `\\(y = ${polyLatex([a, b, c, 0])} + \\frac{${k}}{x}\\)`;
      const dyLatex = `${polyLatex([3 * a, 2 * b, c])} - \\frac{${k}}{x^{2}}`;
      const g = reduced(3 * a * x0 * x0 * x0 * x0 + 2 * b * x0 * x0 * x0 + c * x0 * x0 - k, x0 * x0);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\frac{dy}{dx}\\)",
          boxes: [
            {
              id: "dy",
              label: "\\(\\frac{dy}{dx} =\\)",
              answer: { type: "expression", value: `${polyText([3 * a, 2 * b, c])} - ${k}/x^2`, variables: ["x"] },
              commonErrors: [{ match: { type: "expression", value: `${polyText([3 * a, 2 * b, c])} + ${k}/x^2`, variables: ["x"] }, feedback: `\\(\\frac{${k}}{x} = ${k}x^{-1}\\), which differentiates to \\(-${k}x^{-2}\\): the power \\(-1\\) brings a minus sign.` }]
            }
          ],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for writing \\(\\frac{${k}}{x}\\) as \\(${k}x^{-1}\\) (or differentiating it correctly)`, `A1 for \\(${dyLatex}\\) (oe)`],
          explanation: `\\(\\frac{${k}}{x} = ${k}x^{-1}\\), which differentiates to \\(-${k}x^{-2}\\)\n\\(\\frac{dy}{dx} = ${dyLatex}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the gradient of the curve when \\(x = ${x0}\\)`,
          boxes: [{ id: "g", label: "", answer: solutionSpec(...g) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(...g)}\\)`],
          explanation: `Substitute \\(x = ${x0}\\) into \\(\\frac{dy}{dx}\\): \\(${solutionLatex(...g)}\\)`
        }
      );
    } else {
      // y = (x + p)(x + q) + k/x², dy/dx = 2x + (p + q) − 2k x⁻³
      const s = p + q;
      const g = reduced(2 * x0 * x0 * x0 * x0 + s * x0 * x0 * x0 - 2 * k, x0 * x0 * x0);
      stem = `\\(y = (x${signed(p)})(x${signed(q)}) + \\frac{${k}}{x^{2}}\\)`;
      const dyLatex = `${polyLatex([2, s])} - \\frac{${2 * k}}{x^{3}}`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\frac{dy}{dx}\\)",
          boxes: [
            { id: "y", label: "Working: \\(y\\) written as a sum of powers of \\(x\\)", answer: { type: "expression", value: `x^2 + ${s}*x + ${p * q} + ${k}*x^(-2)`, variables: ["x"] } },
            { id: "dy", label: "\\(\\frac{dy}{dx} =\\)", answer: { type: "expression", value: `2*x + ${s} - ${2 * k}/x^3`, variables: ["x"] } }
          ],
          rule: { kind: "final", final: "dy", marks: 3, method: [{ box: "y", marks: 1 }] },
          markScheme: [`M1 for expanding and writing \\(y = ${polyLatex([1, s, p * q])} + ${k}x^{-2}\\)`, "M1 for differentiating at least two terms correctly", `A1 for \\(${dyLatex}\\) (oe)`],
          explanation: `\\(y = ${polyLatex([1, s, p * q])} + ${k}x^{-2}\\)\n\\(\\frac{dy}{dx} = ${dyLatex}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the gradient of the curve when \\(x = ${x0}\\)`,
          boxes: [{ id: "g", label: "", answer: solutionSpec(...g) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(...g)}\\)`],
          explanation: `\\(2 \\times ${x0 < 0 ? `(${x0})` : x0}${signed(s)} - \\frac{${2 * k}}{${x0 < 0 ? `(${x0})` : x0}^{3}} = ${solutionLatex(...g)}\\)`
        }
      );
    }
    return { stem: `A curve has equation ${stem}`, parts };
  }
});
