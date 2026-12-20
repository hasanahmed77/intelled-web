// Change of state and specific heat capacity (pattern catalogue:
// content/physics/analysis/patterns/change-of-state.md). Paper 2 only (spec 5D).
// Not asked: drawing particles or sketching heating curves (M-9) and reading a
// plotted heating curve (C-6). CS2 describes the curve's stages in words instead.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { choice, fmt, plain, qty, sig, unitBox, written, type Pattern, type Point } from "./common";

const SHC_UNITS = ["J/kg °C", "J/kg K"];
const DQ = "\\(\\Delta Q = m \\times c \\times \\Delta T\\)";

// ---------------------------------------------------------------------------
// CS1 · Particles in solids, liquids and gases
// ---------------------------------------------------------------------------

const STATES = {
  solid: {
    arrangement: { id: "arrangement", text: "Solid: particles are close together (touching) in a regular pattern", accept: [["close|touching|tightly|packed", "regular|pattern|order*|lattice|rows|fixed"]] },
    motion: { id: "motion", text: "Solid: particles vibrate about fixed positions", accept: [["vibrat*", "fixed|position*|place"]], reject: [["do not move|dont move|don't move|cannot move|no movement"]] }
  },
  liquid: {
    arrangement: { id: "arrangement", text: "Liquid: particles are close together (touching) but randomly arranged", accept: [["close|touching|packed", "random*|irregular|no pattern|disorder*"]] },
    motion: { id: "motion", text: "Liquid: particles move around (slide past each other)", accept: [["move|slide|flow|roll", "past|around|over|about|each other|randomly"]] }
  },
  gas: {
    arrangement: { id: "arrangement", text: "Gas: particles are far apart and randomly arranged", accept: [["far apart|widely spaced|spread out|large spaces|big gaps|lots of space|far from each other"]] },
    motion: { id: "motion", text: "Gas: particles move quickly and randomly in all directions", accept: [["fast|quick*|high speed|rapid*|random*|all directions|freely"]] }
  }
} satisfies Record<string, { arrangement: Point; motion: Point }>;

type StateName = keyof typeof STATES;
const PAIRS: [StateName, StateName][] = [
  ["solid", "liquid"],
  ["liquid", "gas"],
  ["solid", "gas"]
];

const SUBSTANCES = ["water", "wax", "iron", "ethanol", "chocolate", "copper", "butter"];

type CS1 = { pair: number; s: number; state: number; q: number };

export const cs1: Pattern<CS1> = {
  pick(rng) {
    return { pair: rng.int(0, PAIRS.length - 1), s: rng.int(0, SUBSTANCES.length - 1), state: rng.int(0, 2), q: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const sub = SUBSTANCES[p.s];
    if (difficulty === "easy") {
      const name = (["solid", "liquid", "gas"] as StateName[])[p.state];
      const statements = [
        { id: "vibrate", text: "The particles vibrate about fixed positions.", state: "solid" },
        { id: "slide", text: "The particles are close together and slide past each other.", state: "liquid" },
        { id: "fast", text: "The particles are far apart and move quickly in all directions.", state: "gas" },
        { id: "still", text: "The particles do not move at all.", state: "none" }
      ];
      const askState = (["solid", "liquid", "gas"] as const)[p.q % 3];
      return {
        stem: `A sample of ${sub} can be a solid, a liquid or a gas.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Which statement describes the particles when the ${sub} is a ${askState}?`,
            boxes: [
              {
                id: "c",
                label: "Statement:",
                answer: choice(
                  statements.find((s) => s.state === askState)!.id,
                  statements.map((s) => ({ id: s.id, text: s.text, ...(s.state === askState ? {} : { feedback: s.state === "none" ? "Particles are always moving: even in a solid they vibrate." : `That describes a ${s.state}.` }) }))
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for “${statements.find((s) => s.state === askState)!.text}”`],
            explanation: "Solid: close, regular, vibrating about fixed positions. Liquid: close, random, sliding past each other. Gas: far apart, random, moving quickly in all directions."
          },
          {
            id: "b",
            label: "(b)",
            stem: `Describe the arrangement of the particles when the ${sub} is a ${name}.`,
            boxes: [{ id: "x", label: "Answer:", answer: written([STATES[name].arrangement], { solid: "The particles are close together in a regular pattern.", liquid: "The particles are close together but randomly arranged.", gas: "The particles are far apart and randomly arranged." }[name]) }],
            rule: { kind: "points", box: "x", marks: 1 },
            markScheme: [`B1 ${STATES[name].arrangement.text}`],
            explanation: STATES[name].arrangement.text + "."
          }
        ]
      };
    }
    const [a, b] = PAIRS[p.pair];
    // each point needs its state named in the same sentence, so swapped descriptions don't score
    const tie = (state: StateName, pt: Point): Point => ({ ...pt, id: `${state}-${pt.id}`, accept: pt.accept.map((c) => [state, ...c]) });
    const pts: Point[] = [tie(a, STATES[a].arrangement), tie(a, STATES[a].motion), tie(b, STATES[b].arrangement), tie(b, STATES[b].motion)];
    const model: Record<StateName, string> = {
      solid: "In the solid the particles are close together in a regular pattern. In the solid the particles vibrate about fixed positions.",
      liquid: "In the liquid the particles are close together but randomly arranged. In the liquid the particles move around and slide past each other.",
      gas: "In the gas the particles are far apart and randomly arranged. In the gas the particles move quickly in all directions."
    };
    return {
      stem: `Some ${sub} changes from a ${a} to a ${b}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Compare the arrangement and the motion of the particles in the ${a} and in the ${b}.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(pts, `${model[a]} ${model[b]}`) }],
          rule: { kind: "points", box: "x", marks: difficulty === "hard" ? 4 : 3 },
          markScheme: [difficulty === "hard" ? "All four of:" : "Any three from:", ...pts.map((pt) => `B1 ${pt.text}`)],
          explanation: `${model[a]} ${model[b]}`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CS2 · Heating and cooling curves (the curve is described in words)
// ---------------------------------------------------------------------------

const CURVE_SUBSTANCES = [
  { name: "a solid wax", mp: 58, bp: null },
  { name: "ice", mp: 0, bp: 100 },
  { name: "a sample of solid stearic acid", mp: 69, bp: null },
  { name: "solid ethanol", mp: -114, bp: 78 },
  { name: "solid tin", mp: 232, bp: null },
  { name: "solid mercury", mp: -39, bp: 357 },
  { name: "solid naphthalene", mp: 80, bp: 218 }
];
const WITH_BP = CURVE_SUBSTANCES.map((s, i) => (s.bp === null ? -1 : i)).filter((i) => i >= 0);

const PROCESS_OPTIONS = [
  { id: "melting", text: "melting" },
  { id: "boiling", text: "boiling" },
  { id: "freezing", text: "freezing (solidifying)" },
  { id: "condensing", text: "condensing" },
  { id: "heating", text: "the temperature of the solid is rising" }
];

type CS2 = { s: number; cooling: boolean; t1: number; t2: number };

export const cs2: Pattern<CS2> = {
  pick(rng, difficulty) {
    return { s: difficulty === "easy" ? rng.int(0, CURVE_SUBSTANCES.length - 1) : rng.pick(WITH_BP), cooling: rng.bool(), t1: rng.int(3, 8), t2: rng.int(3, 9) };
  },
  build(p, difficulty): QuestionContent {
    const s = CURVE_SUBSTANCES[p.s];
    const start = s.mp - 20;
    const end = s.mp + 20;
    if (difficulty === "easy") {
      const process = p.cooling ? "freezing" : "melting";
      const stem = p.cooling
        ? `Some liquid is cooled steadily. Its temperature falls from ${end} °C to ${s.mp} °C (stage A), then stays at ${s.mp} °C for ${p.t1} minutes (stage B), then falls again to ${start} °C (stage C).`
        : `${s.name[0].toUpperCase()}${s.name.slice(1)} is heated steadily. Its temperature rises from ${start} °C to ${s.mp} °C (stage A), then stays at ${s.mp} °C for ${p.t1} minutes (stage B), then rises again to ${end} °C (stage C).`;
      return {
        stem,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "What is happening to the substance during stage B?",
            boxes: [{ id: "c", label: "Answer:", answer: choice(process, PROCESS_OPTIONS.map((o) => ({ ...o, ...(o.id === process ? {} : { feedback: `The temperature stays constant at ${s.mp} °C while the substance ${p.cooling ? "is cooled" : "is heated"}: it is changing state from ${p.cooling ? "liquid to solid" : "solid to liquid"}.` }) }))) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${process}`],
            explanation: `A flat section means the substance is changing state at a fixed temperature. ${p.cooling ? "Cooling through the melting point, the liquid freezes." : "Heating through the melting point, the solid melts."}`
          },
          {
            id: "b",
            label: "(b)",
            stem: `What is the ${p.cooling ? "freezing" : "melting"} point of the substance?`,
            boxes: [{ id: "t", label: "Temperature (°C):", answer: qty(s.mp, ["°C"], { pot: false }) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${s.mp} °C`],
            explanation: `The temperature stays at ${s.mp} °C during the change of state, so that is the ${p.cooling ? "freezing" : "melting"} point.`
          }
        ]
      };
    }
    // medium and hard: a full heating curve of water-like substance with two flat stages, or a temperature change
    const bp = s.bp as number;
    const name = s.name;
    const stages = `Its temperature rises to ${s.mp} °C (stage A), stays at ${s.mp} °C (stage B), rises to ${bp} °C (stage C), stays at ${bp} °C (stage D), then rises again (stage E).`;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "In which stages is the substance changing state?",
        boxes: [
          {
            id: "c",
            label: "Stages:",
            answer: choice(
              "b-and-d",
              [
                { id: "b-and-d", text: "B and D" },
                { id: "a-c-e", text: "A, C and E", feedback: "In A, C and E the temperature rises: the particles gain kinetic energy. A change of state happens at a constant temperature." },
                { id: "b-only", text: "B only", feedback: "D is also flat: that is boiling." },
                { id: "d-only", text: "D only", feedback: "B is also flat: that is melting." }
              ],
              true
            )
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 for B and D"],
        explanation: "The temperature is constant during a change of state: B is melting and D is boiling."
      },
      {
        id: "b",
        label: "(b)",
        stem: "What is happening during stage D?",
        boxes: [{ id: "d", label: "Answer:", answer: choice("boiling", PROCESS_OPTIONS.map((o) => ({ ...o, ...(o.id === "boiling" ? {} : { feedback: `Stage D is flat at ${bp} °C, after the substance has melted: the liquid is boiling.` }) }))) }],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 for boiling"],
        explanation: `At ${bp} °C the liquid boils: the energy supplied separates the particles and the liquid becomes a gas.`
      }
    ];
    if (difficulty === "hard") {
      parts.push({
        id: "c",
        label: "(c)",
        stem: "During stage B, energy is still being supplied but the temperature does not rise. Explain why.",
        boxes: [{ id: "x", label: "Answer:", answer: written(ENERGY_POINTS, ENERGY_MODEL) }],
        rule: { kind: "points", box: "x", marks: 2 },
        markScheme: ["Any two from:", ...ENERGY_POINTS.map((pt) => `B1 ${pt.text}`)],
        explanation: ENERGY_MODEL
      });
    }
    return { stem: `${name[0].toUpperCase()}${name.slice(1)} is heated steadily from below its melting point. ${stages}`, parts };
  }
};

// ---------------------------------------------------------------------------
// CS3 · ΔQ = mcΔT (and E = IVt)
// ---------------------------------------------------------------------------

const MATERIALS = [
  { name: "water", stuff: "water", c: 4200, m: [2, 20], unit: "kg", div: 10 },
  { name: "an aluminium block", stuff: "aluminium", c: 900, m: [5, 20], unit: "kg", div: 10 },
  { name: "a copper block", stuff: "copper", c: 390, m: [5, 30], unit: "kg", div: 10 },
  { name: "a steel block", stuff: "steel", c: 450, m: [5, 30], unit: "kg", div: 10 },
  { name: "cooking oil", stuff: "cooking oil", c: 2000, m: [2, 15], unit: "kg", div: 10 },
  { name: "a concrete block", stuff: "concrete", c: 880, m: [5, 30], unit: "kg", div: 10 }
];

type CS3 = { mat: number; m: number; T1: number; T2: number; V: number; I: number; mins: number };

export const cs3: Pattern<CS3> = {
  pick(rng) {
    const mat = rng.int(0, MATERIALS.length - 1);
    const M = MATERIALS[mat];
    return { mat, m: rng.int(M.m[0], M.m[1]), T1: rng.int(12, 25), T2: rng.int(35, 80), V: rng.pick([12, 24, 230]), I: rng.int(2, 9), mins: rng.int(2, 15) };
  },
  accept(p, difficulty) {
    const M = MATERIALS[p.mat];
    const m = p.m / M.div;
    if (difficulty === "hard") {
      const E = p.V * p.I * p.mins * 60;
      const dT = E / (m * M.c);
      return dT > 3 && dT < 70;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    const M = MATERIALS[p.mat];
    const m = p.m / M.div;
    const dT = p.T2 - p.T1;
    if (difficulty === "easy") {
      const Q = m * M.c * dT;
      return {
        stem: `The mass of ${M.name} is ${fmt(m)} kg. It is heated from ${p.T1} °C to ${p.T2} °C. Its specific heat capacity is ${fmt(M.c)} J/kg °C.\nUse the formula ${DQ}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the energy transferred to it.",
            boxes: [
              { id: "dt", label: "Temperature rise (°C):", answer: plain(dT), commonErrors: [{ match: plain(p.T2), feedback: "ΔT is the change in temperature: final − starting temperature." }] },
              { id: "q", label: "Energy (J):", answer: qty(Q, ["J"], { sf: 3 }), commonErrors: [{ match: qty(m * M.c * p.T2, ["J"], { sf: 3, pot: false }), feedback: "Use the temperature change, not the final temperature." }] }
            ],
            rule: { kind: "final", final: "q", marks: 3, method: [{ box: "dt", marks: 1 }] },
            markScheme: [`B1 for \\(\\Delta T = ${p.T2} - ${p.T1} = ${dT}\\) °C`, `M1 for \\(${fmt(m)} \\times ${fmt(M.c)} \\times ${dT}\\)`, `A1 for ${fmt(sig(Q, 3))} J`],
            explanation: `\\(\\Delta T = ${p.T2} - ${p.T1} = ${dT}\\) °C. \\(\\Delta Q = ${fmt(m)} \\times ${fmt(M.c)} \\times ${dT} = ${fmt(sig(Q, 4))}\\) J.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const Q = Math.round(m * M.c * dT);
      const kJ = Q / 1000;
      const askMass = p.mins % 2 === 0;
      const inKJ = Q % 10 === 0;
      const energyText = inKJ ? `${fmt(kJ)} kJ` : `${fmt(Q)} J`;
      const ans = askMass ? (kJ * 1000) / (M.c * dT) : (kJ * 1000) / (m * M.c);
      return {
        stem: askMass
          ? `${M.name[0].toUpperCase()}${M.name.slice(1)} is heated from ${p.T1} °C to ${p.T2} °C. ${energyText} of energy is transferred to it. Its specific heat capacity is ${fmt(M.c)} J/kg °C.\nUse the formula ${DQ}.`
          : `${energyText} of energy is transferred to ${fmt(m)} kg of ${M.stuff}, starting at ${p.T1} °C. Its specific heat capacity is ${fmt(M.c)} J/kg °C.\nUse the formula ${DQ}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: askMass ? "Calculate the mass." : "Calculate the temperature rise.",
            boxes: [
              {
                id: "x",
                label: askMass ? "Mass (kg):" : "Temperature rise (°C):",
                answer: askMass ? qty(ans, ["kg"], { sf: 3 }) : qty(ans, ["°C", "K"], { sf: 3, pot: false }),
                commonErrors: inKJ ? [{ match: askMass ? qty(ans / 1000, ["kg"], { sf: 3, pot: false }) : qty(ans / 1000, ["°C"], { sf: 3, pot: false }), feedback: "Convert kJ to J first: 1 kJ = 1000 J." }] : []
              }
            ],
            rule: { kind: "final", final: "x", marks: 3 },
            markScheme: [askMass ? `M1 for \\(${fmt(Q)} = m \\times ${fmt(M.c)} \\times ${dT}\\)` : `M1 for \\(${fmt(Q)} = ${fmt(m)} \\times ${fmt(M.c)} \\times \\Delta T\\)`, inKJ ? "M1 for rearranging (kJ converted to J)" : "M1 for rearranging", `A1 for ${fmt(sig(ans, 3))} ${askMass ? "kg" : "°C"} (−1 for a power-of-ten error)`],
            explanation: askMass
              ? `\\(m = \\frac{\\Delta Q}{c \\Delta T} = \\frac{${fmt(Q)}}{${fmt(M.c)} \\times ${dT}} = ${fmt(sig(ans, 3))}\\) kg.`
              : `\\(\\Delta T = \\frac{\\Delta Q}{mc} = \\frac{${fmt(Q)}}{${fmt(m)} \\times ${fmt(M.c)}} = ${fmt(sig(ans, 3))}\\) °C.`
          }
        ]
      };
    }
    // hard: heater energy E = IVt, then specific heat capacity
    const E = p.V * p.I * p.mins * 60;
    const rise = Math.round((E / (m * M.c)) * 10) / 10;
    const c = E / (m * rise);
    return {
      stem: `A ${p.V} V electric heater is used to heat ${fmt(m)} kg of ${M.stuff}. The current in the heater is ${p.I} A. After ${p.mins} minutes the temperature has risen by ${fmt(rise)} °C. Assume all the energy from the heater goes into the ${M.stuff}.\n\\(\\Delta Q = m \\times c \\times \\Delta T\\) and \\(E = I \\times V \\times t\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the specific heat capacity of the material to 3 significant figures. Give the unit.",
          boxes: [
            { id: "e", label: "Energy from the heater (J):", answer: qty(E, ["J"]), commonErrors: [{ match: qty(p.V * p.I * p.mins, ["J"], { pot: false }), feedback: "Convert the time to seconds: multiply the minutes by 60." }] },
            { id: "c", label: "Specific heat capacity:", answer: { ...qty(c, SHC_UNITS, { sf: 3 }), unit: { accept: SHC_UNITS, box: "u" } } },
            { id: "u", label: "Unit:", answer: unitBox(SHC_UNITS) }
          ],
          rule: { kind: "each", marks: { e: 2, c: 2, u: 1 } },
          markScheme: [
            `M1 M1 for \\(E = ${p.I} \\times ${p.V} \\times ${p.mins * 60} = ${fmt(E)}\\) J (time in seconds), the energy box`,
            `M1 A1 for \\(c = \\frac{${fmt(E)}}{${fmt(m)} \\times ${fmt(rise)}} = ${fmt(sig(c, 3))}\\), the specific heat capacity box`,
            "B1 for J/kg °C (or J/kg K, or J/g °C with a matching number)"
          ],
          explanation: `\\(E = IVt = ${p.I} \\times ${p.V} \\times ${p.mins * 60} = ${fmt(E)}\\) J. \\(c = \\frac{\\Delta Q}{m \\Delta T} = \\frac{${fmt(E)}}{${fmt(m)} \\times ${fmt(rise)}} = ${fmt(sig(c, 3))}\\) J/kg °C.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "In a real experiment, the value found this way is usually larger than the true value. Explain why.",
          boxes: [{ id: "x", label: "Answer:", answer: written(LOSS_POINTS, LOSS_MODEL) }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["Any two from:", ...LOSS_POINTS.map((pt) => `B1 ${pt.text}`)],
          explanation: LOSS_MODEL
        }
      ]
    };
  }
};

const LOSS_POINTS: Point[] = [
  { id: "lost", text: "Some energy is transferred to the surroundings (lost by heating the air, container or thermometer)", accept: [["lost|loss|escape*|wasted|transferred|leak*|given out|dissipat*", "surround*|air|container|beaker|environment|thermometer|heater|outside"]] },
  { id: "rise", text: "So the temperature rise is smaller than it would be", accept: [["temperature", "smaller|less|lower|not as|reduc*"]] },
  { id: "calc", text: "So the calculated c (energy ÷ (mass × ΔT)) is too large", accept: [["c|value|capacity|calculat*|answer", "larger|bigger|greater|too high|higher|overestimat*|more"]] }
];
const LOSS_MODEL = "Some energy from the heater is lost to the surroundings. So the temperature rise is smaller than it should be. So the calculated value of c is larger than the true value.";

// ---------------------------------------------------------------------------
// CS4 · Measuring specific heat capacity
// ---------------------------------------------------------------------------

const METHOD_POINTS: Point[] = [
  { id: "mass", text: "Measure the mass of the block (or liquid) with a balance", accept: [["mass|weigh*", "balance|scales|measure|find|record"]] },
  { id: "temps", text: "Measure the starting and final temperature with a thermometer", accept: [["thermometer|temperature probe|temperature sensor", "start*|initial|final|end|before|after|record|measure|change"], ["initial|start*", "final|end", "temperature*"]] },
  { id: "energy", text: "Measure the energy supplied with a joulemeter (or current, voltage and time: E = IVt)", accept: [["joulemeter|ivt|i v t|ammeter|voltmeter|current and voltage|current, voltage|energy supplied|energy transferred"]] },
  { id: "time", text: "Heat for a measured time (with a stopwatch)", accept: [["time|timer|stopwatch|minutes|seconds|clock"]] },
  { id: "insulate", text: "Insulate the block (or beaker) to reduce energy losses", accept: [["insulat*|lagging|lid|cover*|wrap*"]] },
  { id: "calc", text: "Calculate c = energy ÷ (mass × temperature change)", accept: [["c =|calculat*|divid*|÷|/", "energy|mass|temperature|change|mc"]] }
];

const METHOD_MODEL =
  "Measure the mass of the block with a balance. Measure the starting temperature with a thermometer. Insulate the block. Switch on the heater for a measured time with a stopwatch and record the energy supplied with a joulemeter. Measure the final temperature with the thermometer. Calculate c = energy ÷ (mass × temperature change).";

const BLOCKS = ["an aluminium block", "a copper block", "a brass block", "a beaker of water", "a beaker of cooking oil"];

type CS4 = { b: number };

export const cs4: Pattern<CS4> = {
  pick(rng) {
    return { b: rng.int(0, BLOCKS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const b = BLOCKS[p.b];
    if (difficulty === "medium") {
      return {
        stem: `A student uses an electric heater to find the specific heat capacity of ${b}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "The student wraps the apparatus in insulation. Explain why this makes the result more accurate.",
            boxes: [
              {
                id: "x",
                label: "Answer:",
                answer: written(
                  [
                    { id: "less-lost", text: "Less energy is transferred to the surroundings", accept: [["less|reduc*|fewer|prevent*|stop*|minimi*", "energy|heat|thermal", "lost|loss|escap*|surround*|transferred|wasted|air"]] },
                    { id: "all-in", text: "So (nearly) all the energy supplied heats the block, and the temperature rise is accurate", accept: [["all|most|more", "energy|heat", "block|liquid|water|oil|material|substance|temperature"]] }
                  ],
                  "Less energy is lost to the surroundings. So more of the energy supplied heats the block and the measured temperature rise is accurate."
                )
              }
            ],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: ["B1 less energy lost to the surroundings", "B1 so (nearly) all the energy supplied heats the block"],
            explanation: "Without insulation, some energy heats the air instead of the block, so the temperature rise is too small and c comes out too big."
          }
        ]
      };
    }
    return {
      stem: `A student has an electric heater, a joulemeter, a thermometer, a balance, a stopwatch and insulation. The student wants to find the specific heat capacity of ${b}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Describe a method the student could use.",
          boxes: [{ id: "x", label: "Answer:", answer: written(METHOD_POINTS, METHOD_MODEL) }],
          rule: { kind: "points", box: "x", marks: 5 },
          markScheme: ["Any five from:", ...METHOD_POINTS.map((pt) => `B1 ${pt.text}`)],
          explanation: `${METHOD_MODEL} Use \\(\\Delta Q = m c \\Delta T\\) with the energy from the joulemeter as \\(\\Delta Q\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CS5 · Energy during a change of state
// ---------------------------------------------------------------------------

const ENERGY_POINTS: Point[] = [
  { id: "bonds", text: "The energy is used to break the bonds (forces of attraction) between the particles", accept: [["bond*|forces of attraction|attraction*|attractive forces|forces between", "break*|overcome|weaken*|separat*|apart"]] },
  { id: "ke", text: "The kinetic energy of the particles does not increase (so the temperature stays the same)", accept: [["kinetic", "same|constant|not increase|does not increase|doesnt increase|no change|unchanged|stays"], ["temperature", "same|constant|stays|unchanged"]] },
  { id: "pe", text: "The potential energy (internal energy) of the particles increases", accept: [["potential|internal energy", "increas*|more|rises|gains|goes up"]] }
];
const ENERGY_MODEL = "The energy is used to break the bonds between the particles. The kinetic energy of the particles stays the same, so the temperature stays constant. The potential energy of the particles increases.";

const EVAP_POINTS: Point[] = [
  { id: "surface", text: "Evaporation happens only at the surface of the liquid; boiling happens throughout the liquid (bubbles form)", accept: [["surface"]] },
  { id: "any-temp", text: "Evaporation happens at any temperature; boiling happens only at the boiling point", accept: [["any temperature|all temperatures|below the boiling|lower temperature|room temperature|any temp|below boiling"], ["boiling point|fixed temperature|particular temperature|specific temperature"]] }
];

const COOL_POINTS: Point[] = [
  { id: "fastest", text: "The fastest (most energetic) particles escape from the surface", accept: [["fast*|most energ*|highest energy|more energy|most kinetic|higher kinetic|high energy", "escape*|leave*|evaporat*|break free|out"]] },
  { id: "mean", text: "So the mean (average) kinetic energy of the remaining particles is lower", accept: [["average|mean|remaining|left|rest", "kinetic|energy|speed", "lower|less|decreas*|reduc*|smaller|drops|falls"]] },
  { id: "temp", text: "So the temperature of the liquid falls", accept: [["temperature", "lower|falls|decreas*|drops|cools|reduc*"], ["cool*|colder"]] }
];

const COOL_SETTINGS = [
  "A person's skin feels cold when sweat evaporates from it.",
  "Water in an unglazed clay pot stays cool on a hot day because some of it evaporates through the pot.",
  "A wet cloth wrapped around a bottle of drink keeps the drink cool as the water in the cloth evaporates.",
  "Alcohol rubbed onto the back of a hand makes the skin feel cold as it evaporates.",
  "A swimmer feels cold when they get out of the pool on a windy day, as the water on their skin evaporates.",
  "A dog pants on a hot day: water evaporates from its tongue and mouth.",
  "Wet washing hung outside feels cold to touch, even on a warm day."
];

type CS5 = { set: number; sub: number };

export const cs5: Pattern<CS5> = {
  pick(rng) {
    return { set: rng.int(0, COOL_SETTINGS.length - 1), sub: rng.int(0, SUBSTANCES.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "medium") {
      const sub = SUBSTANCES[p.sub];
      return {
        stem: `Solid ${sub} is heated. While it melts, its temperature stays the same.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Explain why the temperature stays the same while the solid melts.",
            boxes: [{ id: "x", label: "Answer:", answer: written(ENERGY_POINTS, ENERGY_MODEL) }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: ["Any two from:", ...ENERGY_POINTS.map((pt) => `B1 ${pt.text}`), "Do not credit “the temperature rises while melting”."],
            explanation: ENERGY_MODEL
          },
          {
            id: "b",
            label: "(b)",
            stem: "Give two ways in which evaporation is different from boiling.",
            boxes: [{ id: "y", label: "Answer:", answer: written(EVAP_POINTS, "Evaporation happens only at the surface of a liquid, but boiling happens throughout the liquid. Evaporation happens at any temperature, but boiling happens only at the boiling point.") }],
            rule: { kind: "points", box: "y", marks: 2 },
            markScheme: EVAP_POINTS.map((pt) => `B1 ${pt.text}`),
            explanation: "Evaporation: from the surface only, at any temperature. Boiling: bubbles form throughout the liquid, only at the boiling point."
          }
        ]
      };
    }
    return {
      stem: COOL_SETTINGS[p.set],
      parts: [
        {
          id: "a",
          label: "",
          stem: "Explain, in terms of particles, why evaporation cools a liquid.",
          boxes: [{ id: "x", label: "Answer:", answer: written(COOL_POINTS, "The fastest particles escape from the surface of the liquid. So the mean kinetic energy of the particles left behind is lower. So the temperature of the liquid falls.") }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: COOL_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: "Only particles with enough energy escape from the surface. They take their energy with them, so the average kinetic energy, and so the temperature, of what is left goes down."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CS6 · What specific heat capacity means
// ---------------------------------------------------------------------------

const DEF_POINTS: Point[] = [
  { id: "energy", text: "The energy needed to raise the temperature", accept: [["energy|heat", "raise|increase|change"]] },
  { id: "unit-mass", text: "of 1 kg (unit mass) of the substance", accept: [["1 kg|one kg|1 kilogram|one kilogram|unit mass|1kg|1 g|one gram|1 gram"]] },
  { id: "unit-temp", text: "by 1 °C (1 K)", accept: [["1 °c|1 degree|one degree|1 k|1 kelvin|one kelvin|1°c|1 c|by 1"]] }
];

const COMPARISONS = [
  { a: "water", ca: 4200, b: "sand", cb: 800 },
  { a: "water", ca: 4200, b: "air", cb: 1000 },
  { a: "oil", ca: 2000, b: "aluminium", cb: 900 },
  { a: "water", ca: 4200, b: "copper", cb: 390 },
  { a: "concrete", ca: 880, b: "lead", cb: 130 }
];

type CS6 = { c: number; m: number };

export const cs6: Pattern<CS6> = {
  pick(rng) {
    return { c: rng.int(0, COMPARISONS.length - 1), m: rng.int(1, 5) };
  },
  build(p, difficulty): QuestionContent {
    const define: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "State what is meant by the specific heat capacity of a substance.",
      boxes: [{ id: "x", label: "Answer:", answer: written(DEF_POINTS, "The energy needed to raise the temperature of 1 kg of the substance by 1 °C.") }],
      rule: { kind: "points", box: "x", marks: 2 },
      markScheme: ["Any two from:", ...DEF_POINTS.map((pt) => `B1 ${pt.text}`)],
      explanation: "Specific heat capacity is the energy needed to raise the temperature of 1 kg of a substance by 1 °C (J/kg °C)."
    };
    const c = COMPARISONS[p.c];
    if (difficulty === "easy") {
      return {
        stem: `The specific heat capacity of ${c.a} is ${fmt(c.ca)} J/kg °C.`,
        parts: [
          define,
          {
            id: "b",
            label: "(b)",
            stem: `How much energy is needed to raise the temperature of ${p.m} kg of ${c.a} by 1 °C?`,
            boxes: [{ id: "e", label: "Energy (J):", answer: qty(c.ca * p.m, ["J"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${fmt(c.ca * p.m)} J`],
            explanation: `Each kilogram needs ${fmt(c.ca)} J per °C, so ${p.m} kg needs ${p.m} × ${fmt(c.ca)} = ${fmt(c.ca * p.m)} J.`
          }
        ]
      };
    }
    return {
      stem: `Equal masses of ${c.a} and ${c.b} are given the same amount of energy. The specific heat capacity of ${c.a} is ${fmt(c.ca)} J/kg °C and of ${c.b} is ${fmt(c.cb)} J/kg °C.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Which has the bigger temperature rise?",
          boxes: [{ id: "c", label: "Answer:", answer: choice(c.b.replace(/\s/g, "-"), [{ id: c.b.replace(/\s/g, "-"), text: c.b }, { id: c.a.replace(/\s/g, "-"), text: c.a, feedback: `${c.a} has the higher specific heat capacity: each kilogram needs more energy per degree, so it warms less.` }, { id: "same", text: "the temperature rises are the same", feedback: "Different materials need different amounts of energy per kilogram per degree." }]) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${c.b}`],
          explanation: `\\(\\Delta T = \\frac{\\Delta Q}{mc}\\): with the same energy and mass, the smaller c gives the bigger rise. ${c.b} has the smaller specific heat capacity.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Explain why.`,
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  { id: "lower-c", text: `${c.b} has a lower specific heat capacity`, accept: [[`${c.b}|it`, "lower|smaller|less", "specific heat|heat capacity|shc"], [c.a, "higher|bigger|greater|more", "specific heat|heat capacity|shc"]] },
                  { id: "less-energy", text: "so it needs less energy to raise the temperature of each kilogram by 1 °C (ΔT = ΔQ ÷ mc)", accept: [["less energy|fewer joules|less heat|need* less|requires less|more energy|needs more"], ["δt|delta t|q/mc|q ÷ mc|δq|delta q"]] }
                ],
                `${c.b[0].toUpperCase()}${c.b.slice(1)} has a lower specific heat capacity. So it needs less energy to raise the temperature of each kilogram by 1 °C, and the same energy gives it a bigger temperature rise.`
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: [`B1 ${c.b} has the lower specific heat capacity`, "B1 so it needs less energy per kilogram per °C"],
          explanation: `ΔT = ΔQ ÷ (m × c). Same ΔQ and m, so ΔT is larger for the smaller c (${c.b}, ${fmt(c.cb)} J/kg °C).`
        }
      ]
    };
  }
};
