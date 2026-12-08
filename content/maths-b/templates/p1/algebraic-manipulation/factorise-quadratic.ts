// AM4: factorise a quadratic expression (pattern catalogue: algebraic-manipulation.md).
// Pearson (May 2025 P1 Q16(b), P1R Q20(b)): M1 for brackets that give two of the three terms, A1.
// We can't check "two of three terms" on a box, so the M1 box is the two numbers that multiply to ac
// and add to b (Easy, Medium), or the quadratic left after taking out the common factor (Hard).
// Easy: x^2 + bx + c. Medium: ax^2 + bx + c, a = 2, 3 or 5. Hard: a common factor first.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";
import { bracket, gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";

type Params = { letter: number; a: number; p: number; q: number; k: number; kind: number };

const LETTERS = ["x", "y", "n", "t", "p", "w"];
const A = [2, 3, 5];
const K = [2, 3, 4, 5];

const ex = (value: string, x: string, form: ExpressionSpec["form"] = "any"): ExpressionSpec => ({ type: "expression", value, variables: [x], form });
const coef = (n: number) => (Math.abs(n) === 1 ? "" : String(Math.abs(n)));
const num = (value: number): NumberSpec => ({ type: "number", value });
/** (2x + 3)(x - 4) for the marking engine. */
const brackets = (a: number, p: number, q: number, x: string) => `${bracket(a, p, x)}${bracket(1, q, x)}`.replace(/\{(\d+)\}/g, "$1");

export default defineTemplate<Params>({
  id: "mb1-algebraic-manipulation-factorise-quadratic",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-manipulation",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM4: factorise a quadratic expression",
  pick: (rng) => ({
    letter: rng.int(0, LETTERS.length - 1),
    a: A[rng.int(0, A.length - 1)],
    p: rng.int(-9, 9),
    q: rng.int(-9, 9),
    k: K[rng.int(0, K.length - 1)],
    kind: rng.int(0, 1)
  }),
  accept: ({ a, p, q, kind }, difficulty) => {
    if (p === 0 || q === 0 || p === q) return false;
    if (difficulty === "easy") return p + q !== 0 && Math.abs(p * q) <= 60;
    if (difficulty === "medium") return gcd(a, p) === 1 && a * q + p !== 0 && Math.abs(p) <= 7 && Math.abs(q) <= 7;
    // Hard: kind 0 is k(x^2 - m^2) with m = |p|; kind 1 is k(x + p)(x + q)
    if (kind === 0) return p > 1 && p <= 7;
    return p + q !== 0 && Math.abs(p) <= 6 && Math.abs(q) <= 6;
  },
  build: ({ letter, a, p, q, k, kind }, difficulty) => {
    const x = LETTERS[letter];

    if (difficulty === "easy" || difficulty === "medium") {
      const lead = difficulty === "easy" ? 1 : a;
      const quad: Poly = mul([lead, p], [1, q]); // (lead x + p)(x + q)
      const [, b, c] = quad;
      const answer = brackets(lead, p, q, x);
      const swapped = brackets(lead, -p, -q, x);
      const pair = [lead * q, p]; // multiply to lead·c, add to b
      const errors = [{ match: ex(swapped, x), feedback: "Check the signs: multiply your brackets out and compare with the question." }];
      if (lead > 1) errors.push({ match: ex(brackets(lead, q, p, x), x), feedback: `Multiply your brackets out: the \\(${x}\\) term comes out wrong. Each number has to go with the right bracket.` });
      const products = lead === 1 ? `${c}` : `${lead} \\times ${c < 0 ? `(${c})` : c} = ${lead * c}`;
      const split =
        lead === 1
          ? ""
          : `Split the middle term: \\(${polyLatex([lead, 0, 0], x)} ${pair[0] < 0 ? "-" : "+"} ${coef(pair[0])}${x} ${pair[1] < 0 ? "-" : "+"} ${coef(pair[1])}${x} ${c < 0 ? "-" : "+"} ${Math.abs(c)}\\), then factorise in pairs.\n`;
      return {
        stem: `Factorise \\(${polyLatex(quad, x)}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "pair", label: `Two numbers that multiply to ${lead === 1 ? c : lead * c} and add to ${b}`, answer: { type: "set", items: pair.map(num) } },
              { id: "ans", label: "Factorised", answer: ex(answer, x, "factorised"), commonErrors: errors }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "pair", marks: 1 }] },
            markScheme: [`M1 for the two numbers ${pair[0]} and ${pair[1]}`, `A1 for \\(${bracket(lead, p, x)}${bracket(1, q, x)}\\)`],
            explanation:
              `Find two numbers that multiply to \\(${products}\\) and add to \\(${b}\\): \\(${pair[0]}\\) and \\(${pair[1]}\\).\n` +
              split +
              `\\(${polyLatex(quad, x)} = ${bracket(lead, p, x)}${bracket(1, q, x)}\\). Check by expanding the brackets.`
          }
        ]
      };
    }

    if (kind === 0) {
      const m = p;
      const inner: Poly = [1, 0, -m * m];
      const whole = mul([k], inner);
      const answer = `${k}(${x} - ${m})(${x} + ${m})`;
      return {
        stem: `Factorise fully \\(${polyLatex(whole, x)}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "inner", label: `What is left in the bracket after taking out the common factor ${k}`, answer: ex(polyValue(inner, x), x) },
              {
                id: "ans",
                label: "Fully factorised",
                answer: ex(answer, x, "factorised"),
                commonErrors: [
                  { match: ex(`(${k}${x} - ${k * m})(${x} + ${m})`, x), feedback: `Take out the common factor ${k} first, then factorise what is left.` },
                  { match: ex(`${k}(${x} - ${m})^2`, x), feedback: `\\(${x}^{2} - ${m * m}\\) is a difference of two squares: one bracket has a minus, the other a plus.` }
                ]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "inner", marks: 1 }] },
            markScheme: [`M1 for \\(${polyLatex(inner, x)}\\), the bracket after taking out ${k}`, `A1 for \\(${k}(${x} - ${m})(${x} + ${m})\\)`],
            explanation:
              `Take out the common factor: \\(${polyLatex(whole, x)} = ${k}(${polyLatex(inner, x)})\\).\n` +
              `\\(${polyLatex(inner, x)} = ${x}^{2} - ${m}^{2}\\) is a difference of two squares: \\((${x} - ${m})(${x} + ${m})\\).\n` +
              `So \\(${polyLatex(whole, x)} = ${k}(${x} - ${m})(${x} + ${m})\\).`
          }
        ]
      };
    }

    const inner: Poly = mul([1, p], [1, q]);
    const whole = mul([k], inner);
    const pq = brackets(1, p, q, x);
    const answer = `${k}${pq}`;
    return {
      stem: `Factorise fully \\(${polyLatex(whole, x)}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "inner", label: `What is left in the bracket after taking out the common factor ${k}`, answer: ex(polyValue(inner, x), x) },
            {
              id: "ans",
              label: "Fully factorised",
              answer: ex(answer, x, "factorised"),
              commonErrors: [
                { match: ex(`${k}${brackets(1, -p, -q, x)}`, x), feedback: "Check the signs: multiply your brackets out and compare with the question." },
                { match: ex(`${bracket(k, k * p, x)}${bracket(1, q, x)}`.replace(/\{(\d+)\}/g, "$1"), x), feedback: `Take out the common factor ${k} as well; a bracket like \\(${bracket(k, k * p, x)}\\) still has a common factor.` }
              ]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "inner", marks: 1 }] },
          markScheme: [`M1 for \\(${polyLatex(inner, x)}\\), the bracket after taking out ${k}`, `A1 for \\(${k}${bracket(1, p, x)}${bracket(1, q, x)}\\)`],
          explanation:
            `Every number is a multiple of ${k}: \\(${polyLatex(whole, x)} = ${k}(${polyLatex(inner, x)})\\).\n` +
            `Two numbers that multiply to \\(${p * q}\\) and add to \\(${p + q}\\): \\(${p}\\) and \\(${q}\\).\n` +
            `So \\(${polyLatex(whole, x)} = ${k}${bracket(1, p, x)}${bracket(1, q, x)}\\).`
        }
      ]
    };
  }
});
