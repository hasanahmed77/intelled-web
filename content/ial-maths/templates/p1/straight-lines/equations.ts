// SL1 + SL2: the line through two points in integer form, then a perpendicular line (pattern catalogue: straight-lines.md).
// Spec: 1I Equation of a straight line, gradients, parallel and perpendicular lines.
import { defineTemplate } from "@/features/content/template";
import { Q, div, exactQ, fracLatex, neg, type Pattern } from "../../../lib/common";
import { gradient, lineL, lineSpec, slopeL, through, withGradient, type Rat } from "../../../lib/lines";

type Params = { A: [number, number]; B: [number, number]; C: [number, number]; via: "origin" | "point" | "midpoint" };

const P = (p: [number, number]): [Rat, Rat] => [Q(p[0]), Q(p[1])];
const rl = (r: Rat) => fracLatex(r[0], r[1]);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const pt = (lo: number, hi: number): [number, number] => [rng.int(lo, hi), rng.int(lo, hi)];
    const via = difficulty === "easy" ? "origin" : difficulty === "medium" ? "point" : "midpoint";
    if (difficulty === "easy") {
      const A = pt(-6, 6);
      const dx = rng.pick([-3, -2, -1, 1, 2, 3]);
      const m = rng.int(2, 5);
      return { A, B: [A[0] + dx, A[1] + m * dx], C: [0, 0], via };
    }
    return difficulty === "hard" ? { A: [rng.int(-9, -1), rng.int(1, 9)], B: [rng.int(1, 9), rng.int(-9, -1)], C: [0, 0], via } : { A: pt(-6, 8), B: pt(-6, 8), C: pt(-6, 6), via };
  },
  accept(v, difficulty) {
    const [dx, dy] = [v.B[0] - v.A[0], v.B[1] - v.A[1]];
    if (dx === 0 || dy === 0) return false;
    const m: Rat = div(Q(dy), Q(dx));
    if (Math.abs(m[0]) === m[1]) return false; // m = ±1: −m and 1/m coincide with the right answers
    if (difficulty === "easy") return m[1] === 1 && m[0] > 0 && m[0] < 6;
    if (difficulty === "medium") return m[1] !== 1 && (v.C[0] !== v.A[0] || v.C[1] !== v.A[1]) && (v.C[0] !== v.B[0] || v.C[1] !== v.B[1]);
    return m[0] < 0 && m[1] !== 1 && (v.A[0] + v.B[0]) % 2 === 0 && (v.A[1] + v.B[1]) % 2 === 0;
  },
  build(v) {
    const AB = through(P(v.A), P(v.B));
    const m = gradient(AB)!;
    const mp: Rat = neg(div(Q(1), m));
    const C: [Rat, Rat] = v.via === "midpoint" ? [Q((v.A[0] + v.B[0]) / 2), Q((v.A[1] + v.B[1]) / 2)] : v.via === "origin" ? [Q(0), Q(0)] : P(v.C);
    const perp = withGradient(mp, C);
    const cL = `(${rl(C[0])}, ${rl(C[1])})`;
    const where = v.via === "origin" ? "through the origin \\(O\\)" : v.via === "point" ? `through the point \\(C${cL}\\)` : "through the midpoint of \\(AB\\)";
    const wrongPerp = withGradient(neg(m), C);
    return {
      stem: `The points \\(A\\) and \\(B\\) have coordinates \\((${v.A[0]}, ${v.A[1]})\\) and \\((${v.B[0]}, ${v.B[1]})\\). The line \\(l_{1}\\) passes through \\(A\\) and \\(B\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Give an equation of \\(l_{1}\\) as \\(ax + by + c = 0\\) with whole numbers \\(a\\), \\(b\\) and \\(c\\).",
          boxes: [
            { id: "m", label: "Gradient of \\(l_{1}\\):", answer: exactQ(m), commonErrors: [{ match: exactQ(div(Q(1), m)), feedback: "Gradient is the change in \\(y\\) divided by the change in \\(x\\)." }] },
            { id: "any", label: "An equation of \\(l_{1}\\) in any form:", answer: lineSpec(AB) },
            { id: "eq", label: "\\(l_{1}\\) with integer coefficients:", answer: lineSpec(AB, true) }
          ],
          rule: { kind: "final", final: "eq", marks: 3, method: [{ box: "m", marks: 1 }, { box: "any", marks: 1 }] },
          markScheme: [`M1 (1 mark) for the gradient \\(${rl(m)}\\)`, `M1 (1 mark) for a correct equation in any form, e.g. \\(${slopeL(AB)}\\)`, `A1 (3 in all) for \\(${lineL(AB)}\\) or any integer multiple`],
          explanation: `Gradient \\(= \\frac{${v.B[1]} - ${v.A[1] < 0 ? `(${v.A[1]})` : v.A[1]}}{${v.B[0]} - ${v.A[0] < 0 ? `(${v.A[0]})` : v.A[0]}} = ${rl(m)}\\). Through \\(A\\): \\(y - ${v.A[1] < 0 ? `(${v.A[1]})` : v.A[1]} = ${rl(m)}(x - ${v.A[0] < 0 ? `(${v.A[0]})` : v.A[0]})\\). Multiply out and clear fractions: \\(${lineL(AB)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `\\(l_{2}\\) is a line ${where}, at right angles to \\(l_{1}\\).\nGive an equation of \\(l_{2}\\).`,
          boxes: [
            { id: "mp", label: "Gradient of \\(l_{2}\\):", answer: exactQ(mp), ft: { kind: "expression", value: "-1/m", inputs: { m: "a/m" } }, commonErrors: [{ match: exactQ(neg(m)), feedback: "Perpendicular gradients multiply to \\(-1\\): take the negative reciprocal, not just the negative." }] },
            { id: "eq", label: "Equation of \\(l_{2}\\):", answer: lineSpec(perp), commonErrors: [{ match: lineSpec(wrongPerp), feedback: "That line has gradient \\(-m\\); a perpendicular gradient is \\(-\\frac{1}{m}\\)." }] }
          ],
          rule: { kind: "final", final: "eq", marks: 3, method: [{ box: "mp", marks: 1 }] },
          markScheme: [`B1 ft (1 mark) for the gradient \\(${rl(mp)}\\)`, `M1 A1 (3 in all) for \\(${slopeL(perp)}\\) (any equivalent form)`],
          explanation: `${v.via === "midpoint" ? `The midpoint of \\(AB\\) is \\(${cL}\\). ` : ""}\\(l_{2}\\) has the negative reciprocal of \\(${rl(m)}\\) as its gradient: \\(${rl(mp)}\\). Through \\(${cL}\\): \\(${slopeL(perp)}\\), or \\(${lineL(perp)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-straight-lines-equations",
  subject: "ial-maths",
  paper: 1,
  topic: "straight-lines",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SL1 and SL2: the line through two points, then a perpendicular line",
  ...pattern
});
