// FC1: substitute values into an algebraic expression (pattern catalogue: formulae.md).
// Pearson (Nov 2025 P1 Q7, May 2026 P1R Q5): M1 for a correct substitution (our box: the value of
// the numerator), A1 cao / oe. Easy: linear numerator over a number. Medium: a square of a negative in
// the numerator. Hard: squares in the denominator, a fraction answer.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec, NumberSpec } from "@/features/marking/types";
import { gcd } from "../../../lib/algebra";

type Params = { pair: number; A: number; B: number; C: number; D: number; u: number; v: number };

const PAIRS: [string, string][] = [["p", "q"], ["a", "b"], ["m", "n"], ["x", "y"], ["c", "d"], ["s", "t"]];

const num = (value: number): NumberSpec => ({ type: "number", value });
const frac = (n: number, d: number): ExactSpec => {
  const g = gcd(n, d) * Math.sign(d);
  return { type: "exact", value: d / g === 1 ? `${n / g}` : `${n / g}/${d / g}` };
};
/** a term like "3p", "-2q", "+ 4pq" in LaTeX; first term has no leading +. */
const term = (k: number, body: string, first: boolean) => {
  const sign = k < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
  const n = Math.abs(k);
  return `${sign}${n === 1 && body ? "" : n}${body}`;
};
/** A value in brackets when negative: (−5). */
const br = (n: number) => (n < 0 ? `(${n})` : `${n}`);
const fracLatex = (n: number, d: number) => {
  const g = gcd(n, d) * Math.sign(d);
  const [a, b] = [n / g, d / g];
  return b === 1 ? `${a}` : `${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${b}}`;
};

/**
 * Medium: (A u v + B v²) / (C u + D). The denominator is one of the numerator's factors (not ±1),
 * chosen by the picked D, so the answer is whole; null when no factor gives a small non-zero D.
 */
function medium(A: number, B: number, C: number, pick: number, u: number, v: number) {
  const top = A * u * v + B * v * v;
  if (top === 0) return null;
  const factors: number[] = [];
  for (let f = 2; f <= Math.abs(top); f++) if (top % f === 0) factors.push(f, -f);
  const options = factors.filter((f) => {
    const D = f - C * u;
    return D !== 0 && Math.abs(D) <= 9;
  });
  if (!options.length) return null;
  const bottom = options[(pick + 5) % options.length];
  return { top, bottom, D: bottom - C * u };
}

export default defineTemplate<Params>({
  id: "mb1-formulae-substitute",
  subject: "maths-b",
  paper: 1,
  topic: "formulae",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FC1: substitute negative values into an algebraic fraction",
  pick: (rng) => ({
    pair: rng.int(0, PAIRS.length - 1),
    A: rng.int(-5, 5),
    B: rng.int(-5, 5),
    C: rng.int(2, 6),
    D: rng.int(-5, 5),
    u: rng.int(-6, 6),
    v: rng.int(-6, 6)
  }),
  accept: ({ A, B, C, D, u, v }, difficulty) => {
    if (Math.abs(A) < 2 || Math.abs(B) < 2 || u === 0 || v === 0 || Math.abs(u) === 1 || Math.abs(v) === 1) return false;
    if (u > 0 && v > 0) return false; // at least one negative value
    if (difficulty === "easy") {
      const top = A * u + B * v;
      return top !== 0 && top % C === 0 && top / C !== 1 && A * Math.abs(u) + B * Math.abs(v) !== top;
    }
    if (difficulty === "medium") return v < 0 && Math.abs(v) <= 5 && medium(A, B, C, D, u, v) !== null;
    // (A u + B v) / (u² + v²): a fraction, not whole
    const top = A * u + B * v;
    const bottom = u * u + v * v;
    return top !== 0 && top % bottom !== 0 && Math.abs(u) <= 5 && Math.abs(v) <= 5 && Math.abs(u) !== Math.abs(v);
  },
  build: ({ pair, A, B, C, D: pickedD, u, v }, difficulty) => {
    let D = pickedD;
    const [P, Q] = PAIRS[pair];
    const when = `when \\(${P} = ${u}\\) and \\(${Q} = ${v}\\)`;

    if (difficulty === "easy") {
      const top = A * u + B * v;
      const shown = `\\frac{${term(A, P, true)}${term(B, Q, false)}}{${C}}`;
      return {
        stem: `Find the value of \\(${shown}\\) ${when}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "top", label: "Working: the value of the numerator", answer: num(top) },
              {
                id: "ans",
                answer: frac(top, C),
                commonErrors: [{ match: frac(A * Math.abs(u) + B * Math.abs(v), C), feedback: `Keep the minus sign when you put in a negative value: use \\(${br(u < 0 ? u : v)}\\), in brackets.` }]
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "top", marks: 1 }] },
            markScheme: [`M1 for the numerator, \\(${A} \\times ${br(u)} + ${br(B)} \\times ${br(v)} = ${top}\\)`, `A1 for ${top / C} cao`],
            explanation: `Put the numbers in, with negatives in brackets: the numerator is \\(${A} \\times ${br(u)} + ${br(B)} \\times ${br(v)} = ${A * u} + ${br(B * v)} = ${top}\\).\nDivide by ${C}: \\(${top} \\div ${C} = ${top / C}\\).`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const { top, bottom, D: d } = medium(A, B, C, D, u, v)!;
      D = d;
      const shown = `\\frac{${term(A, P + Q, true)}${term(B, `${Q}^{2}`, false)}}{${C}${P}${D < 0 ? " - " : " + "}${Math.abs(D)}}`;
      const wrongTop = A * u * v - B * v * v; // (−5)² taken as −25
      return {
        stem: `Find the value of \\(${shown}\\) ${when}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [
              { id: "top", label: "Working: the value of the numerator", answer: num(top) },
              {
                id: "ans",
                answer: frac(top, bottom),
                commonErrors: wrongTop % bottom === 0 && wrongTop !== top ? [{ match: frac(wrongTop, bottom), feedback: `Squaring a negative number gives a positive answer: \\(${br(v)}^{2} = ${v * v}\\).` }] : []
              }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "top", marks: 1 }] },
            markScheme: [`M1 for a correct substitution, e.g. numerator \\(${A} \\times ${br(u)} \\times ${br(v)} + ${br(B)} \\times ${br(v)}^{2} = ${top}\\)`, `A1 for ${top / bottom} cao`],
            explanation:
              `Numerator: \\(${A} \\times ${br(u)} \\times ${br(v)} + ${br(B)} \\times ${br(v)}^{2} = ${A * u * v} + ${br(B * v * v)} = ${top}\\) (a negative squared is positive).\n` +
              `Denominator: \\(${C} \\times ${br(u)} + ${br(D)} = ${bottom}\\).\n` +
              `So the value is \\(${top} \\div ${br(bottom)} = ${top / bottom}\\).`
          }
        ]
      };
    }

    const top = A * u + B * v;
    const bottom = u * u + v * v;
    const shown = `\\frac{${term(A, P, true)}${term(B, Q, false)}}{${P}^{2} + ${Q}^{2}}`;
    const neg = u < 0 ? u : v;
    const wrongBottom = bottom - 2 * neg * neg; // a negative squared taken as negative
    return {
      stem: `Find the value of \\(${shown}\\) ${when}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "top", label: "Working: the value of the numerator", answer: num(top) },
            {
              id: "ans",
              answer: frac(top, bottom),
              commonErrors: wrongBottom !== 0 && top * wrongBottom !== top * bottom ? [{ match: frac(top, wrongBottom), feedback: `Squaring a negative number gives a positive answer: \\(${br(neg)}^{2} = ${neg * neg}\\).` }] : []
            }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "top", marks: 1 }] },
          markScheme: [`M1 for a correct substitution, e.g. \\(\\frac{${A} \\times ${br(u)} + ${br(B)} \\times ${br(v)}}{${br(u)}^{2} + ${br(v)}^{2}}\\)`, `A1 for \\(${fracLatex(top, bottom)}\\) oe`],
          explanation:
            `Numerator: \\(${A} \\times ${br(u)} + ${br(B)} \\times ${br(v)} = ${top}\\).\n` +
            `Denominator: \\(${br(u)}^{2} + ${br(v)}^{2} = ${u * u} + ${v * v} = ${bottom}\\).\n` +
            `So the value is \\(\\frac{${top}}{${bottom}}${gcd(top, bottom) > 1 ? ` = ${fracLatex(top, bottom)}` : ""}\\).`
        }
      ]
    };
  }
});
