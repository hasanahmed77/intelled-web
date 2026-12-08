// AM6: expand three brackets and use the result (pattern catalogue: algebraic-manipulation.md;
// written for Paper 2 from spec 3A). M1 two brackets, M1 all three, A1; then B1 for a value read
// from the expansion. Easy: (x + a)(x + b)(x + c). Medium: (px + a)(x + b)(x + c).
// Hard: (px + q)^3, then the sum of the coefficients (substitute x = 1).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { add, bracket, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";

type Params = { p: number; a: number; b: number; c: number; ask: number };

const ex = (poly: Poly, form: ExpressionSpec["form"] = "any"): ExpressionSpec => ({ type: "expression", value: polyValue(poly), variables: ["x"], form });
const pl = (p: Poly) => polyLatex(p);
const WORDS = ["\\(x^{2}\\)", "\\(x\\)"];

export default defineTemplate<Params>({
  id: "mb2-algebraic-manipulation-three-brackets",
  subject: "maths-b",
  paper: 2,
  topic: "algebraic-manipulation",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM6: expand three brackets or a cube of a bracket, then read a coefficient",
  pick: (rng, difficulty) => ({
    p: rng.int(2, difficulty === "hard" ? 5 : 3),
    a: rng.int(-6, 6),
    b: rng.int(-6, 6),
    c: rng.int(-6, 6),
    ask: rng.int(0, 1)
  }),
  accept: ({ p, a, b, c }, difficulty) => {
    if (a === 0 || b === 0 || c === 0) return false;
    if (difficulty === "hard") return Math.abs(a) <= 5 && a % p !== 0 && p + a !== 0 && p + a !== 1;
    return a !== b && b !== c && a !== c && Math.abs(a + b + c) > 0 && (difficulty === "easy" || a % p !== 0);
  },
  build: ({ p, a, b, c, ask }, difficulty) => {
    if (difficulty !== "hard") {
      const lead = difficulty === "easy" ? 1 : p;
      const two = mul([1, b], [1, c]);
      const ans = mul([lead, a], two);
      const power = ask === 0 ? 2 : 1;
      const coefficient = ans[ans.length - 1 - power];
      const shown = `${bracket(lead, a)}${bracket(1, b)}${bracket(1, c)}`;
      return {
        stem: `\\(f(x) = ${shown}\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Expand and simplify \\(f(x)\\).",
            boxes: [
              { id: "two", label: `Working: \\(${bracket(1, b)}${bracket(1, c)}\\) multiplied out`, answer: ex(two) },
              { id: "work", label: "Working: all three multiplied out, before collecting like terms", answer: ex(ans) },
              {
                id: "ans",
                label: "\\(f(x) =\\)",
                answer: ex(ans, "expanded"),
                commonErrors: [{ match: ex(add(two, [lead, a])), feedback: `Multiply the quadratic by \\(${pl([lead, a])}\\); don't add it.` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "two", marks: 1 }, { box: "work", marks: 1 }] },
            markScheme: [
              `M1 for two brackets multiplied out correctly, e.g. \\(${pl(two)}\\)`,
              `M1 for all three brackets multiplied out correctly, before or after collecting like terms`,
              `A1 for \\(${pl(ans)}\\)`
            ],
            explanation:
              `\\(${bracket(1, b)}${bracket(1, c)} = ${pl(two)}\\).\n` +
              `Multiply each term by \\(${lead === 1 ? "x" : `${lead}x`}\\) and by \\(${a}\\), then collect like terms: \\(f(x) = ${pl(ans)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Write down the coefficient of ${WORDS[ask]} in \\(f(x)\\).`,
            boxes: [{ id: "ans", answer: { type: "number", value: coefficient } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${coefficient}`],
            explanation: `The ${WORDS[ask]} term in \\(${pl(ans)}\\) has coefficient \\(${coefficient}\\).`
          }
        ]
      };
    }

    // (p x + a)^3
    const square = mul([p, a], [p, a]);
    const cube = mul(square, [p, a]);
    const sum = (p + a) ** 3;
    return {
      stem: `\\(${bracket(p, a)}^{3} = Px^{3} + Qx^{2} + Rx + S\\), where \\(P\\), \\(Q\\), \\(R\\) and \\(S\\) are integers.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Expand and simplify \\(${bracket(p, a)}^{3}\\).`,
          boxes: [
            { id: "two", label: `Working: \\(${bracket(p, a)}^{2}\\) multiplied out`, answer: ex(square) },
            { id: "work", label: "Working: that multiplied by the third bracket, before collecting like terms", answer: ex(cube) },
            {
              id: "ans",
              label: `\\(${bracket(p, a)}^{3} =\\)`,
              answer: ex(cube, "expanded"),
              commonErrors: [{ match: ex([p ** 3, 0, 0, a ** 3]), feedback: "Cubing a bracket isn't cubing each term: multiply the bracket by itself three times." }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "two", marks: 1 }, { box: "work", marks: 1 }] },
          markScheme: [`M1 for \\(${bracket(p, a)}^{2} = ${pl(square)}\\)`, `M1 for all three brackets multiplied out correctly, before or after collecting like terms`, `A1 for \\(${pl(cube)}\\)`],
          explanation:
            `\\(${bracket(p, a)}^{2} = ${pl(square)}\\).\n` +
            `Multiply by \\(${bracket(p, a)}\\) and collect like terms: \\(${bracket(p, a)}^{3} = ${pl(cube)}\\).`
        },
        ask === 0
          ? {
              id: "b",
              label: "(b)",
              stem: "Find the value of \\(P + Q + R + S\\).",
              boxes: [{ id: "ans", answer: { type: "number", value: sum } }],
              rule: { kind: "all", marks: 1 },
              markScheme: [`B1 for ${sum}`],
              explanation: `Add the coefficients: \\(${cube.join(" + ").replace(/\+ -/g, "- ")} = ${sum}\\).\nOr put \\(x = 1\\) on both sides: \\((${p} ${a < 0 ? "-" : "+"} ${Math.abs(a)})^{3} = ${p + a < 0 ? `(${p + a})` : p + a}^{3} = ${sum}\\).`
            }
          : {
              id: "b",
              label: "(b)",
              stem: "Write down the value of \\(Q\\).",
              boxes: [{ id: "ans", answer: { type: "number", value: cube[1] } }],
              rule: { kind: "all", marks: 1 },
              markScheme: [`B1 for ${cube[1]}`],
              explanation: `\\(Q\\) is the coefficient of \\(x^{2}\\) in \\(${pl(cube)}\\), so \\(Q = ${cube[1]}\\).`
            }
      ]
    };
  }
});
