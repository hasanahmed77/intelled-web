// BE2 + BE3: unknowns from coefficients, and the coefficient of a product with the expansion (pattern catalogue: binomial-expansion.md).
// Spec: 2G Binomial expansion.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: (1 + px)ⁿ has x-coefficient c: find p, then the x² coefficient.
 * medium: (c + kx)(1 + bx)ⁿ: the coefficient of x².
 * hard: in (1 + px)ⁿ the x² coefficient is m times the x coefficient (p ≠ 0): find p (a fraction), then the x³ coefficient.
 */
type Params = { n: number; p: number; c: number; k: number };

const C = (n: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c; };

const pattern: Pattern<Params> = {
  pick(rng) {
    return { n: rng.int(5, 12), p: rng.pick([-1, 1]) * rng.int(2, 6), c: rng.int(1, 6), k: rng.pick([-1, 1]) * rng.int(1, 5) };
  },
  accept: (v, difficulty) => difficulty !== "medium" || v.n <= 8,
  build(v, difficulty) {
    const n = v.n;
    if (difficulty === "easy") {
      const c1 = C(n, 1) * v.p, c2 = C(n, 2) * v.p * v.p;
      return {
        stem: `In the expansion of \\((1 + px)^{${n}}\\), where \\(p\\) is a constant, the coefficient of \\(x\\) is \\(${c1}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find \\(p\\), and then the coefficient of \\(x^{2}\\).",
            boxes: [
              { id: "p", label: "\\(p =\\)", answer: exactQ(Q(v.p)) },
              { id: "c2", label: "Coefficient of \\(x^{2}\\):", answer: { type: "number", value: c2 }, commonErrors: [{ match: { type: "number", value: C(n, 2) * v.p }, feedback: "The \\(x^{2}\\) term is \\(\\binom{n}{2}(px)^{2}\\): the \\(p\\) is squared too." }] }
            ],
            rule: { kind: "each", marks: { p: 2, c2: 2 } },
            markScheme: [`M1 A1 (2 marks) for \\(${n}p = ${c1}\\), \\(p = ${v.p}\\)`, `M1 A1 (2 marks) for \\(\\binom{${n}}{2}p^{2} = ${c2}\\)`],
            explanation: `The \\(x\\) term is \\(\\binom{${n}}{1}px = ${n}px\\), so \\(${n}p = ${c1}\\) and \\(p = ${v.p}\\). The \\(x^{2}\\) term is \\(\\binom{${n}}{2}(px)^{2} = ${C(n, 2)} \\times ${v.p * v.p}x^{2} = ${c2}x^{2}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const b = v.p;
      const e1 = C(n, 1) * b, e2 = C(n, 2) * b * b;
      const ans = v.c * e2 + v.k * e1;
      const kL = `${v.k < 0 ? "-" : "+"} ${Math.abs(v.k) === 1 ? "" : Math.abs(v.k)}x`;
      return {
        stem: `\\(f(x) = (${v.c} ${kL})(1 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x)^{${n}}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the coefficient of \\(x^{2}\\) in the expansion of \\(f(x)\\).",
            boxes: [
              { id: "e", label: `Coefficients of \\(x\\) and \\(x^{2}\\) in \\((1 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x)^{${n}}\\):`, answer: { type: "tuple", items: [exactQ(Q(e1)), exactQ(Q(e2))] } },
              { id: "c", label: "Coefficient of \\(x^{2}\\) in \\(f(x)\\):", answer: { type: "number", value: ans }, commonErrors: [{ match: { type: "number", value: v.c * e2 }, feedback: `There are two ways to make \\(x^{2}\\): \\(${v.c} \\times\\) the \\(x^{2}\\) term, and \\(${v.k}x \\times\\) the \\(x\\) term.` }] }
            ],
            rule: { kind: "final", final: "c", marks: 4, method: [{ box: "e", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(1 ${e1 < 0 ? "-" : "+"} ${Math.abs(e1)}x + ${e2}x^{2}\\)`, `M1 A1 (4 in all) for \\(${v.c} \\times ${e2} + (${v.k}) \\times (${e1}) = ${ans}\\)`],
            explanation: `\\((1 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x)^{${n}} = 1 ${e1 < 0 ? "-" : "+"} ${Math.abs(e1)}x + ${e2}x^{2} + \\ldots\\). The \\(x^{2}\\) terms of the product come from \\(${v.c} \\times ${e2}x^{2}\\) and \\((${v.k}x) \\times (${e1}x)\\): coefficient \\(${v.c * e2} ${v.k * e1 < 0 ? "-" : "+"} ${Math.abs(v.k * e1)} = ${ans}\\).`
          }
        ]
      };
    }
    // C(n,2) p² = m · n p  →  p = 2m/(n − 1)
    const m = v.c;
    const p = Q(2 * m, n - 1);
    const c3 = Q(C(n, 3) * p[0] ** 3, p[1] ** 3);
    return {
      stem: `In the expansion of \\((1 + px)^{${n}}\\), where \\(p\\) is a non-zero constant, the coefficient of \\(x^{2}\\) is \\(${m}\\) times the coefficient of \\(x\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find \\(p\\), and then the coefficient of \\(x^{3}\\).",
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: exactQ(p) },
            { id: "c3", label: "Coefficient of \\(x^{3}\\):", answer: exactQ(c3) }
          ],
          rule: { kind: "each", marks: { p: 3, c3: 2 } },
          markScheme: [`M1 (on the paper) for \\(\\binom{${n}}{2}p^{2} = ${m} \\times ${n}p\\)`, `M1 A1 (3 marks) for \\(${C(n, 2)}p = ${m * n}\\), \\(p = ${fracLatex(p[0], p[1])}\\)`, `M1 A1 (2 marks) for \\(\\binom{${n}}{3}p^{3} = ${fracLatex(c3[0], c3[1])}\\)`],
          explanation: `\\(\\binom{${n}}{2}p^{2} = ${m} \\times \\binom{${n}}{1}p\\): \\(${C(n, 2)}p^{2} = ${m * n}p\\). As \\(p \\ne 0\\), \\(p = \\frac{${m * n}}{${C(n, 2)}} = ${fracLatex(p[0], p[1])}\\). The \\(x^{3}\\) coefficient is \\(\\binom{${n}}{3}p^{3} = ${C(n, 3)} \\times \\left(${fracLatex(p[0], p[1])}\\right)^{3} = ${fracLatex(c3[0], c3[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-binomial-coefficients",
  subject: "ial-maths",
  paper: 2,
  topic: "binomial-expansion",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BE2 + BE3: unknowns from coefficients, products",
  ...neatly(pattern)
});
