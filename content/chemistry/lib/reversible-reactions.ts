// Reversible reactions and equilibrium (pattern catalogue: content/chemistry/analysis/patterns/reversible-reactions.md).
// Spec 3E on both papers; 3F (C, equilibrium) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec } from "@/features/marking/types";
import { explain, pickOne, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// RV1 · Reversible reactions
// ---------------------------------------------------------------------------

export const RECOMBINE: Point[] = [
  { id: "split", text: "When heated, ammonium chloride decomposes into ammonia and hydrogen chloride (gases)", accept: [["decompos*|breaks down|break down|splits|split|turns into gas*|forms gas*|forms ammonia|gives ammonia", "ammonium chloride|it|solid|heat*|hot"], ["ammonia", "hydrogen chloride"]], reject: [["melts|evaporat*|boils"]] },
  { id: "cool", text: "the ammonia and hydrogen chloride gases cool at the top of the tube", accept: [["cool*|cold|lower temperature|less hot", "top|gas*|tube|they|there"]] },
  { id: "react", text: "and react (recombine) to form ammonium chloride again", accept: [["react*|recombin*|combine*|join*|re-form*|reform*|form*|turn back|turns back|reverse", "ammonium chloride|solid|white|again|back"]], reject: [["condens*|freez*|solidif*"]] }
];

const HYDRATE: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "CuSO4.5H2O" }], products: [{ formula: "CuSO4" }, { formula: "H2O", coefficient: 5 }], items: ["formulae", "balance"], reversible: "required" };
const NH4CL: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "NH4Cl" }], products: [{ formula: "NH3" }, { formula: "HCl" }], items: ["formulae", "balance"], reversible: "required" };

type RV1 = { v: number; w: number };

export const rv1: Pattern<RV1> = {
  pick(rng) {
    return { v: rng.int(0, 1), w: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const symbol = pickOne("a", "(a)", "What does the symbol ⇌ mean in an equation?", "the reaction is reversible", [["the reaction is very fast", "⇌ shows the reaction can go both ways."], ["the reaction needs a catalyst", "A catalyst is written over the arrow, not shown by ⇌."], ["the reactants and products are in equal amounts", "⇌ only shows that the reaction is reversible."]], "⇌ shows a reversible reaction: the products can react to form the reactants again.");
    const cu = [
      pickOne("b", "(b)", "Hydrated copper(II) sulfate is heated. What colour change is seen?", "blue to white", [["white to blue", "That happens when water is added to the anhydrous salt."], ["blue to black", "Black copper(II) oxide forms only on very strong heating; the water is driven off first."], ["green to black", "That is copper(II) carbonate decomposing."]], "Heating drives off the water of crystallisation: blue hydrated copper(II) sulfate turns into white anhydrous copper(II) sulfate."),
      pickOne("b", "(b)", "Water is added to white anhydrous copper(II) sulfate. What is seen?", "it turns blue and gets hot", [["it turns white and gets cold", "The anhydrous salt is already white; adding water turns it blue."], ["it turns blue and gets cold", "The reverse of an endothermic reaction is exothermic: it gets hot."], ["it fizzes", "No gas is given off."]], "Adding water reverses the reaction: the solid turns blue and heat is given out (exothermic)."),
      pickOne("b", "(b)", "Ammonium chloride is heated at the bottom of a test tube. What is seen?", "the white solid disappears and reappears at the cool top of the tube", [["the white solid melts to a colourless liquid", "Ammonium chloride decomposes into gases; it doesn't melt."], ["the solid turns blue", "Ammonium chloride stays white."], ["a brown gas forms", "Ammonia and hydrogen chloride are colourless."]], "Ammonium chloride decomposes into ammonia and hydrogen chloride; they recombine where the tube is cool.")
    ][p.w];
    if (difficulty === "easy") return { stem: "This question is about reversible reactions.", parts: [symbol, cu] };
    const which = p.v === 0 ? HYDRATE : NH4CL;
    const eq: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: p.v === 0 ? "Write the equation for the reversible reaction when hydrated copper(II) sulfate, \\(\\mathrm{CuSO_4 \\cdot 5H_2O}\\), is heated. Use ⇌." : "Write the equation for the reversible decomposition of ammonium chloride. Use ⇌.",
      boxes: [{ id: "eq", label: "Equation:", answer: which }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["M1 correct formulae with ⇌", "M2 balanced", p.v === 0 ? "CuSO₄·5H₂O ⇌ CuSO₄ + 5H₂O" : "NH₄Cl ⇌ NH₃ + HCl"],
      explanation: p.v === 0 ? "CuSO₄·5H₂O ⇌ CuSO₄ + 5H₂O" : "NH₄Cl ⇌ NH₃ + HCl"
    };
    if (difficulty === "medium") return { stem: "This question is about reversible reactions.", parts: [eq, cu] };
    return {
      stem: "A student heats a small amount of ammonium chloride at the bottom of a test tube. The white solid disappears, and a white solid forms near the top of the tube.",
      parts: [
        explain("a", "(a)", "Explain these observations.", RECOMBINE, 3, "When heated, ammonium chloride decomposes into ammonia and hydrogen chloride gases; at the cool top of the tube the gases react to form ammonium chloride again."),
        { ...eq, id: "b", label: "(b)" },
        { ...cu, id: "c", label: "(c)" }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RV2 · Equilibrium (C, Paper 2)
// ---------------------------------------------------------------------------

type Eqm = { name: string; eq: string; product: string; left: number; right: number; forward: "exothermic" | "endothermic" };
const EQMS: Eqm[] = [
  { name: "the Haber process", eq: "\\(\\mathrm{N_2(g) + 3H_2(g) \\rightleftharpoons 2NH_3(g)}\\)", product: "ammonia", left: 4, right: 2, forward: "exothermic" },
  { name: "the Contact process", eq: "\\(\\mathrm{2SO_2(g) + O_2(g) \\rightleftharpoons 2SO_3(g)}\\)", product: "sulfur trioxide", left: 3, right: 2, forward: "exothermic" },
  { name: "the dinitrogen tetroxide equilibrium", eq: "\\(\\mathrm{N_2O_4(g) \\rightleftharpoons 2NO_2(g)}\\)", product: "nitrogen dioxide", left: 1, right: 2, forward: "endothermic" }
];
const FACTS: Array<[string, string]> = [
  ["the forward and reverse reactions happen at the same rate", "true"],
  ["the concentrations of reactants and products stay constant", "true"],
  ["the reactions have stopped", "false"],
  ["the concentrations of reactants and products are equal", "false"],
  ["it can only be reached in a closed system", "true"],
  ["a catalyst moves the position of equilibrium to the right", "false"]
];

type Change = "increase the pressure" | "decrease the pressure" | "increase the temperature" | "decrease the temperature";
const CHANGES: Change[] = ["increase the pressure", "decrease the pressure", "increase the temperature", "decrease the temperature"];

function shift(e: Eqm, c: Change): "right" | "left" {
  if (c.endsWith("pressure")) {
    const fewer = e.right < e.left ? "right" : "left";
    return c.startsWith("increase") ? fewer : fewer === "right" ? "left" : "right";
  }
  const endo = e.forward === "endothermic" ? "right" : "left";
  return c.startsWith("increase") ? endo : endo === "right" ? "left" : "right";
}

function points(e: Eqm, c: Change): Point[] {
  const dir = shift(e, c);
  const towards = dir === "right" ? `right (more ${e.product})` : `left (less ${e.product})`;
  const rightWords = `to the right|moves right|shifts right|towards the right|goes right|forward direction|favours the forward|favors the forward|towards the product*|towards ${e.product}|more ${e.product}|${e.product} increase*|yield increase*|increase* the yield|higher yield|greater yield|favours the product*|favors the product*`;
  const leftWords = `to the left|moves left|shifts left|towards the left|goes left|reverse direction|backward direction|favours the reverse|favors the reverse|favours the backward|favors the backward|towards the reactant*|less ${e.product}|fewer ${e.product}|${e.product} decrease*|yield decrease*|decrease* the yield|lower yield|smaller yield|favours the reactant*|favors the reactant*`;
  const reason: Point = c.endsWith("pressure")
    ? c.startsWith("increase")
      ? { id: "reason", text: "because that side has fewer moles (molecules) of gas", accept: [["fewer|less|smaller number|lower number", "mole*|molecule*|particle*|gas*"]], reject: [["more moles|more molecules|more gas"]] }
      : { id: "reason", text: "because that side has more moles (molecules) of gas", accept: [["more|greater|larger number|higher number", "mole*|molecule*|particle*|gas*"]], reject: [["fewer moles|fewer molecules|less gas"]] }
    : c.startsWith("increase")
      ? { id: "reason", text: `because the ${dir === "right" ? "forward" : "reverse"} reaction is endothermic (absorbs heat)`, accept: [["endothermic"], ["absorb*|take* in|takes in", "heat|energy"], [dir === "right" ? "reverse|backward" : "forward", "exothermic"]], reject: [[dir === "right" ? "forward reaction is exothermic|forward is exothermic" : "forward reaction is endothermic|forward is endothermic|reverse reaction is exothermic|reverse is exothermic"]] }
      : { id: "reason", text: `because the ${dir === "right" ? "forward" : "reverse"} reaction is exothermic (gives out heat)`, accept: [["exothermic"], ["give* out|gives out|release*", "heat|energy"], [dir === "right" ? "reverse|backward" : "forward", "endothermic"]], reject: [[dir === "right" ? "forward reaction is endothermic|forward is endothermic" : "forward reaction is exothermic|forward is exothermic|reverse reaction is endothermic|reverse is endothermic"]] };
  return [
    { id: "direction", text: `The position of equilibrium moves to the ${towards}`, accept: [[dir === "right" ? rightWords : leftWords]], reject: [[dir === "right" ? leftWords : rightWords]] },
    reason
  ];
}

type RV2 = { e: number; c: number; rows: number[] };

export const rv2: Pattern<RV2> = {
  pick(rng) {
    return { e: rng.int(0, EQMS.length - 1), c: rng.int(0, 3), rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const e = EQMS[p.e];
    const c = CHANGES[p.c];
    const stem = `In ${e.name}, ${e.eq}, the forward reaction is ${e.forward}.`;
    const facts = tickOne("a", "(a)", "The reaction reaches dynamic equilibrium in a closed container. Tick one box in each row to show whether the statement is true or false.", ["true", "false"], p.rows.map((k) => FACTS[k]), 2, "At dynamic equilibrium the forward and reverse reactions continue at equal rates, so the concentrations stay constant (not necessarily equal). It needs a closed system; a catalyst doesn't move the position.");
    const dir = shift(e, c);
    const effect = pickOne("b", "(b)", `What happens to the yield of ${e.product} if you ${c}?`, dir === "right" ? "it increases" : "it decreases", [[dir === "right" ? "it decreases" : "it increases", "Work out which side the change favours."], ["it stays the same", "This change moves the position of equilibrium."], ["the reaction stops", "Equilibrium is dynamic; the reactions continue."]], `${points(e, c)[0].text} ${points(e, c)[1].text}.`);
    const catalyst = pickOne("b", "(b)", "What is the effect of a catalyst on this equilibrium?", "the same yield is reached faster", [["the yield of product increases", "A catalyst speeds up the forward and reverse reactions equally."], ["the position moves to the left", "A catalyst doesn't change the position of equilibrium."], ["the forward reaction becomes exothermic", "A catalyst doesn't change the energy change."]], "A catalyst speeds up both reactions equally: equilibrium is reached sooner but the position doesn't change.");
    if (difficulty === "easy") return { stem, parts: [facts, p.c % 2 === 0 ? effect : catalyst] };
    const why = explain("b", "(b)", `Explain the effect on the position of equilibrium if you ${c}.`, points(e, c), 2, `${points(e, c)[0].text} ${points(e, c)[1].text}.`);
    why.markScheme = [`B1 ${points(e, c)[0].text}`, `B1 ${points(e, c)[1].text}`];
    if (difficulty === "medium") return { stem, parts: [{ ...effect, id: "a", label: "(a)" }, why] };
    const c2 = CHANGES[(p.c + 2) % 4];
    const why2 = explain("b", "(b)", `Explain the effect on the position of equilibrium if you ${c2}.`, points(e, c2), 2, `${points(e, c2)[0].text} ${points(e, c2)[1].text}.`);
    why2.markScheme = [`B1 ${points(e, c2)[0].text}`, `B1 ${points(e, c2)[1].text}`];
    return { stem, parts: [{ ...why, id: "a", label: "(a)" }, why2, { ...catalyst, id: "c", label: "(c)" }] };
  }
};
