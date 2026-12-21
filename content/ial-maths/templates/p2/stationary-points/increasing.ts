// SP2: increasing and decreasing functions (pattern catalogue: stationary-points.md).
// Spec: 2J Increasing and decreasing functions.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { diff, termsL, termsV, type Term } from "../../../lib/calculus";

/**
 * easy: f(x) = x³ + bx² + cx + d with f′ = 3(x − r)(x − s): where f is decreasing.
 * medium: f′ = 6(2x − b)(x − c), a fractional end: where f is increasing.
 * hard: f(x) = x³ + 3m x² + c x + d with c > 3m²: complete the square on f′ to show f is increasing for all x.
 */
type Params = { r: number; s: number; d: number; m: number; c: number };

const ineq = (value: string) => ({ type: "inequality" as const, variable: "x", value });

const pattern: Pattern<Params> = {
  pick(rng) {
    return { r: rng.int(-6, 6), s: rng.int(-6, 6), d: rng.int(-9, 9), m: rng.pick([-1, 1]) * rng.int(1, 4), c: rng.int(1, 60) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.r < v.s && (v.r + v.s) % 2 === 0;
    if (difficulty === "medium") return v.r % 2 !== 0 && 2 * v.s !== v.r;
    return v.c > 3 * v.m * v.m;
  },
  build(v, difficulty) {
    const T = (k: number, n: number): Term => [Q(k), Q(n)];
    if (difficulty === "easy") {
      const f: Term[] = [T(1, 3), [Q(-3 * (v.r + v.s), 2), Q(2)], T(3 * v.r * v.s, 1), T(v.d, 0)];
      return {
        stem: `\\(f(x) = ${termsL(f)}\\)`,
        parts: [{
          id: "a", label: "", stem: "Work out where \\(f\\) is a decreasing function, as an inequality in \\(x\\).",
          boxes: [
            { id: "d", label: "\\(f'(x) =\\)", answer: expr(termsV(diff(f))) },
            { id: "x", label: "Set of values:", answer: ineq(`${v.r} < x < ${v.s}`), commonErrors: [{ match: ineq(`x < ${v.r} or x > ${v.s}`), feedback: "That is where \\(f'(x) > 0\\): \\(f\\) is increasing there." }] }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "d", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(f'(x) = ${termsL(diff(f))}\\)`, `M1 (on the paper) for solving \\(f'(x) = 0\\): \\(x = ${v.r}, ${v.s}\\)`, `M1 A1 (4 in all) for \\(${v.r} < x < ${v.s}\\) (or with \\(\\le\\))`],
          explanation: `\\(f'(x) = ${termsL(diff(f))}\\), which is 0 at \\(x = ${v.r}\\) and \\(x = ${v.s}\\). It is a ∪-shaped quadratic, so \\(f'(x) < 0\\) between the roots: \\(${v.r} < x < ${v.s}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      // f′ = 6(2x − b)(x − c) = 12x² − 6(b + 2c)x + 6bc → f = 4x³ − 3(b + 2c)x² + 6bc x + d
      const b = v.r, c = v.s;
      const f: Term[] = [T(4, 3), T(-3 * (b + 2 * c), 2), T(6 * b * c, 1), T(v.d, 0)];
      const lo = Math.min(b / 2, c), hi = Math.max(b / 2, c);
      const L = (x: number) => (Number.isInteger(x) ? `${x}` : `${x * 2}/2`);
      const LL = (x: number) => (Number.isInteger(x) ? `${x}` : fracLatex(x * 2, 2));
      return {
        stem: `\\(f(x) = ${termsL(f)}\\)`,
        parts: [{
          id: "a", label: "", stem: "Work out where \\(f\\) is an increasing function, as an inequality in \\(x\\).",
          boxes: [
            { id: "d", label: "\\(f'(x) =\\)", answer: expr(termsV(diff(f))) },
            { id: "x", label: "Set of values:", answer: ineq(`x < ${L(lo)} or x > ${L(hi)}`), commonErrors: [{ match: ineq(`${L(lo)} < x < ${L(hi)}`), feedback: "Between the roots \\(f'(x) < 0\\), so \\(f\\) is decreasing there." }] }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "d", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(f'(x) = ${termsL(diff(f))}\\)`, `M1 (on the paper) for the roots \\(x = ${LL(lo)}, ${LL(hi)}\\)`, `M1 A1 (4 in all) for \\(x < ${LL(lo)}\\) or \\(x > ${LL(hi)}\\)`],
          explanation: `\\(f'(x) = ${termsL(diff(f))} = 6(2x ${b < 0 ? "+" : "-"} ${Math.abs(b)})(x ${c < 0 ? "+" : "-"} ${Math.abs(c)})\\), which is 0 at \\(x = ${LL(b / 2)}\\) and \\(x = ${c}\\). \\(f'(x) > 0\\) outside the roots: \\(x < ${LL(lo)}\\) or \\(x > ${LL(hi)}\\).`.replace(/x - 0\)/g, "x)")
        }]
      };
    }
    const m = v.m, c = v.c;
    const f: Term[] = [T(1, 3), T(3 * m, 2), T(c, 1), T(v.d, 0)];
    const k = c - 3 * m * m;
    const conclude: ChoiceSpec = {
      type: "choice",
      fixedOrder: true,
      options: [
        { id: "always-positive", text: `f'(x) is at least ${k}, which is positive, so f is increasing for all x` },
        { id: "positive-at-zero", text: `f'(0) = ${c} is positive, so f is increasing for all x` },
        { id: "has-minimum", text: "f'(x) has a minimum, so f is increasing for all x" }
      ],
      answer: "always-positive"
    };
    return {
      stem: `\\(f(x) = ${termsL(f)}\\)`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Write \\(f'(x)\\) in the form \\(3(x + a)^{2} + b\\).",
          boxes: [
            { id: "a", label: "\\(a =\\)", answer: { type: "number", value: m } },
            { id: "b", label: "\\(b =\\)", answer: { type: "number", value: k } }
          ],
          rule: { kind: "each", marks: { a: 1, b: 2 } },
          markScheme: [`M1 (on the paper) for \\(f'(x) = 3x^{2} ${6 * m < 0 ? "-" : "+"} ${Math.abs(6 * m)}x + ${c}\\)`, `B1 (1 mark) for \\(a = ${m}\\)`, `M1 A1 (2 marks) for \\(b = ${c} - ${3 * m * m} = ${k}\\)`],
          explanation: `\\(f'(x) = 3x^{2} ${6 * m < 0 ? "-" : "+"} ${Math.abs(6 * m)}x + ${c} = 3(x^{2} ${2 * m < 0 ? "-" : "+"} ${Math.abs(2 * m)}x) + ${c} = 3(x ${m < 0 ? "-" : "+"} ${Math.abs(m)})^{2} - ${3 * m * m} + ${c} = 3(x ${m < 0 ? "-" : "+"} ${Math.abs(m)})^{2} + ${k}\\).`.replace(/\+ 1x|- 1x/g, (s) => s.replace("1x", "x"))
        },
        {
          id: "b", label: "(b)", stem: "Which statement shows that \\(f(x)\\) is an increasing function?",
          boxes: [{ id: "c", label: "Conclusion:", answer: conclude }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`A1 (1 mark) for: \\(3(x ${m < 0 ? "-" : "+"} ${Math.abs(m)})^{2} \\ge 0\\), so \\(f'(x) \\ge ${k} > 0\\) for all \\(x\\)`],
          explanation: `A square is never negative, so \\(f'(x) \\ge ${k} > 0\\) for every \\(x\\): \\(f\\) is increasing everywhere. One positive value, or having a minimum, doesn't show that.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-stationary-points-increasing",
  subject: "ial-maths",
  paper: 2,
  topic: "stationary-points",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP2: increasing and decreasing functions",
  ...pattern
});
