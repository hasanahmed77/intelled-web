// ND1: Normal probabilities by standardising (pattern catalogue: normal-distribution.md).
// Spec: 5M The Normal distribution.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { four, NORMAL } from "../../../lib/normal";
import { near, phi, tidy } from "../../../lib/stats";

/**
 * easy: one tail.
 * medium: between two values.
 * hard: a conditional probability, and an expected number.
 * z values have at most 2 decimals, so tables and calculators agree.
 */
type Params = { ctx: number; mu: number; sd: number; i: number; j: number; above: boolean; N: number };

const ok = (d: number, sd: number) => { const z = (d / sd) * 100; return Math.abs(z - Math.round(z)) < 1e-9; };
/** Standard deviations that give many z values with 2 decimal places. */
const FRIENDLY = [2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50];
const pattern: Pattern<Params> = {
  pick(rng) { const ctx = rng.int(0, 4), c = NORMAL[ctx], sd = rng.pick(FRIENDLY.filter((x) => x >= c.sd[0] && x <= c.sd[1])); return { ctx, mu: rng.int(c.mu[0] / 10, c.mu[1] / 10) * 10, sd, i: rng.int(-2 * sd, 2 * sd), j: rng.int(-2 * sd, 2 * sd), above: rng.bool(), N: 100 * rng.int(2, 20) }; },
  accept({ sd, i, j }, difficulty) {
    if (!ok(i, sd) || i === 0 || Math.abs(i / sd) < 0.2) return false;
    if (difficulty === "easy") return true;
    if (!ok(j, sd) || j === 0) return false;
    if (difficulty === "medium") return j - i > 0.6 * sd;
    return i > 0 && j - i >= 0.3 * sd && j / sd < 2.3;
  },
  build({ ctx, mu, sd, i, j, above, N }, difficulty) {
    const c = NORMAL[ctx], stem = `${c.intro} with mean ${mu} and standard deviation ${sd}.`, z = tidy(i / sd), y = tidy(j / sd), A = mu + i, B = mu + j;
    const pr = (p: number) => near(Number(p.toFixed(4)), tidy(p - 0.0015), tidy(p + 0.0015)), Z = (x: number, t: number) => `\\frac{${x} - ${mu}}{${sd}} = ${t}`, F = (t: number) => (t < 0 ? `1 - ${four(phi(-t))} = ${four(phi(t))}` : four(phi(t)));
    if (difficulty === "easy") {
      const p = above ? 1 - phi(z) : phi(z), sym = above ? ">" : "<";
      return {
        stem,
        parts: [{
          id: "a", label: "", stem: `Find the probability that ${c.one}, chosen at random, is ${above ? c.more : c.less} ${A} ${c.unit}. Give your answer to 3 decimal places or better.`,
          boxes: [{ id: "z", label: `\\(z\\) value for ${A}:`, answer: { type: "number", value: z } }, { id: "p", label: "Probability:", answer: pr(p), commonErrors: [{ match: pr(1 - p), feedback: `That is the probability of the other side. Draw a sketch and shade ${above ? "above" : "below"} ${A}.` }] }], rule: { kind: "final", final: "p", marks: 3, method: [{ box: "z", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(${Z(A, z)}\\)`, `M1 (on the paper) for the right side: \\(P(Z ${sym} ${z})\\)`, `A1 (3 in all) for \\(${four(p)}\\)`],
          explanation: `\\(z = ${Z(A, z)}\\). From the table, \\(P(Z < ${Math.abs(z)}) = ${four(phi(Math.abs(z)))}\\). So \\(P(Z ${sym} ${z}) = ${(above ? z > 0 : z < 0) ? `1 - ${four(phi(Math.abs(z)))} = ` : ""}${four(p)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const p = Number(four(phi(y))) - Number(four(phi(z)));
      return {
        stem,
        parts: [{
          id: "a", label: "", stem: `Find the probability that ${c.one}, chosen at random, is between ${A} and ${B} ${c.unit}. Give your answer to 3 decimal places or better.`,
          boxes: [{ id: "z", label: `\\(z\\) value for ${A}:`, answer: { type: "number", value: z } }, { id: "y", label: `\\(z\\) value for ${B}:`, answer: { type: "number", value: y } }, { id: "p", label: "Probability:", answer: pr(p) }], rule: { kind: "final", final: "p", marks: 4, method: [{ box: "z", marks: 1 }, { box: "y", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(${Z(A, z)}\\)`, `A1 (1 mark) for \\(${Z(B, y)}\\)`, `M1 A1 (4 in all) for \\(P(Z < ${y}) - P(Z < ${z}) = ${four(p)}\\)`],
          explanation: `The \\(z\\) values are \\(${Z(A, z)}\\) and \\(${Z(B, y)}\\). \\(P(Z < ${y}) = ${F(y)}\\) and \\(P(Z < ${z}) = ${F(z)}\\). Subtract: \\(${four(phi(y))} - ${four(phi(z))} = ${four(p)}\\).`
        }]
      };
    }
    const pa = 1 - phi(z), pb = 1 - phi(y), q = pb / pa, n = N * pa;
    return {
      stem,
      parts: [
        { id: "a", label: "(a)", stem: `Find the probability that ${c.one}, chosen at random, is ${c.more} ${A} ${c.unit}. Give your answer to 3 decimal places or better.`, boxes: [{ id: "p", label: "Probability:", answer: pr(pa) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(${Z(A, z)}\\)`, `M1 A1 (3 marks) for \\(1 - ${four(phi(z))} = ${four(pa)}\\)`], explanation: `\\(z = ${Z(A, z)}\\), so the probability is \\(1 - ${four(phi(z))} = ${four(pa)}\\).` },
        { id: "b", label: "(b)", stem: `Estimate how many of ${N} ${c.many} are ${c.more} ${A} ${c.unit}.`, boxes: [{ id: "n", label: "Number:", answer: near(Math.round(n), Math.floor(n - 0.002 * N), Math.ceil(n + 0.002 * N)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${N} \\times ${four(pa)}\\), about \\(${Math.round(n)}\\)`], explanation: `\\(${N} \\times ${four(pa)} = ${tidy(N * Number(four(pa)))}\\), so about ${Math.round(n)}.` },
        { id: "c", label: "(c)", stem: `${c.one.charAt(0).toUpperCase()}${c.one.slice(1)} is ${c.more} ${A} ${c.unit}. Find the probability that it is ${c.more} ${B} ${c.unit}. Give your answer to 2 decimal places or better.`, boxes: [{ id: "b", label: `Probability of ${c.more} ${B}:`, answer: pr(pb) }, { id: "q", label: "Conditional probability:", answer: near(Number(q.toFixed(3)), tidy(q - 0.0055), tidy(q + 0.0055)) }], rule: { kind: "final", final: "q", marks: 4, method: [{ box: "b", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for \\(1 - ${four(phi(y))} = ${four(pb)}\\)`, `M1 A1 (4 in all) for \\(\\frac{${four(pb)}}{${four(pa)}} = ${q.toFixed(3)}\\)`], explanation: `\\(z = ${Z(B, y)}\\), so \\(P(X > ${B}) = 1 - ${four(phi(y))} = ${four(pb)}\\). Everything above ${B} is also above ${A}, so \\(P(X > ${B} \\mid X > ${A}) = \\frac{${four(pb)}}{${four(pa)}} = ${q.toFixed(3)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-normal-probabilities",
  subject: "ial-maths", paper: 5, topic: "normal-distribution", specRefs: ["5M"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "ND1: probabilities by standardising",
  ...pattern
});
