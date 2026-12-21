// SL3: where two lines meet, then a distance as a simplified surd (pattern catalogue: straight-lines.md).
// Spec: 1I Straight lines; 1B surds.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { exactQ, fracLatex, type Pattern } from "../../../lib/common";
import { lineL, meet, ptL, slopeL, type Line, type Rat } from "../../../lib/lines";

/** l1, l2 meet at P. easy/medium: distance from P to Q; hard: the shortest distance from O to l1 (the foot of the perpendicular is P). */
type Params = { l1: Line; l2: Line; Q: [number, number] };

const rl = (r: Rat) => fracLatex(r[0], r[1]);
function simplifySurd(n: number): [number, number] {
  let out = 1, rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}
/** √(num/den) as an exact spec and LaTeX: k√r / d. */
function root(num: number, den: number): { spec: ExactSpec; L: string } {
  // √(num/den) = √(num·den)/den
  const [k, r] = simplifySurd(num * den);
  const d = gcdN(k, den);
  const [kk, dd] = [k / d, den / d];
  const body = r === 1 ? `${kk}` : `${kk === 1 ? "" : kk}\\sqrt{${r}}`;
  return { spec: { type: "exact", value: r === 1 ? `${kk}/${dd}` : `${kk}*sqrt(${r})/${dd}`, simplestSurd: true, rationalised: true }, L: dd === 1 ? body : `\\frac{${body}}{${dd}}` };
}
function gcdN(a: number, b: number): number { return b === 0 ? Math.abs(a) : gcdN(b, a % b); }

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = () => rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    if (difficulty === "hard") {
      // l1: a x + b y + c = 0 not through O; l2 through O perpendicular to it: b x − a y = 0
      const [a, b] = [nz(), nz()];
      const c = rng.pick([-1, 1]) * rng.int(2, 20);
      return { l1: [a, b, c], l2: [b, -a, 0], Q: [0, 0] };
    }
    const Qp: [number, number] = [rng.int(-6, 6), rng.int(-6, 6)];
    if (difficulty === "easy") {
      // both lines through an integer point P
      const [px, py] = [rng.int(-6, 6), rng.int(-6, 6)];
      const through = (a: number, b: number): Line => [a, b, -(a * px + b * py)];
      return { l1: through(nz(), nz()), l2: through(nz(), nz()), Q: Qp };
    }
    return { l1: [nz(), nz(), rng.int(-15, 15)], l2: [nz(), nz(), rng.int(-15, 15)], Q: Qp };
  },
  accept(v, difficulty) {
    const P = meet(v.l1, v.l2);
    if (!P) return false;
    if (difficulty === "easy" && (P[0][1] !== 1 || P[1][1] !== 1)) return false;
    if (difficulty === "medium" && P[0][1] === 1 && P[1][1] === 1) return false;
    if (P.some((c) => c[1] > 6 || Math.abs(c[0] / c[1]) > 12)) return false;
    if (difficulty !== "hard") {
      const dx = P[0][0] / P[0][1] - v.Q[0];
      const dy = P[1][0] / P[1][1] - v.Q[1];
      if (dx === 0 || dy === 0) return false;
      // the distance squared must have a square factor > 1 (so it simplifies), or be a fraction
      const d2 = dx * dx + dy * dy;
      const [k, r] = simplifySurd(Math.round(d2 * P[0][1] * P[0][1] * P[1][1] * P[1][1]));
      return r > 1 && r <= 60 && k * k * r <= 2000 && (difficulty === "medium" || k > 1);
    }
    const [k, r] = simplifySurd(v.l1[0] ** 2 + v.l1[1] ** 2);
    return r > 1 && Math.abs(v.l1[0]) !== Math.abs(v.l1[1]) && k >= 1 && gcdN(gcdN(v.l1[0], v.l1[1]), v.l1[2]) === 1;
  },
  build(v, difficulty) {
    const P = meet(v.l1, v.l2)!;
    const hard = difficulty === "hard";
    const dx: Rat = [P[0][0] - v.Q[0] * P[0][1], P[0][1]];
    const dy: Rat = [P[1][0] - v.Q[1] * P[1][1], P[1][1]];
    // d² = dx² + dy² as a fraction
    const num = dx[0] ** 2 * dy[1] ** 2 + dy[0] ** 2 * dx[1] ** 2;
    const den = dx[1] ** 2 * dy[1] ** 2;
    const g = gcdN(num, den);
    const d = root(num / g, den / g);
    const norm = (l: Line): Line => {
      const g = gcdN(gcdN(l[0], l[1]), l[2]) || 1;
      const sg = l[0] < 0 || (l[0] === 0 && l[1] < 0) ? -1 : 1;
      return l.map((c) => (sg * c) / g + 0) as Line;
    };
    const show = (l0: Line) => ((l: Line) => (hard ? lineL(l) : Math.abs(l[1]) === 1 ? slopeL(l) : lineL(l)))(norm(l0));
    return {
      stem: hard
        ? `The line \\(l\\) has equation \\(${lineL(norm(v.l1))}\\). The point \\(P\\) on \\(l\\) is the point closest to the origin \\(O\\).`
        : `The lines \\(l_{1}\\) and \\(l_{2}\\) have equations \\(${show(v.l1)}\\) and \\(${show(v.l2)}\\). They meet at the point \\(P\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: hard ? "\\(OP\\) is perpendicular to \\(l\\). Find the coordinates of \\(P\\)." : "Find the coordinates of \\(P\\).",
          boxes: [
            ...(hard ? [{ id: "op", label: "Equation of the line \\(OP\\):", answer: { type: "equation" as const, value: `${v.l2[0]}*x + ${v.l2[1]}*y = 0`, variables: ["x", "y"] } }] : []),
            { id: "p", label: "\\(P =\\)", answer: { type: "tuple" as const, items: [exactQ(P[0]), exactQ(P[1])] } }
          ],
          rule: hard ? { kind: "final", final: "p", marks: 4, method: [{ box: "op", marks: 2 }] } : { kind: "all", marks: 2 },
          markScheme: hard
            ? [`M1 A1 (2 marks) for the line through \\(O\\) perpendicular to \\(l\\): \\(${lineL(norm(v.l2))}\\)`, `M1 A1 (4 in all) for solving with \\(l\\): \\(P${ptL(P)}\\)`]
            : [`2 marks for \\(P${ptL(P)}\\) (M1 solving simultaneously, A1 on the paper)`],
          explanation: hard
            ? `\\(l\\) has gradient \\(${rl([-v.l1[0], v.l1[1]])}\\), so \\(OP\\) has gradient \\(${rl([v.l1[1], v.l1[0]])}\\) and equation \\(${lineL(norm(v.l2))}\\). Solving with \\(${lineL(norm(v.l1))}\\) gives \\(P${ptL(P)}\\).`
            : `Solve the two equations together (eliminate one variable): \\(x = ${rl(P[0])}\\), \\(y = ${rl(P[1])}\\), so \\(P${ptL(P)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: hard
            ? "Find the shortest distance from \\(O\\) to \\(l\\), giving your answer as a simplified surd."
            : `The point \\(Q\\) has coordinates \\((${v.Q[0]}, ${v.Q[1]})\\). Find the exact length of \\(PQ\\), as a simplified surd.`,
          boxes: [{ id: "d", label: hard ? "Distance \\(=\\)" : "\\(PQ =\\)", answer: d.spec }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`2 marks for \\(${d.L}\\) (M1 Pythagoras, A1 simplified on the paper)`],
          explanation: `${hard ? "The shortest distance is \\(OP\\)" : "Use Pythagoras"}: \\(\\sqrt{\\left(${rl(dx)}\\right)^{2} + \\left(${rl(dy)}\\right)^{2}} = \\sqrt{${rl([num / g, den / g])}} = ${d.L}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-straight-lines-intersection-distance",
  subject: "ial-maths",
  paper: 1,
  topic: "straight-lines",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SL3: where two lines meet, then a distance",
  ...pattern
});
