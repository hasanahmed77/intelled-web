// DV2: expectation and variance, including linear functions of X (pattern catalogue: discrete-random-variables.md).
// Spec: 5K Expectation and variance, E(aX + b) and Var(aX + b).
import { defineTemplate } from "@/features/content/template";
import { sign, type Pattern } from "../../../lib/common";
import { sum, tableOf, tidy } from "../../../lib/stats";

/**
 * easy: E(X) and E(X²) from a table.
 * medium: E(X), then Var(X), then E(aX + b).
 * hard: Var(X) and Var(a - bX), and a probability about a - bX.
 */
type Params = { p: number[]; s: number; a: number; b: number };

const pattern: Pattern<Params> = {
  pick(rng) { const p = [0, 1, 2].map(() => rng.int(1, 8) * 5); p.push(100 - sum(p)); return { p, s: rng.pick([-2, -1, 0, 1, 2]), a: rng.int(2, 12) * sign(rng), b: rng.int(2, 6) }; },
  accept: ({ p, s }) => p[3] >= 5 && p[3] <= 50 && new Set(p).size > 1 && sum(p.map((q, j) => (s + j) * q)) !== 0,
  build({ p, s, a, b }, difficulty) {
    const xs = [0, 1, 2, 3].map((x) => x + s), pr = p.map((q) => q / 100);
    const E = tidy(sum(xs.map((x, j) => x * pr[j]))), E2 = tidy(sum(xs.map((x, j) => x * x * pr[j]))), V = tidy(E2 - E * E);
    const num = (value: number) => ({ type: "number" as const, value: tidy(value) }), n = (x: number) => (x < 0 ? `(${x})` : `${x}`);
    const stem = "The table shows the probability distribution of the discrete random variable \\(X\\).", diagram = tableOf([["x", xs], ["P(X = x)", pr]]);
    const eHow = `\\(E(X) = ${xs.map((x, j) => `${n(x)} \\times ${pr[j]}`).join(" + ")} = ${E}\\)`, e2How = `\\(E(X^{2}) = ${xs.map((x, j) => `${n(x)}^{2} \\times ${pr[j]}`).join(" + ")} = ${E2}\\)`;
    const e2Box = { id: "s", label: "\\(E(X^{2}) =\\)", answer: num(E2), commonErrors: tidy(E * E) === E2 ? [] : [{ match: num(E * E), feedback: "That is \\((E(X))^{2}\\). For \\(E(X^{2})\\), square each value of \\(x\\) first." }] };
    if (difficulty === "easy") {
      return { stem, diagram, parts: [{ id: "a", label: "", stem: "Find \\(E(X)\\) and \\(E(X^{2})\\).", boxes: [{ id: "e", label: "\\(E(X) =\\)", answer: num(E) }, e2Box], rule: { kind: "each", marks: { e: 2, s: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(E(X) = ${E}\\)`, `M1 A1 (2 marks) for \\(E(X^{2}) = ${E2}\\)`], explanation: `Multiply each value by its probability and add: ${eHow}. For \\(E(X^{2})\\), square the values first: ${e2How}.` }] };
    }
    const partV = { id: "a", label: "(a)", stem: "Find \\(E(X)\\) and \\(Var(X)\\).", boxes: [{ id: "e", label: "\\(E(X) =\\)", answer: num(E) }, { id: "v", label: "\\(Var(X) =\\)", answer: num(V), commonErrors: [{ match: num(E2), feedback: "That is \\(E(X^{2})\\). Subtract \\((E(X))^{2}\\) for the variance." }].filter(() => E2 !== V) }], rule: { kind: "each" as const, marks: { e: 2, v: 3 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(E(X) = ${E}\\)`, `M1 M1 A1 (3 marks) for \\(${E2} - ${n(E)}^{2} = ${V}\\)`], explanation: `${eHow}. ${e2How}. So \\(Var(X) = E(X^{2}) - (E(X))^{2} = ${E2} - ${n(E)}^{2} = ${V}\\).` };
    if (difficulty === "medium") {
      return { stem, diagram, parts: [partV, { id: "b", label: "(b)", stem: `Find \\(E(${b}X ${a < 0 ? "-" : "+"} ${Math.abs(a)})\\).`, boxes: [{ id: "m", label: `\\(E(${b}X ${a < 0 ? "-" : "+"} ${Math.abs(a)}) =\\)`, answer: num(b * E + a) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${b} \\times ${n(E)} ${a < 0 ? "-" : "+"} ${Math.abs(a)} = ${tidy(b * E + a)}\\)`], explanation: `\\(E(aX + b) = aE(X) + b\\), so the answer is \\(${b} \\times ${n(E)} ${a < 0 ? "-" : "+"} ${Math.abs(a)} = ${tidy(b * E + a)}\\).` }] };
    }
    const A = Math.abs(a), Y = `${A} - ${b}X`, cut = A - b * xs[1], P = pr[0];
    return {
      stem, diagram,
      parts: [partV, { id: "b", label: "(b)", stem: `Find \\(E(${Y})\\) and \\(Var(${Y})\\).`, boxes: [{ id: "m", label: `\\(E(${Y}) =\\)`, answer: num(A - b * E) }, { id: "w", label: `\\(Var(${Y}) =\\)`, answer: num(b * b * V), commonErrors: [{ match: num(-b * b * V), feedback: `The multiplier is \\((-${b})^{2}\\), which is positive. A variance is never negative.` }, { match: num(b * V), feedback: `Multiply the variance by \\((-${b})^{2}\\), not by \\(${b}\\).` }, { match: num(A + b * b * V), feedback: `Adding ${A} doesn't change the variance.` }] }], rule: { kind: "each", marks: { m: 1, w: 2 } }, markScheme: [`B1 (1 mark) for \\(${A} - ${b} \\times ${n(E)} = ${tidy(A - b * E)}\\)`, `M1 A1 (2 marks) for \\((-${b})^{2} \\times ${V} = ${tidy(b * b * V)}\\)`], explanation: `\\(E(${Y}) = ${A} - ${b} \\times ${n(E)} = ${tidy(A - b * E)}\\). For the variance, ignore the ${A} and square the multiplier: \\((-${b})^{2} \\times ${V} = ${tidy(b * b * V)}\\).` }, {
        id: "c", label: "(c)", stem: `Find \\(P(${Y} > ${cut})\\).`, boxes: [{ id: "p", label: "Probability:", answer: num(P), commonErrors: [{ match: num(1 - P), feedback: "Dividing by a negative number reverses the inequality." }].filter(() => P !== 0.5 && tidy(1 - P) !== P) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(X < ${xs[1]}\\)`, `A1 (2 marks) for \\(${P}\\)`], explanation: `\\(${A} - ${b}X > ${cut}\\) gives \\(-${b}X > ${cut - A}\\), so \\(X < ${xs[1]}\\). Only \\(X = ${xs[0]}\\) works, so the probability is \\(${P}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-discrete-expectation",
  subject: "ial-maths", paper: 5, topic: "discrete-random-variables", specRefs: ["5K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DV2: expectation and variance, E(aX + b), Var(aX + b)",
  ...pattern
});
