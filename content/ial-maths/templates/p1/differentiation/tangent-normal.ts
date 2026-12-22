// DF3: the tangent or normal to a curve at a point (pattern catalogue: differentiation.md).
// Spec: 1N Tangents and normals.
import { defineTemplate } from "@/features/content/template";
import { Q, div, exactQ, fracLatex, mul, neg, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { diff, evalAt, termsL, type Term } from "../../../lib/calculus";
import { lineL, lineSpec, slopeL, withGradient, type Rat } from "../../../lib/lines";

/**
 * easy: the tangent to a polynomial at x = p (any form).
 * medium: the normal to a curve with roots or reciprocals at a square x, as ax + by + c = 0.
 * hard: the normal to a parabola at P meets it again at Q.
 */
type Params = { terms: Term[]; p: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    if (difficulty === "easy") return { terms: [[Q(nz(3)), Q(rng.pick([2, 3]))], [Q(rng.int(-6, 6)), Q(1)], [Q(rng.int(-8, 8)), Q(0)]], p: rng.int(-3, 3) };
    if (difficulty === "medium") return { terms: [[Q(nz(6)), Q(1, 2)], [Q(nz(16)), Q(-1)], [Q(rng.int(-5, 5)), Q(1)]], p: rng.pick([1, 4, 9]) };
    return { terms: [[Q(nz(3)), Q(2)], [Q(rng.int(-6, 6)), Q(1)], [Q(rng.int(-8, 8)), Q(0)]], p: rng.int(-3, 3) };
  },
  accept(v, difficulty) {
    const m = evalAt(diff(v.terms), Q(v.p));
    const y = evalAt(v.terms, Q(v.p));
    if (!m || !y) return false;
    if (difficulty === "easy") return m[0] !== 0 && y[1] === 1;
    if (m[0] === 0 || Math.abs(m[0]) === m[1]) return false;
    if (difficulty === "medium") return y[1] <= 4 && Math.abs(m[0]) <= 12 * m[1] && m[1] <= 8;
    return true;
  },
  build(v, difficulty) {
    const P: [Rat, Rat] = [Q(v.p), evalAt(v.terms, Q(v.p))!];
    const m = evalAt(diff(v.terms), Q(v.p))!;
    const dL = termsL(diff(v.terms));
    const yL = termsL(v.terms);
    const ptL = `\\left(${v.p}, ${fracLatex(P[1][0], P[1][1])}\\right)`;
    if (difficulty === "easy") {
      const tan = withGradient(m, P);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${yL}\\). The point \\(P\\) on \\(C\\) has \\(x\\)-coordinate \\(${v.p}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find an equation of the tangent to \\(C\\) at \\(P\\).",
            boxes: [
              { id: "m", label: "Gradient at \\(P\\):", answer: exactQ(m) },
              { id: "eq", label: "Tangent:", answer: lineSpec(tan) }
            ],
            rule: { kind: "final", final: "eq", marks: 4, method: [{ box: "m", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{dy}{dx} = ${dL}\\), gradient \\(${fracLatex(m[0], m[1])}\\) at \\(x = ${v.p}\\)`, `M1 A1 (4 in all) for \\(${slopeL(tan)}\\) (any form)`],
            explanation: `At \\(x = ${v.p}\\), \\(y = ${fracLatex(P[1][0], P[1][1])}\\). \\(\\frac{dy}{dx} = ${dL}\\), which is \\(${fracLatex(m[0], m[1])}\\) at \\(x = ${v.p}\\). Tangent: \\(y - ${P[1][0] < 0 ? `(${P[1][0]})` : P[1][0]} = ${fracLatex(m[0], m[1])}(x - ${v.p < 0 ? `(${v.p})` : v.p})\\), so \\(${slopeL(tan)}\\).`
          }
        ]
      };
    }
    const mn = neg(div(Q(1), m));
    const nor = withGradient(mn, P);
    const wrong = withGradient(m, P);
    if (difficulty === "medium") {
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${yL}\\), \\(x > 0\\). \\(P\\) is the point on \\(C\\) with \\(x = ${v.p}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Give the normal to \\(C\\) at \\(P\\) as \\(ax + by + c = 0\\), with whole numbers \\(a\\), \\(b\\) and \\(c\\).",
            boxes: [
              { id: "m", label: "Gradient of the tangent at \\(P\\):", answer: exactQ(m) },
              { id: "eq", label: "Normal:", answer: lineSpec(nor, true), commonErrors: [{ match: lineSpec(wrong), feedback: "That is the tangent. The normal is at right angles to it: gradient \\(-\\frac{1}{m}\\)." }] }
            ],
            rule: { kind: "final", final: "eq", marks: 5, method: [{ box: "m", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{dy}{dx} = ${dL}\\), \\(${fracLatex(m[0], m[1])}\\) at \\(x = ${v.p}\\)`, `M1 (on the paper) for the normal gradient \\(${fracLatex(mn[0], mn[1])}\\)`, `M1 A1 (5 in all) for \\(${lineL(nor)}\\) (or any integer multiple)`],
            explanation: `At \\(x = ${v.p}\\), \\(y = ${fracLatex(P[1][0], P[1][1])}\\). \\(\\frac{dy}{dx} = ${dL}\\), which is \\(${fracLatex(m[0], m[1])}\\) at \\(x = ${v.p}\\). The normal has gradient \\(${fracLatex(mn[0], mn[1])}\\): \\(${slopeL(nor)}\\), which is \\(${lineL(nor)}\\).`
          }
        ]
      };
    }
    // normal meets the parabola again: a x² + b x + c = mn x + k; the sum of roots is (mn − b)/a
    const [a, b] = [v.terms[0][0], v.terms[1][0]];
    const x2 = div(mul(Q(1), [mn[0] * b[1] - b[0] * mn[1], mn[1] * b[1]]), a);
    const xq: Rat = [x2[0] - v.p * x2[1], x2[1]];
    const Qy = evalAt(v.terms, xq)!;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${yL}\\). \\(P${ptL}\\) is on \\(C\\), and the normal at \\(P\\) crosses \\(C\\) a second time at \\(Q\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Give an equation of this normal.",
          boxes: [
            { id: "m", label: "Gradient of the tangent at \\(P\\):", answer: exactQ(m) },
            { id: "eq", label: "Normal:", answer: lineSpec(nor), commonErrors: [{ match: lineSpec(wrong), feedback: "That is the tangent. The normal's gradient is \\(-\\frac{1}{m}\\)." }] }
          ],
          rule: { kind: "final", final: "eq", marks: 4, method: [{ box: "m", marks: 1 }] },
          markScheme: [`M1 (1 mark) for the gradient \\(${fracLatex(m[0], m[1])}\\) at \\(P\\)`, `M1 M1 A1 (4 in all) for \\(${slopeL(nor)}\\)`],
          explanation: `\\(\\frac{dy}{dx} = ${dL} = ${fracLatex(m[0], m[1])}\\) at \\(x = ${v.p}\\), so the normal has gradient \\(${fracLatex(mn[0], mn[1])}\\): \\(${slopeL(nor)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact coordinates of \\(Q\\).",
          boxes: [{ id: "q", label: "\\(Q =\\)", answer: { type: "tuple", items: [exactQ(xq), exactQ(Qy)] } }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for setting \\(${yL}\\) equal to the normal and forming a quadratic`, `A1 A1 (3 marks) for \\(Q\\left(${fracLatex(xq[0], xq[1])}, ${fracLatex(Qy[0], Qy[1])}\\right)\\)`],
          explanation: `Set \\(${yL} = ${slopeL(nor).replace("y = ", "")}\\). One root of this quadratic is \\(x = ${v.p}\\) (at \\(P\\)); the roots add up to \\(${fracLatex(x2[0], x2[1])}\\), so the other is \\(x = ${fracLatex(xq[0], xq[1])}\\). Then \\(y = ${fracLatex(Qy[0], Qy[1])}\\): \\(Q\\left(${fracLatex(xq[0], xq[1])}, ${fracLatex(Qy[0], Qy[1])}\\right)\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-differentiation-tangent-normal",
  subject: "ial-maths",
  paper: 1,
  topic: "differentiation",
  specRefs: ["1N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DF3: tangent or normal at a point",
  ...neatly(pattern)
});
