// ND2: a value from a Normal probability (pattern catalogue: normal-distribution.md).
// Spec: 5M The Normal distribution.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { NORMAL, pct } from "../../../lib/normal";
import { clearSf, shown, tidy, UPPER } from "../../../lib/stats";

/**
 * easy: the value exceeded by p.
 * medium: the value with p below it.
 * hard: the middle p of the data: both ends.
 */
type Params = { ctx: number; mu: number; sd: number; k: number };
const fig = (x: number) => (x >= 100 ? 4 : 3);

const pattern: Pattern<Params> = {
  pick(rng) { const ctx = rng.int(0, 4), c = NORMAL[ctx]; return { ctx, mu: rng.int(c.mu[0] / 10, c.mu[1] / 10) * 10, sd: rng.int(c.sd[0], c.sd[1]), k: rng.int(0, UPPER.length - 1) }; },
  accept({ mu, sd, k }, difficulty) {
    const z = UPPER[k][1], hi = mu + z * sd, lo = mu - z * sd;
    // z rounded to 2 decimals must round to the same answer too
    const z2 = Math.round(z * 100) / 100, same = (a: number, b: number) => Number(a.toPrecision(fig(a))) === Number(b.toPrecision(fig(b)));
    const good = (x: number, y: number) => clearSf(x, fig(x)) && same(x, y) && fig(x) === fig(y);
    return lo > 0 && (difficulty === "easy" ? good(hi, mu + z2 * sd) : difficulty === "medium" ? good(lo, mu - z2 * sd) : good(hi, mu + z2 * sd) && good(lo, mu - z2 * sd) && UPPER[k][0] <= 0.3);
  },
  build({ ctx, mu, sd, k }, difficulty) {
    const c = NORMAL[ctx], [p, z] = UPPER[k], hi = mu + z * sd, lo = mu - z * sd, stem = `${c.intro} with mean ${mu} and standard deviation ${sd}.`;
    const give = (x: number) => `${fig(x)} significant figures`;
    if (difficulty !== "hard") {
      const up = difficulty === "easy", x = up ? hi : lo, Z = up ? z : -z, w = up ? c.more : c.less;
      return {
        stem,
        parts: [{
          id: "a", label: "", stem: `${pct(p)} of the ${c.many} are ${w} \\(k\\) ${c.unit}. Find the value of \\(k\\), to ${give(x)}.`,
          boxes: [{ id: "z", label: "\\(z\\) value:", answer: { type: "number", value: Z, accuracy: { kind: "range", min: tidy(Z - 0.006), max: tidy(Z + 0.006) } }, commonErrors: [{ match: { type: "number", value: -Z, accuracy: { kind: "range", min: tidy(-Z - 0.006), max: tidy(-Z + 0.006) } }, feedback: up ? "\\(k\\) is above the mean, so \\(z\\) is positive." : "\\(k\\) is below the mean, so \\(z\\) is negative." }] }, { id: "k", label: "\\(k =\\)", answer: sf(x, fig(x)), commonErrors: [{ match: sf(up ? lo : hi, fig(up ? lo : hi)), feedback: `Less than half of the ${c.many} are ${w} \\(k\\), so \\(k\\) is ${up ? "above" : "below"} the mean.` }] }],
          rule: { kind: "final", final: "k", marks: 3, method: [{ box: "z", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(z = ${Z}\\)`, `M1 A1 (3 in all) for \\(\\frac{k - ${mu}}{${sd}} = ${Z}\\), so \\(k = ${shown(x, fig(x))}\\)`],
          explanation: `The table of percentage points gives \\(P(Z > ${z}) = ${p}\\). ${up ? "" : `\\(k\\) is below the mean, so \\(z = -${z}\\). `}So \\(\\frac{k - ${mu}}{${sd}} = ${Z}\\), and \\(k = ${mu} ${up ? "+" : "-"} ${z} \\times ${sd} = ${shown(x, fig(x))}\\).`
        }]
      };
    }
    const mid = tidy(1 - 2 * p);
    return {
      stem,
      parts: [{
        id: "a", label: "", stem: `The middle ${pct(mid)} of the ${c.many} are between \\(a\\) and \\(b\\) ${c.unit}. Find \\(a\\) and \\(b\\), to ${fig(lo) === fig(hi) ? give(lo) : "3 significant figures if less than 100, and to 4 if more"}.`,
        boxes: [{ id: "z", label: "Positive \\(z\\) value:", answer: { type: "number", value: z, accuracy: { kind: "range", min: tidy(z - 0.006), max: tidy(z + 0.006) } } }, { id: "a", label: "\\(a =\\)", answer: sf(lo, fig(lo)) }, { id: "b", label: "\\(b =\\)", answer: sf(hi, fig(hi)) }],
        rule: { kind: "each", marks: { z: 2, a: 1, b: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(${p}\\) in each tail, so \\(z = ${z}\\)`, `A1 (1 mark) for \\(a = ${shown(lo, fig(lo))}\\)`, `M1 A1 (2 marks) for \\(b = ${shown(hi, fig(hi))}\\)`],
        explanation: `The other ${pct(tidy(2 * p))} is split equally, so ${pct(p)} is above \\(b\\). The table gives \\(z = ${z}\\). So \\(b = ${mu} + ${z} \\times ${sd} = ${shown(hi, fig(hi))}\\) and, by symmetry, \\(a = ${mu} - ${z} \\times ${sd} = ${shown(lo, fig(lo))}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-normal-inverse",
  subject: "ial-maths", paper: 5, topic: "normal-distribution", specRefs: ["5M"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "ND2: a value from a probability",
  ...pattern
});
