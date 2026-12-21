// GS1: the sum to infinity of a geometric series (pattern catalogue: geometric-series.md).
// Spec: 2F Geometric sequences and series; sum to infinity.
import { defineTemplate } from "@/features/content/template";
import { Q, div, exactQ, fracLatex, mul, sub, type Pattern } from "../../../lib/common";

/**
 * easy: a and r given. medium: r from two terms (u₂ and u₅), then a and S∞.
 * hard: a and r from S∞ and S₂ (all terms positive).
 */
type Params = { a: number; p: number; q: number };

type R = [number, number];
const L = (r: R) => fracLatex(r[0], r[1]);
const pw = (r: R, n: number): R => [r[0] ** n, r[1] ** n];

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const q = rng.pick([2, 3, 4, 5]);
    const p = rng.pick([-1, 1]) * rng.int(1, q - 1);
    return { a: rng.int(2, 20) * (difficulty === "medium" ? q ** 4 / (q ** 4) : 1), p: difficulty === "hard" ? Math.abs(p) : p, q };
  },
  accept: (v) => {
    const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
    return g(v.p, v.q) === 1;
  },
  build(v, difficulty) {
    const r: R = Q(v.p, v.q);
    const a: R = difficulty === "medium" ? Q(v.a * v.q ** 4) : Q(v.a * v.q);
    const Sinf = div(a, sub(Q(1), r));
    const sinfBox = { id: "s", label: "\\(S_{\\infty} =\\)", answer: exactQ(Sinf), commonErrors: [{ match: exactQ(div(a, sub(Q(1), [-r[0], r[1]]))), feedback: "\\(S_{\\infty} = \\frac{a}{1 - r}\\): mind the sign of \\(r\\)." }] };
    if (difficulty === "easy") {
      const t = [0, 1, 2].map((i) => L(mul(a, pw(r, i)))).join(", ");
      return {
        stem: `A geometric series begins \\(${t}, \\ldots\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the common ratio and the sum to infinity of the series.",
            boxes: [{ id: "r", label: "\\(r =\\)", answer: exactQ(r) }, sinfBox],
            rule: { kind: "each", marks: { r: 1, s: 2 } },
            markScheme: [`B1 (1 mark) for \\(r = ${L(r)}\\)`, `M1 A1 (2 marks) for \\(\\frac{${L(a)}}{1 - \\left(${L(r)}\\right)} = ${L(Sinf)}\\)`],
            explanation: `\\(r = \\frac{u_{2}}{u_{1}} = ${L(r)}\\). As \\(|r| < 1\\), \\(S_{\\infty} = \\frac{a}{1 - r} = \\frac{${L(a)}}{1 - \\left(${L(r)}\\right)} = ${L(Sinf)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const u2 = mul(a, r), u5 = mul(a, pw(r, 4));
      return {
        stem: `The second term of a geometric series is \\(${L(u2)}\\) and the fifth term is \\(${L(u5)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the common ratio, the first term and the sum to infinity.",
            boxes: [{ id: "r", label: "\\(r =\\)", answer: exactQ(r) }, { id: "a", label: "\\(a =\\)", answer: exactQ(a) }, sinfBox],
            rule: { kind: "each", marks: { r: 2, a: 1, s: 2 } },
            markScheme: [`M1 A1 (2 marks) for \\(r^{3} = \\frac{${L(u5)}}{${L(u2)}} = ${L(pw(r, 3))}\\), \\(r = ${L(r)}\\)`, `B1 (1 mark) for \\(a = ${L(a)}\\)`, `M1 A1 (2 marks) for \\(S_{\\infty} = ${L(Sinf)}\\)`],
            explanation: `\\(\\frac{ar^{4}}{ar} = r^{3} = ${L(pw(r, 3))}\\), so \\(r = ${L(r)}\\). Then \\(a = \\frac{${L(u2)}}{${L(r)}} = ${L(a)}\\) and \\(S_{\\infty} = \\frac{${L(a)}}{1 - \\left(${L(r)}\\right)} = ${L(Sinf)}\\).`
          }
        ]
      };
    }
    const S2 = mul(a, sub(Q(1), [-r[0], r[1]]));
    const rr = pw(r, 2);
    return {
      stem: `A geometric series has every term positive. Its sum to infinity is \\(${L(Sinf)}\\) and the sum of its first two terms is \\(${L(S2)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the common ratio and the first term.",
          boxes: [
            { id: "r", label: "\\(r =\\)", answer: exactQ(r), commonErrors: [{ match: exactQ([-r[0], r[1]]), feedback: "Every term is positive, so \\(r > 0\\)." }] },
            { id: "a", label: "\\(a =\\)", answer: exactQ(a) }
          ],
          rule: { kind: "each", marks: { r: 4, a: 1 } },
          markScheme: [`M1 (on the paper) for \\(\\frac{a}{1 - r} = ${L(Sinf)}\\) and \\(a + ar = ${L(S2)}\\)`, `M1 A1 (on the paper) for \\(${L(Sinf)}(1 - r)(1 + r) = ${L(S2)}\\), so \\(r^{2} = ${L(rr)}\\)`, `A1 (4 marks) for \\(r = ${L(r)}\\), rejecting \\(-${L(r)}\\)`, `B1 (1 mark) for \\(a = ${L(a)}\\)`],
          explanation: `\\(a = ${L(Sinf)}(1 - r)\\), and \\(a(1 + r) = ${L(S2)}\\), so \\(${L(Sinf)}(1 - r^{2}) = ${L(S2)}\\) and \\(r^{2} = ${L(rr)}\\). The terms are all positive, so \\(r = ${L(r)}\\), and \\(a = ${L(Sinf)} \\times \\left(1 - ${L(r)}\\right) = ${L(a)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-geometric-infinity",
  subject: "ial-maths",
  paper: 2,
  topic: "geometric-series",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GS1: sum to infinity",
  ...pattern
});
