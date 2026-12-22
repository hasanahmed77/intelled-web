// Gases in the atmosphere (pattern catalogue: content/chemistry/analysis/patterns/gases-in-the-atmosphere.md).
// Spec 2E, both papers.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { equationSpec, equationText, type Reaction } from "./equations";
import { calc, cap, explain, fmt, matchUp, pickOne, plain, type Pattern, type Point } from "./common";

const equationPart = (id: string, label: string, stem: string, r: Reaction, states: boolean): QuestionPart => {
  const marks = states ? 3 : 2;
  return {
    id,
    label,
    stem,
    boxes: [{ id: "eq", label: "Equation:", answer: equationSpec(r, states ? ["formulae", "balance", "states"] : ["formulae", "balance"], states) }],
    rule: { kind: "regions", box: "eq", marks, partial: Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: marks - 1 - i, marks: marks - 1 - i })) },
    markScheme: ["M1 correct formulae", "M2 balanced", ...(states ? ["M3 state symbols"] : []), equationText(r, states)],
    explanation: `${equationText(r, states)}.`
  };
};

// ---------------------------------------------------------------------------
// GA1 · Composition of air and the percentage of oxygen
// ---------------------------------------------------------------------------

export const COOL: Point[] = [
  { id: "expand", text: "Hot gas has a larger volume (gases expand when heated)", accept: [["gas*|air|it|volume", "expand*|larger|bigger|greater|increase*|more space|higher"], ["expand*|expansion"]], reject: [["contract* when heated|smaller when hot|shrink* when heated"]] },
  { id: "result", text: "so the change in volume (the oxygen used) would seem too small and the percentage too low", accept: [["percentage|result|change|difference|oxygen|reading|value|answer|volume", "too low|too small|lower|smaller|less|inaccurate|wrong|incorrect|not accurate|underestimate*"]], reject: [["too high|too big|higher percentage|more oxygen"]] }
];

type GA1 = { v0: number; pct: number; metal: number };

export const ga1: Pattern<GA1> = {
  pick(rng) {
    return { v0: rng.pick([80, 90, 100, 120, 125, 150, 200]), pct: rng.int(180, 212) / 10, metal: rng.int(0, 1) };
  },
  accept(p) {
    return Number.isInteger((p.v0 * p.pct) / 100);
  },
  build(p, difficulty): QuestionContent {
    const used = (p.v0 * p.pct) / 100;
    const v1 = p.v0 - used;
    const metal = p.metal === 0 ? "copper" : "iron wool";
    const percentages = matchUp("a", "(a)", "Draw a line from each gas to its approximate percentage in dry air.", [["nitrogen", "78%"], ["oxygen", "21%"], ["argon", "0.9%"], ["carbon dioxide", "0.04%"]], 2, "Dry air is about 78% nitrogen, 21% oxygen, 0.9% argon and 0.04% carbon dioxide.", ["50%"]);
    const most = pickOne("b", "(b)", "Which gas makes up most of the air?", "nitrogen", [["oxygen", "Oxygen is only about a fifth of the air."], ["carbon dioxide", "Carbon dioxide is about 0.04% of the air."], ["argon", "Argon is less than 1% of the air."]], "About 78% of dry air is nitrogen.");
    if (difficulty === "easy") return { stem: "This question is about the gases in air.", parts: [percentages, most] };
    const stem = `A student pushes ${fmt(p.v0)} cm³ of air backwards and forwards over heated ${metal} in a tube between two gas syringes. The ${metal === "copper" ? "copper" : "iron"} reacts with the oxygen. After cooling, the volume of gas left is ${fmt(v1)} cm³.`;
    const pct = (used / p.v0) * 100;
    const calcPart = calc(
      "a",
      "(a)",
      "Calculate the percentage of oxygen in the air sample.",
      { label: "Percentage of oxygen (%):", answer: { ...plain(pct), accuracy: { kind: "range", min: pct - 0.1, max: pct + 0.1 } }, errors: [{ match: { ...plain((v1 / p.v0) * 100), accuracy: { kind: "range", min: (v1 / p.v0) * 100 - 0.1, max: (v1 / p.v0) * 100 + 0.1 } }, feedback: "That is the percentage of gas left. The oxygen is the volume that was used up." }] },
      2,
      [`M1 volume of oxygen = ${fmt(p.v0)} − ${fmt(v1)} = ${fmt(used)} cm³`, `A1 ${fmt(used)} ÷ ${fmt(p.v0)} × 100 = ${fmt(Number(pct.toFixed(1)))}%`],
      `Oxygen used = ${fmt(p.v0)} − ${fmt(v1)} = ${fmt(used)} cm³; ${fmt(used)} ÷ ${fmt(p.v0)} × 100 = ${fmt(Number(pct.toFixed(1)))}%.`,
      [{ id: "w", label: "Volume of oxygen used (cm³):", answer: plain(used), marks: 1 }]
    );
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          calcPart,
          pickOne("b", "(b)", "Why is the air pushed over the hot metal many times?", "so that all the oxygen reacts", [["so that the metal cools down", "The metal is kept hot so it keeps reacting."], ["so that the nitrogen reacts too", "Nitrogen is unreactive; only oxygen reacts."], ["to make the gas expand", "The volume is read after cooling, so expansion is not the aim."]], "Each pass removes more oxygen; repeating until the volume stops changing makes sure all the oxygen has reacted.")
        ]
      };
    }
    return {
      stem,
      parts: [
        calcPart,
        explain("b", "(b)", "Explain why the final volume must be measured after the apparatus has cooled to room temperature.", COOL, 2, "Hot gas has a larger volume, so reading it while hot would make the volume of oxygen used seem too small and the percentage too low."),
        pickOne("c", "(c)", `What is seen in the tube as the ${metal === "copper" ? "copper" : "iron wool"} reacts?`, metal === "copper" ? "the pink-brown copper turns black" : "the grey iron wool turns black or brown", [[metal === "copper" ? "the black copper turns pink-brown" : "the black iron wool turns grey", "The metal reacts with oxygen to form an oxide, so it darkens."], ["a green flame is seen", "The metal glows but doesn't burn with a flame here."], ["the metal melts", "The metal stays solid; it forms an oxide coating."]], metal === "copper" ? "Copper reacts with oxygen to form black copper(II) oxide." : "Iron reacts with oxygen to form iron oxide, which is dark.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GA2 · Combustion and thermal decomposition
// ---------------------------------------------------------------------------

type Burn = { r: Reaction; product: string; seen: string; oxide: "acidic" | "basic" | "neutral"; wrongSeen: string[] };
const BURNS: Burn[] = [
  { r: { words: "Magnesium burns in oxygen.", left: [[2, "Mg", "s", "magnesium"], [1, "O2", "g", "oxygen"]], right: [[2, "MgO", "s", "magnesium oxide"]] }, product: "magnesium oxide", seen: "a bright white flame and a white powder forms", oxide: "basic", wrongSeen: ["a blue flame and a choking gas forms", "a lilac flame and a black solid forms"] },
  { r: { words: "Sulfur burns in oxygen.", left: [[1, "S", "s", "sulfur"], [1, "O2", "g", "oxygen"]], right: [[1, "SO2", "g", "sulfur dioxide"]] }, product: "sulfur dioxide", seen: "a blue flame and a choking gas forms", oxide: "acidic", wrongSeen: ["a bright white flame and a white powder forms", "a red flame and a black solid forms"] },
  { r: { words: "Hydrogen burns in oxygen.", left: [[2, "H2", "g", "hydrogen"], [1, "O2", "g", "oxygen"]], right: [[2, "H2O", "l", "water"]] }, product: "water", seen: "a pale blue flame and droplets of liquid form", oxide: "neutral", wrongSeen: ["a bright white flame and a white powder forms", "a yellow flame and a black solid forms"] },
  { r: { words: "Carbon burns in plenty of oxygen.", left: [[1, "C", "s", "carbon"], [1, "O2", "g", "oxygen"]], right: [[1, "CO2", "g", "carbon dioxide"]] }, product: "carbon dioxide", seen: "it glows orange and a colourless gas forms", oxide: "acidic", wrongSeen: ["a bright white flame and a white powder forms", "a lilac flame and a brown liquid forms"] }
];
type Heat = { r: Reaction; product: string; seen: string };
const HEATS: Heat[] = [
  { r: { words: "Copper(II) carbonate decomposes when heated.", left: [[1, "CuCO3", "s", "copper(II) carbonate"]], right: [[1, "CuO", "s", "copper(II) oxide"], [1, "CO2", "g", "carbon dioxide"]] }, product: "copper(II) oxide", seen: "the green solid turns black" },
  { r: { words: "Calcium carbonate decomposes when heated.", left: [[1, "CaCO3", "s", "calcium carbonate"]], right: [[1, "CaO", "s", "calcium oxide"], [1, "CO2", "g", "carbon dioxide"]] }, product: "calcium oxide", seen: "the white solid stays white" },
  { r: { words: "Magnesium carbonate decomposes when heated.", left: [[1, "MgCO3", "s", "magnesium carbonate"]], right: [[1, "MgO", "s", "magnesium oxide"], [1, "CO2", "g", "carbon dioxide"]] }, product: "magnesium oxide", seen: "the white solid stays white" },
  { r: { words: "Zinc carbonate decomposes when heated.", left: [[1, "ZnCO3", "s", "zinc carbonate"]], right: [[1, "ZnO", "s", "zinc oxide"], [1, "CO2", "g", "carbon dioxide"]] }, product: "zinc oxide", seen: "the white solid turns yellow while hot and white again when cool" }
];

type GA2 = { k: number; heat: number };

export const ga2: Pattern<GA2> = {
  pick(rng) {
    return { k: rng.int(0, 3), heat: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (p.heat === 1) {
      const h = HEATS[p.k];
      const name = h.r.left[0][3];
      const product = pickOne("a", "(a)", `Name the solid left when ${name} is heated strongly.`, h.product, [[name, "The carbonate decomposes; the solid left is the oxide."], [h.product.replace("oxide", "hydroxide"), "There is no water in the reaction, so no hydroxide forms."], [h.product.split(" ")[0].replace("(II)", ""), "The metal is not released; the carbonate breaks down into the oxide and carbon dioxide."]], `${cap(name)} → ${h.product} + carbon dioxide (thermal decomposition).`);
      const gas = pickOne("b", "(b)", "Which gas is given off?", "carbon dioxide", [["oxygen", "The carbonate loses carbon dioxide, not oxygen."], ["hydrogen", "There is no hydrogen in a carbonate."], ["steam", "There is no water in the reaction."]], "Metal carbonates give the metal oxide and carbon dioxide when heated.");
      if (difficulty === "easy") return { stem: `A student heats some ${name} strongly.`, parts: [product, gas] };
      const seen = pickOne("a", "(a)", "What would the student see?", h.seen, [...new Set(HEATS.map((x) => x.seen))].filter((x) => x !== h.seen).slice(0, 2).map((x) => [x, "That is a different carbonate."] as [string, string]).concat([["the solid melts and burns", "The solid decomposes; it doesn't burn."]]), `${cap(name)}: ${h.seen}.`);
      if (difficulty === "medium") return { stem: `A student heats some ${name} strongly.`, parts: [seen, equationPart("b", "(b)", `Write the balanced equation for the thermal decomposition of ${name}.`, h.r, false)] };
      return {
        stem: `A student heats some ${name} strongly.`,
        parts: [
          equationPart("a", "(a)", `Write the balanced equation for the thermal decomposition of ${name}, including state symbols.`, h.r, true),
          pickOne("b", "(b)", "The gas is bubbled through limewater. What is seen?", "the limewater turns milky (cloudy)", [["the limewater turns blue", "Carbon dioxide reacts with limewater to form a white precipitate."], ["the limewater bleaches", "Bleaching is the test for chlorine."], ["there is no change", "Carbon dioxide turns limewater milky."]], "Carbon dioxide turns limewater milky (cloudy white).")
        ]
      };
    }
    const b = BURNS[p.k];
    const el = b.r.left[0][3];
    const product = pickOne("a", "(a)", `Name the product when ${el} burns in oxygen.`, b.product, BURNS.filter((x) => x !== b).map((x) => [x.product, `That is made when ${x.r.left[0][3]} burns.`] as [string, string]), `${cap(el)} + oxygen → ${b.product}.`);
    const seen = pickOne("b", "(b)", `What is seen when ${el} burns in oxygen?`, b.seen, [...b.wrongSeen.map((w) => [w, `That doesn't describe ${el} burning.`] as [string, string]), ["no change", `${cap(el)} burns in oxygen.`]], `${cap(el)} burns with ${b.seen}.`);
    if (difficulty === "easy") return { stem: `${cap(el)} burns in oxygen.`, parts: [product, seen] };
    if (difficulty === "medium") return { stem: `${cap(el)} burns in oxygen.`, parts: [{ ...seen, id: "a", label: "(a)" }, equationPart("b", "(b)", `Write the balanced equation for the reaction of ${el} with oxygen.`, b.r, false)] };
    const character = pickOne("b", "(b)", `The product is shaken with water containing universal indicator. Which describes the ${b.product}?`, b.oxide === "acidic" ? "acidic: the indicator turns red or orange" : b.oxide === "basic" ? "basic: the indicator turns blue or purple" : "neutral: the indicator stays green", [
      ["acidic: the indicator turns red or orange", "Non-metal oxides such as SO₂ and CO₂ are acidic."],
      ["basic: the indicator turns blue or purple", "Metal oxides such as magnesium oxide are basic."],
      ["neutral: the indicator stays green", "Water is neutral."],
      ["it bleaches the indicator", "Bleaching is chlorine's test."]
    ].filter(([t]) => !t.startsWith(b.oxide)) as Array<[string, string]>, b.oxide === "acidic" ? "Non-metal oxides dissolve to form acidic solutions." : b.oxide === "basic" ? "Metal oxides are basic: magnesium oxide forms an alkaline solution." : "Water is neutral (pH 7).");
    return { stem: `${cap(el)} burns in oxygen.`, parts: [equationPart("a", "(a)", `Write the balanced equation for the reaction of ${el} with oxygen, including state symbols.`, b.r, true), character] };
  }
};

// ---------------------------------------------------------------------------
// GA3 · Carbon dioxide and climate
// ---------------------------------------------------------------------------

export const GREENHOUSE: Point[] = [
  { id: "absorb", text: "The gas absorbs (traps) heat (infrared radiation) given off by the Earth", accept: [["absorb*|trap*|keeps in|keep in|retain*|stops * escaping|prevent* * escaping|re-emit*|reflect* back|holds in|hold in", "heat|infrared|ir|radiation|energy|thermal|warmth"]], reject: [["ozone|ultraviolet|uv|skin cancer|hole"]] },
  { id: "warmer", text: "so the temperature of the Earth (atmosphere) rises", accept: [["temperature|earth|planet|atmosphere|global|world|climate", "rise*|increase*|warm*|hotter|heats up|goes up|higher"]], reject: [["ozone|ultraviolet|uv|skin cancer|hole|acid rain"]] }
];
export const EFFECTS: Point[] = [
  { id: "ice", text: "Ice caps and glaciers melt, so sea levels rise (flooding)", accept: [["sea level*|sea-level*|ice|glacier*|polar|ice caps|seas", "rise*|melt*|increase*|flood*|higher"], ["flood*"]], reject: [["acid rain|ozone|skin cancer"]] },
  { id: "weather", text: "More extreme weather (storms, droughts, heatwaves)", accept: [["weather|storm*|drought*|hurricane*|heatwave*|heat wave*|rainfall|wildfire*|desert*"]], reject: [["acid rain|ozone|skin cancer"]] },
  { id: "life", text: "Habitats change: species may die out and crops may fail", accept: [["habitat*|species|extinct*|crop*|animals|ecosystem*|food|plants|wildlife|migrat*"]], reject: [["acid rain|ozone|skin cancer"]] }
];

type GA3 = { v: number; src: number; e: number };

export const ga3: Pattern<GA3> = {
  pick(rng) {
    return { v: rng.int(0, 2), src: rng.int(0, 2), e: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const which = [
      pickOne("a", "(a)", "Which gas in the air is a greenhouse gas?", "carbon dioxide", [["nitrogen", "Nitrogen doesn't absorb infrared radiation."], ["oxygen", "Oxygen doesn't absorb infrared radiation."], ["argon", "Argon is not a greenhouse gas."]], "Carbon dioxide (and methane and water vapour) absorb infrared radiation: they are greenhouse gases."),
      pickOne("a", "(a)", "Which of these is a greenhouse gas?", "methane", [["nitrogen", "Nitrogen doesn't absorb infrared radiation."], ["hydrogen", "Hydrogen is not a greenhouse gas."], ["argon", "Argon is not a greenhouse gas."]], "Methane, carbon dioxide and water vapour are greenhouse gases."),
      pickOne("a", "(a)", "The amount of carbon dioxide in the atmosphere is increasing. What is the main cause?", "burning fossil fuels", [["photosynthesis", "Photosynthesis removes carbon dioxide from the air."], ["the ozone hole", "The ozone layer is a separate issue; it isn't a source of carbon dioxide."], ["volcanoes erupting more often", "Human burning of fossil fuels is the main cause of the recent rise."]], "Burning coal, oil and gas releases carbon dioxide faster than it is removed.")
    ][p.v];
    const source = pickOne("b", "(b)", ["Which activity adds carbon dioxide to the atmosphere?", "Which process removes carbon dioxide from the atmosphere?", "Which change would reduce the carbon dioxide released?"][p.src], ["burning petrol in car engines", "photosynthesis by plants", "using wind turbines instead of coal power stations"][p.src], [
      [["planting trees", "Trees take carbon dioxide in by photosynthesis."], ["using solar panels", "Solar panels release no carbon dioxide while working."], ["photosynthesis", "Photosynthesis removes carbon dioxide."]],
      [["burning fossil fuels", "Burning releases carbon dioxide."], ["respiration", "Respiration releases carbon dioxide."], ["deforestation", "Cutting down trees means less carbon dioxide is removed."]],
      [["burning more coal", "Burning coal releases carbon dioxide."], ["cutting down forests", "Fewer trees remove less carbon dioxide."], ["driving more petrol cars", "Petrol engines release carbon dioxide."]]
    ][p.src] as Array<[string, string]>, "Burning fuels and respiration add carbon dioxide; photosynthesis removes it.");
    const gas = ["carbon dioxide", "methane", "greenhouse gases"][p.v];
    const how = explain("b", "(b)", `Explain how an increase in ${gas} in the atmosphere may lead to global warming.`, GREENHOUSE, 2, "Greenhouse gases such as carbon dioxide absorb heat (infrared radiation) given off by the Earth's surface and stop it escaping, so the temperature of the Earth rises.");
    if (difficulty === "easy") return { stem: "This question is about carbon dioxide in the atmosphere.", parts: [which, source] };
    if (difficulty === "medium") return { stem: "This question is about carbon dioxide in the atmosphere.", parts: [which, how] };
    return { stem: "This question is about carbon dioxide in the atmosphere.", parts: [{ ...how, id: "a", label: "(a)" }, explain("b", "(b)", ["Give two possible effects of climate change.", "Global warming is changing the climate. Give two possible effects on the environment.", "Describe two possible consequences of rising global temperatures."][p.e], EFFECTS, 2, "Melting ice caps raise sea levels and cause flooding; extreme weather becomes more common; habitats change and crops may fail."), { ...source, id: "c", label: "(c)" }] };
  }
};
