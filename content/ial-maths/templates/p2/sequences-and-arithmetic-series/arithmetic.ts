// AS1: the nth term and sum of an arithmetic series, and n from a sum (pattern catalogue: sequences-and-arithmetic-series.md).
// Spec: 2D Arithmetic sequences and series.
import { defineTemplate } from "@/features/content/template";
import { Q, add, exactQ, fracLatex, mul, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/** easy: whole-number a and d > 0. medium: d < 0 with halves. hard: find n from Sₙ. */
type Params = { a: number; d: number; den: number; k: number; n: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { a: rng.int(-10, 20), d: rng.int(2, 9), den: 1, k: rng.int(12, 40), n: rng.int(15, 50) };
    if (difficulty === "medium") return { a: rng.int(20, 90), d: -rng.pick([1, 3, 5, 7]), den: 2, k: rng.int(12, 40), n: rng.int(15, 50) };
    return { a: rng.int(2, 15), d: rng.int(2, 7), den: 1, k: 0, n: rng.int(10, 30) };
  },
  accept: (v) => v.a !== 0 && v.k !== v.n,
  build(v, difficulty) {
    const a = Q(v.a), d = Q(v.d, v.den);
    const term = (i: number) => add(a, mul(d, Q(i - 1)));
    const S = (m: number) => mul(Q(m, 2), add(mul(Q(2), a), mul(d, Q(m - 1))));
    const L = (r: [number, number]) => fracLatex(r[0], r[1]);
    const first = [1, 2, 3, 4].map((i) => L(term(i))).join(", ");
    if (difficulty === "hard") {
      const Sn = S(v.n);
      // n/2 (2a + (n − 1)d) = Sn  →  d n² + (2a − d) n − 2 Sn = 0
      const B = 2 * v.a - v.d, C = -2 * (Sn[0] / Sn[1]);
      const other = Q(-B * 1, v.d); // sum of roots = −B/d
      const n2: [number, number] = [other[0] - v.n * other[1], other[1]];
      return {
        stem: `An arithmetic series has first term \\(${v.a}\\) and common difference \\(${v.d}\\). The sum of its first \\(n\\) terms is \\(${L(Sn)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(n\\).",
            boxes: [{ id: "n", label: "\\(n =\\)", answer: { type: "number", value: v.n } }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 (on the paper) for \\(\\frac{n}{2}(${2 * v.a} + ${v.d}(n - 1)) = ${L(Sn)}\\)`, `M1 A1 (on the paper) for \\(${v.d}n^{2} + ${B}n - ${-C} = 0\\)`.replace("+ -", "- "), `A1 (4 marks) for \\(n = ${v.n}\\), rejecting \\(n = ${L(n2)}\\)`],
            explanation: `\\(\\frac{n}{2}(2 \\times ${v.a} + (n - 1) \\times ${v.d}) = ${L(Sn)}\\) gives \\(${v.d}n^{2} + ${B}n - ${-C} = 0\\). The roots are \\(n = ${v.n}\\) and \\(n = ${L(n2)}\\); \\(n\\) must be a positive whole number, so \\(n = ${v.n}\\).`.replace(/\+ -/g, "- ")
          }
        ]
      };
    }
    const u = term(v.k), Sn = S(v.n);
    const wrongU = add(a, mul(d, Q(v.k)));
    return {
      stem: `An arithmetic series begins \\(${first}, \\ldots\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Find the \\(${v.k}\\)th term of the series.`,
          boxes: [{ id: "u", label: `\\(u_{${v.k}} =\\)`, answer: exactQ(u), commonErrors: [{ match: exactQ(wrongU), feedback: `The \\(n\\)th term is \\(a + (n - 1)d\\): the first term already counts as one.` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 (2 marks) for \\(${v.a} + ${v.k - 1} \\times ${d[0] < 0 ? `\\left(${L(d)}\\right)` : L(d)} = ${L(u)}\\)`],
          explanation: `\\(a = ${v.a}\\), \\(d = ${L(d)}\\). \\(u_{${v.k}} = a + ${v.k - 1}d = ${L(u)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the sum of the first \\(${v.n}\\) terms.`,
          boxes: [{ id: "s", label: `\\(S_{${v.n}} =\\)`, answer: exactQ(Sn) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 (2 marks) for \\(\\frac{${v.n}}{2}(2 \\times ${v.a} + ${v.n - 1}d) = ${L(Sn)}\\)`],
          explanation: `\\(S_{${v.n}} = \\frac{${v.n}}{2}\\left(2 \\times ${v.a} + ${v.n - 1} \\times ${d[0] < 0 ? `\\left(${L(d)}\\right)` : L(d)}\\right) = ${L(Sn)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-sequences-arithmetic",
  subject: "ial-maths",
  paper: 2,
  topic: "sequences-and-arithmetic-series",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS1: nth term and sum of an arithmetic series",
  ...neatly(pattern)
});
