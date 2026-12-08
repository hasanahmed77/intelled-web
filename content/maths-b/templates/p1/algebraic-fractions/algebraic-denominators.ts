// AF3: add or subtract fractions with algebraic denominators (pattern catalogue: algebraic-fractions.md).
// Pearson (May 2025 P2 Q11(a), May 2026 P1R Q19): factorise a quadratic denominator (B1/M1), a correct
// common denominator (M1), A1 in its simplest form, do not isw.
// Easy: A/(x + p) + B/(x + q) (M1 common denominator, M1 numerator, A1).
// Medium: (x + r)/(x + p) − A/(x + q) (same marks). Hard: Ax/(quadratic) + B/(x + p), where the
// quadratic factorises to (x + p)(x + q) and the answer cancels to k/(x + q) (B1, M1, A1).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { add, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { anySpec, bracketsLatex, bracketsValue, fractionSpec } from "../../../lib/fractions-algebra";

type Params = { letter: number; A: number; B: number; p: number; q: number; r: number };

const LETTERS = ["x", "y", "n", "t", "p", "w"];
const factorised = (value: string, x: string): ExpressionSpec => ({ type: "expression", value, variables: [x], form: "factorised" });
const frac = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;

export default defineTemplate<Params>({
  id: "mb1-algebraic-fractions-algebraic-denominators",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF3: add or subtract fractions with linear or quadratic denominators",
  pick: (rng) => ({ letter: rng.int(0, LETTERS.length - 1), A: rng.int(1, 7), B: rng.int(1, 7), p: rng.int(-6, 6), q: rng.int(-6, 6), r: rng.int(-6, 6) }),
  accept: ({ A, B, p, q, r }, difficulty) => {
    if (p === 0 || q === 0 || p === q) return false;
    if (difficulty === "easy") return A !== B;
    if (difficulty === "medium") return r !== 0 && r !== p && r !== q && A > 1;
    // hard: Bq = (A + B)p, so q = (A + B)p / B is whole; A ≤ 3; not Pearson's own numbers
    if (A > 3 || B > 4) return false;
    const qq = ((A + B) * p) / B;
    return Number.isInteger(qq) && Math.abs(qq) <= 12 && !(A === 1 && B === 1 && p === 2);
  },
  build: ({ letter, A, B, p, q, r }, difficulty) => {
    const x = LETTERS[letter];
    const L = (k: number) => polyLatex([1, k], x);
    const V = (k: number) => polyValue([1, k], x);

    if (difficulty === "easy" || difficulty === "medium") {
      const minus = difficulty === "medium";
      const firstTop: Poly = minus ? [1, r] : [A];
      const secondTop: Poly = minus ? [A] : [B];
      const N = add(mul(firstTop, [1, q]), mul(secondTop, [1, p]), minus ? -1 : 1);
      const shown = `${frac(polyLatex(firstTop, x), L(p))} ${minus ? "-" : "+"} ${frac(polyLatex(secondTop, x), L(q))}`;
      const den = bracketsLatex([[1, p], [1, q]], x);
      const working = `${minus ? `(${polyLatex(firstTop, x)})` : polyLatex(firstTop, x)}(${L(q)}) ${minus ? "-" : "+"} ${polyLatex(secondTop, x)}(${L(p)})`;
      const slip = add(mul(firstTop, [1, q]), [-A, A * p]); // −A(x + p) taken as −Ax + Ap
      return {
        stem: `Write \\(${shown}\\) as a single fraction in its simplest form.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "den", label: "Working: the common denominator", answer: anySpec(bracketsValue([[1, p], [1, q]], x), x) },
              { id: "num", label: "Working: the numerator over that denominator", answer: anySpec(polyValue(N, x), x) },
              {
                id: "ans",
                answer: fractionSpec(`(${polyValue(N, x)})/(${bracketsValue([[1, p], [1, q]], x)})`, x),
                commonErrors: minus ? [{ match: anySpec(`(${polyValue(slip, x)})/(${bracketsValue([[1, p], [1, q]], x)})`, x), feedback: `Take care with the minus sign: \\(-${A}(${L(p)}) = ${polyLatex(mul([-A], [1, p]), x)}\\).` }] : []
              }
            ],
            rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "den", marks: 1 }, { box: "num", marks: 1 }] },
            markScheme: [`M1 for the common denominator \\(${den}\\) oe`, `M1 for the numerator \\(${working}\\) oe`, `A1 for \\(${frac(polyLatex(N, x), den)}\\) oe`],
            explanation:
              `Use the common denominator \\(${den}\\).\n` +
              `Numerator: \\(${working} = ${polyLatex(N, x)}\\).\n` +
              `So the answer is \\(${frac(polyLatex(N, x), den)}\\). Nothing cancels.`
          }
        ]
      };
    }

    // A x/((x + p)(x + q)) + B/(x + p) = (A x + B(x + q))/((x + p)(x + q)) = (A + B)(x + p)/(...) = (A + B)/(x + q)
    const qq = ((A + B) * p) / B;
    const quad = mul([1, p], [1, qq]);
    const k = A + B;
    const N: Poly = [k, B * qq];
    const den = bracketsLatex([[1, p], [1, qq]], x);
    return {
      stem: `Write \\(${frac(`${A === 1 ? "" : A}${x}`, polyLatex(quad, x))} + ${frac(String(B), L(p))}\\) as a single fraction in its simplest form.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "fact", label: `Working: \\(${polyLatex(quad, x)}\\) factorised`, answer: factorised(bracketsValue([[1, p], [1, qq]], x), x) },
            { id: "num", label: `Working: the numerator over \\(${den}\\)`, answer: anySpec(polyValue(N, x), x) },
            {
              id: "ans",
              answer: fractionSpec(`${k}/(${V(qq)})`, x),
              commonErrors: [{ match: anySpec(`(${polyValue(N, x)})/(${polyValue(quad, x)})`, x), feedback: `Factorise the numerator too: \\(${polyLatex(N, x)} = ${k}(${L(p)})\\), then cancel \\((${L(p)})\\).` }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "fact", marks: 1 }, { box: "num", marks: 1 }] },
          markScheme: [`B1 for \\(${den}\\)`, `M1 for the numerator \\(${A === 1 ? "" : A}${x} + ${B}(${L(qq)})\\) over \\(${den}\\)`, `A1 for \\(${frac(String(k), L(qq))}\\) cao`],
          explanation:
            `Factorise: \\(${polyLatex(quad, x)} = ${den}\\), so the common denominator is \\(${den}\\).\n` +
            `Numerator: \\(${A === 1 ? "" : A}${x} + ${B}(${L(qq)}) = ${polyLatex(N, x)} = ${k}(${L(p)})\\).\n` +
            `Cancel \\((${L(p)})\\): \\(${frac(String(k), L(qq))}\\).`
        }
      ]
    };
  }
});
