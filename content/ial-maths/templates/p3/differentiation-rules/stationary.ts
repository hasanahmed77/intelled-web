// DR3: stationary points of curves with eˣ and ln x (pattern catalogue: differentiation-rules.md).
// Spec: 3I Applying the rules to stationary points.
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, polyLatex, type Pattern } from "../../../lib/common";
import { co, konst, sgCo } from "../../../lib/models";

/**
 * easy: y = a x e^{-kx} or a x - b ln x: the one stationary point, exactly.
 * medium: y = x² + b x + c ln x: a quadratic; or y = e^{2x} - b eˣ + c x: a quadratic in eˣ.
 * hard: y = (x² + bx + k)e^{ax}: the quadratic for the stationary points, then the values of k for two of them.
 */
type Params = { a: number; b: number; k: number; p: number; q: number; ln: boolean };

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.int(1, 6), b: rng.int(2, 12), k: rng.int(2, 6), p: rng.int(1, 6), q: rng.int(2, 9), ln: rng.bool() };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return !v.ln || v.a !== v.b;
    if (difficulty === "medium") return v.p < v.q;
    return true;
  },
  build(v, difficulty) {
    const { a, b, k } = v;
    if (difficulty === "easy") {
      if (v.ln) {
        const x = Q(b, a), xL = fracLatex(x[0], x[1]);
        const yL = `${b} - ${b}\\ln ${x[1] === 1 ? xL : `\\left(${xL}\\right)`}`;
        return {
          stem: `The curve \\(C\\) has equation \\(y = ${co(a)}x - ${b}\\ln x\\), \\(x > 0\\).`,
          parts: [{
            id: "a", label: "", stem: "\\(C\\) has one stationary point. Find its exact coordinates.",
            boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(x) }, { id: "y", label: "\\(y =\\)", answer: konst(`${b} - ${b}*ln(${x[0]}/${x[1]})`) }],
            rule: { kind: "each", marks: { x: 3, y: 1 } },
            markScheme: [`M1 (on the paper) for \\(\\frac{dy}{dx} = ${a} - \\frac{${b}}{x}\\)`, `M1 A1 (3 marks) for \\(x = ${xL}\\)`, `A1 (1 mark) for \\(y = ${yL}\\)`],
            explanation: `\\(\\frac{dy}{dx} = ${a} - \\frac{${b}}{x} = 0\\) gives \\(x = ${xL}\\). Then \\(y = ${co(a)}${a === 1 ? xL : ` \\times ${xL}`} - ${b}\\ln ${x[1] === 1 ? xL : `\\left(${xL}\\right)`} = ${yL}\\).`
          }]
        };
      }
      const y = Q(b, k);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${co(b)}xe^{-${k}x}\\).`,
        parts: [{
          id: "a", label: "", stem: "\\(C\\) has one stationary point. Find its exact coordinates.",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(Q(1, k)) }, { id: "y", label: "\\(y =\\)", answer: konst(`${b}/(${k}*e)`) }],
          rule: { kind: "each", marks: { x: 3, y: 1 } },
          markScheme: [`M1 (on the paper) for the product rule: \\(\\frac{dy}{dx} = ${b}e^{-${k}x} - ${b * k}xe^{-${k}x}\\)`, `M1 A1 (3 marks) for \\(x = \\frac{1}{${k}}\\)`, `A1 (1 mark) for \\(y = ${y[1] === 1 ? `\\frac{${y[0]}}{e}` : `\\frac{${y[0]}}{${y[1]}e}`}\\)`],
          explanation: `Product rule: \\(\\frac{dy}{dx} = ${b}e^{-${k}x}(1 - ${k}x)\\). \\(e^{-${k}x}\\) is never \\(0\\), so \\(x = \\frac{1}{${k}}\\). Then \\(y = ${b} \\times \\frac{1}{${k}} \\times e^{-1} = ${y[1] === 1 ? `\\frac{${y[0]}}{e}` : `\\frac{${y[0]}}{${y[1]}e}`}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const S = v.p + v.q, P = v.p * v.q;
      if (v.ln) {
        // y = x² - 2S x + 2P ln x: y′ = 2x - 2S + 2P/x = 0 → x² - S x + P = 0
        return {
          stem: `The curve \\(C\\) has equation \\(y = x^{2} - ${2 * S}x + ${2 * P}\\ln x\\), \\(x > 0\\).`,
          parts: [{
            id: "a", label: "", stem: "Find the \\(x\\)-coordinates of the stationary points of \\(C\\).",
            boxes: [
              { id: "q", label: "A quadratic equation for these \\(x\\)-coordinates:", answer: { type: "equation", value: `x^2 - ${S}*x + ${P} = 0`, variables: ["x"] } },
              { id: "x", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(Q(v.p)), exactQ(Q(v.q))] } }
            ],
            rule: { kind: "final", final: "x", marks: 5, method: [{ box: "q", marks: 3 }] },
            markScheme: [`M1 A1 (on the paper) for \\(\\frac{dy}{dx} = 2x - ${2 * S} + \\frac{${2 * P}}{x}\\)`, `M1 (3 marks) for multiplying by \\(x\\): \\(x^{2} - ${S}x + ${P} = 0\\) (or a multiple)`, `M1 A1 (5 in all) for \\(x = ${v.p}\\) and \\(x = ${v.q}\\)`],
            explanation: `\\(\\frac{dy}{dx} = 2x - ${2 * S} + \\frac{${2 * P}}{x}\\). Set this to \\(0\\) and multiply by \\(\\frac{x}{2}\\): \\(x^{2} - ${S}x + ${P} = 0\\), so \\((x - ${v.p})(x - ${v.q}) = 0\\). Both values are positive, so both are allowed: \\(x = ${v.p}\\) and \\(x = ${v.q}\\).`
          }]
        };
      }
      // y = e^{2x} - 2S eˣ + 2P x: y′ = 2u² - 2S u + 2P
      const xL = (r: number) => (r === 1 ? "0" : `\\ln ${r}`);
      return {
        stem: `The curve \\(C\\) has equation \\(y = e^{2x} - ${2 * S}e^{x} + ${2 * P}x\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the exact \\(x\\)-coordinates of the stationary points of \\(C\\).",
          boxes: [
            { id: "u", label: "Values of \\(e^{x}\\) at the stationary points:", answer: { type: "set", items: [exactQ(Q(v.p)), exactQ(Q(v.q))] } },
            { id: "x1", label: "Smaller \\(x\\)-coordinate:", answer: konst(`ln(${v.p})`) },
            { id: "x2", label: "Larger \\(x\\)-coordinate:", answer: konst(`ln(${v.q})`) }
          ],
          rule: { kind: "final", final: ["x1", "x2"], marks: 5, method: [{ box: "u", marks: 3 }] },
          markScheme: [`M1 A1 (on the paper) for \\(\\frac{dy}{dx} = 2e^{2x} - ${2 * S}e^{x} + ${2 * P}\\)`, `M1 (3 marks) for \\(e^{x} = ${v.p}\\) and \\(e^{x} = ${v.q}\\)`, `A1 A1 (5 in all) for \\(x = ${xL(v.p)}\\) and \\(x = ${xL(v.q)}\\)`],
          explanation: `\\(\\frac{dy}{dx} = 2e^{2x} - ${2 * S}e^{x} + ${2 * P}\\). Write \\(u = e^{x}\\) and set this to \\(0\\): \\(u^{2} - ${S}u + ${P} = 0\\), so \\(u = ${v.p}\\) or \\(u = ${v.q}\\). Take \\(\\ln\\): \\(x = ${xL(v.p)}\\) and \\(x = ${xL(v.q)}\\).`
        }]
      };
    }
    // y = (x² + b x + k) e^{a x}: y′ = e^{ax}(a x² + (ab + 2)x + (ak + b)); two stationary points when k < b²/4 + 1/a²
    const kMax = Q(b * b * a * a + 4, 4 * a * a);
    const ineq = (value: string): InequalitySpec => ({ type: "inequality", variable: "k", value });
    const E = `e^{${co(a)}x}`;
    const cL = a === 1 ? `k + ${b}` : `${a}k + ${b}`;
    return {
      stem: `The curve \\(C\\) has equation \\(y = (x^{2} + ${b}x + k)${E}\\), where \\(k\\) is a constant.`,
      parts: [
        {
          id: "a", label: "(a)", stem: `\\(\\frac{dy}{dx}\\) can be written as \\(${E}(Ax^{2} + Bx + C)\\). Find \\(A\\), \\(B\\) and \\(C\\), with \\(C\\) in terms of \\(k\\).`,
          boxes: [
            { id: "a", label: "\\(A =\\)", answer: { type: "number", value: a } },
            { id: "b", label: "\\(B =\\)", answer: { type: "number", value: a * b + 2 }, commonErrors: [{ match: { type: "number", value: a * b }, feedback: "Don't forget the term from differentiating the bracket." }] },
            { id: "c", label: "\\(C =\\)", answer: { type: "expression", value: `${a}*k + ${b}`, variables: ["k"] } }
          ],
          rule: { kind: "each", marks: { a: 1, b: 1, c: 1 } },
          markScheme: ["M1 (on the paper) for the product rule", `A1 A1 A1 (1 mark each) for \\(A = ${a}\\), \\(B = ${a * b + 2}\\), \\(C = ${cL}\\)`],
          explanation: `Product rule: \\(\\frac{dy}{dx} = (2x + ${b})${E} ${sgCo(a, `(x^{2} + ${b}x + k)${E}`)}\\). Collect terms: \\(${E}(${polyLatex([a, a * b + 2])}x + ${cL})\\).`.replace(`(${polyLatex([a, a * b + 2])}x + ${cL})`, `(${co(a)}x^{2} + ${a * b + 2}x + ${cL})`)
        },
        {
          id: "b", label: "(b)", stem: "Find the values of \\(k\\) for which \\(C\\) has two stationary points.",
          boxes: [{ id: "k", label: "", answer: ineq(`k < ${kMax[0]}/${kMax[1]}`), commonErrors: [{ match: ineq(`k > ${kMax[0]}/${kMax[1]}`), feedback: "Two stationary points need two different roots, so the discriminant must be positive." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(B^{2} - 4AC > 0\\)`, `M1 (on the paper) for \\(${(a * b + 2) ** 2} - ${4 * a}(${cL}) > 0\\)`, `A1 (3 marks) for \\(k < ${fracLatex(kMax[0], kMax[1])}\\)`],
          explanation: `\\(${E}\\) is never \\(0\\), so the quadratic needs two different roots: \\(${a * b + 2}^{2} - 4 \\times ${a}(${cL}) > 0\\). This gives \\(${(a * b + 2) ** 2 - 4 * a * b} > ${4 * a * a}k\\), so \\(k < ${fracLatex(kMax[0], kMax[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-differentiation-stationary",
  subject: "ial-maths", paper: 3, topic: "differentiation-rules", specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR3: stationary points with e and ln, condition on k",
  ...pattern
});
