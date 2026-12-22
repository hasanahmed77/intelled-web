// VL3: the angle between two lines, and the point on a line closest to another point (pattern catalogue: vector-lines.md).
// Spec: 4K Vector equations of lines and the scalar product.
import { defineTemplate } from "@/features/content/template";
import { dp, sign, type Pattern } from "../../../lib/common";
import { co } from "../../../lib/models";
import { safe1dp } from "../../../lib/trig";
import { angle, colL, cosL, cross, dot, dotL, isZero, lineL, norm2, primitive, ptL, rootL, rootSpec, vadd, vecSpec, vmul, vsub, type V3 } from "../../../lib/vec";

/**
 * easy: the acute angle between two lines.
 * medium: the foot of the perpendicular from a point to a line.
 * hard: the foot, the shortest distance and the reflection of the point in the line.
 */
type Params = { a: V3; d: V3; e: V3; t: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const c = () => rng.int(1, 4) * sign(rng);
    return { a: [c(), c(), c()], d: [c(), c(), c()], e: [c(), c(), c()], t: rng.int(1, 3) * sign(rng) };
  },
  accept({ d, e }, difficulty) {
    const n = cross(d, e);
    if (isZero(n)) return false;
    if (difficulty === "easy") { const t = angle(d, e, true); return dot(d, e) !== 0 && t > 10 && t < 88 && safe1dp([t]); }
    return primitive(d).every((x, i) => x === d[i]) && primitive(n).every((x) => Math.abs(x) <= 9);
  },
  build({ a, d, e, t }, difficulty) {
    if (difficulty === "easy") {
      const s = dot(d, e), P = norm2(d), Q = norm2(e), v = angle(d, e, true), b = vadd(a, vmul(t, e));
      return {
        stem: `The line \\(l_{1}\\) has equation \\(${lineL(a, d)}\\). The line \\(l_{2}\\) has equation \\(${lineL(b, e, "\\mu")}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the acute angle between the lines, in degrees to 1 decimal place.",
          boxes: [{ id: "s", label: "Scalar product of the two directions:", answer: { type: "number", value: s } }, { id: "t", label: "Acute angle (degrees):", answer: dp(v, 1), commonErrors: [{ match: dp(180 - v, 1), feedback: "That is the obtuse angle. Subtract it from \\(180^{\\circ}\\)." }] }],
          rule: { kind: "final", final: "t", marks: 4, method: [{ box: "s", marks: 1 }] },
          markScheme: [`M1 (1 mark) for the scalar product of the directions, \\(${s}\\)`, `M1 A1 (on the paper) for \\(\\cos\\theta = ${cosL(s, P, Q)}\\)`, `A1 (4 in all) for \\(${v.toFixed(1)}^{\\circ}\\)`],
          explanation: `Use only the directions: \\(${dotL(d, e)} = ${s}\\). \\(\\cos\\theta = ${cosL(s, P, Q)}\\)${s < 0 ? `, so \\(\\theta = ${(180 - v).toFixed(1)}^{\\circ}\\). This is obtuse, so the acute angle is \\(${v.toFixed(1)}^{\\circ}\\)` : `, so \\(\\theta = ${v.toFixed(1)}^{\\circ}\\)`}.`
        }]
      };
    }
    const w = primitive(cross(d, e)), F = vadd(a, vmul(t, d)), P = vadd(F, w), D2 = norm2(d), k = dot(vsub(P, a), d);
    const PF = vmul(-1, w), gap = vsub(a, P);
    const comp = gap.map((x, i) => x === 0 ? `${co(d[i])}\\lambda` : `${x} ${d[i] < 0 ? "-" : "+"} ${co(Math.abs(d[i]))}\\lambda`);
    const foot = {
      id: "a", label: difficulty === "hard" ? "(a)" : "", stem: "The point \\(F\\) on the line is the closest point to \\(P\\). Find the value of \\(\\lambda\\) at \\(F\\), and the coordinates of \\(F\\).",
      boxes: [{ id: "l", label: "\\(\\lambda =\\)", answer: { type: "number" as const, value: t } }, { id: "f", label: "\\(F\\):", answer: vecSpec(F) }],
      rule: { kind: "final" as const, final: "f", marks: 5, method: [{ box: "l", marks: 3 }] },
      markScheme: [`M1 (on the paper) for \\(\\overrightarrow{PF} = ${colL(comp)}\\)`, `M1 A1 (3 marks) for \\(\\overrightarrow{PF} \\cdot ${colL(d)} = 0\\), giving \\(\\lambda = ${t}\\)`, `M1 A1 (5 in all) for \\(${ptL(F)}\\)`],
      explanation: `A point on the line gives \\(\\overrightarrow{PF} = ${colL(comp)}\\). At the closest point this is perpendicular to the line, so \\(\\overrightarrow{PF} \\cdot ${colL(d)} = 0\\). This gives \\(${-k} + ${D2}\\lambda = 0\\), so \\(\\lambda = ${t}\\) and \\(F\\) is \\(${ptL(F)}\\).`
    };
    const stem = `The line \\(l\\) has equation \\(${lineL(a, d)}\\). The point \\(P\\) is \\(${ptL(P)}\\).`;
    if (difficulty === "medium") return { stem, parts: [foot] };
    const R = vadd(F, PF), n = norm2(w);
    return {
      stem,
      parts: [foot, {
        id: "b", label: "(b)", stem: "Find the exact shortest distance from \\(P\\) to the line.", boxes: [{ id: "h", label: "Distance:", answer: rootSpec(n) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for the length of \\(\\overrightarrow{PF} = ${colL(PF)}\\)`, `A1 (2 marks) for \\(${rootL(n)}\\)`],
        explanation: `\\(\\overrightarrow{PF} = ${colL(PF)}\\), so the distance is \\(\\sqrt{${PF.map((x) => x * x).join(" + ")}} = ${rootL(n)}\\).`
      }, {
        id: "c", label: "(c)", stem: "The point \\(Q\\) is the reflection of \\(P\\) in the line. Find the coordinates of \\(Q\\).", boxes: [{ id: "q", label: "\\(Q\\):", answer: vecSpec(R) }], rule: { kind: "all", marks: 2 }, markScheme: ["M1 (on the paper) for \\(\\overrightarrow{OQ} = \\overrightarrow{OF} + \\overrightarrow{PF}\\)", `A1 (2 marks) for \\(${ptL(R)}\\)`],
        explanation: `\\(F\\) is the midpoint of \\(PQ\\), so \\(\\overrightarrow{OQ} = \\overrightarrow{OF} + \\overrightarrow{PF} = ${colL(F)} + ${colL(PF)} = ${colL(R)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-vector-lines-closest",
  subject: "ial-maths", paper: 4, topic: "vector-lines", specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VL3: angle between lines, foot of the perpendicular, reflection",
  ...pattern
});
