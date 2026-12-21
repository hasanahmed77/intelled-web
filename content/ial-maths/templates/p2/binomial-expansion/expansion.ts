// BE1 + BE4: the first terms of (a + bx)ⁿ, then an estimate from them (pattern catalogue: binomial-expansion.md).
// Spec: 2G Binomial expansion of (a + bx)ⁿ for positive integer n.
import { defineTemplate } from "@/features/content/template";
import { Q, add, dp, expr, fracLatex, mul, type Pattern } from "../../../lib/common";

/**
 * easy: (1 + bx)ⁿ, first 3 terms. medium: (a + bx)ⁿ, first 4 terms.
 * hard: (a + bx)ⁿ first 3 terms, then an estimate of a number like 1.98⁷ from them.
 */
type Params = { a: number; b: number; n: number; x: number };

const C = (n: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c; };
const coef = (v: Params, k: number) => C(v.n, k) * v.a ** (v.n - k) * v.b ** k;
const termsL = (cs: number[]) => cs.map((c, k) => {
  const body = k === 0 ? "" : k === 1 ? "x" : `x^{${k}}`;
  const mag = Math.abs(c) === 1 && k > 0 ? "" : `${Math.abs(c)}`;
  return k === 0 ? `${c}` : ` ${c < 0 ? "-" : "+"} ${mag}${body}`;
}).join("");

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const b = rng.pick([-1, 1]) * rng.int(1, 5);
    if (difficulty === "easy") return { a: 1, b, n: rng.int(5, 10), x: 0 };
    if (difficulty === "medium") return { a: rng.int(2, 3), b, n: rng.int(4, 7), x: 0 };
    return { a: rng.pick([1, 2]), b: rng.pick([-1, 1]), n: rng.int(5, 8), x: rng.pick([1, 2, 3, 5]) };
  },
  accept: (v, difficulty) => {
    const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
    return (difficulty !== "easy" || Math.abs(v.b) > 1) && g(v.a, v.b) === 1;
  },
  build(v, difficulty) {
    const k = difficulty === "medium" ? 4 : 3;
    const cs = Array.from({ length: k }, (_, i) => coef(v, i));
    const bL = `${v.b < 0 ? "-" : "+"} ${Math.abs(v.b) === 1 ? "" : Math.abs(v.b)}x`;
    const base = `(${v.a} ${bL})^{${v.n}}`;
    const exp = cs.map((c, i) => `${c}*x^${i}`).join(" + ");
    const work = cs.map((_, i) => `\\binom{${v.n}}{${i}}(${v.a})^{${v.n - i}}(${v.b === 1 ? "" : v.b === -1 ? "-" : v.b}x)^{${i}}`).slice(1).join(" + ");
    const partA = {
      id: "a",
      label: "(a)",
      stem: `Expand \\(${base}\\) up to and including the \\(x^{${k - 1}}\\) term, with the terms in ascending powers of \\(x\\), each fully simplified.`,
      boxes: [{ id: "e", label: "Expansion:", answer: expr(exp, ["x"], { form: "expanded" }), commonErrors: Math.abs(v.b) === 1 ? [] : [{ match: expr(Array.from({ length: k }, (_, i) => `${C(v.n, i) * v.a ** (v.n - i) * v.b}*x^${i}`).join(" + ").replace(/^[^*]+\*x\^0/, `${v.a ** v.n}*x^0`), ["x"], { form: "expanded" }), feedback: `The power applies to the whole of \\(${v.b}x\\): \\((${v.b}x)^{2} = ${v.b * v.b}x^{2}\\).` }] }],
      rule: { kind: "all" as const, marks: k === 4 ? 4 : 3 },
      markScheme: [`M1 (on the paper) for the binomial coefficients with the right powers`, `B1 (on the paper) for the first term \\(${cs[0]}\\)`, `A1 A1 (${k === 4 ? 4 : 3} marks) for \\(${termsL(cs)}\\)`],
      explanation: `\\(${base} = ${v.a}^{${v.n}} + ${work} + \\ldots = ${termsL(cs)} + \\ldots\\)`.replace(/\(1\)\^\{\d+\}/g, "")
    };
    if (difficulty !== "hard") return { stem: "", parts: [partA] };
    // estimate (a + b·x0)^n with x0 = x/100
    const x0 = Q(v.x, 100);
    const est = cs.reduce<[number, number]>((s, c, i) => add(s, mul(Q(c), [x0[0] ** i, x0[1] ** i])), Q(0));
    const target = v.a + (v.b * v.x) / 100;
    return {
      stem: "",
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem: `Use your expansion with a suitable value of \\(x\\) to estimate \\(${target.toFixed(2)}^{${v.n}}\\), to 4 decimal places.`,
          boxes: [
            { id: "x", label: "Value of \\(x\\):", answer: { type: "exact", value: `${v.x}/100` } },
            { id: "est", label: "Estimate:", answer: dp(est[0] / est[1], 4) }
          ],
          rule: { kind: "each", marks: { x: 1, est: 2 } },
          markScheme: [`B1 (1 mark) for \\(x = ${v.x / 100}\\)`, `M1 A1 (2 marks) for substituting into the three terms: \\(${dp(est[0] / est[1], 4).value}\\)`],
          explanation: `\\(${v.a} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b) === 1 ? "" : Math.abs(v.b)}x = ${target.toFixed(2)}\\) when \\(x = ${v.x / 100}\\). Then \\(${termsL(cs).replace(/x/g, `(${v.x / 100})`)} = ${(est[0] / est[1]).toFixed(6)}\\ldots \\approx ${dp(est[0] / est[1], 4).value}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-binomial-expansion",
  subject: "ial-maths",
  paper: 2,
  topic: "binomial-expansion",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BE1 + BE4: first terms, then an estimate",
  ...pattern
});
