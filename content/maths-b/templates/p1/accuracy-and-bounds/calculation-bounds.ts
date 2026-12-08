// AB3: bounds of a calculation with two rounded measurements (pattern catalogue: accuracy-and-bounds.md).
// Pearson (Nov 2025 P2 Q6(b) style): B1 a correct bound, M1 the right pairing, A1 awrt. Here the two
// working boxes are the bounds used (B1 the first, M1 the second in the right place), then the answer.
// Easy: a product or a sum (upper with upper). Medium: a quotient (upper ÷ lower). Hard: a difference,
// or a quotient where one value is to the nearest 5 or to significant figures.
import { defineTemplate } from "@/features/content/template";
import { approx, boundSpec, bounds, clean, roundingText, sf3Spec, show, type Rounding } from "../../../lib/bounds";

type Params = { kind: number; upper: boolean; a: number; b: number };

type Input = { name: string; sentence: string; unit: string; units: string[]; value: (n: number) => number; r: Rounding };
type Case = {
  context: string;
  op: "product" | "sum" | "quotient" | "difference";
  result: string;
  unit: string;
  units: string[];
  inputs: [Input, Input];
  /** +1: the result grows with this input, −1: it shrinks. */
  dir: [1 | -1, 1 | -1];
  f: (x: number, y: number) => number;
  formula: (x: string, y: string) => string;
  ok?: (x: number, y: number) => boolean;
};

const cm = ["cm"];
const CASES: Record<string, Case[]> = {
  easy: [
    {
      context: "A rectangle is measured.",
      op: "product",
      result: "area of the rectangle",
      unit: "cm²",
      units: ["cm^2", "cm2"],
      inputs: [
        { sentence: "The length is", name: "length", unit: "cm", units: cm, value: (n) => 10 + n, r: { kind: "nearest", unit: 1 } },
        { sentence: "The width is", name: "width", unit: "cm", units: cm, value: (n) => 3 + (n % 9), r: { kind: "nearest", unit: 1 } }
      ],
      dir: [1, 1],
      f: (x, y) => x * y,
      formula: (x, y) => `${x} \\times ${y}`,
      ok: (x, y) => x > y
    },
    {
      context: "A rectangle is measured.",
      op: "sum",
      result: "perimeter of the rectangle",
      unit: "cm",
      units: cm,
      inputs: [
        { sentence: "The length is", name: "length", unit: "cm", units: cm, value: (n) => clean(12 + n / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "The width is", name: "width", unit: "cm", units: cm, value: (n) => clean(4 + (n % 70) / 10), r: { kind: "dp", dp: 1 } }
      ],
      dir: [1, 1],
      f: (x, y) => 2 * (x + y),
      formula: (x, y) => `2 \\times (${x} + ${y})`,
      ok: (x, y) => x > y && Math.round(x * 10) % 10 !== 0 && Math.round(y * 10) % 10 !== 0
    },
    {
      context: "An empty van is loaded with 20 identical boxes.",
      op: "sum",
      result: "total mass of the van and the 20 boxes",
      unit: "kg",
      units: ["kg"],
      inputs: [
        { sentence: "Each box has a mass of", name: "mass of a box", unit: "kg", units: ["kg"], value: (n) => clean(5 + (n % 40) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "The empty van has a mass of", name: "mass of the van", unit: "kg", units: ["kg"], value: (n) => 1500 + 10 * n, r: { kind: "nearest", unit: 10 } }
      ],
      dir: [1, 1],
      f: (x, y) => 20 * x + y,
      formula: (x, y) => `20 \\times ${x} + ${y}`,
      ok: (x) => Math.round(x * 10) % 10 !== 0
    }
  ],
  medium: [
    {
      context: "A cyclist rides along a straight road.",
      op: "quotient",
      result: "average speed of the cyclist, in metres per second",
      unit: "m/s",
      units: ["m/s"],
      inputs: [
        { sentence: "The cyclist rides", name: "distance", unit: "m", units: ["m"], value: (n) => 1000 + 50 * n, r: { kind: "nearest", unit: 10 } },
        { sentence: "The ride takes", name: "time", unit: "seconds", units: ["s", "seconds"], value: (n) => 150 + 3 * n, r: { kind: "nearest", unit: 1 } }
      ],
      dir: [1, -1],
      f: (x, y) => x / y,
      formula: (x, y) => `\\frac{${x}}{${y}}`
    },
    {
      context: "A block of metal is weighed and measured.",
      op: "quotient",
      result: "density of the metal, in g/cm³",
      unit: "g/cm³",
      units: ["g/cm^3", "g/cm3"],
      inputs: [
        { sentence: "The mass of the block is", name: "mass", unit: "g", units: ["g"], value: (n) => 400 + 10 * n, r: { kind: "nearest", unit: 10 } },
        { sentence: "The volume of the block is", name: "volume", unit: "cm³", units: ["cm^3", "cm3"], value: (n) => 40 + n, r: { kind: "nearest", unit: 1 } }
      ],
      dir: [1, -1],
      f: (x, y) => x / y,
      formula: (x, y) => `\\frac{${x}}{${y}}`
    },
    {
      context: "Water flows out of a full tank at a steady rate.",
      op: "quotient",
      result: "time it takes the tank to empty, in minutes",
      unit: "minutes",
      units: ["min", "mins", "minutes"],
      inputs: [
        { sentence: "The tank holds", name: "volume", unit: "litres", units: ["l", "litres"], value: (n) => 200 + 10 * n, r: { kind: "nearest", unit: 10 } },
        { sentence: "The water flows out at", name: "rate", unit: "litres per minute", units: ["l/min"], value: (n) => clean(6 + (n % 50) / 10), r: { kind: "dp", dp: 1 } }
      ],
      dir: [1, -1],
      f: (x, y) => x / y,
      formula: (x, y) => `\\frac{${x}}{${y}}`,
      ok: (_, y) => Math.round(y * 10) % 10 !== 0
    }
  ],
  hard: [
    {
      context: "A piece is cut from a length of wood.",
      op: "difference",
      result: "length of the wood that is left",
      unit: "cm",
      units: cm,
      inputs: [
        { sentence: "The wood is", name: "length of the wood", unit: "cm", units: cm, value: (n) => 100 * (2 + (n % 4)) + 10 * (1 + (n % 9)), r: { kind: "sf", sf: 2 } },
        { sentence: "The piece cut off is", name: "length cut off", unit: "cm", units: cm, value: (n) => 5 * (11 + 2 * (n % 15)), r: { kind: "nearest", unit: 5 } }
      ],
      dir: [1, -1],
      f: (x, y) => x - y,
      formula: (x, y) => `${x} - ${y}`
    },
    {
      context: "A car makes a journey.",
      op: "quotient",
      result: "average speed of the car, in km/h",
      unit: "km/h",
      units: ["km/h", "kmh"],
      inputs: [
        { sentence: "The car travels", name: "distance", unit: "km", units: ["km"], value: (n) => 5 * (21 + 2 * n), r: { kind: "nearest", unit: 5 } },
        { sentence: "The journey takes", name: "time", unit: "hours", units: ["h", "hours"], value: (n) => clean(1.2 + (n % 20) / 10), r: { kind: "dp", dp: 1 } }
      ],
      dir: [1, -1],
      f: (x, y) => x / y,
      formula: (x, y) => `\\frac{${x}}{${y}}`,
      ok: (x, y) => x / y > 30 && x / y < 120 && Math.round(y * 10) % 10 !== 0
    },
    {
      context: "Grass seed is spread over a field.",
      op: "product",
      result: "amount of grass seed needed, in kg",
      unit: "kg",
      units: ["kg"],
      inputs: [
        { sentence: "The area of the field is", name: "area", unit: "m²", units: ["m^2", "m2"], value: (n) => 1000 * (2 + (n % 8)), r: { kind: "sf", sf: 1 } },
        { sentence: "The seed is spread at", name: "rate", unit: "kg per 100 m²", units: [], value: (n) => clean(1.5 + (n % 30) / 10), r: { kind: "sf", sf: 2 } }
      ],
      dir: [1, 1],
      f: (x, y) => (x / 100) * y,
      formula: (x, y) => `\\frac{${x}}{100} \\times ${y}`,
      ok: (_, y) => Math.round(y * 10) % 10 !== 0
    }
  ]
};

/** "47 cm, to the nearest cm" style phrase for a measurement. */
function phrase(inp: Input, v: number) {
  const words = inp.r.kind === "nearest" && inp.r.unit === 1 ? `to the nearest ${inp.unit === "seconds" ? "second" : inp.unit}` : roundingText(inp.r, inp.r.kind === "nearest" ? inp.unit : "");
  const shown = inp.r.kind === "dp" ? v.toFixed(inp.r.dp) : show(v);
  return `${inp.sentence} ${shown} ${inp.unit}, ${words}.`;
}

export default defineTemplate<Params>({
  id: "mb1-accuracy-and-bounds-calculation-bounds",
  subject: "maths-b",
  paper: 1,
  topic: "accuracy-and-bounds",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB3: the upper or lower bound of a result worked out from two rounded measurements",
  pick: (rng) => ({ kind: rng.int(0, 2), upper: rng.bool(), a: rng.int(1, 60), b: rng.int(1, 60) }),
  accept: ({ kind, a, b }, difficulty) => {
    const c = CASES[difficulty][kind];
    const x = c.inputs[0].value(a);
    const y = c.inputs[1].value(b);
    return c.ok ? c.ok(x, y) : true;
  },
  build: ({ kind, upper, a, b }, difficulty) => {
    const c = CASES[difficulty][kind];
    const [i0, i1] = c.inputs;
    const x = i0.value(a);
    const y = i1.value(b);
    const bx = bounds(x, i0.r);
    const by = bounds(y, i1.r);
    // the bound of each input that pushes the result the way we want
    const pickBound = (bs: [number, number], dir: 1 | -1) => ((dir === 1) === upper ? bs[1] : bs[0]);
    const ux = pickBound(bx, c.dir[0]);
    const uy = pickBound(by, c.dir[1]);
    const answer = c.f(ux, uy);
    // exact when it has at most 2 decimal places (Pearson then expects the exact bound)
    const exact = Number.isInteger(clean(answer * 100));
    const which = upper ? "upper" : "lower";
    const words = (dir: 1 | -1) => ((dir === 1) === upper ? "upper" : "lower");
    const naive = c.f(x, y);
    // the classic slip: the same kind of bound for both, even when one should be the opposite
    const same = c.f(upper ? bx[1] : bx[0], upper ? by[1] : by[0]);
    const sf3 = (v: number) => Number(v.toPrecision(3));
    const key = (v: number) => (exact ? clean(v) : sf3(v));
    const errors = [
      { v: naive, feedback: `That uses the measurements as given. The ${which} bound comes from the bounds of each measurement.` },
      { v: same, feedback: c.op === "quotient" ? `For the ${which} bound of a division, divide by the ${words(c.dir[1])} bound of the ${i1.name}: dividing by a ${upper ? "smaller" : "larger"} number gives a ${upper ? "larger" : "smaller"} answer.` : `For the ${which} bound of a difference, take away the ${words(c.dir[1])} bound of the ${i1.name}.` }
    ].filter((e, i, all) => key(e.v) !== key(answer) && all.findIndex((o) => key(o.v) === key(e.v)) === i);
    const stem = `${c.context}\n${phrase(i0, x)}\n${phrase(i1, y)}\nWork out the ${which} bound for the ${c.result}.${exact ? "" : " Give your answer correct to 3 significant figures."}`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            { id: "first", label: `Bound of the ${i0.name} you use (${i0.unit})`, answer: boundSpec(ux, i0.units) },
            { id: "second", label: `Bound of the ${i1.name} you use${i1.unit ? ` (${i1.unit})` : ""}`, answer: boundSpec(uy, i1.units) },
            {
              id: "answer",
              label: `${which[0].toUpperCase()}${which.slice(1)} bound (${c.unit})`,
              answer: exact ? boundSpec(answer, c.units) : sf3Spec(answer, c.units),
              commonErrors: errors.map((e) => ({ match: exact && Number.isInteger(clean(e.v * 100)) ? boundSpec(e.v) : sf3Spec(e.v), feedback: e.feedback }))
            }
          ],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "first", marks: 1 }, { box: "second", marks: 1 }] },
          markScheme: [
            `B1 for the ${words(c.dir[0])} bound of the ${i0.name}: ${show(ux)}`,
            `M1 for \\(${c.formula(show(ux), show(uy))}\\) (the ${words(c.dir[1])} bound of the ${i1.name} in the right place)`,
            `A1 for ${exact ? show(answer) : `awrt ${sf3(answer)}`}`
          ],
          explanation:
            `Bounds: ${i0.name} \\(${show(bx[0])}\\) to \\(${show(bx[1])}\\); ${i1.name} \\(${show(by[0])}\\) to \\(${show(by[1])}\\).\n` +
            `To make the ${c.result.replace(/,.*$/, "")} as ${upper ? "large" : "small"} as possible, use the ${words(c.dir[0])} bound of the ${i0.name} and the ${words(c.dir[1])} bound of the ${i1.name}` +
            `${c.dir[1] === -1 ? ` (${c.op === "quotient" ? `dividing by a ${words(c.dir[1]) === "lower" ? "smaller" : "larger"} number gives a ${upper ? "larger" : "smaller"} answer` : `taking away ${words(c.dir[1]) === "lower" ? "less" : "more"} leaves ${upper ? "more" : "less"}`})` : ""}.\n` +
            `\\(${c.formula(show(ux), show(uy))} = ${exact ? show(answer) : approx(answer)}\\)${exact ? "" : `, so ${sf3(answer)} to 3 s.f.`}`
        }
      ]
    };
  }
});
