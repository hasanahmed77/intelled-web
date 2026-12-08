// FT1 + FT2: show that a linear expression is a factor of a cubic, then find the quadratic factor
// (pattern catalogue: factor-theorem.md; May 2026 P1R Q20, the division step of Nov 2024 P1 Q23).
// (a) M1 the value substituted, A1 f(value) = 0. (b) M1 A1 for Q(x) (both for the correct quadratic).
// Easy: monic, factor (x − k). Medium: leading coefficient 2 or 3, factor (x − k).
// Hard: the factor is (ax + b), so the value substituted is a fraction.
import { defineTemplate } from "@/features/content/template";
import { gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { linLatex, showFactorPart, type Lin } from "../../../lib/cubics";

type Params = { g: Lin; q: Poly };

export default defineTemplate<Params>({
  id: "mb1-factor-theorem-quadratic-factor",
  subject: "maths-b",
  paper: 1,
  topic: "factor-theorem",
  specRefs: ["3D", "3E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FT1 + FT2: show a factor with the factor theorem, then find the quadratic factor",
  pick: (rng, difficulty) => {
    const a = difficulty === "hard" ? rng.pick([2, 3]) : 1;
    const A = difficulty === "easy" ? 1 : difficulty === "medium" ? rng.pick([2, 3]) : rng.pick([1, 2]);
    return { g: [a, rng.int(-7, 7)], q: [A, rng.int(-8, 8), rng.int(-9, 9)] };
  },
  accept: ({ g, q }) => {
    const [a, b] = g;
    if (b === 0 || gcd(a, b) !== 1 || q[1] === 0 || q[2] === 0) return false;
    return mul(g, q).every((c) => c !== 0 && Math.abs(c) <= 70);
  },
  build: ({ g, q }) => {
    const f = mul(g, q);
    const qL = polyLatex(q);
    return {
      stem: `\\(f(x) = ${polyLatex(f)}\\)`,
      parts: [
        showFactorPart("f", f, g),
        {
          id: "b",
          label: "(b)",
          stem: `\\(f(x)\\) can be written as \\(${linLatex(g)}Q(x)\\), with \\(Q(x)\\) a quadratic. Work out \\(Q(x)\\).`,
          boxes: [{ id: "ans", label: "\\(Q(x) =\\)", answer: { type: "expression", value: polyValue(q), variables: ["x"], form: "expanded" } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 for \\(Q(x) = ${qL}\\) (both marks for the correct quadratic)`],
          explanation:
            `Divide \\(${polyLatex(f)}\\) by \\(${linLatex(g)}\\), or compare coefficients in \\(${polyLatex(f)} = ${linLatex(g)}(Ax^{2} + Bx + C)\\):\n` +
            `the \\(x^{3}\\) terms give \\(A = ${q[0]}\\), the constant terms give \\(C = ${q[2]}\\), then the \\(x^{2}\\) terms give \\(B = ${q[1]}\\).\n` +
            `So \\(Q(x) = ${qL}\\). Check: \\(${linLatex(g)}(${qL})\\) expands to \\(${polyLatex(f)}\\).`
        }
      ]
    };
  }
});
