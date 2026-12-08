// AF4: multiply or divide algebraic fractions, and combine a bracket first (pattern catalogue:
// algebraic-fractions.md; Nov 2025 P1 Q24, Nov 2026 P1 Q17).
// Easy: a fraction times a number fraction with a common factor to cancel (M1 factorise, A1).
// Medium: quadratic over quadratic, times or divided by a linear fraction (M1 M1 factorising, A1).
// Hard: (A/(x + p) + x/(ax + b)) × (ax + b)/(x − ρ), where the bracket's numerator factorises with
// (x − ρ): M1 the bracket's numerator, M1 it factorised, then M1 A1 for multiplying and cancelling
// (marked on the final answer).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { anySpec, bracketsLatex, bracketsValue, fractionSpec } from "../../../lib/fractions-algebra";

type Params = { letter: number; A: number; a: number; b: number; p: number; q: number; r: number; s: number; divide: number };

const LETTERS = ["x", "y", "n", "t", "w"];
const factorised = (value: string, x: string): ExpressionSpec => ({ type: "expression", value, variables: [x], form: "factorised" });
const frac = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;

/** Hard: the bracket's numerator x² + (Aa + p)x + Ab and its integer roots ρ (cancels) and σ. */
function hardParts({ A, a, b, p }: Params) {
  const B = A * a + p;
  const C = A * b;
  const disc = B * B - 4 * C;
  if (disc <= 0) return null;
  const root = Math.sqrt(disc);
  if (!Number.isInteger(root) || (B + root) % 2 !== 0) return null;
  const [r1, r2] = [(-B + root) / 2, (-B - root) / 2];
  // ρ must not be a zero of the other denominators; pick the root that isn't −p
  const bad = (z: number) => z === -p || a * z + b === 0;
  if (bad(r1) || bad(r2)) return null;
  return { N: [1, B, C] as Poly, rho: r1, sigma: r2 };
}

export default defineTemplate<Params>({
  id: "mb1-algebraic-fractions-combine",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF4: multiply or divide algebraic fractions; combine a bracket first",
  pick: (rng) => ({
    letter: rng.int(0, LETTERS.length - 1),
    A: rng.int(1, 6),
    a: rng.int(1, 3),
    b: rng.int(-6, 6),
    p: rng.int(-6, 6),
    q: rng.int(-6, 6),
    r: rng.int(-6, 6),
    s: rng.int(-6, 6),
    divide: rng.int(0, 1)
  }),
  accept: (params, difficulty) => {
    const { A, a, b, p, q, r, s } = params;
    if (p === 0) return false;
    if (difficulty === "easy") return q !== 0 && p !== q && A >= 2 && a + 1 !== A && gcd(A, a + 1) === 1;
    if (difficulty === "medium") return [q, r, s].every((v) => v !== 0) && new Set([p, q, r, s]).size === 4;
    if (b === 0 || (a > 1 && gcd(a, Math.abs(b)) !== 1) || (a === 1 && b === p)) return false;
    if (A === 3 && p === 2 && a === 3 && b === -4) return false; // not Pearson's numbers
    const h = hardParts(params);
    return !!h && h.rho !== h.sigma && h.rho !== 0 && h.sigma !== 0;
  },
  build: (params, difficulty) => {
    const { letter, A, a, b, p, q, r, s, divide } = params;
    const x = LETTERS[letter];
    const L = (k: number) => polyLatex([1, k], x);

    if (difficulty === "easy") {
      // (x + p)(x + q)/(kA) × A/(x + q) = (x + p)/k
      const k = a + 1; // 2..4, the number under the first fraction's quadratic
      const top = mul([1, p], [1, q]);
      const kk = k * A; // first denominator
      const ansTop = `${polyValue([1, p], x)}`;
      return {
        stem: `Simplify fully \\(${frac(polyLatex(top, x), String(kk))} \\times ${frac(String(A), L(q))}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "fact", label: `Working: \\(${polyLatex(top, x)}\\) factorised`, answer: factorised(bracketsValue([[1, p], [1, q]], x), x) },
              { id: "ans", answer: fractionSpec(`(${ansTop})/${k}`, x) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "fact", marks: 1 }] },
            markScheme: [`M1 for \\(${bracketsLatex([[1, p], [1, q]], x)}\\)`, `A1 for \\(${frac(L(p), String(k))}\\)`],
            explanation:
              `Factorise: \\(${polyLatex(top, x)} = ${bracketsLatex([[1, p], [1, q]], x)}\\).\n` +
              `Multiply: \\(${frac(`${A}${bracketsLatex([[1, p], [1, q]], x)}`, `${kk}(${L(q)})`)}\\). Cancel \\((${L(q)})\\) and ${A}: \\(${frac(L(p), String(k))}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      // (x + p)(x + q) / ((x + r)(x + s))  ×  (x + r)/(x + p)   [or ÷ (x + p)/(x + r)]  =  (x + q)/(x + s)
      const top = mul([1, p], [1, q]);
      const bottom = mul([1, r], [1, s]);
      const second = divide ? frac(L(p), L(r)) : frac(L(r), L(p));
      const ans = `(${polyValue([1, q], x)})/(${polyValue([1, s], x)})`;
      return {
        stem: `Simplify fully \\(${frac(polyLatex(top, x), polyLatex(bottom, x))} ${divide ? "\\div" : "\\times"} ${second}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "top", label: `Working: \\(${polyLatex(top, x)}\\) factorised`, answer: factorised(bracketsValue([[1, p], [1, q]], x), x) },
              { id: "bottom", label: `Working: \\(${polyLatex(bottom, x)}\\) factorised`, answer: factorised(bracketsValue([[1, r], [1, s]], x), x) },
              {
                id: "ans",
                answer: fractionSpec(ans, x),
                commonErrors: divide ? [{ match: anySpec(`(${polyValue([1, q], x)})*(${polyValue([1, p], x)})^2/((${polyValue([1, s], x)})*(${polyValue([1, r], x)})^2)`, x), feedback: "To divide by a fraction, multiply by its reciprocal (turn it upside down)." }] : []
              }
            ],
            rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "top", marks: 1 }, { box: "bottom", marks: 1 }] },
            markScheme: [`M1 for \\(${bracketsLatex([[1, p], [1, q]], x)}\\)`, `M1 for \\(${bracketsLatex([[1, r], [1, s]], x)}\\)`, `A1 for \\(${frac(L(q), L(s))}\\)`],
            explanation:
              `Factorise: \\(${frac(bracketsLatex([[1, p], [1, q]], x), bracketsLatex([[1, r], [1, s]], x))}\\).\n` +
              (divide ? `Dividing by \\(${second}\\) is multiplying by \\(${frac(L(r), L(p))}\\).\n` : "") +
              `Cancel \\((${L(p)})\\) and \\((${L(r)})\\): \\(${frac(L(q), L(s))}\\).`
          }
        ]
      };
    }

    // hard
    const h = hardParts(params)!;
    const lin = polyLatex([a, b], x);
    const den = `(${L(p)})(${lin})`;
    const working = `${A}(${lin}) + ${x}(${L(p)})`;
    const rhoBracket = L(-h.rho);
    const ansLatex = frac(L(-h.sigma), L(p));
    return {
      stem: `Write \\(\\left(${frac(String(A), L(p))} + ${frac(x, lin)}\\right) \\times ${frac(lin, rhoBracket)}\\) as one fraction, cancelled as far as possible.\nShow each step of your working.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "num", label: `Working: the numerator when the bracket is written over \\(${den}\\)`, answer: anySpec(polyValue(h.N, x), x) },
            { id: "fact", label: "Working: that numerator factorised", answer: factorised(bracketsValue([[1, -h.rho], [1, -h.sigma]], x), x) },
            { id: "ans", answer: fractionSpec(`(${polyValue([1, -h.sigma], x)})/(${polyValue([1, p], x)})`, x) }
          ],
          rule: { kind: "final", final: "ans", marks: 4, method: [{ box: "num", marks: 1 }, { box: "fact", marks: 1 }] },
          markScheme: [
            `M1 for the bracket as one fraction: \\(${frac(working, den)}\\) oe`,
            `M1 for the numerator factorised: \\(${bracketsLatex([[1, -h.rho], [1, -h.sigma]], x)}\\)`,
            `M1 A1 for multiplying and cancelling to \\(${ansLatex}\\) (both marks for the final answer)`
          ],
          explanation:
            `Bracket: \\(${frac(working, den)} = ${frac(polyLatex(h.N, x), den)}\\).\n` +
            `Factorise the numerator: \\(${polyLatex(h.N, x)} = ${bracketsLatex([[1, -h.rho], [1, -h.sigma]], x)}\\).\n` +
            `Multiply by \\(${frac(lin, rhoBracket)}\\) and cancel \\((${lin})\\) and \\((${rhoBracket})\\): \\(${ansLatex}\\).`
        }
      ]
    };
  }
});
