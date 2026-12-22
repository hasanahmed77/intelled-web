// Polymers (pattern catalogue: content/chemistry/analysis/patterns/polymers.md).
// Spec 4I on both papers; 4J (C, condensation polymers) on Paper 2 only. Drawing repeat units waits for M-9.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { explain, pickOne, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// PO1 · Addition polymers
// ---------------------------------------------------------------------------

const MONOMERS = [
  { mono: "ethene", poly: "poly(ethene)", unit: "–CH₂–CH₂–", use: "plastic bags and bottles" },
  { mono: "propene", poly: "poly(propene)", unit: "–CH₂–CH(CH₃)–", use: "crates and ropes" },
  { mono: "chloroethene", poly: "poly(chloroethene)", unit: "–CH₂–CHCl–", use: "window frames and water pipes" },
  { mono: "tetrafluoroethene", poly: "poly(tetrafluoroethene)", unit: "–CF₂–CF₂–", use: "non-stick coatings for pans" },
  { mono: "styrene", poly: "poly(styrene)", unit: "–CH₂–CH(C₆H₅)–", use: "packaging and insulation" }
];

type PO1 = { m: number; v: number };
const plain = (u: string) => u.replace(/[₀-₉]/g, (d) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(d)));
/** A repeat unit as an option: plain digits (option ids drop subscripts), bracketed with n so it differs from the monomer. */
const unitOption = (u: string) => `[${plain(u)}]n`;

export const po1: Pattern<PO1> = {
  pick(rng) {
    return { m: rng.int(0, MONOMERS.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const M = MONOMERS[p.m];
    const others = MONOMERS.filter((_, i) => i !== p.m);
    const name = pickOne("a", "(a)", `Name the polymer made from ${M.mono}.`, M.poly, others.slice(0, 3).map((o) => [o.poly, `${o.poly} is made from ${o.mono}.`] as [string, string]), `Addition polymers are named poly(monomer): ${M.poly}.`);
    const kind = pickOne("b", "(b)", `What type of polymerisation makes ${M.poly}?`, "addition", [["condensation", "Condensation polymers lose a small molecule; addition polymers don't."], ["substitution", "Substitution replaces an atom; polymerisation joins molecules."], ["cracking", "Cracking breaks large molecules into smaller ones."]], `Many ${M.mono} molecules join through their C=C double bonds: addition polymerisation.`);
    if (difficulty === "easy") return { stem: "This question is about addition polymers.", parts: [name, p.v === 0 ? kind : pickOne("b", "(b)", "What feature must a monomer have to form an addition polymer?", "a C=C double bond", [["an –OH group", "Alcohols don't form addition polymers."], ["only single bonds", "Saturated molecules can't add to each other."], ["a metal atom", "Monomers for addition polymers are alkenes."]], "The monomer must be unsaturated, with a C=C double bond.")] };
    const monomer = pickOne("a", "(a)", `The repeat unit of a polymer is ${M.unit}. Name the monomer.`, M.mono, others.slice(0, 3).map((o) => [o.mono, `${o.mono} gives the repeat unit ${o.unit}.`] as [string, string]), `Put the double bond back between the two carbons of the repeat unit: ${M.mono}.`);
    const unit = pickOne("b", "(b)", `What is the repeat unit of ${M.poly}?`, unitOption(M.unit), [[plain(M.unit).replace(/^–(\S+?)–(\S+?)–$/, "$1=$2"), "That is the monomer: the double bond opens in the polymer."], ...others.slice(0, 2).map((o) => [unitOption(o.unit), `That is the repeat unit of ${o.poly}.`] as [string, string])], `The C=C opens and the carbons link to the next units: ${M.unit}.`);
    if (difficulty === "medium") return { stem: "This question is about addition polymers.", parts: [monomer, p.v === 2 ? { ...name, id: "b", label: "(b)", stem: `Name the polymer with the repeat unit ${M.unit}.` } : unit] };
    return { stem: `${M.poly[0].toUpperCase()}${M.poly.slice(1)} is used for ${M.use}.`, parts: [{ ...unit, id: "a", label: "(a)" }, { ...kind, id: "b", label: "(b)" }, { ...monomer, id: "c", label: "(c)", stem: `Name the monomer used to make it.` }] };
  }
};

// ---------------------------------------------------------------------------
// PO2 · Disposal problems
// ---------------------------------------------------------------------------

export const LANDFILL: Point[] = [
  { id: "biodeg", text: "Addition polymers are not biodegradable (they are inert), so they don't break down", accept: [["not|non|don't|dont|doesn't|do not|cannot|can't|won't|never", "biodegrad*|break down|decompos*|rot|decay*"], ["inert|unreactive"]] },
  { id: "space", text: "so they stay in landfill for a very long time, filling up the space", accept: [["landfill*|space|land|site*", "fill*|run* out|take* up|long time|hundreds|years|stay*|remain*|last*"], ["landfill*|space|land|site*", "fill*|run* out|take* up|long time|hundreds|years|stay*|remain*|last*", "not|non|don't|dont|doesn't|do not|cannot|can't|won't|never|no"]] }
];
export const BURNING: Point[] = [
  { id: "toxic", text: "Burning can release toxic gases (such as hydrogen chloride from PVC, or carbon monoxide)", accept: [["toxic|poison*|harmful|hydrogen chloride|hcl|carbon monoxide|dangerous", "gas*|fume*|smoke|release*|produce*|give*|form*"]] },
  { id: "co2", text: "and carbon dioxide, a greenhouse gas", accept: [["carbon dioxide|co2|co₂|greenhouse|global warming|climate"]] }
];

type PO2 = { v: number; rows: number[] };
const FACTS: Array<[string, string]> = [
  ["addition polymers are biodegradable", "false"],
  ["burning poly(chloroethene) can produce hydrogen chloride", "true"],
  ["addition polymers are unreactive, so they last a long time in landfill", "true"],
  ["burning polymers releases carbon dioxide", "true"],
  ["landfill sites never fill up because plastics break down quickly", "false"],
  ["addition polymers react quickly with water in the soil", "false"]
];

export const po2: Pattern<PO2> = {
  pick(rng) {
    return { v: rng.int(0, 1), rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Tick one box in each row to show whether the statement is true or false.", ["true", "false"], p.rows.map((k) => FACTS[k]), 2, "Addition polymers are inert and not biodegradable, so they last for years in landfill; burning them gives carbon dioxide and can give toxic gases such as hydrogen chloride.");
    const one = pickOne("b", "(b)", "Why are addition polymers a problem in landfill sites?", "they are not biodegradable", [["they are toxic to touch", "The problem is that they don't break down."], ["they dissolve in rain water", "They are insoluble and inert."], ["they react with the soil", "They are unreactive."]], "Addition polymers are inert, so microbes can't break them down: they last for many years.");
    if (difficulty === "easy") return { stem: "This question is about disposing of polymers.", parts: [table, one] };
    const land = explain("b", "(b)", "Explain why disposing of addition polymers in landfill is a problem.", LANDFILL, 2, "They are not biodegradable, so they stay in landfill for many years and fill it up.");
    const burn = explain("b", "(b)", "Give two problems with disposing of polymers by burning them.", BURNING, 2, "Toxic gases such as hydrogen chloride (from PVC) or carbon monoxide can form; carbon dioxide, a greenhouse gas, is released.");
    if (difficulty === "medium") return { stem: "This question is about disposing of polymers.", parts: [table, p.v === 0 ? land : burn] };
    return { stem: "This question is about disposing of polymers.", parts: [{ ...(p.v === 0 ? land : burn), id: "a", label: "(a)" }, { ...(p.v === 0 ? burn : land), id: "b", label: "(b)" }, { ...one, id: "c", label: "(c)" }] };
  }
};

// ---------------------------------------------------------------------------
// PO3 · Condensation polymers (C, Paper 2)
// ---------------------------------------------------------------------------

export const CONDENSE: Point[] = [
  { id: "two", text: "Two different monomers (a dicarboxylic acid and a diol), each with two functional groups", accept: [["dicarboxylic|diol|two functional groups|two different monomers|two groups|both ends|each end"]] },
  { id: "join", text: "react to form ester links, joining into a long chain", accept: [["ester*|join*|link*|bond*|chain"]] },
  { id: "water", text: "and a small molecule (water) is lost for each link", accept: [["water|h2o|h₂o|small molecule"]], reject: [["no water|no small molecule"]] }
];

type PO3 = { v: number; w: number };

export const po3: Pattern<PO3> = {
  pick(rng) {
    return { v: rng.int(0, 2), w: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const lost = pickOne("a", "(a)", "A polyester is made from a dicarboxylic acid and a diol. Which small molecule is also formed?", "water", [["hydrogen", "Each ester link forms with the loss of water."], ["carbon dioxide", "No carbon dioxide forms."], ["no other substance forms", "That is true of addition polymers, not condensation polymers."]], "Each ester link forms as –COOH and –OH join and lose a water molecule.");
    const compare = [
      pickOne("b", "(b)", "How is condensation polymerisation different from addition polymerisation?", "a small molecule is also formed", [["the monomers have C=C double bonds", "That is true of addition polymerisation."], ["only one type of monomer is used", "Polyesters use two different monomers."], ["the polymer is the only product", "That is true of addition polymerisation."]], "In condensation polymerisation a small molecule (water) is lost each time two monomers join."),
      pickOne("b", "(b)", "Some polyesters are biodegradable. What does this mean?", "they can be broken down by microorganisms", [["they dissolve in water", "Biodegradable means broken down by living things."], ["they can be melted and reshaped", "That is about being thermosoftening."], ["they burn without making carbon dioxide", "Burning polyesters makes carbon dioxide."]], "Biodegradable polymers are broken down by bacteria and other microorganisms."),
      pickOne("b", "(b)", "Which pair of monomers can make a polyester?", "a dicarboxylic acid and a diol", [["ethene and propene", "Alkenes form addition polymers."], ["an alcohol and a carboxylic acid with one group each", "Each monomer needs two functional groups to form a chain."], ["two alkanes", "Alkanes don't polymerise."]], "A polyester needs a monomer with two –COOH groups and one with two –OH groups.")
    ][p.v];
    if (difficulty === "easy") return { stem: "This question is about condensation polymers.", parts: [lost, compare] };
    const table: QuestionPart = tickOne("b", "(b)", "Tick one box in each row to show which type of polymerisation it describes.", ["addition", "condensation"], [["the monomer has a C=C double bond", "addition"], ["water is formed as well as the polymer", "condensation"], ["ester links join the monomers", "condensation"], ["the polymer is the only product", "addition"]], 2, "Addition: alkene monomers, polymer is the only product. Condensation: two functional groups per monomer, ester links, water lost.");
    if (difficulty === "medium") return { stem: "This question is about condensation polymers.", parts: [p.w === 0 ? lost : { ...compare, id: "a", label: "(a)" }, table] };
    return { stem: "Polyesters are condensation polymers.", parts: [explain("a", "(a)", "Describe how a polyester is formed.", CONDENSE, 3, "A dicarboxylic acid and a diol, each with two functional groups, react to form ester links, joining into a long chain; a water molecule is lost for each link."), compare] };
  }
};
