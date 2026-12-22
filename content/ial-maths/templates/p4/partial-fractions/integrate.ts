// PF3: integrating with partial fractions (pattern catalogue: partial-fractions.md). PF4 is asked under binomial series.
// Spec: 4B Partial fractions.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, gcd, polyAdd, polyLatex, polyMul, type Pattern } from "../../../lib/common";
import { konst } from "../../../lib/models";

/**
 * easy: two factors, the indefinite integral for x > something.
 * medium: two factors, a definite integral as a single exact logarithm expression.
 * hard: a repeated factor: a definite integral as p + ln terms.
 */
type Params = { A: number; B: number; C: number; f: number[]; g: number[]; hi: number };

const num = (value: number) => ({ type: "number" as const, value });
const scale = (p: number[], k: number) => p.map((c) => c * k);
const at = (p: number[], x: number) => p[0] * x + p[1];
const lead = (n: number, d: number) => { const r = Q(n, d), s = fracLatex(r[0], r[1]); return s === "1" ? "" : s === "-1" ? "-" : s; };
const plus = (n: number, d: number, body: string) => `${n < 0 ? "-" : "+"} ${lead(Math.abs(n), d)}${body}`;

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { A: rng.int(1, 6), B: nz(6), C: nz(6), f: [rng.pick([1, 1, 2, 3]), rng.int(1, 5)], g: [rng.pick([1, 1, 2]), rng.int(1, 5)], hi: rng.int(1, 5) };
  },
  accept(v, difficulty) {
    const { f, g } = v;
    if (gcd(f[0], f[1]) !== 1 || gcd(g[0], g[1]) !== 1 || f[0] * g[1] === f[1] * g[0]) return false;
    return difficulty === "easy" || v.hi <= 4;
  },
  build(v, difficulty) {
    const { A, B, C, f, g, hi } = v;
    const [Lf, Lg] = [polyLatex(f), polyLatex(g)];
    if (difficulty !== "hard") {
      const top = polyAdd(scale(g, A), scale(f, B));
      const frac = `\\frac{${polyLatex(top)}}{(${Lf})(${Lg})}`;
      const partA = {
        id: "a", label: "(a)", stem: `Find the values of the constants \\(A\\) and \\(B\\) for which \\(f(x) = \\frac{A}{${Lf}} + \\frac{B}{${Lg}}\\).`,
        boxes: [{ id: "a", label: "\\(A =\\)", answer: num(A) }, { id: "b", label: "\\(B =\\)", answer: num(B) }],
        rule: { kind: "each" as const, marks: { a: 2, b: 1 } as Record<string, number> },
        markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`],
        explanation: `\\(${polyLatex(top)} = A(${Lg}) + B(${Lf})\\). Choose \\(x\\) to make each bracket zero in turn: \\(A = ${A}\\) and \\(B = ${B}\\).`
      };
      const FL = `${lead(A, f[0])}\\ln(${Lf}) ${plus(B, g[0], `\\ln(${Lg})`)}`;
      const F = `(${A}/${f[0]})*ln(${f[0]}*x + ${f[1]}) + (${B}/${g[0]})*ln(${g[0]}*x + ${g[1]})`;
      const slip = `${A}*ln(${f[0]}*x + ${f[1]}) + (${B})*ln(${g[0]}*x + ${g[1]})`;
      const k = Math.max(f[0], g[0]);
      if (difficulty === "easy") {
        return {
          stem: `\\(f(x) = ${frac}\\), \\(x > 0\\).`,
          parts: [partA, {
            id: "b", label: "(b)", stem: "Hence find \\(\\int f(x)\\,dx\\).",
            boxes: [{ id: "f", label: "", answer: expr(F, ["x"], { plusConstant: true }), commonErrors: k === 1 ? [] : [{ match: expr(slip, ["x"], { plusConstant: true }), feedback: `Divide by the coefficient of \\(x\\): \\(\\int \\frac{1}{${f[0] > 1 ? Lf : Lg}}\\,dx = \\frac{1}{${f[0] > 1 ? f[0] : g[0]}}\\ln(${f[0] > 1 ? Lf : Lg})\\).` }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: ["M1 (on the paper) for a term in \\(\\ln\\)", `A1 A1 (3 marks) for \\(${FL} + c\\)`],
            explanation: `Integrate each fraction to a logarithm, and divide by the coefficient of \\(x\\): \\(${FL} + c\\).`
          }]
        };
      }
      const [r1, r2] = [Q(at(f, hi), f[1]), Q(at(g, hi), g[1])];
      const lnL = (r: [number, number]) => (r[1] === 1 ? `\\ln ${r[0]}` : `\\ln\\left(${fracLatex(r[0], r[1])}\\right)`);
      const ansL = `${lead(A, f[0])}${lnL(r1)} ${plus(B, g[0], lnL(r2))}`;
      return {
        stem: `\\(f(x) = ${frac}\\), \\(x \\ge 0\\).`,
        parts: [partA, {
          id: "b", label: "(b)", stem: `Hence find the exact value of \\(\\int_{0}^{${hi}} f(x)\\,dx\\).`,
          boxes: [
            { id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(F) },
            { id: "v", label: "Value:", answer: konst(`(${A}/${f[0]})*ln(${r1[0]}/${r1[1]}) + (${B}/${g[0]})*ln(${r2[0]}/${r2[1]})`) }
          ],
          rule: { kind: "final", final: "v", marks: 5, method: [{ box: "f", marks: 3 }] },
          markScheme: [`M1 A1 A1 (3 marks) for \\(${FL}\\)`, `M1 A1 (5 in all) for using both limits: \\(${ansL}\\) or an equal exact value`],
          explanation: `The integral is \\(\\left[${FL}\\right]_{0}^{${hi}}\\). Use \\(\\ln p - \\ln q = \\ln\\frac{p}{q}\\) for each logarithm: \\(${ansL}\\).`
        }]
      };
    }
    // A/f + B/g + C/g²
    const top = polyAdd(polyAdd(scale(polyMul(g, g), A), scale(polyMul(f, g), B)), scale(f, C));
    const [r1, r2] = [Q(at(f, hi), f[1]), Q(at(g, hi), g[1])];
    const lnL = (r: [number, number]) => (r[1] === 1 ? `\\ln ${r[0]}` : `\\ln\\left(${fracLatex(r[0], r[1])}\\right)`);
    // ∫ C/g² = -C/(g0 g): from 0 to hi: C/g0 (1/g(0) - 1/g(hi))
    const q = Q(C * (at(g, hi) - g[1]), g[0] * g[1] * at(g, hi));
    const FL = `${lead(A, f[0])}\\ln(${Lf}) ${plus(B, g[0], `\\ln(${Lg})`)} ${C < 0 ? "+" : "-"} \\frac{${Math.abs(C)}}{${g[0] === 1 ? Lg : `${g[0]}(${Lg})`}}`;
    const ansL = `${fracLatex(q[0], q[1])} ${plus(A, f[0], lnL(r1))} ${plus(B, g[0], lnL(r2))}`;
    return {
      stem: `\\(f(x) = \\frac{${polyLatex(top)}}{(${Lf})(${Lg})^{2}}\\), \\(x \\ge 0\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Find the values of the constants \\(A\\), \\(B\\) and \\(C\\) for which \\(f(x) = \\frac{A}{${Lf}} + \\frac{B}{${Lg}} + \\frac{C}{(${Lg})^{2}}\\).`,
          boxes: [{ id: "a", label: "\\(A =\\)", answer: num(A) }, { id: "b", label: "\\(B =\\)", answer: num(B) }, { id: "c", label: "\\(C =\\)", answer: num(C) }],
          rule: { kind: "each", marks: { a: 2, b: 1, c: 1 } },
          markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`, `A1 (1 mark) for \\(C = ${C}\\)`],
          explanation: `\\(${polyLatex(top)} = A(${Lg})^{2} + B(${Lf})(${Lg}) + C(${Lf})\\). Choose \\(x\\) to make each bracket zero for \\(A = ${A}\\) and \\(C = ${C}\\). Then compare the \\(x^{2}\\) terms for \\(B = ${B}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Hence find the exact value of \\(\\int_{0}^{${hi}} f(x)\\,dx\\).`,
          boxes: [
            { id: "r", label: "The part of the value without logarithms:", answer: exactQ(q), commonErrors: [{ match: exactQ(Q(-q[0], q[1])), feedback: `\\(\\int (${Lg})^{-2}\\,dx\\) is negative: \\(-\\frac{1}{${g[0] === 1 ? "" : g[0]}(${Lg})}\\).` }] },
            { id: "v", label: "The whole value:", answer: konst(`${q[0]}/${q[1]} + (${A}/${f[0]})*ln(${r1[0]}/${r1[1]}) + (${B}/${g[0]})*ln(${r2[0]}/${r2[1]})`) }
          ],
          rule: { kind: "final", final: "v", marks: 6, method: [{ box: "r", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(\\int \\frac{${C}}{(${Lg})^{2}}\\,dx\\) with both limits: \\(${fracLatex(q[0], q[1])}\\)`, "M1 A1 (on the paper) for both logarithm terms", `M1 A1 (6 in all) for \\(${ansL}\\) or an equal exact value`],
          explanation: `The integral is \\(\\left[${FL}\\right]_{0}^{${hi}}\\). The last term gives \\(${fracLatex(q[0], q[1])}\\), and the logarithms combine to give \\(${ansL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-partial-fractions-integrate",
  subject: "ial-maths", paper: 4, topic: "partial-fractions", specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PF3: integrating partial fractions",
  ...pattern
});
