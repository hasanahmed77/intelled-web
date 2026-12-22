// DV3: the discrete uniform distribution (pattern catalogue: discrete-random-variables.md).
// Spec: 5L The discrete uniform distribution.
import { defineTemplate } from "@/features/content/template";
import { Q, fracLatex, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { prob, tidy } from "../../../lib/stats";

/**
 * easy: a fair spinner: the name, P(X > c) and E(X).
 * medium: n from E(X), then Var(X) and a probability.
 * hard: Y = aX + b with E(Y) and Var(Y) given: a, b, then a probability.
 */
type Params = { n: number; c: number; a: number; b: number; ctx: number };
const THING = [["A fair spinner has", "equal sections, numbered", "The spinner is spun once"], ["A bag holds", "balls of the same size, numbered", "One ball is taken at random"], ["A box holds", "cards, numbered", "One card is taken at random"], ["A computer chooses one of", "whole numbers, each with the same chance,", "It chooses once"]];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ n: rng.int(6, 20), c: rng.int(2, 12), a: rng.int(2, 6), b: rng.int(-9, 9), ctx: rng.int(0, 3) }),
  accept: ({ n, c, b }) => c < n - 1 && b !== 0,
  build({ n, c, a, b, ctx }, difficulty) {
    const E = Q(n + 1, 2), V = Q(n * n - 1, 12), ex = (r: [number, number]) => prob(r), L = (r: [number, number]) => (r[1] === 2 ? `${r[0] / 2}` : fracLatex(r[0], r[1]));
    const [t1, t2, t3] = THING[ctx];
    if (difficulty === "easy") {
      const p = Q(n - c, n);
      return {
        stem: `${t1} ${n} ${t2} from \\(1\\) to \\(${n}\\). ${t3}, and \\(X\\) is the number that comes up.`,
        parts: [
          { id: "a", label: "(a)", stem: "What is the name of the distribution of \\(X\\)?", boxes: [{ id: "d", label: "", answer: choiceOf(["Discrete uniform", "Normal", "Binomial", "Continuous uniform"]) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 (1 mark) for: discrete uniform"], explanation: `\\(X\\) takes separate values, and each one has the same probability, \\(\\frac{1}{${n}}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(E(X)\\) and \\(P(X > ${c})\\).`, boxes: [{ id: "e", label: "\\(E(X) =\\)", answer: ex(E) }, { id: "p", label: `\\(P(X > ${c}) =\\)`, answer: ex(p), commonErrors: [{ match: ex(Q(n - c + 1, n)), feedback: `\\(X > ${c}\\) doesn't include \\(${c}\\).` }] }], rule: { kind: "each", marks: { e: 1, p: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(E(X) = ${L(E)}\\)`, `B1 (1 mark) for \\(${L(p)}\\)`], explanation: `\\(E(X) = \\frac{n + 1}{2} = \\frac{${n + 1}}{2}${E[1] === 1 ? ` = ${E[0]}` : ""}\\). There are \\(${n} - ${c} = ${n - c}\\) numbers greater than \\(${c}\\), so the probability is \\(\\frac{${n - c}}{${n}}${p[1] === n ? "" : ` = ${L(p)}`}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const p = Q(c, n);
      return {
        stem: `The discrete random variable \\(X\\) has a uniform distribution over the values \\(1, 2, 3, \\ldots, n\\). \\(E(X) = ${tidy((n + 1) / 2)}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the value of \\(n\\).", boxes: [{ id: "n", label: "\\(n =\\)", answer: { type: "number", value: n }, commonErrors: [{ match: { type: "number", value: n + 1 }, feedback: "\\(E(X) = \\frac{n + 1}{2}\\), not \\(\\frac{n}{2}\\)." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{n + 1}{2} = ${tidy((n + 1) / 2)}\\)`, `A1 (2 marks) for \\(n = ${n}\\)`], explanation: `\\(\\frac{n + 1}{2} = ${tidy((n + 1) / 2)}\\), so \\(n + 1 = ${n + 1}\\) and \\(n = ${n}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(Var(X)\\) and \\(P(X \\le ${c})\\).`, boxes: [{ id: "v", label: "\\(Var(X) =\\)", answer: ex(V) }, { id: "p", label: `\\(P(X \\le ${c}) =\\)`, answer: ex(p) }], rule: { kind: "each", marks: { v: 2, p: 1 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(\\frac{${n}^{2} - 1}{12} = ${L(V)}\\)`, `B1 (1 mark) for \\(${L(p)}\\)`], explanation: `\\(Var(X) = \\frac{n^{2} - 1}{12} = \\frac{${n * n - 1}}{12}${V[1] === 12 ? "" : ` = ${L(V)}`}\\). \\(P(X \\le ${c}) = \\frac{${c}}{${n}}${p[1] === n ? "" : ` = ${L(p)}`}\\).` }
        ]
      };
    }
    const EY = Q(a * (n + 1) + 2 * b, 2), VY = Q(a * a * (n * n - 1), 12), lim = a * c + b, p = Q(n - c, n);
    return {
      stem: `The discrete random variable \\(X\\) has a uniform distribution over the values \\(1, 2, 3, \\ldots, ${n}\\). \\(Y = aX + b\\), where \\(a\\) and \\(b\\) are constants and \\(a > 0\\). \\(E(Y) = ${L(EY)}\\) and \\(Var(Y) = ${L(VY)}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find \\(E(X)\\) and \\(Var(X)\\).", boxes: [{ id: "e", label: "\\(E(X) =\\)", answer: ex(E) }, { id: "v", label: "\\(Var(X) =\\)", answer: ex(V) }], rule: { kind: "each", marks: { e: 1, v: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(${L(E)}\\)`, `B1 (1 mark) for \\(${L(V)}\\)`], explanation: `\\(E(X) = \\frac{${n} + 1}{2} = ${L(E)}\\) and \\(Var(X) = \\frac{${n}^{2} - 1}{12} = ${L(V)}\\).` },
        { id: "b", label: "(b)", stem: "Find the values of \\(a\\) and \\(b\\).", boxes: [{ id: "a", label: "\\(a =\\)", answer: { type: "number", value: a }, commonErrors: [{ match: { type: "number", value: a * a }, feedback: "\\(Var(aX + b) = a^{2}Var(X)\\), so take the square root." }] }, { id: "b", label: "\\(b =\\)", answer: { type: "number", value: b } }], rule: { kind: "each", marks: { a: 2, b: 2 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(a^{2} \\times ${L(V)} = ${L(VY)}\\), so \\(a = ${a}\\)`, `M1 A1 (2 marks) for \\(b = ${b}\\)`], explanation: `\\(Var(Y) = a^{2}Var(X)\\), so \\(a^{2} = ${a * a}\\) and \\(a = ${a}\\). \\(E(Y) = aE(X) + b\\), so \\(b = ${L(EY)} - ${a} \\times ${L(E)} = ${b}\\).` },
        { id: "c", label: "(c)", stem: `Find \\(P(Y > ${lim})\\).`, boxes: [{ id: "p", label: "Probability:", answer: ex(p) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(X > ${c}\\)`, `A1 (2 marks) for \\(${L(p)}\\)`], explanation: `\\(${a}X ${b < 0 ? "-" : "+"} ${Math.abs(b)} > ${lim}\\) means \\(X > ${c}\\). There are ${n - c} such values out of ${n}, so the probability is \\(${L(p)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-discrete-uniform",
  subject: "ial-maths", paper: 5, topic: "discrete-random-variables", specRefs: ["5L"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DV3: the discrete uniform distribution",
  ...pattern
});
