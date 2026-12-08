// AF2: simplify an algebraic fraction by factorising (pattern catalogue: algebraic-fractions.md;
// from the specification, a step in every examined fraction question). M1 for the factorised top,
// M1 for the factorised bottom, A1 in its simplest form.
// Easy: a monic quadratic over a multiple of a linear term. Medium: a monic quadratic over a monic
// quadratic. Hard: a difference of two squares over a non-monic quadratic.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { anySpec, bracketsLatex, bracketsValue, fractionSpec } from "../../../lib/fractions-algebra";

type Params = { letter: number; a: number; p: number; q: number; r: number };

const LETTERS = ["x", "y", "n", "t", "p", "w"];
const factorised = (value: string, x: string): ExpressionSpec => ({ type: "expression", value, variables: [x], form: "factorised" });
const expand = (factors: [number, number][], k = 1): Poly => factors.reduce<Poly>((acc, f) => mul(acc, f), [k]);

export default defineTemplate<Params>({
  id: "mb1-algebraic-fractions-simplify",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF2: simplify an algebraic fraction by factorising top and bottom",
  pick: (rng) => ({ letter: rng.int(0, LETTERS.length - 1), a: rng.int(2, 5), p: rng.int(-7, 7), q: rng.int(-7, 7), r: rng.int(-7, 7) }),
  accept: ({ a, p, q, r }, difficulty) => {
    if (p === 0 || q === 0 || r === 0 || p === q || q === r || p === r) return false;
    if (difficulty === "hard") return Math.abs(p) <= 5 && Math.abs(p) !== 1 && Math.abs(r) <= 5 && gcd(a, Math.abs(p)) === 1;
    return true;
  },
  build: ({ letter, a, p, q, r }, difficulty) => {
    const x = LETTERS[letter];
    let topF: [number, number][];
    let bottomF: [number, number][];
    let bottomK = 1;
    let answer: { top: [number, number][]; bottom: [number, number][]; k: number };
    if (difficulty === "easy") {
      // (x + p)(x + q) / (a(x + p)) = (x + q)/a
      topF = [[1, p], [1, q]];
      bottomF = [[1, p]];
      bottomK = a;
      answer = { top: [[1, q]], bottom: [], k: a };
    } else if (difficulty === "medium") {
      topF = [[1, p], [1, q]];
      bottomF = [[1, p], [1, r]];
      answer = { top: [[1, q]], bottom: [[1, r]], k: 1 };
    } else {
      // (a x + p)(a x − p) / ((a x + p)(x + r)) = (a x − p)/(x + r)
      topF = [[a, p], [a, -p]];
      bottomF = [[a, p], [1, r]];
      answer = { top: [[a, -p]], bottom: [[1, r]], k: 1 };
    }
    const top = expand(topF);
    const bottom = expand(bottomF, bottomK);
    const bottomFactLatex = `${bottomK === 1 ? "" : bottomK}${bracketsLatex(bottomF, x)}`;
    const bottomFactValue = `${bottomK === 1 ? "" : `${bottomK}*`}${bracketsValue(bottomF, x)}`;
    const ansTopLatex = polyLatex(answer.top[0], x);
    const ansLatex = answer.bottom.length ? `\\frac{${ansTopLatex}}{${polyLatex(answer.bottom[0], x)}}` : `\\frac{${ansTopLatex}}{${answer.k}}`;
    const ansValue = answer.bottom.length ? `(${polyValue(answer.top[0], x)})/(${polyValue(answer.bottom[0], x)})` : `(${polyValue(answer.top[0], x)})/${answer.k}`;
    const common = polyLatex(topF[0], x);
    return {
      stem: `Simplify fully \\(\\frac{${polyLatex(top, x)}}{${polyLatex(bottom, x)}}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "top", label: "Working: the numerator factorised", answer: factorised(bracketsValue(topF, x), x) },
            { id: "bottom", label: "Working: the denominator factorised", answer: factorised(bottomFactValue, x) },
            {
              id: "ans",
              answer: fractionSpec(ansValue, x),
              commonErrors:
                difficulty === "medium" && top[1] * bottom[2] !== top[2] * bottom[1]
                  ? [{ match: anySpec(`(${polyValue(top.slice(1), x)})/(${polyValue(bottom.slice(1), x)})`, x), feedback: `You can only cancel factors (whole brackets), not single terms like \\(${x}^{2}\\).` }]
                  : []
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "top", marks: 1 }, { box: "bottom", marks: 1 }] },
          markScheme: [`M1 for \\(${bracketsLatex(topF, x)}\\)`, `M1 for \\(${bottomFactLatex}\\)`, `A1 for \\(${ansLatex}\\)`],
          explanation:
            `Factorise the top: \\(${polyLatex(top, x)} = ${bracketsLatex(topF, x)}\\).\n` +
            `Factorise the bottom: \\(${polyLatex(bottom, x)} = ${bottomFactLatex}\\).\n` +
            `Cancel the common factor \\((${common})\\): \\(${ansLatex}\\).`
        }
      ]
    };
  }
});
