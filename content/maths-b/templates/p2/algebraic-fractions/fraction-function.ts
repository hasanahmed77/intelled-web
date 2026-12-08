// AF3 on Paper 2: write a function as a single fraction, then use it (pattern catalogue:
// algebraic-fractions.md; May 2025 P2 Q11(a)). (a) M1 the numerator over the common denominator
// (with B1 for factorising a quadratic denominator on Hard), A1 simplest form; (b) use the result.
// Easy: A/(x + p) + B/(x + q), then f(c) to 3 s.f. Medium: (x + r)/(x + p) − A/(x + q), then f(c).
// Hard: Ax/(quadratic) + B/(x + p) = k/(x + q), then solve f(x) = c (M1 A1).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";
import { add, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { anySpec, bracketsLatex, bracketsValue, fractionSpec } from "../../../lib/fractions-algebra";

type Params = { A: number; B: number; p: number; q: number; r: number; c: number };

const factorised = (value: string): ExpressionSpec => ({ type: "expression", value, variables: ["x"], form: "factorised" });
const sf3 = (value: number): NumberSpec => ({ type: "number", value, accuracy: { kind: "sf", sf: 3 } });
const frac = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;
const L = (k: number) => polyLatex([1, k]);
const at = (p: Poly, x: number) => p.reduce((acc, c) => acc * x + c, 0);
const r3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-algebraic-fractions-fraction-function",
  subject: "maths-b",
  paper: 2,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF3: write a function as a single fraction, then evaluate it or solve f(x) = c",
  pick: (rng) => ({ A: rng.int(1, 7), B: rng.int(1, 7), p: rng.int(-6, 6), q: rng.int(-6, 6), r: rng.int(-6, 6), c: rng.int(2, 9) }),
  accept: ({ A, B, p, q, r, c }, difficulty) => {
    if (p === 0 || q === 0 || p === q) return false;
    if (difficulty === "easy") return A !== B && p > 0 && q > 0;
    if (difficulty === "medium") return r !== 0 && r !== p && r !== q && A > 1 && p > 0 && q > 0;
    if (A > 3 || B > 4) return false;
    const qq = ((A + B) * p) / B;
    // c doesn't divide k, so f(x) = c needs a calculator; the solution isn't where f is undefined
    return Number.isInteger(qq) && Math.abs(qq) <= 12 && (A + B) % c !== 0 && (A + B) / c - qq !== -p && !(A === 1 && B === 1 && p === 2);
  },
  build: ({ A, B, p, q, r, c }, difficulty) => {
    const xv = c + 0.5; // a value to substitute

    if (difficulty === "easy" || difficulty === "medium") {
      const minus = difficulty === "medium";
      const firstTop: Poly = minus ? [1, r] : [A];
      const secondTop: Poly = minus ? [A] : [B];
      const N = add(mul(firstTop, [1, q]), mul(secondTop, [1, p]), minus ? -1 : 1);
      const den = bracketsLatex([[1, p], [1, q]]);
      const shown = `${frac(polyLatex(firstTop), L(p))} ${minus ? "-" : "+"} ${frac(polyLatex(secondTop), L(q))}`;
      const working = `${minus ? `(${polyLatex(firstTop)})` : polyLatex(firstTop)}(${L(q)}) ${minus ? "-" : "+"} ${polyLatex(secondTop)}(${L(p)})`;
      const value = at(N, xv) / ((xv + p) * (xv + q));
      return {
        stem: `The function f is defined by \\(f(x) = ${shown}\\), \\(x > 0\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Write \\(f(x)\\) as a single fraction in its simplest form.",
            boxes: [
              { id: "num", label: `Working: the numerator over \\(${den}\\)`, answer: anySpec(polyValue(N)) },
              { id: "ans", label: "\\(f(x) =\\)", answer: fractionSpec(`(${polyValue(N)})/(${bracketsValue([[1, p], [1, q]])})`) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "num", marks: 1 }] },
            markScheme: [`M1 for \\(${frac(working, den)}\\) oe`, `A1 for \\(${frac(polyLatex(N), den)}\\) oe`],
            explanation: `Common denominator \\(${den}\\): \\(f(x) = ${frac(working, den)} = ${frac(polyLatex(N), den)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the value of \\(f(${xv})\\). Give your answer correct to 3 significant figures.`,
            boxes: [{ id: "ans", answer: sf3(value) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${r3(value)} (awrt)`],
            explanation: `\\(f(${xv}) = ${frac(String(Number(at(N, xv).toFixed(4))), `${xv + p} \\times ${xv + q}`)} = ${r3(value)}\\) to 3 s.f.`
          }
        ]
      };
    }

    const qq = ((A + B) * p) / B;
    const quad = mul([1, p], [1, qq]);
    const k = A + B;
    const N: Poly = [k, B * qq];
    const den = bracketsLatex([[1, p], [1, qq]]);
    const sol = k / c - qq; // k/(x + qq) = c
    return {
      stem: `The function f is defined by \\(f(x) = ${frac(`${A === 1 ? "" : A}x`, polyLatex(quad))} + ${frac(String(B), L(p))}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Express \\(f(x)\\) as one fraction, cancelled as far as possible.\nShow each step of your working.",
          boxes: [
            { id: "fact", label: `Working: \\(${polyLatex(quad)}\\) factorised`, answer: factorised(bracketsValue([[1, p], [1, qq]])) },
            { id: "num", label: `Working: the numerator over \\(${den}\\)`, answer: anySpec(polyValue(N)) },
            {
              id: "ans",
              label: "\\(f(x) =\\)",
              answer: fractionSpec(`${k}/(${polyValue([1, qq])})`),
              commonErrors: [{ match: anySpec(`(${polyValue(N)})/(${polyValue(quad)})`), feedback: `Factorise the numerator: \\(${polyLatex(N)} = ${k}(${L(p)})\\), then cancel \\((${L(p)})\\).` }]
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "fact", marks: 1 }, { box: "num", marks: 1 }] },
          markScheme: [`B1 for \\(${den}\\)`, `M1 for \\(${A === 1 ? "" : A}x + ${B}(${L(qq)})\\) over \\(${den}\\)`, `A1 for \\(${frac(String(k), L(qq))}\\) cao`],
          explanation:
            `\\(${polyLatex(quad)} = ${den}\\), so \\(f(x) = ${frac(`${A === 1 ? "" : A}x + ${B}(${L(qq)})`, den)} = ${frac(`${k}(${L(p)})`, den)} = ${frac(String(k), L(qq))}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Solve \\(f(x) = ${c}\\). Give your answer correct to 3 significant figures.`,
          boxes: [
            { id: "work", label: `Working: \\(${L(qq)} =\\)`, answer: sf3(k / c) },
            { id: "ans", label: "\\(x =\\)", answer: sf3(sol) }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
          markScheme: [`M1 for \\(${L(qq)} = \\frac{${k}}{${c}}\\) oe`, `A1 for ${r3(sol)} (awrt)`],
          explanation: `\\(${frac(String(k), L(qq))} = ${c}\\), so \\(${L(qq)} = \\frac{${k}}{${c}}\\) and \\(x = \\frac{${k}}{${c}} ${qq > 0 ? `- ${qq}` : `+ ${-qq}`} = ${r3(sol)}\\) to 3 s.f.`
        }
      ]
    };
  }
});
