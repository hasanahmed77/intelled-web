// IS5: rationalise a denominator with a single surd (pattern catalogue:
// indices-and-surds.md). Written from spec 1E: M1 for multiplying top and bottom by the
// surd (working box: the new denominator), A1 for the simplified answer.
import { defineTemplate } from "@/features/content/template";
import { surdLatex, surdSpec } from "../../../lib/surds";

/**
 * easy:   k/√n          = t√n            (k = t·n)
 * medium: k/(m√n)       = t√n            (k = t·m·n), or k/√(s²n) = k/(s√n)
 * hard:   (p + q√n)/√n  = q + t√n        (p = t·n)
 */
type Params = { n: number; t: number; m: number; q: number; squareInside: boolean };

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-rationalise-simple",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS5: rationalise a single surd denominator",
  pick: (rng, difficulty) => ({
    n: rng.pick(SQUARE_FREE),
    t: rng.int(1, difficulty === "easy" ? 6 : 4) * (difficulty === "hard" && rng.bool() ? -1 : 1),
    m: rng.int(2, 4),
    q: rng.int(1, 9) * (rng.bool() ? 1 : -1),
    squareInside: difficulty === "medium" && rng.bool()
  }),
  accept: ({ n, t, m, squareInside }, difficulty) => {
    const k = difficulty === "medium" ? t * m * n : Math.abs(t) * n;
    // k/√k (t = m with the square inside) is just √k: no rationalising needed
    return k <= 200 && (difficulty !== "easy" || t > 1) && !(squareInside && t === m);
  },
  build: ({ n, t, m, q, squareInside }, difficulty) => {
    const root = `\\sqrt{${n}}`;
    if (difficulty !== "hard") {
      const k = difficulty === "medium" ? t * m * n : t * n;
      const denominator = difficulty === "medium" ? (squareInside ? `\\sqrt{${m * m * n}}` : `${m}${root}`) : root;
      const newDenominator = difficulty === "medium" ? m * n : n;
      const simplifyFirst = squareInside ? `First simplify \\(\\sqrt{${m * m * n}} = ${m}${root}\\). ` : "";
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Rationalise the denominator of \\(\\frac{${k}}{${denominator}}\\) and simplify your answer fully.\nDo not use a calculator.`,
            boxes: [
              { id: "working", label: `Working: the denominator after multiplying top and bottom by \\(${root}\\)`, answer: { type: "number", value: newDenominator } },
              {
                id: "answer",
                answer: { ...surdSpec(0, t, n), rationalised: true },
                commonErrors: [
                  { match: surdSpec(0, k, n), feedback: `Multiplying top and bottom by \\(${root}\\) gives \\(${k}${root}\\) on top, but the bottom becomes ${newDenominator}: divide by it.` },
                  ...(difficulty === "medium" ? [{ match: surdSpec(0, k / n, n), feedback: `Don't forget the ${m} in the denominator: \\(${m}${root} \\times ${root} = ${m * n}\\).` }] : [])
                ].filter((e) => e.match.value !== surdSpec(0, t, n).value)
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
            markScheme: [
              `M1 for multiplying top and bottom by \\(${root}\\): \\(\\frac{${k}${root}}{${newDenominator}}\\)`,
              `A1 for \\(${surdLatex(0, t, n)}\\) cao`
            ],
            explanation: `${simplifyFirst}Multiply the top and the bottom by \\(${root}\\), because \\(${root} \\times ${root} = ${n}\\): \\(\\frac{${k}}{${difficulty === "medium" ? `${m}${root}` : root}} \\times \\frac{${root}}{${root}} = \\frac{${k}${root}}{${newDenominator}} = ${surdLatex(0, t, n)}\\).`
          }
        ]
      };
    }

    // hard: (p + q√n)/√n = p√n/n + q = q + t√n
    const p = t * n;
    const top = surdLatex(p, q, n);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write \\(\\frac{${top}}{${root}}\\) in the form \\(a + b${root}\\), where \\(a\\) and \\(b\\) are integers.\nDo not use a calculator.`,
          boxes: [
            { id: "working", label: `Working: the denominator after multiplying top and bottom by \\(${root}\\)`, answer: { type: "number", value: n } },
            {
              id: "answer",
              answer: surdSpec(q, t, n),
              commonErrors: [
                { match: surdSpec(q * n, p, n), feedback: `You multiplied the top by \\(${root}\\): now divide every term by \\(${root} \\times ${root} = ${n}\\).` },
                { match: surdSpec(q, p, n), feedback: `\\(${p}${root}\\) still has to be divided by ${n}.` }
              ].filter((e) => e.match.value !== surdSpec(q, t, n).value)
            }
          ],
          rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
          markScheme: [
            `M1 for multiplying top and bottom by \\(${root}\\): \\(\\frac{${surdLatex(0, p, n)} ${q < 0 ? "-" : "+"} ${Math.abs(q * n)}}{${n}}\\)`,
            `A1 for \\(${surdLatex(q, t, n)}\\) cao`
          ],
          explanation: `Multiply the top and the bottom by \\(${root}\\): the top becomes \\(${p}${root} ${q < 0 ? "-" : "+"} ${Math.abs(q)} \\times ${n} = ${surdLatex(0, p, n)} ${q < 0 ? "-" : "+"} ${Math.abs(q * n)}\\) and the bottom becomes ${n}. Divide each term by ${n}: \\(${surdLatex(q, t, n)}\\).`
        }
      ]
    };
  }
});
