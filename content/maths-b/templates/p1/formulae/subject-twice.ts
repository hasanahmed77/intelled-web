// FC3 and FC4: change the subject when it is squared, appears twice, or ends up in a quadratic
// (pattern catalogue: formulae.md). Pearson (Nov 2024 P1 Q18; May 2026 P1 Q15).
// Easy (2 marks): R = aS² ± bT, S > 0: M1 for S² = ..., A1.
// Medium (3 marks): R = (aS + b)/(c − dS): M1 an equation without fractions, M1 the other side
// once the S terms are gathered, A1.
// Hard (4 marks): the same under a square root (M1 squared, M1 no fractions, M1 gathered, A1), or
// n/S − n/(S + k) = nk/R with S, R > 0 (M2 for R = S² + kS, M1 completed square, A1 S = −h + √(R + h²)).
import { defineTemplate } from "@/features/content/template";
import type { EquationSpec, ExpressionSpec } from "@/features/marking/types";
import { gcd } from "../../../lib/algebra";

type Params = { letters: number; a: number; b: number; c: number; d: number; sign: number; kind: number };

/** [the formula's subject R, the new subject S, another letter T] */
const LETTERS: [string, string, string][] = [["y", "x", "z"], ["r", "t", "s"], ["v", "u", "w"], ["k", "h", "j"], ["g", "f", "d"], ["n", "m", "c"]];

const eq = (value: string, vars: string[]): EquationSpec => ({ type: "equation", value, variables: vars });
const ex = (value: string, vars: string[], subject?: string): ExpressionSpec => ({ type: "expression", value, variables: vars, ...(subject ? { subject } : {}) });
const co = (n: number) => (n === 1 ? "" : String(n));
/** "3*" or "" for the marking engine. */
const times = (n: number) => (n === 1 ? "" : `${n}*`);

export default defineTemplate<Params>({
  id: "mb1-formulae-subject-twice",
  subject: "maths-b",
  paper: 1,
  topic: "formulae",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FC3/FC4: change the subject when it is squared, appears twice or ends up in a quadratic",
  pick: (rng) => ({
    letters: rng.int(0, LETTERS.length - 1),
    a: rng.int(2, 7),
    b: rng.int(1, 9),
    c: rng.int(2, 9),
    d: rng.int(1, 5),
    sign: rng.int(0, 1),
    kind: rng.int(0, 1)
  }),
  accept: ({ a, b, c, d, kind }, difficulty) => {
    if (difficulty === "easy") return b > 1 && a !== b;
    if (difficulty === "medium" || kind === 0) return a !== c && b !== c && gcd(a, b) === 1 && gcd(c, d) === 1;
    // n/S − n/(S + k) = nk/R with n = a, k = 2h, h = d; not Pearson's numbers (n = 2, k = 4)
    return !(a === 2 && d === 2);
  },
  build: ({ letters, a, b, c, d, sign, kind }, difficulty) => {
    const [R, S, T] = LETTERS[letters];

    if (difficulty === "easy") {
      // R = aS² ± bT -> S² = (R ∓ bT)/a -> S = √((R ∓ bT)/a)
      const op = sign ? "-" : "+";
      const back = sign ? "+" : "-";
      const inside = `(${R} ${back} ${b}${T})/${a}`;
      const insideLatex = `\\frac{${R} ${back} ${b}${T}}{${a}}`;
      return {
        stem: `Make \\(${S}\\) the subject of \\(${R} = ${a}${S}^{2} ${op} ${b}${T}\\), where \\(${S} > 0\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "sq", label: `Working: \\(${S}^{2} =\\)`, answer: ex(inside, [R, T]) },
              {
                id: "ans",
                label: `\\(${S} =\\)`,
                answer: ex(`sqrt(${inside})`, [R, T], S),
                commonErrors: [{ match: ex(inside, [R, T], S), feedback: `That is \\(${S}^{2}\\). Take the square root to find \\(${S}\\).` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "sq", marks: 1 }] },
            markScheme: [`M1 for \\(${S}^{2} = ${insideLatex}\\)`, `A1 for \\(${S} = \\sqrt{${insideLatex}}\\) oe`],
            explanation: `${sign ? "Add" : "Subtract"} \\(${b}${T}\\) and divide by ${a}: \\(${S}^{2} = ${insideLatex}\\).\nTake the square root (\\(${S}\\) is positive): \\(${S} = \\sqrt{${insideLatex}}\\).`
          }
        ]
      };
    }

    // R(c − dS) = aS + b -> cR − dRS = aS + b -> aS + dRS = cR − b -> S = (cR − b)/(a + dR); P is R or R²
    const gather = (P: string, PL: string, root: boolean) => {
      const frac = `\\frac{${a}${S} + ${b}}{${c} - ${co(d)}${S}}`;
      const shown = root ? `\\sqrt{${frac}}` : frac;
      const noFrac = `${c}*${P} - ${times(d)}${P}*${S} = ${a}*${S} + ${b}`;
      const noFracLatex = `${c}${PL} - ${co(d)}${PL}${S} = ${a}${S} + ${b}`;
      const rhs = `${c}*${P} - ${b}`;
      const rhsLatex = `${c}${PL} - ${b}`;
      const answerLatex = `\\frac{${rhsLatex}}{${a} + ${co(d)}${PL}}`;
      const boxes = [
        ...(root ? [{ id: "sq", label: "Working: the equation after squaring both sides", answer: eq(`${R}^2 = (${a}${S} + ${b})/(${c} - ${times(d)}${S})`, [R, S]) }] : []),
        { id: "nofrac", label: "Working: an equation with no fractions", answer: eq(noFrac, [R, S]) },
        { id: "rhs", label: `Working: collect the terms in \\(${S}\\) on the left and the rest on the right. The right-hand side is`, answer: ex(rhs, [R]) },
        {
          id: "ans",
          label: `\\(${S} =\\)`,
          answer: ex(`(${rhs})/(${a} + ${times(d)}${P})`, [R], S),
          commonErrors: [{ match: ex(`(${c}*${P} + ${b})/(${a} - ${times(d)}${P})`, [R], S), feedback: "Check the signs when you move terms across: each term changes sign." }]
        }
      ];
      return {
        stem: `Make \\(${S}\\) the subject of \\(${R} = ${shown}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes,
            rule: { kind: "final" as const, final: "ans", marks: root ? 4 : 3, method: [...(root ? [{ box: "sq", marks: 1 }] : []), { box: "nofrac", marks: 1 }, { box: "rhs", marks: 1 }] },
            markScheme: [
              ...(root ? [`M1 for squaring both sides: \\(${R}^{2} = ${frac}\\)`] : []),
              `M1 for multiplying by the denominator and expanding to a correct equation, e.g. \\(${noFracLatex}\\)`,
              `M1 for the terms in \\(${S}\\) on one side and the rest on the other: \\(${a}${S} + ${co(d)}${PL}${S} = ${rhsLatex}\\)`,
              `A1 for \\(${S} = ${answerLatex}\\) oe`
            ],
            explanation:
              (root ? `Square both sides: \\(${R}^{2} = ${frac}\\).\n` : "") +
              `Multiply both sides by \\(${c} - ${co(d)}${S}\\) and expand: \\(${noFracLatex}\\).\n` +
              `Collect the terms in \\(${S}\\) on one side: \\(${a}${S} + ${co(d)}${PL}${S} = ${rhsLatex}\\).\n` +
              `Factorise: \\(${S}(${a} + ${co(d)}${PL}) = ${rhsLatex}\\), so \\(${S} = ${answerLatex}\\).`
          }
        ]
      };
    };

    if (difficulty === "medium") return gather(R, R, false);
    if (kind === 0) return gather(`${R}^2`, `${R}^{2}`, true);

    // n/S − n/(S + k) = nk/R  ->  R = S(S + k) = S² + kS = (S + h)² − h²  ->  S = −h + √(R + h²)
    const n = a;
    const h = d;
    const k = 2 * h;
    const answerLatex = `-${h} + \\sqrt{${R} + ${h * h}}`;
    return {
      stem: `Make \\(${S}\\) the subject of \\(\\frac{${n}}{${S}} - \\frac{${n}}{${S} + ${k}} = \\frac{${n * k}}{${R}}\\), where \\(${S}\\) and \\(${R}\\) are positive.\nGive your answer in the form \\(${S} = a + \\sqrt{${R} + b}\\), where \\(a\\) and \\(b\\) are integers.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "nofrac", label: "Working: a correct equation with no fractions", answer: eq(`${R} = ${S}^2 + ${k}${S}`, [R, S]) },
            {
              id: "square",
              label: `Working: when the side with \\(${S}\\) is written as \\((${S} + p)^{2} + q\\), the values \\((p, q)\\)`,
              answer: { type: "tuple", items: [{ type: "number", value: h }, { type: "number", value: -h * h }] }
            },
            {
              id: "ans",
              label: `\\(${S} =\\)`,
              answer: ex(`-${h} + sqrt(${R} + ${h * h})`, [R], S),
              commonErrors: [{ match: ex(`${h} + sqrt(${R} + ${h * h})`, [R], S), feedback: `Check the sign: \\((${S} + ${h})^{2} = ${R} + ${h * h}\\) gives \\(${S} + ${h} = \\sqrt{${R} + ${h * h}}\\), so subtract ${h}.` }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 4, method: [{ box: "nofrac", marks: 2 }, { box: "square", marks: 1 }] },
          markScheme: [
            `M1 for starting to clear the fractions and M1 for a correct equation, e.g. \\(${R} = ${S}^{2} + ${k}${S}\\) (both marks for the equation)`,
            `M1 for completing the square: \\(${R} = (${S} + ${h})^{2} - ${h * h}\\)`,
            `A1 for \\(${S} = ${answerLatex}\\) (the positive root only)`
          ],
          explanation:
            `Combine the left-hand side: \\(\\frac{${n}(${S} + ${k}) - ${n}${S}}{${S}(${S} + ${k})} = \\frac{${n * k}}{${S}(${S} + ${k})}\\).\n` +
            `So \\(\\frac{${n * k}}{${S}(${S} + ${k})} = \\frac{${n * k}}{${R}}\\), which gives \\(${R} = ${S}(${S} + ${k}) = ${S}^{2} + ${k}${S}\\).\n` +
            `Complete the square: \\(${R} = (${S} + ${h})^{2} - ${h * h}\\), so \\((${S} + ${h})^{2} = ${R} + ${h * h}\\).\n` +
            `\\(${S}\\) is positive, so take the positive root: \\(${S} = ${answerLatex}\\).`
        }
      ]
    };
  }
});
