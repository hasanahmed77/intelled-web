// VL1: the vector equation of a line, points on it, and parallel lines (pattern catalogue: vector-lines.md).
// Spec: 4K Vector equations of lines and the scalar product.
import { defineTemplate } from "@/features/content/template";
import { sign, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { colL, cross, isZero, lineL, norm2, parallel, primitive, ptL, vadd, vecSpec, vmul, type V3 } from "../../../lib/vec";

/**
 * easy: the line through two points: a point on it and a direction (any correct ones).
 * medium: the line through two points, then whether it is parallel to a given line.
 * hard: a line through two points with a third point on it: find two unknown coordinates, then a parallel line.
 */
type Params = { a: V3; d: V3; m: number; k: number; e: V3; c: V3; par: boolean };

const pattern: Pattern<Params> = {
  pick(rng) {
    const c = () => rng.int(1, 6) * sign(rng);
    return { a: [c(), c(), c()], d: [c(), c(), c()], m: rng.int(1, 2), k: rng.pick([-3, -2, 2, 3]), e: [c(), c(), c()], c: [c(), c(), c()], par: rng.bool() };
  },
  accept: ({ a, d, e, c }) => !parallel(a, d) && !parallel(d, e) && !isZero(cross(c, d)) && norm2(primitive(d)) === norm2(d) && !parallel(vadd(a, d), d),
  build({ a, d, m, k, e, c, par }, difficulty) {
    const D = vmul(m, d), b = vadd(a, D), along = d.map(String), AB = "\\overrightarrow{AB}";
    const line = {
      id: "a", label: "(a)", stem: "The line has equation \\(\\mathbf{r} = \\mathbf{a} + \\lambda\\mathbf{b}\\). Give a possible \\(\\mathbf{a}\\) and a possible \\(\\mathbf{b}\\). Write each one as \\((x, y, z)\\).",
      boxes: [
        { id: "a", label: "\\(\\mathbf{a} =\\)", answer: vecSpec(a, { along }) },
        { id: "b", label: "\\(\\mathbf{b} =\\)", answer: vecSpec(D, "parallel"), commonErrors: [{ match: vecSpec(b), feedback: `\\(\\mathbf{b}\\) is a direction, not a point. Use \\(${AB}\\).` }] }
      ],
      rule: { kind: "each" as const, marks: { a: 1, b: 1 } as Record<string, number> },
      markScheme: [`B1 (1 mark) for the position vector of any point on the line, such as \\(${colL(a)}\\)`, `B1 (1 mark) for any multiple of \\(${colL(D)}\\)`],
      explanation: `\\(\\mathbf{a}\\) is the position vector of a point on the line, such as \\(A\\). \\(\\mathbf{b}\\) is a direction: \\(${AB} = ${colL(b)} - ${colL(a)} = ${colL(D)}\\). So \\(${lineL(a, D)}\\).`
    };
    if (difficulty === "easy") {
      const P = vadd(a, vmul(k, D));
      return {
        stem: `A line passes through the points \\(A${ptL(a)}\\) and \\(B${ptL(b)}\\).`,
        parts: [line, {
          id: "b", label: "(b)", stem: `The point \\(P\\) has position vector \\(\\overrightarrow{OA} ${k < 0 ? "-" : "+"} ${Math.abs(k)}${AB}\\). Find the coordinates of \\(P\\).`,
          boxes: [{ id: "p", label: "\\(P\\):", answer: vecSpec(P) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${ptL(P)}\\)`],
          explanation: `\\(${colL(a)} ${k < 0 ? "-" : "+"} ${Math.abs(k)}${colL(D)} = ${colL(P)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const near: V3 = [k * d[0], k * d[1], -k * d[2]], g = par ? vmul(k, d) : near;
      const yes = "Yes: one direction is a multiple of the other", no = "No: neither direction is a multiple of the other";
      const other = par ? no : yes;
      return {
        stem: `The line \\(l_{1}\\) passes through the points \\(A${ptL(a)}\\) and \\(B${ptL(b)}\\). The line \\(l_{2}\\) has equation \\(${lineL(c, g, "\\mu")}\\).`,
        parts: [{ ...line, stem: line.stem.replace("The line has", "The line \\(l_{1}\\) has") }, {
          id: "b", label: "(b)", stem: "Are the lines \\(l_{1}\\) and \\(l_{2}\\) parallel?",
          boxes: [{ id: "w", label: "", answer: choiceOf([par ? yes : no, other, "Yes: they pass through different points", "No: they pass through different points"]) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${par ? yes.toLowerCase() : no.toLowerCase()}`],
          explanation: par ? `\\(${colL(g)} = ${k}${colL(d)}\\), and the direction of \\(l_{1}\\) is also a multiple of \\(${colL(d)}\\). So the lines are parallel.` : `The first two components of \\(${colL(g)}\\) are \\(${k}\\) times those of \\(${colL(d)}\\), but the third is \\(${-k}\\) times. So neither direction is a multiple of the other, and the lines aren't parallel.`
        }]
      };
    }
    const t = k, P = vadd(a, vmul(t, D));
    return {
      stem: `The points \\(A${ptL(a)}\\) and \\(B${ptL(b)}\\) lie on the line \\(l_{1}\\). The point \\(C(${P[0]}, p, q)\\) also lies on \\(l_{1}\\), where \\(p\\) and \\(q\\) are constants.`,
      parts: [
        { ...line, stem: line.stem.replace("The line has", "The line \\(l_{1}\\) has") },
        {
          id: "b", label: "(b)", stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [{ id: "p", label: "\\(p =\\)", answer: { type: "number", value: P[1] } }, { id: "q", label: "\\(q =\\)", answer: { type: "number", value: P[2] } }], rule: { kind: "each", marks: { p: 2, q: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(p = ${P[1]}\\)`, `A1 (1 mark) for \\(q = ${P[2]}\\)`],
          explanation: `With \\(${lineL(a, D)}\\), the \\(x\\)-coordinate gives \\(${a[0]} ${D[0] < 0 ? "-" : "+"} ${Math.abs(D[0]) === 1 ? "" : Math.abs(D[0])}\\lambda = ${P[0]}\\), so \\(\\lambda = ${t}\\). Then \\(p = ${P[1]}\\) and \\(q = ${P[2]}\\).`
        },
        {
          id: "c", label: "(c)", stem: `The line \\(l_{2}\\) is parallel to \\(l_{1}\\) and passes through \\(E${ptL(c)}\\). It also passes through the point \\(F(${c[0] - D[0]}, y, z)\\). Find the coordinates of \\(F\\).`,
          boxes: [{ id: "f", label: "\\(F\\):", answer: vecSpec(vadd(c, vmul(-1, D))) }], rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(${lineL(c, D, "\\mu")}\\) with \\(\\mu = -1\\)`, `A1 (2 marks) for \\(${ptL(vadd(c, vmul(-1, D)))}\\)`],
          explanation: `\\(l_{2}\\) has the same direction: \\(${lineL(c, D, "\\mu")}\\). The \\(x\\)-coordinate gives \\(\\mu = -1\\), so \\(F\\) is \\(${ptL(vadd(c, vmul(-1, D)))}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-vector-lines-equation",
  subject: "ial-maths", paper: 4, topic: "vector-lines", specRefs: ["4K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VL1: vector equation of a line, parallel lines",
  ...pattern
});
