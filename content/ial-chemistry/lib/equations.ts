// Formulae and equations (pattern catalogue: content/ial-chemistry/analysis/patterns/formulae-and-equations.md).
// Spec 1A, Unit 1. Equations are typed and marked as Pearson does (M-21): the equation (species and
// balance) and, when asked, the state symbols, as separate marks.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ChemTerm } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { explain, f, pickOne, plain, slug, tex, type Pattern, type Point } from "./common";

/** One species: coefficient, formula, state. */
export type Sp = [number, string, "s" | "l" | "g" | "aq"];
export type Rx = { words: string; left: Sp[]; right: Sp[]; alt?: { left: Sp[]; right: Sp[] }; reversible?: boolean };

const term = ([c, fo, st]: Sp, states: boolean): ChemTerm => ({ formula: fo, ...(c !== 1 ? { coefficient: c } : {}), ...(states ? { state: fo === "H2O" && st === "l" ? ["l", "g"] : st } : {}) });
const coefText = (c: number) => (c === 1 ? "" : Number.isInteger(c) ? String(c) : `${Math.round(c * 2)}/2`);

export function equationSpec(r: Rx, states: boolean): ChemEquationSpec {
  return {
    type: "chem-equation",
    reactants: r.left.map((s) => term(s, states)),
    products: r.right.map((s) => term(s, states)),
    items: states ? ["equation", "states"] : ["equation"],
    ...(r.reversible ? { reversible: "allowed" as const } : {}),
    ...(r.alt ? { alternatives: [{ reactants: r.alt.left.map((s) => term(s, states)), products: r.alt.right.map((s) => term(s, states)) }] } : {})
  };
}

/** As a student would type it, for mark schemes: "2H2(g) + O2(g) → 2H2O(l)". */
export function equationText(r: { left: Sp[]; right: Sp[]; reversible?: boolean }, states: boolean): string {
  const side = (list: Sp[]) => list.map(([c, fo, st]) => `${coefText(c)}${prettyFormula(fo)}${states ? `(${st})` : ""}`).join(" + ");
  return `${side(r.left)} ${r.reversible ? "⇌" : "→"} ${side(r.right)}`;
}

/** As inline maths. */
export function equationTex(r: { left: Sp[]; right: Sp[] }, states = false): string {
  const side = (list: Sp[]) => list.map(([c, fo, st]) => `${c === 1 ? "" : Number.isInteger(c) ? c : `\\frac{${Math.round(c * 2)}}{2}`}${tex(fo)}${states ? `\\mathrm{(${st})}` : ""}`).join(" + ");
  return `\\(${side(r.left)} \\rightarrow ${side(r.right)}\\)`;
}

export function equationPart(id: string, label: string, stem: string, r: Rx, states: boolean, explanation: string): QuestionPart {
  return {
    id,
    label,
    stem,
    boxes: [{ id: "eq", label: "Equation:", answer: equationSpec(r, states) }],
    rule: states ? { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] } : { kind: "all", marks: 1 },
    markScheme: states
      ? [`B1 ${equationText(r, false)} (species and balancing; multiples and fractions allowed)`, `B1 state symbols: ${equationText(r, true)}`]
      : [`B1 ${equationText(r, false)} (multiples and fractions allowed; state symbols ignored)`],
    explanation
  };
}

// ---------------------------------------------------------------------------
// FE1 · Write a balanced full equation
// ---------------------------------------------------------------------------

const EASY_RX: Rx[] = [
  { words: "Sodium burns in chlorine to form sodium chloride.", left: [[2, "Na", "s"], [1, "Cl2", "g"]], right: [[2, "NaCl", "s"]] },
  { words: "Iron reacts with chlorine to form iron(III) chloride.", left: [[2, "Fe", "s"], [3, "Cl2", "g"]], right: [[2, "FeCl3", "s"]] },
  { words: "Aluminium reacts with bromine to form aluminium bromide.", left: [[2, "Al", "s"], [3, "Br2", "l"]], right: [[2, "AlBr3", "s"]] },
  { words: "Methane burns completely in oxygen.", left: [[1, "CH4", "g"], [2, "O2", "g"]], right: [[1, "CO2", "g"], [2, "H2O", "l"]] },
  { words: "Magnesium reacts with dilute hydrochloric acid.", left: [[1, "Mg", "s"], [2, "HCl", "aq"]], right: [[1, "MgCl2", "aq"], [1, "H2", "g"]] },
  { words: "Calcium reacts with water to form calcium hydroxide and hydrogen.", left: [[1, "Ca", "s"], [2, "H2O", "l"]], right: [[1, "Ca(OH)2", "aq"], [1, "H2", "g"]] },
  { words: "Lithium burns in oxygen to form lithium oxide.", left: [[4, "Li", "s"], [1, "O2", "g"]], right: [[2, "Li2O", "s"]] },
  { words: "Hydrogen reacts with chlorine to form hydrogen chloride.", left: [[1, "H2", "g"], [1, "Cl2", "g"]], right: [[2, "HCl", "g"]] },
  { words: "Zinc reacts with dilute sulfuric acid.", left: [[1, "Zn", "s"], [1, "H2SO4", "aq"]], right: [[1, "ZnSO4", "aq"], [1, "H2", "g"]] },
  { words: "Potassium reacts with iodine to form potassium iodide.", left: [[2, "K", "s"], [1, "I2", "s"]], right: [[2, "KI", "s"]] }
];
const MEDIUM_RX: Rx[] = [
  { words: "Butane, C₄H₁₀, burns completely in oxygen.", left: [[2, "C4H10", "g"], [13, "O2", "g"]], right: [[8, "CO2", "g"], [10, "H2O", "l"]] },
  { words: "Pentane, C₅H₁₂, burns completely in oxygen.", left: [[1, "C5H12", "l"], [8, "O2", "g"]], right: [[5, "CO2", "g"], [6, "H2O", "l"]] },
  { words: "Hexane, C₆H₁₄, burns completely in oxygen.", left: [[2, "C6H14", "l"], [19, "O2", "g"]], right: [[12, "CO2", "g"], [14, "H2O", "l"]] },
  { words: "Octane, C₈H₁₈, burns completely in oxygen.", left: [[2, "C8H18", "l"], [25, "O2", "g"]], right: [[16, "CO2", "g"], [18, "H2O", "l"]] },
  { words: "Ethanol, C₂H₅OH, burns completely in oxygen.", left: [[1, "C2H5OH", "l"], [3, "O2", "g"]], right: [[2, "CO2", "g"], [3, "H2O", "l"]] },
  { words: "Magnesium nitrate decomposes on heating to magnesium oxide, nitrogen dioxide and oxygen.", left: [[2, "Mg(NO3)2", "s"]], right: [[2, "MgO", "s"], [4, "NO2", "g"], [1, "O2", "g"]] },
  { words: "Calcium nitrate decomposes on heating to calcium oxide, nitrogen dioxide and oxygen.", left: [[2, "Ca(NO3)2", "s"]], right: [[2, "CaO", "s"], [4, "NO2", "g"], [1, "O2", "g"]] },
  { words: "Lithium nitrate decomposes on heating to lithium oxide, nitrogen dioxide and oxygen.", left: [[4, "LiNO3", "s"]], right: [[2, "Li2O", "s"], [4, "NO2", "g"], [1, "O2", "g"]] },
  { words: "Sodium nitrate decomposes on heating to sodium nitrite, NaNO₂, and oxygen.", left: [[2, "NaNO3", "s"]], right: [[2, "NaNO2", "s"], [1, "O2", "g"]] },
  { words: "Sodium hydrogencarbonate decomposes on heating to sodium carbonate, water and carbon dioxide.", left: [[2, "NaHCO3", "s"]], right: [[1, "Na2CO3", "s"], [1, "H2O", "g"], [1, "CO2", "g"]] },
  { words: "Aluminium reacts with dilute hydrochloric acid.", left: [[2, "Al", "s"], [6, "HCl", "aq"]], right: [[2, "AlCl3", "aq"], [3, "H2", "g"]] },
  { words: "Calcium carbonate reacts with dilute nitric acid.", left: [[1, "CaCO3", "s"], [2, "HNO3", "aq"]], right: [[1, "Ca(NO3)2", "aq"], [1, "H2O", "l"], [1, "CO2", "g"]] }
];
const INCOMPLETE: Rx[] = [
  { words: "Methane burns in a limited supply of oxygen to form carbon monoxide and water.", left: [[2, "CH4", "g"], [3, "O2", "g"]], right: [[2, "CO", "g"], [4, "H2O", "l"]] },
  { words: "Propane burns in a limited supply of oxygen to form carbon monoxide and water.", left: [[2, "C3H8", "g"], [7, "O2", "g"]], right: [[6, "CO", "g"], [8, "H2O", "l"]] },
  { words: "Ethane burns in a limited supply of oxygen to form carbon monoxide and water.", left: [[2, "C2H6", "g"], [5, "O2", "g"]], right: [[4, "CO", "g"], [6, "H2O", "l"]] },
  { words: "Butane burns in a very limited supply of oxygen to form carbon (soot) and water.", left: [[2, "C4H10", "g"], [5, "O2", "g"]], right: [[8, "C", "s"], [10, "H2O", "l"]] },
  { words: "Pentane burns in a limited supply of oxygen to form carbon monoxide and water.", left: [[2, "C5H12", "l"], [11, "O2", "g"]], right: [[10, "CO", "g"], [12, "H2O", "l"]] },
  { words: "Methane burns in a very limited supply of oxygen to form carbon (soot) and water.", left: [[1, "CH4", "g"], [1, "O2", "g"]], right: [[1, "C", "s"], [2, "H2O", "l"]] }
];
const METALS: Array<{ s: string; name: string; q: number }> = [
  { s: "Ga", name: "gallium", q: 3 }, { s: "In", name: "indium", q: 3 }, { s: "Sc", name: "scandium", q: 3 }, { s: "Mn", name: "manganese", q: 2 },
  { s: "Ni", name: "nickel", q: 2 }, { s: "Co", name: "cobalt", q: 2 }, { s: "Sr", name: "strontium", q: 2 }, { s: "Y", name: "yttrium", q: 3 }
];

type FE1 = { e: number; e2: number; m: number; i: number; mt: number; n: number; v: number };

export const fe1: Pattern<FE1> = {
  pick(rng) {
    return { e: rng.int(0, EASY_RX.length - 1), e2: rng.int(0, EASY_RX.length - 1), m: rng.int(0, MEDIUM_RX.length - 1), i: rng.int(0, INCOMPLETE.length - 1), mt: rng.int(0, METALS.length - 1), n: rng.pick([0.0100, 0.0200, 0.0150, 0.00500, 0.0250]), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "easy" || p.e !== p.e2;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [a, b] = [EASY_RX[p.e], EASY_RX[p.e2]];
      return {
        stem: "Write balanced equations for these reactions. State symbols are not required.",
        parts: [
          equationPart("a", "(a)", a.words, a, false, `${equationText(a, false)}. Check each element: the numbers of atoms are the same on both sides.`),
          equationPart("b", "(b)", b.words, b, false, `${equationText(b, false)}. Check each element: the numbers of atoms are the same on both sides.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const r = MEDIUM_RX[p.m];
      const e = EASY_RX[p.e];
      return { stem: "This question is about writing equations.", parts: [equationPart("a", "(a)", `${r.words} Write the balanced equation, including state symbols.`, r, true, `${equationText(r, true)}. Balance the elements that appear in only one substance on each side first, and oxygen last (halves are allowed, or double everything).`), equationPart("b", "(b)", `${e.words} Write the balanced equation. State symbols are not required.`, e, false, `${equationText(e, false)}.`)] };
    }
    if (p.v === 0) {
      const r = INCOMPLETE[p.i];
      return { stem: "Incomplete combustion happens when there is not enough oxygen.", parts: [equationPart("a", "(a)", `${r.words} Write the balanced equation. State symbols are not required.`, r, false, `${equationText(r, false)}. Balance carbon and hydrogen first, then oxygen.`), pickOne("b", "(b)", "Why is carbon monoxide dangerous?", "it reduces the ability of the blood to carry oxygen", [["it causes acid rain", "Acid rain comes from sulfur dioxide and nitrogen oxides."], ["it is a greenhouse gas that causes global warming", "Carbon monoxide is toxic: it combines with haemoglobin."], ["it depletes the ozone layer", "Ozone depletion is caused by CFCs."]], "Carbon monoxide binds to haemoglobin in the blood more strongly than oxygen, so less oxygen is carried round the body; it is toxic.")] };
    }
    const M = METALS[p.mt];
    const nH2 = (p.n * M.q) / 2;
    const k = M.q % 2 === 0 ? 2 : 1; // lowest whole numbers
    const r: Rx = { words: "", left: [[2 / k, M.s, "s"], [(2 * M.q) / k, "HCl", "aq"]], right: [[2 / k, `${M.s}Cl${M.q}`, "aq"], [M.q / k, "H2", "g"]] };
    return {
      stem: `${p.n} mol of ${M.name}, ${M.s}, reacts completely with excess dilute hydrochloric acid, forming the chloride of the metal ion and ${nH2.toPrecision(3)} mol of hydrogen gas.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Deduce the charge on the ${M.name} ion formed.`,
          boxes: [{ id: "v", label: "Charge:", answer: plain(M.q), commonErrors: [{ match: plain(M.q / 2), feedback: "Each H₂ molecule needs two electrons: the charge is 2 × (mol H₂ ÷ mol metal)." }].filter((e) => e.match.value !== M.q) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${M.q}+ (${nH2.toPrecision(3)} ÷ ${p.n} = ${M.q / 2} mol H₂ per mol, so ${M.q} electrons lost)`],
          explanation: `Each mole of ${M.name} gives ${nH2.toPrecision(3)} ÷ ${p.n} = ${M.q / 2} mol of H₂. Making one H₂ takes two electrons, so each ${M.s} atom loses ${M.q} electrons: ${M.s}${M.q}+.`
        },
        equationPart("b", "(b)", "Write the balanced equation for the reaction, including state symbols.", r, true, `With ${M.s}${M.q}+ the chloride is ${f(`${M.s}Cl${M.q}`)}: ${equationText(r, true)}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FE2 · Write an ionic equation
// ---------------------------------------------------------------------------

const IONIC_EASY: Rx[] = [
  { words: "Dilute nitric acid neutralises potassium hydroxide solution.", left: [[1, "H+", "aq"], [1, "OH-", "aq"]], right: [[1, "H2O", "l"]] },
  { words: "Dilute hydrochloric acid neutralises sodium hydroxide solution.", left: [[1, "H+", "aq"], [1, "OH-", "aq"]], right: [[1, "H2O", "l"]] },
  { words: "Silver nitrate solution is added to sodium chloride solution, forming a white precipitate.", left: [[1, "Ag+", "aq"], [1, "Cl-", "aq"]], right: [[1, "AgCl", "s"]] },
  { words: "Silver nitrate solution is added to potassium bromide solution, forming a cream precipitate.", left: [[1, "Ag+", "aq"], [1, "Br-", "aq"]], right: [[1, "AgBr", "s"]] },
  { words: "Silver nitrate solution is added to sodium iodide solution, forming a yellow precipitate.", left: [[1, "Ag+", "aq"], [1, "I-", "aq"]], right: [[1, "AgI", "s"]] },
  { words: "Barium chloride solution is added to sodium sulfate solution, forming a white precipitate.", left: [[1, "Ba 2+", "aq"], [1, "SO4 2-", "aq"]], right: [[1, "BaSO4", "s"]] },
  { words: "Barium nitrate solution is added to dilute sulfuric acid, forming a white precipitate.", left: [[1, "Ba 2+", "aq"], [1, "SO4 2-", "aq"]], right: [[1, "BaSO4", "s"]] },
  { words: "Dilute sulfuric acid neutralises lithium hydroxide solution.", left: [[1, "H+", "aq"], [1, "OH-", "aq"]], right: [[1, "H2O", "l"]] },
  { words: "Silver nitrate solution is added to dilute hydrochloric acid, forming a white precipitate.", left: [[1, "Ag+", "aq"], [1, "Cl-", "aq"]], right: [[1, "AgCl", "s"]] },
  { words: "Calcium nitrate solution is added to sodium carbonate solution, forming a white precipitate.", left: [[1, "Ca 2+", "aq"], [1, "CO3 2-", "aq"]], right: [[1, "CaCO3", "s"]] }
];
const IONIC_MEDIUM: Rx[] = [
  { words: "Solid calcium carbonate reacts with dilute hydrochloric acid.", left: [[1, "CaCO3", "s"], [2, "H+", "aq"]], right: [[1, "Ca 2+", "aq"], [1, "H2O", "l"], [1, "CO2", "g"]] },
  { words: "Solid magnesium carbonate reacts with dilute nitric acid.", left: [[1, "MgCO3", "s"], [2, "H+", "aq"]], right: [[1, "Mg 2+", "aq"], [1, "H2O", "l"], [1, "CO2", "g"]] },
  { words: "Solid copper(II) carbonate reacts with dilute sulfuric acid.", left: [[1, "CuCO3", "s"], [2, "H+", "aq"]], right: [[1, "Cu 2+", "aq"], [1, "H2O", "l"], [1, "CO2", "g"]] },
  { words: "Zinc powder is added to copper(II) sulfate solution.", left: [[1, "Zn", "s"], [1, "Cu 2+", "aq"]], right: [[1, "Zn 2+", "aq"], [1, "Cu", "s"]] },
  { words: "Magnesium ribbon is added to copper(II) sulfate solution.", left: [[1, "Mg", "s"], [1, "Cu 2+", "aq"]], right: [[1, "Mg 2+", "aq"], [1, "Cu", "s"]] },
  { words: "Copper wire is placed in silver nitrate solution.", left: [[1, "Cu", "s"], [2, "Ag+", "aq"]], right: [[1, "Cu 2+", "aq"], [2, "Ag", "s"]] },
  { words: "Chlorine water is added to potassium bromide solution.", left: [[1, "Cl2", "aq"], [2, "Br-", "aq"]], right: [[2, "Cl-", "aq"], [1, "Br2", "aq"]] },
  { words: "Bromine water is added to potassium iodide solution.", left: [[1, "Br2", "aq"], [2, "I-", "aq"]], right: [[2, "Br-", "aq"], [1, "I2", "aq"]] },
  { words: "Magnesium ribbon reacts with dilute hydrochloric acid.", left: [[1, "Mg", "s"], [2, "H+", "aq"]], right: [[1, "Mg 2+", "aq"], [1, "H2", "g"]] }
];
const IONIC_HARD: Rx[] = [
  { words: "Sodium hydrogencarbonate solution reacts with dilute hydrochloric acid.", left: [[1, "HCO3-", "aq"], [1, "H+", "aq"]], right: [[1, "H2O", "l"], [1, "CO2", "g"]] },
  { words: "Sodium hydroxide solution is added to iron(III) chloride solution, forming a brown precipitate.", left: [[1, "Fe 3+", "aq"], [3, "OH-", "aq"]], right: [[1, "Fe(OH)3", "s"]] },
  { words: "Sodium hydroxide solution is added to aluminium sulfate solution, forming a white precipitate.", left: [[1, "Al 3+", "aq"], [3, "OH-", "aq"]], right: [[1, "Al(OH)3", "s"]] },
  { words: "Potassium carbonate solution reacts with dilute nitric acid.", left: [[1, "CO3 2-", "aq"], [2, "H+", "aq"]], right: [[1, "H2O", "l"], [1, "CO2", "g"]] },
  { words: "Lead(II) nitrate solution is added to potassium iodide solution, forming a yellow precipitate.", left: [[1, "Pb 2+", "aq"], [2, "I-", "aq"]], right: [[1, "PbI2", "s"]] },
  { words: "Ammonia solution is added to dilute sulfuric acid.", left: [[1, "NH3", "aq"], [1, "H+", "aq"]], right: [[1, "NH4+", "aq"]] }
];
// Four close ionic equations for a precipitation (one right).
const PICK: Array<{ words: string; right: string; wrong: Array<[string, string]> }> = [
  { words: "copper(II) sulfate solution and sodium hydroxide solution are mixed, forming a blue precipitate", right: "Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)", wrong: [["Cu²⁺(aq) + OH⁻(aq) → CuOH(s)", "Copper(II) has a 2+ charge, so it needs two hydroxide ions."], ["CuSO₄(aq) + 2NaOH(aq) → Cu(OH)₂(s) + Na₂SO₄(aq)", "That is the full equation: an ionic equation leaves out the spectator ions."], ["Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(aq)", "The copper(II) hydroxide is a precipitate: (s), not (aq)."]] },
  { words: "magnesium is added to dilute sulfuric acid", right: "Mg(s) + 2H⁺(aq) → Mg²⁺(aq) + H₂(g)", wrong: [["Mg(s) + H⁺(aq) → Mg²⁺(aq) + H₂(g)", "The charges and hydrogen atoms don't balance."], ["Mg(s) + 2H⁺(aq) + SO₄²⁻(aq) → MgSO₄(aq) + H₂(g)", "Sulfate is a spectator ion: it doesn't change, so it is left out."], ["Mg²⁺(aq) + 2H⁺(aq) → Mg(s) + H₂(g)", "Magnesium is the solid reactant; it forms Mg²⁺."]] },
  { words: "barium chloride solution and sodium carbonate solution are mixed, forming a white precipitate", right: "Ba²⁺(aq) + CO₃²⁻(aq) → BaCO₃(s)", wrong: [["Ba²⁺(aq) + 2CO₃²⁻(aq) → Ba(CO₃)₂(s)", "Ba²⁺ and CO₃²⁻ combine 1 : 1."], ["Ba⁺(aq) + CO₃⁻(aq) → BaCO₃(s)", "Barium ions are 2+ and carbonate ions 2−."], ["BaCl₂(aq) + Na₂CO₃(aq) → BaCO₃(s) + 2NaCl(aq)", "That is the full equation, with the spectator ions."]] }
];

/** Sub- and superscript digits and signs to plain text, so option ids made from the words stay distinct. */
const fold = (t: string) => t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (ch) => String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(ch) >= 0 ? "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(ch) : "₀₁₂₃₄₅₆₇₈₉".indexOf(ch))).replace(/⁺/g, "plus").replace(/⁻/g, "minus").replace(/→/g, "gives").replace(/=/g, " double ");
export function pickEquation(id: string, label: string, stem: string, right: string, wrong: Array<[string, string]>, explanation: string): QuestionPart {
  const opt = (text: string, feedback?: string) => ({ id: slug(fold(text)), text, ...(feedback ? { feedback } : {}) });
  return { id, label, stem, boxes: [{ id: "c", label: "Answer:", answer: { type: "choice", answer: slug(fold(right)), options: [opt(right), ...wrong.map(([t, fb]) => opt(t, fb))] } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${right}`], explanation };
}

type FE2 = { e: number; m: number; h: number; k: number; v: number };

export const fe2: Pattern<FE2> = {
  pick(rng) {
    return { e: rng.int(0, IONIC_EASY.length - 1), m: rng.int(0, IONIC_MEDIUM.length - 1), h: rng.int(0, IONIC_HARD.length - 1), k: rng.int(0, PICK.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const ask = (r: Rx, id = "a", label = "(a)") => equationPart(id, label, `${r.words} Write the ionic equation for the reaction, including state symbols.`, r, true, `${equationText(r, true)}. The ions that don't change (spectator ions) are left out.`);
    if (difficulty === "easy") {
      const extra = [
        pickOne("b", "(b)", "Which state symbol is used for a precipitate?", "(s)", [["(aq)", "(aq) means dissolved in water; a precipitate is an insoluble solid."], ["(l)", "(l) is a pure liquid."], ["(g)", "(g) is a gas."]], "A precipitate is an insoluble solid that forms in a solution: (s)."),
        pickOne("b", "(b)", "What does the state symbol (aq) mean?", "dissolved in water", [["a pure liquid", "A pure liquid is (l)."], ["a solid that forms in water", "That is a precipitate, (s)."], ["a gas given off from water", "A gas is (g)."]], "(aq), aqueous, means dissolved in water."),
        pickOne("b", "(b)", "Why are spectator ions left out of an ionic equation?", "they are unchanged by the reaction", [["they are not present in the solution", "They are present, before and after the reaction."], ["they form the precipitate", "The ions that form the precipitate take part, so they are in the equation."], ["they have no charge", "Spectator ions are charged; they just don't change."]], "Spectator ions are in the solution before and after the reaction, unchanged, so they cancel out.")
      ][p.k % 3];
      return { stem: "This question is about ionic equations.", parts: [ask(IONIC_EASY[p.e]), extra] };
    }
    if (difficulty === "medium") return { stem: "This question is about ionic equations.", parts: [ask(IONIC_MEDIUM[p.m]), pickOne("b", "(b)", "What is a spectator ion?", "an ion that is present but does not change in the reaction", [["an ion that forms a precipitate", "A precipitate takes part in the reaction."], ["an ion that is oxidised", "An oxidised ion changes, so it is not a spectator."], ["a hydrogen ion in an acid", "H⁺ ions usually take part in the reaction."]], "Spectator ions are in the solution before and after, unchanged, so they are left out of the ionic equation.")] };
    const P = PICK[p.k];
    return {
      stem: "This question is about ionic equations.",
      parts: [
        ask(IONIC_HARD[p.h]),
        pickEquation("b", "(b)", `Which is the correct ionic equation for the reaction when ${P.words}?`, P.right, P.wrong, `${P.right}: spectator ions are left out, charges balance and the precipitate or gas has the right state symbol.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FE3 · Observations and moving ions
// ---------------------------------------------------------------------------

const SALTS: Array<{ name: string; cation: string; cColour: string; anion: string; aColour: string }> = [
  { name: "copper(II) chromate(VI)", cation: "Cu 2+", cColour: "blue", anion: "CrO4 2-", aColour: "yellow" },
  { name: "copper(II) dichromate(VI)", cation: "Cu 2+", cColour: "blue", anion: "Cr2O7 2-", aColour: "orange" },
  { name: "nickel(II) chromate(VI)", cation: "Ni 2+", cColour: "green", anion: "CrO4 2-", aColour: "yellow" },
  { name: "cobalt(II) dichromate(VI)", cation: "Co 2+", cColour: "pink", anion: "Cr2O7 2-", aColour: "orange" },
  { name: "copper(II) manganate(VII)", cation: "Cu 2+", cColour: "blue", anion: "MnO4-", aColour: "purple" }
];
const ONE_COLOUR: Array<{ name: string; ion: string; colour: string; to: "negative" | "positive" }> = [
  { name: "copper(II) sulfate", ion: "Cu 2+", colour: "blue", to: "negative" }, { name: "potassium manganate(VII)", ion: "MnO4-", colour: "purple", to: "positive" },
  { name: "potassium chromate(VI)", ion: "CrO4 2-", colour: "yellow", to: "positive" }, { name: "nickel(II) sulfate", ion: "Ni 2+", colour: "green", to: "negative" },
  { name: "cobalt(II) chloride", ion: "Co 2+", colour: "pink", to: "negative" }, { name: "potassium dichromate(VI)", ion: "Cr2O7 2-", colour: "orange", to: "positive" }
];
const MIGRATION: Point[] = [
  { id: "paper", text: "Soak filter paper (or agar) in an electrolyte and place a crystal or spot of the salt in the middle", accept: [["filter paper|paper|agar|gel|microscope slide|slide", "damp|wet|soak*|moist*|electrolyte|salt solution|place*|crystal|spot|middle|centre|center"]] },
  { id: "dc", text: "Connect the ends to a d.c. supply (electrodes at each end)", accept: [["dc|d c|direct current|battery|power supply|power pack|cell|voltage|electrodes|clip*|connect*"]] },
  { id: "move", text: "The coloured ion moves towards the oppositely charged electrode (the colour spreads one way)", accept: [["colour*|color*|ion*", "move*|travel*|spread*|migrat*|drift*", "electrode|negative|positive|cathode|anode|opposite*|terminal"]], reject: [["same charge|same charged|like charge"]] }
];

type FE3 = { s: number; o: number; side: number };

export const fe3: Pattern<FE3> = {
  pick(rng) {
    return { s: rng.int(0, SALTS.length - 1), o: rng.int(0, ONE_COLOUR.length - 1), side: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const O = ONE_COLOUR[p.o];
    const one = pickOne("a", "(a)", `A crystal of ${O.name} is placed in the middle of damp filter paper connected to a d.c. supply. The ${O.colour} colour is due to the ${f(O.ion)} ion. Towards which electrode does the ${O.colour} colour move?`, `the ${O.to} electrode`, [[`the ${O.to === "negative" ? "positive" : "negative"} electrode`, `${f(O.ion)} is ${O.to === "negative" ? "positive" : "negative"}, so it is attracted to the oppositely charged electrode.`], ["it stays in the middle", "Ions are charged, so they move in an electric field."], ["it spreads equally both ways", "Only diffusion spreads equally; the field pulls the ion one way."]], `${f(O.ion)} is ${O.to === "negative" ? "a positive ion (cation)" : "a negative ion (anion)"}, so it moves towards the ${O.to} electrode.`);
    if (difficulty === "easy") return { stem: "Coloured ions can be seen moving in an electric field.", parts: [one] };
    const S = SALTS[p.s];
    if (difficulty === "medium") {
      const atNeg = pickOne("a", "(a)", `A crystal of ${S.name} is placed on damp filter paper between two electrodes connected to a d.c. supply. What colour appears near the negative electrode?`, S.cColour, [[S.aColour, `${cap(S.aColour)} is the colour of ${f(S.anion)}, a negative ion: it moves to the positive electrode.`], ["colourless", `The ${S.cColour} ${f(S.cation)} ion is coloured.`], [S.cColour === "green" ? "blue" : "green", "Use the colour of the cation in this salt."]], `${f(S.cation)} (${S.cColour}) is positive, so it moves to the negative electrode.`);
      const atPos = pickOne("b", "(b)", "What colour appears near the positive electrode?", S.aColour, [[S.cColour, `${cap(S.cColour)} is the colour of ${f(S.cation)}, a positive ion: it moves to the negative electrode.`], ["colourless", `The ${f(S.anion)} ion is ${S.aColour}.`], [S.aColour === "purple" ? "orange" : "purple", "Use the colour of the anion in this salt."]], `${f(S.anion)} (${S.aColour}) is negative, so it moves to the positive electrode.`);
      return { stem: "This question is about the movement of ions.", parts: [atNeg, atPos] };
    }
    return {
      stem: "A student wants to show that ions in a salt move when a voltage is applied.",
      parts: [
        explain("a", "(a)", `Describe an experiment, using ${S.name}, that shows ions move. Include what is seen.`, MIGRATION, 3, `Soak filter paper in an electrolyte (e.g. dilute ammonia solution) on a microscope slide and place a crystal of ${S.name} in the middle. Clip electrodes to each end and connect a d.c. supply. Over time ${S.cColour} spreads towards the negative electrode (the ${f(S.cation)} ions) and ${S.aColour} towards the positive electrode (the ${f(S.anion)} ions).`),
        { ...one, id: "b", label: "(b)" }
      ]
    };
  }
};
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------
// FE4 · Name the reaction type, or a formula from configurations
// ---------------------------------------------------------------------------

const TYPED: Array<{ eq: Rx; type: string }> = [
  { eq: { words: "", left: [[1, "NaOH", "aq"], [1, "HCl", "aq"]], right: [[1, "NaCl", "aq"], [1, "H2O", "l"]] }, type: "neutralisation" },
  { eq: { words: "", left: [[1, "Zn", "s"], [1, "CuSO4", "aq"]], right: [[1, "ZnSO4", "aq"], [1, "Cu", "s"]] }, type: "displacement" },
  { eq: { words: "", left: [[1, "AgNO3", "aq"], [1, "NaCl", "aq"]], right: [[1, "AgCl", "s"], [1, "NaNO3", "aq"]] }, type: "precipitation" },
  { eq: { words: "", left: [[1, "CaCO3", "s"]], right: [[1, "CaO", "s"], [1, "CO2", "g"]] }, type: "thermal decomposition" },
  { eq: { words: "", left: [[1, "CuO", "s"], [1, "H2SO4", "aq"]], right: [[1, "CuSO4", "aq"], [1, "H2O", "l"]] }, type: "neutralisation" },
  { eq: { words: "", left: [[1, "Cl2", "aq"], [2, "KBr", "aq"]], right: [[2, "KCl", "aq"], [1, "Br2", "aq"]] }, type: "displacement" },
  { eq: { words: "", left: [[1, "BaCl2", "aq"], [1, "Na2SO4", "aq"]], right: [[1, "BaSO4", "s"], [2, "NaCl", "aq"]] }, type: "precipitation" },
  { eq: { words: "", left: [[2, "Mg(NO3)2", "s"]], right: [[2, "MgO", "s"], [4, "NO2", "g"], [1, "O2", "g"]] }, type: "thermal decomposition" }
];
const TYPES = ["neutralisation", "displacement", "precipitation", "thermal decomposition"];
const NOT_NEUTRAL: Rx[] = [
  { words: "", left: [[1, "Mg", "s"], [2, "HCl", "aq"]], right: [[1, "MgCl2", "aq"], [1, "H2", "g"]] },
  { words: "", left: [[1, "Zn", "s"], [1, "H2SO4", "aq"]], right: [[1, "ZnSO4", "aq"], [1, "H2", "g"]] },
  { words: "", left: [[2, "Na", "s"], [2, "H2O", "l"]], right: [[2, "NaOH", "aq"], [1, "H2", "g"]] }
];
const NEUTRAL: Rx[] = [
  { words: "", left: [[1, "KOH", "aq"], [1, "HNO3", "aq"]], right: [[1, "KNO3", "aq"], [1, "H2O", "l"]] },
  { words: "", left: [[1, "MgO", "s"], [2, "HCl", "aq"]], right: [[1, "MgCl2", "aq"], [1, "H2O", "l"]] },
  { words: "", left: [[1, "NH3", "aq"], [1, "HCl", "aq"]], right: [[1, "NH4Cl", "aq"]] },
  { words: "", left: [[1, "Ca(OH)2", "aq"], [2, "HCl", "aq"]], right: [[1, "CaCl2", "aq"], [2, "H2O", "l"]] },
  { words: "", left: [[2, "NaOH", "aq"], [1, "H2SO4", "aq"]], right: [[1, "Na2SO4", "aq"], [2, "H2O", "l"]] }
];
const CONFIGS: Array<{ s: string; config: string; ion: number }> = [
  { s: "Na", config: "1s² 2s² 2p⁶ 3s¹", ion: 1 }, { s: "Mg", config: "1s² 2s² 2p⁶ 3s²", ion: 2 }, { s: "Al", config: "1s² 2s² 2p⁶ 3s² 3p¹", ion: 3 },
  { s: "Li", config: "1s² 2s¹", ion: 1 }, { s: "Ca", config: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s²", ion: 2 }, { s: "K", config: "1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹", ion: 1 }
];
const NONMETALS: Array<{ s: string; config: string; ion: number }> = [
  { s: "F", config: "1s² 2s² 2p⁵", ion: -1 }, { s: "O", config: "1s² 2s² 2p⁴", ion: -2 }, { s: "N", config: "1s² 2s² 2p³", ion: -3 },
  { s: "Cl", config: "1s² 2s² 2p⁶ 3s² 3p⁵", ion: -1 }, { s: "S", config: "1s² 2s² 2p⁶ 3s² 3p⁴", ion: -2 }
];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

type FE4 = { t: number; nn: number; nt: number[]; m: number; x: number };

export const fe4: Pattern<FE4> = {
  pick(rng) {
    return { t: rng.int(0, TYPED.length - 1), nn: rng.int(0, NOT_NEUTRAL.length - 1), nt: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 3), m: rng.int(0, CONFIGS.length - 1), x: rng.int(0, NONMETALS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const T = TYPED[p.t];
      return { stem: `Consider this reaction. ${equationTex(T.eq)}`, parts: [pickOne("a", "(a)", "What type of reaction is this?", T.type, TYPES.filter((t) => t !== T.type).map((t) => [t, ({ neutralisation: "Neutralisation is an acid reacting with a base to give a salt and water.", displacement: "In displacement a more reactive element replaces a less reactive one.", precipitation: "Precipitation is when two solutions form an insoluble solid.", "thermal decomposition": "Thermal decomposition is one substance breaking down on heating." } as Record<string, string>)[t]] as [string, string]), `This is ${T.type}.`)] };
    }
    if (difficulty === "medium") {
      const odd = NOT_NEUTRAL[p.nn];
      const others = p.nt.map((k) => NEUTRAL[k]);
      return { stem: "Some reactions of acids are shown.", parts: [pickOne("a", "(a)", "Which reaction is not a neutralisation?", equationText(odd, false), others.map((r) => [equationText(r, false), "This is an acid reacting with a base (or alkali) to form a salt (and water): a neutralisation."] as [string, string]), `${equationText(odd, false)} is a metal reacting with ${odd.left[1][1] === "H2O" ? "water" : "an acid"} to give hydrogen: a redox reaction, not a neutralisation.`)] };
    }
    const A = CONFIGS[p.m];
    const B = NONMETALS[p.x];
    const g = gcd(A.ion, -B.ion);
    const a = -B.ion / g;
    const b = A.ion / g;
    const formula = `${A.s}${a > 1 ? a : ""}${B.s}${b > 1 ? b : ""}`;
    return {
      stem: `Element A has the electronic configuration ${A.config}. Element B has the electronic configuration ${B.config}.`,
      parts: [{
        id: "a",
        label: "(a)",
        stem: "Give the formula of the compound formed between A and B, using their chemical symbols.",
        boxes: [{ id: "v", label: "Formula:", answer: { type: "chem-formula", value: formula } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${formula}`],
        explanation: `A is ${A.s}: it loses ${A.ion} electron${A.ion > 1 ? "s" : ""} to form ${A.s}${A.ion > 1 ? A.ion : ""}+. B is ${B.s}: it gains ${-B.ion} to form ${B.s}${-B.ion > 1 ? -B.ion : ""}−. Balancing the charges gives ${f(formula)}.`
      }]
    };
  }
};
