// Salts (pattern catalogue: content/chemistry/analysis/patterns/salts.md).
// Spec 2J on both papers; 2K (C, salts by titration and precipitation) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, OrderSpec, WordEquationSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { equationSpec, equationText, type Reaction } from "./equations";
import { cap, explain, pickOne, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// SA1 · Solubility rules
// ---------------------------------------------------------------------------

const SALTS: Array<[string, boolean, string]> = [
  ["sodium carbonate", true, "Sodium, potassium and ammonium salts are all soluble."],
  ["calcium carbonate", false, "Carbonates are insoluble, except sodium, potassium and ammonium carbonates."],
  ["copper(II) carbonate", false, "Carbonates are insoluble, except sodium, potassium and ammonium carbonates."],
  ["potassium sulfate", true, "Sodium, potassium and ammonium salts are all soluble."],
  ["barium sulfate", false, "Sulfates are soluble, except barium, calcium and lead(II) sulfates."],
  ["lead(II) sulfate", false, "Sulfates are soluble, except barium, calcium and lead(II) sulfates."],
  ["zinc sulfate", true, "Sulfates are soluble, except barium, calcium and lead(II) sulfates."],
  ["silver chloride", false, "Chlorides are soluble, except silver and lead(II) chlorides."],
  ["magnesium chloride", true, "Chlorides are soluble, except silver and lead(II) chlorides."],
  ["lead(II) nitrate", true, "All nitrates are soluble."],
  ["silver nitrate", true, "All nitrates are soluble."],
  ["copper(II) hydroxide", false, "Hydroxides are insoluble, except sodium, potassium and ammonium hydroxides (calcium hydroxide is slightly soluble)."],
  ["ammonium chloride", true, "Sodium, potassium and ammonium salts are all soluble."],
  ["lead(II) chloride", false, "Chlorides are soluble, except silver and lead(II) chlorides."]
];

type Ppt = { a: string; b: string; ppt: string; colour: string; ions: [string, string, number, string, number]; spect: string };
const PPTS: Ppt[] = [
  { a: "barium chloride", b: "sodium sulfate", ppt: "barium sulfate", colour: "white", ions: ["Ba 2+", "SO4 2-", 1, "BaSO4", 1], spect: "sodium and chloride ions" },
  { a: "silver nitrate", b: "potassium chloride", ppt: "silver chloride", colour: "white", ions: ["Ag+", "Cl-", 1, "AgCl", 1], spect: "potassium and nitrate ions" },
  { a: "lead(II) nitrate", b: "potassium iodide", ppt: "lead(II) iodide", colour: "yellow", ions: ["Pb 2+", "I-", 2, "PbI2", 1], spect: "potassium and nitrate ions" },
  { a: "calcium chloride", b: "sodium carbonate", ppt: "calcium carbonate", colour: "white", ions: ["Ca 2+", "CO3 2-", 1, "CaCO3", 1], spect: "sodium and chloride ions" },
  { a: "copper(II) sulfate", b: "sodium hydroxide", ppt: "copper(II) hydroxide", colour: "blue", ions: ["Cu 2+", "OH-", 2, "Cu(OH)2", 1], spect: "sodium and sulfate ions" },
  { a: "silver nitrate", b: "sodium bromide", ppt: "silver bromide", colour: "cream", ions: ["Ag+", "Br-", 1, "AgBr", 1], spect: "sodium and nitrate ions" },
  { a: "barium nitrate", b: "potassium sulfate", ppt: "barium sulfate", colour: "white", ions: ["Ba 2+", "SO4 2-", 1, "BaSO4", 1], spect: "potassium and nitrate ions" },
  { a: "silver nitrate", b: "sodium iodide", ppt: "silver iodide", colour: "yellow", ions: ["Ag+", "I-", 1, "AgI", 1], spect: "sodium and nitrate ions" },
  { a: "iron(II) sulfate", b: "sodium hydroxide", ppt: "iron(II) hydroxide", colour: "green", ions: ["Fe 2+", "OH-", 2, "Fe(OH)2", 1], spect: "sodium and sulfate ions" },
  { a: "iron(III) chloride", b: "sodium hydroxide", ppt: "iron(III) hydroxide", colour: "brown", ions: ["Fe 3+", "OH-", 3, "Fe(OH)3", 1], spect: "sodium and chloride ions" }
];

type SA1 = { rows: number[]; k: number };

export const sa1: Pattern<SA1> = {
  pick(rng) {
    return { rows: rng.shuffle([...SALTS.keys()]).slice(0, 5), k: rng.int(0, PPTS.length - 1) };
  },
  accept(p) {
    const n = p.rows.filter((k) => SALTS[k][1]).length;
    return n >= 2 && n <= 3;
  },
  build(p, difficulty): QuestionContent {
    const rows = (difficulty === "easy" ? p.rows.slice(0, 4) : p.rows).map((k) => [SALTS[k][0], SALTS[k][1] ? "soluble" : "insoluble"] as [string, string]);
    const table = tickOne("a", "(a)", "Tick one box in each row to show whether the salt is soluble or insoluble in water.", ["soluble", "insoluble"], rows, difficulty === "easy" ? 2 : 3, [...new Set((difficulty === "easy" ? p.rows.slice(0, 4) : p.rows).map((k) => SALTS[k][2]))].join(" "));
    if (difficulty !== "hard") return { stem: "This question is about the solubility of salts.", parts: [table] };
    const X = PPTS[p.k];
    const others = PPTS.filter((x) => x.ppt !== X.ppt).slice(0, 2);
    return {
      stem: `A student mixes solutions of ${X.a} and ${X.b}.`,
      parts: [
        pickOne("a", "(a)", "Name the precipitate that forms.", X.ppt, [[X.a, `${cap(X.a)} is soluble: it was one of the solutions.`], [X.b, `${cap(X.b)} is soluble: it was one of the solutions.`], [others[0].ppt, "That precipitate needs different ions."]], `The ions swap partners; ${X.ppt} is insoluble, so it precipitates.`),
        pickOne("b", "(b)", "What colour is the precipitate?", X.colour, ["white", "yellow", "blue", "cream", "green", "brown"].filter((c) => c !== X.colour).slice(0, 3).map((c) => [c, `${cap(X.ppt)} is ${X.colour}.`] as [string, string]), `${cap(X.ppt)} is a ${X.colour} solid.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SA2 · Acid reactions and naming salts
// ---------------------------------------------------------------------------

const ACIDS: Array<[string, string, string]> = [["hydrochloric acid", "chloride", "HCl"], ["sulfuric acid", "sulfate", "H2SO4"], ["nitric acid", "nitrate", "HNO3"]];
type Base = { name: string; kind: "metal" | "oxide" | "hydroxide" | "carbonate"; metal: string };
const BASES: Base[] = [
  { name: "magnesium", kind: "metal", metal: "magnesium" }, { name: "zinc", kind: "metal", metal: "zinc" },
  { name: "copper(II) oxide", kind: "oxide", metal: "copper(II)" }, { name: "magnesium oxide", kind: "oxide", metal: "magnesium" },
  { name: "zinc carbonate", kind: "carbonate", metal: "zinc" }, { name: "calcium carbonate", kind: "carbonate", metal: "calcium" },
  { name: "sodium hydroxide", kind: "hydroxide", metal: "sodium" }, { name: "copper(II) carbonate", kind: "carbonate", metal: "copper(II)" }
];
const others = (b: Base) => (b.kind === "metal" ? ["hydrogen"] : b.kind === "carbonate" ? ["water", "carbon dioxide"] : ["water"]);

/** Balanced equations with states for the hard part. */
const FULL: Reaction[] = [
  { words: "", left: [[1, "Mg", "s", ""], [2, "HCl", "aq", ""]], right: [[1, "MgCl2", "aq", ""], [1, "H2", "g", ""]] },
  { words: "", left: [[1, "Zn", "s", ""], [1, "H2SO4", "aq", ""]], right: [[1, "ZnSO4", "aq", ""], [1, "H2", "g", ""]] },
  { words: "", left: [[1, "CuO", "s", ""], [1, "H2SO4", "aq", ""]], right: [[1, "CuSO4", "aq", ""], [1, "H2O", "l", ""]] },
  { words: "", left: [[1, "MgO", "s", ""], [2, "HNO3", "aq", ""]], right: [[1, "Mg(NO3)2", "aq", ""], [1, "H2O", "l", ""]] },
  { words: "", left: [[1, "ZnCO3", "s", ""], [2, "HCl", "aq", ""]], right: [[1, "ZnCl2", "aq", ""], [1, "H2O", "l", ""], [1, "CO2", "g", ""]] },
  { words: "", left: [[1, "CaCO3", "s", ""], [2, "HNO3", "aq", ""]], right: [[1, "Ca(NO3)2", "aq", ""], [1, "H2O", "l", ""], [1, "CO2", "g", ""]] }
];
const FULL_WORDS = ["magnesium and hydrochloric acid", "zinc and sulfuric acid", "copper(II) oxide and sulfuric acid", "magnesium oxide and nitric acid", "zinc carbonate and hydrochloric acid", "calcium carbonate and nitric acid"];

type SA2 = { a: number; b: number; f: number; v: number };

export const sa2: Pattern<SA2> = {
  pick(rng) {
    return { a: rng.int(0, 2), b: rng.int(0, BASES.length - 1), f: rng.int(0, FULL.length - 1), v: rng.int(0, 1) };
  },
  accept(p) {
    return !(BASES[p.b].name === "calcium carbonate" && p.a === 1) && !(BASES[p.b].kind === "metal" && p.a === 2);
  },
  build(p, difficulty): QuestionContent {
    const [acid, anion, af] = ACIDS[p.a];
    const B = BASES[p.b];
    const salt = `${B.metal} ${anion}`;
    const name = pickOne("a", "(a)", `Name the salt formed when ${B.name} reacts with ${acid}.`, salt, ACIDS.filter(([, x]) => x !== anion).map(([a2, x]) => [`${B.metal} ${x}`, `${cap(a2)} makes ${x}s; ${acid} makes ${anion}s.`] as [string, string]).concat([[`${B.metal} oxide`, "The salt contains the part of the acid, not oxygen alone."]]), `${cap(acid)} forms ${anion}s, so the salt is ${salt}.`);
    const gas = pickOne("b", "(b)", `Which gas, if any, is given off when ${B.name} reacts with ${acid}?`, B.kind === "metal" ? "hydrogen" : B.kind === "carbonate" ? "carbon dioxide" : "no gas is given off", [["hydrogen", "Only metals give hydrogen with acids."], ["carbon dioxide", "Only carbonates give carbon dioxide with acids."], ["no gas is given off", `${cap(B.name)} gives ${others(B).filter((x) => x !== "water").join(" and ")}.`], ["oxygen", "Acid reactions don't release oxygen."]].filter(([t]) => t !== (B.kind === "metal" ? "hydrogen" : B.kind === "carbonate" ? "carbon dioxide" : "no gas is given off")) as Array<[string, string]>, `Metal + acid → salt + hydrogen; base + acid → salt + water; carbonate + acid → salt + water + carbon dioxide.`);
    if (difficulty === "easy") return { stem: `${cap(B.name)} reacts with ${acid}.`, parts: [name, gas] };
    if (difficulty === "medium") {
      const word: QuestionPart = {
        id: "b",
        label: "(b)",
        stem: `Write the word equation for the reaction of ${B.name} with ${acid}.`,
        boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [[B.name, B.name.replace("(II)", "")], [acid, af]], products: [[salt, salt.replace("(II)", "")], ...others(B).map((o) => [o])] } satisfies WordEquationSpec }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${B.name} + ${acid} → ${salt} + ${others(B).join(" + ")}`],
        explanation: `${B.name} + ${acid} → ${salt} + ${others(B).join(" + ")}`
      };
      return { stem: `${cap(B.name)} reacts with ${acid}.`, parts: [name, word] };
    }
    const R = FULL[p.f];
    return {
      stem: `This question is about the reactions of acids.`,
      parts: [
        { id: "a", label: "(a)", stem: `Write the balanced equation, including state symbols, for the reaction of ${FULL_WORDS[p.f]}.`, boxes: [{ id: "eq", label: "Equation:", answer: equationSpec(R, ["formulae", "balance", "states"], true) }], rule: { kind: "regions", box: "eq", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct formulae", "M2 balanced", "M3 state symbols", equationText(R, true)], explanation: `${equationText(R, true)}.` },
        p.v === 0
          ? pickOne("b", "(b)", "In terms of protons, what is an acid?", "a proton donor", [["a proton acceptor", "That is a base."], ["a proton giver to metals only", "An acid donates protons (H⁺) to any base."], ["an electron donor", "Acids and bases are defined by protons (H⁺ ions)."]], "An acid is a proton (H⁺) donor; a base is a proton acceptor.")
          : pickOne("b", "(b)", "In terms of protons, what is a base?", "a proton acceptor", [["a proton donor", "That is an acid."], ["an electron acceptor", "Acids and bases are defined by protons (H⁺ ions)."], ["a source of protons", "Acids are the source of protons."]], "A base accepts protons (H⁺) from an acid.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SA3 · Preparing a soluble salt
// ---------------------------------------------------------------------------

const PREPS: Array<{ salt: string; solid: string; acid: string }> = [
  { salt: "copper(II) sulfate", solid: "copper(II) oxide", acid: "dilute sulfuric acid" },
  { salt: "zinc sulfate", solid: "zinc carbonate", acid: "dilute sulfuric acid" },
  { salt: "magnesium chloride", solid: "magnesium oxide", acid: "dilute hydrochloric acid" },
  { salt: "copper(II) nitrate", solid: "copper(II) carbonate", acid: "dilute nitric acid" },
  { salt: "zinc chloride", solid: "zinc oxide", acid: "dilute hydrochloric acid" },
  { salt: "copper(II) chloride", solid: "copper(II) oxide", acid: "dilute hydrochloric acid" },
  { salt: "magnesium sulfate", solid: "magnesium carbonate", acid: "dilute sulfuric acid" },
  { salt: "zinc nitrate", solid: "zinc oxide", acid: "dilute nitric acid" },
  { salt: "magnesium nitrate", solid: "magnesium oxide", acid: "dilute nitric acid" }
];
export const EXCESS: Point[] = [
  { id: "all", text: "to make sure all the acid reacts (is used up)", accept: [["acid", "all|used up|fully|completely|none left|no acid left|neutralis*|reacts|react|reacted"]], reject: [["all the solid reacts|all the oxide reacts|all the carbonate reacts"]] },
  { id: "filter", text: "the unreacted solid can be removed by filtering", accept: [["filter*|filtration|removed|remove|separated", "solid|excess|unreacted|left over|leftover|it"]] }
];
export const METHOD: Point[] = [
  { id: "excess", text: "Add the solid to the warm acid until it is in excess (no more dissolves)", accept: [["excess|until no more dissolves|until no more reacts|until some is left|until it stops dissolving|until no more"]] },
  { id: "filter", text: "Filter to remove the excess solid", accept: [["filter*|filtration"]] },
  { id: "heat", text: "Heat the filtrate to evaporate some of the water (to the crystallisation point)", accept: [["heat*|evaporat*|warm|boil*", "water|filtrate|solution|crystallisation point|crystallization point|some|half|volume"]], reject: [["to dryness|evaporate all the water|all the water"]] },
  { id: "cool", text: "Leave the solution to cool so crystals form", accept: [["cool*|leave|left|stand", "crystal*|crystallis*|crystalliz*"]] },
  { id: "dry", text: "Filter off the crystals and dry them (between filter papers)", accept: [["dry|dried|drying|blot*|pat*", "crystal*|filter paper*|paper|oven|warm place|them"]] }
];

type SA3 = { k: number; v: number };

export const sa3: Pattern<SA3> = {
  pick(rng) {
    return { k: rng.int(0, PREPS.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const X = PREPS[p.k];
    const stem = `A student makes crystals of ${X.salt} from ${X.solid} and ${X.acid}.`;
    const steps = [`Warm the ${X.acid.replace("dilute ", "")}.`, `Add ${X.solid} a little at a time until no more dissolves.`, "Filter the mixture.", "Heat the filtrate until crystals start to form on a cold glass rod.", "Leave the solution to cool.", "Filter off the crystals and dry them between filter papers."];
    const ids = steps.map((_, i) => `s${i + 1}`);
    const order: OrderSpec = { type: "order", items: steps.map((text, i) => ({ id: ids[i], text })), answer: ids };
    const orderPart: QuestionPart = { id: "a", label: "(a)", stem: "The steps of the method are in the wrong order. Put them in the right order.", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 3, partial: [{ minCorrect: 4, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: ["3 marks for all 6 in the right order", "2 marks for 4 or more in the right place", "1 mark for 2 or more in the right place"], explanation: steps.join(" → ") };
    const dry = pickOne("b", "(b)", "Why is the filtrate not evaporated to dryness?", "the crystals would lose their water of crystallisation (or decompose), so heat only until crystals start to form", [["it would take too long", "The reason is what heating to dryness does to the crystals."], ["the salt would react with the air", "Heating to dryness drives off the water of crystallisation."], ["the salt would melt", "The crystals lose their water of crystallisation and may decompose."]], "Heat only to the crystallisation point, then let the solution cool so well-formed hydrated crystals grow.");
    if (difficulty === "easy") return { stem, parts: [orderPart, dry] };
    const excess = explain("b", "(b)", `Explain why ${X.solid} is added until it is in excess.`, EXCESS, 2, `So that all the acid reacts (none is left in the salt solution); the unreacted ${X.solid} is then easily removed by filtering.`);
    if (difficulty === "medium") return { stem, parts: [{ ...dry, id: "a", label: "(a)" }, excess] };
    const second = [{ ...excess, id: "b", label: "(b)" }, { ...dry, id: "b", label: "(b)" }, pickOne("b", "(b)", "Why is the acid warmed first?", "to make the reaction faster", [["to evaporate the water", "Warming speeds up the reaction; the water is evaporated later."], ["to make more salt", "The amount of salt depends on the acid used, not the temperature."], ["to kill bacteria", "Warming speeds up the reaction."]], "Warm acid reacts faster with the solid.")][p.v];
    return { stem, parts: [explain("a", "(a)", `Describe how the student could make pure, dry crystals of ${X.salt}, starting from ${X.solid} and ${X.acid}.`, METHOD, 4, "Add the solid to warm acid until it is in excess; filter off the excess; heat the filtrate to the crystallisation point; leave to cool and crystallise; filter and dry the crystals between filter papers."), second] };
  }
};

// ---------------------------------------------------------------------------
// SA4 · Salts by titration and precipitation (C, Paper 2)
// ---------------------------------------------------------------------------

const CHOOSE: Array<[string, string]> = [
  ["sodium chloride", "titration"], ["potassium nitrate", "titration"], ["ammonium sulfate", "titration"], ["sodium sulfate", "titration"],
  ["barium sulfate", "precipitation"], ["silver chloride", "precipitation"], ["lead(II) iodide", "precipitation"], ["calcium carbonate", "precipitation"],
  ["copper(II) sulfate", "excess insoluble base"], ["zinc chloride", "excess insoluble base"], ["magnesium sulfate", "excess insoluble base"]
];
export const PPT_METHOD: Point[] = [
  { id: "mix", text: `Mix solutions of the two soluble salts`, accept: [["mix*|add*|combine*|pour*", "solution*"]] },
  { id: "filter", text: "Filter to collect the precipitate", accept: [["filter*|filtration"]] },
  { id: "wash", text: "Wash the precipitate with distilled water", accept: [["wash*|rinse*", "water|distilled|precipitate|solid|residue|it"]] },
  { id: "dry", text: "Dry the precipitate (in a warm oven or between filter papers)", accept: [["dry|dried|drying|oven"]] }
];

type SA4 = { rows: number[]; k: number; v: number };

export const sa4: Pattern<SA4> = {
  pick(rng) {
    return { rows: rng.shuffle([...CHOOSE.keys()]).slice(0, 4), k: rng.int(0, PPTS.length - 1), v: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => CHOOSE[k][1])).size >= 2;
  },
  build(p, difficulty): QuestionContent {
    const X = PPTS[p.k];
    const choose = tickOne("a", "(a)", "Tick one box in each row to show the best method for making each salt.", ["titration", "precipitation", "excess insoluble base"], p.rows.map((k) => CHOOSE[k]), 2, "Soluble sodium, potassium and ammonium salts: titration of an acid with an alkali. Insoluble salts: precipitation. Other soluble salts: add an excess of an insoluble base, metal or carbonate to the acid.");
    if (difficulty === "easy") return { stem: "Salts are made in different ways.", parts: [choose] };
    const method = explain("b", "(b)", `Describe how to make a pure, dry sample of ${X.ppt} from solutions of ${X.a} and ${X.b}.`, PPT_METHOD, 3, "Mix the two solutions; filter to collect the precipitate; wash it with distilled water; dry it in a warm oven or between filter papers.");
    if (difficulty === "medium") return { stem: "Salts are made in different ways.", parts: [choose, method] };
    const [m, a, n, f, k] = X.ions;
    const ionic: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: m, state: "aq" }, { formula: a, state: "aq", ...(n !== 1 ? { coefficient: n } : {}) }], products: [{ formula: f, state: "s", ...(k !== 1 ? { coefficient: k } : {}) }], items: ["formulae", "balance", "states"] };
    const text = `${prettyFormula(m)}(aq) + ${n !== 1 ? n : ""}${prettyFormula(a)}(aq) → ${prettyFormula(f)}(s)`;
    return {
      stem: `Solutions of ${X.a} and ${X.b} are mixed. A ${X.colour} precipitate of ${X.ppt} forms.`,
      parts: [
        { id: "a", label: "(a)", stem: "Write the ionic equation for the reaction, including state symbols.", boxes: [{ id: "eq", label: "Equation:", answer: ionic }], rule: { kind: "regions", box: "eq", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct species (no spectator ions)", "M2 balanced", "M3 state symbols", text], explanation: `${text}. The ${X.spect} are spectator ions.` },
        p.v === 0 ? { ...method, id: "b", label: "(b)" } : pickOne("b", "(b)", "Why is the precipitate washed with distilled water?", "to remove the soluble salts (spectator ions) left on it", [["to dissolve the precipitate", "The precipitate is insoluble; washing removes soluble impurities."], ["to cool it down", "Washing removes the soluble salts left on the solid."], ["to make it react faster", "The reaction is already over."]], `Washing removes the solution containing the ${X.spect}, leaving pure ${X.ppt}.`)
      ]
    };
  }
};
