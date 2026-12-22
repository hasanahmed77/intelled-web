// BS2 + BS3: unknown constants from coefficients, and approximations (pattern catalogue: binomial-series.md).
// Spec: 4D Binomial series.
import { defineTemplate } from "@/features/content/template";
import { Q, add, dp, exactQ, fracLatex, mul, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { dec } from "../../../lib/models";
import { safeDp } from "../../../lib/trig";

/**
 * easy: (1 + ax)ⁿ with n given and the x coefficient given: a, then the x² coefficient.
 * medium: a and n from the x and x² coefficients.
 * hard: an expansion of √(1 + bx) given: substitute x = 0.01 to estimate a surd.
 */
type R = [number, number];
type Params = { a: number; n: R; s: number };

const NS: R[] = [[1, 2], [-1, 2], [1, 3], [-1, 3], [-1, 1], [-2, 1], [-3, 1], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 4], [3, 4], [-1, 4], [-4, 1]];
const L = (r: R) => fracLatex(r[0], r[1]);
const signL = (r: R, body: string) => { const m = L([Math.abs(r[0]), r[1]]); return `${r[0] < 0 ? "-" : "+"} ${m === "1" && body ? "" : m}${body}`; };

/**
 * N k² = m² + b with b small, so k√N = m√(1 + bx) at x = 1/m² (0.01, 0.0025, 0.000625 or 0.0004).
 * e.g. 7√2 = √98 = 10√(1 - 2x), so √2 = (10/7)√(1 - 2x).
 */
const SURDS: Array<{ N: number; k: number; b: number; m: number }> = [];
for (const m of [10, 20, 40, 50]) for (let N = 2; N <= 97; N++) {
  if ([4, 9, 16, 25, 49].some((q) => N % q === 0)) continue;
  for (let k = 1; k <= 14; k++) {
    const b = N * k * k - m * m, t = b / (m * m);
    const est = (m / k) * (1 + t / 2 - (t * t) / 8);
    if (b !== 0 && Math.abs(b) <= 25 && (m === 10 || k % 2 === 1 && k % 5 !== 0) && safeDp([est], 5)) SURDS.push({ N, k, b, m });
  }
}

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.pick([-1, 1]) * rng.int(1, 9), n: rng.pick(NS), s: rng.int(0, SURDS.length - 1) }),
  build(v, difficulty) {
    const { a, n } = v;
    const c1 = mul(n, Q(a)), c2 = mul(mul(Q(1, 2), mul(n, add(n, Q(-1)))), Q(a * a));
    const nL = n[1] === 1 ? `${n[0]}` : `${n[0] < 0 ? "-" : ""}\\frac{${Math.abs(n[0])}}{${n[1]}}`;
    if (difficulty === "easy") {
      return {
        stem: `The expansion of \\((1 + ax)^{${nL}}\\) in ascending powers of \\(x\\) begins \\(1 ${signL(c1, "x")} + kx^{2} + \\ldots\\), where \\(a\\) and \\(k\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(a\\) and \\(k\\).",
          boxes: [{ id: "a", label: "\\(a =\\)", answer: { type: "number", value: a } }, { id: "k", label: "\\(k =\\)", answer: exactQ(c2), commonErrors: [{ match: exactQ(mul(Q(2), c2)), feedback: "The \\(x^{2}\\) coefficient is \\(\\frac{n(n - 1)}{2}a^{2}\\). Don't forget to divide by \\(2\\)." }] }],
          rule: { kind: "each", marks: { a: 2, k: 2 } },
          markScheme: [`M1 A1 (2 marks) for \\(${nL}a = ${L(c1)}\\), \\(a = ${a}\\)`, `M1 A1 (2 marks) for \\(k = \\frac{n(n - 1)}{2}a^{2} = ${L(c2)}\\)`],
          explanation: `The \\(x\\) coefficient is \\(na\\), so \\(${nL}a = ${L(c1)}\\) and \\(a = ${a}\\). The \\(x^{2}\\) coefficient is \\(\\frac{n(n - 1)}{2}a^{2}\\), so \\(k = ${L(c2)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `The expansion of \\((1 + ax)^{n}\\) in ascending powers of \\(x\\) begins \\(1 ${signL(c1, "x")} ${signL(c2, "x^{2}")} + \\ldots\\), where \\(a\\) and \\(n\\) are constants and \\(n\\) is not a positive integer.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(n\\) and \\(a\\).",
          boxes: [{ id: "n", label: "\\(n =\\)", answer: exactQ(n) }, { id: "a", label: "\\(a =\\)", answer: { type: "number", value: a } }],
          rule: { kind: "each", marks: { n: 3, a: 2 } },
          markScheme: [`B1 (on the paper) for \\(na = ${L(c1)}\\)`, `M1 (on the paper) for \\(\\frac{n(n - 1)}{2}a^{2} = ${L(c2)}\\) and removing \\(a\\)`, `A1 (3 marks) for \\(n = ${nL}\\)`, `A1 (2 marks) for \\(a = ${a}\\)`],
          explanation: `\\(na = ${L(c1)}\\) and \\(\\frac{n(n - 1)}{2}a^{2} = ${L(c2)}\\). Divide the second equation by the square of the first: \\(\\frac{n - 1}{2n} = ${L(mul(c2, [c1[1] ** 2, c1[0] ** 2]))}\\). Solve to get \\(n = ${nL}\\), and then \\(a = ${a}\\).`
        }]
      };
    }
    // hard: k√N = m√(1 + b/m²)
    const { N, k, b, m } = SURDS[v.s], M = m * m, at = dec(1 / M);
    const series: R[] = [Q(1), Q(b, 2), Q(-b * b, 8)];
    const bx = `${Math.abs(b) === 1 ? "" : Math.abs(b)}x`;
    const eN = Q(8 * M * M + 4 * M * b - b * b, 8 * M * M);
    const est2 = mul(Q(m, k), eN);
    return {
      stem: `The expansion of \\(\\sqrt{1 ${b < 0 ? "-" : "+"} ${bx}}\\) in ascending powers of \\(x\\) begins \\(1 ${signL(series[1], "x")} ${signL(series[2], "x^{2}")} + \\ldots\\)`,
      parts: [
        {
          id: "a", label: "(a)", stem: `When \\(x = ${at}\\), \\(\\sqrt{1 ${b < 0 ? "-" : "+"} ${bx}} = p\\sqrt{${N}}\\), where \\(p\\) is a rational number. Find the value of \\(p\\).`,
          boxes: [{ id: "p", label: "\\(p =\\)", answer: exactQ(Q(k, m)) }],
          rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\sqrt{${dec(1 + b / M)}} = \\sqrt{\\frac{${M + b}}{${M}}}\\)`, `A1 (2 marks) for \\(p = ${L(Q(k, m))}\\)`],
          explanation: `\\(1 ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${at} = ${dec(1 + b / M)} = \\frac{${M + b}}{${M}}\\)${k === 1 ? "" : `, and \\(${M + b} = ${k}^{2} \\times ${N}\\)`}. So the square root is \\(\\frac{${k === 1 ? "" : k}\\sqrt{${N}}}{${m}}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Use the three terms of the expansion to estimate \\(\\sqrt{${N}}\\), giving your answer to 5 decimal places.`,
          boxes: [{ id: "s", label: `Value of the three terms at \\(x = ${at}\\):`, answer: exactQ(eN) }, { id: "v", label: `\\(\\sqrt{${N}} \\approx\\)`, answer: dp(est2[0] / est2[1], 5) }],
          rule: { kind: "final", final: "v", marks: 3, method: [{ box: "s", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(${dec8(eN[0] / eN[1])}\\)`, `M1 A1 (3 in all) for \\(${(est2[0] / est2[1]).toFixed(5)}\\)`],
          explanation: `At \\(x = ${at}\\) the three terms add up to \\(${dec8(eN[0] / eN[1])}\\). Divide by \\(p\\): \\(\\sqrt{${N}} \\approx ${dec8(eN[0] / eN[1])} \\div ${L(Q(k, m))} = ${(est2[0] / est2[1]).toFixed(5)}\\).`
        }
      ]
    };
  }
};
const dec8 = (n: number) => `${Number(n.toFixed(8))}`;

export default defineTemplate<Params>({
  id: "im4-binomial-series-coefficients",
  subject: "ial-maths", paper: 4, topic: "binomial-series", specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "BS2 + BS3: unknown constants, approximation",
  ...neatly(pattern)
});
