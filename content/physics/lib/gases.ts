// Gas molecules, temperature and the gas laws (pattern catalogue:
// content/physics/analysis/patterns/gases.md). Reading absolute zero off a
// KE–temperature graph (GA2) needs C-6 and is not asked.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { fmt, plain, qty, sig, written, type Pattern, type Point } from "./common";
import { sfLatex } from "./work-and-power";

const PART = "particle*|molecule*|atom*|they";

// ---------------------------------------------------------------------------
// GA1 · How gas particles exert pressure
// ---------------------------------------------------------------------------

const PRESSURE_POINTS: Point[] = [
  { id: "random", text: "The particles move randomly (in all directions) at high speed", accept: [["random*|all directions|different directions|every direction|any direction"]] },
  {
    id: "walls",
    text: "They collide with the walls of the container",
    accept: [["collid*|collision*|hit*|bounce*|strike*|bump*", "wall*|container|sides|surface*"]],
    reject: [["particles expand|molecules expand|particles get bigger"]]
  },
  { id: "force", text: "Each collision changes the particle's momentum, so it exerts a force on the wall", accept: [["force|push*|momentum"]] },
  { id: "area", text: "Pressure is the total force per unit area of the wall", accept: [["force", "area|per unit|surface"]] }
];

const PRESSURE_MODEL =
  "The gas particles move randomly at high speed. They collide with the walls of the container. Each collision changes the particle's momentum, so it exerts a force on the wall. Pressure is the force per unit area.";

const HOTTER_POINTS: Point[] = [
  {
    id: "faster",
    text: "The particles gain kinetic energy and move faster",
    accept: [[PART, "faster|speed* up|more kinetic|kinetic energy increas*|more energy|quicker|greater speed|higher speed|move quick*|gain* energy|gain* kinetic"]],
    reject: [["particles expand|molecules expand|particles get bigger|molecules get bigger"]]
  },
  { id: "often", text: "They collide with the walls more often (more frequently)", accept: [["more often|more frequent*|more collisions|frequency|more times|per second|collide more|hit the walls more"]] },
  { id: "harder", text: "Each collision is harder (a bigger force, a bigger change in momentum)", accept: [["harder|greater force|more force|bigger force|more momentum|larger force|forcefully|greater change|bigger change|larger change"]] }
];

const HOTTER_MODEL = "The particles gain kinetic energy and move faster. They collide with the walls more often. Each collision is harder, with a bigger force on the wall, so the pressure increases.";

const BIGGER_POINTS: Point[] = [
  { id: "space", text: "The particles have further to travel between collisions with the walls (the walls have a larger area)", accept: [["further|farther|longer distance|more space|larger area|bigger area|more room|larger volume|bigger volume|bigger container|larger container"]] },
  { id: "less-often", text: "They collide with the walls less often", accept: [["less often|less frequent*|fewer collisions|collide less|fewer times|less frequently|hit the walls less|lower frequency"]] },
  { id: "same-speed", text: "The temperature is constant, so the particles' speed (and force per collision) is the same", accept: [["same speed|same temperature|same kinetic|constant temperature|temperature is constant|temperature stays|speed stays|same average speed|kinetic energy stays|same force"]] }
];

const BIGGER_MODEL =
  "The particles have further to travel between collisions with the walls. They collide with the walls less often, so the force per unit area is smaller. The temperature is constant, so the particles' speed stays the same.";

const CONTAINERS = ["a sealed metal can", "a gas cylinder", "a sealed glass flask", "a closed syringe", "a car tyre"];

type GA1 = { c: number; which: number };

export const ga1: Pattern<GA1> = {
  pick(rng) {
    return { c: rng.int(0, CONTAINERS.length - 1), which: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const c = CONTAINERS[p.c];
    if (difficulty === "easy" || difficulty === "hard") {
      const marks = difficulty === "easy" ? 2 : 4;
      return {
        stem: `${c[0].toUpperCase()}${c.slice(1)} contains air.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Explain how the air particles exert a pressure on the walls of the container.",
            boxes: [{ id: "x", label: "Answer:", answer: written(PRESSURE_POINTS, PRESSURE_MODEL) }],
            rule: { kind: "points", box: "x", marks },
            markScheme: [difficulty === "easy" ? "Any two from:" : "Any four from:", ...PRESSURE_POINTS.map((pt) => `B1 ${pt.text}`), "Do not credit collisions between particles on their own."],
            explanation: `${PRESSURE_MODEL} Collisions between particles don't push on the walls; only collisions with the walls do.`
          }
        ]
      };
    }
    const hotter = p.which === 0;
    return {
      stem: hotter ? `${c[0].toUpperCase()}${c.slice(1)} of gas is heated. Its volume does not change.` : "A gas is in a cylinder sealed by a piston. The piston is pulled out slowly, so the volume of the gas increases. The temperature of the gas stays the same.",
      parts: [
        {
          id: "a",
          label: "",
          stem: hotter ? "Explain, in terms of particles, why the pressure of the gas increases." : "Explain, in terms of particles, why the pressure of the gas decreases.",
          boxes: [{ id: "x", label: "Answer:", answer: written(hotter ? HOTTER_POINTS : BIGGER_POINTS, hotter ? HOTTER_MODEL : BIGGER_MODEL) }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: (hotter ? HOTTER_POINTS : BIGGER_POINTS).map((pt) => `B1 ${pt.text}`),
          explanation: hotter ? `${HOTTER_MODEL} The particles do not get bigger.` : BIGGER_MODEL
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GA2 · Temperature, kelvin and absolute zero
// ---------------------------------------------------------------------------

const ZERO_POINTS: Point[] = [
  { id: "lowest", text: "Absolute zero is the lowest possible temperature", accept: [["lowest|coldest|minimum temperature|cannot get colder|cannot be colder|no lower|can't go lower|cannot go lower"]] },
  { id: "value", text: "It is 0 K, −273 °C", accept: [["273|0 k|zero kelvin|0 kelvin|zero k"]] },
  { id: "particles", text: "The particles have no kinetic energy (they stop moving)", accept: [["kinetic energy|particle*|molecule*|atom*", "zero|no kinetic|stop*|not mov*|stationary|minimum|least|still|no energy|no movement"]] }
];

type GA2 = { c1: number; k2: number; c3: number };

export const ga2: Pattern<GA2> = {
  pick(rng) {
    return { c1: rng.int(-60, 120), k2: rng.int(150, 520), c3: rng.int(-200, -20) };
  },
  accept(p) {
    return p.c1 !== 0 && p.k2 !== 273;
  },
  build(p, difficulty): QuestionContent {
    const toK: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Convert ${p.c1} °C to kelvin.`,
      boxes: [{ id: "k", label: "Temperature (K):", answer: { ...plain(p.c1 + 273), alternatives: [p.c1 + 273.15] } }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${p.c1 + 273} K (allow ${fmt(p.c1 + 273.15)})`],
      explanation: `Add 273: ${p.c1} + 273 = ${p.c1 + 273} K.`
    };
    const toC: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Convert ${p.k2} K to degrees Celsius.`,
      boxes: [{ id: "c", label: "Temperature (°C):", answer: { ...plain(p.k2 - 273), alternatives: [p.k2 - 273.15] } }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${p.k2 - 273} °C`],
      explanation: `Subtract 273: ${p.k2} − 273 = ${p.k2 - 273} °C.`
    };
    if (difficulty === "easy") return { stem: "Temperatures can be measured in degrees Celsius (°C) or in kelvin (K).", parts: [toK, toC] };
    return {
      stem: "Temperatures can be measured in degrees Celsius (°C) or in kelvin (K).",
      parts: [
        { ...toK, stem: `A gas is cooled to ${p.c3} °C. Convert this temperature to kelvin.`, boxes: [{ id: "k", label: "Temperature (K):", answer: { ...plain(p.c3 + 273), alternatives: [p.c3 + 273.15] } }], markScheme: [`B1 for ${p.c3 + 273} K`], explanation: `Add 273: ${p.c3} + 273 = ${p.c3 + 273} K.` },
        {
          id: "b",
          label: "(b)",
          stem: "The gas is cooled further until it reaches absolute zero. Explain what is meant by absolute zero.",
          boxes: [{ id: "x", label: "Answer:", answer: written(ZERO_POINTS, "Absolute zero is the lowest possible temperature. It is 0 K, which is -273 °C. At absolute zero the particles have zero kinetic energy, so they stop moving.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["Any two from:", ...ZERO_POINTS.map((pt) => `B1 ${pt.text}`)],
          explanation: "Absolute zero, 0 K (−273 °C), is the lowest possible temperature. The particles have no kinetic energy, so they can't slow down any further and nothing can be colder."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GA3 · Pressure and temperature, p1/T1 = p2/T2
// ---------------------------------------------------------------------------

const PT_SETTINGS = [
  { what: "The air in a car tyre", unit: "kPa", p: [180, 260] },
  { what: "The gas in a sealed steel tank", unit: "kPa", p: [300, 900] },
  { what: "The air in a sealed glass bottle", unit: "kPa", p: [95, 110] },
  { what: "The gas in an aerosol can", unit: "kPa", p: [250, 450] }
];

const PT_FORMULA = "\\(\\frac{p_1}{T_1} = \\frac{p_2}{T_2}\\)";

const ASSUMPTION: Point = {
  id: "constant",
  text: "The volume (and the mass of gas) stays constant",
  accept: [["volume|amount|mass|number of particles|quantity|no gas", "constant|same|does not change|doesnt change|fixed|unchanged|escape*|leak*"]]
};

type GA3 = { s: number; p1: number; c1: number; c2: number };

export const ga3: Pattern<GA3> = {
  pick(rng) {
    const s = rng.int(0, PT_SETTINGS.length - 1);
    const [lo, hi] = PT_SETTINGS[s].p;
    return { s, p1: rng.int(lo, hi), c1: rng.int(5, 30), c2: rng.int(35, 95) };
  },
  accept(p, difficulty) {
    const p2 = (p.p1 * (p.c2 + 273)) / (p.c1 + 273);
    if (difficulty === "hard") return Number.isInteger(Math.round(p2)) && Math.round(p2) !== p.p1;
    return p2 > p.p1 + 5;
  },
  build(p, difficulty): QuestionContent {
    const s = PT_SETTINGS[p.s];
    const T1 = p.c1 + 273;
    const T2 = p.c2 + 273;
    if (difficulty === "medium") {
      const p2 = (p.p1 * T2) / T1;
      return {
        stem: `${s.what} is at a pressure of ${p.p1} ${s.unit} and a temperature of ${p.c1} °C. It is heated to ${p.c2} °C. The volume of the gas does not change.\nUse the formula ${PT_FORMULA}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the new pressure of the gas.",
            boxes: [
              { id: "t2", label: "\\(T_2\\) (K):", answer: { ...plain(T2), alternatives: [T2 + 0.15] } },
              {
                id: "p",
                label: `New pressure (${s.unit}):`,
                answer: qty(p2, [s.unit], { sf: 3, alternatives: [(p.p1 * (T2 + 0.15)) / (T1 + 0.15)] }),
                commonErrors: [{ match: qty((p.p1 * p.c2) / p.c1, [s.unit], { sf: 3, pot: false }), feedback: "Use kelvin, not °C: add 273 to both temperatures." }]
              }
            ],
            rule: { kind: "final", final: "p", marks: 3, method: [{ box: "t2", marks: 1 }] },
            markScheme: [`M1 for the temperatures in kelvin: ${T1} K and ${T2} K (the \\(T_2\\) box)`, `M1 for \\(p_2 = \\frac{${p.p1} \\times ${T2}}{${T1}}\\)`, `A1 for ${fmt(sig(p2, 3))} ${s.unit}`],
            explanation: `\\(T_1 = ${p.c1} + 273 = ${T1}\\) K and \\(T_2 = ${p.c2} + 273 = ${T2}\\) K. \\(p_2 = \\frac{p_1 T_2}{T_1} = \\frac{${p.p1} \\times ${T2}}{${T1}} = ${fmt(sig(p2, 4))}\\) ${s.unit}.`
          }
        ]
      };
    }
    // hard: the temperature at which the pressure reaches a value, answered in °C
    const p2 = Math.round((p.p1 * T2) / T1);
    const T2k = (p2 * T1) / p.p1;
    const T2c = T2k - 273;
    return {
      stem: `${s.what} is at a pressure of ${p.p1} ${s.unit} at ${p.c1} °C. It is heated until its pressure is ${p2} ${s.unit}. The formula ${PT_FORMULA} applies.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the final temperature of the gas in °C.",
          boxes: [
            { id: "t1", label: "\\(T_1\\) (K):", answer: { ...plain(T1), alternatives: [T1 + 0.15] } },
            { id: "t2", label: "\\(T_2\\) (K):", answer: plain(T2k, 3) },
            {
              id: "c",
              label: "Final temperature (°C):",
              answer: qty(T2c, ["°C"], { sf: 2, pot: false }),
              commonErrors: [
                { match: qty(T2k, ["°C"], { sf: 3, pot: false }), feedback: "That is the temperature in kelvin. Subtract 273 to give it in °C." },
                { match: qty((p2 * p.c1) / p.p1, ["°C"], { sf: 2, pot: false }), feedback: "Use kelvin in the formula: add 273 to the starting temperature first." }
              ]
            }
          ],
          rule: { kind: "final", final: "c", marks: 4, method: [{ box: "t1", marks: 1 }, { box: "t2", marks: 2 }] },
          markScheme: [
            `M1 for \\(T_1 = ${T1}\\) K`,
            `M1 for \\(T_2 = \\frac{${p2} \\times ${T1}}{${p.p1}}\\)`,
            `A1 for ${fmt(sig(T2k, 3))} K`,
            `A1 for ${fmt(sig(T2c, 2))} °C (converted back to °C)`
          ],
          explanation: `\\(T_1 = ${p.c1} + 273 = ${T1}\\) K. \\(T_2 = \\frac{p_2 T_1}{p_1} = \\frac{${p2} \\times ${T1}}{${p.p1}} = ${fmt(sig(T2k, 4))}\\) K, which is ${fmt(sig(T2k, 4))} − 273 = ${fmt(sig(T2c, 3))} °C.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "State one assumption you made in your calculation.",
          boxes: [{ id: "x", label: "Answer:", answer: written([ASSUMPTION], "The volume of the gas stays constant and no gas escapes.") }],
          rule: { kind: "points", box: "x", marks: 1 },
          markScheme: ["B1 the volume (or the mass of gas) stays constant"],
          explanation: "The formula only applies to a fixed mass of gas at constant volume: the container doesn't expand and no gas leaks out."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GA4 · Pressure and volume, p1V1 = p2V2
// ---------------------------------------------------------------------------

const PV_FORMULA = "\\(p_1 V_1 = p_2 V_2\\)";

type GA4 = { p1: number; v1: number; f: number; l: number; w: number; h: number; squeeze: number };

export const ga4: Pattern<GA4> = {
  pick(rng) {
    return { p1: rng.int(90, 160), v1: rng.int(4, 60) * 10, f: rng.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1.5, 2, 2.5, 3]), l: rng.int(10, 40), w: rng.int(10, 30), h: rng.int(5, 20), squeeze: rng.int(2, 6) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return (p.l * p.w * p.h) % p.squeeze === 0;
    if (!Number.isInteger(p.v1 * p.f)) return false;
    return difficulty !== "medium" || Math.abs(Math.round((p.p1 / p.f) * 10) - (p.p1 / p.f) * 10) < 1e-9;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy" || difficulty === "medium") {
      const v2 = p.v1 * p.f;
      const p2 = (p.p1 * p.v1) / v2;
      const askVolume = difficulty === "medium";
      return {
        stem: askVolume
          ? `A syringe contains ${p.v1} cm³ of air at a pressure of ${p.p1} kPa. The end of the syringe is sealed and the plunger is moved slowly so that the pressure becomes ${fmt(sig(p2, 6))} kPa. The temperature does not change.\nUse the formula ${PV_FORMULA}.`
          : `A syringe contains ${p.v1} cm³ of air at a pressure of ${p.p1} kPa. The end of the syringe is sealed and the plunger is moved slowly until the volume is ${fmt(v2)} cm³. The temperature does not change.\nUse the formula ${PV_FORMULA}.`,
        parts: [
          askVolume
            ? {
                id: "a",
                label: "",
                stem: "Calculate the new volume of the air.",
                boxes: [
                  {
                    id: "v",
                    label: "New volume (cm³):",
                    answer: qty(v2, ["cm^3"], { sf: 3 }),
                    commonErrors: [{ match: qty((p.v1 * p2) / p.p1, ["cm^3"], { sf: 3, pot: false }), feedback: "Rearrange \\(p_1 V_1 = p_2 V_2\\): \\(V_2 = \\frac{p_1 V_1}{p_2}\\). Higher pressure means a smaller volume." }]
                  }
                ],
                rule: { kind: "final", final: "v", marks: 3 },
                markScheme: [`M1 for substitution: \\(${p.p1} \\times ${p.v1} = ${fmt(sig(p2, 6))} \\times V_2\\)`, "M1 for rearranging for \\(V_2\\)", `A1 for ${fmt(v2)} cm³`],
                explanation: `\\(V_2 = \\frac{p_1 V_1}{p_2} = \\frac{${p.p1} \\times ${p.v1}}{${fmt(sig(p2, 6))}} = ${fmt(v2)}\\) cm³.`
              }
            : {
                id: "a",
                label: "",
                stem: "Calculate the new pressure of the air.",
                boxes: [
                  {
                    id: "p",
                    label: "New pressure (kPa):",
                    answer: qty(p2, ["kPa"], { sf: 3 }),
                    commonErrors: [{ match: qty((p.p1 * v2) / p.v1, ["kPa"], { sf: 3, pot: false }), feedback: "Pressure and volume are inversely proportional: \\(p_2 = \\frac{p_1 V_1}{V_2}\\)." }]
                  }
                ],
                rule: { kind: "final", final: "p", marks: 2 },
                markScheme: [`M1 for \\(p_2 = \\frac{${p.p1} \\times ${p.v1}}{${fmt(v2)}}\\)`, `A1 for ${fmt(sig(p2, 3))} kPa`],
                explanation: `\\(p_2 = \\frac{p_1 V_1}{V_2} = \\frac{${p.p1} \\times ${p.v1}}{${fmt(v2)}} = ${fmt(sig(p2, 4))}\\) kPa.`
              }
        ]
      };
    }
    // hard: volume from dimensions, squeezed to a fraction of it, then explain
    const V1 = p.l * p.w * p.h;
    const V2 = V1 / p.squeeze;
    const p2 = p.p1 * p.squeeze;
    return {
      stem: `A sealed plastic box measures ${p.l} cm × ${p.w} cm × ${p.h} cm and contains air at a pressure of ${p.p1} kPa. The box is crushed slowly until the volume of the air is ${fmt(V2)} cm³. The temperature of the air does not change. ${PV_FORMULA} applies.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the pressure of the air after the box is crushed.",
          boxes: [
            { id: "v1", label: "Starting volume (cm³):", answer: plain(V1) },
            { id: "p", label: "New pressure (kPa):", answer: qty(p2, ["kPa"], { sf: 3 }), commonErrors: [{ match: qty(p.p1 / p.squeeze, ["kPa"], { sf: 3, pot: false }), feedback: "A smaller volume gives a bigger pressure: \\(p_2 = \\frac{p_1 V_1}{V_2}\\)." }] }
          ],
          rule: { kind: "final", final: "p", marks: 4, method: [{ box: "v1", marks: 1 }] },
          markScheme: [`C1 for \\(V_1 = ${p.l} \\times ${p.w} \\times ${p.h} = ${V1}\\) cm³`, `M1 for substitution: \\(${p.p1} \\times ${V1} = p_2 \\times ${fmt(V2)}\\)`, "M1 for rearranging for \\(p_2\\)", `A1 for ${fmt(p2)} kPa`],
          explanation: `\\(V_1 = ${p.l} \\times ${p.w} \\times ${p.h} = ${V1}\\) cm³. \\(p_2 = \\frac{p_1 V_1}{V_2} = \\frac{${p.p1} \\times ${V1}}{${fmt(V2)}} = ${fmt(p2)}\\) kPa: the volume is \\(\\frac{1}{${p.squeeze}}\\) of what it was, so the pressure is ${p.squeeze} times as big.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Explain, in terms of particles, why the pressure increases.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  { id: "space", text: "The particles are in a smaller space (closer together)", accept: [["smaller space|smaller volume|less space|closer together|less room|smaller area|packed|closer|shorter distance"]] },
                  { id: "often", text: "so they collide with the walls more often", accept: [["more often|more frequent*|more collisions|collide more|frequency|more times|hit the walls more"]] },
                  { id: "force", text: "so the force per unit area on the walls is greater", accept: [["force", "area|greater|bigger|larger|more|increas*"]] }
                ],
                "The particles are in a smaller space. So they collide with the walls more often. The force per unit area on the walls is greater."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["Any two from:", "B1 the particles are in a smaller space", "B1 they collide with the walls more often", "B1 the force per unit area is greater"],
          explanation: "The same particles, moving at the same speed (constant temperature), are in a smaller space. They hit the walls more often, so the total force per unit area, the pressure, is greater."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GA5 · Kinetic energy of gas particles. Not used by a template yet: answers below about
// 1e-9 (a particle's kinetic energy in joules) aren't marked reliably by the number answer type.
// ---------------------------------------------------------------------------

const GASES = [
  { name: "nitrogen molecule", m: 4.65e-26 },
  { name: "oxygen molecule", m: 5.31e-26 },
  { name: "helium atom", m: 6.64e-27 },
  { name: "argon atom", m: 6.63e-26 },
  { name: "carbon dioxide molecule", m: 7.31e-26 }
];

const K_CONST = 2.07e-23;

type GA5 = { g: number; T: number; v: number; toT: boolean };

export const ga5: Pattern<GA5> = {
  pick(rng) {
    return { g: rng.int(0, GASES.length - 1), T: rng.int(20, 60) * 10, v: rng.int(30, 140) * 10, toT: rng.bool() };
  },
  accept(p) {
    if (!p.toT) return true;
    const T = (0.5 * GASES[p.g].m * p.v * p.v) / K_CONST;
    return T > 150 && T < 800;
  },
  build(p): QuestionContent {
    const g = GASES[p.g];
    const mL = sfLatex(g.m, 3);
    const relation = "The mean kinetic energy \\(E\\) of a gas particle is directly proportional to the kelvin temperature \\(T\\): \\(E = kT\\), where \\(k = 2.07 \\times 10^{-23}\\) J/K.";
    if (p.toT) {
      const E = 0.5 * g.m * p.v * p.v;
      const T = E / K_CONST;
      return {
        stem: `${relation}\nThe mass of a ${g.name} is \\(${mL}\\) kg.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `In a sample of gas, the mean speed of the ${g.name}s is ${p.v} m/s. Calculate the temperature of the gas in kelvin.`,
            boxes: [
              { id: "e", label: "Mean kinetic energy (J):", answer: { ...qty(E, ["J"], { sf: 2, pot: false }), standardForm: true } as NumberSpec },
              { id: "t", label: "Temperature (K):", answer: qty(T, ["K"], { sf: 2 }), commonErrors: [{ match: qty(E * K_CONST, ["K"], { sf: 2, pot: false }), feedback: "Rearrange \\(E = kT\\) to \\(T = \\frac{E}{k}\\)." }] }
            ],
            rule: { kind: "final", final: "t", marks: 4, method: [{ box: "e", marks: 2 }] },
            markScheme: [`M1 for \\(E = \\frac{1}{2} \\times ${mL} \\times ${p.v}^{2}\\)`, `A1 for \\(E = ${sfLatex(E, 3)}\\) J`, "M1 for \\(T = \\frac{E}{k}\\)", `A1 for ${fmt(sig(T, 2))} K`],
            explanation: `\\(E = \\frac{1}{2}mv^{2} = \\frac{1}{2} \\times ${mL} \\times ${p.v}^{2} = ${sfLatex(E, 3)}\\) J. \\(T = \\frac{E}{k} = \\frac{${sfLatex(E, 3)}}{2.07 \\times 10^{-23}} = ${fmt(sig(T, 3))}\\) K.`
          }
        ]
      };
    }
    const E = K_CONST * p.T;
    const v = Math.sqrt((2 * E) / g.m);
    return {
      stem: `${relation}\nThe mass of a ${g.name} is \\(${mL}\\) kg.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `A sample of the gas is at ${p.T - 273} °C. Calculate the mean speed of its ${g.name}s.`,
          boxes: [
            { id: "e", label: "Mean kinetic energy (J):", answer: { ...qty(E, ["J"], { sf: 3, pot: false }), standardForm: true } as NumberSpec, commonErrors: [{ match: { ...qty(K_CONST * (p.T - 273), ["J"], { sf: 3, pot: false }), standardForm: true } as NumberSpec, feedback: "Use the temperature in kelvin: add 273." }] },
            { id: "v", label: "Mean speed (m/s):", answer: qty(v, ["m/s"], { sf: 2 }) }
          ],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "e", marks: 2 }] },
          markScheme: [`C1 for \\(T = ${p.T}\\) K`, `M1 for \\(E = 2.07 \\times 10^{-23} \\times ${p.T} = ${sfLatex(E, 3)}\\) J`, `M1 for \\(v = \\sqrt{\\frac{2E}{m}}\\)`, `A1 for ${fmt(sig(v, 2))} m/s`],
          explanation: `\\(T = ${p.T - 273} + 273 = ${p.T}\\) K. \\(E = kT = 2.07 \\times 10^{-23} \\times ${p.T} = ${sfLatex(E, 3)}\\) J. \\(v = \\sqrt{\\frac{2E}{m}} = \\sqrt{\\frac{2 \\times ${sfLatex(E, 3)}}{${mL}}} = ${fmt(sig(v, 3))}\\) m/s.`
        }
      ]
    };
  }
};
