// VC1: vectors between points, lengths and unit vectors in three dimensions (pattern catalogue: vectors.md).
// Spec: 4J Vectors in two and three dimensions.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { sign, type Pattern } from "../../../lib/common";
import { colL, ijk, norm2, ptL, rootL, rootSpec, surd, vadd, vecSpec, vmul, vsub, type V3 } from "../../../lib/vec";

/**
 * easy: A and B given: AB as a vector, then the distance AB.
 * medium: A and AB given, or AB:BC in a ratio: the position vector of a point on AB and its distance from O.
 * hard: a unit vector and a vector of given length in a direction; an unknown component from a length.
 */
type Params = { a: V3; d: V3; m: number; n: number; L: number; kind: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const c = () => rng.int(1, 6) * sign(rng);
    return { a: [c(), c(), c()], d: [c(), c(), c()], m: rng.int(1, 4), n: rng.int(1, 4), L: rng.int(2, 6), kind: rng.int(0, 1) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.m !== v.n;
    if (difficulty === "hard") return v.kind === 1 || surd(norm2(v.d))[1] === 1;
    return true;
  },
  build(v, difficulty) {
    const { a, d } = v;
    const b = vadd(a, d), n2 = norm2(d);
    const AB = "\\overrightarrow{AB}", squares = (u: V3) => u.map((x) => (x < 0 ? `(${x})^{2}` : `${x}^{2}`)).join(" + ");
    const partAB = {
      id: "a", label: "(a)", stem: `Find \\(${AB}\\). Write it as \\((x, y, z)\\).`,
      boxes: [{ id: "v", label: `\\(${AB} =\\)`, answer: vecSpec(d), commonErrors: [{ match: vecSpec(vmul(-1, d)), feedback: `That is \\(\\overrightarrow{BA}\\). \\(${AB}\\) is the position vector of \\(B\\) minus the position vector of \\(A\\).` }] }],
      rule: { kind: "all" as const, marks: 2 }, markScheme: ["M1 (on the paper) for subtracting the position vectors", `A1 (2 marks) for \\(${colL(d)}\\)`],
      explanation: `\\(${AB} = \\overrightarrow{OB} - \\overrightarrow{OA} = ${colL(b)} - ${colL(a)} = ${colL(d)}\\).`
    };
    if (difficulty === "easy") {
      return {
        stem: `Relative to a fixed origin \\(O\\), \\(A\\) is the point \\(${ptL(a)}\\) and \\(B\\) is the point \\(${ptL(b)}\\).`,
        parts: [partAB, {
          id: "b", label: "(b)", stem: "Find the exact distance \\(AB\\).",
          boxes: [{ id: "l", label: "\\(AB =\\)", answer: rootSpec(n2) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\sqrt{${squares(d)}}\\)`, `A1 (2 marks) for \\(${rootL(n2)}\\)`],
          explanation: `\\(AB = \\sqrt{${squares(d)}} = ${rootL(n2) === `\\sqrt{${n2}}` ? "" : `\\sqrt{${n2}} = `}${rootL(n2)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      // AB = (m + n) d, P divides AB in the ratio m : n
      const { m, n } = v, e = vmul(m + n, d), B = vadd(a, e), p = vadd(a, vmul(m, d)), q = vadd(a, vmul(n, d)), P2 = norm2(p);
      return {
        stem: `The points \\(A\\) and \\(B\\) have position vectors \\(${ijk(a)}\\) and \\(${ijk(B) || "\\mathbf{0}"}\\). The point \\(P\\) lies on \\(AB\\) with \\(AP : PB = ${m} : ${n}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the position vector of \\(P\\). Write it as \\((x, y, z)\\).",
            boxes: [{ id: "d", label: `\\(${AB} =\\)`, answer: vecSpec(e) }, { id: "p", label: "\\(\\overrightarrow{OP} =\\)", answer: vecSpec(p), commonErrors: [{ match: vecSpec(q), feedback: `\\(AP : PB = ${m} : ${n}\\), so \\(P\\) is \\(\\frac{${m}}{${m + n}}\\) of the way from \\(A\\) to \\(B\\).` }] }],
            rule: { kind: "final", final: "p", marks: 3, method: [{ box: "d", marks: 1 }] },
            markScheme: [`B1 (1 mark) for \\(${AB} = ${colL(e)}\\)`, `M1 A1 (3 in all) for \\(${colL(p)}\\)`],
            explanation: `\\(${AB} = ${colL(e)}\\) and \\(\\overrightarrow{AP} = \\frac{${m}}{${m + n}}${AB} = ${colL(vmul(m, d))}\\). So \\(\\overrightarrow{OP} = ${colL(a)} + ${colL(vmul(m, d))} = ${colL(p)}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Find the exact distance \\(OP\\).",
            boxes: [{ id: "l", label: "\\(OP =\\)", answer: rootSpec(P2) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\sqrt{${squares(p)}}\\)`, `A1 (2 marks) for \\(${rootL(P2)}\\)`],
            explanation: `\\(OP = \\sqrt{${squares(p)}} = ${rootL(P2)}\\).`
          }
        ]
      };
    }
    if (v.kind === 0) {
      const len = surd(n2)[0], unit: ExactSpec[] = d.map((x) => ({ type: "exact", value: `${x}/${len}` }));
      const u = vmul(v.L, d);
      return {
        stem: `Relative to a fixed origin \\(O\\), \\(A\\) is the point \\(${ptL(a)}\\) and \\(B\\) is the point \\(${ptL(b)}\\).`,
        parts: [partAB, {
          id: "b", label: "(b)", stem: `Find a unit vector in the direction of \\(${AB}\\).`,
          boxes: [{ id: "l", label: `\\(|${AB}| =\\)`, answer: { type: "number", value: len } }, { id: "u", label: "Unit vector:", answer: { type: "tuple", items: unit } }],
          rule: { kind: "final", final: "u", marks: 2, method: [{ box: "l", marks: 1 }] }, markScheme: [`M1 (1 mark) for \\(|${AB}| = ${len}\\)`, `A1 (2 in all) for \\(\\frac{1}{${len}}${colL(d)}\\)`],
          explanation: `\\(|${AB}| = \\sqrt{${squares(d)}} = ${len}\\). Divide the vector by its length: \\(\\frac{1}{${len}}${colL(d)}\\).`
        }, {
          id: "c", label: "(c)", stem: `Find the vector of length ${v.L * len} in the direction of \\(${AB}\\).`,
          boxes: [{ id: "w", label: "", answer: vecSpec(u) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${colL(u)}\\)`],
          explanation: `Multiply the unit vector by \\(${v.L * len}\\): \\(${v.L}${colL(d)} = ${colL(u)}\\).`
        }]
      };
    }
    // unknown component: a = (x, y, p), |a - given| = √n2 with two values of p
    const [x, y, z] = d, base: V3 = [b[0], b[1], a[2]], lo = a[2] - Math.abs(z), hi = a[2] + Math.abs(z);
    return {
      stem: `Relative to a fixed origin \\(O\\), \\(A\\) is the point \\(${ptL(a)}\\) and \\(B\\) is the point \\((${base[0]}, ${base[1]}, p)\\), where \\(p\\) is a constant. The distance \\(AB\\) is \\(${rootL(n2)}\\).`,
      parts: [{
        id: "a", label: "", stem: "Find the two possible values of \\(p\\).",
        boxes: [{ id: "s", label: `\\((p ${a[2] < 0 ? "+" : "-"} ${Math.abs(a[2])})^{2} =\\)`, answer: { type: "number", value: z * z } }, { id: "p", label: "\\(p =\\)", answer: { type: "set", items: [{ type: "number", value: lo }, { type: "number", value: hi }] } }],
        rule: { kind: "final", final: "p", marks: 4, method: [{ box: "s", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\((p ${a[2] < 0 ? "+" : "-"} ${Math.abs(a[2])})^{2} = ${z * z}\\)`, `M1 A1 (4 in all) for \\(p = ${lo}\\) and \\(p = ${hi}\\)`],
        explanation: `\\(${AB} = ${colL([x, y, `p ${a[2] < 0 ? "+" : "-"} ${Math.abs(a[2])}`])}\\), so \\(${x * x} + ${y * y} + (p ${a[2] < 0 ? "+" : "-"} ${Math.abs(a[2])})^{2} = ${n2}\\). This gives \\((p ${a[2] < 0 ? "+" : "-"} ${Math.abs(a[2])})^{2} = ${z * z}\\), so \\(p = ${lo}\\) or \\(p = ${hi}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-vectors-lengths",
  subject: "ial-maths", paper: 4, topic: "vectors", specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VC1: vectors between points, distances, unit vectors",
  ...pattern
});
