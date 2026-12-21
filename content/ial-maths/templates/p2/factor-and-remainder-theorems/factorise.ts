// FR3 + FR4: divide by a known factor, factorise fully, solve or count real roots (pattern catalogue: factor-and-remainder-theorems.md).
// Spec: 2B The factor theorem; algebraic division.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, polyLatex, polyMul, polyValue, type Pattern } from "../../../lib/common";

/**
 * easy: three integer roots; (x − a) given.
 * medium: (2x − r)(x − b)(x − c), with (x − b) given: a fractional root.
 * hard: (x − a)(x² + bx + c) with b² − 4c < 0: exactly one real root.
 */
type Params = { a: number; b: number; c: number; r: number };

const lin = (a: number) => `x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`;

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    if (difficulty === "hard") return { a: nz(4), b: rng.int(-4, 4), c: rng.int(2, 12), r: 0 };
    return { a: nz(5), b: nz(5), c: nz(6), r: rng.pick([-1, 1]) * rng.pick([1, 3, 5]) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.b * v.b - 4 * v.c < 0;
    if (difficulty === "medium") return v.b !== v.c && 2 * v.b !== v.r && 2 * v.c !== v.r;
    return new Set([v.a, v.b, v.c]).size === 3;
  },
  build(v, difficulty) {
    if (difficulty === "hard") {
      const quad = [1, v.b, v.c];
      const f = polyMul([1, -v.a], quad);
      const disc = v.b * v.b - 4 * v.c;
      return {
        stem: `\\(f(x) = ${polyLatex(f)}\\). \\((${lin(v.a)})\\) is a factor of \\(f(x)\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Find the quadratic \\(q(x)\\) for which \\(f(x) = (${lin(v.a)})q(x)\\).`,
            boxes: [{ id: "q", label: "\\(q(x) =\\)", answer: expr(polyValue(quad)) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 (2 marks) for \\(${polyLatex(quad)}\\) (by division or comparing coefficients)`],
            explanation: `Divide \\(f(x)\\) by \\((${lin(v.a)})\\), or write \\(f(x) = (${lin(v.a)})(x^{2} + bx + c)\\) and compare coefficients: the quadratic is \\(${polyLatex(quad)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the discriminant of the quadratic factor, and hence state how many real roots the equation \\(f(x) = 0\\) has.",
            boxes: [
              { id: "d", label: "Discriminant:", answer: { type: "number", value: disc } },
              { id: "n", label: "Number of real roots of \\(f(x) = 0\\):", answer: { type: "number", value: 1 }, commonErrors: [{ match: { type: "number", value: 0 }, feedback: `The quadratic has no real roots, but \\(x = ${v.a}\\) still is one.` }] }
            ],
            rule: { kind: "final", final: "n", marks: 2, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(b^{2} - 4ac = ${v.b * v.b} - ${4 * v.c} = ${disc}\\)`, `A1 (2 in all) for exactly one real root, \\(x = ${v.a}\\), as the discriminant is negative`],
            explanation: `\\(b^{2} - 4ac = ${v.b < 0 ? `(${v.b})` : v.b}^{2} - 4 \\times 1 \\times ${v.c} = ${disc} < 0\\), so the quadratic has no real roots. The only real root of \\(f(x) = 0\\) is \\(x = ${v.a}\\): one real root.`
          }
        ]
      };
    }
    const medium = difficulty === "medium";
    // factors: medium (2x − r)(x − b)(x − c) with (x − b) given; easy (x − a)(x − b)(x − c) with (x − a) given
    const given = medium ? v.b : v.a;
    const others: number[][] = medium ? [[2, -v.r], [1, -v.c]] : [[1, -v.b], [1, -v.c]];
    const quad = polyMul(others[0], others[1]);
    const f = polyMul([1, -given], quad);
    const fact = `(${lin(given)})(${polyLatex(others[0])})(${polyLatex(others[1])})`;
    const factV = `(x - (${given}))*(${polyValue(others[0])})*(${polyValue(others[1])})`;
    const roots = medium ? [Q(v.r, 2), Q(v.b), Q(v.c)] : [Q(v.a), Q(v.b), Q(v.c)];
    return {
      stem: `\\(f(x) = ${polyLatex(f)}\\). \\((${lin(given)})\\) is a factor of \\(f(x)\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Factorise \\(f(x)\\) completely.",
          boxes: [
            { id: "q", label: "\\(f(x) \\div (" + lin(given) + ") =\\)", answer: expr(polyValue(quad)) },
            { id: "f", label: "\\(f(x) =\\)", answer: expr(factV, ["x"], { form: "factorised" }), commonErrors: [{ match: expr(`(x - (${given}))*(${polyValue(quad)})`, ["x"], { form: "factorised" }), feedback: "The quadratic factor factorises further." }] }
          ],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "q", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for the quotient \\(${polyLatex(quad)}\\)`, `M1 A1 (4 in all) for \\(${fact}\\)`],
          explanation: `Dividing by \\((${lin(given)})\\) gives \\(${polyLatex(quad)}\\), which factorises: \\(f(x) = ${fact}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Hence solve \\(f(x) = 0\\).",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map(exactQ) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ft (1 mark) for all three roots`],
          explanation: `Each factor equal to zero: \\(x = ${roots.map((r) => (r[1] === 1 ? `${r[0]}` : `\\frac{${r[0]}}{${r[1]}}`)).join("\\), \\(x = ")}\\).`.replace("\\frac{-", "-\\frac{")
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-factor-remainder-factorise",
  subject: "ial-maths",
  paper: 2,
  topic: "factor-and-remainder-theorems",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FR3 + FR4: divide, factorise fully, solve or count roots",
  ...pattern
});
