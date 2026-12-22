// TE2 + TE3: equations using tan θ = sin θ / cos θ and sin² θ + cos² θ = 1 (pattern catalogue: trigonometric-equations.md).
// Spec: 2I Trigonometric identities and equations.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, polyLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { listL, safe1dp, setDp, solveDeg } from "../../../lib/trig";

/**
 * easy: a sin θ = b cos θ → tan θ = b/a.
 * medium: a tan θ + b sin θ = 0 → sin θ (a + b cos θ) = 0: don't divide by sin θ.
 * hard: a cos² x + b sin x + c = 0 → a quadratic in sin x with one root out of range.
 */
type Params = { a: number; b: number; p: number; q: number; r: number };

/** hard: sin x = p/q (valid) and sin x = r (|r| > 1). Quadratic q s² − (p + q r)s + p r = 0 … scaled to integers. */
function hardQuad(v: Params): [number, number, number] {
  // (q s − p)(s − r) = q s² − (q r + p) s + p r
  return [v.q, -(v.q * v.r + v.p), v.p * v.r];
}

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(7), b: nz(9), p: nz(4), q: rng.int(2, 5), r: rng.pick([-1, 1]) * rng.int(2, 4) };
  },
  accept(v, difficulty) {
    const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
    if (difficulty === "easy") return Math.abs(v.a) !== Math.abs(v.b) && safe1dp(solveDeg("tan", v.b / v.a));
    if (difficulty === "medium") return Math.abs(v.a) < Math.abs(v.b) && safe1dp(solveDeg("cos", -v.a / v.b));
    return Math.abs(v.p) < v.q && g(v.p, v.q) === 1 && safe1dp(solveDeg("sin", v.p / v.q));
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    const range = "0 \\le \\theta < 360^{\\circ}";
    const co = (k: number, f: string) => `${k === 1 ? "" : k === -1 ? "-" : k}${f}`;
    if (difficulty === "easy") {
      const t = Q(v.b, v.a);
      const xs = solveDeg("tan", v.b / v.a);
      return {
        stem: `Solve \\(${co(v.a, "\\sin\\theta")} = ${co(v.b, "\\cos\\theta")}\\) for \\(${range}\\), giving your answers to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "t", label: "\\(\\tan\\theta =\\)", answer: exactQ(t) },
            { id: "x", label: "\\(\\theta =\\)", answer: setDp(xs) }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "t", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(\\tan\\theta = ${fracLatex(t[0], t[1])}\\)`, `M1 A1 A1 (4 in all) for \\(\\theta = ${listL(xs)}\\)`],
          explanation: `Divide both sides by \\(${v.a}\\cos\\theta\\): \\(\\tan\\theta = ${fracLatex(t[0], t[1])}\\). \\(\\tan\\) repeats every \\(180${deg}\\): \\(\\theta = ${listL(xs)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const c = Q(-v.a, v.b);
      const xs = [...new Set([0, 180, ...solveDeg("cos", -v.a / v.b)])].sort((x, y) => x - y);
      return {
        stem: `Solve \\(${co(v.a, "\\tan\\theta")} ${v.b < 0 ? "-" : "+"} ${co(Math.abs(v.b), "\\sin\\theta")} = 0\\) for \\(${range}\\), giving your answers to 1 decimal place where needed.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "c", label: "The non-zero factor gives \\(\\cos\\theta =\\)", answer: exactQ(c) },
            { id: "x", label: "\\(\\theta =\\)", answer: setDp(xs), commonErrors: [{ match: setDp(solveDeg("cos", -v.a / v.b)), feedback: "Dividing by \\(\\sin\\theta\\) loses the solutions with \\(\\sin\\theta = 0\\)." }] }
          ],
          rule: { kind: "final", final: "x", marks: 5, method: [{ box: "c", marks: 2 }] },
          markScheme: [`M1 (on the paper) for \\(\\frac{${v.a}\\sin\\theta}{\\cos\\theta} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}\\sin\\theta = 0\\) and factorising out \\(\\sin\\theta\\)`, `A1 (2 marks) for \\(\\cos\\theta = ${fracLatex(c[0], c[1])}\\)`, `B1 (on the paper) for \\(\\theta = 0${deg}, 180${deg}\\) from \\(\\sin\\theta = 0\\)`, `A1 A1 (5 in all) for \\(\\theta = ${listL(xs)}\\)`],
          explanation: `Write \\(\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\) and multiply by \\(\\cos\\theta\\): \\(\\sin\\theta(${v.a} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}\\cos\\theta) = 0\\). So \\(\\sin\\theta = 0\\) (\\(\\theta = 0${deg}, 180${deg}\\)) or \\(\\cos\\theta = ${fracLatex(c[0], c[1])}\\). All together: \\(\\theta = ${listL(xs)}\\).`
        }]
      };
    }
    const [A, B, C] = hardQuad(v);
    // A s² + B s + C = 0 with s = sin x, written using cos² x = 1 − sin² x: −A cos² x + B sin x + (A + C) = 0
    const sg = -A < 0 ? -1 : 1;
    const [c2, c1, c0] = [-A * sg, B * sg, (A + C) * sg];
    const lhs = `${co(c2, "\\cos^{2} x")} ${c1 < 0 ? "-" : "+"} ${co(Math.abs(c1), "\\sin x")} ${c0 < 0 ? "-" : "+"} ${Math.abs(c0)}`.replace(/ [+-] 0$/, "");
    const xs = solveDeg("sin", v.p / v.q);
    return {
      stem: `Solve \\(${lhs} = 0\\) for \\(0 \\le x < 360^{\\circ}\\), giving your answers to 1 decimal place.`.replace("+ 0 = 0", "= 0"),
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "q", label: "A quadratic in \\(s = \\sin x\\) (\\(= 0\\)):", answer: { type: "equation", value: `${A}*s^2 + ${B}*s + ${C} = 0`, variables: ["s"] } },
          { id: "s", label: "The value of \\(\\sin x\\) that gives solutions:", answer: exactQ(Q(v.p, v.q)) },
          { id: "x", label: "\\(x =\\)", answer: setDp(xs) }
        ],
        rule: { kind: "final", final: "x", marks: 6, method: [{ box: "q", marks: 2 }, { box: "s", marks: 1 }] },
        markScheme: [`M1 A1 (2 marks) for using \\(\\cos^{2} x = 1 - \\sin^{2} x\\): \\(${polyLatex([A, B, C], "s")} = 0\\) (or a multiple)`, `M1 (1 mark) for solving: \\(\\sin x = ${fracLatex(v.p, v.q)}\\), rejecting \\(\\sin x = ${v.r}\\)`, `M1 A1 A1 (6 in all) for \\(x = ${listL(xs)}\\)`],
        explanation: `Replace \\(\\cos^{2} x\\) by \\(1 - \\sin^{2} x\\) and tidy: \\(${polyLatex([A, B, C], "s")} = 0\\) with \\(s = \\sin x\\), which factorises as \\((${polyLatex([v.q, -v.p], "s")})(${polyLatex([1, -v.r], "s")}) = 0\\). \\(\\sin x = ${v.r}\\) is impossible, so \\(\\sin x = ${fracLatex(v.p, v.q)}\\): \\(x = ${listL(xs)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-trig-equations-identities",
  subject: "ial-maths",
  paper: 2,
  topic: "trigonometric-equations",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE2 + TE3: identities and quadratics in sin or cos",
  ...neatly(pattern)
});
