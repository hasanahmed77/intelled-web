// PE1 + PE2: Cartesian equation, domain and range from parametric equations (pattern catalogue: parametric-equations.md).
// Spec: 4C Parametric equations.
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { Q, expr, fracLatex, polyLatex, type Pattern } from "../../../lib/common";
import { co, sg, sgCo } from "../../../lib/models";

/**
 * easy: x = t + a, y = t² + bt (t in an interval): y in terms of x, and the domain.
 * medium: x = a + b sin t, y = c + d cos t as a circle or ellipse equation; or x = eᵗ + a, y = e^{2t} + b.
 * hard: x = a cos t (or sin t), y = b cos 2t: y as a quadratic in x, with domain and range.
 */
type Params = { a: number; b: number; c: number; d: number; lo: number; w: number; kind: number };

const ineq = (variable: string, value: string, aliases?: string[]): InequalitySpec => ({ type: "inequality", variable, value, ...(aliases ? { aliases } : {}) });

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(6), b: nz(6), c: nz(6), d: rng.int(2, 7), lo: rng.int(-3, 2), w: rng.int(2, 6), kind: rng.int(0, 1) };
  },
  build(v, difficulty) {
    const { a, b, c, d } = v;
    if (difficulty === "easy") {
      // x = t + a → t = x - a; y = (x - a)² + b (x - a) + c
      const hi = v.lo + v.w, B = b - 2 * a, C = a * a - a * b + c;
      const y = [1, B, C];
      const [xl, xh] = [v.lo + a, hi + a];
      return {
        stem: `A curve has parametric equations \\(x = t ${sg(a)}\\), \\(y = ${polyLatex([1, b, c], "t")}\\), \\(${v.lo} \\le t \\le ${hi}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(y\\) in terms of \\(x\\).",
            boxes: [{ id: "y", label: "\\(y =\\)", answer: expr(`(x - (${a}))^2 + (${b})*(x - (${a})) + (${c})`), commonErrors: [{ match: expr(`(x + (${a}))^2 + (${b})*(x + (${a})) + (${c})`), feedback: `\\(x = t ${sg(a)}\\) gives \\(t = x ${sg(-a)}\\). Check the sign.` }] }],
            rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(t = x ${sg(-a)}\\)`, `A1 (2 marks) for \\(y = ${polyLatex(y)}\\) (any equal form)`],
            explanation: `\\(t = x ${sg(-a)}\\), so \\(y = (x ${sg(-a)})^{2} ${sgCo(b, `(x ${sg(-a)})`)} ${sg(c)} = ${polyLatex(y)}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find the values that \\(x\\) can take.",
            boxes: [{ id: "x", label: "", answer: ineq("x", `${xl} <= x <= ${xh}`), commonErrors: [{ match: ineq("x", `${v.lo} <= x <= ${hi}`), feedback: "Those are the values of \\(t\\). Work out \\(x\\) at each end." }] }],
            rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${xl} \\le x \\le ${xh}\\)`],
            explanation: `\\(x\\) increases with \\(t\\). At \\(t = ${v.lo}\\), \\(x = ${xl}\\), and at \\(t = ${hi}\\), \\(x = ${xh}\\). So \\(${xl} \\le x \\le ${xh}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      if (v.kind === 0) {
        const p = Math.abs(b) + 1, q = d;
        const frac = (l: string, s: number, k: number) => `\\frac{(${l} ${sg(-s)})^{2}}{${k * k}}`;
        const eq = `${frac("x", a, p)} + ${frac("y", c, q)} = 1`;
        return {
          stem: `A curve has parametric equations \\(x = ${a} + ${p}\\sin t\\), \\(y = ${c} + ${q}\\cos t\\), \\(0 \\le t < 2\\pi\\).`,
          parts: [
            {
              id: "a", label: "(a)", stem: "Write \\(\\sin t\\) and \\(\\cos t\\) in terms of \\(x\\) and \\(y\\).",
              boxes: [{ id: "s", label: "\\(\\sin t =\\)", answer: expr(`(x - (${a}))/${p}`, ["x"]) }, { id: "c", label: "\\(\\cos t =\\)", answer: expr(`(y - (${c}))/${q}`, ["y"]) }],
              rule: { kind: "each", marks: { s: 1, c: 1 } }, markScheme: [`M1 (1 mark) for \\(\\sin t = \\frac{x ${sg(-a)}}{${p}}\\)`, `A1 (1 mark) for \\(\\cos t = \\frac{y ${sg(-c)}}{${q}}\\)`],
              explanation: `Rearrange each equation: \\(\\sin t = \\frac{x ${sg(-a)}}{${p}}\\) and \\(\\cos t = \\frac{y ${sg(-c)}}{${q}}\\).`
            },
            {
              id: "b", label: "(b)", stem: "Find an equation of the curve in terms of \\(x\\) and \\(y\\) only.",
              boxes: [{ id: "e", label: "", answer: { type: "equation", value: `(x - (${a}))^2/${p * p} + (y - (${c}))^2/${q * q} = 1`, variables: ["x", "y"] } }],
              rule: { kind: "all", marks: 2 }, markScheme: ["M1 (on the paper) for using \\(\\sin^{2} t + \\cos^{2} t = 1\\)", `A1 (2 marks) for \\(${eq}\\) (any equal form)`],
              explanation: `Use \\(\\sin^{2} t + \\cos^{2} t = 1\\): \\(${eq}\\).${p === q ? ` This is a circle with centre \\((${a}, ${c})\\) and radius \\(${p}\\).` : ""}`
            }
          ]
        };
      }
      // x = eᵗ + a, y = e^{2t} + b eᵗ + c
      const y = [1, b - 2 * a, a * a - a * b + c];
      return {
        stem: `A curve has parametric equations \\(x = e^{t} ${sg(a)}\\), \\(y = e^{2t} ${sgCo(b, "e^{t}")} ${sg(c)}\\), \\(t \\in \\mathbb{R}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(y\\) in terms of \\(x\\).",
            boxes: [{ id: "y", label: "\\(y =\\)", answer: expr(`(x - (${a}))^2 + (${b})*(x - (${a})) + (${c})`) }],
            rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(e^{t} = x ${sg(-a)}\\)`, "M1 (on the paper) for \\(e^{2t} = (e^{t})^{2}\\)", `A1 (3 marks) for \\(y = ${polyLatex(y)}\\) (any equal form)`],
            explanation: `\\(e^{t} = x ${sg(-a)}\\) and \\(e^{2t} = (e^{t})^{2} = (x ${sg(-a)})^{2}\\). So \\(y = (x ${sg(-a)})^{2} ${sgCo(b, `(x ${sg(-a)})`)} ${sg(c)} = ${polyLatex(y)}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find the values that \\(x\\) can take.",
            boxes: [{ id: "x", label: "", answer: ineq("x", `x > ${a}`), commonErrors: [{ match: ineq("x", `x >= ${a}`), feedback: "\\(e^{t}\\) is never equal to \\(0\\)." }] }],
            rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(x > ${a}\\)`],
            explanation: `\\(e^{t} > 0\\) for every real \\(t\\), so \\(x > ${a}\\).`
          }
        ]
      };
    }
    // hard: x = p cos t (or sin t), y = c ± ... y = q cos 2t + c
    const p = v.w, q = d, sine = v.kind === 1;
    // cos 2t = 2cos² - 1 or 1 - 2 sin²
    const k = Q((sine ? -2 : 2) * q, p * p), con = sine ? q + c : c - q;
    const kL = fracLatex(k[0], k[1]);
    const yL = `${kL === "1" ? "" : kL === "-1" ? "-" : kL}x^{2}${con === 0 ? "" : ` ${sg(con)}`}`;
    const f = sine ? "\\sin" : "\\cos", id = sine ? "1 - 2\\sin^{2} t" : "2\\cos^{2} t - 1";
    return {
      stem: `A curve has parametric equations \\(x = ${p}${f} t\\), \\(y = ${co(q)}\\cos 2t ${sg(c)}\\), \\(0 \\le t \\le 2\\pi\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find \\(y\\) in terms of \\(x\\).",
          boxes: [{ id: "y", label: "\\(y =\\)", answer: expr(`(${k[0]}/${k[1]})*x^2 + (${con})`), commonErrors: [{ match: expr(`(${2 * q * (sine ? -1 : 1)})*x^2 + (${con})`), feedback: `\\(${f} t = \\frac{x}{${p}}\\), so \\(${f}^{2} t = \\frac{x^{2}}{${p * p}}\\).` }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(\\cos 2t = ${id}\\)`, `M1 (on the paper) for \\(${f} t = \\frac{x}{${p}}\\)`, `A1 (3 marks) for \\(y = ${yL}\\) (any equal form)`],
          explanation: `\\(\\cos 2t = ${id}\\) and \\(${f} t = \\frac{x}{${p}}\\). So \\(y = ${q}\\left(${sine ? `1 - \\frac{2x^{2}}{${p * p}}` : `\\frac{2x^{2}}{${p * p}} - 1`}\\right) ${sg(c)} = ${yL}\\).`
        },
        {
          id: "b", label: "(b)", stem: "Find the values that \\(x\\) can take and the values that \\(y\\) can take.",
          boxes: [{ id: "x", label: "\\(x\\):", answer: ineq("x", `${-p} <= x <= ${p}`) }, { id: "y", label: "\\(y\\):", answer: ineq("y", `${c - q} <= y <= ${c + q}`) }],
          rule: { kind: "each", marks: { x: 1, y: 1 } }, markScheme: [`B1 (1 mark) for \\(${-p} \\le x \\le ${p}\\)`, `B1 (1 mark) for \\(${c - q} \\le y \\le ${c + q}\\)`],
          explanation: `\\(${f} t\\) and \\(\\cos 2t\\) both take every value from \\(-1\\) to \\(1\\). So \\(${-p} \\le x \\le ${p}\\) and \\(${c - q} \\le y \\le ${c + q}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-parametric-cartesian",
  subject: "ial-maths", paper: 4, topic: "parametric-equations", specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PE1 + PE2: Cartesian form, domain and range",
  ...pattern
});
