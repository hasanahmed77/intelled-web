// LD1: median, quartiles and percentiles by linear interpolation (pattern catalogue: location-and-dispersion.md).
// Spec: 5D Measures of dispersion and interpolation.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { clearSf, shown, sum, tableOf, tidy } from "../../../lib/stats";

/**
 * easy: the median.
 * medium: both quartiles and the interquartile range.
 * hard: two percentiles with unequal classes and the range between them.
 */
type Params = { w: number[]; f: number[]; lo: number; ctx: number; p: number };

const CTX = [
  { what: "the times, \\(t\\) minutes, that \\(N\\) runners took to finish a race", v: "t", unit: "minutes" }, { what: "the masses, \\(m\\) kg, of \\(N\\) bags at an airport", v: "m", unit: "kg" },
  { what: "the heights, \\(h\\) cm, of \\(N\\) plants", v: "h", unit: "cm" }, { what: "the distances, \\(d\\) km, that \\(N\\) buses travelled in a day", v: "d", unit: "km" }, { what: "the ages, \\(a\\) years, of \\(N\\) people at a concert", v: "a", unit: "years" }
];

const at = (v: Params, position: number) => {
  let cum = 0, edge = v.lo;
  for (let i = 0; i < v.w.length; i++) {
    if (position <= cum + v.f[i]) return { value: edge + ((position - cum) / v.f[i]) * v.w[i], edge, cum, f: v.f[i], w: v.w[i], i };
    cum += v.f[i]; edge += v.w[i];
  }
  throw new Error("position beyond the data");
};

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const w = difficulty === "easy" ? Array(4).fill(rng.pick([5, 10])) : [0, 1, 2, 3].map(() => rng.pick([5, 10, 10, 15, 20]));
    const f = [rng.int(5, 20), rng.int(12, 35), rng.int(12, 35), rng.int(5, 20)], n = sum(f);
    f[2] += (20 - (n % 20)) % 20;
    return { w, f, lo: 5 * rng.int(1, 6), ctx: rng.int(0, 4), p: rng.pick([10, 15, 20]) };
  },
  accept(v, difficulty) {
    const n = sum(v.f), ps = difficulty === "easy" ? [0.5] : difficulty === "medium" ? [0.25, 0.75] : [v.p / 100, 1 - v.p / 100];
    const q = ps.map((p) => at(v, n * p));
    return q.every((x) => clearSf(x.value, 3) && n * ps[0] !== x.cum) && (q.length === 1 || (q[0].i !== q[1].i && clearSf(q[1].value - q[0].value, 3) && Math.abs(Number(q[1].value.toPrecision(3)) - Number(q[0].value.toPrecision(3)) - (q[1].value - q[0].value)) < 0.049));
  },
  build(v, difficulty) {
    const c = CTX[v.ctx], n = sum(v.f), edges = v.w.reduce((e, x) => [...e, e[e.length - 1] + x], [v.lo]);
    const stem = `The table shows ${c.what.replace("\\(N\\)", String(n))}.`;
    const diagram = tableOf([["Class", v.w.map((_, i) => `${edges[i]} ≤ ${c.v} < ${edges[i + 1]}`)], ["Frequency", v.f]]);
    const how = (q: ReturnType<typeof at>, pos: number) => `${q.edge} + \\frac{${tidy(pos - q.cum)}}{${q.f}} \\times ${q.w}`;
    if (difficulty === "easy") {
      const pos = n / 2, q = at(v, pos);
      return {
        stem, diagram,
        parts: [{
          id: "a", label: "", stem: "Use linear interpolation to estimate the median. Give your answer to 3 significant figures.",
          boxes: [{ id: "m", label: `Median (${c.unit}):`, answer: sf(q.value, 3), commonErrors: [{ match: sf(q.edge + q.w / 2, 3), feedback: "That is the middle of the class. Work out how far into the class the median lies." }].filter((e) => e.match.value !== Number(q.value.toPrecision(3))) }], rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for the position \\(\\frac{${n}}{2} = ${pos}\\)`, `M1 (on the paper) for \\(${how(q, pos)}\\)`, `A1 (3 marks) for \\(${shown(q.value, 3)}\\)`],
          explanation: `The median is at position \\(\\frac{${n}}{2} = ${pos}\\). There are ${q.cum} values below ${q.edge}, so it is ${tidy(pos - q.cum)} values into a class of ${q.f}. The median is \\(${how(q, pos)} = ${shown(q.value, 3)}\\) ${c.unit}.`
        }]
      };
    }
    const med = difficulty === "medium", P = med ? 25 : v.p, posL = (n * P) / 100, posU = n - posL, L = at(v, posL), U = at(v, posU), R = U.value - L.value;
    const names = med ? ["Lower quartile", "Upper quartile", "Interquartile range"] : [`${P}th percentile`, `${100 - P}th percentile`, `Range from the ${P}th to the ${100 - P}th percentile`];
    return {
      stem, diagram,
      parts: [
        {
          id: "a", label: "(a)", stem: `Use linear interpolation to estimate the ${names[0].toLowerCase()} and the ${names[1].toLowerCase()}. Give your answers to 3 significant figures.`,
          boxes: [{ id: "l", label: `${names[0]} (${c.unit}):`, answer: sf(L.value, 3) }, { id: "u", label: `${names[1]} (${c.unit}):`, answer: sf(U.value, 3) }], rule: { kind: "each", marks: { l: 2, u: 2 } },
          markScheme: [`M1 A1 (2 marks) for \\(${how(L, posL)} = ${shown(L.value, 3)}\\)`, `M1 A1 (2 marks) for \\(${how(U, posU)} = ${shown(U.value, 3)}\\)`],
          explanation: `The positions are \\(${tidy(P / 100)} \\times ${n} = ${tidy(posL)}\\) and \\(${tidy(1 - P / 100)} \\times ${n} = ${tidy(posU)}\\). So the values are \\(${how(L, posL)} = ${shown(L.value, 3)}\\) and \\(${how(U, posU)} = ${shown(U.value, 3)}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Estimate the ${names[2].charAt(0).toLowerCase()}${names[2].slice(1)}.`, boxes: [{ id: "r", label: `Range (${c.unit}):`, answer: { type: "number", value: Number(R.toPrecision(3)), accuracy: { kind: "range", min: tidy(R - 0.11), max: tidy(R + 0.11) } } }], rule: { kind: "all", marks: 1 },
          markScheme: [`A1 (1 mark) for \\(${shown(R, 3)}\\) (within \\(0.1\\))`], explanation: `\\(${shown(U.value, 3)} - ${shown(L.value, 3)} = ${tidy(Number(U.value.toPrecision(3)) - Number(L.value.toPrecision(3)))}\\) ${c.unit}.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-dispersion-interpolation",
  subject: "ial-maths", paper: 5, topic: "location-and-dispersion", specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LD1: median, quartiles and percentiles by interpolation",
  ...pattern
});
