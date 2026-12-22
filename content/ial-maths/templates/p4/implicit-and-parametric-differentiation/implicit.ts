// IP1 + IP3: implicit differentiation, tangents, and stationary points of an implicit curve (pattern catalogue: implicit-and-parametric-differentiation.md).
// Spec: 4E Implicit and parametric differentiation.
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec, TupleSpec } from "@/features/marking/types";
import { Q, exactQ, expr, fracLatex, gcd, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { co, sg, sgCo } from "../../../lib/models";

/**
 * easy: a x² + b y² + c x + d y = k (no product term): dy/dx and the gradient at a point.
 * medium: a x² + b xy + c y² = k: dy/dx, then the tangent at a point.
 * hard: x² + b xy + c y² = k: the two points where the curve is parallel to an axis.
 */
type Params = { a: number; b: number; c: number; d: number; x: number; y: number; vert: boolean };

const pt = (x: number, y: number): TupleSpec => ({ type: "tuple", items: [{ type: "number", value: x }, { type: "number", value: y }] });

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: rng.int(1, 5), b: nz(6), c: nz(4), d: nz(6), x: nz(4), y: nz(4), vert: rng.bool() };
  },
  accept(v, difficulty) {
    const { a, b, c, d, x, y } = v;
    if (difficulty === "easy") return 2 * c * y + d !== 0 && 2 * a * x + b !== 0 && a * x * x + c * y * y + b * x + d * y !== 0 && gcd(gcd(a, b), gcd(c, d)) === 1;
    if (difficulty === "medium") return b * x + 2 * c * y !== 0 && 2 * a * x + b * y !== 0 && gcd(gcd(a, b), c) === 1 && a * x * x + b * x * y + c * y * y !== 0;
    // stationary: 2x + b y = 0 (a = 1). b even = 2m → x = -m y; y²(m² - 2m² + c)= y²(c - m²) = k. c from |c| + m²·2 keeps k > 0.
    return Math.abs(b) <= 4 && x > 0;
  },
  build(v, difficulty) {
    const { a, b, c, d, x, y } = v;
    if (difficulty === "easy") {
      const k = a * x * x + c * y * y + b * x + d * y;
      const g = Q(-(2 * a * x + b), 2 * c * y + d);
      const curve = `${co(a)}x^{2} ${sgCo(c, "y^{2}")} ${sgCo(b, "x")} ${sgCo(d, "y")} = ${k}`;
      return {
        stem: `A curve has equation \\(${curve}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(x\\) and \\(y\\).",
            boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(`-(${2 * a}*x + (${b}))/(${2 * c}*y + (${d}))`, ["x", "y"]), commonErrors: [{ match: expr(`(${2 * a}*x + (${b}))/(${2 * c}*y + (${d}))`, ["x", "y"]), feedback: "Check the sign when you move the \\(x\\) terms to the other side." }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(${2 * c}y\\frac{dy}{dx}\\)`, `A1 (on the paper) for \\(${2 * a}x ${sgCo(2 * c, "y")}\\frac{dy}{dx} ${sg(b)} ${sgCo(d, "\\frac{dy}{dx}")} = 0\\)`, "A1 (3 marks) for \\(\\frac{dy}{dx}\\) in any equal form"],
            explanation: `Differentiate each term. \\(y^{2}\\) becomes \\(2y\\frac{dy}{dx}\\): \\(${2 * a}x ${sgCo(2 * c, "y")}\\frac{dy}{dx} ${sg(b)} ${sgCo(d, "\\frac{dy}{dx}")} = 0\\). So \\(\\frac{dy}{dx} = -\\frac{${2 * a}x ${sg(b)}}{${2 * c}y ${sg(d)}}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the gradient of the curve at the point \\((${x}, ${y})\\).`,
            boxes: [{ id: "g", label: "Gradient:", answer: exactQ(g) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${fracLatex(g[0], g[1])}\\)`],
            explanation: `Put \\(x = ${x}\\) and \\(y = ${y}\\) into \\(\\frac{dy}{dx}\\): the gradient is \\(${fracLatex(g[0], g[1])}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const k = a * x * x + b * x * y + c * y * y;
      const g = Q(-(2 * a * x + b * y), b * x + 2 * c * y);
      // tangent: g[1](Y - y) = g[0](X - x) → g0 X - g1 Y + (g1 y - g0 x) = 0
      const [p, q, r] = [g[0], -g[1], g[1] * y - g[0] * x];
      const s = p < 0 ? -1 : 1, h = gcd(gcd(p, q), r) || 1, [P, QQ, RR] = [(s * p) / h, (s * q) / h, (s * r) / h];
      const lineL = `${co(P)}x ${sgCo(QQ, "y")}${RR === 0 ? "" : ` ${sg(RR)}`} = 0`;
      const tangent: EquationSpec = { type: "equation", value: `${P}*x + (${QQ})*y + (${RR}) = 0`, variables: ["x", "y"] };
      return {
        stem: `A curve has equation \\(${co(a)}x^{2} ${sgCo(b, "xy")} ${sgCo(c, "y^{2}")} = ${k}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(x\\) and \\(y\\).",
            boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(`-(${2 * a}*x + (${b})*y)/((${b})*x + (${2 * c})*y)`, ["x", "y"]), commonErrors: [{ match: expr(`-(${2 * a}*x + (${b}))/(${2 * c}*y)`, ["x", "y"]), feedback: "Use the product rule on \\(xy\\): it becomes \\(y + x\\frac{dy}{dx}\\)." }] }],
            rule: { kind: "all", marks: 4 },
            markScheme: ["M1 (on the paper) for the product rule: \\(xy\\) becomes \\(y + x\\frac{dy}{dx}\\)", "M1 (on the paper) for \\(y^{2}\\) becoming \\(2y\\frac{dy}{dx}\\)", `A1 A1 (4 marks) for \\(-\\frac{${2 * a}x ${sgCo(b, "y")}}{${co(b)}x ${sgCo(2 * c, "y")}}\\) (any equal form)`],
            explanation: `Differentiate each term: \\(${2 * a}x ${sgCo(b, "y")} ${sgCo(b, "x")}\\frac{dy}{dx} ${sgCo(2 * c, "y")}\\frac{dy}{dx} = 0\\). Collect the \\(\\frac{dy}{dx}\\) terms: \\(\\frac{dy}{dx} = -\\frac{${2 * a}x ${sgCo(b, "y")}}{${co(b)}x ${sgCo(2 * c, "y")}}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find an equation of the tangent to the curve at the point \\((${x}, ${y})\\).`,
            boxes: [{ id: "g", label: "Gradient:", answer: exactQ(g) }, { id: "t", label: "Tangent:", answer: tangent }],
            rule: { kind: "final", final: "t", marks: 3, method: [{ box: "g", marks: 1 }] },
            markScheme: [`B1 (1 mark) for the gradient \\(${fracLatex(g[0], g[1])}\\)`, `M1 A1 (3 in all) for \\(${lineL}\\) (any equal form)`],
            explanation: `At \\((${x}, ${y})\\) the gradient is \\(${fracLatex(g[0], g[1])}\\). The tangent is \\(y ${sg(-y)} = ${fracLatex(g[0], g[1])}(x ${sg(-x)})\\), or \\(${lineL}\\).`
          }
        ]
      };
    }
    // hard: x² + 2m xy + n y² = k with n - m² = e > 0. Horizontal: x = -m y, e y² = k. Vertical: m x + n y = 0.
    const m = b === 0 ? 1 : b, e = Math.abs(c), s = v.x, n = m * m + e;
    // horizontal: take y = ±s, k = e s², x = ∓ms. Vertical: 2x·0...: x²(1 - m²/n) = k → x² e/n = k → choose k = e n s², x = ±n s, y = ∓ m s
    const k = v.vert ? e * n * s * s : e * s * s;
    const P: [number, number] = v.vert ? [n * s, -m * s] : [-m * s, s];
    const M: [number, number] = [-P[0], -P[1]];
    const [first, second] = P[0] > M[0] ? [P, M] : [M, P];
    const curve = `x^{2} ${sgCo(2 * m, "xy")} + ${n}y^{2} = ${k}`;
    const topL = `x ${sgCo(m, "y")}`, botL = `${co(m)}x + ${n}y`;
    const cond = v.vert ? botL : topL;
    return {
      stem: `A curve has equation \\(${curve}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find \\(\\frac{dy}{dx}\\) in terms of \\(x\\) and \\(y\\).",
          boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(`-(x + (${m})*y)/((${m})*x + ${n}*y)`, ["x", "y"]) }],
          rule: { kind: "all", marks: 4 },
          markScheme: ["M1 (on the paper) for the product rule on \\(xy\\)", "M1 (on the paper) for \\(y^{2}\\) becoming \\(2y\\frac{dy}{dx}\\)", `A1 A1 (4 marks) for \\(-\\frac{${topL}}{${botL}}\\) (any equal form)`],
          explanation: `Differentiate each term: \\(2x ${sgCo(2 * m, "y")} ${sgCo(2 * m, "x")}\\frac{dy}{dx} + ${2 * n}y\\frac{dy}{dx} = 0\\). So \\(\\frac{dy}{dx} = -\\frac{${topL}}{${botL}}\\).`
        },
        {
          id: "b", label: "(b)", stem: `The tangent to the curve is parallel to the \\(${v.vert ? "y" : "x"}\\)-axis at two points. Find their coordinates.`,
          boxes: [{ id: "p", label: "Point with the larger \\(x\\)-coordinate:", answer: pt(...first) }, { id: "q", label: "Point with the smaller \\(x\\)-coordinate:", answer: pt(...second) }],
          rule: { kind: "each", marks: { p: 3, q: 1 } },
          markScheme: [`M1 (on the paper) for \\(${cond} = 0\\)`, `M1 A1 (3 marks) for \\((${first[0]}, ${first[1]})\\)`, `A1 (1 mark) for \\((${second[0]}, ${second[1]})\\)`],
          explanation: `${v.vert ? "A tangent parallel to the \\(y\\)-axis needs the denominator to be \\(0\\)" : "A tangent parallel to the \\(x\\)-axis needs the numerator to be \\(0\\)"}: \\(${cond} = 0\\). ${v.vert ? `So \\(x = ${fracLatex(...Q(-n, m))}y\\). Put this in the curve: \\(${fracLatex(...Q(n * e, m * m))}y^{2} = ${k}\\), so \\(y = \\pm ${Math.abs(m * s)}\\)` : `So \\(x = ${co(-m)}y\\). Put this in the curve: \\(${co(e)}y^{2} = ${k}\\), so \\(y = \\pm ${s}\\)`}. The points are \\((${first[0]}, ${first[1]})\\) and \\((${second[0]}, ${second[1]})\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-implicit-differentiation",
  subject: "ial-maths", paper: 4, topic: "implicit-and-parametric-differentiation", specRefs: ["4E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "IP1 + IP3: implicit differentiation, tangents, points parallel to an axis",
  ...neatly(pattern)
});
