// DF4: the second derivative, and constants from a gradient or a tangent (pattern catalogue: differentiation.md).
// Spec: 1M Differentiation; second derivatives.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { diff, evalAt, termsL, termsV, type Term } from "../../../lib/calculus";

/**
 * easy: f″(x) of a polynomial with a negative power, and f″(p).
 * medium: f(x) = x³ + kx² + bx + c with f′(p) = m: find k, then f″(p).
 * hard: y = a x^{3/2} + kx + c with tangent y = mx + d at x = s² : find k and c.
 */
type Params = { a: number; b: number; c: number; k: number; p: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(5), b: rng.int(-9, 9), c: rng.int(-9, 9), k: nz(6), p: difficulty === "hard" ? rng.pick([1, 4, 9]) : rng.pick([-2, -1, 1, 2, 3]) };
  },
  accept: (v, difficulty) => difficulty !== "hard" || v.a % 2 === 0 || v.p !== 1,
  build(v, difficulty) {
    const T = (k: number, n: number | [number, number]): Term => [Q(k), typeof n === "number" ? Q(n) : n];
    if (difficulty === "easy") {
      const f: Term[] = [T(v.a, 3), T(v.b, 2), T(v.k, -1)];
      const f1 = diff(f), f2 = diff(f1);
      const val = evalAt(f2, Q(v.p))!;
      return {
        stem: `\\(f(x) = ${termsL(f)}\\), \\(x \\ne 0\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find \\(f''(x)\\).",
            boxes: [
              { id: "f1", label: "\\(f'(x) =\\)", answer: expr(termsV(f1)) },
              { id: "f2", label: "\\(f''(x) =\\)", answer: expr(termsV(f2)) }
            ],
            rule: { kind: "final", final: "f2", marks: 3, method: [{ box: "f1", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(f'(x) = ${termsL(f1)}\\)`, `A1 (3 in all) for \\(f''(x) = ${termsL(f2)}\\)`],
            explanation: `\\(f'(x) = ${termsL(f1)}\\). Differentiate again: \\(f''(x) = ${termsL(f2)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find \\(f''(${v.p})\\).`,
            boxes: [{ id: "v", label: `\\(f''(${v.p}) =\\)`, answer: exactQ(val) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(${fracLatex(val[0], val[1])}\\)`],
            explanation: `\\(f''(${v.p}) = ${fracLatex(val[0], val[1])}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const f1: Term[] = [T(3, 2), T(2 * v.k, 1), T(v.b, 0)];
      const m = evalAt(f1, Q(v.p))!;
      const f2v = 6 * v.p + 2 * v.k;
      const rest: Term[] = [T(v.b, 1), T(v.c, 0)];
      const restL = termsL(rest);
      return {
        stem: `\\(f(x) = x^{3} + kx^{2} ${restL.startsWith("-") ? restL.replace("-", "- ") : `+ ${restL}`}\\), where \\(k\\) is a constant. The tangent to \\(y = f(x)\\) at the point where \\(x = ${v.p}\\) has gradient \\(${fracLatex(m[0], m[1])}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the value of \\(k\\).",
            boxes: [{ id: "k", label: "\\(k =\\)", answer: exactQ(Q(v.k)) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(f'(x) = 3x^{2} + 2kx ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}\\)`, `M1 A1 (3 marks) for \\(f'(${v.p}) = ${fracLatex(m[0], m[1])}\\) giving \\(k = ${v.k}\\)`],
            explanation: `\\(f'(x) = 3x^{2} + 2kx ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}\\). \\(f'(${v.p}) = ${3 * v.p * v.p} ${2 * v.p < 0 ? "-" : "+"} ${Math.abs(2 * v.p)}k ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)} = ${fracLatex(m[0], m[1])}\\), so \\(k = ${v.k}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find \\(f''(${v.p})\\).`,
            boxes: [{ id: "v", label: `\\(f''(${v.p}) =\\)`, answer: exactQ(Q(f2v)), ft: { kind: "expression", value: `${6 * v.p} + 2*k`, inputs: { k: "a/k" } } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 ft (2 marks) for \\(f''(x) = 6x + 2k\\), \\(f''(${v.p}) = ${f2v}\\)`],
            explanation: `\\(f''(x) = 6x + 2k = 6x ${2 * v.k < 0 ? "-" : "+"} ${Math.abs(2 * v.k)}\\), so \\(f''(${v.p}) = ${f2v}\\).`
          }
        ]
      };
    }
    // y = a x^{3/2} + k x + c, tangent at x = p (a perfect square) is y = m x + d
    const s = Math.sqrt(v.p);
    const m = Q(3 * v.a * s + 2 * v.k, 2);
    const yP = v.a * s * s * s + v.k * v.p + v.c;
    // d = yP − m p
    const d = Q(2 * yP - m[0] * v.p * (2 / m[1]), 2);
    const mL = fracLatex(m[0], m[1]);
    const lineL = `y = ${m[0] === m[1] ? "" : m[0] === -m[1] ? "-" : mL}x${d[0] === 0 ? "" : ` ${d[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(d[0]), d[1])}`}`;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${v.a === 1 ? "" : v.a === -1 ? "-" : v.a}x^{\\frac{3}{2}} + px + q\\), \\(x > 0\\), where \\(p\\) and \\(q\\) are constants. The tangent to \\(C\\) at the point where \\(x = ${v.p}\\) has equation \\(${lineL}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: exactQ(Q(v.k)) },
            { id: "q", label: "\\(q =\\)", answer: exactQ(Q(v.c)) }
          ],
          rule: { kind: "each", marks: { p: 3, q: 2 } },
          markScheme: [`M1 (on the paper) for \\(\\frac{dy}{dx} = ${fracLatex(3 * v.a, 2)}x^{\\frac{1}{2}} + p\\)`, `M1 A1 (3 marks) for \\(${fracLatex(3 * v.a * s, 2)} + p = ${mL}\\), \\(p = ${v.k}\\)`, `M1 A1 (2 marks) for using the point \\((${v.p}, ${yP})\\) on the tangent: \\(q = ${v.c}\\)`],
          explanation: `\\(\\frac{dy}{dx} = ${fracLatex(3 * v.a, 2)}\\sqrt{x} + p\\). At \\(x = ${v.p}\\) it equals the tangent's gradient: \\(${fracLatex(3 * v.a * s, 2)} + p = ${mL}\\), so \\(p = ${v.k}\\). On the tangent, at \\(x = ${v.p}\\): \\(y = ${yP}\\). On the curve: \\(${v.a * s * s * s} ${v.k * v.p < 0 ? "-" : "+"} ${Math.abs(v.k * v.p)} + q = ${yP}\\), so \\(q = ${v.c}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-differentiation-second-derivative",
  subject: "ial-maths",
  paper: 1,
  topic: "differentiation",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DF4: second derivative and constants from a tangent",
  ...neatly(pattern)
});
