// AB2: bounds of one rounded measurement (pattern catalogue: accuracy-and-bounds.md).
// Pearson gives B1 per bound ("one correct LB or UB"); the error interval is B2 (B1 for one end).
// Easy: to the nearest whole unit, 10 or 1 d.p. Medium: to the nearest 5 or 0.5, or s.f. of a decimal.
// Hard: the error interval as an inequality, for a value to 1 or 2 s.f. of a large number or to the nearest 50/5.
import { defineTemplate } from "@/features/content/template";
import { boundSpec, bounds, roundingText, show, step, type Rounding } from "../../../lib/bounds";

type Params = { kind: number; k: number; digits: number[] };

type Case = { what: string; letter: string; unit: string; units: string[]; value: (k: number, d: number[]) => number; r: Rounding; ok?: (k: number, d: number[]) => boolean };

/** Measurements with sensible sizes for each rounding. */
const CASES: Record<string, Case[]> = {
  easy: [
    { what: "The mass of a parcel", letter: "m", unit: "g", units: ["g", "grams"], value: (k) => k * 10 * 4, r: { kind: "nearest", unit: 10 } },
    { what: "The length of a piece of rope", letter: "l", unit: "cm", units: ["cm"], value: (k) => k * 7, r: { kind: "nearest", unit: 1 } },
    { what: "The time a runner takes to run 100 metres", letter: "t", unit: "seconds", units: ["s", "seconds"], value: (_, d) => Number(`1${d[0] % 5}.${d[2]}`), r: { kind: "dp", dp: 1 } },
    { what: "The height of a door", letter: "h", unit: "m", units: ["m", "metres"], value: (_, d) => Number(`2.${d[2]}`), r: { kind: "dp", dp: 1 } }
  ],
  medium: [
    { what: "The distance between two towns", letter: "d", unit: "km", units: ["km"], value: (k) => k * 5, r: { kind: "nearest", unit: 5 }, ok: (k) => k % 2 === 1 },
    { what: "The length of a fish", letter: "l", unit: "cm", units: ["cm"], value: (k) => k / 2 + 10, r: { kind: "nearest", unit: 0.5 }, ok: (k) => k % 2 === 1 },
    { what: "The mass of a bag of rice", letter: "m", unit: "kg", units: ["kg"], value: (_, d) => Number(`${d[0]}.${d[1]}${d[2]}`), r: { kind: "sf", sf: 3 } },
    { what: "The width of a phone screen", letter: "w", unit: "cm", units: ["cm"], value: (_, d) => Number(`${5 + (d[0] % 4)}.${d[2]}`), r: { kind: "sf", sf: 2 } }
  ],
  hard: [
    { what: "The number of people at a football match", letter: "N", unit: "", units: [], value: (_, d) => d[0] * 10000, r: { kind: "sf", sf: 1 } },
    { what: "The population of a town", letter: "P", unit: "", units: [], value: (_, d) => Number(`${d[0]}${d[1]}`) * 1000, r: { kind: "sf", sf: 2 }, ok: (_, d) => d[1] !== 0 },
    { what: "The volume of water in a tank", letter: "V", unit: "litres", units: ["l", "litres"], value: (k) => k * 50 + 1000, r: { kind: "nearest", unit: 50 }, ok: (k) => k % 2 === 1 },
    { what: "The height of a mountain", letter: "h", unit: "m", units: ["m", "metres"], value: (_, d) => Number(`${d[0]}${d[1]}`) * 100, r: { kind: "sf", sf: 2 }, ok: (_, d) => d[0] < 9 && d[1] !== 0 }
  ]
};

export default defineTemplate<Params>({
  id: "mb1-accuracy-and-bounds-measurement-bounds",
  subject: "maths-b",
  paper: 1,
  topic: "accuracy-and-bounds",
  specRefs: ["1J", "1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB2: the lower and upper bounds (or the error interval) of one rounded measurement",
  pick: (rng) => ({
    kind: rng.int(0, 3),
    k: rng.int(3, 60),
    digits: [rng.int(1, 9), rng.int(0, 9), rng.int(1, 9)]
  }),
  accept: ({ kind, k, digits }, difficulty) => {
    const c = CASES[difficulty][kind];
    return c.ok ? c.ok(k, digits) : true;
  },
  build: ({ kind, k, digits }, difficulty) => {
    const ctx = CASES[difficulty][kind];
    const value = ctx.value(k, digits);
    const r = ctx.r;
    const [lo, hi] = bounds(value, r);
    const half = step(value, r) / 2;
    const shown = r.kind === "sf" && value < 10 ? value.toFixed(r.sf - 1) : show(value);
    const roundingWords = r.kind === "nearest" ? roundingText(r, ctx.unit) : roundingText(r);
    const statement = `${ctx.what} is ${shown}${ctx.unit ? ` ${ctx.unit}` : ""}, ${roundingWords}.`;
    // the usual slip: nearest u and 1 d.p. taken as ± a whole step; s.f. of a big number as ± 0.5; s.f. of a decimal one place too far left
    const wrongHalf = r.kind === "nearest" ? r.unit : r.kind === "dp" ? 0.1 : value >= 100 ? 0.5 : step(value, r) * 5;
    const errLo = value - wrongHalf;
    const errHi = value + wrongHalf;
    const whyWrong =
      r.kind === "nearest"
        ? `The bounds are half of ${show(r.unit)} either side: \\(${shown} \\pm ${show(half)}\\).`
        : r.kind === "dp"
          ? `To 1 decimal place the steps are 0.1, so the bounds are half of that, 0.05, either side.`
          : `${shown} ${roundingText(r)} means the last significant figure is in the ${show(step(value, r))}s place, so the bounds are \\(${show(half)}\\) either side.`;
    const loBox = {
      id: "lower",
      label: `Lower bound${ctx.unit ? ` (${ctx.unit})` : ""}`,
      answer: boundSpec(lo, ctx.units),
      commonErrors: Math.abs(errLo - lo) > 1e-9 && errLo > 0 ? [{ match: boundSpec(errLo), feedback: whyWrong }] : []
    };
    const hiBox = {
      id: "upper",
      label: `Upper bound${ctx.unit ? ` (${ctx.unit})` : ""}`,
      answer: boundSpec(hi, ctx.units),
      commonErrors: Math.abs(errHi - hi) > 1e-9 ? [{ match: boundSpec(errHi), feedback: whyWrong }] : []
    };
    const explanation =
      `${roundingWords[0].toUpperCase()}${roundingWords.slice(1)} means the value was rounded in steps of ${show(step(value, r))}, so it could be up to half a step, \\(${show(half)}\\), either side of ${shown}.\n` +
      `Lower bound \\(= ${shown} - ${show(half)} = ${show(lo)}\\); upper bound \\(= ${shown} + ${show(half)} = ${show(hi)}\\).`;

    if (difficulty !== "hard") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `${statement}\nWrite down\n(i) the lower bound\n(ii) the upper bound.`,
            boxes: [loBox, hiBox],
            rule: { kind: "each", marks: { lower: 1, upper: 1 } },
            markScheme: [`B1 for ${show(lo)}`, `B1 for ${show(hi)}`],
            explanation
          }
        ]
      };
    }

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `${ctx.what} is \\(${ctx.letter}\\)${ctx.unit ? ` ${ctx.unit}` : ""}.\n\\(${ctx.letter} = ${value}\\), ${roundingWords}.\nWrite down the error interval for \\(${ctx.letter}\\).`,
          boxes: [
            loBox,
            hiBox,
            { id: "interval", label: `Error interval for \\(${ctx.letter}\\)`, answer: { type: "inequality", variable: ctx.letter, value: `${show(lo)} <= ${ctx.letter} < ${show(hi)}` } }
          ],
          rule: { kind: "final", final: "interval", marks: 2, method: [{ box: "lower", marks: 1 }, { box: "upper", marks: 1 }] },
          markScheme: [`B2 for \\(${show(lo)} \\leqslant ${ctx.letter} < ${show(hi)}\\)`, `(B1 for one correct end: ${show(lo)} or ${show(hi)})`],
          explanation:
            explanation +
            `\nThe value can equal the lower bound but not the upper bound (${show(hi)} would round up), so \\(${show(lo)} \\leqslant ${ctx.letter} < ${show(hi)}\\).`
        }
      ]
    };
  }
});
