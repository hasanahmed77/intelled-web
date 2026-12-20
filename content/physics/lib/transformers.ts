// Transformers (pattern catalogue: content/physics/analysis/patterns/transformers.md).
// Paper 2 only (spec 6F). The transmission system (TR4) uses labelled gaps (M-15)
// in place of drawing transformers on a diagram.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { GapsSpec } from "@/features/marking/types";
import { choice, fmt, formulaPart, FORMULA_LATEX, plain, qty, sig, written, type Pattern, type Point } from "./common";

const TURNS_EQ = FORMULA_LATEX.turns;
const POWER_EQ = FORMULA_LATEX.transformerPower;

// ---------------------------------------------------------------------------
// TR1 · Turns ratio
// ---------------------------------------------------------------------------

const DEVICES = [
  { what: "a phone charger", vp: 230, vs: [5, 12], np: [1150, 4600] },
  { what: "a doorbell", vp: 230, vs: [6, 12], np: [920, 3680] },
  { what: "a laptop power supply", vp: 230, vs: [15, 20], np: [920, 2300] },
  { what: "a model railway", vp: 230, vs: [10, 16], np: [1150, 2300] },
  { what: "a halogen lamp", vp: 230, vs: [10, 12], np: [1150, 2300] }
];

type TR1 = { d: number; ratio: number; np: number; kv: number; k: number; up: boolean };

export const tr1: Pattern<TR1> = {
  pick(rng) {
    const d = rng.int(0, DEVICES.length - 1);
    return { d, ratio: rng.pick([10, 12.5, 15, 20, 23, 25, 40, 46, 50]), np: rng.int(4, 60) * 50, kv: rng.pick([11, 25, 33, 132, 275, 400]), k: rng.pick([5, 8, 10, 12, 16, 20, 25]), up: rng.bool() };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") {
      const ns = p.np / p.ratio;
      return Number.isInteger(ns) && ns >= 20;
    }
    if (difficulty === "medium") return Number.isInteger(p.np / p.ratio) && p.np / p.ratio >= 20 && Number.isInteger((230 / p.ratio) * 10);
    const low = (p.kv * 1000) / p.k;
    // a step-up's primary is a generator (5–30 kV); a step-down's output is at least 400 V
    return Math.abs(low - Math.round(low)) < 1e-9 && (p.up ? low >= 5000 && low <= 30000 : low >= 400);
  },
  build(p, difficulty): QuestionContent {
    const dev = DEVICES[p.d];
    if (difficulty === "easy") {
      const ns = p.np / p.ratio;
      const vs = (230 * ns) / p.np;
      return {
        stem: `A transformer in ${dev.what} is connected to the 230 V mains. Its primary coil has ${fmt(p.np)} turns and its secondary coil has ${fmt(ns)} turns.`,
        parts: [
          formulaPart("a", "(a)", "turns"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the output voltage.",
            boxes: [{ id: "v", label: "Output voltage (V):", answer: qty(vs, ["V"], { sf: 3 }), commonErrors: [{ match: qty((230 * p.np) / ns, ["V"], { sf: 3, pot: false }), feedback: "The ratio is upside down: \\(V_s = V_p \\times \\frac{N_s}{N_p}\\). Fewer turns on the secondary gives a lower voltage." }] }],
            rule: { kind: "final", final: "v", marks: 2 },
            markScheme: [`M1 for \\(\\frac{230}{V_s} = \\frac{${fmt(p.np)}}{${fmt(ns)}}\\)`, `A1 for ${fmt(sig(vs, 3))} V`],
            explanation: `${TURNS_EQ}, so \\(V_s = 230 \\times \\frac{${fmt(ns)}}{${fmt(p.np)}} = ${fmt(sig(vs, 3))}\\) V.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const ns = p.np / p.ratio;
      const vs = 230 / p.ratio;
      return {
        stem: `A transformer has ${fmt(p.np)} turns on its primary coil. The input voltage is 230 V and the output voltage is ${fmt(vs)} V.\nUse the formula ${TURNS_EQ}.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the number of turns on the secondary coil.",
            boxes: [{ id: "n", label: "Turns on the secondary coil:", answer: plain(ns), commonErrors: [{ match: plain(p.np * p.ratio), feedback: "The output voltage is lower, so the secondary coil has fewer turns: \\(N_s = N_p \\times \\frac{V_s}{V_p}\\)." }] }],
            rule: { kind: "final", final: "n", marks: 3 },
            markScheme: [`M1 for \\(\\frac{230}{${fmt(vs)}} = \\frac{${fmt(p.np)}}{N_s}\\)`, "M1 for rearranging", `A1 for ${fmt(ns)}`],
            explanation: `\\(N_s = N_p \\times \\frac{V_s}{V_p} = ${fmt(p.np)} \\times \\frac{${fmt(vs)}}{230} = ${fmt(ns)}\\) turns.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Is this a step-up or a step-down transformer?",
            boxes: [{ id: "c", label: "Type:", answer: choice("step-down", [{ id: "step-down", text: "step-down" }, { id: "step-up", text: "step-up", feedback: "The output voltage is lower than the input voltage, so it steps the voltage down." }], true) }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for step-down"],
            explanation: "The output voltage is lower than the input, and the secondary has fewer turns: a step-down transformer."
          }
        ]
      };
    }
    // hard: kV at a power station, either step-up from the generator or step-down at a substation
    const vpkv = p.up ? p.kv / p.k : p.kv;
    const vskv = p.up ? p.kv : p.kv / p.k;
    const np = p.up ? 500 : 500 * p.k;
    const ns = p.up ? 500 * p.k : 500;
    const askV = p.np % 100 === 0;
    return {
      stem: p.up
        ? `At a power station, a transformer steps up the generator's output for the transmission cables. The primary coil has ${fmt(np)} turns and the secondary coil has ${fmt(ns)} turns.${askV ? ` The generator's output is ${fmt(sig(vpkv * 1000, 6))} V.` : ` The voltage in the cables is ${fmt(vskv)} kV.`}`
        : `At a substation, a transformer steps down the voltage from the transmission cables. The primary coil has ${fmt(np)} turns and the secondary coil has ${fmt(ns)} turns.${askV ? ` The voltage in the cables is ${fmt(vpkv)} kV.` : ` The output voltage is ${fmt(sig(vskv * 1000, 6))} V.`}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: askV ? "Calculate the output voltage in kV." : "Calculate the input voltage in V.",
          boxes: [
            askV
              ? { id: "v", label: "Output voltage (kV):", answer: qty(vskv, ["kV"], { sf: 3 }), commonErrors: [{ match: qty((vpkv * np) / ns, ["kV"], { sf: 3, pot: false }), feedback: "Check the ratio: \\(V_s = V_p \\times \\frac{N_s}{N_p}\\)." }] }
              : { id: "v", label: "Input voltage (V):", answer: qty(vpkv * 1000, ["V"], { sf: 3 }), commonErrors: [{ match: qty((vskv * 1000 * ns) / np, ["V"], { sf: 3, pot: false }), feedback: "Check the ratio: \\(V_p = V_s \\times \\frac{N_p}{N_s}\\)." }] }
          ],
          rule: { kind: "final", final: "v", marks: 3 },
          markScheme: askV
            ? [`M1 for \\(\\frac{${fmt(sig(vpkv, 6))}}{V_s} = \\frac{${fmt(np)}}{${fmt(ns)}}\\)`, "M1 for rearranging", `A1 for ${fmt(sig(vskv, 3))} kV (−1 for a power-of-ten error)`]
            : [`M1 for \\(\\frac{V_p}{${fmt(sig(vskv * 1000, 6))}} = \\frac{${fmt(np)}}{${fmt(ns)}}\\)`, "M1 for rearranging", `A1 for ${fmt(sig(vpkv * 1000, 3))} V (−1 for a power-of-ten error)`],
          explanation: askV
            ? `\\(V_s = V_p \\times \\frac{N_s}{N_p} = ${fmt(sig(vpkv, 6))} \\times \\frac{${fmt(ns)}}{${fmt(np)}} = ${fmt(sig(vskv, 4))}\\) kV.`
            : `\\(V_p = V_s \\times \\frac{N_p}{N_s} = ${fmt(sig(vskv * 1000, 6))} \\times \\frac{${fmt(np)}}{${fmt(ns)}} = ${fmt(sig(vpkv * 1000, 4))}\\) V.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TR2 · How a transformer works
// ---------------------------------------------------------------------------

const WORKS_POINTS: Point[] = [
  { id: "coils", text: "Two coils (primary and secondary) wound on an iron core", accept: [["coil*|winding*", "iron|core"]] },
  { id: "ac", text: "An alternating current (a.c.) in the primary coil", accept: [["alternating|a.c.|a.c|ac ", "primary|input|current"], ["alternating current|a.c. current"]] },
  { id: "field", text: "produces a changing magnetic field in the core", accept: [["changing|alternating|varying|chang*", "magnetic field|field|flux|magnetism"]], reject: [["current flows through the core|current through the core|current passes through the core|electricity flows through the core"]] },
  { id: "induce", text: "which induces an alternating voltage in the secondary coil", accept: [["induc*", "voltage|p.d.|potential difference|emf|e.m.f.|current|secondary"]] }
];

const WORKS_MODEL =
  "A transformer has two coils, the primary and the secondary, wound on an iron core. An alternating current in the primary coil produces a changing magnetic field in the iron core. The changing field induces an alternating voltage in the secondary coil.";

const DC_POINTS: Point[] = [
  { id: "steady", text: "Direct current gives a steady (unchanging) magnetic field", accept: [["steady|constant|unchanging|does not change|doesnt change|not changing|same|stationary", "field|magnetic|flux"], ["field|magnetic", "not chang*|no change"]] },
  { id: "no-induce", text: "so no voltage is induced in the secondary coil", accept: [["no|not|zero|isn't|isnt", "induc*|voltage|output|current"]] }
];

type TR2 = { v: number; g: number };

const DC_SOURCES = [
  "A student connects the primary coil of a transformer to a battery.",
  "A student connects the primary coil of a transformer to a 12 V car battery.",
  "A student connects the primary coil of a transformer to a solar cell in bright sunlight.",
  "A student connects the primary coil of a transformer to the d.c. terminals of a power pack.",
  "A student connects the primary coil of a transformer to a set of rechargeable cells.",
  "A student connects the primary coil of a transformer to a fuel cell."
];

const WORKS_SETTINGS = [
  "A transformer is used to step down the mains voltage.",
  "A transformer is used to step up the voltage from a power station generator.",
  "A transformer is used in a mobile phone charger.",
  "A transformer is used in a low-voltage lighting circuit.",
  "A transformer is used in a doorbell circuit.",
  "A transformer is used at a substation to reduce the voltage for homes.",
  "A transformer is used in a model railway controller.",
  "A transformer is used in a laptop power supply."
];

const GAP_TEXTS = [
  "A transformer has two coils of wire wound on a core made of [[g1]]. The input goes to the [[g2]] coil and the output comes from the [[g3]] coil. A transformer only works with [[g4]] current.",
  "The core of a transformer is made of [[g1]]. The [[g2]] coil is connected to the supply, and the [[g3]] coil is connected to the device. The supply must be [[g4]] current."
];

export const tr2: Pattern<TR2> = {
  pick(rng) {
    return { v: rng.int(0, 7), g: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const gaps: GapsSpec = {
        type: "gaps",
        text: GAP_TEXTS[p.g],
        words: { words: ["iron", "copper", "plastic", "primary", "secondary", "alternating", "direct"] },
        gaps: [
          { id: "g1", words: "words", answer: ["iron"] },
          { id: "g2", words: "words", answer: ["primary"] },
          { id: "g3", words: "words", answer: ["secondary"] },
          { id: "g4", words: "words", answer: ["alternating"] }
        ]
      };
      return {
        stem: WORKS_SETTINGS[p.v],
        parts: [
          {
            id: "a",
            label: "",
            stem: "Complete the sentences.",
            boxes: [{ id: "g", label: "Sentences:", answer: gaps }],
            rule: { kind: "regions", box: "g", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all four gaps: iron, primary, secondary, alternating", "2 marks for three gaps correct", "1 mark for two gaps correct"],
            explanation: "Two coils, the primary (input) and the secondary (output), are wound on a soft iron core. It needs alternating current, because only a changing magnetic field induces a voltage."
          }
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${DC_SOURCES[p.v % DC_SOURCES.length]} There is no output voltage from the secondary coil.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Explain why a transformer does not work with direct current.",
            boxes: [{ id: "x", label: "Answer:", answer: written(DC_POINTS, "Direct current gives a steady magnetic field in the core. A steady field does not induce a voltage, so there is no output from the secondary coil.") }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: DC_POINTS.map((pt) => `B1 ${pt.text}`),
            explanation: "A voltage is induced only when the magnetic field through the secondary coil changes. Direct current makes a constant field, so nothing is induced."
          }
        ]
      };
    }
    return {
      stem: WORKS_SETTINGS[p.v],
      parts: [
        {
          id: "a",
          label: "",
          stem: "Describe the structure of a transformer and explain how it produces an output voltage.",
          boxes: [{ id: "x", label: "Answer:", answer: written(WORKS_POINTS, WORKS_MODEL) }],
          rule: { kind: "points", box: "x", marks: 4 },
          markScheme: WORKS_POINTS.map((pt) => `B1 ${pt.text}`).concat(["Do not credit “current flows through the core”."]),
          explanation: `${WORKS_MODEL} The ratio of the voltages equals the ratio of the turns.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TR3 · Power and efficiency, VpIp = VsIs
// ---------------------------------------------------------------------------

type TR3 = { vs: number; is: number; ip10: number; eff: number };

export const tr3: Pattern<TR3> = {
  pick(rng) {
    return { vs: rng.pick([6, 9, 12, 24, 46, 115]), is: rng.int(2, 40) / 2, ip10: rng.int(1, 20), eff: rng.pick([0.85, 0.9, 0.92, 0.95, 0.96, 0.98]) };
  },
  accept(p, difficulty) {
    const ip = (p.vs * p.is) / 230;
    if (difficulty === "hard") return true;
    return Math.abs(sig(ip, 3) - ip) < 1e-9 * ip;
  },
  build(p, difficulty): QuestionContent {
    const ip = (p.vs * p.is) / 230;
    if (difficulty === "medium") {
      return {
        stem: `A transformer is 100% efficient. The input voltage is 230 V. The output voltage is ${p.vs} V and the output current is ${fmt(p.is)} A.`,
        parts: [
          formulaPart("a", "(a)", "transformerPower"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the current in the primary coil.",
            boxes: [{ id: "i", label: "Primary current (A):", answer: qty(ip, ["A"], { sf: 3 }), commonErrors: [{ match: qty((230 * p.is) / p.vs, ["A"], { sf: 3, pot: false }), feedback: "\\(I_p = \\frac{V_s I_s}{V_p}\\): the side with the higher voltage has the smaller current." }] }],
            rule: { kind: "final", final: "i", marks: 3 },
            markScheme: [`M1 for \\(230 \\times I_p = ${p.vs} \\times ${fmt(p.is)}\\)`, "M1 for rearranging", `A1 for ${fmt(sig(ip, 3))} A`],
            explanation: `${POWER_EQ}: \\(I_p = \\frac{${p.vs} \\times ${fmt(p.is)}}{230} = ${fmt(sig(ip, 3))}\\) A.`
          }
        ]
      };
    }
    // hard: a real transformer, efficiency from the input and output powers
    const ipIn = p.ip10 / 10;
    const Pin = 230 * ipIn;
    const Pout = Pin * p.eff;
    const isOut = Pout / p.vs;
    return {
      stem: `A student tests a mains transformer. On the primary side the meters read 230 V and ${fmt(ipIn)} A. On the secondary side they read ${p.vs} V and ${fmt(sig(isOut, 3))} A.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Calculate the efficiency of the transformer as a percentage.",
          boxes: [
            { id: "pin", label: "Input power (W):", answer: qty(Pin, ["W"], { sf: 3 }) },
            { id: "pout", label: "Output power (W):", answer: qty(p.vs * sig(isOut, 3), ["W"], { sf: 3 }) },
            { id: "e", label: "Efficiency (%):", answer: { ...plain((100 * p.vs * sig(isOut, 3)) / Pin, 2), alternatives: [(p.vs * sig(isOut, 3)) / Pin] } }
          ],
          rule: { kind: "final", final: "e", marks: 4, method: [{ box: "pin", marks: 1 }, { box: "pout", marks: 1 }] },
          markScheme: [`M1 for input power = 230 × ${fmt(ipIn)} = ${fmt(sig(Pin, 3))} W`, `M1 for output power = ${p.vs} × ${fmt(sig(isOut, 3))} = ${fmt(sig(p.vs * sig(isOut, 3), 3))} W`, "M1 for output ÷ input (× 100)", `A1 for ${fmt(sig((100 * p.vs * sig(isOut, 3)) / Pin, 2))}%`],
          explanation: `Input power = \\(230 \\times ${fmt(ipIn)} = ${fmt(sig(Pin, 4))}\\) W. Output power = \\(${p.vs} \\times ${fmt(sig(isOut, 3))} = ${fmt(sig(p.vs * sig(isOut, 3), 4))}\\) W. Efficiency = \\(\\frac{${fmt(sig(p.vs * sig(isOut, 3), 4))}}{${fmt(sig(Pin, 4))}} \\times 100 = ${fmt(sig((100 * p.vs * sig(isOut, 3)) / Pin, 3))}\\)%. Some energy heats the coils and the core.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TR4 · Transmitting electricity
// ---------------------------------------------------------------------------

const TRANSMIT_POINTS: Point[] = [
  { id: "high-v", text: "A step-up transformer increases the voltage for the transmission cables", accept: [["increas*|raise*|higher|high|step* up|bigger|larger", "voltage|p.d.|potential difference"]] },
  { id: "low-i", text: "so the current in the cables is lower (for the same power)", accept: [["current", "low*|small*|less|decreas*|reduc*"]], reject: [["higher current|current increases|increases the current|bigger current"]] },
  { id: "less-heat", text: "so the cables heat up less", accept: [["heat*|thermal|hot|warm*", "less|reduc*|lower|smaller|decreas*|fewer|minimi*"]] },
  { id: "less-loss", text: "so less energy is wasted (lost) in transmission, making it more efficient", accept: [["energy|power", "less|reduc*|lower|smaller|fewer|minimi*", "lost|loss*|wasted|dissipat*"], ["more efficient|efficiency"]] }
];

const TRANSMIT_MODEL = "A step-up transformer increases the voltage for the transmission cables. For the same power, this makes the current in the cables lower. So the cables heat up less. So less energy is lost and transmission is more efficient.";

type TR4 = { v: number; g: number };

export const tr4: Pattern<TR4> = {
  pick(rng) {
    return { v: rng.int(0, 7), g: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const settings = [
      "Electricity is transmitted from power stations to homes through the National Grid.",
      "A wind farm far out at sea sends electricity to a town on the coast through long cables.",
      "A hydroelectric power station in the mountains supplies a city hundreds of kilometres away.",
      "A solar farm in the desert sends electricity to towns along long overhead cables.",
      "A nuclear power station on the coast supplies factories in an inland city.",
      "A geothermal power station supplies electricity to villages across a valley.",
      "A tidal power scheme in an estuary sends electricity to a port city.",
      "A gas-fired power station supplies homes and schools in several towns."
    ];
    const gaps: GapsSpec = {
      type: "gaps",
      text: [
        "At the power station, a [[g1]] transformer increases the voltage. The electricity is carried by [[g2]]-voltage transmission cables. Near the homes, a [[g3]] transformer reduces the voltage to a [[g4]] value.",
        "Before the transmission cables, a [[g1]] transformer is used, so the cables carry electricity at a [[g2]] voltage. Before the electricity reaches users, a [[g3]] transformer lowers the voltage to a [[g4]] level."
      ][p.g],
      words: { words: ["step-up", "step-down", "high", "low", "safe", "dangerous"] },
      gaps: [
        { id: "g1", words: "words", answer: ["step-up"] },
        { id: "g2", words: "words", answer: ["high"] },
        { id: "g3", words: "words", answer: ["step-down"] },
        { id: "g4", words: "words", answer: ["safe"] }
      ]
    };
    const place: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Complete the sentences.",
      boxes: [{ id: "g", label: "Sentences:", answer: gaps }],
      rule: { kind: "regions", box: "g", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
      markScheme: ["2 marks for all four gaps: step-up, high, step-down, safe", "1 mark for two or three gaps correct"],
      explanation: "Step-up at the power station gives a high voltage in the cables; step-down near users makes the voltage safe."
    };
    const explain: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: "Explain why electricity is transmitted at a very high voltage.",
      boxes: [{ id: "x", label: "Answer:", answer: written(TRANSMIT_POINTS, TRANSMIT_MODEL) }],
      rule: { kind: "points", box: "x", marks: difficulty === "hard" ? 4 : 3 },
      markScheme: [difficulty === "hard" ? "All four of:" : "Any three from:", ...TRANSMIT_POINTS.map((pt) => `B1 ${pt.text}`)],
      explanation: `${TRANSMIT_MODEL} The heating effect of a current grows with the current, so a lower current wastes much less energy.`
    };
    return { stem: settings[p.v % settings.length], parts: [place, explain] };
  }
};
