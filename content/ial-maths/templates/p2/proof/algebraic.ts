// PF3 + PF4: algebraic proofs asked as structured steps: integers written as 2n + 1 etc., or completing the square (pattern catalogue: proof.md).
// Spec: 2A Proof by deduction.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, polyLatex, polyValue, type Pattern } from "../../../lib/common";

/**
 * easy: the sum of m consecutive odd (or even) numbers is a multiple of D.
 * medium: the difference of the squares of two odd (or even) numbers 2g apart is a multiple of D.
 * hard: (x + p)² > qx − r for all real x, by rearranging and completing the square.
 */
type Params = { m: number; kind: "odd" | "even"; g: number; p: number; q: number; r: number };

const choice = (d: string) => ({
  type: "choice" as const,
  options: [
    { id: "factor-shown", text: `It is ${d} times an integer, for every integer \\(n\\), so the result is proved.` },
    { id: "examples", text: "It works for the first few values of \\(n\\), so the result is proved." },
    { id: "even-only", text: "It is proved only when \\(n\\) is even." }
  ],
  answer: "factor-shown"
});

const pattern: Pattern<Params> = {
  pick(rng) {
    return { m: rng.int(2, 6), kind: rng.pick(["odd", "even"] as const), g: rng.int(1, 4), p: rng.int(-5, 5), q: rng.int(-6, 6), r: rng.int(-6, 9) };
  },
  accept(v, difficulty) {
    if (difficulty !== "hard") return true;
    const b = 2 * v.p - v.q, c = v.p * v.p + v.r;
    return b !== 0 && v.q !== 0 && v.p !== 0 && 4 * c - b * b > 0 && v.r !== 0;
  },
  build(v, difficulty) {
    if (difficulty === "hard") {
      const b = 2 * v.p - v.q, c = v.p * v.p + v.r;
      const a = Q(b, 2), k = Q(4 * c - b * b, 4);
      const rhs = polyLatex([v.q, -v.r]);
      return {
        stem: `Prove that \\((x ${v.p < 0 ? "-" : "+"} ${Math.abs(v.p)})^{2} > ${rhs}\\) for every real number \\(x\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Bring every term to the left-hand side and simplify, then complete the square: write the left-hand side as \\((x + a)^{2} + b\\).",
            boxes: [
              { id: "lhs", label: "Left-hand side, simplified:", answer: expr(polyValue([1, b, c]), ["x"], { form: "expanded" }) },
              { id: "a", label: "\\(a =\\)", answer: exactQ(a) },
              { id: "b", label: "\\(b =\\)", answer: exactQ(k) }
            ],
            rule: { kind: "each", marks: { lhs: 1, a: 1, b: 1 } },
            markScheme: [`M1 (1 mark) for \\(${polyLatex([1, b, c])} > 0\\)`, `M1 A1 (2 marks) for \\(\\left(x ${b < 0 ? "-" : "+"} ${fracLatex(Math.abs(a[0]), a[1])}\\right)^{2} + ${fracLatex(k[0], k[1])}\\)`],
            explanation: `\\(x^{2} ${2 * v.p < 0 ? "-" : "+"} ${Math.abs(2 * v.p)}x + ${v.p * v.p} - (${rhs}) = ${polyLatex([1, b, c])}\\). Completing the square: \\(\\left(x ${b < 0 ? "-" : "+"} ${fracLatex(Math.abs(a[0]), a[1])}\\right)^{2} - ${fracLatex(b * b, 4)} + ${c} = \\left(x ${b < 0 ? "-" : "+"} ${fracLatex(Math.abs(a[0]), a[1])}\\right)^{2} + ${fracLatex(k[0], k[1])}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Which statement completes the proof?",
            boxes: [{ id: "c", label: "Conclusion:", answer: { type: "choice", options: [
              { id: "square-positive", text: `A square is never negative, so the left-hand side is at least \\(${fracLatex(k[0], k[1])}\\), which is positive: the inequality holds for every real \\(x\\).` },
              { id: "discriminant-only", text: "The left-hand side has a minimum, so the inequality holds." },
              { id: "test-values", text: "Substituting \\(x = 0\\) and \\(x = 1\\) makes the inequality true, so it always holds." }
            ], answer: "square-positive" } }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["A1 (1 mark) for: square ≥ 0, so the expression ≥ a positive number, hence > 0 for all x"],
            explanation: `\\(\\left(x ${b < 0 ? "-" : "+"} ${fracLatex(Math.abs(a[0]), a[1])}\\right)^{2} \\ge 0\\), so the left-hand side is at least \\(${fracLatex(k[0], k[1])} > 0\\). A minimum alone isn't enough: it has to be positive.`
          }
        ]
      };
    }
    const odd = v.kind === "odd";
    let sum: number[], D: number, what: string, terms: string;
    if (difficulty === "easy") {
      // m consecutive odd: 2n+1, …, 2n+2m−1 → sum = 2m n + m²; even: 2n, …, 2n + 2(m−1) → 2m n + m(m − 1)
      const m = v.m;
      sum = odd ? [2 * m, m * m] : [2 * m, m * (m - 1)];
      D = odd ? (m % 2 === 0 ? 2 * m : m) : m % 2 === 1 ? 2 * m : m;
      what = `the sum of any ${m} consecutive ${v.kind} numbers is a multiple of ${D}`;
      const first = (i: number) => polyLatex([2, odd ? 2 * i + 1 : 2 * i], "n");
      terms = m <= 3 ? Array.from({ length: m }, (_, i) => first(i)).join(", ") : `${first(0)}, ${first(1)}, \\ldots, ${first(m - 1)}`;
    } else {
      // (2n + s + 2g)² − (2n + s)², s = 1 (odd) or 0 (even) = 4g(2n + s + g) = 8g n + 4g(s + g)
      const s = odd ? 1 : 0, g = v.g;
      sum = [8 * g, 4 * g * (s + g)];
      D = (s + g) % 2 === 0 ? 8 * g : 4 * g;
      what = `the difference between the squares of two ${v.kind} numbers that differ by ${2 * g} is a multiple of ${D}`;
      terms = `${polyLatex([2, s], "n")} \\text{ and } ${polyLatex([2, s + 2 * g], "n")}`;
    }
    const bracket = sum.map((c) => c / D);
    return {
      stem: `Prove that ${what}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write the numbers as \\(${terms}\\), where \\(n\\) is an integer. Simplify ${difficulty === "easy" ? "their sum" : "the difference of their squares (larger minus smaller)"}, and write it as \\(${D} \\times (\\ldots)\\).`,
          boxes: [
            { id: "s", label: difficulty === "easy" ? "Sum, simplified:" : "Difference, simplified:", answer: expr(polyValue(sum, "n"), ["n"], { form: "expanded" }) },
            { id: "f", label: `\\(${D} \\times\\)`, answer: expr(polyValue(bracket, "n"), ["n"]) }
          ],
          rule: { kind: "each", marks: { s: 2, f: 1 } },
          markScheme: ["M1 (on the paper) for writing the numbers algebraically", `M1 A1 (2 marks) for \\(${polyLatex(sum, "n")}\\)`, `A1 (1 mark) for \\(${D}(${polyLatex(bracket, "n")})\\)`],
          explanation: `${difficulty === "easy" ? "Adding" : "Expanding and subtracting"} gives \\(${polyLatex(sum, "n")} = ${D}(${polyLatex(bracket, "n")})\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Which statement completes the proof?",
          boxes: [{ id: "c", label: "Conclusion:", answer: choice(`${D}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`A1 (1 mark) for: \\(${polyLatex(bracket, "n")}\\) is an integer, so the result is ${D} times an integer`],
          explanation: `\\(n\\) is an integer, so \\(${polyLatex(bracket, "n")}\\) is too: the result is \\(${D}\\) times an integer for every \\(n\\). Examples alone never prove a statement about every integer.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-proof-algebraic",
  subject: "ial-maths",
  paper: 2,
  topic: "proof",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PF3 + PF4: algebraic proof (integers, completing the square)",
  ...pattern
});
