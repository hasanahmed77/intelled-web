// ND3: an unknown mean or standard deviation (pattern catalogue: normal-distribution.md).
// Spec: 5M The Normal distribution.
import { defineTemplate } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { sf, type Pattern } from "../../../lib/common";
import { NORMAL, pct } from "../../../lib/normal";
import { clearSf, near, shown, tidy, UPPER } from "../../../lib/stats";

/**
 * easy: σ, with μ known.
 * medium: μ, with σ known.
 * hard: both, from two percentages.
 */
type Params = { ctx: number; mu: number; sd: number; k: number; l: number; up: boolean };

const zBox = (z: number): NumberSpec => ({ type: "number", value: z, accuracy: { kind: "range", min: tidy(z - 0.006), max: tidy(z + 0.006) } });
const pattern: Pattern<Params> = {
  pick(rng) { const ctx = rng.int(0, 4), c = NORMAL[ctx]; return { ctx, mu: rng.int(c.mu[0] / 10, c.mu[1] / 10) * 10, sd: rng.int(c.sd[0], c.sd[1]), k: rng.int(2, UPPER.length - 1), l: rng.int(2, UPPER.length - 1), up: rng.bool() }; },
  accept({ mu, sd, k, l, up }, difficulty) {
    const z = UPPER[k][1], d = Math.round(z * sd);
    if (difficulty === "easy") return d > 0 && clearSf(d / z, 3) && Number((d / z).toPrecision(3)) === Number((d / (Math.round(z * 100) / 100)).toPrecision(3));
    if (difficulty === "medium") { const m = mu + (up ? -1 : 1) * (z * sd); return clearSf(m, m >= 100 ? 4 : 3, 0.08) && m > 0 && m < 1000; }
    const e = Math.round(UPPER[l][1] * sd), S = (d + e) / (z + UPPER[l][1]);
    return k !== l && d > 1 && e > 1 && clearSf(S, 3) && mu - d > 0 && mu + d < 1000;
  },
  build({ ctx, mu, sd, k, l, up }, difficulty) {
    const c = NORMAL[ctx], [p, z] = UPPER[k], w = up ? c.more : c.less, Z = up ? z : -z;
    if (difficulty === "easy") {
      const d = Math.round(z * sd), x = mu + (up ? d : -d), S = d / z;
      return {
        stem: `${c.intro} with mean ${mu} and standard deviation \\(\\sigma\\). ${pct(p)} of the ${c.many} are ${w} ${x} ${c.unit}.`,
        parts: [{
          id: "a", label: "", stem: "Find the value of \\(\\sigma\\), to 3 significant figures.", boxes: [{ id: "z", label: `\\(z\\) value for ${x}:`, answer: zBox(Z), commonErrors: [{ match: zBox(-Z), feedback: `${x} is ${up ? "above" : "below"} the mean, so \\(z\\) is ${up ? "positive" : "negative"}.` }] }, { id: "s", label: "\\(\\sigma =\\)", answer: sf(S, 3) }], rule: { kind: "final", final: "s", marks: 4, method: [{ box: "z", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(z = ${Z}\\)`, `M1 (on the paper) for \\(\\frac{${x} - ${mu}}{\\sigma} = ${Z}\\)`, `M1 A1 (4 in all) for \\(\\sigma = ${shown(S, 3)}\\)`], explanation: `The table gives \\(P(Z > ${z}) = ${p}\\), and ${x} is ${up ? "above" : "below"} the mean, so \\(z = ${Z}\\). Then \\(\\frac{${x} - ${mu}}{\\sigma} = ${Z}\\), so \\(\\sigma = \\frac{${d}}{${z}} = ${shown(S, 3)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const x = mu, M = mu - Z * sd, f = M >= 100 ? 4 : 3;
      return {
        stem: `${c.intro} with mean \\(\\mu\\) and standard deviation ${sd}. ${pct(p)} of the ${c.many} are ${w} ${x} ${c.unit}.`,
        parts: [{
          id: "a", label: "", stem: `Find the value of \\(\\mu\\), to ${f} significant figures.`, boxes: [{ id: "z", label: `\\(z\\) value for ${x}:`, answer: zBox(Z), commonErrors: [{ match: zBox(-Z), feedback: `Less than half of the ${c.many} are ${w} ${x}, so ${x} is ${up ? "above" : "below"} the mean.` }] }, { id: "m", label: "\\(\\mu =\\)", answer: near(Number(M.toPrecision(f)), tidy(M - Math.max(0.06, sd * 0.006)), tidy(M + Math.max(0.06, sd * 0.006))) }], rule: { kind: "final", final: "m", marks: 4, method: [{ box: "z", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(z = ${Z}\\)`, `M1 (on the paper) for \\(\\frac{${x} - \\mu}{${sd}} = ${Z}\\)`, `M1 A1 (4 in all) for \\(\\mu = ${shown(M, f)}\\)`], explanation: `The table gives \\(P(Z > ${z}) = ${p}\\), and ${x} is ${up ? "above" : "below"} the mean, so \\(z = ${Z}\\). Then \\(\\frac{${x} - \\mu}{${sd}} = ${Z}\\), so \\(\\mu = ${x} ${up ? "-" : "+"} ${z} \\times ${sd} = ${shown(M, f)}\\).`
        }]
      };
    }
    const [q, y] = UPPER[l], d = Math.round(z * sd), e = Math.round(y * sd), x1 = mu + d, x2 = mu - e, S = (x1 - x2) / (z + y), M = x1 - z * S, f = M >= 100 ? 4 : 3, tol = Math.max(0.12, S * 0.01);
    return {
      stem: `${c.intro} with mean \\(\\mu\\) and standard deviation \\(\\sigma\\). ${pct(p)} of the ${c.many} are ${c.more} ${x1} ${c.unit}, and ${pct(q)} are ${c.less} ${x2} ${c.unit}.`,
      parts: [
        { id: "a", label: "(a)", stem: `Find the \\(z\\) values for ${x1} and ${x2}.`, boxes: [{ id: "z", label: `\\(z\\) value for ${x1}:`, answer: zBox(z) }, { id: "y", label: `\\(z\\) value for ${x2}:`, answer: zBox(-y), commonErrors: [{ match: zBox(y), feedback: `${x2} is below the mean, so \\(z\\) is negative.` }] }], rule: { kind: "each", marks: { z: 1, y: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(${z}\\)`, `B1 (1 mark) for \\(-${y}\\)`], explanation: `The table gives \\(P(Z > ${z}) = ${p}\\) and \\(P(Z > ${y}) = ${q}\\). ${x2} is below the mean, so its \\(z\\) value is \\(-${y}\\).` },
        { id: "b", label: "(b)", stem: `Find the values of \\(\\sigma\\) (to 3 significant figures) and \\(\\mu\\) (to ${f} significant figures).`, boxes: [{ id: "s", label: "\\(\\sigma =\\)", answer: near(Number(S.toPrecision(3)), tidy(S * 0.992), tidy(S * 1.008)) }, { id: "m", label: "\\(\\mu =\\)", answer: near(Number(M.toPrecision(f)), tidy(M - tol), tidy(M + tol)) }], rule: { kind: "each", marks: { s: 3, m: 1 } as Record<string, number> }, markScheme: [`M1 (on the paper) for \\(${x1} - \\mu = ${z}\\sigma\\) and \\(${x2} - \\mu = -${y}\\sigma\\)`, `M1 A1 (3 marks) for \\(\\sigma = ${shown(S, 3)}\\)`, `A1 (1 mark) for \\(\\mu = ${shown(M, f)}\\)`], explanation: `\\(${x1} - \\mu = ${z}\\sigma\\) and \\(${x2} - \\mu = -${y}\\sigma\\). Subtract: \\(${x1 - x2} = ${tidy(z + y)}\\sigma\\), so \\(\\sigma = ${shown(S, 3)}\\). Then \\(\\mu = ${x1} - ${z} \\times ${shown(S, 5)} = ${shown(M, f)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-normal-parameters",
  subject: "ial-maths", paper: 5, topic: "normal-distribution", specRefs: ["5M"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "ND3: unknown mean or standard deviation",
  ...pattern
});
