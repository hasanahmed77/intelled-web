// IP2: parametric differentiation, tangents and normals (pattern catalogue: implicit-and-parametric-differentiation.md).
// Spec: 4E Implicit and parametric differentiation.
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec } from "@/features/marking/types";
import { Q, exactQ, expr, fracLatex, gcd, type Pattern } from "../../../lib/common";
import { co, sg, sgCo } from "../../../lib/models";

/**
 * easy: x = a t² + b, y = t³ + c t: dy/dx in t and the gradient at a value of t.
 * medium: the same kind of curve: the tangent or normal at a point; or trigonometric: gradient at an angle.
 * hard: x = eᵏᵗ + a, y = b e^{-..}: gradient, then the tangent and where it meets the axes.
 */
type Params = { a: number; b: number; c: number; t: number; kind: number; normal: boolean };

function lineThrough(g: [number, number], x: number, y: number) {
  const [p, q, r] = [g[0], -g[1], g[1] * y - g[0] * x];
  const s = p < 0 || (p === 0 && q < 0) ? -1 : 1, h = gcd(gcd(p, q), r) || 1;
  const [P, B, C] = [(s * p) / h, (s * q) / h, (s * r) / h];
  const spec: EquationSpec = { type: "equation", value: `${P}*x + (${B})*y + (${C}) = 0`, variables: ["x", "y"] };
  return { spec, L: `${co(P)}x ${sgCo(B, "y")}${C === 0 ? "" : ` ${sg(C)}`} = 0` };
}

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: rng.int(1, 5), b: nz(8), c: nz(9), t: rng.pick([-3, -2, -1, 1, 2, 3]), kind: rng.int(0, 2), normal: rng.bool() };
  },
  accept: (v, difficulty) => (difficulty === "hard" ? v.b > 0 : 3 * v.t * v.t + v.c !== 0),
  build(v, difficulty) {
    const { a, b, c, t } = v;
    const inT = (value: string) => expr(value, ["t"]);
    const flip = "\\(\\frac{dy}{dx} = \\frac{dy}{dt} \\div \\frac{dx}{dt}\\)";
    const poly = {
      stem: `A curve has parametric equations \\(x = ${co(a)}t^{2} ${sg(b)}\\), \\(y = t^{3} ${sgCo(c, "t")}\\).`,
      part: {
        id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(t\\).",
        boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: inT(`(3*t^2 + (${c}))/(${2 * a}*t)`), commonErrors: [{ match: inT(`(${2 * a}*t)/(3*t^2 + (${c}))`), feedback: `That is upside down: ${flip}.` }] }],
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`M1 (on the paper) for \\(\\frac{dy}{dt} \\div \\frac{dx}{dt}\\)`, `A1 (2 marks) for \\(\\frac{3t^{2} ${sg(c)}}{${2 * a}t}\\) (any equal form)`],
        explanation: `\\(\\frac{dx}{dt} = ${2 * a}t\\) and \\(\\frac{dy}{dt} = 3t^{2} ${sg(c)}\\). ${flip}, so \\(\\frac{dy}{dx} = \\frac{3t^{2} ${sg(c)}}{${2 * a}t}\\).`
      }
    };
    const g = Q(3 * t * t + c, 2 * a * t);
    const [X, Y] = [a * t * t + b, t ** 3 + c * t];
    if (difficulty === "easy") {
      return {
        stem: poly.stem,
        parts: [poly.part, {
          id: "b", label: "(b)", stem: `Find the gradient of the curve where \\(t = ${t}\\).`,
          boxes: [{ id: "g", label: "Gradient:", answer: exactQ(g) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${fracLatex(g[0], g[1])}\\)`],
          explanation: `At \\(t = ${t}\\): \\(\\frac{dy}{dx} = \\frac{${3 * t * t + c}}{${2 * a * t}}${`${3 * t * t + c}/${2 * a * t}` === `${g[0]}/${g[1]}` ? "" : ` = ${fracLatex(g[0], g[1])}`}\\).`
        }]
      };
    }
    if (difficulty === "medium" && v.kind < 2) {
      const m: [number, number] = v.normal ? Q(-g[1], g[0]) : g;
      const line = lineThrough(m, X, Y), word = v.normal ? "normal" : "tangent";
      return {
        stem: poly.stem,
        parts: [poly.part, {
          id: "b", label: "(b)", stem: `Find an equation of the ${word} to the curve where \\(t = ${t}\\).`,
          boxes: [{ id: "g", label: `Gradient of the ${word}:`, answer: exactQ(m) }, { id: "l", label: `Equation of the ${word}:`, answer: line.spec }],
          rule: { kind: "final", final: "l", marks: 4, method: [{ box: "g", marks: 2 }] },
          markScheme: [`B1 (on the paper) for the point \\((${X}, ${Y})\\)`, `M1 (2 marks) for the gradient \\(${fracLatex(m[0], m[1])}\\)`, `M1 A1 (4 in all) for \\(${line.L}\\) (any equal form)`],
          explanation: `At \\(t = ${t}\\) the point is \\((${X}, ${Y})\\) and the gradient of the curve is \\(${fracLatex(g[0], g[1])}\\).${v.normal ? ` The normal is perpendicular to the tangent, so its gradient is \\(${fracLatex(m[0], m[1])}\\).` : ""} The ${word} is \\(${line.L}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      // x = p cos t, y = q sin t (or sin 2t): exact gradients at π/4 or π/6 …
      const p = a, q = Math.abs(b), dbl = v.normal;
      const at = [{ L: "\\frac{\\pi}{4}", v: "pi/4", e: `-${q}/${p}`, eL: fracLatex(...Q(-q, p)) }, { L: "\\frac{\\pi}{3}", v: "pi/3", e: `-${q}/(${p}*sqrt(3))`, eL: `-\\frac{${q}}{${co(p)}\\sqrt{3}}` }, { L: "\\frac{\\pi}{6}", v: "pi/6", e: `-${q}*sqrt(3)/${p}`, eL: `-${q === 1 && p > 1 ? "" : q === 1 ? "" : q}\\sqrt{3}${p === 1 ? "" : `/${p}`}` }][Math.abs(c) % 3];
      const dv = dbl
        ? { y: `${co(q)}\\sin 2t`, d: `(2*${q}*cos(2*t))/(-${p}*sin(t))`, dL: `-\\frac{${2 * q}\\cos 2t}{${co(p)}\\sin t}`, dy: `${2 * q}\\cos 2t`, val: Math.abs(c) % 3 === 0 ? { e: "0", L: "0" } : Math.abs(c) % 3 === 1 ? { e: `${2 * q}/(${p}*sqrt(3))`, L: `\\frac{${2 * q}}{${co(p)}\\sqrt{3}}` } : { e: `-${2 * q}/${p}`, L: fracLatex(...Q(-2 * q, p)) } }
        : { y: `${co(q)}\\sin t`, d: `-(${q}*cos(t))/(${p}*sin(t))`, dL: `-\\frac{${co(q)}\\cos t}{${co(p)}\\sin t}`, dy: `${co(q)}\\cos t`, val: { e: at.e, L: Math.abs(c) % 3 === 2 ? `-\\frac{${co(q)}\\sqrt{3}}{${p}}`.replace(/\\frac\{(.*)\}\{1\}$/, "$1") : at.eL } };
      return {
        stem: `A curve has parametric equations \\(x = ${co(p)}\\cos t\\), \\(y = ${dv.y}\\), \\(0 < t < \\pi\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(t\\).",
            boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: inT(dv.d), commonErrors: [{ match: inT(`-(${dv.d})`), feedback: "The derivative of \\(\\cos t\\) is \\(-\\sin t\\)." }] }],
            rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\frac{dx}{dt} = -${co(p)}\\sin t\\) and \\(\\frac{dy}{dt} = ${dv.dy}\\)`, `A1 (3 marks) for \\(${dv.dL}\\) (any equal form)`],
            explanation: `\\(\\frac{dx}{dt} = -${co(p)}\\sin t\\) and \\(\\frac{dy}{dt} = ${dv.dy}\\). ${flip}, so \\(\\frac{dy}{dx} = ${dv.dL}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the exact gradient of the curve at the point where \\(t = ${at.L}\\).`,
            boxes: [{ id: "g", label: "Gradient:", answer: { type: "expression", value: dv.val.e, variables: [] } }],
            rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for substituting \\(t = ${at.L}\\)`, `A1 (2 marks) for \\(${dv.val.L}\\) (any equal exact form)`],
            explanation: `Put \\(t = ${at.L}\\) into \\(\\frac{dy}{dx}\\) and use the exact values: the gradient is \\(${dv.val.L}\\).`
          }
        ]
      };
    }
    // hard: x = p eᵗ + r..., y = q e^{-t}... choose x = e^{t} + a, y = b e^{2t} + c at t = ln k: rational values
    const k = Math.abs(t) + 1;
    const [XX, YY] = [k + a, b * k * k + c], slope = 2 * b * k;
    const line = lineThrough([slope, 1], XX, YY);
    const cut = YY - slope * XX;
    const hits = Q(-cut, slope);
    return {
      stem: `A curve has parametric equations \\(x = e^{t} + ${a}\\), \\(y = ${co(b)}e^{2t} ${sg(c)}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(t\\), in its simplest form.",
          boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: inT(`${2 * b}*e^t`), commonErrors: [{ match: inT(`${b}*e^t`), feedback: "The derivative of \\(e^{2t}\\) is \\(2e^{2t}\\)." }] }],
          rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\frac{${2 * b}e^{2t}}{e^{t}}\\)`, `A1 (3 marks) for \\(${2 * b}e^{t}\\)`],
          explanation: `\\(\\frac{dx}{dt} = e^{t}\\) and \\(\\frac{dy}{dt} = ${2 * b}e^{2t}\\). So \\(\\frac{dy}{dx} = \\frac{${2 * b}e^{2t}}{e^{t}} = ${2 * b}e^{t}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Find an equation of the tangent to the curve at the point where \\(t = \\ln ${k}\\).`,
          boxes: [{ id: "g", label: "Gradient:", answer: { type: "number", value: slope } }, { id: "l", label: "Tangent:", answer: line.spec }],
          rule: { kind: "final", final: "l", marks: 4, method: [{ box: "g", marks: 1 }] },
          markScheme: [`B1 (on the paper) for the point \\((${XX}, ${YY})\\)`, `M1 (1 mark) for the gradient \\(${slope}\\)`, `M1 A1 (4 in all) for \\(y = ${slope}x ${sg(cut)}\\) (any equal form)`],
          explanation: `\\(e^{\\ln ${k}} = ${k}\\) and \\(e^{2\\ln ${k}} = ${k * k}\\). The point is \\((${XX}, ${YY})\\) and the gradient is \\(${2 * b} \\times ${k} = ${slope}\\). The tangent is \\(y = ${slope}x ${sg(cut)}\\).`
        },
        {
          id: "c", label: "(c)", stem: "Find the \\(x\\)-coordinate of the point where this tangent crosses the \\(x\\)-axis.",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(hits) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${fracLatex(hits[0], hits[1])}\\)`],
          explanation: `Put \\(y = 0\\): \\(${slope}x = ${-cut}\\), so \\(x = ${fracLatex(hits[0], hits[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-parametric-differentiation",
  subject: "ial-maths", paper: 4, topic: "implicit-and-parametric-differentiation", specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "IP2: parametric gradients, tangents and normals",
  ...pattern
});
