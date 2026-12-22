// Empirical and molecular formulae (pattern catalogue: content/chemistry/analysis/patterns/empirical-formulae.md).
// Spec 1I (1.31–1.33, 1.36), both papers. Formulae are typed (chem-formula, any order of the atoms).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { readFormula } from "@/features/marking/answers/chemistry";
import { AR, ELEMENT_NAME, calc, explain, fmt, sig, tex, type Pattern, type Point } from "./common";
import { mr, near } from "./moles-and-reacting-masses";

const formulaSpec = (f: string): ChemFormulaSpec => ({ type: "chem-formula", value: f, match: "composition" });
const atomsOf = (f: string) => [...readFormula(f)[0].atoms];

/** [empirical formula, molecular formula (or the same), name for the stem]. Ratios include 1.5 and 1.33. */
const TWO: Array<[string, string, string]> = [
  ["CH2", "C3H6", "a hydrocarbon"], ["CH3", "C2H6", "a hydrocarbon"], ["CH", "C6H6", "a hydrocarbon"], ["C2H5", "C4H10", "a hydrocarbon"],
  ["NO2", "N2O4", "an oxide of nitrogen"], ["P2O5", "P4O10", "an oxide of phosphorus"], ["HO", "H2O2", "a compound of hydrogen and oxygen"],
  ["Fe2O3", "Fe2O3", "an oxide of iron"], ["Al2O3", "Al2O3", "an oxide of aluminium"], ["SO3", "SO3", "an oxide of sulfur"],
  ["Fe3O4", "Fe3O4", "an oxide of iron"], ["C3H8", "C3H8", "a hydrocarbon"], ["CH4", "CH4", "a hydrocarbon"], ["CuO", "CuO", "an oxide of copper"]
];
const THREE: Array<[string, string, string]> = [
  ["CH2O", "C6H12O6", "a sugar"], ["CH2O", "C2H4O2", "an acid"], ["C2H4O", "C4H8O2", "an ester"], ["C2H6O", "C2H6O", "an alcohol"],
  ["C3H6O", "C3H6O", "a compound of carbon, hydrogen and oxygen"], ["C2H3Cl", "C2H3Cl", "a monomer"], ["CH2Cl", "C2H4Cl2", "a chlorinated hydrocarbon"],
  ["Na2SO4", "Na2SO4", "a salt"], ["KNO3", "KNO3", "a salt"], ["MgSO4", "MgSO4", "a salt"], ["CaCO3", "CaCO3", "a compound"], ["NaHCO3", "NaHCO3", "a compound"]
];

/** A wrong formula from rounding a ratio like 1.5 or 1.33 to the nearest whole number. */
function roundingSlip(f: string): string | null {
  const atoms = atomsOf(f);
  const least = Math.min(...atoms.map(([, n]) => n));
  if (least === 1) return null;
  const slip = atoms.map(([el, n]) => [el, Math.round(n / least)] as const);
  return slip.map(([el, n]) => el + (n > 1 ? n : "")).join("");
}

/** Whether dividing the printed masses by Ar gives each atom count to within 2%. */
function ratioHolds(atoms: Array<[string, number]>, shown: number[]): boolean {
  const moles = atoms.map(([el], i) => shown[i] / AR[el]);
  const unit = moles[0] / atoms[0][1];
  return atoms.every(([, n], i) => Math.abs(moles[i] / unit - n) <= 0.02 * n);
}

type EF1 = { c: number; scale: number; pct: boolean };

export const ef1: Pattern<EF1> = {
  pick(rng) {
    return { c: rng.int(0, 13), scale: rng.pick([0.05, 0.1, 0.2, 0.25, 0.5]), pct: rng.bool() };
  },
  accept(p, difficulty) {
    const list = difficulty === "medium" ? THREE : difficulty === "hard" ? [...TWO, ...THREE].filter(([e, m]) => e !== m) : TWO;
    if (p.c >= list.length) return false;
    // The ratio worked out from the numbers as printed must still give the formula.
    const atoms = atomsOf(list[p.c][0]);
    const masses = atoms.map(([el, n]) => sig(n * AR[el] * p.scale, 4));
    const total = masses.reduce((a, b) => a + b, 0);
    const shown = p.pct ? masses.map((m) => Math.round((m / total) * 1000) / 10) : masses;
    return ratioHolds(atoms, shown);
  },
  build(p, difficulty): QuestionContent {
    const list = difficulty === "medium" ? THREE : difficulty === "hard" ? [...TWO, ...THREE].filter(([e, m]) => e !== m) : TWO;
    const [emp, mol, what] = list[p.c];
    const atoms = atomsOf(emp);
    const masses = atoms.map(([el, n]) => sig(n * AR[el] * p.scale, 4));
    const total = masses.reduce((a, b) => a + b, 0);
    const pcts = masses.map((m) => Math.round((m / total) * 1000) / 10);
    const data = p.pct
      ? `It contains, by mass, ${atoms.map(([el], i) => `${fmt(pcts[i])}% ${ELEMENT_NAME[el]}`).join(", ").replace(/, ([^,]*)$/, " and $1")}.`
      : `A sample contains ${atoms.map(([el], i) => `${fmt(masses[i])} g of ${ELEMENT_NAME[el]}`).join(", ").replace(/, ([^,]*)$/, " and $1")}.`;
    const [firstEl] = atoms[0];
    const firstMoles = (p.pct ? pcts[0] : masses[0]) / AR[firstEl];
    const slip = roundingSlip(emp);
    const ars = `[\\(A_r\\): ${atoms.map(([el]) => `${el} = ${fmt(AR[el])}`).join(", ")}]`;
    const empPart: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Calculate the empirical formula of the compound. ${ars}`,
      boxes: [
        { id: "n", label: `${p.pct ? "Amount (per 100 g)" : "Amount"} of ${ELEMENT_NAME[firstEl]} in mol:`, answer: near(sig(firstMoles, 3)) },
        { id: "v", label: "Empirical formula:", answer: formulaSpec(emp), ...(slip ? { commonErrors: [{ match: formulaSpec(slip), feedback: "A ratio like 1.5 or 1.33 must not be rounded: multiply every number in the ratio by 2 or 3 to make whole numbers." }] } : {}) }
      ],
      rule: { kind: "final", final: "v", marks: 3, method: [{ box: "n", marks: 1 }] },
      markScheme: [
        `M1 divides each ${p.pct ? "percentage" : "mass"} by \\(A_r\\): ${atoms.map(([el], i) => `${el} ${fmt(p.pct ? pcts[i] : masses[i])} ÷ ${fmt(AR[el])} = ${fmt(sig((p.pct ? pcts[i] : masses[i]) / AR[el], 3))}`).join("; ")}`,
        "M2 divides by the smallest to find the simplest whole-number ratio",
        `A1 ${emp} (atoms in any order)`,
        "M2 comes with the correct answer (no working box for it)."
      ],
      explanation: `Divide each ${p.pct ? "percentage" : "mass"} by the element's \\(A_r\\), then divide by the smallest answer: the ratio is ${atoms.map(([el, n]) => `${el} ${n}`).join(" : ")}, so the empirical formula is \\(${tex(emp)}\\).`
    };
    if (difficulty !== "hard") return { stem: `Compound X is ${what}. ${data}`, parts: [empPart] };
    const M = mr(mol);
    const molPart: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `The relative formula mass (\\(M_r\\)) of X is ${fmt(M)}. Find its molecular formula.`,
      boxes: [
        { id: "m", label: "\\(M_r\\) of the empirical formula:", answer: near(mr(emp)) },
        { id: "v", label: "Molecular formula:", answer: { type: "chem-formula", value: mol, match: "composition" }, commonErrors: [{ match: formulaSpec(emp), feedback: "That is the empirical formula: divide the \\(M_r\\) by the empirical formula's \\(M_r\\) and multiply up." }] }
      ],
      rule: { kind: "final", final: "v", marks: 2, method: [{ box: "m", marks: 1 }] },
      markScheme: [`M1 \\(M_r\\) of ${emp} = ${fmt(mr(emp))} and ${fmt(M)} ÷ ${fmt(mr(emp))} = ${fmt(M / mr(emp))}`, `A1 ${mol}`],
      explanation: `\\(M_r\\) of \\(${tex(emp)}\\) = ${fmt(mr(emp))}; ${fmt(M)} ÷ ${fmt(mr(emp))} = ${fmt(M / mr(emp))}, so the molecular formula is \\(${tex(mol)}\\).`
    };
    return { stem: `Compound X is ${what}. ${data}`, parts: [empPart, molPart] };
  }
};

// ---------------------------------------------------------------------------
// EF2 · Formula of a metal oxide from a crucible experiment
// ---------------------------------------------------------------------------

const METALS: Array<[string, string]> = [["Mg", "MgO"], ["Cu", "CuO"], ["Zn", "ZnO"], ["Sn", "SnO2"], ["Ca", "CaO"]];

export const LID: Point[] = [
  { id: "oxygen", text: "Lifting the lid lets oxygen (air) in to react with the metal", accept: [["oxygen|air", "in|into|enter*|reach*|react*|supply|get to|gets to|more"]], reject: [["oxygen out|air out|oxygen escap*|air escap*|keep oxygen|keeps oxygen|stop oxygen|stops oxygen|oxygen leav*|gases out|gas out"]] },
  { id: "escape", text: "Lifting it only a little (and putting it back) stops the oxide (white smoke) escaping", accept: [["not|stop*|prevent*|doesnt|dont|without|no|so none|isnt", "escap*|lost|leav*|get out|gets out|blown away|blow away", "oxide|product|solid|powder|smoke|fume*|mass|magnesium|copper|zinc|tin|calcium|any"]], reject: [["oxygen escap*|air escap*|oxygen out"]] }
];
const CONSTANT: Point[] = [
  { id: "all", text: "Heating to constant mass makes sure all the metal has reacted (with oxygen)", accept: [["all|complete*|fully|no more|finished|entirely|completely", "react*|oxidis*|burn*|metal|magnesium|copper|zinc|tin|calcium|combin*"]] }
];

type EF2 = { m: number; crucible: number; metal: number };

export const ef2: Pattern<EF2> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), crucible: rng.int(2200, 3600) / 100, metal: rng.int(24, 96) / 100 };
  },
  accept(p) {
    const [metal, oxide] = METALS[p.m];
    const oxMass = Math.round((p.metal * mr(oxide)) / AR[metal] / atomsOf(oxide).find(([el]) => el === metal)![1] * 100) / 100;
    return oxMass - p.metal >= 0.1 && ratioHolds(atomsOf(oxide), atomsOf(oxide).map(([el]) => (el === metal ? p.metal : Math.round((oxMass - p.metal) * 100) / 100)));
  },
  build(p, difficulty): QuestionContent {
    const [metal, oxide] = METALS[p.m];
    const oxMass = Math.round((p.metal * mr(oxide)) / AR[metal] / atomsOf(oxide).find(([el]) => el === metal)![1] * 100) / 100;
    const oMass = Math.round((oxMass - p.metal) * 100) / 100;
    const before = Math.round((p.crucible + p.metal) * 100) / 100;
    const after = Math.round((p.crucible + oxMass) * 100) / 100;
    const name = ELEMENT_NAME[metal];
    const stem = `A student heats ${name} in a crucible with a lid until it has all reacted with oxygen in the air.\nMass of empty crucible and lid = ${p.crucible.toFixed(2)} g\nMass of crucible, lid and ${name} = ${before.toFixed(2)} g\nMass of crucible, lid and oxide after heating = ${after.toFixed(2)} g`;
    const masses: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Calculate the mass of ${name} used and the mass of oxygen that combined with it.`,
      boxes: [
        { id: "metal", label: `Mass of ${name} in g:`, answer: { type: "number", value: p.metal, accuracy: { kind: "exact" } }, commonErrors: [{ match: { type: "number", value: before, accuracy: { kind: "exact" } }, feedback: "Take away the mass of the empty crucible and lid." }] },
        { id: "oxygen", label: "Mass of oxygen in g:", answer: { type: "number", value: oMass, accuracy: { kind: "exact" } } }
      ],
      rule: { kind: "each", marks: { metal: 1, oxygen: 1 } },
      markScheme: [`B1 ${before.toFixed(2)} − ${p.crucible.toFixed(2)} = ${p.metal.toFixed(2)} g`, `B1 ${after.toFixed(2)} − ${before.toFixed(2)} = ${oMass.toFixed(2)} g`],
      explanation: `Mass of ${name} = ${before.toFixed(2)} − ${p.crucible.toFixed(2)} = ${p.metal.toFixed(2)} g. The mass gained is oxygen: ${after.toFixed(2)} − ${before.toFixed(2)} = ${oMass.toFixed(2)} g.`
    };
    const nM = p.metal / AR[metal];
    const formula: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Use the masses to calculate the empirical formula of the oxide. [\\(A_r\\): ${metal} = ${fmt(AR[metal])}, O = 16]`,
      boxes: [
        { id: "n", label: `Amount of ${name} in mol:`, answer: near(sig(nM, 3)) },
        { id: "v", label: "Empirical formula:", answer: formulaSpec(oxide) }
      ],
      rule: { kind: "final", final: "v", marks: 3, method: [{ box: "n", marks: 1 }] },
      markScheme: [`M1 ${p.metal.toFixed(2)} ÷ ${fmt(AR[metal])} = ${fmt(sig(nM, 3))} and ${oMass.toFixed(2)} ÷ 16 = ${fmt(sig(oMass / 16, 3))}`, "M2 simplest whole-number ratio", `A1 ${oxide}`, "M2 comes with the correct answer (no working box for it)."],
      explanation: `${metal}: ${p.metal.toFixed(2)} ÷ ${fmt(AR[metal])} = ${fmt(sig(nM, 3))} mol; O: ${oMass.toFixed(2)} ÷ 16 = ${fmt(sig(oMass / 16, 3))} mol. The ratio is ${atomsOf(oxide).map(([el, n]) => `${el} ${n}`).join(" : ")}, so the formula is \\(${tex(oxide)}\\).`
    };
    if (difficulty === "easy") return { stem, parts: [masses] };
    if (difficulty === "medium") return { stem, parts: [masses, formula] };
    return {
      stem,
      parts: [
        { ...formula, id: "a", label: "(a)" },
        explain("b", "(b)", "During heating the student lifts the lid a little from time to time. Explain why.", LID, 2, "Lifting the lid lets air in so the oxygen can react with the metal; lifting it only slightly stops the solid oxide escaping as smoke, which would make the mass too low."),
        explain("c", "(c)", "The student heats the crucible, cools it and weighs it again, repeating until the mass stops changing. Why?", CONSTANT, 1, "When the mass no longer changes, all the metal has reacted with oxygen, so the mass of oxygen is right.")
      ]
    };
  }
};
