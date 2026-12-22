// LD2: mean and standard deviation from summaries (pattern catalogue: location-and-dispersion.md).
// Spec: 5C Measures of location; 5D Measures of dispersion.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { clearSf, shown, sum, tableOf, tidy } from "../../../lib/stats";

/**
 * easy: n, Σx and Σx² given.
 * medium: a grouped frequency table: midpoints, then the mean and standard deviation.
 * hard: two groups combined.
 */
type Params = { a: number[]; b: number[]; w: number[]; f: number[]; lo: number; ctx: number };

const CTX = [
  { what: "The masses, \\(x\\) grams, of eggs from a farm", g: ["brown eggs", "white eggs"], unit: "grams", v: "x" }, { what: "The marks, \\(x\\), of students in a test", g: ["students in class A", "students in class B"], unit: "marks", v: "x" },
  { what: "The times, \\(x\\) seconds, of swimmers in a race", g: ["junior swimmers", "senior swimmers"], unit: "seconds", v: "x" }, { what: "The daily temperatures, \\(x\\) °C, in a desert", g: ["days in June", "days in July"], unit: "°C", v: "x" }
];
const stats = (xs: number[]) => { const n = xs.length, s = sum(xs), q = sum(xs.map((x) => x * x)); return { n, s, q, mean: s / n, sd: Math.sqrt(q / n - (s / n) ** 2) }; };

const pattern: Pattern<Params> = {
  pick(rng) {
    const base = rng.int(35, 60), list = (n: number, m: number) => Array.from({ length: n }, () => m + rng.int(-9, 9));
    return { a: list(rng.pick([8, 12, 15, 20, 24, 25]), base), b: list(rng.pick([10, 16, 20, 25]), base + rng.int(-6, 6)), w: [0, 1, 2, 3].map(() => rng.pick([10, 10, 20])), f: [0, 1, 2, 3].map(() => rng.int(3, 24)), lo: 10 * rng.int(0, 3), ctx: rng.int(0, 3) };
  },
  accept(v, difficulty) {
    const A = stats(v.a), B = stats(v.b), T = stats([...v.a, ...v.b]);
    if (difficulty === "easy") return clearSf(A.mean, 3) && clearSf(A.sd, 3);
    if (difficulty === "medium") { const m = mids(v), n = sum(v.f), s = sum(m.map((x, i) => x * v.f[i])), q = sum(m.map((x, i) => x * x * v.f[i])); return clearSf(s / n, 3) && clearSf(Math.sqrt(q / n - (s / n) ** 2), 3) && s % n !== 0; }
    return clearSf(T.mean, 3) && clearSf(T.sd, 3) && A.sd > 2 && B.sd > 2;
  },
  build(v, difficulty) {
    const c = CTX[v.ctx], mean = "\\frac{\\sum x}{n}", varF = "\\frac{\\sum x^{2}}{n} - \\bar{x}^{2}";
    if (difficulty === "easy") {
      const A = stats(v.a);
      return {
        stem: `${c.what} are recorded. For ${A.n} values, \\(\\sum x = ${A.s}\\) and \\(\\sum x^{2} = ${A.q}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the mean and the standard deviation, each to 3 significant figures.", boxes: [{ id: "m", label: `Mean (${c.unit}):`, answer: sf(A.mean, 3) }, { id: "s", label: `Standard deviation (${c.unit}):`, answer: sf(A.sd, 3), commonErrors: clearSf(A.sd ** 2, 3) && Math.abs(A.sd - 1) > 0.1 ? [{ match: sf(A.sd ** 2, 3), feedback: "That is the variance. Take the square root for the standard deviation." }] : [] }], rule: { kind: "each", marks: { m: 1, s: 2 } },
          markScheme: [`B1 (1 mark) for the mean, \\(${shown(A.mean, 3)}\\)`, `M1 A1 (2 marks) for \\(\\sqrt{\\frac{${A.q}}{${A.n}} - \\left(\\frac{${A.s}}{${A.n}}\\right)^{2}} = ${shown(A.sd, 3)}\\)`],
          explanation: `The mean is \\(${mean} = \\frac{${A.s}}{${A.n}} = ${shown(A.mean, 4)}\\). The variance is \\(${varF} = \\frac{${A.q}}{${A.n}} - \\left(\\frac{${A.s}}{${A.n}}\\right)^{2} = ${shown(A.sd ** 2, 4)}\\). The standard deviation is its square root, \\(${shown(A.sd, 3)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const m = mids(v), n = sum(v.f), s = sum(m.map((x, i) => x * v.f[i])), q = sum(m.map((x, i) => x * x * v.f[i])), M = s / n, sd = Math.sqrt(q / n - M * M);
      const edges = v.w.reduce((e, x) => [...e, e[e.length - 1] + x], [v.lo]);
      return {
        stem: `The table shows the times, \\(t\\) minutes, that ${n} students spent on homework.`,
        diagram: tableOf([["Class", v.w.map((_, i) => `${edges[i]} ≤ t < ${edges[i + 1]}`)], ["Frequency", v.f]]),
        parts: [{
          id: "a", label: "(a)", stem: "Use the midpoints of the classes to estimate the mean, to 3 significant figures.", boxes: [{ id: "s", label: "\\(\\sum ft =\\)", answer: { type: "number", value: s } }, { id: "m", label: "Mean (minutes):", answer: sf(M, 3) }], rule: { kind: "final", final: "m", marks: 3, method: [{ box: "s", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(\\sum ft = ${s}\\) with midpoints \\(${m.join(", ")}\\)`, `M1 A1 (3 in all) for \\(\\frac{${s}}{${n}} = ${shown(M, 3)}\\)`],
          explanation: `The midpoints are \\(${m.join(", ")}\\). \\(\\sum ft = ${m.map((x, i) => `${x} \\times ${v.f[i]}`).join(" + ")} = ${s}\\). The mean is \\(\\frac{${s}}{${n}} = ${shown(M, 4)}\\).`
        }, {
          id: "b", label: "(b)", stem: `You are given that \\(\\sum ft^{2} = ${q}\\). Estimate the standard deviation, to 3 significant figures.`, boxes: [{ id: "d", label: "Standard deviation (minutes):", answer: sf(sd, 3) }], rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(\\sqrt{\\frac{${q}}{${n}} - \\left(\\frac{${s}}{${n}}\\right)^{2}}\\)`, `A1 (2 marks) for \\(${shown(sd, 3)}\\)`], explanation: `The variance is \\(\\frac{${q}}{${n}} - \\left(\\frac{${s}}{${n}}\\right)^{2} = ${shown(sd * sd, 4)}\\), so the standard deviation is \\(${shown(sd, 3)}\\).`
        }]
      };
    }
    const A = stats(v.a), B = stats(v.b), T = stats([...v.a, ...v.b]);
    return {
      stem: `${c.what} are recorded for two groups. For ${A.n} ${c.g[0]}, \\(\\sum x = ${A.s}\\) and \\(\\sum x^{2} = ${A.q}\\). For ${B.n} ${c.g[1]}, the mean is \\(${tidy(B.mean)}\\) and \\(\\sum x^{2} = ${B.q}\\).`,
      parts: [{
        id: "a", label: "(a)", stem: "Find the mean of all the values together, to 3 significant figures.", boxes: [{ id: "s", label: `\\(\\sum x\\) for all ${T.n} values:`, answer: { type: "number", value: T.s } }, { id: "m", label: "Mean:", answer: sf(T.mean, 3) }], rule: { kind: "final", final: "m", marks: 3, method: [{ box: "s", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(\\sum x = ${A.s} + ${B.n} \\times ${tidy(B.mean)} = ${T.s}\\)`, `A1 (3 in all) for \\(${shown(T.mean, 3)}\\)`], explanation: `Don't average the two means: the groups have different sizes. Add the totals: \\(${A.s} + ${B.n} \\times ${tidy(B.mean)} = ${T.s}\\). The mean is \\(\\frac{${T.s}}{${T.n}} = ${shown(T.mean, 4)}\\).`
      }, {
        id: "b", label: "(b)", stem: "Find the standard deviation of all the values together, to 3 significant figures.", boxes: [{ id: "q", label: `\\(\\sum x^{2}\\) for all ${T.n} values:`, answer: { type: "number", value: T.q } }, { id: "d", label: "Standard deviation:", answer: sf(T.sd, 3) }], rule: { kind: "final", final: "d", marks: 3, method: [{ box: "q", marks: 1 }] },
        markScheme: [`B1 (1 mark) for \\(\\sum x^{2} = ${T.q}\\)`, `M1 A1 (3 in all) for \\(\\sqrt{\\frac{${T.q}}{${T.n}} - \\left(\\frac{${T.s}}{${T.n}}\\right)^{2}} = ${shown(T.sd, 3)}\\)`], explanation: `\\(\\sum x^{2} = ${A.q} + ${B.q} = ${T.q}\\). The variance is \\(\\frac{${T.q}}{${T.n}} - \\left(\\frac{${T.s}}{${T.n}}\\right)^{2} = ${shown(T.sd ** 2, 4)}\\), so the standard deviation is \\(${shown(T.sd, 3)}\\).`
      }]
    };
  }
};
function mids(v: Params): number[] {
  const edges = v.w.reduce((e, x) => [...e, e[e.length - 1] + x], [v.lo]);
  return v.w.map((x, i) => edges[i] + x / 2);
}

export default defineTemplate<Params>({
  id: "is1-dispersion-mean-sd",
  subject: "ial-maths", paper: 5, topic: "location-and-dispersion", specRefs: ["5C", "5D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LD2: mean and standard deviation from summaries, combined groups",
  ...pattern
});
