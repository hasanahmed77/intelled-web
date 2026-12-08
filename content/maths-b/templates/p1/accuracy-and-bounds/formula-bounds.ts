// AB4: bounds through a formula with three rounded measurements (pattern catalogue: accuracy-and-bounds.md).
// Pearson (Nov 2024 P1 Q21, May 2025 P1 Q20, May 2026 P1 Q16 style; our own contexts and numbers):
// B1 one correct bound, M1 a correct expression, M1 bounds in the right places, A1 awrt.
// Here: a working box for the bound of each measurement used (1 mark each, capped at 3), then the answer.
// Easy: three measurements multiplied. Medium: the unknown found by dividing (a height from a volume or
// a mass and density). Hard: a difference in the formula, or an angle from its sine.
import { defineTemplate } from "@/features/content/template";
import { approx, boundSpec, bounds, clean, roundingText, sf3Spec, show, type Rounding } from "../../../lib/bounds";

type Params = { kind: number; upper: boolean; n: number[] };

type Input = { sentence: string; name: string; unit: string; units: string[]; value: (n: number) => number; r: Rounding };
type Case = {
  context: string;
  result: string;
  unit: string;
  units: string[];
  inputs: [Input, Input, Input];
  dir: [1 | -1, 1 | -1, 1 | -1];
  f: (x: number, y: number, z: number) => number;
  /** The calculation with values filled in (LaTeX). */
  formula: (x: string, y: string, z: string) => string;
  /** A sentence giving the formula the student needs, if not standard. */
  given?: string;
  ok?: (x: number, y: number, z: number) => boolean;
  dp1?: boolean;
};

const dp1Ok = (v: number) => Math.round(v * 10) % 10 !== 0;
const deg = (rad: number) => (rad * 180) / Math.PI;

const CASES: Record<string, Case[]> = {
  easy: [
    {
      context: "A box is a cuboid.",
      result: "volume of the box, in cm³",
      unit: "cm³",
      units: ["cm^3", "cm3"],
      inputs: [
        { sentence: "The length of the box is", name: "length", unit: "cm", units: ["cm"], value: (n) => 20 + (n % 30), r: { kind: "nearest", unit: 1 } },
        { sentence: "The width of the box is", name: "width", unit: "cm", units: ["cm"], value: (n) => clean(8 + (n % 60) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "The height of the box is", name: "height", unit: "cm", units: ["cm"], value: (n) => 5 + (n % 15) / 2, r: { kind: "nearest", unit: 0.5 } }
      ],
      dir: [1, 1, 1],
      f: (x, y, z) => x * y * z,
      formula: (x, y, z) => `${x} \\times ${y} \\times ${z}`,
      ok: (_, y, z) => dp1Ok(y) && !Number.isInteger(z)
    },
    {
      context: "A rectangular floor is covered with carpet.",
      result: "cost of the carpet, in dollars",
      unit: "$",
      units: ["dollars", "$"],
      inputs: [
        { sentence: "The length of the floor is", name: "length", unit: "m", units: ["m"], value: (n) => clean(4 + (n % 50) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "The width of the floor is", name: "width", unit: "m", units: ["m"], value: (n) => clean(3 + (n % 30) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "The carpet costs $", name: "price per m²", unit: "per m²", units: [], value: (n) => 20 + (n % 30), r: { kind: "nearest", unit: 1 } }
      ],
      dir: [1, 1, 1],
      f: (x, y, z) => x * y * z,
      formula: (x, y, z) => `${x} \\times ${y} \\times ${z}`,
      ok: (x, y) => dp1Ok(x) && dp1Ok(y) && x > y
    }
  ],
  medium: [
    {
      context: "A tank in the shape of a cuboid holds some water. The base of the tank is a rectangle.",
      result: "depth of the water, in cm",
      unit: "cm",
      units: ["cm"],
      inputs: [
        { sentence: "The volume of the water is", name: "volume", unit: "cm³", units: ["cm^3", "cm3"], value: (n) => 1000 * (20 + (n % 40)), r: { kind: "nearest", unit: 1000 } },
        { sentence: "The length of the base is", name: "length", unit: "cm", units: ["cm"], value: (n) => 40 + (n % 30), r: { kind: "nearest", unit: 1 } },
        { sentence: "The width of the base is", name: "width", unit: "cm", units: ["cm"], value: (n) => 20 + (n % 15), r: { kind: "nearest", unit: 1 } }
      ],
      dir: [1, -1, -1],
      f: (x, y, z) => x / (y * z),
      formula: (x, y, z) => `\\frac{${x}}{${y} \\times ${z}}`,
      given: "Volume of a cuboid = length × width × height.",
      ok: (x, y, z) => x / (y * z) > 5 && x / (y * z) < 60 && y > z
    },
    {
      context: "A wooden block is in the shape of a cylinder.",
      result: "height of the block, in cm",
      unit: "cm",
      units: ["cm"],
      inputs: [
        { sentence: "The block has a mass of", name: "mass", unit: "g", units: ["g"], value: (n) => 10 * (100 + 7 * n), r: { kind: "nearest", unit: 10 } },
        { sentence: "The wood has a density of", name: "density", unit: "g/cm³", units: ["g/cm^3"], value: (n) => clean(0.5 + (n % 5) / 10), r: { kind: "nearest", unit: 0.1 } },
        { sentence: "The radius of the block is", name: "radius", unit: "cm", units: ["cm"], value: (n) => 4 + (n % 10) / 2, r: { kind: "nearest", unit: 0.5 } }
      ],
      dir: [1, -1, -1],
      f: (m, d, r) => m / (d * Math.PI * r * r),
      formula: (m, d, r) => `\\frac{${m}}{${d} \\times \\pi \\times ${r}^2}`,
      given: "Use density = mass ÷ volume and the volume of a cylinder \\(\\pi r^2 h\\).",
      ok: (m, d, r) => m / (d * Math.PI * r * r) > 4 && m / (d * Math.PI * r * r) < 40 && !Number.isInteger(r)
    }
  ],
  hard: [
    {
      context: "A car accelerates along a straight road. Its speed changes from \\(u\\) m/s to \\(v\\) m/s over a distance of \\(s\\) metres.",
      result: "acceleration \\(a\\), in m/s²",
      unit: "m/s²",
      units: ["m/s^2", "m/s2"],
      inputs: [
        { sentence: "\\(v =\\)", name: "\\(v\\)", unit: "", units: [], value: (n) => clean(20 + (n % 90) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "\\(u =\\)", name: "\\(u\\)", unit: "", units: [], value: (n) => clean(5 + (n % 90) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "\\(s =\\)", name: "\\(s\\)", unit: "", units: [], value: (n) => 5 * (20 + 2 * (n % 20) + 1), r: { kind: "nearest", unit: 5 } }
      ],
      dir: [1, -1, -1],
      f: (v, u, s) => (v * v - u * u) / (2 * s),
      formula: (v, u, s) => `\\frac{${v}^2 - ${u}^2}{2 \\times ${s}}`,
      given: "\\(v^2 = u^2 + 2as\\)",
      ok: (v, u) => dp1Ok(v) && dp1Ok(u) && v - u > 5
    },
    {
      context: "A parallelogram has sides of length \\(p\\) cm and \\(q\\) cm, and an acute angle \\(\\theta\\) between them. Its area is \\(A\\) cm².",
      result: "angle \\(\\theta\\), in degrees",
      unit: "°",
      units: ["°", "degrees"],
      inputs: [
        { sentence: "\\(A =\\)", name: "\\(A\\)", unit: "", units: [], value: (n) => 10 * (4 + (n % 9)), r: { kind: "nearest", unit: 10 } },
        { sentence: "\\(p =\\)", name: "\\(p\\)", unit: "", units: [], value: (n) => clean(9 + (n % 40) / 10), r: { kind: "dp", dp: 1 } },
        { sentence: "\\(q =\\)", name: "\\(q\\)", unit: "", units: [], value: (n) => clean(6 + (n % 30) / 10), r: { kind: "dp", dp: 1 } }
      ],
      dir: [1, -1, -1],
      f: (A, p, q) => deg(Math.asin(A / (p * q))),
      formula: (A, p, q) => `\\sin^{-1}\\left(\\frac{${A}}{${p} \\times ${q}}\\right)`,
      given: "Area of a parallelogram \\(= pq \\sin \\theta\\).",
      ok: (A, p, q) => dp1Ok(p) && dp1Ok(q) && (A + 5) / ((p - 0.05) * (q - 0.05)) < 0.95 && (A - 5) / ((p + 0.05) * (q + 0.05)) > 0.3
    },
    {
      context: "A solid is made by fixing a small block on top of a large cuboid. The large cuboid has a square base of side \\(x\\) cm and height \\(h\\) cm. The small block has volume \\(U\\) cm³. The whole solid has volume \\(V\\) cm³.",
      result: "height \\(h\\), in cm",
      unit: "cm",
      units: ["cm"],
      inputs: [
        { sentence: "\\(V =\\)", name: "\\(V\\)", unit: "", units: [], value: (n) => 100 * (30 + n), r: { kind: "sf", sf: 2 } },
        { sentence: "\\(U =\\)", name: "\\(U\\)", unit: "", units: [], value: (n) => 10 * (20 + (n % 40)), r: { kind: "nearest", unit: 10 } },
        { sentence: "\\(x =\\)", name: "\\(x\\)", unit: "", units: [], value: (n) => clean(8 + (n % 70) / 10), r: { kind: "dp", dp: 1 } }
      ],
      dir: [1, -1, -1],
      f: (V, U, x) => (V - U) / (x * x),
      formula: (V, U, x) => `\\frac{${V} - ${U}}{${x}^2}`,
      ok: (V, U, x) => V < 10000 && V % 1000 !== 0 && dp1Ok(x) && (V - U) / (x * x) > 10 && (V - U) / (x * x) < 60
    }
  ]
};

/** "the length", but "\\(v\\)" for a letter. */
const the = (name: string) => (name.startsWith("\\(") ? name : `the ${name}`);

function phrase(inp: Input, v: number) {
  const words = inp.r.kind === "nearest" && inp.r.unit === 1 && inp.unit ? `to the nearest ${inp.unit.replace("per m²", "dollar")}` : roundingText(inp.r, inp.r.kind === "nearest" ? inp.unit.replace("per m²", "") : "");
  const shown = inp.r.kind === "dp" ? v.toFixed(inp.r.dp) : show(v);
  const letter = inp.sentence.match(/^\\\((.+) =\\\)$/);
  if (letter) return `\\(${letter[1]} = ${shown}\\), ${words}.`;
  if (inp.sentence.endsWith("$")) return `${inp.sentence}${shown} ${inp.unit}, ${words.replace(/ $/, "")}.`;
  return `${inp.sentence} ${shown}${inp.unit ? ` ${inp.unit}` : ""}, ${words}.`;
}

export default defineTemplate<Params>({
  id: "mb1-accuracy-and-bounds-formula-bounds",
  subject: "maths-b",
  paper: 1,
  topic: "accuracy-and-bounds",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB4: the upper or lower bound of a quantity found from a formula with three rounded measurements",
  pick: (rng, difficulty) => ({ kind: rng.int(0, CASES[difficulty].length - 1), upper: rng.bool(), n: [rng.int(1, 99), rng.int(1, 99), rng.int(1, 99)] }),
  accept: ({ kind, n }, difficulty) => {
    const c = CASES[difficulty][kind];
    const [x, y, z] = c.inputs.map((inp, i) => inp.value(n[i]));
    return c.ok ? c.ok(x, y, z) : true;
  },
  build: ({ kind, upper, n }, difficulty) => {
    const c = CASES[difficulty][kind];
    const vals = c.inputs.map((inp, i) => inp.value(n[i]));
    const bs = c.inputs.map((inp, i) => bounds(vals[i], inp.r));
    const pick = (i: number) => ((c.dir[i] === 1) === upper ? bs[i][1] : bs[i][0]);
    const used = [pick(0), pick(1), pick(2)];
    const answer = c.f(used[0], used[1], used[2]);
    const which = upper ? "upper" : "lower";
    const words = (i: number) => ((c.dir[i] === 1) === upper ? "upper" : "lower");
    const sf3 = (v: number) => Number(v.toPrecision(3));
    /** 3 s.f. as written: 1.10, 60.3, 1800. */
    const w3 = (v: number) => (Math.abs(v) >= 1000 ? String(sf3(v)) : v.toPrecision(3));
    const naive = c.f(vals[0], vals[1], vals[2]);
    const allSame = c.f(...([0, 1, 2].map((i) => (upper ? bs[i][1] : bs[i][0])) as [number, number, number]));
    const errors = [
      { v: naive, feedback: `That uses the measurements as given. Use the bound of each measurement that makes the ${which} bound.` },
      { v: allSame, feedback: `The ${which} bound of every measurement doesn't give the ${which} bound here. Making ${c.inputs.filter((_, i) => c.dir[i] === -1).map((i) => i.name).join(" and ")} ${upper ? "smaller" : "bigger"} makes the answer ${upper ? "bigger" : "smaller"}, so use the ${upper ? "lower" : "upper"} bound there.` }
    ].filter((e, i, all) => sf3(e.v) !== sf3(answer) && all.findIndex((o) => sf3(o.v) === sf3(e.v)) === i);
    const shown = (i: number) => show(used[i]);
    const stem =
      `${c.context}\n${c.inputs.map((inp, i) => phrase(inp, vals[i])).join("\n")}\n` +
      `${c.given ? `${c.given}\n` : ""}Work out the ${which} bound of the ${c.result}. Give your answer correct to 3 significant figures.\nShow your working clearly.`;
    const box = (i: number) => ({ id: `b${i + 1}`, label: `Bound of ${the(c.inputs[i].name)} you use`, answer: boundSpec(used[i]) });
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem,
          boxes: [
            box(0),
            box(1),
            box(2),
            {
              id: "answer",
              label: `${which[0].toUpperCase()}${which.slice(1)} bound (${c.unit})`,
              answer: sf3Spec(answer, c.units),
              commonErrors: errors.map((e) => ({ match: sf3Spec(e.v), feedback: e.feedback }))
            }
          ],
          rule: { kind: "final", final: "answer", marks: 4, method: [{ box: "b1", marks: 1 }, { box: "b2", marks: 1 }, { box: "b3", marks: 1 }] },
          markScheme: [
            `B1 for the ${words(0)} bound of ${the(c.inputs[0].name)}: ${shown(0)}`,
            `M1 for the ${words(1)} bound of ${the(c.inputs[1].name)}: ${shown(1)}`,
            `M1 for the ${words(2)} bound of ${the(c.inputs[2].name)}: ${shown(2)}, in \\(${c.formula(shown(0), shown(1), shown(2))}\\)`,
            `A1 for awrt ${w3(answer)}`
          ],
          explanation:
            `Bounds: ${c.inputs.map((inp, i) => `${inp.name} \\(${show(bs[i][0])}\\) to \\(${show(bs[i][1])}\\)`).join("; ")}.\n` +
            `For the ${which} bound, use the ${c.inputs.map((inp, i) => `${words(i)} bound of ${the(inp.name)}`).join(", ").replace(/, ([^,]*)$/, " and $1")}` +
            `${c.dir.includes(-1) ? ` (${c.inputs.filter((_, i) => c.dir[i] === -1).map((i) => i.name).join(" and ")} ${upper ? "smaller makes the answer bigger" : "bigger makes the answer smaller"})` : ""}.\n` +
            `\\(${c.formula(shown(0), shown(1), shown(2))} = ${approx(answer)}\\), so ${w3(answer)} to 3 s.f.`
        }
      ]
    };
  }
});
