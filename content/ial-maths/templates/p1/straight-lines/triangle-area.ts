// SL4: the area of a triangle made by lines and the axes (pattern catalogue: straight-lines.md).
// Spec: 1I Straight lines.
import { defineTemplate } from "@/features/content/template";
import { Q, div, exactQ, fracLatex, mul, sub, type Pattern } from "../../../lib/common";
import { lineL, meet, norm, ptL, slopeL, type Line, type Rat } from "../../../lib/lines";

/**
 * easy: l meets the axes at A and B; triangle OAB (right angle at O).
 * medium: l1 and l2 meet the y-axis at A and B and each other at P; triangle ABP (base on the y-axis).
 * hard: l1 ⟂ l2 meet at P and the x-axis at A and B; triangle APB (right angle at P).
 */
type Params = { kind: "axes" | "yaxis" | "perp"; l1: Line; l2: Line };

const rl = (r: Rat) => fracLatex(r[0], r[1]);
const abs = (r: Rat): Rat => [Math.abs(r[0]), Math.abs(r[1])];
const xAxis = (l: Line): Rat | null => (l[0] === 0 ? null : div(Q(-l[2]), Q(l[0])));
const yAxis = (l: Line): Rat | null => (l[1] === 0 ? null : div(Q(-l[2]), Q(l[1])));

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    if (difficulty === "easy") return { kind: "axes", l1: [rng.int(1, 6), rng.int(1, 6), -rng.int(2, 30)], l2: [0, 1, 0] };
    if (difficulty === "medium") return { kind: "yaxis", l1: [nz(5), nz(4), rng.int(-20, 20)], l2: [nz(5), nz(4), rng.int(-20, 20)] };
    // l1: y = m x + c through P; l2 perpendicular through P
    const [p, q] = [nz(4), rng.int(1, 4)];
    const P: [number, number] = [rng.int(-5, 5), rng.int(1, 8)];
    // l1: gradient p/q:  p x − q y + (q y0 − p x0) = 0;  l2: gradient −q/p:  q x + p y − (q x0 + p y0) = 0
    return { kind: "perp", l1: [p, -q, q * P[1] - p * P[0]], l2: [q, p, -(q * P[0] + p * P[1])] };
  },
  accept(v) {
    if (v.kind === "axes") {
      const [a, b] = [xAxis(v.l1)!, yAxis(v.l1)!];
      return a[0] !== 0 && (a[1] === 1 || b[1] === 1);
    }
    const P = meet(v.l1, v.l2);
    if (!P) return false;
    if (v.kind === "yaxis") {
      const A = yAxis(v.l1), B = yAxis(v.l2);
      if (!A || !B || A[0] * B[1] === B[0] * A[1] || P[0][0] === 0) return false;
      return P[0][1] <= 6 && P[1][1] <= 6;
    }
    const A = xAxis(v.l1), B = xAxis(v.l2);
    return !!A && !!B && A[1] <= 4 && B[1] <= 4;
  },
  build(v) {
    const show = (l0: Line) => ((l: Line) => (Math.abs(l[1]) === 1 ? slopeL(l) : lineL(l)))(norm(l0));
    if (v.kind === "axes") {
      const a = xAxis(v.l1)!, b = yAxis(v.l1)!;
      const area = mul(Q(1, 2), mul(a, b));
      return {
        stem: `The line \\(l\\) has equation \\(${lineL(v.l1)}\\). It meets the \\(x\\)-axis at \\(A\\) and the \\(y\\)-axis at \\(B\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the area of triangle \\(OAB\\), where \\(O\\) is the origin.",
            boxes: [
              { id: "a", label: "\\(x\\)-coordinate of \\(A\\):", answer: exactQ(a) },
              { id: "b", label: "\\(y\\)-coordinate of \\(B\\):", answer: exactQ(b) },
              { id: "area", label: "Area \\(=\\)", answer: exactQ(area), ft: { kind: "expression", value: "abs(p*q)/2", inputs: { p: "a/a", q: "a/b" } } }
            ],
            rule: { kind: "final", final: "area", marks: 3, method: [{ box: "a", marks: 1 }, { box: "b", marks: 1 }] },
            markScheme: [`M1 (2 marks) for \\(A(${rl(a)}, 0)\\) and \\(B(0, ${rl(b)})\\), 1 each`, `A1 ft (3 in all) for the area \\(${rl(area)}\\)`],
            explanation: `At \\(A\\), \\(y = 0\\): \\(x = ${rl(a)}\\). At \\(B\\), \\(x = 0\\): \\(y = ${rl(b)}\\). The triangle has a right angle at \\(O\\), so its area is \\(\\frac{1}{2} \\times ${rl(abs(a))} \\times ${rl(abs(b))} = ${rl(area)}\\).`
          }
        ]
      };
    }
    const P = meet(v.l1, v.l2)!;
    const yaxis = v.kind === "yaxis";
    const A = yaxis ? yAxis(v.l1)! : xAxis(v.l1)!;
    const B = yaxis ? yAxis(v.l2)! : xAxis(v.l2)!;
    const base = abs(sub(A, B));
    const height = abs(yaxis ? P[0] : P[1]);
    const area = mul(Q(1, 2), mul(base, height));
    const axisName = yaxis ? "\\(y\\)-axis" : "\\(x\\)-axis";
    const AL = yaxis ? `(0, ${rl(A)})` : `(${rl(A)}, 0)`;
    const BL = yaxis ? `(0, ${rl(B)})` : `(${rl(B)}, 0)`;
    return {
      stem: `The line \\(l_{1}\\) has equation \\(${show(v.l1)}\\) and the line \\(l_{2}\\) has equation \\(${show(v.l2)}\\).${yaxis ? "" : " \\(l_{1}\\) and \\(l_{2}\\) are perpendicular."}\n\\(l_{1}\\) and \\(l_{2}\\) meet at \\(P\\), and they meet the ${axisName} at \\(A\\) and \\(B\\) respectively.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the area of triangle \\(ABP\\).",
          boxes: [
            { id: "p", label: "\\(P =\\)", answer: { type: "tuple", items: [exactQ(P[0]), exactQ(P[1])] } },
            { id: "ab", label: `\\(${yaxis ? "y" : "x"}\\)-coordinates of \\(A\\) and \\(B\\):`, answer: { type: "tuple", items: [exactQ(A), exactQ(B)] } },
            { id: "area", label: "Area \\(=\\)", answer: exactQ(area) }
          ],
          rule: { kind: "final", final: "area", marks: 5, method: [{ box: "p", marks: 2 }, { box: "ab", marks: 1 }] },
          markScheme: [`M1 A1 (2 marks) for \\(P${ptL(P)}\\)`, `B1 (1 mark) for \\(A${AL}\\) and \\(B${BL}\\)`, `M1 A1 (5 in all) for the area \\(${rl(area)}\\)`],
          explanation: `Solve the equations together: \\(P${ptL(P)}\\). On the ${axisName}: \\(A${AL}\\), \\(B${BL}\\), so \\(AB = ${rl(base)}\\). The height of the triangle is the distance of \\(P\\) from the ${axisName}, \\(${rl(height)}\\). Area \\(= \\frac{1}{2} \\times ${rl(base)} \\times ${rl(height)} = ${rl(area)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-straight-lines-triangle-area",
  subject: "ial-maths",
  paper: 1,
  topic: "straight-lines",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SL4: the area of a triangle made by lines and the axes",
  ...pattern
});
