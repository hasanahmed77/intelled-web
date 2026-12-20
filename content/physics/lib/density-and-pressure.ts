// Density and pressure (pattern catalogue: content/physics/analysis/patterns/density-and-pressure.md).
// Measuring-cylinder readings are given as numbers; DP5's "choose the diagram of pressure arrows"
// needs C-6 and is not asked.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { choice, fmt, formulaPart, FORMULA_LATEX, G_ALTS, plain, qty, sig, unitBox, written, type Pattern, type Point } from "./common";

const DENSITY_UNITS = ["g/cm^3", "kg/m^3"];
const PRESSURE_UNITS = ["Pa", "N/m^2"];
const G = 10;
const G_NOTE = "The gravitational field strength \\(g\\) is 10 N/kg.";

// ---------------------------------------------------------------------------
// DP1 · Measuring density
// ---------------------------------------------------------------------------

const OBJECTS = [
  { what: "a small stone", d: [2.4, 3.0] },
  { what: "a piece of glass", d: [2.4, 2.8] },
  { what: "a brass key", d: [8.3, 8.7] },
  { what: "a lump of modelling clay", d: [1.6, 2.0] },
  { what: "a metal bolt", d: [7.7, 8.0] }
];

const DISPLACEMENT_POINTS: Point[] = [
  { id: "start", text: "Partly fill a measuring cylinder with water and read the volume", accept: [["measuring cylinder|cylinder|eureka|displacement can|overflow can", "water|fill*"]] },
  { id: "submerge", text: "Lower the object into the water so it is fully under the water (submerged)", accept: [["submerg*|fully under|completely under|fully cover*|lower*|put the object|place the object|put it|place it|drop*|immers*"]] },
  { id: "new", text: "Read the new volume (or collect and measure the water that overflows)", accept: [["new|final|second|rise*|risen|overflow*|displaced|collect*", "volume|reading|level|water"]] },
  { id: "subtract", text: "Subtract the starting volume: the difference is the volume of the object", accept: [["subtract*|difference|minus|take away|takeaway|increase in|change in"]] }
];

const FULL_METHOD_POINTS: Point[] = [
  { id: "balance", text: "Measure the mass with a (top-pan) balance", accept: [["balance|scales|weighing machine", "mass|measure|find|weigh*|use"]], reject: [["a scale |on a scale|the scale "]] },
  ...DISPLACEMENT_POINTS,
  { id: "eye", text: "Read the measuring cylinder at eye level, from the bottom of the meniscus", accept: [["eye level|meniscus|eye-level|level with"]] },
  { id: "repeat", text: "Repeat the measurements and find a mean", accept: [["repeat*|mean|average|several times|three times|again"]] },
  { id: "calc", text: "Calculate the density using density = mass ÷ volume", accept: [["density", "divid*|÷|/|over|mass"]] }
];

type DP1 = { o: number; m: number; v0: number; dv: number; bad: number; runs: number[] };

export const dp1: Pattern<DP1> = {
  pick(rng) {
    const o = rng.int(0, OBJECTS.length - 1);
    const dv = rng.int(6, 30);
    const d = OBJECTS[o].d;
    const dens = (rng.int(d[0] * 10, d[1] * 10) / 10);
    const m = Math.round(dens * dv * 10) / 10;
    const runs = [0, 1, 2, 3].map(() => Math.round((m + rng.int(-3, 3) / 10) * 10) / 10);
    const bad = rng.int(0, 3);
    runs[bad] = Math.round((m + rng.pick([-1, 1]) * rng.int(5, 12)) * 10) / 10;
    return { o, m, v0: rng.int(20, 60), dv, bad, runs };
  },
  accept(p) {
    const good = p.runs.filter((_, i) => i !== p.bad);
    const mean = good.reduce((a, b) => a + b, 0) / 3;
    return new Set(p.runs).size === 4 && good.every((r) => Math.abs(r - mean) < 0.5);
  },
  build(p, difficulty): QuestionContent {
    const o = OBJECTS[p.o];
    const v1 = p.v0 + p.dv;
    if (difficulty === "easy") {
      return {
        stem: `A student wants to find the density of ${o.what}.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Which piece of apparatus should the student use to measure its mass?",
            boxes: [
              {
                id: "c",
                label: "Apparatus:",
                answer: choice("balance", [
                  { id: "balance", text: "a top-pan balance" },
                  { id: "cylinder", text: "a measuring cylinder", feedback: "A measuring cylinder measures volume, not mass." },
                  { id: "ruler", text: "a metre rule", feedback: "A ruler measures length." },
                  { id: "thermometer", text: "a thermometer", feedback: "A thermometer measures temperature." }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for a (top-pan) balance"],
            explanation: "Mass is measured with a balance. (A newtonmeter measures weight, which is a force.)"
          },
          {
            id: "b",
            label: "(b)",
            stem: `The student puts water in a measuring cylinder. The reading is ${p.v0} cm³. When the object is lowered into the water, the reading rises to ${v1} cm³. Calculate the volume of the object.`,
            boxes: [{ id: "v", label: "Volume (cm³):", answer: qty(p.dv, ["cm^3"]), commonErrors: [{ match: qty(v1, ["cm^3"], { pot: false }), feedback: "That is the final reading. Subtract the starting reading to find the volume of the object." }] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${v1} − ${p.v0} = ${p.dv} cm³`],
            explanation: `The water level rises by the object's volume: ${v1} − ${p.v0} = ${p.dv} cm³.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const good = p.runs.filter((_, i) => i !== p.bad);
      const mean = good.reduce((a, b) => a + b, 0) / 3;
      return {
        stem: `A student finds the density of ${o.what}. The student measures its mass four times. The results are: run 1, ${fmt(p.runs[0])} g; run 2, ${fmt(p.runs[1])} g; run 3, ${fmt(p.runs[2])} g; run 4, ${fmt(p.runs[3])} g.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Which result is anomalous?",
            boxes: [
              {
                id: "c",
                label: "Run:",
                answer: choice(
                  `run-${p.bad + 1}`,
                  [0, 1, 2, 3].map((i) => ({ id: `run-${i + 1}`, text: `run ${i + 1}`, ...(i === p.bad ? {} : { feedback: "An anomalous result doesn't fit the pattern: it is much further from the others than they are from each other." }) })),
                  true
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for run ${p.bad + 1}`],
            explanation: `Run ${p.bad + 1} (${fmt(p.runs[p.bad])} g) is far from the other three, which agree to within a few tenths of a gram.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the mean mass, leaving out the anomalous result. Give your answer to 3 significant figures.",
            boxes: [{ id: "m", label: "Mean mass (g):", answer: qty(mean, ["g"], { sf: 3, pot: false }), commonErrors: [{ match: qty(p.runs.reduce((a, b) => a + b, 0) / 4, ["g"], { sf: 3, pot: false }), feedback: "Leave out the anomalous result: add the other three and divide by 3." }] }],
            rule: { kind: "final", final: "m", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${good.map((r) => fmt(r)).join(" + ")}}{3}\\)`, `A1 for ${fmt(sig(mean, 3))} g`],
            explanation: `Mean = \\(\\frac{${good.map((r) => fmt(r)).join(" + ")}}{3} = ${fmt(sig(mean, 5))}\\) g = ${fmt(sig(mean, 3))} g to 3 significant figures.`
          },
          {
            id: "c",
            label: "(c)",
            stem: "The object has an irregular shape. Describe how the student can measure its volume.",
            boxes: [{ id: "x", label: "Answer:", answer: written(DISPLACEMENT_POINTS, "Partly fill a measuring cylinder with water and read the volume. Lower the object into the water until it is fully submerged. Read the new volume. Subtract the starting volume from the new volume to find the volume of the object.") }],
            rule: { kind: "points", box: "x", marks: 3 },
            markScheme: ["Any three from:", ...DISPLACEMENT_POINTS.map((pt) => `B1 ${pt.text}`)],
            explanation: "The object pushes aside (displaces) its own volume of water, so the rise in the water level equals its volume."
          }
        ]
      };
    }
    return {
      stem: `A student wants to find the density of ${o.what}, which has an irregular shape.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Describe a method the student could use. You may include the apparatus and any calculation.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                FULL_METHOD_POINTS,
                "Measure the mass with a top-pan balance. Partly fill a measuring cylinder with water and read the volume. Lower the object into the water until it is fully submerged. Read the new volume. Subtract the starting volume to find the volume of the object. Read the measuring cylinder at eye level from the bottom of the meniscus. Repeat the measurements and find a mean. Calculate the density using density = mass ÷ volume."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 5 },
          markScheme: ["Any five from:", ...FULL_METHOD_POINTS.map((pt) => `B1 ${pt.text}`), "Accept “scales”; do not accept “a scale”."],
          explanation: "Mass from a balance; volume by displacement (the rise in the water level); density = mass ÷ volume. Reading at eye level and repeating make the results more accurate."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DP2 · Density calculations
// ---------------------------------------------------------------------------

const MATERIALS = [
  { name: "aluminium", d: 2.7 },
  { name: "copper", d: 8.9 },
  { name: "iron", d: 7.9 },
  { name: "lead", d: 11.3 },
  { name: "glass", d: 2.5 },
  { name: "oak", d: 0.7 },
  { name: "ice", d: 0.92 },
  { name: "zinc", d: 7.1 }
];

type DP2 = { mat: number; v: number; l: number; w: number; h: number; v0: number; other: number; same: boolean };

export const dp2: Pattern<DP2> = {
  pick(rng) {
    return { mat: rng.int(0, MATERIALS.length - 1), v: rng.int(5, 80), l: rng.int(2, 12), w: rng.int(2, 10), h: rng.int(1, 6), v0: rng.int(20, 60), other: rng.int(0, MATERIALS.length - 1), same: rng.bool() };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return p.other !== p.mat && Math.abs(MATERIALS[p.other].d - MATERIALS[p.mat].d) > 0.5;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const mat = MATERIALS[p.mat];
    if (difficulty === "easy") {
      const m = Math.round(mat.d * p.v * 10) / 10;
      const d = m / p.v;
      return {
        stem: `A solid ${mat.name} object has a mass of ${fmt(m)} g and a volume of ${p.v} cm³.`,
        parts: [
          formulaPart("a", "(a)", "density"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the density of the object in g/cm³.",
            boxes: [{ id: "d", label: "Density (g/cm³):", answer: qty(d, DENSITY_UNITS, { sf: 2 }), commonErrors: [{ match: qty(p.v / m, DENSITY_UNITS, { sf: 2, pot: false }), feedback: "Density is mass divided by volume, not volume divided by mass." }] }],
            rule: { kind: "final", final: "d", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fmt(m)}}{${p.v}}\\)`, `A1 for ${fmt(sig(d, 2))} g/cm³`],
            explanation: `${FORMULA_LATEX.density}: \\(\\rho = \\frac{${fmt(m)}}{${p.v}} = ${fmt(sig(d, 3))}\\) g/cm³.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const V = p.l * p.w * p.h;
      const m = mat.d * V;
      return {
        stem: `A rectangular block of ${mat.name} measures ${p.l} cm × ${p.w} cm × ${p.h} cm. The density of ${mat.name} is ${fmt(mat.d)} g/cm³.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the mass of the block in grams.",
            boxes: [
              { id: "v", label: "Volume (cm³):", answer: plain(V) },
              { id: "m", label: "Mass (g):", answer: qty(m, ["g"], { sf: 3 }), commonErrors: [{ match: qty(V / mat.d, ["g"], { sf: 3, pot: false }), feedback: "Rearrange \\(\\rho = \\frac{m}{V}\\) to \\(m = \\rho \\times V\\)." }] }
            ],
            rule: { kind: "final", final: "m", marks: 3, method: [{ box: "v", marks: 1 }] },
            markScheme: [`C1 for \\(V = ${p.l} \\times ${p.w} \\times ${p.h} = ${V}\\) cm³`, `M1 for \\(m = ${fmt(mat.d)} \\times ${V}\\)`, `A1 for ${fmt(sig(m, 3))} g`],
            explanation: `\\(V = ${p.l} \\times ${p.w} \\times ${p.h} = ${V}\\) cm³. \\(m = \\rho V = ${fmt(mat.d)} \\times ${V} = ${fmt(sig(m, 4))}\\) g.`
          }
        ]
      };
    }
    // hard: displacement readings, density with a unit, then compare with another object
    const v1 = p.v0 + p.v;
    const m = Math.round(mat.d * p.v * 10) / 10;
    const d = m / p.v;
    const other = p.same ? mat : MATERIALS[p.other];
    const m2 = Math.round(other.d * p.v * 2 * 10) / 10;
    const d2 = m2 / (p.v * 2);
    const same = Math.abs(sig(d, 2) - sig(d2, 2)) < 1e-9;
    return {
      stem: `A student lowers a small solid object into a measuring cylinder of water. The reading rises from ${p.v0} cm³ to ${v1} cm³. The mass of the object is ${fmt(m)} g.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the density of the object. Give the unit.",
          boxes: [
            { id: "v", label: "Volume (cm³):", answer: plain(p.v), commonErrors: [{ match: plain(v1), feedback: "Subtract the starting reading." }] },
            { id: "d", label: "Density:", answer: { ...qty(d, DENSITY_UNITS, { sf: 2 }), unit: { accept: DENSITY_UNITS, box: "u" } } },
            { id: "u", label: "Unit:", answer: unitBox(DENSITY_UNITS) }
          ],
          rule: { kind: "each", marks: { v: 1, d: 2, u: 1 } },
          markScheme: [`M1 for volume = ${v1} − ${p.v0} = ${p.v} cm³`, `M1 for \\(\\frac{${fmt(m)}}{${p.v}}\\)`, `A1 for ${fmt(sig(d, 2))} g/cm³ (or ${fmt(sig(d * 1000, 2))} kg/m³)`, "B1 for a unit that matches the number"],
          explanation: `Volume = ${v1} − ${p.v0} = ${p.v} cm³. \\(\\rho = \\frac{${fmt(m)}}{${p.v}} = ${fmt(sig(d, 3))}\\) g/cm³ (${fmt(sig(d * 1000, 3))} kg/m³).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `A second object has a volume of ${p.v * 2} cm³ and a mass of ${fmt(m2)} g. Could the two objects be made of the same material?`,
          boxes: [
            {
              id: "c",
              label: "Answer:",
              answer: choice(
                same ? "same" : "different",
                [
                  { id: "same", text: "yes: the densities are the same", ...(same ? {} : { feedback: `Work out the second density: ${fmt(m2)} ÷ ${p.v * 2} = ${fmt(sig(d2, 2))} g/cm³, which is different.` }) },
                  { id: "different", text: "no: the densities are different", ...(same ? { feedback: `Work out the second density: ${fmt(m2)} ÷ ${p.v * 2} = ${fmt(sig(d2, 2))} g/cm³, the same as the first.` } : {}) },
                  { id: "heavier", text: "no: the second object is heavier", feedback: "Mass alone doesn't tell you the material: compare densities." }
                ],
                true
              )
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${same ? "yes" : "no"}: the second density is ${fmt(sig(d2, 2))} g/cm³`],
          explanation: `Density of the second object = \\(\\frac{${fmt(m2)}}{${p.v * 2}} = ${fmt(sig(d2, 3))}\\) g/cm³. ${same ? "It matches the first, so they could be the same material: a bigger object has more mass but the same density." : "This is different from the first, so they are different materials."}`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DP3 · Pressure, force and area
// ---------------------------------------------------------------------------

const STANDERS = [
  { who: "A woman", m: [50, 80], what: "the soles of her shoes", a: [200, 320] },
  { who: "A man", m: [65, 100], what: "the soles of his shoes", a: [250, 400] },
  { who: "A camel", m: [400, 600], what: "its four feet", a: [1600, 2400] },
  { who: "An elephant", m: [3000, 5000], what: "its four feet", a: [4000, 6400] },
  { who: "A wardrobe", m: [60, 150], what: "its four legs", a: [16, 40] }
];

const AREA_POINTS: Point[] = [
  { id: "force", text: "The force (weight) is the same", accept: [["same|unchanged|constant|equal", "force|weight"]] },
  { id: "area", text: "The area in contact with the ground is larger", accept: [["larger|bigger|greater|more|increas*|wide*|spread*", "area|surface"]] },
  { id: "pressure", text: "So the pressure is smaller (pressure = force ÷ area), so it sinks less", accept: [["pressure", "less|lower|smaller|decreas*|reduc*"]] }
];

const SPREADERS = [
  { stem: "Snowshoes are much wider than ordinary boots.", ask: "Explain why a person wearing snowshoes sinks less into soft snow than a person wearing boots." },
  { stem: "Tractors that work on soft, muddy fields have very wide tyres.", ask: "Explain why wide tyres stop the tractor sinking into the mud." },
  { stem: "A camel has large, flat feet.", ask: "Explain why large feet help a camel to walk on soft sand." },
  { stem: "Heavy lorries that carry very large loads have many wheels.", ask: "Explain why having many wheels reduces the damage to the road." }
];

type DP3 = { s: number; m: number; a: number; F: number; A: number; sp: number };

export const dp3: Pattern<DP3> = {
  pick(rng) {
    const s = rng.int(0, STANDERS.length - 1);
    const st = STANDERS[s];
    return { s, m: rng.int(Math.ceil(st.m[0] / 5), Math.floor(st.m[1] / 5)) * 5, a: rng.int(Math.ceil(st.a[0] / 4), Math.floor(st.a[1] / 4)) * 4, F: rng.int(20, 900) * 10, A: rng.pick([0.02, 0.04, 0.05, 0.08, 0.1, 0.2, 0.25, 0.4, 0.5, 2]), sp: rng.int(0, SPREADERS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") return exact3(p.F / p.A);
    return exact3((p.m * G) / (p.a / 10000));
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const pr = p.F / p.A;
      return {
        stem: `A force of ${fmt(p.F)} N acts on an area of ${fmt(p.A)} m².`,
        parts: [
          formulaPart("a", "(a)", "pressure"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the pressure.",
            boxes: [{ id: "p", label: "Pressure (Pa):", answer: qty(pr, PRESSURE_UNITS, { sf: 3 }), commonErrors: [{ match: qty(p.F * p.A, PRESSURE_UNITS, { sf: 3, pot: false }), feedback: "Pressure is force divided by area." }] }],
            rule: { kind: "final", final: "p", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fmt(p.F)}}{${fmt(p.A)}}\\)`, `A1 for ${fmt(sig(pr, 3))} Pa`],
            explanation: `${FORMULA_LATEX.pressure}: \\(p = \\frac{${fmt(p.F)}}{${fmt(p.A)}} = ${fmt(sig(pr, 3))}\\) Pa.`
          }
        ]
      };
    }
    const st = STANDERS[p.s];
    const W = p.m * G;
    const Am = p.a / 10000;
    const pr = W / Am;
    const calc: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Calculate the pressure on the ground. Give the unit.",
      boxes: [
        { id: "w", label: "Weight (N):", answer: qty(W, ["N"], { alternatives: G_ALTS((g) => p.m * g) }), commonErrors: [{ match: qty(p.m, ["N"], { pot: false }), feedback: "The force on the ground is the weight: \\(W = mg\\)." }] },
        {
          id: "p",
          label: "Pressure:",
          answer: { ...qty(pr, PRESSURE_UNITS, { sf: 3, alternatives: G_ALTS((g) => (p.m * g) / Am) }), unit: { accept: PRESSURE_UNITS, box: "u" } },
          commonErrors: [
            { match: qty(p.m / Am, PRESSURE_UNITS, { sf: 3, pot: false }), feedback: "Use the weight in newtons, not the mass in kilograms." },
            ...(difficulty === "hard" ? [{ match: qty(W / p.a, PRESSURE_UNITS, { sf: 3, pot: false }), feedback: "Convert the area to m² first: 1 m² = 10 000 cm²." }] : [])
          ]
        },
        { id: "u", label: "Unit:", answer: unitBox(PRESSURE_UNITS) }
      ],
      rule: { kind: "each", marks: { w: 1, p: 2, u: 1 } },
      markScheme: [`M1 for \\(W = ${fmt(p.m)} \\times 10 = ${fmt(W)}\\) N`, `M1 for \\(\\frac{${fmt(W)}}{${fmt(Am)}}\\)${difficulty === "hard" ? ` (area ${fmt(p.a)} cm² = ${fmt(Am)} m²)` : ""}`, `A1 for ${fmt(sig(pr, 3))} (allow g = 9.8 or 9.81)`, "B1 for Pa or N/m²"],
      explanation: `\\(W = mg = ${fmt(p.m)} \\times 10 = ${fmt(W)}\\) N. \\(p = \\frac{F}{A} = \\frac{${fmt(W)}}{${fmt(Am)}} = ${fmt(sig(pr, 3))}\\) Pa.`
    };
    const ctx = (m2: boolean) => `${st.who} of mass ${fmt(p.m)} kg stands on level ground. The total area of ${st.what} in contact with the ground is ${fmt(p.a)} cm²${m2 ? `, which is ${fmt(Am)} m²` : ""}. ${G_NOTE}`;
    if (difficulty === "medium") return { stem: ctx(true), parts: [{ ...calc, label: "" }] };
    const sp = SPREADERS[p.sp];
    return {
      stem: ctx(false),
      parts: [
        calc,
        {
          id: "b",
          label: "(b)",
          stem: `${sp.stem} ${sp.ask}`,
          boxes: [{ id: "x", label: "Answer:", answer: written(AREA_POINTS, "The force, the weight, is the same. The area in contact with the ground is larger. So the pressure is smaller, because pressure = force ÷ area.") }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: AREA_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: "Pressure = force ÷ area. The weight is unchanged, but it is spread over a larger area, so the pressure on the ground is smaller."
        }
      ]
    };
  }
};

function exact3(x: number): boolean {
  return Math.abs(sig(x, 3) - x) <= 1e-9 * Math.abs(x);
}

// ---------------------------------------------------------------------------
// DP4 · Pressure in fluids, p = hρg
// ---------------------------------------------------------------------------

const FLUIDS = [
  { where: "a swimming pool", liquid: "water", rho: 1000, h: [12, 40], unitH: 10 },
  { where: "the sea", liquid: "sea water", rho: 1030, h: [5, 60], unitH: 1 },
  { where: "a freshwater lake", liquid: "water", rho: 1000, h: [3, 45], unitH: 1 },
  { where: "a storage tank", liquid: "oil", rho: 850, h: [15, 60], unitH: 10 },
  { where: "a reservoir", liquid: "water", rho: 1000, h: [5, 35], unitH: 1 }
];

const ATM = 100;

type DP4 = { f: number; h: number };

export const dp4: Pattern<DP4> = {
  pick(rng) {
    const f = rng.int(0, FLUIDS.length - 1);
    return { f, h: rng.int(FLUIDS[f].h[0], FLUIDS[f].h[1]) };
  },
  build(p, difficulty): QuestionContent {
    const f = FLUIDS[p.f];
    const h = p.h / f.unitH;
    const dp = h * f.rho * G;
    const g = G_NOTE;
    if (difficulty === "easy") {
      return {
        stem: `The density of the ${f.liquid} in ${f.where} is ${fmt(f.rho)} kg/m³. ${g}`,
        parts: [
          formulaPart("a", "(a)", "pressureDepth"),
          {
            id: "b",
            label: "(b)",
            stem: `Calculate the pressure difference between the surface and a depth of ${fmt(h)} m.`,
            boxes: [{ id: "p", label: "Pressure difference (Pa):", answer: qty(dp, PRESSURE_UNITS, { sf: 3, alternatives: G_ALTS((gg) => h * f.rho * gg) }) }],
            rule: { kind: "final", final: "p", marks: 2 },
            markScheme: [`M1 for \\(${fmt(h)} \\times ${fmt(f.rho)} \\times 10\\)`, `A1 for ${fmt(sig(dp, 3))} Pa (allow g = 9.8 or 9.81)`],
            explanation: `${FORMULA_LATEX.pressureDepth}: \\(p = ${fmt(h)} \\times ${fmt(f.rho)} \\times 10 = ${fmt(sig(dp, 3))}\\) Pa.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const total = ATM + dp / 1000;
      return {
        stem: `${f.liquid === "oil" ? "A drain valve" : "A diver"} is ${fmt(h)} m below the surface of ${f.where}. The density of the ${f.liquid} is ${fmt(f.rho)} kg/m³ and atmospheric pressure at the surface is ${ATM} kPa. ${g}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Calculate the total pressure on the ${f.liquid === "oil" ? "valve" : "diver"} in kPa.`,
            boxes: [
              { id: "d", label: "Pressure due to the liquid (Pa):", answer: qty(dp, PRESSURE_UNITS, { sf: 3, alternatives: G_ALTS((gg) => h * f.rho * gg) }) },
              {
                id: "p",
                label: "Total pressure (kPa):",
                answer: qty(total, ["kPa"], { sf: 3, alternatives: G_ALTS((gg) => ATM + (h * f.rho * gg) / 1000) }),
                commonErrors: [{ match: qty(dp / 1000, ["kPa"], { sf: 3, pot: false }), feedback: "Add atmospheric pressure: the air above the surface pushes down on the water too." }]
              }
            ],
            rule: { kind: "final", final: "p", marks: 3, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 for \\(${fmt(h)} \\times ${fmt(f.rho)} \\times 10 = ${fmt(sig(dp, 3))}\\) Pa`, `M1 for adding ${ATM} kPa (in the same units)`, `A1 for ${fmt(sig(total, 3))} kPa`],
            explanation: `Liquid: \\(p = h\\rho g = ${fmt(h)} \\times ${fmt(f.rho)} \\times 10 = ${fmt(sig(dp, 4))}\\) Pa = ${fmt(sig(dp / 1000, 4))} kPa. Total = ${ATM} + ${fmt(sig(dp / 1000, 4))} = ${fmt(sig(total, 4))} kPa.`
          }
        ]
      };
    }
    const total = ATM + dp / 1000;
    const shown = sig(total, 3);
    const hh = ((shown - ATM) * 1000) / (f.rho * G);
    return {
      stem: `A pressure sensor is lowered into ${f.where}. At the bottom it reads ${fmt(shown)} kPa. Atmospheric pressure is ${ATM} kPa and the density of the ${f.liquid} is ${fmt(f.rho)} kg/m³. ${g}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the depth of the sensor.",
          boxes: [
            { id: "d", label: "Pressure difference (Pa):", answer: qty((shown - ATM) * 1000, PRESSURE_UNITS, { sf: 3 }), commonErrors: [{ match: qty(shown * 1000, PRESSURE_UNITS, { sf: 3, pot: false }), feedback: "Subtract atmospheric pressure: only the pressure difference is caused by the liquid." }] },
            { id: "h", label: "Depth (m):", answer: qty(hh, ["m"], { sf: 3, alternatives: G_ALTS((gg) => ((shown - ATM) * 1000) / (f.rho * gg)) }), commonErrors: [{ match: qty((shown * 1000) / (f.rho * G), ["m"], { sf: 3, pot: false }), feedback: "Subtract atmospheric pressure first." }] }
          ],
          rule: { kind: "final", final: "h", marks: 4, method: [{ box: "d", marks: 1 }] },
          markScheme: [`M1 for ${fmt(shown)} − ${ATM} = ${fmt(sig(shown - ATM, 4))} kPa (${fmt(sig((shown - ATM) * 1000, 4))} Pa)`, "M1 for kPa converted to Pa", `M1 for \\(h = \\frac{p}{\\rho g}\\)`, `A1 for ${fmt(sig(hh, 3))} m`],
          explanation: `Pressure difference = ${fmt(shown)} − ${ATM} = ${fmt(sig(shown - ATM, 4))} kPa = ${fmt(sig((shown - ATM) * 1000, 4))} Pa. \\(h = \\frac{p}{\\rho g} = \\frac{${fmt(sig((shown - ATM) * 1000, 4))}}{${fmt(f.rho)} \\times 10} = ${fmt(sig(hh, 3))}\\) m.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "State one assumption you made.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [{ id: "constant", text: "The density of the liquid (or g, or atmospheric pressure) is the same at all depths", accept: [["density|g|gravitational field|atmospheric", "constant|same|does not change|doesnt change|uniform|unchanged|stays"]] }],
                "The density of the liquid is the same at all depths."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 1 },
          markScheme: ["B1 density (or g, or atmospheric pressure) constant"],
          explanation: "The formula assumes the density doesn't change with depth (liquids are nearly incompressible) and that g is constant."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DP5 · Pressure acts in all directions (written only; the arrow diagrams need C-6)
// ---------------------------------------------------------------------------

const BUBBLE_POINTS: Point[] = [
  { id: "less", text: "Nearer the surface there is less liquid above, so the pressure is lower", accept: [["pressure", "less|lower|decreas*|smaller|reduc*"]] },
  { id: "expand", text: "So the gas in the bubble expands (its volume increases)", accept: [["expand*|volume increas*|gets bigger|grows|larger volume|bigger volume|increases in volume|increase in volume|spread* out"]] },
  { id: "depth", text: "Because the depth (height of liquid above) decreases", accept: [["depth|deep|height|less water|less liquid|shallower|nearer the surface|closer to the surface"]] }
];

const BOTTLE_POINTS: Point[] = [
  { id: "inside", text: "The pressure of the air inside the bottle is low (it was sealed where the pressure was low)", accept: [["inside", "low*|less|small*"], ["sealed", "low*|less|small*|high up|altitude|mountain"]] },
  { id: "outside", text: "At lower altitude, the air pressure outside is higher", accept: [["outside|atmospheric|air pressure", "higher|greater|more|bigger|increas*"]] },
  { id: "push", text: "So there is a greater (resultant) force on the outside, pushing the walls inwards", accept: [["force|push*", "in|inward*|inwards|crush*|squash*|outside"]] }
];

const BOTTLE_SETTINGS = [
  "A walker drinks from a plastic bottle at the top of a mountain, screws the lid on tightly and walks back down to the valley. At the bottom, the bottle has been squashed.",
  "A passenger seals an empty plastic bottle during a flight, while the cabin pressure is low. When the plane lands, the bottle has been crushed inwards.",
  "A climber screws the lid onto an empty plastic bottle at a high camp. When they return to sea level, the sides of the bottle have caved in.",
  "A cyclist finishes a drink at the top of a high mountain pass and seals the empty plastic bottle. After cycling down to the coast, the bottle is squashed.",
  "A tourist seals an empty plastic water bottle while visiting a city high in the mountains. When they fly home to a city at sea level, the bottle has been crushed.",
  "A pilot of a small plane with an unpressurised cabin seals an empty plastic bottle while flying high. After landing, the bottle has been pushed in."
];

type DP5 = { liquid: number; b: number; which: number };

const LIQUIDS = ["a pond", "a fish tank", "a glass of lemonade", "the sea", "a lake"];

export const dp5: Pattern<DP5> = {
  pick(rng) {
    return { liquid: rng.int(0, LIQUIDS.length - 1), b: rng.int(0, BOTTLE_SETTINGS.length - 1), which: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "medium") {
      return {
        stem: `A small bubble of gas is released near the bottom of ${LIQUIDS[p.liquid]}. As the bubble rises, it gets bigger.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Explain why the bubble gets bigger as it rises. Assume its temperature does not change.",
            boxes: [{ id: "x", label: "Answer:", answer: written(BUBBLE_POINTS, "As the bubble rises, the depth decreases, so there is less liquid above it. The pressure on the bubble is lower. So the gas in the bubble expands.") }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: ["Any two from:", ...BUBBLE_POINTS.map((pt) => `B1 ${pt.text}`)],
            explanation: "Pressure in a liquid depends on depth (p = hρg). Nearer the surface there is less liquid above, so the pressure is lower and the gas expands (pV is constant at constant temperature)."
          }
        ]
      };
    }
    return {
      stem: BOTTLE_SETTINGS[p.b],
      parts: [
        {
          id: "a",
          label: "",
          stem: "Explain why the bottle is squashed.",
          boxes: [{ id: "x", label: "Answer:", answer: written(BOTTLE_POINTS, "The air inside the bottle is at a low pressure because it was sealed high up. Lower down, the air pressure outside is higher. So there is a greater force on the outside of the bottle, which pushes the walls inwards.") }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: BOTTLE_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: "Atmospheric pressure is greater at lower altitude. The air sealed inside stays at the lower pressure, so the pressure outside is greater and the resultant force pushes the bottle's walls in."
        }
      ]
    };
  }
};
