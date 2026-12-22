// CI4: nearest points, tangents, and where a line meets a circle (pattern catalogue: circles.md).
// Spec: 2C Circles; tangent perpendicular to the radius.
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec, ExactSpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: the points of the circle nearest to and farthest from the x-axis.
 * medium: the tangent at a point P on the circle.
 * hard: where the line y = x + c meets the circle (surd coordinates).
 */
type Params = { a: number; b: number; dx: number; dy: number; r: number; c: number };

const sqL = (c: number, x: string) => (c === 0 ? `${x}^{2}` : `(${x} ${c > 0 ? "-" : "+"} ${Math.abs(c)})^{2}`);
function surd(n: number): [number, number] { let k = 1, r = n; for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { k *= f; r /= f * f; } return [k, r]; }

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.int(-6, 6), b: rng.int(-8, 8), dx: rng.int(-5, 5), dy: rng.int(-5, 5), r: rng.int(2, 9), c: rng.int(-6, 6) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return Math.abs(v.b) > v.r && v.a !== 0;
    if (difficulty === "medium") return v.dx !== 0 && v.dy !== 0 && Math.abs(v.dx) !== Math.abs(v.dy);
    // (x − a)² + (x + c − b)² = r² → 2x² + … : discriminant  2r² − (a + c − b)² > 0, not a square
    const D = 2 * v.r * v.r - (v.a + v.c - v.b) ** 2;
    return D > 0 && !Number.isInteger(Math.sqrt(D)) && surd(D)[1] > 1;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const eq = `${sqL(v.a, "x")} + ${sqL(v.b, "y")} = ${v.r * v.r}`;
      const up = v.b > 0;
      const near = [v.a, up ? v.b - v.r : v.b + v.r], far = [v.a, up ? v.b + v.r : v.b - v.r];
      const pt = (p: number[]) => ({ type: "tuple" as const, items: [exactQ(Q(p[0])), exactQ(Q(p[1]))] });
      return {
        stem: `The circle \\(C\\) has equation \\(${eq}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the coordinates of the point on \\(C\\) nearest to the \\(x\\)-axis, and of the point on \\(C\\) farthest from the \\(x\\)-axis.",
            boxes: [
              { id: "near", label: "Nearest:", answer: pt(near), commonErrors: [{ match: pt(far), feedback: "That is the farthest point." }] },
              { id: "far", label: "Farthest:", answer: pt(far) }
            ],
            rule: { kind: "each", marks: { near: 2, far: 1 } },
            markScheme: [`B1 B1 (2 marks) for \\((${near[0]}, ${near[1]})\\)`, `B1 (1 mark) for \\((${far[0]}, ${far[1]})\\)`],
            explanation: `The centre is \\((${v.a}, ${v.b})\\) and the radius is \\(${v.r}\\). The circle lies ${up ? "above" : "below"} the \\(x\\)-axis (\\(|${v.b}| > ${v.r}\\)); its nearest and farthest points to the axis are straight ${up ? "below and above" : "above and below"} the centre: \\((${near[0]}, ${near[1]})\\) and \\((${far[0]}, ${far[1]})\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const r2 = v.dx * v.dx + v.dy * v.dy;
      const P = [v.a + v.dx, v.b + v.dy];
      const eq = `${sqL(v.a, "x")} + ${sqL(v.b, "y")} = ${r2}`;
      const mR = Q(v.dy, v.dx), mT = Q(-v.dx, v.dy);
      // tangent: dx (x − Px) + dy (y − Py) = 0
      const tan: EquationSpec = { type: "equation", value: `${v.dx}*x + ${v.dy}*y = ${v.dx * P[0] + v.dy * P[1]}`, variables: ["x", "y"] };
      const wrong: EquationSpec = { type: "equation", value: `${v.dy}*x - ${v.dx}*y = ${v.dy * P[0] - v.dx * P[1]}`, variables: ["x", "y"] };
      return {
        stem: `The circle \\(C\\) has equation \\(${eq}\\). The point \\(P(${P[0]}, ${P[1]})\\) lies on \\(C\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find an equation of the tangent to \\(C\\) at \\(P\\).",
            boxes: [
              { id: "m", label: "Gradient of the radius to \\(P\\):", answer: exactQ(mR) },
              { id: "eq", label: "Tangent:", answer: tan, commonErrors: [{ match: wrong, feedback: "That line has the radius's gradient: the tangent is at right angles to the radius." }] }
            ],
            rule: { kind: "final", final: "eq", marks: 4, method: [{ box: "m", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the radius gradient \\(${fracLatex(mR[0], mR[1])}\\)`, `M1 (on the paper) for the tangent gradient \\(${fracLatex(mT[0], mT[1])}\\)`, `M1 A1 (4 in all) for \\(${v.dx}x ${v.dy < 0 ? "-" : "+"} ${Math.abs(v.dy)}y = ${v.dx * P[0] + v.dy * P[1]}\\) or equivalent`],
            explanation: `The centre is \\((${v.a}, ${v.b})\\). The radius to \\(P\\) has gradient \\(\\frac{${P[1]} - ${v.b < 0 ? `(${v.b})` : v.b}}{${P[0]} - ${v.a < 0 ? `(${v.a})` : v.a}} = ${fracLatex(mR[0], mR[1])}\\), so the tangent has gradient \\(${fracLatex(mT[0], mT[1])}\\). Through \\(P\\): \\(y - ${P[1] < 0 ? `(${P[1]})` : P[1]} = ${fracLatex(mT[0], mT[1])}(x - ${P[0] < 0 ? `(${P[0]})` : P[0]})\\).`
          }
        ]
      };
    }
    // y = x + c into (x − a)² + (y − b)² = r²: 2x² + 2(e − a)x + a² + e² − r² = 0, e = c − b
    const e = v.c - v.b;
    const D = 2 * v.r * v.r - (v.a + e) ** 2; // x = ((a − e) ± √D)/2
    const [k, rr] = surd(D);
    const xs = (s: 1 | -1): ExactSpec => ({ type: "exact", value: `(${v.a - e} + (${s * k})*sqrt(${rr}))/2`, simplestSurd: true });
    const ys = (s: 1 | -1): ExactSpec => ({ type: "exact", value: `(${v.a - e} + (${s * k})*sqrt(${rr}))/2 + ${v.c}`, simplestSurd: true });
    const eq = `${sqL(v.a, "x")} + ${sqL(v.b, "y")} = ${v.r * v.r}`;
    const rootL = `${k === 1 ? "" : k}\\sqrt{${rr}}`;
    const xL = `\\frac{${v.a - e} \\pm ${rootL}}{2}`;
    return {
      stem: `The circle \\(C\\) has equation \\(${eq}\\). The line \\(l\\) has equation \\(y = x ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\).`.replace("x + 0", "x").replace("x - 0", "x"),
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the exact coordinates of the points where \\(l\\) meets \\(C\\).",
          boxes: [
            { id: "p1", label: "Point with the smaller \\(x\\):", answer: { type: "tuple", items: [xs(-1), ys(-1)] } },
            { id: "p2", label: "Point with the larger \\(x\\):", answer: { type: "tuple", items: [xs(1), ys(1)] } }
          ],
          rule: { kind: "each", marks: { p1: 3, p2: 3 } },
          markScheme: [`M1 (on the paper) for substituting to get \\(2x^{2} ${2 * (e - v.a) < 0 ? "-" : "+"} ${Math.abs(2 * (e - v.a))}x ${v.a * v.a + e * e - v.r * v.r < 0 ? "-" : "+"} ${Math.abs(v.a * v.a + e * e - v.r * v.r)} = 0\\)`, `M1 A1 (on the paper) for \\(x = ${xL}\\)`, "A1 A1 (3 marks per point) for the two points"],
          explanation: `Substitute \\(y = x ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\): \\(${sqL(v.a, "x")} + (x ${e < 0 ? "-" : "+"} ${Math.abs(e)})^{2} = ${v.r * v.r}\\), which simplifies to \\(2x^{2} ${2 * (e - v.a) < 0 ? "-" : "+"} ${Math.abs(2 * (e - v.a))}x ${v.a * v.a + e * e - v.r * v.r < 0 ? "-" : "+"} ${Math.abs(v.a * v.a + e * e - v.r * v.r)} = 0\\). The quadratic formula gives \\(x = ${xL}\\); add \\(${v.c}\\) to each for \\(y\\).`.replace(/\+ 0x|- 0x/g, "").replace(/(x [+-] 0)\)\^/g, "x)^")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-circles-tangent",
  subject: "ial-maths",
  paper: 2,
  topic: "circles",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI4: nearest points, tangents, line–circle intersection",
  ...neatly(pattern)
});
