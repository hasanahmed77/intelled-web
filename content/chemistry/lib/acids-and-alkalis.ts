// Acids and alkalis (pattern catalogue: content/chemistry/analysis/patterns/acids-and-alkalis.md).
// Spec 2H on both papers; 2I (C, titration) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, NumberSpec, OrderSpec, WordEquationSpec } from "@/features/marking/types";
import { equationSpec, equationText, type Reaction } from "./equations";
import { cap, pickOne, tickOne, type Pattern } from "./common";

// ---------------------------------------------------------------------------
// AA1 · Indicators and pH
// ---------------------------------------------------------------------------

const INDICATORS: Array<{ name: string; acid: string; alkali: string }> = [
  { name: "litmus", acid: "red", alkali: "blue" },
  { name: "phenolphthalein", acid: "colourless", alkali: "pink" },
  { name: "methyl orange", acid: "red", alkali: "yellow" }
];
const COLOURS = ["red", "blue", "colourless", "pink", "yellow", "green"];
const SOLUTIONS: Array<[string, number]> = [
  ["lemon juice", 3], ["vinegar", 3], ["hydrochloric acid", 1], ["pure water", 7], ["salt solution", 7],
  ["soap solution", 10], ["sodium hydroxide solution", 14], ["ammonia solution", 11], ["milk", 6], ["oven cleaner", 13]
];
const UI = (ph: number) => (ph <= 3 ? "red" : ph <= 6 ? "orange or yellow" : ph === 7 ? "green" : ph <= 10 ? "blue" : "purple");
const kind = (ph: number) => (ph < 7 ? "acidic" : ph === 7 ? "neutral" : "alkaline");

type AA1 = { i: number; inAcid: number; rows: number[] };

export const aa1: Pattern<AA1> = {
  pick(rng) {
    return { i: rng.int(0, 2), inAcid: rng.int(0, 1), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => kind(SOLUTIONS[k][1]))).size === 3;
  },
  build(p, difficulty): QuestionContent {
    const ind = INDICATORS[p.i];
    const where = p.inAcid === 1 ? "an acid" : "an alkali";
    const right = p.inAcid === 1 ? ind.acid : ind.alkali;
    const colour = pickOne("a", "(a)", `What colour is ${ind.name} in ${where}?`, right, COLOURS.filter((c) => c !== right).slice(0, 3).map((c) => [c, c === (p.inAcid === 1 ? ind.alkali : ind.acid) ? `That is its colour in ${p.inAcid === 1 ? "an alkali" : "an acid"}.` : `${cap(ind.name)} is ${ind.acid} in acid and ${ind.alkali} in alkali.`] as [string, string]), `${cap(ind.name)} is ${ind.acid} in acid and ${ind.alkali} in alkali.`);
    const table = tickOne("b", "(b)", "Tick one box in each row to show whether the solution is acidic, neutral or alkaline.", ["acidic", "neutral", "alkaline"], p.rows.map((k) => [`${SOLUTIONS[k][0]} (pH ${SOLUTIONS[k][1]})`, kind(SOLUTIONS[k][1])] as [string, string]), 2, "pH below 7 is acidic, 7 is neutral and above 7 is alkaline.");
    if (difficulty === "easy") return { stem: "This question is about indicators and pH.", parts: [colour, table] };
    if (difficulty === "medium") {
      const rows: Array<[string, string]> = INDICATORS.map((x) => [`${x.name} in ${p.inAcid === 1 ? "acid" : "alkali"}`, p.inAcid === 1 ? x.acid : x.alkali]);
      return {
        stem: "This question is about indicators and pH.",
        parts: [
          tickOne("a", "(a)", "Tick one box in each row to show the colour of the indicator.", [...new Set(rows.map(([, c]) => c).concat(p.inAcid === 1 ? ["blue"] : ["red"]))], rows, 2, INDICATORS.map((x) => `${x.name}: ${x.acid} in acid, ${x.alkali} in alkali`).join("; ") + "."),
          table
        ]
      };
    }
    const [name, ph] = SOLUTIONS[p.rows[0]];
    const sorted = [...p.rows].sort((a, b) => SOLUTIONS[a][1] - SOLUTIONS[b][1]);
    const most = SOLUTIONS[sorted[0]];
    return {
      stem: `Four solutions are tested with universal indicator:\n${p.rows.map((k) => `${SOLUTIONS[k][0]}: pH ${SOLUTIONS[k][1]}`).join("\n")}`,
      parts: [
        pickOne("a", "(a)", `What colour does universal indicator turn in ${name}?`, UI(ph), ["red", "orange or yellow", "green", "blue", "purple"].filter((c) => c !== UI(ph)).slice(0, 3).map((c) => [c, `pH ${ph} gives ${UI(ph)}.`] as [string, string]), `Universal indicator: red (pH 0–3), orange/yellow (4–6), green (7), blue (8–10), purple (11–14). pH ${ph}: ${UI(ph)}.`),
        pickOne("b", "(b)", "Which solution has the highest concentration of hydrogen ions?", most[0], p.rows.filter((k) => SOLUTIONS[k][0] !== most[0] && SOLUTIONS[k][1] !== most[1]).slice(0, 3).map((k) => [SOLUTIONS[k][0], `Its pH (${SOLUTIONS[k][1]}) is higher, so it has fewer hydrogen ions.`] as [string, string]), "The lower the pH, the higher the concentration of hydrogen ions.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AA2 · Acids, alkalis and neutralisation
// ---------------------------------------------------------------------------

type Pair = { acid: [string, string]; alkali: [string, string]; salt: [string, string]; r: Reaction };
const PAIRS: Pair[] = [
  { acid: ["hydrochloric acid", "HCl"], alkali: ["sodium hydroxide", "NaOH"], salt: ["sodium chloride", "NaCl"], r: { words: "", left: [[1, "HCl", "aq", ""], [1, "NaOH", "aq", ""]], right: [[1, "NaCl", "aq", ""], [1, "H2O", "l", ""]] } },
  { acid: ["hydrochloric acid", "HCl"], alkali: ["potassium hydroxide", "KOH"], salt: ["potassium chloride", "KCl"], r: { words: "", left: [[1, "HCl", "aq", ""], [1, "KOH", "aq", ""]], right: [[1, "KCl", "aq", ""], [1, "H2O", "l", ""]] } },
  { acid: ["nitric acid", "HNO3"], alkali: ["potassium hydroxide", "KOH"], salt: ["potassium nitrate", "KNO3"], r: { words: "", left: [[1, "HNO3", "aq", ""], [1, "KOH", "aq", ""]], right: [[1, "KNO3", "aq", ""], [1, "H2O", "l", ""]] } },
  { acid: ["nitric acid", "HNO3"], alkali: ["sodium hydroxide", "NaOH"], salt: ["sodium nitrate", "NaNO3"], r: { words: "", left: [[1, "HNO3", "aq", ""], [1, "NaOH", "aq", ""]], right: [[1, "NaNO3", "aq", ""], [1, "H2O", "l", ""]] } },
  { acid: ["sulfuric acid", "H2SO4"], alkali: ["sodium hydroxide", "NaOH"], salt: ["sodium sulfate", "Na2SO4"], r: { words: "", left: [[1, "H2SO4", "aq", ""], [2, "NaOH", "aq", ""]], right: [[1, "Na2SO4", "aq", ""], [2, "H2O", "l", ""]] } },
  { acid: ["sulfuric acid", "H2SO4"], alkali: ["potassium hydroxide", "KOH"], salt: ["potassium sulfate", "K2SO4"], r: { words: "", left: [[1, "H2SO4", "aq", ""], [2, "KOH", "aq", ""]], right: [[1, "K2SO4", "aq", ""], [2, "H2O", "l", ""]] } },
  { acid: ["hydrochloric acid", "HCl"], alkali: ["lithium hydroxide", "LiOH"], salt: ["lithium chloride", "LiCl"], r: { words: "", left: [[1, "HCl", "aq", ""], [1, "LiOH", "aq", ""]], right: [[1, "LiCl", "aq", ""], [1, "H2O", "l", ""]] } }
];

type AA2 = { k: number; v: number };

export const aa2: Pattern<AA2> = {
  pick(rng) {
    return { k: rng.int(0, PAIRS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const P = PAIRS[p.k];
    const hIon = pickOne("a", "(a)", "Which ion do all acids release when they dissolve in water?", "hydrogen ion, H⁺", [["hydroxide ion, OH⁻", "Hydroxide ions come from alkalis."], ["negative hydrogen ion, H⁻", "Acids release positive hydrogen ions."], ["chloride ion, Cl⁻", "Only hydrochloric acid gives chloride ions."]], "Acids are sources of hydrogen ions, H⁺, in water.");
    const ohIon = pickOne("b", "(b)", "Which ion do all alkalis release when they dissolve in water?", "hydroxide ion, OH⁻", [["hydrogen ion, H⁺", "Hydrogen ions come from acids."], ["positive hydroxide ion, OH⁺", "The hydroxide ion is negative."], ["sodium ion, Na⁺", "Only sodium compounds give sodium ions."]], "Alkalis are sources of hydroxide ions, OH⁻, in water.");
    if (difficulty === "easy") return { stem: `${cap(P.acid[0])} is an acid and ${P.alkali[0]} solution is an alkali.`, parts: [{ ...hIon, stem: `Which ion makes ${P.acid[0]} acidic?` }, { ...ohIon, stem: `Which ion makes ${P.alkali[0]} solution alkaline?` }] };
    const word: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Write the word equation for the reaction of ${P.acid[0]} with ${P.alkali[0]} solution.`,
      boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [[P.acid[0], P.acid[1], P.acid[0].replace(" acid", "")], [P.alkali[0], P.alkali[1]]], products: [[P.salt[0], P.salt[1]], ["water", "H2O"]] } satisfies WordEquationSpec }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${P.acid[0]} + ${P.alkali[0]} → ${P.salt[0]} + water`],
      explanation: `An acid and an alkali neutralise each other to make a salt and water: ${P.acid[0]} + ${P.alkali[0]} → ${P.salt[0]} + water.`
    };
    const what = pickOne("a", "(a)", "What is the name of the reaction between an acid and an alkali?", "neutralisation", [["oxidation", "No electrons are lost; H⁺ and OH⁻ ions join to form water."], ["thermal decomposition", "Nothing is heated and broken down."], ["displacement", "Displacement involves a more reactive element."]], "Acid + alkali → salt + water is neutralisation.");
    if (difficulty === "medium") return { stem: `${cap(P.acid[0])} reacts with ${P.alkali[0]} solution.`, parts: [what, word] };
    const ionic: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "H+", state: "aq" }, { formula: "OH-", state: "aq" }], products: [{ formula: "H2O", state: "l" }], items: ["formulae", "states"] };
    const full = equationSpec({ ...P.r, words: "" }, ["formulae", "balance", "states"], true);
    return {
      stem: `${cap(P.acid[0])} reacts with ${P.alkali[0]} solution.`,
      parts: [
        p.v === 0
          ? { id: "a", label: "(a)", stem: "Write the ionic equation for the neutralisation, including state symbols.", boxes: [{ id: "eq", label: "Equation:", answer: ionic }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 H⁺ + OH⁻ → H₂O", "M2 state symbols (aq), (aq), (l)", "H⁺(aq) + OH⁻(aq) → H₂O(l)"], explanation: "H⁺(aq) + OH⁻(aq) → H₂O(l): the other ions are spectators." }
          : { id: "a", label: "(a)", stem: "Write the balanced equation for the reaction, including state symbols.", boxes: [{ id: "eq", label: "Equation:", answer: full }], rule: { kind: "regions", box: "eq", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct formulae", "M2 balanced", "M3 state symbols", equationText(P.r, true)], explanation: `${equationText(P.r, true)}.` },
        { ...hIon, id: "b", label: "(b)", stem: `Which ion in ${P.acid[0]} makes it acidic?` }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AA3 · Titration (C, Paper 2)
// ---------------------------------------------------------------------------

const two = (x: number) => x.toFixed(2);
const exact2 = (x: number): NumberSpec => ({ type: "number", value: Number(x.toFixed(2)), accuracy: { kind: "range", min: x - 0.004, max: x + 0.004 } });

const STEPS = [
  "Use a pipette to put 25.0 cm³ of the alkali into a conical flask.",
  "Add a few drops of indicator to the flask.",
  "Fill the burette with acid and record the starting reading.",
  "Add acid from the burette, swirling the flask, until the indicator just changes colour.",
  "Record the final burette reading and repeat until concordant results are obtained."
];

type AA3 = { start: number; titre: number; spread: number; v: number };

export const aa3: Pattern<AA3> = {
  pick(rng) {
    return { start: rng.int(0, 60) * 0.05, titre: rng.int(380, 520) * 0.05, spread: rng.int(0, 2), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const t = Number(p.titre.toFixed(2));
    const s0 = Number(p.start.toFixed(2));
    if (difficulty === "easy") {
      const end = Number((s0 + t).toFixed(2));
      return {
        stem: `A student titrates sodium hydroxide solution with hydrochloric acid. The burette reading is ${two(s0)} cm³ at the start and ${two(end)} cm³ at the end.`,
        parts: [
          { id: "a", label: "(a)", stem: "Calculate the volume of acid added (the titre).", boxes: [{ id: "v", label: "Titre (cm³):", answer: exact2(t), ...(s0 > 0 ? { commonErrors: [{ match: exact2(s0 + end), feedback: "Subtract the starting reading from the final reading." }] } : {}) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${two(end)} − ${two(s0)} = ${two(t)} cm³`], explanation: `Titre = final − initial = ${two(end)} − ${two(s0)} = ${two(t)} cm³.` },
          pickOne("b", "(b)", "Which piece of apparatus is used to add the acid a little at a time?", "a burette", [["a pipette", "A pipette measures one fixed volume (the alkali)."], ["a measuring cylinder", "A measuring cylinder isn't accurate enough and can't add drop by drop."], ["a beaker", "A beaker can't measure the volume added."]], "A burette delivers the acid and measures the volume added.")
        ]
      };
    }
    if (difficulty === "medium") {
      const close = [t, t + [0.05, 0.10, 0.05][p.spread], t + [0.10, 0.05, 0.00][p.spread]].map((x) => Number(x.toFixed(2)));
      const off = Number((t + [0.45, 0.6, 0.35][p.spread]).toFixed(2));
      const rough = Number((t + 0.9).toFixed(2));
      const concordant = close.filter((x) => Math.abs(x - t) <= 0.1 + 1e-9);
      const results = [["rough", rough], ["1", close[0]], ["2", off], ["3", close[1]], ["4", close[2]]] as const;
      const mean = concordant.reduce((a, b) => a + b, 0) / concordant.length;
      const all = (close[0] + off + close[1] + close[2]) / 4;
      return {
        stem: `A student does a titration several times. Results are concordant if they are within 0.10 cm³ of each other.\n${results.map(([n, v]) => `Titration ${n}: ${two(v)} cm³`).join("\n")}`,
        parts: [
          { id: "a", label: "(a)", stem: "Calculate the mean titre, using only the concordant results.", boxes: [{ id: "v", label: "Mean titre (cm³):", answer: exact2(mean), commonErrors: [{ match: exact2(all), feedback: "Leave out results that are not concordant." }, { match: exact2((rough + close[0] + off + close[1] + close[2]) / 5), feedback: "Leave out the rough titration and results that are not concordant." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`B2 mean of ${concordant.map(two).join(", ")} = ${two(mean)} cm³`], explanation: `Concordant: ${concordant.map(two).join(", ")} (the rough titration and ${two(off)} are left out). Mean = ${two(mean)} cm³.` },
          pickOne("b", "(b)", "Why is a rough titration done first?", "to find the approximate end-point, so that later titrations can be done carefully near it", [["to check the burette is clean", "Rinsing does that."], ["to make the mean larger", "The rough result is left out of the mean."], ["to use up the extra acid", "The rough result shows roughly where the end-point is."]], "The rough titration shows roughly where the end-point is, so the accurate ones can be done drop by drop near it.")
        ]
      };
    }
    const ids = STEPS.map((_, i) => `s${i + 1}`);
    const order: OrderSpec = { type: "order", items: STEPS.map((text, i) => ({ id: ids[i], text })), answer: ids };
    const why = [
      pickOne("b", "(b)", "Why is the flask swirled while the acid is added?", "to mix the acid and alkali so they react fully", [["to cool the solution", "Swirling mixes the solutions."], ["to dissolve the indicator", "The indicator is already in solution."], ["to make the end-point colour change slower", "Swirling makes sure the colour change is seen at the true end-point."]], "Swirling mixes the solutions, so the colour change happens at the real end-point."),
      pickOne("b", "(b)", "Why is the conical flask placed on a white tile?", "so the colour change of the indicator is easier to see", [["to keep the flask cool", "A tile doesn't cool the flask."], ["to stop the flask breaking", "Its purpose is to see the colour change."], ["to make the reaction faster", "A tile doesn't change the rate."]], "A white background makes the end-point colour change easy to see."),
      pickOne("b", "(b)", "Why is universal indicator not used in a titration?", "it changes colour gradually, so there is no sharp end-point", [["it is too expensive", "The problem is the gradual colour change."], ["it reacts with the acid", "It changes colour gradually through many colours."], ["it is colourless in alkali", "Universal indicator is purple in strong alkali."]], "A titration needs an indicator with a sharp colour change, such as phenolphthalein or methyl orange.")
    ][p.v];
    return {
      stem: "A student uses a titration to find the volume of hydrochloric acid that neutralises 25.0 cm³ of sodium hydroxide solution.",
      parts: [
        { id: "a", label: "(a)", stem: "The steps of the method are in the wrong order. Put them in the right order.", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: ["2 marks for all 5 in the right order", "1 mark for 3 or more in the right place"], explanation: STEPS.join(" → ") },
        why
      ]
    };
  }
};
