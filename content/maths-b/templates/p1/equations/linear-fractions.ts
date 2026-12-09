// EQ2: linear equations with fractions (pattern catalogue: equations.md; Nov 2024 P1 Q5,
// May 2025 P1 Q12).
// Easy: (ax + b)/m = k, M1 A1 (both marks for the solution).
// Medium: (ax + b)/m + (cx + d)/n = k. Hard: the same with a minus, so the second numerator needs a
// bracket. Medium and Hard: M2 for L × the left-hand side expanded (working box: multiplying every
// term by the common denominator, then expanding), A1 the solution.
import { defineTemplate } from "@/features/content/template";
import { add, gcd, polyLatex, polyValue } from "../../../lib/algebra";
import { solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { m: number; n: number; a: number; b: number; c: number; d: number; k: number };

const lcm = (x: number, y: number) => (x * y) / gcd(x, y);
const frac = (top: string, bottom: number) => `\\frac{${top}}{${bottom}}`;

export default defineTemplate<Params>({
  id: "mb1-equations-linear-fractions",
  subject: "maths-b",
  paper: 1,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ2: solve a linear equation with fractions",
  pick: (rng) => ({
    m: rng.int(2, 6),
    n: rng.int(2, 6),
    a: rng.int(1, 5),
    b: rng.int(-9, 9),
    c: rng.int(1, 4),
    d: rng.int(-9, 9),
    k: rng.int(-4, 9)
  }),
  accept: ({ m, n, a, b, c, d, k }, difficulty) => {
    if (b === 0 || d === 0 || k === 0 || gcd(a, Math.abs(b)) !== 1) return false;
    if (difficulty === "easy") return a > 1 && (m * k - b) % a === 0 && m * k - b !== 0;
    if (m === n || m % n === 0 || n % m === 0 || gcd(c, Math.abs(d)) !== 1) return false;
    const L = lcm(m, n);
    const sign = difficulty === "hard" ? -1 : 1;
    const lhs = add([(L / m) * a, (L / m) * b], [(L / n) * c, (L / n) * d], sign);
    if (lhs[0] === 0 || L * k - lhs[1] === 0) return false;
    const g = gcd(L * k - lhs[1], lhs[0]);
    return Math.abs(lhs[0]) / g <= 9 && L <= 20;
  },
  build: ({ m, n, a, b, c, d, k }, difficulty) => {
    const top1 = polyLatex([a, b]);
    if (difficulty === "easy") {
      const p = m * k - b;
      return {
        stem: `Solve \\(${frac(top1, m)} = ${k}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              {
                id: "ans",
                label: "\\(x =\\)",
                answer: solutionSpec(p, a),
                commonErrors: (k - b) * m !== p ? [{ match: solutionSpec((k - b) * m, a), feedback: `Multiply both sides by ${m} first: \\(${top1} = ${m * k}\\). The whole numerator is divided by ${m}.` }] : undefined
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 A1 for \\(x = ${solutionLatex(p, a)}\\) (both marks for the correct solution)`],
            explanation: `Multiply both sides by ${m}: \\(${top1} = ${m * k}\\)\n\\(${a === 1 ? "" : a}x = ${p}\\)\n\\(x = ${solutionLatex(p, a)}\\)`
          }
        ]
      };
    }
    const L = lcm(m, n);
    const sign = difficulty === "hard" ? -1 : 1;
    const op = sign < 0 ? "-" : "+";
    const top2 = polyLatex([c, d]);
    const lhs = add([(L / m) * a, (L / m) * b], [(L / n) * c, (L / n) * d], sign);
    const p = L * k - lhs[1];
    const q = lhs[0];
    const slip = add([(L / m) * a, (L / m) * b], [-(L / n) * c, (L / n) * d]);
    const commonErrors =
      sign < 0 && slip[0] !== 0
        ? [
            { match: { type: "expression" as const, value: polyValue(slip), variables: ["x"] }, feedback: `\\(-${L / n === 1 ? "" : L / n}(${top2})\\) changes the sign of both terms: \\(${polyLatex([-(L / n) * c, -(L / n) * d])}\\).` }
          ]
        : undefined;
    const fracWork = `${L / m === 1 ? "" : L / m}(${top1}) ${op} ${L / n === 1 ? "" : L / n}(${top2})`;
    return {
      stem: `Solve \\(${frac(top1, m)} ${op} ${frac(top2, n)} = ${k}\\)\nShow clear algebraic working.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            {
              id: "lhs",
              label: `Working: multiply the left-hand side by ${L} and simplify`,
              answer: { type: "expression", value: polyValue(lhs), variables: ["x"], form: "expanded" },
              commonErrors
            },
            { id: "ans", label: "\\(x =\\)", answer: solutionSpec(p, q) }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "lhs", marks: 2 }] },
          markScheme: [
            `M1 for multiplying every term by ${L}: \\(${fracWork} = ${L * k}\\)`,
            `M1 for expanding and simplifying: \\(${polyLatex(lhs)} = ${L * k}\\)`,
            `A1 for \\(x = ${solutionLatex(p, q)}\\)`
          ],
          explanation:
            `Multiply every term by ${L}: \\(${fracWork} = ${L * k}\\)\n` +
            `Expand and simplify: \\(${polyLatex(lhs)} = ${L * k}\\)\n` +
            `\\(${polyLatex([q, 0])} = ${p}\\), so \\(x = ${solutionLatex(p, q)}\\)`
        }
      ]
    };
  }
});
