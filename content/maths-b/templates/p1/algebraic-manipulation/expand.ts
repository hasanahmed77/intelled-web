// AM2: expand and simplify (pattern catalogue: algebraic-manipulation.md).
// Pearson (Nov 2025 P1 Q17(a)): M1 for a correct expansion before collecting, A1 simplified, do not isw.
// Easy: two single brackets added or subtracted. Medium: two brackets (ax + b)(cx + d).
// Hard: three brackets, M1 for two of them multiplied out, M1 for all three, A1.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { add, bracket, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";

type Params = { letter: number; a: number; b: number; c: number; d: number; e: number; f: number; sub: number };

const LETTERS = ["x", "c", "a", "y", "t", "p"];

const ex = (p: Poly, x: string, form: ExpressionSpec["form"] = "any"): ExpressionSpec => ({ type: "expression", value: polyValue(p, x), variables: [x], form });

/** Two-term expansion shown before collecting: 6x^2 - 8x + 9x - 12. */
function fourTerms(a: number, b: number, c: number, d: number, x: string): string {
  const terms: [number, number][] = [[a * c, 2], [a * d, 1], [b * c, 1], [b * d, 0]];
  return terms
    .map(([k, p], i) => {
      const sign = k < 0 ? (i === 0 ? "-" : " - ") : i === 0 ? "" : " + ";
      const n = Math.abs(k);
      const letter = p === 0 ? "" : p === 1 ? x : `${x}^{2}`;
      return `${sign}${p > 0 && n === 1 ? "" : n}${letter}`;
    })
    .join("");
}

export default defineTemplate<Params>({
  id: "mb1-algebraic-manipulation-expand",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-manipulation",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM2: expand brackets and simplify",
  pick: (rng) => ({
    letter: rng.int(0, LETTERS.length - 1),
    a: rng.int(2, 5),
    b: rng.int(-7, 7),
    c: rng.int(1, 5),
    d: rng.int(-7, 7),
    e: rng.int(2, 6),
    f: rng.int(-6, 6),
    sub: rng.int(0, 1)
  }),
  accept: ({ a, b, c, d, e, f }, difficulty) => {
    if (b === 0 || d === 0 || f === 0) return false;
    if (difficulty === "easy") return a !== c && Math.abs(b) !== Math.abs(d);
    if (difficulty === "medium") return a * d + b * c !== 0 && !(a === c && b === d);
    return b !== d && d !== f && b !== f && Math.abs(b) <= 5 && Math.abs(d) <= 5 && Math.abs(f) <= 5;
  },
  build: ({ letter, a, b, c, d, e, f, sub }, difficulty) => {
    const x = LETTERS[letter];

    if (difficulty === "easy") {
      // a x (e - b x) ± c x (d x + f), like 3c(2 - 5c) - 2c(5c + 1)
      const first: Poly = mul([a, 0], [-Math.abs(b), e]); // a x (e - |b| x)
      const second: Poly = mul([c, 0], [Math.abs(d), f]);
      const sign = sub ? -1 : 1;
      const ans = add(first, second, sign);
      const op = sub ? "-" : "+";
      const shown = `${a}${x}(${e} - ${Math.abs(b) === 1 ? "" : Math.abs(b)}${x}) ${op} ${c === 1 ? "" : c}${x}${bracket(Math.abs(d), f, x)}`;
      const wrongSign = add(first, sub ? add([0, 0, 0], mul([-c, 0], [Math.abs(d), -f])) : second); // only the first term of the second bracket negated
      const sec = mul(second, [sub ? -1 : 1]);
      const tail = polyLatex(sec, x);
      const before = `${polyLatex(first, x)} ${tail.startsWith("-") ? `- ${tail.slice(1)}` : `+ ${tail}`}`; // like terms not yet collected
      return {
        stem: `Expand and simplify \\(${shown}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "work", label: "Your expansion, before collecting like terms", answer: ex(ans, x) },
              {
                id: "ans",
                label: "Simplified",
                answer: ex(ans, x, "simplified"),
                commonErrors: sub ? [{ match: ex(wrongSign, x), feedback: `Take care with the minus sign: it multiplies both terms in the second bracket.` }] : []
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for a correct expansion of both brackets, e.g. \\(${before}\\)`, `A1 for \\(${polyLatex(ans, x)}\\) oe, e.g. factorised`],
            explanation:
              `Expand each bracket: \\(${a}${x}(${e} - ${Math.abs(b) === 1 ? "" : Math.abs(b)}${x}) = ${polyLatex(first, x)}\\) and \\(${c === 1 ? "" : c}${x}${bracket(Math.abs(d), f, x)} = ${polyLatex(second, x)}\\).\n` +
              `${sub ? "Subtract" : "Add"} and collect like terms: \\(${before} = ${polyLatex(ans, x)}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const ans = mul([a, b], [c, d]);
      const shown = `${bracket(a, b, x)}${bracket(c, d, x)}`;
      return {
        stem: `Expand and simplify \\(${shown}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "work", label: "Your four terms, before collecting like terms", answer: ex(ans, x) },
              {
                id: "ans",
                label: "Simplified",
                answer: ex(ans, x, "expanded"),
                commonErrors: [{ match: ex([a * c, 0, b * d], x), feedback: `Multiply every term in the first bracket by every term in the second: there are two \\(${x}\\) terms as well.` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for four correct terms, e.g. \\(${fourTerms(a, b, c, d, x)}\\)`, `A1 for \\(${polyLatex(ans, x)}\\)`],
            explanation: `Multiply each term in the first bracket by each term in the second: \\(${fourTerms(a, b, c, d, x)}\\).\nCollect the \\(${x}\\) terms: \\(${polyLatex(ans, x)}\\).`
          }
        ]
      };
    }

    // (x + b)(x + d)(x + f)
    const two = mul([1, b], [1, d]);
    const ans = mul(two, [1, f]);
    return {
      stem: `Expand and simplify \\(${bracket(1, b, x)}${bracket(1, d, x)}${bracket(1, f, x)}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "two", label: "The first two brackets multiplied out", answer: ex(two, x) },
            { id: "work", label: "All three multiplied out, before collecting like terms", answer: ex(ans, x) },
            {
              id: "ans",
              label: "Simplified",
              answer: ex(ans, x, "expanded"),
              commonErrors: [{ match: ex(add(two, [1, f]), x), feedback: `Multiply the quadratic by \\(${polyLatex([1, f], x)}\\); don't add it.` }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "two", marks: 1 }, { box: "work", marks: 1 }] },
          markScheme: [
            `M1 for two brackets multiplied out correctly, e.g. \\(${polyLatex(two, x)}\\)`,
            `M1 for all three brackets multiplied out correctly, before or after collecting like terms`,
            `A1 for \\(${polyLatex(ans, x)}\\)`
          ],
          explanation:
            `First two brackets: \\(${bracket(1, b, x)}${bracket(1, d, x)} = ${polyLatex(two, x)}\\).\n` +
            `Multiply by \\(${bracket(1, f, x)}\\): each term of \\(${polyLatex(two, x)}\\) times \\(${x}\\) and times \\(${f}\\), then collect like terms: \\(${polyLatex(ans, x)}\\).`
        }
      ]
    };
  }
});
