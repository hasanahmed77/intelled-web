// Crude oil, fuels and cracking (pattern catalogue: content/chemistry/analysis/patterns/crude-oil-and-fuels.md).
// Spec 4B and 4C, both papers.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { equationSpec, equationText, type Reaction } from "./equations";
import { explain, matchUp, pickOne, tickOne, type Pattern, type Point } from "./common";

const sub = (f: string) => f.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

// ---------------------------------------------------------------------------
// CO1 · Fractional distillation and fractions
// ---------------------------------------------------------------------------

const FRACTIONS: Array<[string, string]> = [
  ["refinery gases", "bottled gas for heating and cooking"],
  ["gasoline", "petrol for cars"],
  ["kerosene", "fuel for aircraft"],
  ["diesel", "fuel for lorries and trains"],
  ["fuel oil", "fuel for ships and power stations"],
  ["bitumen", "surfacing roads and roofs"]
];
const TRENDS: Array<[string, string]> = [
  ["boiling point", "increases"], ["viscosity (how thick it is)", "increases"], ["colour (how dark it is)", "increases"],
  ["how easily it ignites", "decreases"], ["number of carbon atoms in the molecules", "increases"], ["how volatile it is", "decreases"]
];
export const DISTIL: Point[] = [
  { id: "vapour", text: "Crude oil is heated so that it vaporises (turns to gas)", accept: [["heat*|boil*|vapori*|evaporat*", "crude oil|oil|it|vapour|gas"]] },
  { id: "gradient", text: "The column is hot at the bottom and cooler at the top", accept: [["hot*|warm*", "bottom|base"], ["cool*|cold*", "top"], ["temperature gradient|gradient"]], reject: [["hotter at the top|cooler at the bottom|cold at the bottom|hot at the top"]] },
  { id: "condense", text: "The vapours rise and condense at different heights, depending on their boiling points", accept: [["condens*|liquefy|turn* back into liquid|turn* to liquid", "different|height*|level*|boiling point*|when|where|reach"]], reject: [["cracking|cracked|react*"]] },
  { id: "top", text: "Fractions with low boiling points (small molecules) are collected near the top", accept: [["low|lower|small*|short*", "top|higher up|rise further|go higher|near the top"], ["high|higher|large*|long*", "bottom|lower down|near the bottom"]], reject: [["low boiling points at the bottom|high boiling points at the top|small molecules at the bottom"]] }
];

type CO1 = { rows: number[]; t: number[] };

export const co1: Pattern<CO1> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), t: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4) };
  },
  accept(p) {
    return new Set(p.t.map((k) => TRENDS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const spare = FRACTIONS.find((_, i) => !p.rows.includes(i))!;
    const uses = matchUp("a", "(a)", "Draw a line from each fraction to one of its uses.", p.rows.map((k) => FRACTIONS[k]), 2, FRACTIONS.map(([f, u]) => `${f}: ${u}`).join("; ") + ".", [spare[1]]);
    const trends = tickOne("b", "(b)", "Going from refinery gases towards bitumen, tick one box in each row to show how the property changes.", ["increases", "decreases"], p.t.map((k) => TRENDS[k]), 2, "Towards bitumen the molecules get bigger: boiling point, viscosity and darkness increase; they ignite less easily and are less volatile.");
    if (difficulty === "easy") return { stem: "Crude oil is separated into fractions by fractional distillation.", parts: [uses, pickOne("b", "(b)", "What is crude oil?", "a mixture of hydrocarbons", [["a single compound", "Crude oil contains many different hydrocarbons."], ["a mixture of alcohols", "Crude oil is mostly hydrocarbons."], ["an element", "Crude oil is a mixture of compounds."]], "Crude oil is a mixture of hydrocarbons, mostly alkanes.")] };
    if (difficulty === "medium") return { stem: "Crude oil is separated into fractions by fractional distillation.", parts: [uses, trends] };
    return { stem: "Crude oil is separated into fractions by fractional distillation.", parts: [explain("a", "(a)", "Describe how crude oil is separated into fractions in a fractionating column.", DISTIL, 3, "Crude oil is heated to vaporise it; the column is hot at the bottom and cooler at the top; the vapours rise and condense at different heights according to their boiling points, with small, low-boiling molecules collected near the top."), trends] };
  }
};

// ---------------------------------------------------------------------------
// CO2 · Combustion and pollution
// ---------------------------------------------------------------------------

const BURNS: Reaction[] = [
  { words: "Methane burns completely.", left: [[1, "CH4", "g", ""], [2, "O2", "g", ""]], right: [[1, "CO2", "g", ""], [2, "H2O", "l", ""]] },
  { words: "Ethane burns completely.", left: [[2, "C2H6", "g", ""], [7, "O2", "g", ""]], right: [[4, "CO2", "g", ""], [6, "H2O", "l", ""]] },
  { words: "Propane burns completely.", left: [[1, "C3H8", "g", ""], [5, "O2", "g", ""]], right: [[3, "CO2", "g", ""], [4, "H2O", "l", ""]] },
  { words: "Butane burns completely.", left: [[2, "C4H10", "g", ""], [13, "O2", "g", ""]], right: [[8, "CO2", "g", ""], [10, "H2O", "l", ""]] },
  { words: "Pentane burns completely.", left: [[1, "C5H12", "l", ""], [8, "O2", "g", ""]], right: [[5, "CO2", "g", ""], [6, "H2O", "l", ""]] },
  { words: "Methane burns in a limited supply of oxygen, forming carbon monoxide.", left: [[2, "CH4", "g", ""], [3, "O2", "g", ""]], right: [[2, "CO", "g", ""], [4, "H2O", "l", ""]] }
];
const NAMES = ["methane", "ethane", "propane", "butane", "pentane", "methane"];
export const CO_TOXIC: Point[] = [
  { id: "haemoglobin", text: "Carbon monoxide combines with haemoglobin in red blood cells", accept: [["haemoglobin|hemoglobin|red blood cell*|blood"]], reject: [["reacts with the lungs|damages the lungs|lungs"]] },
  { id: "oxygen", text: "so the blood carries less oxygen around the body", accept: [["oxygen", "less|reduc*|cannot|can't|cant|stop*|prevent*|lower|not carry|unable|decreas*"]] }
];
export const ACID_RAIN: Point[] = [
  { id: "sulfur", text: "Sulfur impurities in the fuel burn to form sulfur dioxide", accept: [["sulfur|sulphur|so2|so₂"]] },
  { id: "nox", text: "Nitrogen and oxygen from the air react at the high temperature in engines to form nitrogen oxides", accept: [["nitrogen|nox|no2|no₂|nitrogen oxide*", "air|high temperature*|engine*|hot|oxygen|spark"]], reject: [["nitrogen in the fuel|nitrogen impurit*"]] },
  { id: "dissolve", text: "These gases dissolve in rain water to form acid rain", accept: [["dissolve*|react* with water|react* with rain|mix* with rain|in rain|rain water|rainwater|clouds", "acid*"]] }
];

type CO2 = { b: number; v: number; w: number };

export const co2: Pattern<CO2> = {
  pick(rng) {
    return { b: rng.int(0, BURNS.length - 1), v: rng.int(0, 2), w: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const R = BURNS[p.b];
    const name = NAMES[p.b];
    const products = [
      pickOne("a", "(a)", "Which products form when a hydrocarbon burns completely?", "carbon dioxide and water", [["carbon monoxide and water", "Carbon monoxide forms when there isn't enough oxygen."], ["carbon and hydrogen", "Burning adds oxygen to both elements."], ["carbon dioxide and hydrogen", "The hydrogen in the fuel forms water."]], "Complete combustion: carbon dioxide and water."),
      pickOne("a", "(a)", "Which substances can form when a hydrocarbon burns in a limited supply of oxygen?", "carbon monoxide and carbon (soot)", [["carbon dioxide only", "With too little oxygen, carbon monoxide and soot form."], ["hydrogen and oxygen", "The hydrogen still forms water."], ["sulfur dioxide", "That comes from sulfur impurities, whatever the oxygen supply."]], "Incomplete combustion gives carbon monoxide and carbon (soot), as well as water."),
      pickOne("a", "(a)", "Why is carbon monoxide especially dangerous?", "it is toxic and has no colour or smell", [["it causes acid rain", "Sulfur dioxide and nitrogen oxides cause acid rain."], ["it is a greenhouse gas that destroys ozone", "Its danger is that it is toxic and can't be seen or smelt."], ["it is explosive in air", "Its danger is that it is poisonous and undetectable without a detector."]], "Carbon monoxide is toxic, colourless and odourless.")
    ][p.v];
    if (difficulty === "easy") return { stem: "Hydrocarbon fuels release energy when they burn.", parts: [products, pickOne("b", "(b)", "Which gas causes acid rain?", "sulfur dioxide", [["carbon dioxide", "Carbon dioxide is a greenhouse gas; acid rain comes mainly from sulfur dioxide and nitrogen oxides."], ["carbon monoxide", "Carbon monoxide is toxic but does not cause acid rain."], ["methane", "Methane is a greenhouse gas."]], "Sulfur dioxide and nitrogen oxides dissolve in rain water to make it acidic.")] };
    const tox = explain("b", "(b)", "Explain why carbon monoxide is toxic.", CO_TOXIC, 2, "Carbon monoxide combines with haemoglobin in the blood, so the blood can carry less oxygen around the body.");
    const rain = explain("b", "(b)", "Explain how burning fuels in car engines can cause acid rain.", ACID_RAIN, 3, "Sulfur impurities burn to sulfur dioxide; at the high temperature in engines nitrogen and oxygen from the air react to form nitrogen oxides; these gases dissolve in rain water to form acids.");
    if (difficulty === "medium") return { stem: "Hydrocarbon fuels release energy when they burn.", parts: [products, p.b % 2 === 0 ? tox : { ...rain, markScheme: rain.markScheme }] };
    const eq: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: p.b === 5 ? "Write the balanced equation for the incomplete combustion of methane to form carbon monoxide and water." : `Write the balanced equation for the complete combustion of ${name}, ${sub(R.left[0][1])}.`,
      boxes: [{ id: "eq", label: "Equation:", answer: equationSpec(R, ["formulae", "balance"], false) }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["M1 correct formulae", "M2 balanced (multiples and fractions such as ½ allowed)", equationText(R, false)],
      explanation: `${equationText(R, false)}.`
    };
    return { stem: "Hydrocarbon fuels release energy when they burn.", parts: [eq, p.w === 0 ? tox : rain, { ...products, id: "c", label: "(c)" }] };
  }
};

// ---------------------------------------------------------------------------
// CO3 · Cracking
// ---------------------------------------------------------------------------

export const WHY_CRACK: Point[] = [
  { id: "demand", text: "There is more demand for short-chain fractions such as petrol than crude oil supplies", accept: [["demand|need*|want*|useful|more useful|popular", "short*|small*|petrol|gasoline|fuel*"], ["supply|supplies", "demand"]], reject: [["less demand for petrol|less demand for short"]] },
  { id: "excess", text: "Long-chain fractions are produced in excess (more than is needed)", accept: [["long*|large*|heavy|big*", "excess|too much|more than needed|less useful|less demand|not needed|surplus|not as useful|less in demand"]] },
  { id: "alkenes", text: "It also makes alkenes for making polymers", accept: [["alkene*|ethene", "polymer*|plastic*|useful|chemicals|make"]] }
];

type CO3 = { n: number; m: number; miss: number; v: number };

export const co3: Pattern<CO3> = {
  pick(rng) {
    const n = rng.int(8, 16);
    return { n, m: n - rng.int(2, 4), miss: rng.int(0, 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const big = `C${p.n}H${2 * p.n + 2}`;
    const alkane = `C${p.m}H${2 * p.m + 2}`;
    const k = p.n - p.m;
    const alkene = `C${k}H${2 * k}`;
    const conditions = pickOne("a", "(a)", "Which conditions are used to crack long-chain alkanes?", "a silica or alumina catalyst at about 600–700 °C", [["a nickel catalyst at 150 °C", "That is used to add hydrogen to alkenes."], ["UV light at room temperature", "UV light is used for substitution with halogens."], ["yeast at 35 °C", "That is fermentation."]], "Cracking: hot silica or alumina catalyst at 600–700 °C.");
    const productsKind = pickOne("b", "(b)", "What does cracking produce?", "shorter-chain alkanes and alkenes", [["longer-chain alkanes", "Cracking breaks long molecules into shorter ones."], ["alcohols and water", "Cracking produces hydrocarbons only."], ["carbon dioxide and water", "That is combustion."]], "Cracking breaks long alkanes into shorter alkanes and alkenes.");
    if (difficulty === "easy") return { stem: "Long-chain alkanes are cracked.", parts: [conditions, productsKind] };
    const missing = p.miss === 0 ? alkene : alkane;
    const shown = p.miss === 0 ? `\\(\\mathrm{${big.replace(/(\d+)/g, "_{$1}").replace("C_", "C_")}} \\rightarrow \\mathrm{${alkane.replace(/(\d+)/g, "_{$1}")}} + X\\)` : `\\(\\mathrm{${big.replace(/(\d+)/g, "_{$1}")}} \\rightarrow X + \\mathrm{${alkene.replace(/(\d+)/g, "_{$1}")}}\\)`;
    const complete: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Complete the cracking equation by giving the formula of X.\n${shown}`,
      boxes: [{ id: "f", label: "X:", answer: { type: "chem-formula", value: missing, match: "composition" } satisfies ChemFormulaSpec }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${sub(missing)}`],
      explanation: `Carbon and hydrogen atoms must balance: ${sub(big)} → ${sub(alkane)} + ${sub(alkene)}.`
    };
    const which = pickOne("b", "(b)", `Which substance is an alkene?`, alkene, [[alkane, "Its formula fits CnH2n+2: an alkane."], [big, "That is the long-chain alkane being cracked."]], `${sub(alkene)} fits the alkene general formula CnH2n.`);
    if (difficulty === "medium") return { stem: `A long-chain alkane, ${sub(big)}, is cracked.`, parts: [complete, p.v === 0 ? which : { ...conditions, id: "b", label: "(b)" }] };
    return { stem: `A long-chain alkane, ${sub(big)}, is cracked.`, parts: [complete, explain("b", "(b)", "Explain why oil refineries crack long-chain alkanes.", WHY_CRACK, 2, "Crude oil gives more long-chain fractions than are needed and fewer short-chain fractions (petrol) than are demanded; cracking converts one into the other and makes alkenes for polymers.")] };
  }
};
