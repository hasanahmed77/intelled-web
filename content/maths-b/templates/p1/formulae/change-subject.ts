// FC2: change the subject of a formula in two steps (pattern catalogue: formulae.md).
// Pearson (May 2025 P1 Q6, P1R Q3, Nov 2025 P1 Q2): M1 for a correct first step, A1 oe.
// Our M1 box is the term containing the new subject on its own (e.g. "5d = ..."), which is the
// first step in every accepted method. Easy: R = aS ± bT². Medium: R = a(S + bT) or R = (aS + bT)/c.
// Hard: R = (bT − aS)/c, the subject's term subtracted.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { gcd } from "../../../lib/algebra";

type Params = { letters: number; a: number; b: number; c: number; sign: number; kind: number };

/** [the formula's subject R, the new subject S, the other letter T] */
const LETTERS: [string, string, string][] = [["g", "d", "f"], ["k", "h", "j"], ["t", "x", "y"], ["v", "u", "w"], ["m", "n", "p"], ["s", "r", "q"]];

const formula = (value: string, R: string, T: string, S: string): ExpressionSpec => ({ type: "expression", value, variables: [R, T], subject: S });
const plain = (latex: string) => latex.replace(/\{(\d+)\}/g, "$1");
const coef = (n: number) => (n === 1 ? "" : String(n));

export default defineTemplate<Params>({
  id: "mb1-formulae-change-subject",
  subject: "maths-b",
  paper: 1,
  topic: "formulae",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FC2: make a letter the subject of a formula in two steps",
  pick: (rng) => ({
    letters: rng.int(0, LETTERS.length - 1),
    a: rng.int(2, 9),
    b: rng.int(2, 9),
    c: rng.int(2, 7),
    sign: rng.int(0, 1),
    kind: rng.int(0, 1)
  }),
  accept: ({ a, b, c }, difficulty) => {
    if (a === b) return false;
    if (difficulty !== "easy") return a !== c && b !== c && gcd(gcd(a, b), c) === 1;
    return true;
  },
  build: ({ letters, a, b, c, sign, kind }, difficulty) => {
    const [R, S, T] = LETTERS[letters];
    const minus = sign === 1;

    if (difficulty === "easy") {
      // R = aS ± bT²  ->  aS = R ∓ bT²  ->  S = (R ∓ bT²)/a
      const T2 = kind ? `${T}^{2}` : T;
      const op = minus ? "-" : "+";
      const back = minus ? "+" : "-";
      const iso = `${R} ${back} ${b}${T2}`;
      const answer = `\\frac{${iso}}{${a}}`;
      return {
        stem: `Make \\(${S}\\) the subject of \\(${R} = ${a}${S} ${op} ${b}${T2}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "step", label: `Working: \\(${a}${S} =\\)`, answer: formula(plain(iso), R, T, S) },
              {
                id: "ans",
                label: `\\(${S} =\\)`,
                answer: formula(plain(`(${iso})/${a}`), R, T, S),
                commonErrors: [{ match: formula(plain(`(${R} ${op} ${b}${T2})/${a}`), R, T, S), feedback: `To move \\(${op} ${b}${T2}\\) to the other side, ${minus ? "add" : "subtract"} it: the sign changes.` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "step", marks: 1 }] },
            markScheme: [`M1 for \\(${a}${S} = ${iso}\\)`, `A1 for \\(${S} = ${answer}\\) oe`],
            explanation: `${minus ? "Add" : "Subtract"} \\(${b}${T2}\\) on both sides: \\(${a}${S} = ${iso}\\).\nDivide both sides by ${a}: \\(${S} = ${answer}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      if (kind === 0) {
        // R = a(S ± bT)  ->  R = aS ± abT  ->  aS = R ∓ abT  ->  S = (R ∓ abT)/a
        const op = minus ? "-" : "+";
        const back = minus ? "+" : "-";
        const iso = `${R} ${back} ${a * b}${T}`;
        return {
          stem: `Make \\(${S}\\) the subject of \\(${R} = ${a}(${S} ${op} ${b}${T})\\)`,
          parts: [
            {
              id: "a",
              label: "",
              stem: "",
              boxes: [
                { id: "step", label: `Working: \\(${a}${S} =\\)`, answer: formula(iso, R, T, S) },
                {
                  id: "ans",
                  label: `\\(${S} =\\)`,
                  answer: formula(`(${iso})/${a}`, R, T, S),
                  commonErrors: [
                    { match: formula(`${R} ${back} ${b}${T}`, R, T, S), feedback: `Divide every term by ${a}: \\(\\frac{${iso}}{${a}} = \\frac{${R}}{${a}} ${back} ${b}${T}\\), not \\(${R} ${back} ${b}${T}\\).` },
                    { match: formula(`(${R} ${back} ${b}${T})/${a}`, R, T, S), feedback: `Multiply out the bracket first: \\(${a}(${S} ${op} ${b}${T}) = ${a}${S} ${op} ${a * b}${T}\\).` }
                  ]
                }
              ],
              rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "step", marks: 1 }] },
              markScheme: [`M1 for \\(${a}${S} = ${iso}\\)`, `A1 for \\(${S} = \\frac{${iso}}{${a}}\\) oe, e.g. \\(\\frac{${R}}{${a}} ${back} ${b}${T}\\)`],
              explanation: `Multiply out the bracket: \\(${R} = ${a}${S} ${op} ${a * b}${T}\\), so \\(${a}${S} = ${iso}\\).\nDivide by ${a}: \\(${S} = \\frac{${iso}}{${a}}\\), which is also \\(\\frac{${R}}{${a}} ${back} ${b}${T}\\).`
            }
          ]
        };
      }
      // R = (aS ± bT)/c  ->  cR = aS ± bT  ->  aS = cR ∓ bT  ->  S = (cR ∓ bT)/a
      const op = minus ? "-" : "+";
      const back = minus ? "+" : "-";
      const iso = `${c}${R} ${back} ${b}${T}`;
      return {
        stem: `Make \\(${S}\\) the subject of \\(${R} = \\frac{${a}${S} ${op} ${b}${T}}{${c}}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "step", label: `Working: \\(${a}${S} =\\)`, answer: formula(iso, R, T, S) },
              {
                id: "ans",
                label: `\\(${S} =\\)`,
                answer: formula(`(${iso})/${a}`, R, T, S),
                commonErrors: [{ match: formula(`(${R} ${back} ${b}${T})*${c}/${a}`, R, T, S), feedback: `Multiply both sides by ${c} first: \\(${c}${R} = ${a}${S} ${op} ${b}${T}\\). Only \\(${R}\\) is multiplied by ${c}.` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "step", marks: 1 }] },
            markScheme: [`M1 for \\(${a}${S} = ${iso}\\)`, `A1 for \\(${S} = \\frac{${iso}}{${a}}\\) oe`],
            explanation: `Multiply both sides by ${c}: \\(${c}${R} = ${a}${S} ${op} ${b}${T}\\).\n${minus ? "Add" : "Subtract"} \\(${b}${T}\\): \\(${a}${S} = ${iso}\\). Divide by ${a}: \\(${S} = \\frac{${iso}}{${a}}\\).`
          }
        ]
      };
    }

    // R = (bT − aS)/c  ->  cR = bT − aS  ->  aS = bT − cR  ->  S = (bT − cR)/a
    const iso = `${b}${T} - ${c}${R}`;
    return {
      stem: `Make \\(${S}\\) the subject of \\(${R} = \\frac{${b}${T} - ${coef(a)}${S}}{${c}}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "step", label: `Working: \\(${a}${S} =\\)`, answer: formula(iso, R, T, S) },
            {
              id: "ans",
              label: `\\(${S} =\\)`,
              answer: formula(`(${iso})/${a}`, R, T, S),
              commonErrors: [{ match: formula(`(${c}${R} - ${b}${T})/${a}`, R, T, S), feedback: `Check the signs: from \\(${c}${R} = ${b}${T} - ${a}${S}\\), adding \\(${a}${S}\\) and subtracting \\(${c}${R}\\) gives \\(${a}${S} = ${iso}\\).` }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "step", marks: 1 }] },
          markScheme: [`M1 for \\(${a}${S} = ${iso}\\)`, `A1 for \\(${S} = \\frac{${iso}}{${a}}\\) oe, e.g. \\(\\frac{${c}${R} - ${b}${T}}{-${a}}\\)`],
          explanation:
            `Multiply both sides by ${c}: \\(${c}${R} = ${b}${T} - ${a}${S}\\).\n` +
            `Add \\(${a}${S}\\) and subtract \\(${c}${R}\\) on both sides: \\(${a}${S} = ${iso}\\).\n` +
            `Divide by ${a}: \\(${S} = \\frac{${iso}}{${a}}\\).`
        }
      ]
    };
  }
});
