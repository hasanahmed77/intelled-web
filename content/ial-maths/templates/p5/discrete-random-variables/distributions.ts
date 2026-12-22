// DV1: probability distributions and cumulative distribution functions (pattern catalogue: discrete-random-variables.md).
// Spec: 5J Discrete random variables; 5K Expectation and variance.
import { defineTemplate } from "@/features/content/template";
import { Q, type Pattern } from "../../../lib/common";
import { prob, sum, tableOf, tidy } from "../../../lib/stats";

/**
 * easy: a table with multiples of k: k, then a probability.
 * medium: two unknown probabilities, from the total and E(X).
 * hard: from F(x) to the unknown and P(X = x), or F(x) = (x + k)²/m².
 */
type Params = { p: number[]; s: number; m: number; k: number; t: number; kind: number; i: number };
const pc = (x: number) => tidy(x / 100);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const m = rng.int(1, 3), k = rng.int(4, 14);
    let p: number[];
    if (difficulty === "easy") { p = [rng.int(5, 30), k, m * k + k, 0, 0]; p[3] = rng.int(5, 30); p[4] = 100 - sum(p.slice(0, 4)); }
    else { p = [0, 1, 2, 3].map(() => rng.int(1, 8) * 5); p.push(100 - sum(p)); }
    return { p, s: rng.int(0, 2), m, k: rng.int(0, 6), t: rng.int(3, 5), kind: rng.int(0, 1), i: rng.int(1, 3) };
  },
  accept: ({ p, kind, i }, difficulty) => p[4] >= 5 && p[4] <= 45 && (difficulty !== "hard" || kind === 0 || p[i] !== p[i + 1]),
  build({ p, s, m, k, t, kind, i }, difficulty) {
    const xs = [0, 1, 2, 3, 4].map((x) => x + s), P = (x: number[]) => sum(xs.map((v, j) => (x.includes(v) ? p[j] : 0)));
    const num = (v: number) => prob(Q(v, 100));
    if (difficulty === "easy") {
      const kk = p[1], c = m + 1, known = p[0] + p[3] + p[4], a = xs[2];
      return {
        stem: "The table shows the probability distribution of the discrete random variable \\(X\\), where \\(k\\) is a constant.",
        diagram: tableOf([["x", xs], ["P(X = x)", [pc(p[0]), "k", `${c}k`, pc(p[3]), pc(p[4])]]]),
        parts: [
          { id: "a", label: "(a)", stem: "Find the value of \\(k\\).", boxes: [{ id: "k", label: "\\(k =\\)", answer: num(kk) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${c + 1}k + ${pc(known)} = 1\\)`, `A1 (2 marks) for \\(k = ${pc(kk)}\\)`], explanation: `The probabilities add up to \\(1\\): \\(${c + 1}k + ${pc(known)} = 1\\), so \\(k = \\frac{${pc(100 - known)}}{${c + 1}} = ${pc(kk)}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(P(X \\ge ${a})\\).`, boxes: [{ id: "p", label: `\\(P(X \\ge ${a}) =\\)`, answer: num(p[2] + p[3] + p[4]), commonErrors: [{ match: num(p[3] + p[4]), feedback: `\\(X \\ge ${a}\\) includes \\(X = ${a}\\).` }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${pc(p[2] + p[3] + p[4])}\\)`], explanation: `Add the probabilities for \\(${a}\\), \\(${xs[3]}\\) and \\(${xs[4]}\\): \\(${pc(p[2])} + ${pc(p[3])} + ${pc(p[4])} = ${pc(p[2] + p[3] + p[4])}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const E = tidy(sum(xs.map((x, j) => x * p[j])) / 100), rest = p[0] + p[2] + p[3], known = tidy((xs[0] * p[0] + xs[2] * p[2] + xs[3] * p[3]) / 100);
      const c1 = xs[1], c2 = xs[4], T = tidy(E - known);
      return {
        stem: `The table shows the probability distribution of the discrete random variable \\(X\\), where \\(a\\) and \\(b\\) are constants. \\(E(X) = ${E}\\).`,
        diagram: tableOf([["x", xs], ["P(X = x)", [pc(p[0]), "a", pc(p[2]), pc(p[3]), "b"]]]),
        parts: [
          { id: "a", label: "(a)", stem: "Find the values of \\(a\\) and \\(b\\).", boxes: [{ id: "a", label: "\\(a =\\)", answer: num(p[1]) }, { id: "b", label: "\\(b =\\)", answer: num(p[4]) }], rule: { kind: "each", marks: { a: 3, b: 2 } }, markScheme: [`M1 (on the paper) for \\(a + b = ${pc(100 - rest)}\\)`, `M1 A1 (3 marks) for \\(${c1 === 1 ? "" : c1}a + ${c2}b = ${T}\\), giving \\(a = ${pc(p[1])}\\)`, `M1 A1 (2 marks) for \\(b = ${pc(p[4])}\\)`], explanation: `The total is \\(1\\), so \\(a + b = ${pc(100 - rest)}\\). \\(E(X) = \\sum xP(X = x)\\), so \\(${c1 === 1 ? "" : c1}a + ${c2}b = ${E} - ${known} = ${T}\\). Solve the two equations: \\(a = ${pc(p[1])}\\) and \\(b = ${pc(p[4])}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(P(2X - 1 > ${2 * xs[2] - 1})\\).`, boxes: [{ id: "p", label: "Probability:", answer: num(P([xs[3], xs[4]])) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(X > ${xs[2]}\\)`, `A1 (2 marks) for \\(${pc(p[3] + p[4])}\\)`], explanation: `\\(2X - 1 > ${2 * xs[2] - 1}\\) means \\(X > ${xs[2]}\\), so \\(X = ${xs[3]}\\) or \\(X = ${xs[4]}\\): \\(${pc(p[3])} + ${pc(p[4])} = ${pc(p[3] + p[4])}\\).` }
        ]
      };
    }
    if (kind === 0) {
      const M = t + k + 1, K = k + 1, F = (x: number) => (x + K) ** 2, N = M * M, x = Math.min(i + 1, t), half = Math.min(i, t - 1) + 0.5;
      const pr = Q(F(x) - F(x - 1), N), f2 = Q(F(half - 0.5), N), fr = (q: [number, number]) => (q[1] === 1 ? `${q[0]}` : `\\frac{${q[0]}}{${q[1]}}`);
      return {
        stem: `The discrete random variable \\(X\\) takes the values \\(${Array.from({ length: t }, (_, j) => j + 1).join(", ")}\\) only. Its cumulative distribution function is \\(F(x) = \\frac{(x + k)^{2}}{${N}}\\) for these values, where \\(k\\) is a positive constant.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the value of \\(k\\).", boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: K } }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(F(${t}) = 1\\)`, `A1 (2 marks) for \\(k = ${K}\\)`], explanation: `\\(${t}\\) is the largest value, so \\(F(${t}) = 1\\): \\((${t} + k)^{2} = ${N}\\). \\(k\\) is positive, so \\(${t} + k = ${M}\\) and \\(k = ${K}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(F(${half})\\).`, boxes: [{ id: "f", label: `\\(F(${half}) =\\)`, answer: prob(f2), commonErrors: [{ match: prob(Q((2 * half + 2 * K) ** 2, 4 * N)), feedback: `\\(X\\) can't be between \\(${half - 0.5}\\) and \\(${half + 0.5}\\), so \\(F(${half}) = F(${half - 0.5})\\).` }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(F(${half - 0.5}) = ${fr(f2)}\\)`], explanation: `\\(F(${half}) = P(X \\le ${half})\\). \\(X\\) only takes whole values, so this is \\(F(${half - 0.5}) = \\frac{${F(half - 0.5)}}{${N}}${f2[1] === N ? "" : ` = ${fr(f2)}`}\\).` },
          { id: "c", label: "(c)", stem: `Find \\(P(X = ${x})\\).`, boxes: [{ id: "p", label: `\\(P(X = ${x}) =\\)`, answer: prob(pr) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(F(${x}) - F(${x - 1})\\)`, `A1 (2 marks) for \\(${fr(pr)}\\)`], explanation: `\\(P(X = ${x}) = F(${x}) - F(${x - 1}) = \\frac{${F(x)}}{${N}} - \\frac{${F(x - 1)}}{${N}} = ${fr(pr)}\\).` }
        ]
      };
    }
    // F given with one unknown c at position i; P(X = x_i) = r × P(X = x_{i+1}) is told as P(X = x_i) value
    const F = p.map((_, j) => sum(p.slice(0, j + 1))), rows = F.map((f, j) => (j === i ? "c" : pc(f)));
    return {
      stem: `The table shows the cumulative distribution function \\(F(x)\\) of the discrete random variable \\(X\\), where \\(c\\) is a constant. \\(P(X = ${xs[i]}) = ${pc(p[i])}\\).`,
      diagram: tableOf([["x", xs], ["F(x)", rows]]),
      parts: [
        { id: "a", label: "(a)", stem: "Find the value of \\(c\\).", boxes: [{ id: "c", label: "\\(c =\\)", answer: num(F[i]) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${pc(F[i - 1])} + ${pc(p[i])}\\)`, `A1 (2 marks) for \\(${pc(F[i])}\\)`], explanation: `\\(F(${xs[i]}) = F(${xs[i - 1]}) + P(X = ${xs[i]}) = ${pc(F[i - 1])} + ${pc(p[i])} = ${pc(F[i])}\\).` },
        { id: "b", label: "(b)", stem: `Find \\(P(X = ${xs[i + 1]})\\) and \\(P(X > ${xs[i]})\\).`, boxes: [{ id: "p", label: `\\(P(X = ${xs[i + 1]}) =\\)`, answer: num(p[i + 1]) }, { id: "q", label: `\\(P(X > ${xs[i]}) =\\)`, answer: num(100 - F[i]) }], rule: { kind: "each", marks: { p: 2, q: 1 } }, markScheme: [`M1 A1 (2 marks) for \\(F(${xs[i + 1]}) - F(${xs[i]}) = ${pc(p[i + 1])}\\)`, `B1 (1 mark) for \\(1 - F(${xs[i]}) = ${pc(100 - F[i])}\\)`], explanation: `\\(P(X = ${xs[i + 1]}) = F(${xs[i + 1]}) - F(${xs[i]}) = ${pc(F[i + 1])} - ${pc(F[i])} = ${pc(p[i + 1])}\\). \\(P(X > ${xs[i]}) = 1 - F(${xs[i]}) = ${pc(100 - F[i])}\\).` },
        { id: "c", label: "(c)", stem: "Find \\(E(X)\\).", boxes: [{ id: "e", label: "\\(E(X) =\\)", answer: num(sum(xs.map((x, j) => x * p[j]))) }], rule: { kind: "all", marks: 2 }, markScheme: ["M1 (on the paper) for finding every \\(P(X = x)\\) and using \\(\\sum xP(X = x)\\)", `A1 (2 marks) for \\(${pc(sum(xs.map((x, j) => x * p[j])))}\\)`], explanation: `The probabilities are \\(${p.map(pc).join(", ")}\\). So \\(E(X) = ${xs.map((x, j) => `${x} \\times ${pc(p[j])}`).join(" + ")} = ${pc(sum(xs.map((x, j) => x * p[j])))}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-discrete-distributions",
  subject: "ial-maths", paper: 5, topic: "discrete-random-variables", specRefs: ["5J", "5K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DV1: probability distributions and cumulative distribution functions",
  ...pattern
});
