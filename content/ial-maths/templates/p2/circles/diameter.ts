// CI2: the equation of a circle from a diameter, or from two points and a line through the centre (pattern catalogue: circles.md).
// Spec: 2C Equation of a circle; perpendicular bisector of a chord.
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec } from "@/features/marking/types";
import { Q, exactQ, type Pattern } from "../../../lib/common";

/**
 * easy: ends of a diameter, integer centre and radius. medium: r² not a square.
 * hard: the circle through P and Q whose centre lies on a given line (perpendicular bisector of PQ).
 */
type Params = { a: number; b: number; dx: number; dy: number; m: number };

const circle = (a: number, b: number, r2: number): EquationSpec => ({ type: "equation", value: `(x - (${a}))^2 + (y - (${b}))^2 = ${r2}`, variables: ["x", "y"] });
const sqL = (c: number, x: string) => (c === 0 ? `${x}^{2}` : `(${x} ${c > 0 ? "-" : "+"} ${Math.abs(c)})^{2}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.int(-6, 6), b: rng.int(-6, 6), dx: rng.int(-6, 6), dy: rng.int(-6, 6), m: rng.pick([-3, -2, -1, 1, 2, 3]) };
  },
  accept(v, difficulty) {
    if (v.dx === 0 || v.dy === 0 || Math.abs(v.dx) === Math.abs(v.dy)) return false;
    const r2 = v.dx * v.dx + v.dy * v.dy;
    if (difficulty === "easy") return Number.isInteger(Math.sqrt(r2));
    if (difficulty === "medium") return !Number.isInteger(Math.sqrt(r2));
    // P = C + (dx, dy), Q = C + (dy, −dx)... chord PQ's bisector passes through C with direction ⟂ PQ; line through C with gradient m must differ from it
    const [ux, uy] = [v.dy - v.dx, -v.dx - v.dy]; // Q − P
    return m_ok(v.m, ux, uy);
  },
  build(v, difficulty) {
    const r2 = v.dx * v.dx + v.dy * v.dy;
    const eqL = `${sqL(v.a, "x")} + ${sqL(v.b, "y")} = ${r2}`;
    if (difficulty !== "hard") {
      const A = [v.a - v.dx, v.b - v.dy], B = [v.a + v.dx, v.b + v.dy];
      return {
        stem: `The points \\(A(${A[0]}, ${A[1]})\\) and \\(B(${B[0]}, ${B[1]})\\) are the ends of a diameter of the circle \\(C\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find an equation of \\(C\\).",
            boxes: [
              { id: "c", label: "Centre:", answer: { type: "tuple", items: [exactQ(Q(v.a)), exactQ(Q(v.b))] } },
              { id: "eq", label: "Equation of \\(C\\):", answer: circle(v.a, v.b, r2), commonErrors: [{ match: circle(v.a, v.b, 4 * r2), feedback: "The radius is half of \\(AB\\): use \\(\\left(\\frac{AB}{2}\\right)^{2}\\)." }] }
            ],
            rule: { kind: "final", final: "eq", marks: 4, method: [{ box: "c", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the centre, the midpoint \\((${v.a}, ${v.b})\\)`, `M1 (on the paper) for \\(r^{2} = \\left(\\frac{AB}{2}\\right)^{2} = ${r2}\\)`, `A1 (4 in all) for \\(${eqL}\\)`],
            explanation: `The centre is the midpoint of \\(AB\\): \\((${v.a}, ${v.b})\\). The radius is the distance from the centre to \\(B\\): \\(r^{2} = ${v.dx}^{2} + ${v.dy}^{2} = ${r2}\\). So \\(${eqL}\\).`.replace(/(-\d+)\^\{2\}/g, "($1)^{2}")
          }
        ]
      };
    }
    const P = [v.a + v.dx, v.b + v.dy], Qp = [v.a + v.dy, v.b - v.dx];
    const k = v.b - v.m * v.a;
    const lineL = `y = ${v.m === 1 ? "" : v.m === -1 ? "-" : v.m}x${k === 0 ? "" : ` ${k < 0 ? "-" : "+"} ${Math.abs(k)}`}`;
    const mid = [(P[0] + Qp[0]) / 2, (P[1] + Qp[1]) / 2];
    return {
      stem: `The circle \\(C\\) passes through \\(P(${P[0]}, ${P[1]})\\) and \\(Q(${Qp[0]}, ${Qp[1]})\\). The centre of \\(C\\) lies on the line \\(${lineL}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find an equation of \\(C\\).",
          boxes: [
            { id: "c", label: "Centre:", answer: { type: "tuple", items: [exactQ(Q(v.a)), exactQ(Q(v.b))] } },
            { id: "eq", label: "Equation of \\(C\\):", answer: circle(v.a, v.b, r2) }
          ],
          rule: { kind: "final", final: "eq", marks: 6, method: [{ box: "c", marks: 4 }] },
          markScheme: [`M1 A1 (on the paper) for the perpendicular bisector of \\(PQ\\) (through \\((${mid[0]}, ${mid[1]})\\))`, `M1 A1 (4 marks) for solving with \\(${lineL}\\): centre \\((${v.a}, ${v.b})\\)`, `M1 A1 (6 in all) for \\(${eqL}\\)`],
          explanation: `The centre is the same distance from \\(P\\) and \\(Q\\), so it lies on the perpendicular bisector of \\(PQ\\), which passes through the midpoint \\((${mid[0]}, ${mid[1]})\\) at right angles to \\(PQ\\). Where it meets \\(${lineL}\\) is the centre \\((${v.a}, ${v.b})\\). Then \\(r^{2} = ${v.dx}^{2} + ${v.dy}^{2} = ${r2}\\) (from the centre to \\(P\\)): \\(${eqL}\\).`.replace(/(-\d+)\^\{2\}/g, "($1)^{2}")
        }
      ]
    };
  }
};

/** The line through C with gradient m is not the perpendicular bisector itself (direction ⟂ (ux, uy)). */
function m_ok(m: number, ux: number, uy: number): boolean {
  // bisector direction (−uy, ux): gradient ux / (−uy) when uy ≠ 0
  if (uy === 0) return true;
  return m * -uy !== ux;
}

export default defineTemplate<Params>({
  id: "im2-circles-diameter",
  subject: "ial-maths",
  paper: 2,
  topic: "circles",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI2: equation from a diameter or a chord's bisector",
  ...pattern
});
