// IG2: find f(x) from f′(x) and a point on the curve (pattern catalogue: integration.md).
// Spec: 1O Integration; finding the constant.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, sub, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { evalAt, integrate, termsL, termsV, tidy, type Term } from "../../../lib/calculus";

/**
 * easy: polynomial f′(x), a point with integer x.
 * medium: f′ with roots, a point at a square x.
 * hard: f′(x) = a x² + k x + b; the tangent at x = r has gradient m (find k), then f from a point.
 */
type Params = { a: number; b: number; k: number; x0: number; y0: number; r: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(4) * (difficulty === "medium" ? 3 : 3), b: rng.int(-9, 9), k: nz(5) * 2, x0: difficulty === "medium" ? rng.pick([1, 4, 9]) : rng.int(-3, 3), y0: rng.int(-20, 20), r: rng.int(-3, 3) };
  },
  accept: (v, difficulty) => v.x0 !== 0 && (difficulty !== "hard" || v.r !== 0),
  build(v, difficulty) {
    const T = (k: number, n: number | [number, number]): Term => [Q(k), typeof n === "number" ? Q(n) : n];
    const fp: Term[] = difficulty === "medium" ? [T(v.a, [1, 2]), T(v.k, [-1, 2]), T(v.b, 0)] : [T(v.a, 2), T(v.k, 1), T(v.b, 0)];
    const F = integrate(fp);
    const at = evalAt(F, Q(v.x0))!;
    const c = sub(Q(v.y0), at);
    const f = tidy([...F, [c, Q(0)]]);
    const fBox = { id: "f", label: "\\(f(x) =\\)", answer: expr(termsV(f)), commonErrors: c[0] === 0 ? [] : [{ match: expr(termsV(F)), feedback: "Use the point to find the constant of integration." }] };
    const fMs = [`M1 A1 (2 marks) for integrating: \\(${termsL(F)} + c\\)`, `M1 A1 (4 in all) for using \\((${v.x0}, ${v.y0})\\): \\(c = ${fracLatex(c[0], c[1])}\\), \\(f(x) = ${termsL(f)}\\)`];
    const fEx = `Integrate: \\(f(x) = ${termsL(F)} + c\\). At \\(x = ${v.x0}\\), \\(f(x) = ${v.y0}\\): \\(${fracLatex(at[0], at[1])} + c = ${v.y0}\\), so \\(c = ${fracLatex(c[0], c[1])}\\) and \\(f(x) = ${termsL(f)}\\).`;
    if (difficulty !== "hard") {
      return {
        stem: `The curve with equation \\(y = f(x)\\)${difficulty === "medium" ? ", \\(x > 0\\)," : ""} passes through the point \\((${v.x0}, ${v.y0})\\), and \\(f'(x) = ${termsL(fp)}\\).`,
        parts: [{ id: "a", label: "", stem: "Find \\(f(x)\\).", boxes: [fBox], rule: { kind: "all", marks: 4 }, markScheme: fMs, explanation: fEx }]
      };
    }
    const m = evalAt(fp, Q(v.r))!;
    const shown = `${v.a}x^{2} + kx ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)}`.replace(/^1x/, "x").replace(/^-1x/, "-x");
    return {
      stem: `The curve with equation \\(y = f(x)\\) passes through the point \\((${v.x0}, ${v.y0})\\). \\(f'(x) = ${shown}\\), where \\(k\\) is a constant. The tangent to the curve at the point where \\(x = ${v.r}\\) has gradient \\(${fracLatex(m[0], m[1])}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(k\\).",
          boxes: [{ id: "k", label: "\\(k =\\)", answer: exactQ(Q(v.k)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 (2 marks) for \\(f'(${v.r}) = ${fracLatex(m[0], m[1])}\\): \\(k = ${v.k}\\)`],
          explanation: `\\(f'(${v.r}) = ${v.a * v.r * v.r} ${v.r < 0 ? "-" : "+"} ${Math.abs(v.r) === 1 ? "" : Math.abs(v.r)}k ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b)} = ${fracLatex(m[0], m[1])}\\), so \\(k = ${v.k}\\).`
        },
        { id: "b", label: "(b)", stem: "Find \\(f(x)\\).", boxes: [fBox], rule: { kind: "all", marks: 4 }, markScheme: fMs, explanation: `With \\(k = ${v.k}\\), \\(f'(x) = ${termsL(fp)}\\). ${fEx}` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-integration-find-f",
  subject: "ial-maths",
  paper: 1,
  topic: "integration",
  specRefs: ["1O"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IG2: f(x) from f′(x) and a point",
  ...neatly(pattern)
});
