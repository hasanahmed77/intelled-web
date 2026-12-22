// FN3: composite functions and equations with them (pattern catalogue: functions.md).
// Spec: 3B Composite functions.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy: f(x) = ax + b, g(x) = x² + c: fg(p) and gf(p).
 * medium: f(x) = ax + b, g(x) = k/(x + c): gf(x) as one fraction, then x with gf(x) = m.
 * hard: f(x) = x² + c, g(x) = ax + b: solve fg(x) = gf(x) (a quadratic) for x.
 */
type Params = { a: number; b: number; c: number; p: number; k: number; r: number };

const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(4), b: nz(7), c: nz(6), p: nz(5), k: nz(9), r: nz(5) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return Math.abs(v.a) > 1;
    if (difficulty === "medium") {
      const g = (x: number, y: number): number => (y === 0 ? Math.abs(x) : g(y, x % y));
      return v.a * v.r + v.b + v.c !== 0 && v.b + v.c !== 0 && Math.abs(v.a) > 1 && g(g(v.k, v.a), v.b + v.c) === 1;
    }
    // fg = (ax + b)² + c, gf = a(x² + c) + b. Difference: (a² − a)x² + 2abx + b² + c − ac − b = 0 with a ≠ 0, 1
    const A = v.a * v.a - v.a, B = 2 * v.a * v.b, C = v.b * v.b + v.c - v.a * v.c - v.b;
    const disc = B * B - 4 * A * C;
    return A !== 0 && disc > 0 && Number.isInteger(Math.sqrt(disc));
  },
  build(v, difficulty) {
    const fL = polyLatex([v.a, v.b]);
    if (difficulty === "easy") {
      const f = (x: number) => v.a * x + v.b, g = (x: number) => x * x + v.c;
      return {
        stem: `\\(f(x) = ${fL}\\) and \\(g(x) = ${polyLatex([1, 0, v.c])}\\), for all real \\(x\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Find \\(fg(${v.p})\\).`,
            boxes: [{ id: "v", label: "", answer: { type: "number", value: f(g(v.p)) }, commonErrors: f(g(v.p)) === g(f(v.p)) ? [] : [{ match: { type: "number", value: g(f(v.p)) }, feedback: "\\(fg(x)\\) means do \\(g\\) first, then \\(f\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(g(${v.p}) = ${g(v.p)}\\)`, `A1 (2 marks) for \\(f(${g(v.p)}) = ${f(g(v.p))}\\)`],
            explanation: `\\(fg(${v.p}) = f(g(${v.p})) = f(${g(v.p)}) = ${f(g(v.p))}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find \\(gf(${v.p})\\).`,
            boxes: [{ id: "v", label: "", answer: { type: "number", value: g(f(v.p)) } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(f(${v.p}) = ${f(v.p)}\\)`, `A1 (2 marks) for \\(g(${f(v.p)}) = ${g(f(v.p))}\\)`],
            explanation: `\\(gf(${v.p}) = g(f(${v.p})) = g(${f(v.p)}) = ${g(f(v.p))}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // gf(x) = k/(ax + b + c); gf(x) = m at x = r: m = k/(a r + b + c)
      const den = [v.a, v.b + v.c];
      const m = Q(v.k, v.a * v.r + v.b + v.c);
      const mL = m[1] === 1 ? `${m[0]}` : `\\frac{${m[0]}}{${m[1]}}`.replace("\\frac{-", "-\\frac{");
      return {
        stem: `\\(f(x) = ${fL}\\), \\(x \\in \\mathbb{R}\\), and \\(g(x) = \\frac{${v.k}}{${polyLatex([1, v.c])}}\\), \\(x \\ne ${-v.c}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find \\(gf(x)\\), giving your answer as a single fraction.",
            boxes: [{ id: "e", label: "\\(gf(x) =\\)", answer: expr(`${v.k}/(${polyLatex(den).replace(/\{|\}/g, "")})`, ["x"], { form: "fraction" }) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(\\frac{${v.k}}{(${fL}) ${sg(v.c)}}\\)`, `A1 (2 marks) for \\(\\frac{${v.k}}{${polyLatex(den)}}\\)`],
            explanation: `\\(gf(x) = g(${fL}) = \\frac{${v.k}}{${fL} ${sg(v.c)}} = \\frac{${v.k}}{${polyLatex(den)}}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Solve \\(gf(x) = ${mL}\\).`,
            boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(Q(v.r)) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(${polyLatex(den)} = ${v.a * v.r + v.b + v.c}\\)`, `A1 (2 marks) for \\(x = ${v.r}\\)`],
            explanation: `\\(\\frac{${v.k}}{${polyLatex(den)}} = ${mL}\\) gives \\(${polyLatex(den)} = ${v.k} \\div ${mL.startsWith("-") ? `\\left(${mL}\\right)` : mL} = ${v.a * v.r + v.b + v.c}\\), so \\(x = ${v.r}\\).`
          }
        ]
      };
    }
    const A = v.a * v.a - v.a, B = 2 * v.a * v.b, C = v.b * v.b + v.c - v.a * v.c - v.b;
    const disc = Math.sqrt(B * B - 4 * A * C);
    const roots = [Q(-B - disc, 2 * A), Q(-B + disc, 2 * A)];
    return {
      stem: `\\(f(x) = ${polyLatex([1, 0, v.c])}\\) and \\(g(x) = ${fL}\\), for all real \\(x\\).`,
      parts: [{
        id: "a", label: "", stem: "Solve the equation \\(fg(x) = gf(x)\\).",
        boxes: [
          { id: "q", label: "A quadratic equation in \\(x\\):", answer: { type: "equation", value: `${A}*x^2 + ${B}*x + ${C} = 0`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map(exactQ) } }
        ],
        rule: { kind: "final", final: "x", marks: 5, method: [{ box: "q", marks: 3 }] },
        markScheme: [`M1 (on the paper) for \\(fg(x) = (${fL})^{2} ${sg(v.c)}\\) and \\(gf(x) = ${v.a}(x^{2} ${sg(v.c)}) ${sg(v.b)}\\)`, `M1 A1 (3 marks) for \\(${polyLatex([A, B, C])} = 0\\)`, `M1 A1 (5 in all) for both values of \\(x\\)`],
        explanation: `\\(fg(x) = (${fL})^{2} ${sg(v.c)} = ${polyLatex([v.a * v.a, 2 * v.a * v.b, v.b * v.b + v.c])}\\) and \\(gf(x) = ${polyLatex([v.a, 0, v.a * v.c + v.b])}\\). Setting them equal: \\(${polyLatex([A, B, C])} = 0\\), which gives \\(x = ${roots.map((r) => (r[1] === 1 ? `${r[0]}` : `\\frac{${r[0]}}{${r[1]}}`.replace("\\frac{-", "-\\frac{"))).join("\\) or \\(x = ")}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-functions-composite",
  subject: "ial-maths",
  paper: 3,
  topic: "functions",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FN3: composites and equations",
  ...pattern
});
