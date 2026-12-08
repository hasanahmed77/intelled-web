// IS7: a rectangle or triangle with a surd side and area; find the missing length in the
// form a + b√c (pattern catalogue: indices-and-surds.md). Marks as Pearson: M1 a correct
// expression for x (working box), M1 rationalising (working box: the new denominator),
// A1 x in the form.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { surdLatex, surdSpec, surdValue } from "../../../lib/surds";

/** x = a + b√c; the known length is s + t√c (easy: t√c only). */
type Params = { c: number; a: number; b: number; s: number; t: number };

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11];

/** Past-paper triangle (height 6 − 2√7, area 1 + √7): never reproduce it. */
const PAST = "7,6,-2";

/** (a + b√c)(s + t√c) = (as + btc) + (at + bs)√c */
const times = ({ a, b, c, s, t }: Params) => ({ P: a * s + b * t * c, Q: a * t + b * s });

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-surd-shape",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1D", "1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS7: rectangle or triangle with a surd length and area; find the other length as a + b√c",
  pick: (rng, difficulty) => ({
    c: rng.pick(SQUARE_FREE),
    a: rng.int(1, 9),
    b: rng.int(1, 5) * (difficulty === "easy" || rng.bool(0.7) ? 1 : -1),
    s: difficulty === "easy" ? 0 : rng.int(2, 9),
    t: difficulty === "easy" ? rng.int(1, 4) : rng.int(1, 3) * (rng.bool() ? 1 : -1)
  }),
  accept: (p, difficulty) => {
    const { a, b, c, s, t } = p;
    const x = a + b * Math.sqrt(c);
    const known = s + t * Math.sqrt(c);
    const { P, Q } = times(p);
    const d = s * s - t * t * c;
    if (x <= 0.5 || known <= 0.5 || P <= 0 || Q === 0 || `${c},${s},${t}` === PAST) return false;
    // the missing length isn't the same as the given one
    if (a === s && b === t) return false;
    // no common factor in the given length (2 + 2√11 reads oddly)
    if (s !== 0 && Math.abs(s) % 2 === 0 && Math.abs(t) % 2 === 0) return false;
    if (difficulty === "easy") return P <= 150;
    // a real division by the conjugate; the triangle's area has whole numbers after halving
    const halves = difficulty !== "hard" || (P % 2 === 0 && Q % 2 === 0);
    return Math.abs(d) >= 2 && Math.abs(d) <= 40 && halves && Math.abs(P) <= 120 && Math.abs(Q) <= 60;
  },
  build: (p, difficulty) => {
    const { a, b, c, s, t } = p;
    const { P, Q } = times(p);
    const triangle = difficulty === "hard";
    const knownLatex = surdLatex(s, t, c);
    // brackets only round a two-term length
    const knownShown = s === 0 ? knownLatex : `\\left(${knownLatex}\\right)`;
    const [areaP, areaQ] = triangle ? [P / 2, Q / 2] : [P, Q];
    const areaLatex = surdLatex(areaP, areaQ, c);
    const answerLatex = surdLatex(a, b, c);

    const stem = triangle
      ? `A triangle has base \\(x\\) cm and perpendicular height \\(${knownShown}\\) cm.\nThe area of the triangle is \\(\\left(${areaLatex}\\right)\\) cm\\(^{2}\\).`
      : `A rectangle has width \\(${knownShown}\\) cm and length \\(x\\) cm.\nThe area of the rectangle is \\(\\left(${areaLatex}\\right)\\) cm\\(^{2}\\).`;

    // easy: multiply by √c; otherwise by the conjugate s − t√c
    const multiplier = difficulty === "easy" ? `\\sqrt{${c}}` : surdLatex(s, -t, c);
    const denominator = difficulty === "easy" ? t * c : s * s - t * t * c;
    const top = triangle ? `2(${areaLatex})` : areaLatex;
    const topValue = triangle ? surdLatex(P, Q, c) : areaLatex;
    const expression: ExactSpec = { type: "exact", value: `(${surdValue(P, Q, c)})/(${surdValue(s, t, c)})` };
    const [nA, nB] = [denominator * a, denominator * b];

    const errors = [
      { match: surdSpec(nA, nB, c), feedback: `That's the top after multiplying by \\(${multiplier}\\): now divide every term by ${denominator}.` },
      ...(triangle
        ? [{ match: { type: "exact" as const, value: `(${surdValue(a, b, c)})/2` }, feedback: "Area of a triangle is \\(\\frac{1}{2} \\times\\) base \\(\\times\\) height, so the base is \\(\\frac{2 \\times \\text{area}}{\\text{height}}\\): don't forget the 2." }]
        : [])
    ];

    const bottomStep =
      difficulty === "easy"
        ? `\\(${surdLatex(0, t, c)} \\times \\sqrt{${c}} = ${denominator}\\)`
        : `\\((${knownLatex})(${multiplier}) = ${s * s} - ${t * t * c} = ${denominator}\\)`;

    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(x\\), giving your answer in the form \\(a + b\\sqrt{${c}}\\), where \\(a\\) and \\(b\\) are integers.\nDo not use a calculator, and show your working.`,
          boxes: [
            { id: "expression", label: `Working: \\(x\\) as a fraction${triangle ? " (use the area of a triangle)" : ""}`, answer: expression },
            { id: "denominator", label: `Working: the denominator after multiplying top and bottom by \\(${multiplier}\\)`, answer: { type: "number", value: denominator } },
            { id: "answer", label: "\\(x =\\)", answer: surdSpec(a, b, c), commonErrors: errors }
          ],
          rule: {
            kind: "final",
            final: "answer",
            marks: 3,
            method: [
              { box: "expression", marks: 1 },
              { box: "denominator", marks: 1 }
            ]
          },
          markScheme: [
            `M1 for a correct expression for \\(x\\): \\(x = \\frac{${top}}{${knownLatex}}\\)`,
            `M1 for multiplying top and bottom by \\(${multiplier}\\), with the denominator ${denominator}`,
            `A1 for \\(x = ${answerLatex}\\) cao`
          ],
          explanation: `${triangle ? "Area = \\(\\frac{1}{2} \\times x \\times\\) height, so" : "Area = width \\(\\times\\) length, so"} \\(x = \\frac{${top}}{${knownLatex}}${triangle ? ` = \\frac{${topValue}}{${knownLatex}}` : ""}\\). Multiply the top and the bottom by \\(${multiplier}\\). Bottom: ${bottomStep}. Top: \\(${surdLatex(nA, nB, c)}\\). Divide each term by ${denominator}: \\(x = ${answerLatex}\\).`
        }
      ]
    };
  }
});
