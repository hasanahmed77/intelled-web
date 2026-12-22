// VC2: angles and areas with the scalar product (pattern catalogue: vectors.md).
// Spec: 4J Vectors in two and three dimensions.
import { defineTemplate } from "@/features/content/template";
import { dp, sign, type Pattern } from "../../../lib/common";
import { konst } from "../../../lib/models";
import { safe1dp } from "../../../lib/trig";
import { angle, colL, cosL, cross, dot, dotL, ijk, isZero, norm2, ptL, rootL, rootSpec, vadd, vecSpec, vsub, type V3 } from "../../../lib/vec";

/**
 * easy: a.b and the angle between two vectors.
 * medium: a triangle from three points: two sides as vectors, then the angle between them.
 * hard: a parallelogram: the fourth vertex, the exact cosine of an angle, then the exact area.
 */
type Params = { a: V3; p: V3; q: V3 };

const pattern: Pattern<Params> = {
  pick(rng) {
    const c = () => rng.int(1, 5) * sign(rng);
    return { a: [c(), c(), c()], p: [c(), c(), c()], q: [c(), c(), c()] };
  },
  accept: ({ p, q }) => {
    const t = angle(p, q);
    return !isZero(cross(p, q)) && dot(p, q) !== 0 && t > 15 && t < 165 && safe1dp([t, 180 - t]);
  },
  build({ a, p, q }, difficulty) {
    const s = dot(p, q), P = norm2(p), Q = norm2(q), t = angle(p, q), T = t.toFixed(1);
    if (difficulty === "easy") {
      return {
        stem: `\\(\\mathbf{a} = ${ijk(p)}\\) and \\(\\mathbf{b} = ${ijk(q)}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(\\mathbf{a} \\cdot \\mathbf{b}\\).", boxes: [{ id: "s", label: "\\(\\mathbf{a} \\cdot \\mathbf{b} =\\)", answer: { type: "number", value: s } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${s}\\)`], explanation: `Multiply matching components and add: \\(${dotL(p, q)} = ${s}\\).` },
          { id: "b", label: "(b)", stem: "Find the angle between \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\), in degrees to 1 decimal place.", boxes: [{ id: "t", label: "Angle (degrees):", answer: dp(t, 1), commonErrors: [{ match: dp(180 - t, 1), feedback: "Check the sign of the scalar product: a negative one gives an obtuse angle." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\cos\\theta = ${cosL(s, P, Q)}\\)`, `A1 (3 marks) for \\(${T}^{\\circ}\\)`], explanation: `\\(|\\mathbf{a}| = ${rootL(P)}\\) and \\(|\\mathbf{b}| = ${rootL(Q)}\\). \\(\\cos\\theta = ${cosL(s, P, Q)}\\), so \\(\\theta = ${T}^{\\circ}\\).` }
        ]
      };
    }
    const b = vadd(a, p), c = vadd(a, q), AB = "\\overrightarrow{AB}";
    if (difficulty === "medium") {
      const AC = "\\overrightarrow{AC}";
      return {
        stem: `A triangle has vertices \\(A${ptL(a)}\\), \\(B${ptL(b)}\\) and \\(C${ptL(c)}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(${AB}\\) and \\(${AC}\\). Write each one as \\((x, y, z)\\).`, boxes: [{ id: "p", label: `\\(${AB} =\\)`, answer: vecSpec(p) }, { id: "q", label: `\\(${AC} =\\)`, answer: vecSpec(q) }], rule: { kind: "each", marks: { p: 1, q: 1 } }, markScheme: [`B1 (1 mark) for \\(${colL(p)}\\)`, `B1 (1 mark) for \\(${colL(q)}\\)`], explanation: `\\(${AB} = ${colL(b)} - ${colL(a)} = ${colL(p)}\\) and \\(${AC} = ${colL(c)} - ${colL(a)} = ${colL(q)}\\).` },
          { id: "b", label: "(b)", stem: "Find angle \\(BAC\\), in degrees to 1 decimal place.", boxes: [{ id: "s", label: `\\(${AB} \\cdot ${AC} =\\)`, answer: { type: "number", value: s } }, { id: "t", label: "Angle \\(BAC\\) (degrees):", answer: dp(t, 1), commonErrors: [{ match: dp(180 - t, 1), feedback: "Both vectors must point away from \\(A\\). If one points towards \\(A\\), you get \\(180^{\\circ}\\) minus the angle." }] }], rule: { kind: "final", final: "t", marks: 4, method: [{ box: "s", marks: 1 }] }, markScheme: [`M1 (1 mark) for \\(${AB} \\cdot ${AC} = ${s}\\)`, `M1 A1 (on the paper) for \\(\\cos BAC = ${cosL(s, P, Q)}\\)`, `A1 (4 in all) for \\(${T}^{\\circ}\\)`], explanation: `\\(${AB} \\cdot ${AC} = ${dotL(p, q)} = ${s}\\). \\(\\cos BAC = ${cosL(s, P, Q)}\\), so angle \\(BAC = ${T}^{\\circ}\\).` }
        ]
      };
    }
    // parallelogram ABCD: D = A + q, C = A + p + q
    const C = vadd(b, q), area2 = norm2(cross(p, q)), AD = "\\overrightarrow{AD}";
    return {
      stem: `\\(ABCD\\) is a parallelogram. \\(A\\) is the point \\(${ptL(a)}\\), \\(B\\) is the point \\(${ptL(b)}\\) and \\(D\\) is the point \\(${ptL(c)}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the coordinates of \\(C\\).", boxes: [{ id: "c", label: "\\(C\\):", answer: vecSpec(C), commonErrors: isZero(vsub(vsub(b, q), C)) ? [] : [{ match: vecSpec(vsub(b, q)), feedback: "Go from \\(B\\) in the same direction as from \\(A\\) to \\(D\\): \\(\\overrightarrow{BC} = \\overrightarrow{AD}\\)." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\overrightarrow{OC} = \\overrightarrow{OB} + ${AD}\\)`, `A1 (2 marks) for \\(${ptL(C)}\\)`], explanation: `Opposite sides are equal vectors, so \\(\\overrightarrow{OC} = \\overrightarrow{OB} + ${AD} = ${colL(b)} + ${colL(q)} = ${colL(C)}\\).` },
        { id: "b", label: "(b)", stem: "Find the exact value of \\(\\cos BAD\\).", boxes: [{ id: "k", label: "\\(\\cos BAD =\\)", answer: konst(`${s}/(sqrt(${P})*sqrt(${Q}))`), commonErrors: [{ match: konst(`${-s}/(sqrt(${P})*sqrt(${Q}))`), feedback: "Both vectors must point away from \\(A\\)." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(${AB} \\cdot ${AD} = ${s}\\)`, `M1 A1 (3 marks) for \\(${cosL(s, P, Q)}\\) (any equal exact form)`], explanation: `\\(${AB} = ${colL(p)}\\) and \\(${AD} = ${colL(q)}\\), so \\(${AB} \\cdot ${AD} = ${s}\\). \\(\\cos BAD = ${cosL(s, P, Q)}\\).` },
        { id: "c", label: "(c)", stem: "Find the exact area of the parallelogram. Give your answer as a simplified surd or a whole number.", boxes: [{ id: "r", label: "Area:", answer: rootSpec(area2) }], rule: { kind: "all", marks: 3 }, markScheme: ["M1 (on the paper) for finding \\(\\sin BAD\\) from \\(\\cos BAD\\)", "M1 (on the paper) for \\(AB \\times AD \\times \\sin BAD\\)", `A1 (3 marks) for \\(${rootL(area2)}\\)`], explanation: `The area is \\(AB \\times AD \\times \\sin BAD\\). Its square is \\(AB^{2} \\times AD^{2} \\times (1 - \\cos^{2} BAD) = ${P} \\times ${Q} - ${s < 0 ? `(${s})` : s}^{2} = ${area2}\\). So the area is \\(${rootL(area2)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-vectors-angles",
  subject: "ial-maths", paper: 4, topic: "vectors", specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VC2: angles and areas with the scalar product",
  ...pattern
});
