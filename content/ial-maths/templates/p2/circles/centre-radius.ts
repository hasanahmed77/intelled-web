// CI1: centre and radius from x² + y² + Dx + Ey + F = 0 (pattern catalogue: circles.md).
// Spec: 2C Equation of a circle.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, type Pattern } from "../../../lib/common";

/** easy: even D, E and a whole-number radius. medium: an odd coefficient (half values), rational radius. hard: surd radius. Centre (a, b) = (−D/2, −E/2). */
type Params = { D: number; E: number; F: number };

const sq = (n: number) => Number.isInteger(Math.sqrt(n));
function surd(n: number): [number, number] { let k = 1, r = n; for (let f = 2; f * f <= r; f++) while (r % (f * f) === 0) { k *= f; r /= f * f; } return [k, r]; }

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const even = () => 2 * rng.int(-6, 6);
    if (difficulty === "medium") return { D: rng.pick([-1, 1]) * (2 * rng.int(0, 5) + 1), E: rng.pick([even(), rng.pick([-1, 1]) * (2 * rng.int(0, 5) + 1)]), F: rng.int(-30, 20) };
    return { D: even(), E: even(), F: rng.int(-40, 30) };
  },
  accept(v, difficulty) {
    if (v.D === 0 || v.E === 0) return false;
    const r2x4 = v.D * v.D + v.E * v.E - 4 * v.F; // 4r²
    if (r2x4 <= 0) return false;
    if (difficulty === "easy") return sq(r2x4) && r2x4 % 4 === 0;
    if (difficulty === "medium") return sq(r2x4) && r2x4 >= 16;
    const [k, r] = surd(r2x4 / 4);
    return r2x4 % 4 === 0 && !sq(r2x4) && r > 1 && k > 1;
  },
  build(v) {
    const a = Q(-v.D, 2), b = Q(-v.E, 2);
    const r2 = Q(v.D * v.D + v.E * v.E - 4 * v.F, 4);
    const rootN = r2[0] * r2[1];
    const [k, rr] = surd(rootN);
    // √(p/q) = √(pq)/q
    const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y));
    const gg = g(k, r2[1]);
    const rL = rr === 1 ? fracLatex(k, r2[1]) : `${k / gg === 1 ? "" : k / gg}\\sqrt{${rr}}${r2[1] / gg === 1 ? "" : ""}`;
    const rFull = rr === 1 ? rL : r2[1] / gg === 1 ? rL : `\\frac{${rL}}{${r2[1] / gg}}`;
    const radius: ExactSpec = { type: "exact", value: rr === 1 ? `${k}/${r2[1]}` : `${k}*sqrt(${rr})/${r2[1]}`, simplestSurd: true };
    const lin = (c: number, x: string) => (c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${x}`);
    const eqL = `x^{2} + y^{2}${lin(v.D, "x")}${lin(v.E, "y")}${v.F === 0 ? "" : ` ${v.F < 0 ? "-" : "+"} ${Math.abs(v.F)}`} = 0`;
    const sqTerm = (c: [number, number], x: string) => `\\left(${x} ${c[0] > 0 ? "-" : "+"} ${fracLatex(Math.abs(c[0]), c[1])}\\right)^{2}`;
    return {
      stem: `The circle \\(C\\) has equation \\(${eqL}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the coordinates of the centre of \\(C\\) and the exact radius of \\(C\\).",
          boxes: [
            { id: "c", label: "Centre:", answer: { type: "tuple", items: [exactQ(a), exactQ(b)] }, commonErrors: [{ match: { type: "tuple", items: [exactQ([-a[0], a[1]]), exactQ([-b[0], b[1]])] }, feedback: "\\((x - a)^{2}\\) expands to \\(x^{2} - 2ax + \\ldots\\): the centre's coordinates have the opposite signs to the halved coefficients." }] },
            { id: "r", label: "Radius:", answer: radius }
          ],
          rule: { kind: "each", marks: { c: 2, r: 2 } },
          markScheme: [`M1 A1 (2 marks) for completing the square: centre \\(\\left(${fracLatex(a[0], a[1])}, ${fracLatex(b[0], b[1])}\\right)\\)`, `M1 A1 (2 marks) for the radius \\(${rFull}\\)`],
          explanation: `Complete the square in \\(x\\) and in \\(y\\): \\(${sqTerm(a, "x")} + ${sqTerm(b, "y")} = ${fracLatex(r2[0], r2[1])}\\). So the centre is \\(\\left(${fracLatex(a[0], a[1])}, ${fracLatex(b[0], b[1])}\\right)\\) and the radius is \\(\\sqrt{${fracLatex(r2[0], r2[1])}} = ${rFull}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-circles-centre-radius",
  subject: "ial-maths",
  paper: 2,
  topic: "circles",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CI1: centre and radius from the expanded equation",
  ...pattern
});
