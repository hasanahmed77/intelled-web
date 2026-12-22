// MT3 + MT4: the image of a turning point under transformations (pattern catalogue: modulus-and-transformations.md).
// Spec: 3D Combined transformations of graphs.
import { defineTemplate } from "@/features/content/template";
import type { TupleSpec } from "@/features/marking/types";
import { Q, exactQ, type Pattern } from "../../../lib/common";
import { ratL } from "../../../lib/calculus";

/**
 * P(p, q) is the only turning point of y = f(x).
 * easy: the image under one transformation, for two different ones.
 * medium: the image under y = a f(x + b), then y = f(cx) + d.
 * hard: the image under y = a f(-x) + d; then a and b so that y = a f(x + b) has its turning point at a given point.
 */
type Params = { p: number; q: number; a: number; b: number; c: number; d: number; one: number };

const point = (x: [number, number], y: number): TupleSpec => ({ type: "tuple", items: [exactQ(x), exactQ(Q(y))] });
const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { p: nz(9), q: nz(8), a: rng.int(2, 5), b: nz(7), c: rng.int(2, 4), d: nz(8), one: rng.int(0, 1) };
  },
  build(v, difficulty) {
    const stem = `The curve \\(y = f(x)\\) has just one turning point, \\(P(${v.p}, ${v.q})\\).`;
    const ask = (id: string, label: string, eq: string, x: [number, number], y: number, marks: 1 | 2, why: string, wrong: { x: [number, number]; y: number; feedback: string } | null) => ({
      id, label,
      stem: `Write down the coordinates of the turning point of \\(y = ${eq}\\).`,
      boxes: [{ id: "p", label: "", answer: point(x, y), commonErrors: wrong ? [{ match: point(wrong.x, wrong.y), feedback: wrong.feedback }] : [] }],
      rule: { kind: "all" as const, marks },
      markScheme: [`${marks === 1 ? "B1 (1 mark)" : "B1 B1 (2 marks)"} for \\((${ratL(x)}, ${y})\\)`],
      explanation: `${why} \\(P(${v.p}, ${v.q})\\) moves to \\((${ratL(x)}, ${y})\\).`
    });
    const shiftErr = { x: Q(v.p + v.b), feedback: `\\(f(x ${sg(v.b)})\\) moves the curve ${v.b > 0 ? "left" : "right"}, not ${v.b > 0 ? "right" : "left"}.` };
    const shiftWhy = `\\(f(x ${sg(v.b)})\\) moves the curve ${Math.abs(v.b)} to the ${v.b > 0 ? "left" : "right"}`;
    const squashWhy = `\\(f(${v.c}x)\\) divides every \\(x\\)-coordinate by ${v.c}`;
    const squashErr = { x: Q(v.p * v.c), feedback: `\\(f(${v.c}x)\\) divides the \\(x\\)-coordinates by ${v.c}; it doesn't multiply them.` };
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          v.one
            ? ask("a", "(a)", `f(x ${sg(v.b)})`, Q(v.p - v.b), v.q, 1, `${shiftWhy}.`, { ...shiftErr, y: v.q })
            : ask("a", "(a)", `f(${v.c}x)`, Q(v.p, v.c), v.q, 1, `${squashWhy}.`, { ...squashErr, y: v.q }),
          v.one
            ? ask("b", "(b)", `${v.a}f(x)`, Q(v.p), v.a * v.q, 1, `\\(${v.a}f(x)\\) multiplies every \\(y\\)-coordinate by ${v.a}.`, null)
            : ask("b", "(b)", `f(x) ${sg(v.d)}`, Q(v.p), v.q + v.d, 1, `\\(f(x) ${sg(v.d)}\\) moves the curve ${v.d > 0 ? "up" : "down"} ${Math.abs(v.d)}.`, null)
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          ask("a", "(a)", `${v.a}f(x ${sg(v.b)})`, Q(v.p - v.b), v.a * v.q, 2, `${shiftWhy}, and the ${v.a} outside multiplies every \\(y\\)-coordinate by ${v.a}.`, { ...shiftErr, y: v.a * v.q }),
          ask("b", "(b)", `f(${v.c}x) ${sg(v.d)}`, Q(v.p, v.c), v.q + v.d, 2, `${squashWhy}, and \\(${sg(v.d)}\\) moves the curve ${v.d > 0 ? "up" : "down"} ${Math.abs(v.d)}.`, { ...squashErr, y: v.q + v.d })
        ]
      };
    }
    const X = v.p - v.b, Y = -v.a * v.q;
    return {
      stem,
      parts: [
        ask("a", "(a)", `${v.a}f(-x) ${sg(v.d)}`, Q(-v.p), v.a * v.q + v.d, 2, `\\(f(-x)\\) reflects the curve in the \\(y\\)-axis, so the \\(x\\)-coordinate changes sign. The \\(y\\)-coordinate is multiplied by ${v.a} first, then \\(${sg(v.d)}\\).`, { x: Q(-v.p), y: v.a * (v.q + v.d), feedback: `Only \\(f(-x)\\) is multiplied by ${v.a}. The \\(${sg(v.d)}\\) is added afterwards.` }),
        {
          id: "b", label: "(b)",
          stem: `The curve \\(y = af(x + b)\\), where \\(a\\) and \\(b\\) are constants, has its turning point at \\((${X}, ${Y})\\). Find \\(a\\) and \\(b\\).`,
          boxes: [
            { id: "a", label: "\\(a =\\)", answer: exactQ(Q(-v.a)) },
            { id: "b", label: "\\(b =\\)", answer: exactQ(Q(v.b)), commonErrors: [{ match: exactQ(Q(-v.b)), feedback: "The turning point is where \\(x + b\\) equals the old \\(x\\)-coordinate. Check the sign." }] }
          ],
          rule: { kind: "each", marks: { a: 1, b: 1 } },
          markScheme: [`B1 (1 mark) for \\(a = ${-v.a}\\)`, `B1 (1 mark) for \\(b = ${v.b}\\)`],
          explanation: `The \\(y\\)-coordinate goes from \\(${v.q}\\) to \\(${Y}\\), so \\(a = ${-v.a}\\). The turning point is where \\(x + b = ${v.p}\\). With \\(x = ${X}\\), \\(b = ${v.b}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-modulus-transform-point",
  subject: "ial-maths",
  paper: 3,
  topic: "modulus-and-transformations",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT3 + MT4: image of a turning point, constants from an image",
  ...pattern
});
