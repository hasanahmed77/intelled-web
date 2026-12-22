// DR1: histograms: frequency density and bar sizes (pattern catalogue: data-representation.md).
// Spec: 5B Histograms.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { shown, tableOf, tidy } from "../../../lib/stats";

/**
 * easy: frequency densities of two classes.
 * medium: one bar's width and height given: the size of another bar.
 * hard: the size of another bar, then an estimate of a frequency across part classes.
 */
type Params = { w: number[]; f: number[]; lo: number; i: number; j: number; s: number; k: number; ctx: number; part: [number, number] };

const CTX = [
  { what: "the times, \\(t\\) minutes, that customers waited at a bank", v: "t", unit: "minutes", who: "customers" },
  { what: "the lengths, \\(x\\) cm, of fish caught in a lake", v: "x", unit: "cm", who: "fish" },
  { what: "the masses, \\(m\\) kg, of parcels at a depot", v: "m", unit: "kg", who: "parcels" },
  { what: "the distances, \\(d\\) km, that workers travel to an office", v: "d", unit: "km", who: "workers" },
  { what: "the ages, \\(a\\) years, of members of a club", v: "a", unit: "years", who: "members" }
];

const pattern: Pattern<Params> = {
  pick(rng) {
    const w = [0, 1, 2, 3].map(() => rng.pick([5, 5, 10, 10, 15, 20]));
    const i = rng.int(0, 3), j = (i + rng.int(1, 3)) % 4;
    return { w, f: w.map((x) => (x / 5) * rng.int(2, 14)), lo: 5 * rng.int(0, 4), i, j, s: rng.pick([0.1, 0.2, 0.3, 0.4]), k: rng.pick([1, 1.5, 2, 2.5]), ctx: rng.int(0, 4), part: [rng.int(1, 4), rng.int(1, 4)] };
  },
  accept: ({ w, f, i, j }) => w[i] !== w[j] && f[i] / w[i] !== f[j] / w[j],
  build({ w, f, lo, i, j, s, k, ctx, part }, difficulty) {
    const c = CTX[ctx], edges = w.reduce((e, x) => [...e, e[e.length - 1] + x], [lo]);
    const cls = (n: number) => `${edges[n]} ≤ ${c.v} < ${edges[n + 1]}`, clsL = (n: number) => `\\(${edges[n]} \\le ${c.v} < ${edges[n + 1]}\\)`;
    const d = f.map((x, n) => tidy(x / w[n]));
    const diagram = tableOf([["Class", w.map((_, n) => cls(n))], ["Frequency", f]]);
    const stem = `The table shows ${c.what}. The data are shown on a histogram.`;
    const num = (value: number) => ({ type: "number" as const, value: tidy(value) });
    if (difficulty === "easy") {
      const row = (n: number, id: string) => ({ id, label: `${clsL(n)}:`, answer: num(d[n]), commonErrors: f[n] === d[n] ? [] : [{ match: num(f[n]), feedback: "That is the frequency. Divide it by the class width." }] });
      return {
        stem, diagram,
        parts: [{
          id: "a", label: "", stem: "Find the frequency density of each of these classes.", boxes: [row(i, "p"), row(j, "q")], rule: { kind: "each", marks: { p: 2, q: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(\\frac{${f[i]}}{${w[i]}} = ${d[i]}\\)`, `A1 (1 mark) for \\(\\frac{${f[j]}}{${w[j]}} = ${d[j]}\\)`],
          explanation: `Frequency density is frequency divided by class width. The widths are ${w[i]} and ${w[j]}, so the densities are \\(\\frac{${f[i]}}{${w[i]}} = ${d[i]}\\) and \\(\\frac{${f[j]}}{${w[j]}} = ${d[j]}\\).`
        }]
      };
    }
    const W = (n: number) => tidy(w[n] * s), H = (n: number) => tidy(d[n] * k);
    const bar = {
      id: "a", label: difficulty === "hard" ? "(a)" : "", stem: `The bar for the class ${clsL(i)} is ${W(i)} cm wide and ${H(i)} cm high. Find the width and height of the bar for the class ${clsL(j)}.`,
      boxes: [
        { id: "w", label: "Width (cm):", answer: num(W(j)) },
        { id: "h", label: "Height (cm):", answer: num(H(j)), commonErrors: [{ match: num((H(i) * f[j]) / f[i]), feedback: "The area of a bar, not its height, is proportional to the frequency. The widths are different." }] }
      ],
      rule: { kind: "each" as const, marks: { w: 1, h: 3 } as Record<string, number> },
      markScheme: [`B1 (1 mark) for the width, \\(${W(j)}\\)`, `M1 M1 (on the paper) for using area \\(\\propto\\) frequency`, `A1 (3 marks) for the height, \\(${H(j)}\\)`],
      explanation: `The width is in proportion to the class width: \\(${W(i)} \\times \\frac{${w[j]}}{${w[i]}} = ${W(j)}\\) cm. The first bar has area \\(${W(i)} \\times ${H(i)} = ${tidy(W(i) * H(i))}\\) cm² for a frequency of ${f[i]}. So the second bar has area \\(${tidy(W(i) * H(i))} \\times \\frac{${f[j]}}{${f[i]}} = ${tidy(W(j) * H(j))}\\) cm², and its height is \\(${tidy(W(j) * H(j))} \\div ${W(j)} = ${H(j)}\\) cm.`
    };
    if (difficulty === "medium") return { stem, diagram, parts: [bar] };
    // from part-way through class 1 to part-way through class 3 (0-based 0 → 2)
    const x0 = tidy(edges[0] + (w[0] * part[0]) / 5), x1 = tidy(edges[2] + (w[2] * part[1]) / 5);
    const n0 = tidy(d[0] * (edges[1] - x0)), n2 = tidy(d[2] * (x1 - edges[2])), N = tidy(n0 + f[1] + n2);
    return {
      stem, diagram,
      parts: [bar, {
        id: "b", label: "(b)", stem: `Estimate the number of ${c.who} with \\(${x0} < ${c.v} < ${x1}\\).`, boxes: [{ id: "n", label: "Number:", answer: Number.isInteger(N) ? num(N) : { type: "number", value: N, accuracy: { kind: "range", min: Math.floor(N), max: Math.ceil(N) } } }], rule: { kind: "all", marks: 3 },
        markScheme: [`M1 (on the paper) for part of a class, \\(\\frac{${tidy(edges[1] - x0)}}{${w[0]}} \\times ${f[0]}\\) or \\(\\frac{${tidy(x1 - edges[2])}}{${w[2]}} \\times ${f[2]}\\)`, "M1 (on the paper) for adding all three classes", `A1 (3 marks) for \\(${shown(N, 5)}\\)${Number.isInteger(N) ? "" : " (or a whole number either side)"}`],
        explanation: `Take part of the first class, all of the second and part of the third: \\(\\frac{${tidy(edges[1] - x0)}}{${w[0]}} \\times ${f[0]} + ${f[1]} + \\frac{${tidy(x1 - edges[2])}}{${w[2]}} \\times ${f[2]} = ${N}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-data-histograms",
  subject: "ial-maths", paper: 5, topic: "data-representation", specRefs: ["5B"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR1: frequency density and bar sizes",
  ...pattern
});
