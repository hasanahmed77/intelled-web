// VL2 and PC4: where two lines meet, and lines that don't (pattern catalogues: vector-lines.md, proof-by-contradiction.md).
// Spec: 4K Vector equations of lines and the scalar product.
import { defineTemplate } from "@/features/content/template";
import { sign, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { co } from "../../../lib/models";
import { colL, lineL, parallel, ptL, vadd, vecSpec, vmul, vsub, type V3 } from "../../../lib/vec";

/**
 * easy: two lines that meet: the parameters and the point.
 * medium: one unknown constant in the second line: find it and the point.
 * hard: solve two equations, test the third, and decide whether the lines meet or are skew.
 */
type Params = { X: V3; d: V3; e: V3; s: number; t: number; off: number };

const term = (n: number, v: string) => `${n < 0 ? "-" : "+"} ${co(Math.abs(n))}${v}`;
/** 3 + 2λ, or 2λ when the number is 0. */
const side = (c: number, n: number, v: string) => (c === 0 ? `${co(n)}${v}` : `${c} ${term(n, v)}`);
const pattern: Pattern<Params> = {
  pick(rng) {
    const c = () => rng.int(1, 4) * sign(rng);
    return { X: [c(), c(), c()], d: [c(), c(), c()], e: [c(), c(), c()], s: rng.int(1, 3) * sign(rng), t: rng.int(1, 3) * sign(rng), off: rng.pick([-3, -2, -1, 0, 0, 0, 1, 2, 3]) };
  },
  // the first two components must fix λ and μ
  accept: ({ d, e }) => d[0] * e[1] - d[1] * e[0] !== 0 && !parallel(d, e),
  build({ X, d, e, s, t, off }, difficulty) {
    const a = vsub(X, vmul(s, d)), b = vsub(X, vmul(t, e));
    const eqn = (i: number, B = b) => `${side(a[i], d[i], "\\lambda")} = ${side(B[i], e[i], "\\mu")}`;
    const lam = { id: "l", label: "\\(\\lambda =\\)", answer: { type: "number" as const, value: s } }, mu = { id: "m", label: "\\(\\mu =\\)", answer: { type: "number" as const, value: t } };
    if (difficulty === "easy") {
      return {
        stem: `The lines \\(l_{1}\\): \\(${lineL(a, d)}\\) and \\(l_{2}\\): \\(${lineL(b, e, "\\mu")}\\) meet at the point \\(X\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(\\lambda\\) and \\(\\mu\\) at \\(X\\), and the coordinates of \\(X\\).",
          boxes: [lam, mu, { id: "x", label: "\\(X\\):", answer: vecSpec(X) }], rule: { kind: "final", final: "x", marks: 5, method: [{ box: "l", marks: 2 }, { box: "m", marks: 1 }] },
          markScheme: [`M1 A1 (2 marks) for \\(\\lambda = ${s}\\)`, `A1 (1 mark) for \\(\\mu = ${t}\\)`, `M1 A1 (5 in all) for \\(${ptL(X)}\\)`],
          explanation: `Equate the first two components: \\(${eqn(0)}\\) and \\(${eqn(1)}\\). Solving gives \\(\\lambda = ${s}\\) and \\(\\mu = ${t}\\). Put \\(\\lambda = ${s}\\) into \\(l_{1}\\): \\(X\\) is \\(${ptL(X)}\\). The third component agrees: \\(${b[2]} ${e[2] * t < 0 ? "-" : "+"} ${Math.abs(e[2] * t)} = ${X[2]}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const right = `\\mathbf{r} = ${colL([b[0], b[1], "p"])} + \\mu${colL(e)}`;
      return {
        stem: `The lines \\(l_{1}\\): \\(${lineL(a, d)}\\) and \\(l_{2}\\): \\(${right}\\), where \\(p\\) is a constant, meet at the point \\(X\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the values of \\(\\lambda\\) and \\(\\mu\\) at \\(X\\).", boxes: [lam, mu], rule: { kind: "each", marks: { l: 2, m: 1 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(\\lambda = ${s}\\)`, `A1 (1 mark) for \\(\\mu = ${t}\\)`], explanation: `Use the first two components, because they don't contain \\(p\\): \\(${eqn(0)}\\) and \\(${eqn(1)}\\). Solving gives \\(\\lambda = ${s}\\) and \\(\\mu = ${t}\\).` },
          { id: "b", label: "(b)", stem: "Find the value of \\(p\\) and the coordinates of \\(X\\).", boxes: [{ id: "p", label: "\\(p =\\)", answer: { type: "number", value: b[2] } }, { id: "x", label: "\\(X\\):", answer: vecSpec(X) }], rule: { kind: "each", marks: { p: 2, x: 1 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(p = ${b[2]}\\)`, `A1 (1 mark) for \\(${ptL(X)}\\)`], explanation: `\\(\\lambda = ${s}\\) in \\(l_{1}\\) gives \\(X${ptL(X)}\\). The third component of \\(l_{2}\\) gives \\(p ${e[2] * t < 0 ? "-" : "+"} ${Math.abs(e[2] * t)} = ${X[2]}\\), so \\(p = ${b[2]}\\).` }
        ]
      };
    }
    const B: V3 = vadd(b, [0, 0, off]), z2 = X[2] + off, meet = off === 0;
    const say = { meet: "They meet, because the third components are equal", skew: "They are skew: not parallel, and they don't meet", par: "They are parallel, so they don't meet", same: "They meet, because two equations can be solved" };
    return {
      stem: `The line \\(l_{1}\\) has equation \\(${lineL(a, d)}\\). The line \\(l_{2}\\) has equation \\(${lineL(B, e, "\\mu")}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Assume that the lines meet. Use the first two components to find \\(\\lambda\\) and \\(\\mu\\).", boxes: [lam, mu], rule: { kind: "each", marks: { l: 2, m: 1 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(\\lambda = ${s}\\)`, `A1 (1 mark) for \\(\\mu = ${t}\\)`], explanation: `\\(${eqn(0, B)}\\) and \\(${eqn(1, B)}\\). Solving gives \\(\\lambda = ${s}\\) and \\(\\mu = ${t}\\).` },
        { id: "b", label: "(b)", stem: "Find the third component of each line for these values.", boxes: [{ id: "u", label: "Third component of \\(l_{1}\\):", answer: { type: "number", value: X[2] } }, { id: "v", label: "Third component of \\(l_{2}\\):", answer: { type: "number", value: z2 } }], rule: { kind: "each", marks: { u: 1, v: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(${X[2]}\\)`, `B1 (1 mark) for \\(${z2}\\)`], explanation: `\\(l_{1}\\): \\(${a[2]} ${d[2] * s < 0 ? "-" : "+"} ${Math.abs(d[2] * s)} = ${X[2]}\\). \\(l_{2}\\): \\(${B[2]} ${e[2] * t < 0 ? "-" : "+"} ${Math.abs(e[2] * t)} = ${z2}\\).` },
        { id: "c", label: "(c)", stem: "What does this show about the two lines?", boxes: [{ id: "w", label: "", answer: choiceOf(meet ? [say.meet, say.skew, say.par, "They are the same line, because all three agree"] : [say.skew, say.meet, say.par, say.same]) }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for: ${(meet ? say.meet : say.skew).toLowerCase()}`], explanation: meet ? `All three components agree, so the lines meet, at \\(${ptL(X)}\\).` : `\\(${X[2]} \\neq ${z2}\\), so the assumption that they meet is false. The directions aren't multiples of each other, so the lines aren't parallel. They are skew.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-vector-lines-intersection",
  subject: "ial-maths", paper: 4, topic: "vector-lines", specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VL2, PC4: intersecting and skew lines",
  ...pattern
});
