// Redox I: oxidation numbers, disproportionation and half-equations (pattern catalogue:
// content/ial-chemistry/analysis/patterns/redox.md). Spec 2D, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ChemTerm } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { calc, explain, perr, pickOne, plain, type Pattern, type Point } from "./common";
import { pickEquation } from "./equations";

const sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const onBox = (id: string, label: string, value: number) => ({ id, label, answer: plain(value) });

// ---------------------------------------------------------------------------
// RC1 · Oxidation numbers
// ---------------------------------------------------------------------------

const ON_SIMPLE: Array<[string, string, number, string?]> = [
  ["MnO₄⁻", "Mn", 7], ["Cr₂O₇²⁻", "Cr", 6], ["SO₄²⁻", "S", 6], ["NO₃⁻", "N", 5], ["ClO₃⁻", "Cl", 5],
  ["H₂O₂", "O", -1, "In peroxides oxygen is −1, not −2."], ["NaH", "H", -1, "In metal hydrides hydrogen is −1."], ["IO₃⁻", "I", 5],
  ["ClO⁻", "Cl", 1], ["NH₄⁺", "N", -3], ["PO₄³⁻", "P", 5], ["SO₃²⁻", "S", 4], ["OF₂", "O", 2, "Fluorine is always −1, so oxygen is +2 here."],
  ["CaH₂", "H", -1, "In metal hydrides hydrogen is −1."], ["K₂FeO₄", "Fe", 6], ["MnO₂", "Mn", 4], ["NO₂⁻", "N", 3], ["HClO₄", "Cl", 7],
  ["Na₂O₂", "O", -1, "In peroxides oxygen is −1, not −2."], ["CrO₄²⁻", "Cr", 6], ["S₂O₃²⁻", "S", 2], ["ICl₃", "I", 3], ["VO₂⁺", "V", 5], ["VO²⁺", "V", 4]
];
const ON_AVG: Array<[string, string, number, string]> = [
  ["S₄O₆²⁻", "S", 2.5, "4x + 6(−2) = −2, so x = +2.5"], ["C₂O₄²⁻", "C", 3, "2x + 4(−2) = −2, so x = +3"], ["N₂H₄", "N", -2, "2x + 4(+1) = 0, so x = −2"],
  ["N₂O₅", "N", 5, "2x + 5(−2) = 0, so x = +5"], ["O₂F₂", "O", 1, "2x + 2(−1) = 0, so x = +1"], ["H₂C₂O₄", "C", 3, "2(+1) + 2x + 4(−2) = 0, so x = +3"],
  ["N₂O₄", "N", 4, "2x + 4(−2) = 0, so x = +4"], ["C₂H₆", "C", -3, "2x + 6(+1) = 0, so x = −3"]
];
type Ox = { eq: string; el: string; from: number; to: number; species: string; oxidised: string; oa: string; others: string[] };
const OX_RX: Ox[] = [
  { eq: "2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻", el: "Cl", from: 0, to: -1, species: "Cl₂", oxidised: "Fe²⁺", oa: "Cl₂", others: ["Fe³⁺", "Cl⁻"] },
  { eq: "Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂", el: "Cl", from: 0, to: -1, species: "Cl₂", oxidised: "Br⁻", oa: "Cl₂", others: ["Br₂", "Cl⁻"] },
  { eq: "MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺", el: "Mn", from: 7, to: 2, species: "MnO₄⁻", oxidised: "Fe²⁺", oa: "MnO₄⁻", others: ["H⁺", "Mn²⁺"] },
  { eq: "Cr₂O₇²⁻ + 14H⁺ + 6I⁻ → 2Cr³⁺ + 7H₂O + 3I₂", el: "Cr", from: 6, to: 3, species: "Cr₂O₇²⁻", oxidised: "I⁻", oa: "Cr₂O₇²⁻", others: ["H⁺", "I₂"] },
  { eq: "H₂O₂ + 2H⁺ + 2I⁻ → I₂ + 2H₂O", el: "O", from: -1, to: -2, species: "H₂O₂", oxidised: "I⁻", oa: "H₂O₂", others: ["H⁺", "I₂"] },
  { eq: "Zn + Cu²⁺ → Zn²⁺ + Cu", el: "Cu", from: 2, to: 0, species: "Cu²⁺", oxidised: "Zn", oa: "Cu²⁺", others: ["Zn²⁺", "Cu"] },
  { eq: "SO₂ + Br₂ + 2H₂O → H₂SO₄ + 2HBr", el: "Br", from: 0, to: -1, species: "Br₂", oxidised: "SO₂", oa: "Br₂", others: ["H₂O", "HBr"] },
  { eq: "8HI + H₂SO₄ → 4I₂ + H₂S + 4H₂O", el: "S", from: 6, to: -2, species: "H₂SO₄", oxidised: "HI", oa: "H₂SO₄", others: ["I₂", "H₂S"] },
  { eq: "2HBr + H₂SO₄ → Br₂ + SO₂ + 2H₂O", el: "S", from: 6, to: 4, species: "H₂SO₄", oxidised: "HBr", oa: "H₂SO₄", others: ["Br₂", "SO₂"] },
  { eq: "Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O", el: "N", from: 5, to: 4, species: "HNO₃", oxidised: "Cu", oa: "HNO₃", others: ["NO₂", "H₂O"] },
  { eq: "2Al + Fe₂O₃ → Al₂O₃ + 2Fe", el: "Fe", from: 3, to: 0, species: "Fe₂O₃", oxidised: "Al", oa: "Fe₂O₃", others: ["Al₂O₃", "Fe"] },
  { eq: "2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂", el: "Fe", from: 3, to: 2, species: "Fe³⁺", oxidised: "I⁻", oa: "Fe³⁺", others: ["Fe²⁺", "I₂"] }
];
const NOT_REDOX: Array<[string, string]> = [
  ["2CrO₄²⁻ + 2H⁺ → Cr₂O₇²⁻ + H₂O", "Cr stays +6 throughout: no oxidation number changes."],
  ["NaCl + H₂SO₄ → NaHSO₄ + HCl", "Every element keeps its oxidation number: this is an acid–base reaction."],
  ["CaCO₃ → CaO + CO₂", "Ca stays +2, C +4 and O −2: no change."],
  ["AgNO₃ + NaCl → AgCl + NaNO₃", "A precipitation: every element keeps its oxidation number."],
  ["HCl + NaOH → NaCl + H₂O", "Neutralisation: no oxidation numbers change."],
  ["MgO + 2HCl → MgCl₂ + H₂O", "Mg stays +2 and Cl −1: not redox."]
];
const ROLE_TRAPS = (r: Ox): Array<[string, string]> => [[r.oxidised, `${r.oxidised} is oxidised, so it is the reducing agent.`], ...r.others.filter((s) => s !== r.oa && s !== r.oxidised).slice(0, 2).map((s) => [s, `${s} is a product (or a spectator), not the oxidising agent.`] as [string, string])];

type RC1 = { a: number; b: number; r: number; avg: number; nr: number; redox: number[] };

export const rc1: Pattern<RC1> = {
  pick(rng) {
    return { a: rng.int(0, ON_SIMPLE.length - 1), b: rng.int(0, ON_SIMPLE.length - 1), r: rng.int(0, OX_RX.length - 1), avg: rng.int(0, ON_AVG.length - 1), nr: rng.int(0, NOT_REDOX.length - 1), redox: rng.shuffle(OX_RX.map((_, i) => i)) };
  },
  accept(p) {
    return p.a !== p.b && ON_SIMPLE[p.a][1] !== ON_SIMPLE[p.b][1];
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const one = ([sp, el, on, trap]: (typeof ON_SIMPLE)[number], id: string, label: string) => calc(id, label, `Give the oxidation number of ${el} in ${sp}.`, { label: "Oxidation number:", answer: plain(on), errors: trap ? perr(on, [[on === -1 ? -2 : -on, trap]]) : [] }, 1, [`B1 ${sgn(on)}`], `Fix the known oxidation numbers (O −2 except in peroxides and with F, H +1 except in metal hydrides, F −1) and make the total equal the charge: ${el} is ${sgn(on)} in ${sp}.`);
      return { stem: "This question is about oxidation numbers.", parts: [one(ON_SIMPLE[p.a], "a", "(a)"), one(ON_SIMPLE[p.b], "b", "(b)")] };
    }
    if (difficulty === "medium") {
      const r = OX_RX[p.r];
      return {
        stem: `Consider the reaction: ${r.eq}`,
        parts: [
          { id: "a", label: "(a)", stem: `Give the oxidation number of ${r.el} before and after the reaction.`, boxes: [onBox("w", `In ${r.species}:`, r.from), onBox("x", `After the reaction:`, r.to)], rule: { kind: "each", marks: { w: 1, x: 1 } }, markScheme: [`B1 ${sgn(r.from)} in ${r.species}`, `B1 ${sgn(r.to)} after`], explanation: `${r.el} goes from ${sgn(r.from)} to ${sgn(r.to)}: its oxidation number ${r.to < r.from ? "falls, so it is reduced" : "rises, so it is oxidised"}.` },
          pickEquation("b", "(b)", "Which species is the oxidising agent?", r.oa, ROLE_TRAPS(r), `The oxidising agent is reduced: ${r.oa}, whose ${r.el} goes from ${sgn(r.from)} to ${sgn(r.to)}. It oxidises ${r.oxidised}.`)
        ]
      };
    }
    const [sp, el, on, working] = ON_AVG[p.avg];
    const redox = p.redox.slice(0, 3).map((i) => [OX_RX[i].eq, `${OX_RX[i].el} changes from ${sgn(OX_RX[i].from)} to ${sgn(OX_RX[i].to)}, so it is redox.`] as [string, string]);
    return {
      stem: "This question is about oxidation numbers.",
      parts: [
        calc("a", "(a)", `Give the oxidation number of ${el} in ${sp}. Give a decimal if it isn't a whole number.`, { label: "Oxidation number:", answer: plain(on), errors: [] }, 1, [`B1 ${sgn(on)}`], `${working}.${Number.isInteger(on) ? "" : " An average oxidation number need not be a whole number."}`),
        pickEquation("b", "(b)", "Which of these is NOT a redox reaction?", NOT_REDOX[p.nr][0], redox, NOT_REDOX[p.nr][1])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RC2 · Disproportionation
// ---------------------------------------------------------------------------

type Dis = { eq: string; el: string; start: string; from: number; a: [string, number]; b: [string, number]; hard?: boolean };
const DIS: Dis[] = [
  { eq: "Cl₂ + H₂O → HCl + HClO", el: "Cl", start: "Cl₂", from: 0, a: ["HCl", -1], b: ["HClO", 1] },
  { eq: "Cl₂ + 2NaOH → NaCl + NaClO + H₂O", el: "Cl", start: "Cl₂", from: 0, a: ["NaCl", -1], b: ["NaClO", 1] },
  { eq: "Br₂ + 2OH⁻ → Br⁻ + BrO⁻ + H₂O", el: "Br", start: "Br₂", from: 0, a: ["Br⁻", -1], b: ["BrO⁻", 1] },
  { eq: "2Cu⁺ → Cu + Cu²⁺", el: "Cu", start: "Cu⁺", from: 1, a: ["Cu", 0], b: ["Cu²⁺", 2] },
  { eq: "Cu₂O + H₂SO₄ → Cu + CuSO₄ + H₂O", el: "Cu", start: "Cu₂O", from: 1, a: ["Cu", 0], b: ["CuSO₄", 2] },
  { eq: "3Cl₂ + 6NaOH → 5NaCl + NaClO₃ + 3H₂O", el: "Cl", start: "Cl₂", from: 0, a: ["NaCl", -1], b: ["NaClO₃", 5], hard: true },
  { eq: "3ClO⁻ → 2Cl⁻ + ClO₃⁻", el: "Cl", start: "ClO⁻", from: 1, a: ["Cl⁻", -1], b: ["ClO₃⁻", 5], hard: true },
  { eq: "2H₂O₂ → 2H₂O + O₂", el: "O", start: "H₂O₂", from: -1, a: ["H₂O", -2], b: ["O₂", 0], hard: true },
  { eq: "4KClO₃ → 3KClO₄ + KCl", el: "Cl", start: "KClO₃", from: 5, a: ["KCl", -1], b: ["KClO₄", 7], hard: true },
  { eq: "3IO⁻ → 2I⁻ + IO₃⁻", el: "I", start: "IO⁻", from: 1, a: ["I⁻", -1], b: ["IO₃⁻", 5], hard: true },
  { eq: "2NO₂ + H₂O → HNO₃ + HNO₂", el: "N", start: "NO₂", from: 4, a: ["HNO₂", 3], b: ["HNO₃", 5], hard: true },
  { eq: "3BrO⁻ → 2Br⁻ + BrO₃⁻", el: "Br", start: "BrO⁻", from: 1, a: ["Br⁻", -1], b: ["BrO₃⁻", 5], hard: true }
];
const NOT_DIS: Array<[string, string]> = [
  ["2Fe²⁺ + Cl₂ → 2Fe³⁺ + 2Cl⁻", "Two different elements change: Fe is oxidised and Cl is reduced."],
  ["Zn + Cu²⁺ → Zn²⁺ + Cu", "Zinc is oxidised and copper reduced: two different elements."],
  ["Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂", "Chlorine is reduced and bromine oxidised: two different elements."],
  ["2Mg + O₂ → 2MgO", "Magnesium is oxidised and oxygen reduced."],
  ["CaCO₃ → CaO + CO₂", "No oxidation numbers change: it isn't redox at all."],
  ["2Na + 2H₂O → 2NaOH + H₂", "Sodium is oxidised and hydrogen reduced: two different elements."]
];
const TERM: Point[] = [{ id: "both", text: "The same element is both oxidised and reduced", accept: [["oxidi*|increase*|goes up|rises", "reduc*|decrease*|goes down|falls"]] }];

type RC2 = { d: number; h: number; wrong: number[]; v: number };

export const rc2: Pattern<RC2> = {
  pick(rng) {
    return { d: rng.int(0, DIS.length - 1), h: rng.int(5, DIS.length - 1), wrong: rng.shuffle(NOT_DIS.map((_, i) => i)), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const D = DIS[p.d];
      return { stem: "Disproportionation is a reaction in which the same element is both oxidised and reduced.", parts: [pickEquation("a", "(a)", "Which reaction is disproportionation?", D.eq, p.wrong.slice(0, 3).map((i) => NOT_DIS[i]), `In ${D.eq}, ${D.el} starts at ${sgn(D.from)} in ${D.start} and ends at ${sgn(D.a[1])} in ${D.a[0]} and ${sgn(D.b[1])} in ${D.b[0]}: the same element is both reduced and oxidised.`)] };
    }
    const D = difficulty === "medium" ? DIS[p.d] : DIS[p.h];
    const twoMark: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Give the oxidation number of ${D.el} in ${D.start}.`,
      boxes: [onBox("w", "Oxidation number:", D.from)],
      rule: { kind: "all", marks: 1 },
      markScheme: [`M1 ${sgn(D.from)} in ${D.start}`],
      explanation: `${D.el} is ${sgn(D.from)} in ${D.start}.`
    };
    const products: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Give the oxidation number of ${D.el} in each product.`,
      boxes: [onBox("x", `${D.a[0]}:`, D.a[1]), onBox("y", `${D.b[0]}:`, D.b[1])],
      rule: { kind: "all", marks: 1 },
      markScheme: [`M1 ${sgn(D.a[1])} in ${D.a[0]} and ${sgn(D.b[1])} in ${D.b[0]} (both needed)`],
      explanation: `${D.el} is ${sgn(D.a[1])} in ${D.a[0]} and ${sgn(D.b[1])} in ${D.b[0]}.`
    };
    const why = explain("c", "(c)", `Use your answers to explain why this reaction is disproportionation.`, TERM, 1, "The same element is both oxidised and reduced.");
    why.explanation = `${D.el} goes from ${sgn(D.from)} up to ${sgn(D.b[1])} (oxidised) and down to ${sgn(D.a[1])} (reduced): the same element is both oxidised and reduced.`;
    const extra: QuestionPart[] = difficulty === "medium"
      ? [pickOne("d", "(d)", p.v === 0 ? `In this reaction, which change happens to ${D.el} in ${D.b[0]}?` : `In this reaction, which change happens to ${D.el} in ${D.a[0]}?`, p.v === 0 ? "it has been oxidised" : "it has been reduced", [[p.v === 0 ? "it has been reduced" : "it has been oxidised", p.v === 0 ? `The oxidation number rose from ${sgn(D.from)} to ${sgn(D.b[1])}: oxidation.` : `The oxidation number fell from ${sgn(D.from)} to ${sgn(D.a[1])}: reduction.`], ["neither: its oxidation number is unchanged", "The oxidation number changed."]], p.v === 0 ? `${sgn(D.from)} → ${sgn(D.b[1])}: an increase, so oxidation.` : `${sgn(D.from)} → ${sgn(D.a[1])}: a decrease, so reduction.`)]
      : difficulty === "hard" && D.el === "Cl" && D.start === "Cl₂"
      ? [pickOne("d", "(d)", "Under which conditions does chlorine react with sodium hydroxide to form chlorate(V) ions?", "hot, concentrated alkali", [["cold, dilute alkali", "Cold dilute alkali gives chlorate(I), ClO⁻."], ["room temperature, with a catalyst", "No catalyst is needed: heat the concentrated alkali."], ["in the dark, with acid present", "Chlorate(V) forms with hot concentrated alkali."]], "Cold dilute NaOH gives NaCl + NaClO (chlorate(I)); hot concentrated NaOH gives NaCl + NaClO₃ (chlorate(V)).")]
      : [];
    return { stem: `Consider the reaction: ${D.eq}`, parts: [twoMark, products, why, ...extra] };
  }
};

// ---------------------------------------------------------------------------
// RC3 · Half-equations
// ---------------------------------------------------------------------------

type T = [number, string]; // coefficient, formula as the engine reads it
type Half = { name: string; left: T[]; right: T[]; e: number; acid?: boolean; words: string };
// Reductions, electrons on the left.
const RED: Half[] = [
  { name: "MnO4", words: "manganate(VII) ions, MnO₄⁻, are reduced to Mn²⁺ ions in acid", left: [[1, "MnO4-"], [8, "H+"]], right: [[1, "Mn 2+"], [4, "H2O"]], e: 5, acid: true },
  { name: "Cr2O7", words: "dichromate(VI) ions, Cr₂O₇²⁻, are reduced to Cr³⁺ ions in acid", left: [[1, "Cr2O7 2-"], [14, "H+"]], right: [[2, "Cr 3+"], [7, "H2O"]], e: 6, acid: true },
  { name: "Cl2", words: "chlorine is reduced to chloride ions", left: [[1, "Cl2"]], right: [[2, "Cl-"]], e: 2 },
  { name: "Br2", words: "bromine is reduced to bromide ions", left: [[1, "Br2"]], right: [[2, "Br-"]], e: 2 },
  { name: "I2", words: "iodine is reduced to iodide ions", left: [[1, "I2"]], right: [[2, "I-"]], e: 2 },
  { name: "Fe3", words: "iron(III) ions are reduced to iron(II) ions", left: [[1, "Fe 3+"]], right: [[1, "Fe 2+"]], e: 1 },
  { name: "H2O2", words: "hydrogen peroxide is reduced to water in acid", left: [[1, "H2O2"], [2, "H+"]], right: [[2, "H2O"]], e: 2, acid: true },
  { name: "SO4", words: "sulfate ions are reduced to sulfur dioxide in acid", left: [[1, "SO4 2-"], [4, "H+"]], right: [[1, "SO2"], [2, "H2O"]], e: 2, acid: true },
  { name: "SO4H2S", words: "sulfate ions are reduced to hydrogen sulfide in acid", left: [[1, "SO4 2-"], [10, "H+"]], right: [[1, "H2S"], [4, "H2O"]], e: 8, acid: true },
  { name: "NO3", words: "nitrate ions are reduced to nitrogen dioxide in acid", left: [[1, "NO3-"], [2, "H+"]], right: [[1, "NO2"], [1, "H2O"]], e: 1, acid: true },
  { name: "IO3", words: "iodate(V) ions, IO₃⁻, are reduced to iodine in acid", left: [[2, "IO3-"], [12, "H+"]], right: [[1, "I2"], [6, "H2O"]], e: 10, acid: true },
  { name: "O2", words: "oxygen is reduced to water in acid", left: [[1, "O2"], [4, "H+"]], right: [[2, "H2O"]], e: 4, acid: true },
  { name: "ClO", words: "chlorate(I) ions, ClO⁻, are reduced to chloride ions in acid", left: [[1, "ClO-"], [2, "H+"]], right: [[1, "Cl-"], [1, "H2O"]], e: 2, acid: true },
  { name: "Cu2", words: "copper(II) ions are reduced to copper", left: [[1, "Cu 2+"]], right: [[1, "Cu"]], e: 2 },
  { name: "S4O6", words: "tetrathionate ions, S₄O₆²⁻, are reduced to thiosulfate ions, S₂O₃²⁻", left: [[1, "S4O6 2-"]], right: [[2, "S2O3 2-"]], e: 2 }
];
// Oxidations, electrons on the right.
const OXI: Half[] = [
  { name: "Fe2", words: "iron(II) ions are oxidised to iron(III) ions", left: [[1, "Fe 2+"]], right: [[1, "Fe 3+"]], e: 1 },
  { name: "I-", words: "iodide ions are oxidised to iodine", left: [[2, "I-"]], right: [[1, "I2"]], e: 2 },
  { name: "Br-", words: "bromide ions are oxidised to bromine", left: [[2, "Br-"]], right: [[1, "Br2"]], e: 2 },
  { name: "Zn", words: "zinc is oxidised to zinc ions", left: [[1, "Zn"]], right: [[1, "Zn 2+"]], e: 2 },
  { name: "SO2", words: "sulfur dioxide is oxidised to sulfate ions in water", left: [[1, "SO2"], [2, "H2O"]], right: [[1, "SO4 2-"], [4, "H+"]], e: 2, acid: true },
  { name: "C2O4", words: "ethanedioate ions, C₂O₄²⁻, are oxidised to carbon dioxide", left: [[1, "C2O4 2-"]], right: [[2, "CO2"]], e: 2 },
  { name: "S2O3", words: "thiosulfate ions are oxidised to tetrathionate ions", left: [[2, "S2O3 2-"]], right: [[1, "S4O6 2-"]], e: 2 },
  { name: "Mg", words: "magnesium is oxidised to magnesium ions", left: [[1, "Mg"]], right: [[1, "Mg 2+"]], e: 2 }
];
const SIMPLE_RED = RED.filter((h) => !h.acid);
const ACID_RED = RED.filter((h) => h.acid);
const SIMPLE_OXI = OXI.filter((h) => !h.acid);
const terms = (list: T[]): ChemTerm[] => list.map(([c, fo]) => ({ formula: fo, ...(c !== 1 ? { coefficient: c } : {}) }));
const show = (list: T[]) => list.map(([c, fo]) => `${c === 1 ? "" : c}${prettyFormula(fo)}`).join(" + ");
const eTerm = (n: number) => `${n === 1 ? "" : n}e⁻`;
const halfText = (h: Half, red: boolean) => (red ? `${show(h.left)} + ${eTerm(h.e)} → ${show(h.right)}` : `${show(h.left)} → ${show(h.right)} + ${eTerm(h.e)}`);
const halfSpec = (h: Half, red: boolean): ChemEquationSpec => {
  const e: ChemTerm = { formula: "e-", ...(h.e !== 1 ? { coefficient: h.e } : {}) };
  return { type: "chem-equation", reactants: red ? [...terms(h.left), e] : terms(h.left), products: red ? terms(h.right) : [...terms(h.right), e], items: ["equation"] };
};
const halfPart = (id: string, label: string, h: Half, red: boolean): QuestionPart => ({
  id,
  label,
  stem: `Write the half-equation for the change in which ${h.words}. State symbols are not required.`,
  boxes: [{ id: "eq", label: "Half-equation:", answer: halfSpec(h, red) }],
  rule: { kind: "all", marks: 1 },
  markScheme: [`B1 ${halfText(h, red)} (multiples allowed)`],
  explanation: `${halfText(h, red)}. Balance the element that changes, then O with H₂O, then H with H⁺, then the charge with electrons.`
});

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
function combine(red: Half, oxi: Half): { left: T[]; right: T[]; text: string; k1: number; k2: number } {
  const L = (red.e * oxi.e) / gcd(red.e, oxi.e);
  const k1 = L / red.e;
  const k2 = L / oxi.e;
  const net = new Map<string, number>();
  const add = (list: T[], k: number, sign: number) => list.forEach(([c, fo]) => net.set(fo, (net.get(fo) ?? 0) + sign * c * k));
  add(red.left, k1, -1);
  add(red.right, k1, 1);
  add(oxi.left, k2, -1);
  add(oxi.right, k2, 1);
  const left: T[] = [];
  const right: T[] = [];
  for (const [fo, n] of net) if (n < 0) left.push([-n, fo]);
  else if (n > 0) right.push([n, fo]);
  return { left, right, text: `${show(left)} → ${show(right)}`, k1, k2 };
}

type RC3 = { r: number; o: number; ar: number; red: number };

export const rc3: Pattern<RC3> = {
  pick(rng) {
    return { r: rng.int(0, RED.length - 1), o: rng.int(0, OXI.length - 1), ar: rng.int(0, ACID_RED.length - 1), red: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return true;
    const R = ACID_RED[p.ar];
    const O = OXI[p.o];
    const shared = [...R.left, ...R.right].some(([, f]) => [...O.left, ...O.right].some(([, g]) => g === f && f !== "H+" && f !== "H2O"));
    return !shared;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const red = p.red === 0;
      const h = red ? RED[p.r] : OXI[p.o];
      const shown = red ? `${show(h.left)} + \\(n\\)e⁻ → ${show(h.right)}` : `${show(h.left)} → ${show(h.right)} + \\(n\\)e⁻`;
      return {
        stem: `A half-equation is shown: ${shown}`,
        parts: [
          calc("a", "(a)", "Give the value of \\(n\\).", { label: "\\(n\\) =", answer: plain(h.e), errors: [] }, 1, [`B1 ${h.e}`], `The electrons balance the charge: ${halfText(h, red)}.`),
          pickOne("b", "(b)", "Is this an oxidation or a reduction?", red ? "reduction" : "oxidation", [[red ? "oxidation" : "reduction", red ? "Electrons are gained (on the left), so it is reduction." : "Electrons are lost (on the right), so it is oxidation."], ["neither", "Electrons are transferred, so it is a redox half-equation."]], red ? "Electrons are gained: reduction (OIL RIG)." : "Electrons are lost: oxidation (OIL RIG).")
        ]
      };
    }
    if (difficulty === "medium") {
      const red = p.red === 0;
      const h = red ? SIMPLE_RED[p.r % SIMPLE_RED.length] : SIMPLE_OXI[p.o % SIMPLE_OXI.length];
      const other = red ? SIMPLE_OXI[p.o % SIMPLE_OXI.length] : SIMPLE_RED[p.r % SIMPLE_RED.length];
      return {
        stem: "This question is about half-equations.",
        parts: [halfPart("a", "(a)", h, red), halfPart("b", "(b)", other, !red)]
      };
    }
    const R = ACID_RED[p.ar];
    const O = OXI[p.o];
    const c = combine(R, O);
    const overall: ChemEquationSpec = { type: "chem-equation", reactants: terms(c.left), products: terms(c.right), items: ["formulae", "balance"] };
    return {
      stem: `An oxidising agent reacts in acid solution: ${R.words}. It oxidises a solution in which ${O.words}.`,
      parts: [
        halfPart("a", "(a)", R, true),
        {
          id: "b",
          label: "(b)",
          stem: `The half-equation for the other change is: ${halfText(O, false)}. Combine the two half-equations to give the overall ionic equation. State symbols are not required.`,
          boxes: [{ id: "eq", label: "Overall equation:", answer: overall }],
          rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
          markScheme: [`M1 correct species (no electrons left in the equation)`, `A1 balanced: ${c.text}`],
          explanation: `Multiply the reduction by ${c.k1} and the oxidation by ${c.k2} so both transfer ${R.e * c.k1} electrons, add them and cancel species on both sides (H⁺, H₂O): ${c.text}.`
        }
      ]
    };
  }
};
