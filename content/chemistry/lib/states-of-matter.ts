// States of matter, diffusion and solubility (pattern catalogue: content/chemistry/analysis/patterns/states-of-matter.md).
// Spec 1A (1.1–1.4) on both papers; 1B (solubility, C statements) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec } from "@/features/marking/types";
import { calc, explain, fmt, matchUp, pickOne, plain, sig, tex, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// SM1 · Particles in each state, SM2 · changes of state and state symbols
// ---------------------------------------------------------------------------

type Change = { words: string; formula: string; from: "s" | "l" | "g"; to: "s" | "l" | "g"; name: string };
const CHANGES: Change[] = [
  { words: "Ice melts on a warm day.", formula: "H2O", from: "s", to: "l", name: "melting" },
  { words: "Water boils in a kettle.", formula: "H2O", from: "l", to: "g", name: "boiling" },
  { words: "Steam condenses on a cold window.", formula: "H2O", from: "g", to: "l", name: "condensing" },
  { words: "Water freezes in a freezer.", formula: "H2O", from: "l", to: "s", name: "freezing" },
  { words: "Iodine crystals are warmed and turn straight into a purple vapour.", formula: "I2", from: "s", to: "g", name: "sublimation" },
  { words: "Solid carbon dioxide (dry ice) turns straight into a gas at room temperature.", formula: "CO2", from: "s", to: "g", name: "sublimation" },
  { words: "Liquid bromine evaporates at room temperature.", formula: "Br2", from: "l", to: "g", name: "evaporation" },
  { words: "Molten sodium chloride cools and becomes solid.", formula: "NaCl", from: "l", to: "s", name: "freezing" },
  { words: "Molten iron cools in a mould and becomes solid.", formula: "Fe", from: "l", to: "s", name: "freezing" }
];
const STATE_WORD = { s: "solid", l: "liquid", g: "gas" };

const NAME_FEEDBACK: Record<string, string> = {
  melting: "Melting is solid to liquid.",
  freezing: "Freezing is liquid to solid.",
  boiling: "Boiling is liquid to gas, throughout the liquid at its boiling point.",
  evaporation: "Evaporation is liquid to gas at the surface, below the boiling point.",
  condensing: "Condensing is gas to liquid.",
  sublimation: "Sublimation is solid straight to gas."
};
const wrongNames = (right: string): Array<[string, string]> =>
  Object.keys(NAME_FEEDBACK)
    .filter((n) => n !== right && !(right === "boiling" && n === "evaporation") && !(right === "evaporation" && n === "boiling"))
    .slice(0, 4)
    .map((n) => [n, NAME_FEEDBACK[n]]);

/** Substances with melting and boiling points in °C, for "which state at …". */
const POINTS: Array<[string, number, number]> = [
  ["oxygen", -218, -183], ["ethanol", -114, 78], ["sodium chloride", 801, 1413], ["mercury", -39, 357], ["bromine", -7, 59],
  ["sulfur", 115, 445], ["water", 0, 100], ["iron", 1538, 2862], ["chlorine", -101, -34], ["phosphorus", 44, 281], ["naphthalene", 80, 218]
];
const deg = (t: number) => (t < 0 ? `−${-t}` : `${t}`);
const stateAt = (t: number, [, mp, bp]: [string, number, number]) => (t < mp ? "solid" : t < bp ? "liquid" : "gas");

export const GAS_PARTICLES: Point[] = [
  { id: "far", text: "The particles are far apart (randomly arranged)", accept: [["far apart|spread out|widely spaced|lots of space|large gaps|big gaps|far from each other|very far|random arrangement|randomly arranged|no arrangement|no pattern|no fixed"]], reject: [["particles expand|particles expands|particles get bigger|particles gets bigger|particles become bigger|particles becomes bigger|particles swell|particles swells|particles grow|particles grows|particles are larger|particles are bigger|particles themselves expand|particles themselves get bigger|molecules expand|molecules expands|molecules get bigger|molecules gets bigger|molecules become bigger|molecules becomes bigger|molecules swell|molecules swells|molecules grow|molecules grows|molecules are larger|molecules are bigger|molecules themselves expand|molecules themselves get bigger|atoms expand|atoms expands|atoms get bigger|atoms gets bigger|atoms become bigger|atoms becomes bigger|atoms swell|atoms swells|atoms grow|atoms grows|atoms are larger|atoms are bigger|atoms themselves expand|atoms themselves get bigger|ions expand|ions expands|ions get bigger|ions gets bigger|ions become bigger|ions becomes bigger|ions swell|ions swells|ions grow|ions grows|ions are larger|ions are bigger|ions themselves expand|ions themselves get bigger"], ["close together|closely packed|touching"]] },
  { id: "move", text: "They move quickly in all directions (randomly)", accept: [["move|moving|travel*|fly|flying|zoom", "fast|quick*|rapid*|random*|all directions|any direction|high speed|freely|everywhere"]], reject: [["particles expand|particles expands|particles get bigger|particles gets bigger|particles become bigger|particles becomes bigger|particles swell|particles swells|particles grow|particles grows|particles are larger|particles are bigger|particles themselves expand|particles themselves get bigger|molecules expand|molecules expands|molecules get bigger|molecules gets bigger|molecules become bigger|molecules becomes bigger|molecules swell|molecules swells|molecules grow|molecules grows|molecules are larger|molecules are bigger|molecules themselves expand|molecules themselves get bigger|atoms expand|atoms expands|atoms get bigger|atoms gets bigger|atoms become bigger|atoms becomes bigger|atoms swell|atoms swells|atoms grow|atoms grows|atoms are larger|atoms are bigger|atoms themselves expand|atoms themselves get bigger|ions expand|ions expands|ions get bigger|ions gets bigger|ions become bigger|ions becomes bigger|ions swell|ions swells|ions grow|ions grows|ions are larger|ions are bigger|ions themselves expand|ions themselves get bigger"], ["vibrate only|only vibrate|vibrate in fixed|do not move|dont move|cannot move|cant move"]] }
];
const SOLID_PARTICLES: Point[] = [
  { id: "close", text: "The particles are close together in a regular arrangement (a lattice)", accept: [["close together|closely packed|tightly packed|packed together|touching|next to each other|regular|lattice|rows|fixed position*|in a pattern"]], reject: [["far apart|spread out|random arrangement|randomly arranged"]] },
  { id: "vibrate", text: "They vibrate about fixed positions", accept: [["vibrat*|jiggl*|wobbl*|shak*|oscillat*"]], reject: [["do not vibrate|dont vibrate|dont move at all|do not move at all|dont move|do not move|move freely|move around"]] }
];
export const MELT: Point[] = [
  { id: "energy", text: "The particles gain (kinetic) energy when heated", accept: [["gain*|take* in|absorb*|more|increase*|given|get*", "energy|heat"]], reject: [["lose energy|loses energy|lose heat|give out energy|release energy|releases energy|less energy"]] },
  { id: "forces", text: "The forces of attraction between the particles are (partly) overcome", accept: [["force*|attraction*|bond*|hold*", "overcom*|weaken*|broken|break*|loosen*|weaker"]], reject: [["forces get stronger|stronger forces|forces increase|forces are stronger|bonds break|bonds are broken|break the bonds|breaks the bonds|break bonds|bonds broken|covalent bonds"]] },
  { id: "move", text: "so the particles themselves can move past each other (they are no longer in fixed positions)", accept: [["move|moving|slide|sliding|flow|roll|travel", "past|around|over|freely|about|away|each other|other particles"], ["no longer|not in|leave|break out|free from", "fixed position*|lattice|regular|place"]], reject: [["particles expand|particles expands|particles get bigger|particles gets bigger|particles become bigger|particles becomes bigger|particles swell|particles swells|particles grow|particles grows|particles are larger|particles are bigger|particles themselves expand|particles themselves get bigger|molecules expand|molecules expands|molecules get bigger|molecules gets bigger|molecules become bigger|molecules becomes bigger|molecules swell|molecules swells|molecules grow|molecules grows|molecules are larger|molecules are bigger|molecules themselves expand|molecules themselves get bigger|atoms expand|atoms expands|atoms get bigger|atoms gets bigger|atoms become bigger|atoms becomes bigger|atoms swell|atoms swells|atoms grow|atoms grows|atoms are larger|atoms are bigger|atoms themselves expand|atoms themselves get bigger|ions expand|ions expands|ions get bigger|ions gets bigger|ions become bigger|ions becomes bigger|ions swell|ions swells|ions grow|ions grows|ions are larger|ions are bigger|ions themselves expand|ions themselves get bigger"], ["cannot move|cant move|do not move|dont move|only vibrate|vibrate only"]] }
];

type SM1 = { c: number; subs: number[]; t: number; s: number };

export const sm1: Pattern<SM1> = {
  pick(rng) {
    return { c: rng.int(0, CHANGES.length - 1), subs: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4), t: rng.pick([25, 20, 50, 100, -50, 0, 150]), s: rng.int(0, 1) };
  },
  accept(p) {
    // Each state should appear in the table at least once, and no substance exactly at a melting or boiling point.
    const rows = p.subs.map((k) => POINTS[k]);
    return rows.every(([, mp, bp]) => mp !== p.t && bp !== p.t) && new Set(rows.map((r) => stateAt(p.t, r))).size >= 2;
  },
  build(p, difficulty): QuestionContent {
    const C = CHANGES[p.c];
    const name = pickOne("a", "(a)", `${C.words} Name this change of state.`, C.name, wrongNames(C.name), `${STATE_WORD[C.from]} → ${STATE_WORD[C.to]} is ${C.name}. ${NAME_FEEDBACK[C.name]}`);
    const rows = p.subs.map((k) => POINTS[k]);
    const table = tickOne(
      "b",
      "(b)",
      `The table gives melting and boiling points.\n${rows.map(([n, mp, bp]) => `${n}: melting point ${deg(mp)} °C, boiling point ${deg(bp)} °C`).join("\n")}\nTick one box in each row to show the state of each substance at ${deg(p.t)} °C.`,
      ["solid", "liquid", "gas"],
      rows.map((r) => [r[0], stateAt(p.t, r)]),
      2,
      `Below its melting point a substance is solid; between its melting and boiling points it is liquid; above its boiling point it is a gas. At ${deg(p.t)} °C: ${rows.map((r) => `${r[0]} is a ${stateAt(p.t, r)}`).join(", ")}.`
    );
    if (difficulty === "easy") return { stem: "This question is about states of matter.", parts: [name, table] };
    const eq: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: C.formula, state: C.from }], products: [{ formula: C.formula, state: C.to }], items: ["formulae", "states"] };
    const eqPart: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Write an equation, with state symbols, for this change. The formula of the substance is \\(${tex(C.formula)}\\).`,
      boxes: [{ id: "eq", label: "Equation:", answer: eq }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: [`M1 ${C.formula} on both sides`, `M2 state symbols (${C.from}) → (${C.to})`, `${C.formula}(${C.from}) → ${C.formula}(${C.to})`],
      explanation: `The substance doesn't change, only its state: ${C.formula}(${C.from}) → ${C.formula}(${C.to}).`
    };
    if (difficulty === "medium") {
      const describe = p.s === 0
        ? explain("c", "(c)", "Describe the arrangement and movement of the particles in a gas.", GAS_PARTICLES, 2, "In a gas the particles are far apart and randomly arranged, and they move quickly in all directions.")
        : explain("c", "(c)", "Describe the arrangement and movement of the particles in a solid.", SOLID_PARTICLES, 2, "In a solid the particles are close together in a regular arrangement and vibrate about fixed positions.");
      return { stem: C.words, parts: [{ ...name, stem: "Name this change of state." }, eqPart, describe] };
    }
    const solid = CHANGES.filter((c) => c.from === "s" && c.to === "l")[0];
    return {
      stem: "This question is about changes of state.",
      parts: [
        { ...table, id: "a", label: "(a)" },
        { ...eqPart, stem: `${C.words} ${eqPart.stem}` },
        explain("c", "(c)", `${solid.words} Explain, in terms of particles and energy, what happens when a solid melts.`, MELT, 3, "When the solid is heated its particles gain energy and vibrate more; the forces of attraction between them are partly overcome, so the particles can move past each other and the solid becomes a liquid.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SM3 · Diffusion and dilution
// ---------------------------------------------------------------------------

export const SPREAD: Point[] = [
  { id: "random", text: "The particles move randomly (and continuously)", accept: [["random*|all directions|constantly|continuous*|all the time|never stop|in every direction|any direction"]], reject: [["not random|stop moving|stops moving"]] },
  { id: "mix", text: "They spread from where they are concentrated to where they are less concentrated (and mix with the water particles)", accept: [["high*|more|concentrated|crowded", "low*|less|fewer|dilute"], ["mix*|spread*|diffus*|intermingl*|between|gaps|spaces", "water|other particles|solvent|evenly|throughout|everywhere"]], reject: [["low concentration to high|low to high|less concentrated to more"]] }
];
export const RING: Point[] = [
  { id: "mr", text: "Ammonia has a lower relative formula mass than hydrogen chloride (17 against 36.5; its molecules are lighter)", accept: [["ammonia|nh3|it", "lower|smaller|less|lighter|17"], ["hydrogen chloride|hcl", "higher|bigger|larger|greater|heavier|36"]], reject: [["ammonia is heavier|ammonia has a higher|ammonia has a larger|ammonia has a bigger|hydrogen chloride is lighter|hcl is lighter"]] },
  { id: "faster", text: "so ammonia molecules move (diffuse) faster and travel further before they meet", accept: [["ammonia|nh3|it|lighter", "faster|quicker|more quickly|further|more rapidly|quickly"], ["hydrogen chloride|hcl", "slower|more slowly|less far|shorter"]], reject: [["ammonia is heavier|ammonia is slower|hcl is lighter|hydrogen chloride is lighter|ammonia moves slower|ammonia diffuses slower|hydrogen chloride is faster|hcl is faster|hydrogen chloride moves faster|hcl moves faster"]] }
];

const CRYSTALS: Array<[string, string]> = [["potassium manganate(VII)", "purple"], ["copper(II) sulfate", "blue"], ["nickel(II) sulfate", "green"], ["potassium dichromate(VI)", "orange"]];

type SM3 = { k: number; d: number; v: number; a: number; len: number };

const ACIDS: Array<[string, string, number, string, string]> = [
  ["hydrogen chloride", "HCl", 36.5, "hydrochloric acid", "ammonium chloride"],
  ["hydrogen bromide", "HBr", 81, "hydrobromic acid", "ammonium bromide"]
];

export const sm3: Pattern<SM3> = {
  pick(rng) {
    return { k: rng.int(0, CRYSTALS.length - 1), d: rng.int(3, 6), v: rng.int(0, 1), a: rng.int(0, 1), len: rng.int(4, 12) * 10 };
  },
  build(p, difficulty): QuestionContent {
    const [crystal, colour] = CRYSTALS[p.k];
    const stem = `A crystal of ${crystal} is placed at the bottom of a beaker of water and left without stirring.`;
    const happens = pickOne("a", "(a)", "What do you see after a few hours?", `the ${colour} colour spreads through the water`, [[`the ${colour} colour stays at the bottom`, "The particles keep moving, so the colour spreads."], ["the water turns colourless", "The coloured particles are still there, spread through the water."], [`the ${colour} colour rises to the top only`, "Diffusion spreads the colour evenly in every direction."]], "The particles move randomly and spread out until the colour is the same all through the water: diffusion.");
    const explainSpread = explain("b", "(b)", "Explain, in terms of particles, why this happens.", SPREAD, 2, "The particles move randomly, so they spread from where they are concentrated (the crystal) to where they are less concentrated, mixing with the water particles.");
    const dilution: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `A student dissolves the crystal in 10 cm³ of water, then dilutes it again and again: each time, 1 cm³ of the last solution is added to 9 cm³ of water. The ${colour} colour is still just visible after ${p.d} dilutions. By what factor has the first solution been diluted?`,
      boxes: [{ id: "v", label: "Factor:", answer: plain(10 ** p.d), commonErrors: [{ match: plain(10 * p.d), feedback: "Each dilution divides the concentration by 10 again, so multiply: 10 × 10 × …" }] }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 \\(10^{${p.d}}\\) (= ${fmt(10 ** p.d)})`],
      explanation: `Each step makes the solution 10 times weaker, so after ${p.d} steps it is \\(10^{${p.d}}\\) = ${fmt(10 ** p.d)} times weaker. The colour still showing means there are a great many very small particles.`
    };
    if (difficulty === "easy") return { stem, parts: [happens, { ...dilution, id: "b", label: "(b)" }] };
    if (difficulty === "medium") return { stem, parts: [happens, explainSpread] };
    const [gas, f, M, acid, salt] = ACIDS[p.a];
    const near = pickOne(
      "a",
      "(a)",
      `Where along the tube does the white ring of ${salt} form?`,
      `nearer the ${gas} end`,
      [["nearer the ammonia end", "Ammonia molecules are lighter, so they travel further in the same time; the ring forms nearer the other end."], ["exactly in the middle", "That would need both gases to move at the same speed."]],
      `The ammonia travels further before the gases meet, so the ring forms nearer the ${gas} end.`
    );
    const ring: Point[] = RING.map((pt) => ({
      ...pt,
      text: pt.text.replace("hydrogen chloride", gas).replace("36.5", fmt(M)),
      accept: pt.accept.map((g) => g.map((c) => c.replace("hydrogen chloride|hcl", `${gas}|${f.toLowerCase()}`).replace("|36", `|${Math.floor(M)}`))),
      reject: pt.reject?.map((g) => g.map((c) => c.replace(/hydrogen chloride/g, gas).replace(/hcl/g, f.toLowerCase())))
    }));
    return {
      stem: `Cotton wool soaked in ammonia solution is put in one end of a glass tube ${p.len} cm long, and cotton wool soaked in ${acid} in the other end. Ammonia (\\(NH_3\\), \\(M_r\\) = 17) and ${gas} (\\(${f}\\), \\(M_r\\) = ${fmt(M)}) diffuse along the tube and react to form a white ring of ${salt}.`,
      parts: [near, explain("b", "(b)", "Explain your answer to (a).", ring, 2, `Ammonia has the lower relative formula mass (17 against ${fmt(M)}), so its molecules move faster and travel further along the tube before the gases meet.`)]
    };
  }
};

// ---------------------------------------------------------------------------
// SM4 · Solutions and solubility (C, Paper 2)
// ---------------------------------------------------------------------------

/** Solubility in g per 100 g of water at 20, 40, 60 and 80 °C. */
const SOLUBILITY: Array<[string, number[]]> = [
  ["potassium nitrate", [32, 64, 110, 169]], ["potassium chloride", [34, 40, 46, 51]], ["ammonium chloride", [37, 46, 55, 66]],
  ["copper(II) sulfate", [32, 44, 62, 84]], ["sodium nitrate", [88, 104, 124, 148]], ["potassium sulfate", [11, 15, 18, 21]]
];
const TEMPS = [20, 40, 60, 80];

type SM4 = { s: number; dish: number; solute: number; water: number; hi: number; lo: number; w: number };

export const sm4: Pattern<SM4> = {
  pick(rng) {
    return { s: rng.int(0, SOLUBILITY.length - 1), dish: rng.int(2400, 4200) / 100, solute: rng.int(400, 1600) / 100, water: rng.int(1500, 4000) / 100, hi: rng.int(2, 3), lo: rng.int(0, 1), w: rng.pick([50, 25, 200, 100]) };
  },
  build(p, difficulty): QuestionContent {
    const defs = matchUp(
      "a",
      "(a)",
      "Draw a line from each word to its meaning.",
      [
        ["solute", "the substance that dissolves"],
        ["solvent", "the liquid it dissolves in"],
        ["solution", "the mixture formed when a substance dissolves"],
        ["saturated solution", "a solution that can dissolve no more solute at that temperature"]
      ],
      3,
      "The solute dissolves in the solvent to make a solution; a saturated solution holds as much solute as it can at that temperature."
    );
    if (difficulty === "easy") return { stem: "This question is about solutions.", parts: [defs] };
    const full = Math.round((p.dish + p.solute + p.water) * 100) / 100;
    const dry = Math.round((p.dish + p.solute) * 100) / 100;
    const S = (p.solute / p.water) * 100;
    if (difficulty === "medium") {
      return {
        stem: `A student finds the solubility of a salt, X, at room temperature. They weigh an evaporating basin, add saturated solution, weigh it again, then evaporate all the water and weigh it once more.\nMass of evaporating basin = ${p.dish.toFixed(2)} g\nMass of basin and saturated solution = ${full.toFixed(2)} g\nMass of basin and dry solid = ${dry.toFixed(2)} g`,
        parts: [
          { ...defs, id: "a", label: "(a)" },
          calc(
            "b",
            "(b)",
            "Calculate the solubility of the salt in g per 100 g of water. Give your answer to 3 significant figures.",
            { label: "Solubility in g per 100 g of water:", answer: plain(sig(S, 3), 3), errors: [{ match: plain(sig((p.solute / (p.solute + p.water)) * 100, 3), 3), feedback: "Divide by the mass of water, not the mass of solution." }] },
            3,
            [`M1 mass of solid = ${p.solute.toFixed(2)} g`, `M2 mass of water = ${p.water.toFixed(2)} g`, `A1 ${p.solute.toFixed(2)} ÷ ${p.water.toFixed(2)} × 100 = ${fmt(sig(S, 3))}`],
            `Solid = ${dry.toFixed(2)} − ${p.dish.toFixed(2)} = ${p.solute.toFixed(2)} g; water = ${full.toFixed(2)} − ${dry.toFixed(2)} = ${p.water.toFixed(2)} g; solubility = ${p.solute.toFixed(2)} ÷ ${p.water.toFixed(2)} × 100 = ${fmt(sig(S, 3))} g per 100 g of water.`,
            [
              { id: "m1", label: "Mass of dry solid in g:", answer: { type: "number", value: p.solute, accuracy: { kind: "exact" } }, marks: 1 },
              { id: "m2", label: "Mass of water in g:", answer: { type: "number", value: p.water, accuracy: { kind: "exact" } }, marks: 1 }
            ]
          )
        ]
      };
    }
    const [salt, values] = SOLUBILITY[p.s];
    const hi = TEMPS[p.hi], lo = TEMPS[p.lo];
    const sHi = values[p.hi], sLo = values[p.lo];
    const crystals = ((sHi - sLo) * p.w) / 100;
    return {
      stem: `Grams of ${salt} that dissolve in 100 g of water:\n${TEMPS.map((t, i) => `at ${t} °C, ${values[i]} g`).join("\n")}`,
      parts: [
        pickOne("a", "(a)", `What happens to how much ${salt} dissolves as the water gets hotter?`, "more dissolves at higher temperatures", [["less dissolves at higher temperatures", "Read the table again: the numbers get bigger at higher temperatures."], ["the same mass dissolves at every temperature", "The numbers change with temperature."]], "The solubility gets bigger at each higher temperature."),
        calc(
          "b",
          "(b)",
          `A student keeps adding ${salt} to ${p.w} g of water at ${hi} °C until no more will dissolve, then lets the mixture cool to ${lo} °C. What mass of the salt comes out of the solution as crystals?`,
          { label: "Mass of crystals in g:", answer: plain(sig(crystals, 3)), errors: [{ match: plain(sHi - sLo), feedback: `That is for 100 g of water; scale it to ${p.w} g.` }].filter(() => p.w !== 100) },
          2,
          [`M1 ${sHi} − ${sLo} = ${sHi - sLo} g per 100 g of water`, `A1 × ${p.w} ÷ 100 = ${fmt(sig(crystals, 3))} g`],
          `On cooling, ${sHi} − ${sLo} = ${sHi - sLo} g crystallises from each 100 g of water, so from ${p.w} g: ${sHi - sLo} × ${p.w} ÷ 100 = ${fmt(sig(crystals, 3))} g.`,
          [{ id: "m1", label: "Mass crystallising from 100 g of water in g:", answer: plain(sHi - sLo), marks: 1 }]
        )
      ]
    };
  }
};
