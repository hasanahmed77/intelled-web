// DR4: dy/dx = 1/(dx/dy) (pattern catalogue: differentiation-rules.md).
// Spec: 3I Using dy/dx = 1 ÷ dx/dy.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, type Pattern } from "../../../lib/common";
import { co } from "../../../lib/models";

/**
 * easy: x = a y² + b y (or y³): dy/dx in terms of y and the gradient at a value of y.
 * medium: x = a sin ky, a tan ky or a y e^{ky}: dy/dx in terms of y and the gradient at a point.
 * hard: x = a sin ky, a cos ky or a tan ky: dy/dx in terms of x.
 */
type Params = { a: number; b: number; k: number; y: number; kind: number; cube: boolean };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 9), k: rng.int(2, 6), y: rng.int(1, 4), kind: rng.int(0, 2), cube: rng.bool() }),
  build(v, difficulty) {
    const { a, b, k } = v;
    const inY = (value: string) => expr(value, ["y"]);
    const flip = "\\(\\frac{dy}{dx} = 1 \\div \\frac{dx}{dy}\\)";
    if (difficulty === "easy") {
      const n = v.cube ? 3 : 2;
      const dx = n * a * v.y ** (n - 1) + b, X = a * v.y ** n + b * v.y;
      const L = `${co(a)}y^{${n}} + ${co(b)}y`, dL = `${n * a}${n === 2 ? "y" : "y^{2}"} + ${b}`;
      return {
        stem: `A curve has equation \\(x = ${L}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(y\\).", boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: inY(`1/(${n * a}*y^${n - 1} + ${b})`), commonErrors: [{ match: inY(`${n * a}*y^${n - 1} + ${b}`), feedback: `That is \\(\\frac{dx}{dy}\\). ${flip}.` }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{dx}{dy} = ${dL}\\)`, `A1 (2 marks) for \\(\\frac{1}{${dL}}\\)`], explanation: `\\(\\frac{dx}{dy} = ${dL}\\), and ${flip}, so \\(\\frac{dy}{dx} = \\frac{1}{${dL}}\\).` },
          { id: "b", label: "(b)", stem: `Find the gradient of the curve at the point \\((${X}, ${v.y})\\).`, boxes: [{ id: "g", label: "Gradient:", answer: exactQ(Q(1, dx)) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(\\frac{1}{${dx}}\\)`], explanation: `Use the \\(y\\)-coordinate, \\(y = ${v.y}\\): the gradient is \\(\\frac{1}{${dx}}\\).` }
        ]
      };
    }
    const S = `${co(k)}y`;
    if (difficulty === "medium") {
      const q = [
        { x: `${co(a)}\\sin ${S}`, dx: `${a * k}*cos(${k}*y)`, dL: `${a * k}\\cos ${S}`, dyL: `\\frac{1}{${a * k}\\cos ${S}}`, at: `\\frac{\\pi}{${3 * k}}`, g: Q(2, a * k), val: `\\cos\\left(\\frac{\\pi}{3}\\right) = \\frac{1}{2}` },
        { x: `${co(a)}\\tan ${S}`, dx: `${a * k}/cos(${k}*y)^2`, dL: `${a * k}\\sec^{2} ${S}`, dyL: `\\frac{1}{${a * k}\\sec^{2} ${S}}`, at: `\\frac{\\pi}{${4 * k}}`, g: Q(1, 2 * a * k), val: `\\sec^{2}\\left(\\frac{\\pi}{4}\\right) = 2` },
        { x: `${co(a)}ye^{${S}}`, dx: `${a}*e^(${k}*y)*(1 + ${k}*y)`, dL: `${co(a)}e^{${S}}(1 + ${S})`, dyL: `\\frac{1}{${co(a)}e^{${S}}(1 + ${S})}`, at: "0", g: Q(1, a), val: "e^{0} = 1" }
      ][v.kind];
      return {
        stem: `A curve has equation \\(x = ${q.x}\\)${v.kind < 2 ? `, \\(-\\frac{\\pi}{${2 * k}} < y < \\frac{\\pi}{${2 * k}}\\)` : ", \\(y \\ge 0\\)"}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(y\\).", boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: inY(`1/(${q.dx})`), commonErrors: [{ match: inY(q.dx), feedback: `That is \\(\\frac{dx}{dy}\\). ${flip}.` }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\frac{dx}{dy} = ${q.dL}\\)`, `A1 (3 marks) for \\(${q.dyL}\\)`], explanation: `\\(\\frac{dx}{dy} = ${q.dL}\\), and ${flip}, so \\(\\frac{dy}{dx} = ${q.dyL}\\).` },
          { id: "b", label: "(b)", stem: `Find the exact gradient of the curve where \\(y = ${q.at}\\).`, boxes: [{ id: "g", label: "Gradient:", answer: exactQ(q.g) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${fracLatex(q.g[0], q.g[1])}\\)`], explanation: `At \\(y = ${q.at}\\), \\(${q.val}\\), so the gradient is \\(${fracLatex(q.g[0], q.g[1])}\\).` }
        ]
      };
    }
    // in terms of x; a > 1 keeps the forms readable
    const A = a + 1, A2 = A * A;
    const q = [
      { x: `${A}\\sin ${S}`, range: `\\(0 < y < \\frac{\\pi}{${2 * k}}\\)`, dL: `${A * k}\\cos ${S}`, id: `\\cos ${S} = \\sqrt{1 - \\sin^{2} ${S}} = \\sqrt{1 - \\frac{x^{2}}{${A2}}}`, ans: `1/(${k}*sqrt(${A2} - x^2))`, L: `\\frac{1}{${k}\\sqrt{${A2} - x^{2}}}`, wrong: `1/(${A * k}*sqrt(1 - x^2))`, why: `\\(\\sin ${S} = \\frac{x}{${A}}\\), so use \\(\\frac{x^{2}}{${A2}}\\), not \\(x^{2}\\).` },
      { x: `${A}\\cos ${S}`, range: `\\(0 < y < \\frac{\\pi}{${2 * k}}\\)`, dL: `-${A * k}\\sin ${S}`, id: `\\sin ${S} = \\sqrt{1 - \\cos^{2} ${S}} = \\sqrt{1 - \\frac{x^{2}}{${A2}}}`, ans: `-1/(${k}*sqrt(${A2} - x^2))`, L: `-\\frac{1}{${k}\\sqrt{${A2} - x^{2}}}`, wrong: `1/(${k}*sqrt(${A2} - x^2))`, why: "The derivative of \\(\\cos\\) is \\(-\\sin\\), so the gradient is negative." },
      { x: `${A}\\tan ${S}`, range: `\\(-\\frac{\\pi}{${2 * k}} < y < \\frac{\\pi}{${2 * k}}\\)`, dL: `${A * k}\\sec^{2} ${S}`, id: `\\sec^{2} ${S} = 1 + \\tan^{2} ${S} = 1 + \\frac{x^{2}}{${A2}}`, ans: `${A}/(${k}*(${A2} + x^2))`, L: `\\frac{${A}}{${k}(${A2} + x^{2})}`, wrong: `1/(${A * k}*(1 + x^2))`, why: `\\(\\tan ${S} = \\frac{x}{${A}}\\), so use \\(\\frac{x^{2}}{${A2}}\\), not \\(x^{2}\\).` }
    ][v.kind];
    const dx = v.kind === 0 ? `${A * k}*cos(${k}*y)` : v.kind === 1 ? `-${A * k}*sin(${k}*y)` : `${A * k}/cos(${k}*y)^2`;
    return {
      stem: `A curve has equation \\(x = ${q.x}\\), ${q.range}.`,
      parts: [{
        id: "a", label: "", stem: "Find \\(\\frac{dx}{dy}\\) in terms of \\(y\\), and then \\(\\frac{dy}{dx}\\) in terms of \\(x\\) only.",
        boxes: [
          { id: "d", label: "\\(\\frac{dx}{dy} =\\)", answer: inY(dx) },
          { id: "g", label: "\\(\\frac{dy}{dx} =\\) (in terms of \\(x\\))", answer: expr(q.ans), commonErrors: [{ match: expr(q.wrong), feedback: q.why }] }
        ],
        rule: { kind: "final", final: "g", marks: 5, method: [{ box: "d", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(\\frac{dx}{dy} = ${q.dL}\\)`, `M1 (on the paper) for \\(${q.id}\\)`, `M1 A1 (5 in all) for \\(\\frac{dy}{dx} = ${q.L}\\) (any equal form)`],
        explanation: `\\(\\frac{dx}{dy} = ${q.dL}\\). Use \\(${q.id}\\). Then turn it upside down: \\(\\frac{dy}{dx} = ${q.L}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-differentiation-inverse",
  subject: "ial-maths", paper: 3, topic: "differentiation-rules", specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR4: dy/dx = 1/(dx/dy)",
  ...pattern
});
