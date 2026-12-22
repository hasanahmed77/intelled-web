// Alkanes and alkenes (pattern catalogue: content/chemistry/analysis/patterns/alkanes-and-alkenes.md).
// Spec 4D and 4E, both papers.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ChemFormulaSpec } from "@/features/marking/types";
import { equationSpec, equationText, type Reaction } from "./equations";
import { cap, explain, pickOne, type Pattern, type Point } from "./common";

const comp = (f: string): ChemFormulaSpec => ({ type: "chem-formula", value: f, match: "composition" });
const sub = (f: string) => f.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);
const ALKANES = ["methane", "ethane", "propane", "butane"];
const ALKENES = ["ethene", "propene", "butene"];
const C = (n: number) => (n === 1 ? "C" : `C${n}`);
const alkane = (n: number) => `${C(n)}H${2 * n + 2}`;
const alkene = (n: number) => `C${n}H${2 * n}`;

const chain = (n: number, end: string) => `CH3${"CH2".repeat(n - 1)}${end}`.replace(/^CH3$/, "CH4");
/** Structural ways of writing organic formulae that students use in equations. */
export const ORGANIC_FORMS: Record<string, string[]> = {
  CH4: [], C2H6: ["CH3CH3"], C3H8: ["CH3CH2CH3"], C4H10: ["CH3CH2CH2CH3"],
  C2H4: ["CH2CH2"], C3H6: ["CH2CHCH3", "CH3CHCH2"], C4H8: ["CH2CHCH2CH3", "CH3CHCHCH3"],
  C2H4Br2: ["CH2BrCH2Br", "C2H4Br2"], C3H6Br2: ["CH3CHBrCH2Br", "CH2BrCHBrCH3"], C4H8Br2: ["CH3CH2CHBrCH2Br", "CH2BrCHBrCH2CH3", "CH3CHBrCHBrCH3"],
  C2H5OH: ["CH3CH2OH", "C2H6O"], C3H7OH: ["CH3CH2CH2OH", "CH3CHOHCH3", "C3H8O"], C4H9OH: ["CH3CH2CH2CH2OH", "CH3CH2CHOHCH3", "C4H10O"]
};
for (const n of [1, 2, 3, 4]) for (const X of ["Br", "Cl"]) ORGANIC_FORMS[`${C(n)}H${2 * n + 1}${X}`] = n === 1 ? [] : [chain(n - 1, "CH2" + X)];
export function withForms(spec: ChemEquationSpec): ChemEquationSpec {
  const add = (t: ChemEquationSpec["reactants"][number]) => (ORGANIC_FORMS[t.formula]?.length ? { ...t, accept: ORGANIC_FORMS[t.formula] } : t);
  return { ...spec, reactants: spec.reactants.map(add), products: spec.products.map(add) };
}

// ---------------------------------------------------------------------------
// AK1 · Alkanes
// ---------------------------------------------------------------------------

export const SATURATED: Point[] = [
  { id: "single", text: "It contains only single (C–C) bonds", accept: [["only|all", "single"], ["only|all", "single", "no|not|cannot|can't|cant"], ["no", "double|multiple"]], reject: [["has a double bond|contains a double bond|has double bonds"]] },
  { id: "no-more", text: "so no more atoms can be added (it can't take part in addition reactions)", accept: [["no more|cannot|can't|cant|unable|not able|maximum|as many", "add*|hydrogen*|atoms|bond*|addition"]] }
];

type AK1 = { n: number; hal: number; v: number };

export const ak1: Pattern<AK1> = {
  pick(rng) {
    return { n: rng.int(1, 4), hal: rng.int(0, 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const name = ALKANES[p.n - 1];
    const f = alkane(p.n);
    const X = p.hal === 0 ? "Br" : "Cl";
    const halogen = p.hal === 0 ? "bromine" : "chlorine";
    const formula: QuestionPart = { id: "a", label: "(a)", stem: `Give the molecular formula of ${name}.`, boxes: [{ id: "f", label: "Formula:", answer: comp(f), commonErrors: [{ match: comp(alkene(p.n)), feedback: `That is the alkene with ${p.n} carbons. Alkanes are CₙH₂ₙ₊₂.` }].filter(() => p.n > 1) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(f)}`], explanation: `Alkanes are CₙH₂ₙ₊₂: n = ${p.n} gives ${sub(f)}.` };
    const type = pickOne("b", "(b)", `${cap(name)} reacts with ${halogen} in ultraviolet light. What type of reaction is this?`, "substitution", [["addition", "Alkanes are saturated: a hydrogen atom is replaced, not added to."], ["combustion", "Combustion is burning in oxygen."], ["neutralisation", "Neutralisation is an acid reacting with a base."]], `A hydrogen atom is replaced by a ${halogen} atom: substitution.`);
    const uv = pickOne("b", "(b)", `What condition is needed for ${name} to react with ${halogen}?`, "ultraviolet light", [["a nickel catalyst", "Nickel is used to add hydrogen to alkenes."], ["a temperature of 300 °C and phosphoric acid", "Those are conditions for hydrating ethene."], ["no condition: it reacts at once in the dark", "Alkanes need UV light to react with halogens."]], "Alkanes react with halogens only in ultraviolet light.");
    if (difficulty === "easy") return { stem: "This question is about alkanes.", parts: [formula, p.v === 0 ? uv : type] };
    if (difficulty === "medium") return { stem: "This question is about alkanes.", parts: [p.v === 2 ? formula : { ...type, id: "a", label: "(a)" }, explain("b", "(b)", `${cap(name)} is a saturated hydrocarbon. Explain what saturated means.`, SATURATED, 2, "It contains only single bonds between carbon atoms, so no more atoms can be added to it.")] };
    const R: Reaction = { words: `${name} + ${halogen}`, left: [[1, f, "g", ""], [1, `${X}2`, "g", ""]], right: [[1, `${C(p.n)}H${2 * p.n + 1}${X}`, "g", ""], [1, `H${X}`, "g", ""]] };
    return {
      stem: `${cap(name)} reacts with ${halogen} in ultraviolet light. One hydrogen atom is replaced.`,
      parts: [
        { ...type, id: "a", label: "(a)", stem: "What type of reaction is this?" },
        { id: "b", label: "(b)", stem: "Write the balanced equation for this reaction.", boxes: [{ id: "eq", label: "Equation:", answer: withForms(equationSpec(R, ["formulae", "balance"], false)) }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct formulae", "M2 balanced", equationText(R, false)], explanation: `${equationText(R, false)}.` }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AK2 · Alkenes and bromine water
// ---------------------------------------------------------------------------

export const DISTINGUISH: Point[] = [
  { id: "test", text: "Add bromine water to each and shake", accept: [["bromine"]] },
  { id: "alkene", text: "The alkene decolourises the bromine water (orange to colourless)", accept: [["alkene|ethene|propene|butene|unsaturated|it", "colourless|decolouri*|decolori*|colorless|loses its colour|loses colour"]], reject: [["clear"], ["alkane turns colourless|alkane decolourises|alkane decolorises|alkane goes colourless|ethane turns colourless|ethane decolourises|ethane decolorises|ethane goes colourless|propane turns colourless|propane decolourises|propane decolorises|propane goes colourless|butane turns colourless|butane decolourises|butane decolorises|butane goes colourless"]] },
  { id: "alkane", text: "The alkane leaves the bromine water orange", accept: [["alkane|ethane|propane|butane|saturated|other|it", "orange|no change|stays|remains|does not change|doesn't change|unchanged|brown|yellow"], ["alkane|ethane|propane|butane|saturated|other|it", "no|not|doesn't|does not", "change|react|decolouri*"]], reject: [["alkene stays orange|alkene remains orange|alkene stays the same|alkene does not change|alkene doesn't change|ethene stays orange|ethene remains orange|ethene stays the same|ethene does not change|ethene doesn't change|propene stays orange|propene remains orange|propene stays the same|propene does not change|propene doesn't change|butene stays orange|butene remains orange|butene stays the same|butene does not change|butene doesn't change"]] }
];

type AK2 = { n: number; r: number; v: number };

export const ak2: Pattern<AK2> = {
  pick(rng) {
    return { n: rng.int(2, 4), r: rng.int(0, 2), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const name = ALKENES[p.n - 2];
    const f = alkene(p.n);
    const test = pickOne("a", "(a)", "Bromine water is shaken with an alkene. What colour change is seen?", "orange to colourless", [["colourless to orange", "The bromine is used up, so its colour goes."], ["orange to clear", "'Clear' isn't a colour: say colourless."], ["no change", "Alkenes react with bromine; alkanes don't."]], "The alkene adds bromine across its C=C, so the orange bromine water turns colourless.");
    const fg = pickOne("b", "(b)", "What is the functional group of the alkenes?", "the C=C double bond", [["the C–H single bond", "All hydrocarbons have C–H bonds."], ["the –OH group", "That is the alcohol functional group."], ["the –COOH group", "That is the carboxylic acid functional group."]], "Alkenes contain a carbon–carbon double bond, C=C.");
    if (difficulty === "easy") return { stem: "This question is about alkenes.", parts: [test, p.v === 0 ? fg : { id: "b", label: "(b)", stem: `Give the molecular formula of ${name}.`, boxes: [{ id: "f", label: "Formula:", answer: comp(f) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(f)}`], explanation: `Alkenes are CₙH₂ₙ: ${sub(f)}.` }] };
    const reagents = [
      { with: "bromine", product: `C${p.n}H${2 * p.n}Br2`, words: `${name.replace(/ene$/, "ane")} with two bromine atoms (a dibromo compound)`, R: { words: "", left: [[1, f, "g", ""], [1, "Br2", "l", ""]], right: [[1, `C${p.n}H${2 * p.n}Br2`, "l", ""]] } as Reaction },
      { with: "hydrogen (nickel catalyst)", product: alkane(p.n), words: name.replace(/ene$/, "ane"), R: { words: "", left: [[1, f, "g", ""], [1, "H2", "g", ""]], right: [[1, alkane(p.n), "g", ""]] } as Reaction },
      { with: "steam (phosphoric acid catalyst)", product: `C${p.n}H${2 * p.n + 1}OH`, words: `an alcohol, ${p.n === 2 ? "ethanol" : p.n === 3 ? "propanol" : "butanol"}`, R: { words: "", left: [[1, f, "g", ""], [1, "H2O", "g", ""]], right: [[1, `C${p.n}H${2 * p.n + 1}OH`, "g", ""]] } as Reaction }
    ][p.r];
    const product: QuestionPart = { id: "b", label: "(b)", stem: `${cap(name)} reacts with ${reagents.with} in an addition reaction. Give the molecular formula of the product.`, boxes: [{ id: "f", label: "Product:", answer: comp(reagents.product) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(reagents.product)} (any arrangement of the atoms)`], explanation: `The two molecules join into one product: ${equationText(reagents.R, false)} (${reagents.words}).` };
    if (difficulty === "medium") return { stem: "This question is about alkenes.", parts: [test, product] };
    const an = alkane(p.n);
    return {
      stem: `A student has two gases: ${name}, ${sub(f)}, and ${name.replace(/ene$/, "ane")}, ${sub(an)}.`,
      parts: [
        explain("a", "(a)", "Describe a test to show which gas is the alkene. Give the result for each gas.", DISTINGUISH, 3, "Shake each with bromine water: the alkene turns it from orange to colourless; with the alkane it stays orange."),
        { ...product, stem: `${cap(name)} reacts with ${reagents.with}. Write the balanced equation for this reaction.`, boxes: [{ id: "eq", label: "Equation:", answer: withForms(equationSpec(reagents.R, ["formulae", "balance"], false)) }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct formulae (any arrangement of the product's atoms)", "M2 balanced", equationText(reagents.R, false)] },
        [{ ...fg, id: "c", label: "(c)" }, pickOne("c", "(c)", "Why do alkenes react with bromine but alkanes don't?", "alkenes have a C=C double bond that bromine can add across", [["alkanes have a C=C double bond", "Alkanes have only single bonds."], ["alkenes are more volatile", "Volatility doesn't decide this."], ["bromine only reacts with gases", "Liquid alkenes decolourise bromine water too."]], "Alkenes are unsaturated: bromine adds across the C=C double bond."), pickOne("c", "(c)", `What type of reaction happens when ${name} reacts with ${reagents.with}?`, "addition", [["substitution", "Nothing is replaced: two molecules join into one."], ["combustion", "Combustion is burning in oxygen."], ["cracking", "Cracking breaks long molecules into shorter ones."]], "Two molecules join to make one product: addition.")][p.v]
      ]
    };
  }
};
