// AD1 + AD2: R cos(x ± α), then greatest and least values and equations (pattern catalogue: trigonometric-addition-formulae.md).
// Spec: 3F Expressions for a cos θ + b sin θ.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { dp, type Pattern } from "../../../lib/common";
import { listL, safe1dp, safeDp, setDp, solveDeg } from "../../../lib/trig";

/**
 * easy: a Pythagorean pair (R whole), α in degrees; the greatest value of f and the smallest positive x for it.
 * medium: R a surd, α in radians; the least value of k/(c + f(x)).
 * hard: a cos 2x + b sin 2x in degrees: R and α, then solve = d (four solutions).
 */
type Params = { a: number; b: number; sine: boolean; k: number; m: number; d: number };

const PAIRS = [[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [15, 8], [7, 24], [24, 7], [6, 8], [8, 6], [9, 12], [12, 9], [20, 21], [21, 20]];
const D = 180 / Math.PI;
/** √n as a simplest surd: [k, r] with n = k²r. */
function surd(n: number): [number, number] {
  let k = 1;
  for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; break; }
  return [k, n / (k * k)];
}
const surdL = (n: number) => { const [k, r] = surd(n); return r === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${r}}`; };
const root = (n: number): ExactSpec => ({ type: "exact", value: `sqrt(${n})` });

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const [a, b] = difficulty === "easy" ? rng.pick(PAIRS) : [rng.int(1, 9), rng.int(1, 9)];
    return { a, b, sine: rng.bool(), k: rng.int(2, 12), m: rng.int(1, 4), d: rng.pick([-1, 1]) * rng.int(1, 9) };
  },
  accept(v, difficulty) {
    const n = v.a * v.a + v.b * v.b;
    const al = Math.atan(v.b / v.a);
    if (difficulty === "easy") return safe1dp([al * D]);
    if (v.a === v.b || surd(n)[1] === 1) return false;
    if (difficulty === "medium") return safeDp([al], 3);
    return v.d * v.d < 0.9 * n && safe1dp([al * D, ...solveDeg("cos", v.d / Math.sqrt(n), 2, v.sine ? al * D : -al * D)]);
  },
  build(v, difficulty) {
    // cosine: a cos x + b sin x = R cos(x - α), tan α = b/a. sine flag: a cos x - b sin x = R cos(x + α), same α.
    const n = v.a * v.a + v.b * v.b, R = Math.sqrt(n), al = Math.atan(v.b / v.a);
    const co = (k: number) => (k === 1 ? "" : `${k}`);
    const A = difficulty === "hard" ? "2x" : "x";
    const op = v.sine ? "-" : "+", inv = v.sine ? "+" : "-";
    const fL = `${co(v.a)}\\cos ${A} ${op} ${co(v.b)}\\sin ${A}`;
    const form = `R\\cos(${A} ${inv} \\alpha)`;
    const rad = difficulty === "medium";
    const alpha = rad ? dp(al, 3) : dp(al * D, 1);
    const alL = rad ? `${al.toFixed(3)}` : `${(al * D).toFixed(1)}^{\\circ}`;
    const partA = (bound: string) => ({
      id: "a", label: "(a)",
      stem: `Express \\(f(x)\\) in the form \\(${form}\\), where \\(R > 0\\) and \\(${bound}\\). Give \\(R\\) ${rad || difficulty === "hard" ? "exactly" : "as a whole number"} and \\(\\alpha\\) to ${rad ? "3 decimal places" : "1 decimal place"}.`,
      boxes: [
        { id: "r", label: "\\(R =\\)", answer: root(n) },
        { id: "al", label: rad ? "\\(\\alpha =\\) (radians)" : "\\(\\alpha =\\) (degrees)", answer: alpha, commonErrors: v.a === v.b ? [] : [{ match: rad ? dp(Math.PI / 2 - al, 3) : dp(90 - al * D, 1), feedback: `Compare the two sides: \\(R\\cos\\alpha = ${v.a}\\) and \\(R\\sin\\alpha = ${v.b}\\), so \\(\\tan\\alpha = \\frac{${v.b}}{${v.a}}\\), not the other way up.` }] }
      ],
      rule: { kind: "each" as const, marks: { r: 1, al: 2 } },
      markScheme: [`B1 (1 mark) for \\(R = ${surdL(n)}\\)`, `M1 A1 (2 marks) for \\(\\tan\\alpha = \\frac{${v.b}}{${v.a}}\\), \\(\\alpha = ${alL}\\)`],
      explanation: `Expand \\(${form} = R\\cos ${A}\\cos\\alpha ${op} R\\sin ${A}\\sin\\alpha\\) and compare: \\(R\\cos\\alpha = ${v.a}\\) and \\(R\\sin\\alpha = ${v.b}\\). So \\(R = \\sqrt{${v.a}^{2} + ${v.b}^{2}} = ${surdL(n)}\\) and \\(\\tan\\alpha = \\frac{${v.b}}{${v.a}}\\), \\(\\alpha = ${alL}\\).`
    });
    if (difficulty === "easy") {
      const x = v.sine ? 360 - al * D : al * D;
      return {
        stem: `\\(f(x) = ${fL}\\), where \\(x\\) is in degrees.`,
        parts: [
          partA("0 < \\alpha < 90^{\\circ}"),
          {
            id: "b", label: "(b)", stem: "Write down the greatest value of \\(f(x)\\), and find the smallest positive value of \\(x\\) that gives it, to 1 decimal place.",
            boxes: [{ id: "g", label: "Greatest value:", answer: { type: "number", value: R } }, { id: "x", label: "\\(x =\\)", answer: dp(x, 1) }],
            rule: { kind: "each", marks: { g: 1, x: 1 } },
            markScheme: [`B1 (1 mark) for \\(${R}\\)`, `B1 (1 mark) for \\(x = ${x.toFixed(1)}^{\\circ}\\)`],
            explanation: `The greatest value of a cosine is \\(1\\), so the greatest value of \\(f(x)\\) is \\(${R}\\). It happens when \\(x ${inv} ${alL} = ${v.sine ? "360^{\\circ}" : "0"}\\), so \\(x = ${x.toFixed(1)}^{\\circ}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const c = Math.ceil(R) + v.m;
      return {
        stem: `\\(f(x) = ${fL}\\), where \\(x\\) is in radians.`,
        parts: [
          partA("0 < \\alpha < \\frac{\\pi}{2}"),
          {
            id: "b", label: "(b)", stem: `Find the exact least value of \\(\\frac{${v.k}}{${c} + f(x)}\\).`,
            boxes: [{ id: "g", label: "Least value:", answer: { type: "exact", value: `${v.k}/(${c} + sqrt(${n}))` }, commonErrors: [{ match: { type: "exact", value: `${v.k}/(${c} - sqrt(${n}))` }, feedback: "That is the greatest value. A fraction is least when its denominator is greatest." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for using \\(f(x) = ${surdL(n)}\\)`, `A1 (2 marks) for \\(\\frac{${v.k}}{${c} + ${surdL(n)}}\\) or an equal exact value`],
            explanation: `The fraction is least when the denominator is greatest. The greatest value of \\(f(x)\\) is \\(R = ${surdL(n)}\\), so the least value is \\(\\frac{${v.k}}{${c} + ${surdL(n)}}\\).`
          }
        ]
      };
    }
    const xs = solveDeg("cos", v.d / R, 2, v.sine ? al * D : -al * D);
    return {
      stem: `\\(f(x) = ${fL}\\), where \\(x\\) is in degrees.`,
      parts: [
        partA("0 < \\alpha < 90^{\\circ}"),
        {
          id: "b", label: "(b)", stem: `Solve \\(f(x) = ${v.d}\\) for \\(0 \\le x < 360^{\\circ}\\), giving your answers to 1 decimal place.`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: setDp(xs), commonErrors: [{ match: setDp(xs.filter((t) => t < 180)), feedback: "\\(2x\\) covers two full turns, so there are four solutions." }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 (on the paper) for \\(\\cos(2x ${inv} ${alL}) = \\frac{${v.d}}{${surdL(n)}}\\)`, "M1 (on the paper) for finding values of the bracket over two full turns", `A1 A1 (4 marks) for \\(x = ${listL(xs)}\\) and no others`],
          explanation: `\\(\\cos(2x ${inv} ${alL}) = \\frac{${v.d}}{${surdL(n)}}\\), so \\(2x ${inv} ${alL} = \\pm ${(Math.acos(v.d / R) * D).toFixed(2)}^{\\circ}\\), plus multiples of \\(360^{\\circ}\\). Keep the unrounded \\(\\alpha\\), ${v.sine ? "subtract" : "add"} it and halve: \\(x = ${listL(xs)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-addition-r-form",
  subject: "ial-maths", paper: 3, topic: "trigonometric-addition-formulae", specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "AD1 + AD2: R cos(x ± α), extreme values, equations",
  ...pattern
});
