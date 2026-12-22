// AD4: exact values from the addition and double angle formulae (pattern catalogue: trigonometric-addition-formulae.md).
// Spec: 3F Addition formulae; double angle formulae.
import { defineTemplate } from "@/features/content/template";
import { Q, add, div, exactQ, fracLatex, mul, neg, sub, type Pattern } from "../../../lib/common";

/**
 * easy: sin A and cos B given, both acute: sin(A ± B) or cos(A ± B).
 * medium: A obtuse: cos A, then sin 2A and cos 2A.
 * hard: A acute, B obtuse: tan(A + B) and sin(A - B), exactly.
 */
type Params = { t: number; u: number; ft: boolean; fu: boolean; plus: boolean; sine: boolean };
type R = [number, number];

const T = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
const L = (r: R) => fracLatex(r[0], r[1]);
const B = (r: R) => (r[0] < 0 ? `\\left(${L(r)}\\right)` : L(r));

const pattern: Pattern<Params> = {
  pick: (rng) => ({ t: rng.int(0, T.length - 1), u: rng.int(0, T.length - 1), ft: rng.bool(), fu: rng.bool(), plus: rng.bool(), sine: rng.bool() }),
  accept: (v, difficulty) => difficulty === "medium" || v.t !== v.u,
  build(v, difficulty) {
    const side = (i: number, flip: boolean): [R, R] => { const [a, b, h] = T[i]; return flip ? [Q(b, h), Q(a, h)] : [Q(a, h), Q(b, h)]; };
    const [sA, cA0] = side(v.t, v.ft), [sB, cB0] = side(v.u, v.fu);
    if (difficulty === "easy") {
      const cA = cA0, cB = cB0;
      const op = v.plus ? "+" : "-", opp = v.plus ? "-" : "+";
      const val = v.sine ? (v.plus ? add : sub)(mul(sA, cB), mul(cA, sB)) : (v.plus ? sub : add)(mul(cA, cB), mul(sA, sB));
      const name = v.sine ? `\\sin(A ${op} B)` : `\\cos(A ${op} B)`;
      const formula = v.sine ? `\\sin A\\cos B ${op} \\cos A\\sin B` : `\\cos A\\cos B ${opp} \\sin A\\sin B`;
      const nums = v.sine ? `${L(sA)} \\times ${L(cB)} ${op} ${L(cA)} \\times ${L(sB)}` : `${L(cA)} \\times ${L(cB)} ${opp} ${L(sA)} \\times ${L(sB)}`;
      const slip = v.sine ? (v.plus ? sub : add)(mul(sA, cB), mul(cA, sB)) : (v.plus ? add : sub)(mul(cA, cB), mul(sA, sB));
      return {
        stem: `\\(A\\) and \\(B\\) are acute angles with \\(\\sin A = ${L(sA)}\\) and \\(\\cos B = ${L(cB)}\\).`,
        parts: [{
          id: "a", label: "", stem: `Without a calculator, find the exact value of \\(${name}\\).`,
          boxes: [
            { id: "c", label: "\\(\\cos A =\\)", answer: exactQ(cA) },
            { id: "s", label: "\\(\\sin B =\\)", answer: exactQ(sB) },
            { id: "v", label: `\\(${name} =\\)`, answer: exactQ(val), commonErrors: [{ match: exactQ(slip), feedback: `Check the sign in the middle: \\(${name} = ${formula}\\).` }] }
          ],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "c", marks: 1 }, { box: "s", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(\\cos A = ${L(cA)}\\)`, `B1 (1 mark) for \\(\\sin B = ${L(sB)}\\)`, `M1 A1 (4 in all) for \\(${nums} = ${L(val)}\\)`],
          explanation: `From right-angled triangles, \\(\\cos A = ${L(cA)}\\) and \\(\\sin B = ${L(sB)}\\). Then \\(${name} = ${formula} = ${nums} = ${L(val)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      // given sin A (or, with the sine flag off, tan A) with A obtuse; plus picks which of the two is asked second
      const cA = neg(cA0), tA = div(sA, cA);
      const s2 = mul(Q(2), mul(sA, cA)), c2 = sub(mul(cA, cA), mul(sA, sA)), t2 = div(s2, c2);
      const second = v.plus ? { n: "\\cos 2A", r: c2, how: `\\cos^{2} A - \\sin^{2} A = ${L(mul(cA, cA))} - ${L(mul(sA, sA))}` } : { n: "\\tan 2A", r: t2, how: `\\frac{2\\tan A}{1 - \\tan^{2} A}` };
      return {
        stem: `\\(A\\) is an obtuse angle with \\(${v.sine ? "\\sin" : "\\tan"} A = ${L(v.sine ? sA : tA)}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the exact value of \\(\\cos A\\).",
            boxes: [{ id: "c", label: "", answer: exactQ(cA), commonErrors: [{ match: exactQ(cA0), feedback: "\\(A\\) is between \\(90^{\\circ}\\) and \\(180^{\\circ}\\), where cosine is negative." }] }],
            rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for a right-angled triangle or \\(\\sin^{2} A + \\cos^{2} A = 1\\)`, `A1 (2 marks) for \\(${L(cA)}\\)`],
            explanation: `The matching right-angled triangle gives \\(${L(cA0)}\\) for the size. \\(A\\) is obtuse, so its cosine is negative: \\(\\cos A = ${L(cA)}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the exact values of \\(\\sin 2A\\) and \\(${second.n}\\).`,
            boxes: [{ id: "s", label: "\\(\\sin 2A =\\)", answer: exactQ(s2) }, { id: "d", label: `\\(${second.n} =\\)`, answer: exactQ(second.r) }],
            rule: { kind: "each", marks: { s: 2, d: 2 } },
            markScheme: [`M1 A1 (2 marks) for \\(\\sin 2A = 2\\sin A\\cos A = ${L(s2)}\\)`, `M1 A1 (2 marks) for \\(${second.n} = ${L(second.r)}\\)`],
            explanation: `\\(\\sin 2A = 2\\sin A\\cos A = 2 \\times ${L(sA)} \\times ${B(cA)} = ${L(s2)}\\). \\(${second.n} = ${second.how} = ${L(second.r)}\\).`
          }
        ]
      };
    }
    // hard: A acute, B obtuse
    const cA = cA0, cB = neg(cB0);
    const tA = div(sA, cA), tB = div(sB, cB);
    const f = v.plus ? add : sub, g = v.plus ? sub : add, op = v.plus ? "+" : "-", opp = v.plus ? "-" : "+";
    const den = g(Q(1), mul(tA, tB));
    const tv = div(f(tA, tB), den);
    const sv = v.sine ? g(mul(sA, cB), mul(cA, sB)) : f(mul(cA, cB), mul(sA, sB));
    const sName = v.sine ? `\\sin(A ${opp} B)` : `\\cos(A ${opp} B)`;
    const sForm = v.sine ? `\\sin A\\cos B ${opp} \\cos A\\sin B` : `\\cos A\\cos B ${op} \\sin A\\sin B`;
    return {
      stem: `\\(A\\) is acute with \\(\\cos A = ${L(cA)}\\), and \\(B\\) is obtuse with \\(\\sin B = ${L(sB)}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Find the exact value of \\(\\tan(A ${op} B)\\).`,
          boxes: [
            { id: "ta", label: "\\(\\tan A =\\)", answer: exactQ(tA) },
            { id: "tb", label: "\\(\\tan B =\\)", answer: exactQ(tB) },
            { id: "v", label: `\\(\\tan(A ${op} B) =\\)`, answer: exactQ(tv) }
          ],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "ta", marks: 1 }, { box: "tb", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(\\tan A = ${L(tA)}\\)`, `B1 (1 mark) for \\(\\tan B = ${L(tB)}\\) (negative, as \\(B\\) is obtuse)`, `M1 A1 (4 in all) for \\(${L(tv)}\\)`],
          explanation: `\\(\\tan A = ${L(tA)}\\). \\(B\\) is obtuse, so \\(\\tan B = ${L(tB)}\\). Then \\(\\tan(A ${op} B) = \\frac{\\tan A ${op} \\tan B}{1 ${opp} \\tan A\\tan B} = \\left(${L(f(tA, tB))}\\right) \\div \\left(${L(den)}\\right) = ${L(tv)}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Find the exact value of \\(${sName}\\).`,
          boxes: [{ id: "v", label: "", answer: exactQ(sv) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(${sForm}\\)`, `A1 (2 marks) for \\(${L(sv)}\\)`],
          explanation: `\\(\\sin A = ${L(sA)}\\) and \\(\\cos B = ${L(cB)}\\). \\(${sName} = ${sForm} = ${L(sv)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-addition-exact-values",
  subject: "ial-maths", paper: 3, topic: "trigonometric-addition-formulae", specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "AD4: exact values with addition and double angle formulae",
  ...pattern
});
