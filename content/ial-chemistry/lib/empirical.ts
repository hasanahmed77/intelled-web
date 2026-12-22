// Empirical formulae, yield and atom economy (pattern catalogue: content/ial-chemistry/analysis/patterns/empirical-formulae-and-yield.md).
// Spec 1C, Unit 1. Formulae are typed (M-21 chem-formula, any order of atoms for an empirical formula).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { AR, arData, atoms, calc, f, fmt, mr, perr, pickOne, plain, sig, stdForm, tex, type Pattern } from "./common";
import { eqn } from "./moles";

const n3 = (v: number) => plain(v, 3);
const sf3 = (v: number) => (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3 ? `\\(${stdForm(v)}\\)` : v.toPrecision(3));
const g3 = (v: number) => (v >= 1000 ? fmt(v) : v.toPrecision(3));
const formulaSpec = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });
const NAME: Record<string, string> = { C: "carbon", H: "hydrogen", O: "oxygen", N: "nitrogen", Cl: "chlorine", S: "sulfur", Fe: "iron", Cu: "copper", Mg: "magnesium", Al: "aluminium", P: "phosphorus", Na: "sodium", K: "potassium", Ca: "calcium", Br: "bromine" };

// ---------------------------------------------------------------------------
// EF1 · Empirical and molecular formula
// ---------------------------------------------------------------------------

type Cmpd = { ef: string; mol?: string; name?: string };
const TWO: Cmpd[] = [
  { ef: "CuO" }, { ef: "Cu2O" }, { ef: "MgO" }, { ef: "SO2" }, { ef: "SO3" }, { ef: "CH4" }, { ef: "CH2", mol: "C3H6" }, { ef: "CH3", mol: "C2H6" },
  { ef: "NO2", mol: "N2O4" }, { ef: "Na2O" }, { ef: "K2O" }, { ef: "CaO" }, { ef: "SiO2" }, { ef: "CH", mol: "C6H6" }
];
const THREE: Cmpd[] = [
  { ef: "CH2O", mol: "C6H12O6", name: "glucose" }, { ef: "C2H4O", mol: "C4H8O2", name: "an ester" }, { ef: "CH4O", mol: "CH4O", name: "an alcohol" },
  { ef: "C2H6O", mol: "C2H6O", name: "an alcohol" }, { ef: "C3H6O", mol: "C3H6O", name: "a ketone" }, { ef: "C4H10O", mol: "C4H10O", name: "an alcohol" },
  { ef: "CH2O2", mol: "CH2O2", name: "a carboxylic acid" }, { ef: "CH4N2O", mol: "CH4N2O", name: "urea" }, { ef: "C2H5Cl", mol: "C2H5Cl", name: "a halogenoalkane" },
  { ef: "C3H8O", mol: "C3H8O", name: "an alcohol" }, { ef: "C2H3Cl", mol: "C2H3Cl", name: "a monomer" }, { ef: "C2H7N", mol: "C2H7N", name: "an amine" }
];
const FRACTION: Cmpd[] = [
  { ef: "Fe2O3" }, { ef: "Al2O3" }, { ef: "P2O5", mol: "P4O10" }, { ef: "C3H8", mol: "C3H8" }, { ef: "C2H5", mol: "C4H10" }, { ef: "C3H4", mol: "C9H12" },
  { ef: "C2H3", mol: "C4H6" }, { ef: "C5H12", mol: "C5H12" }, { ef: "C3H8O3", mol: "C3H8O3" }, { ef: "C4H6O5", mol: "C4H6O5" }, { ef: "Cr2O3" }, { ef: "Mn3O4" }, { ef: "C3H5O", mol: "C6H10O2" }, { ef: "C2H3O2", mol: "C4H6O4" }, { ef: "C3H7", mol: "C6H14" }, { ef: "C4H9", mol: "C8H18" }, { ef: "C2H3O", mol: "C4H6O2" }
];

const order = (els: string[]) => [...els].sort((a, b) => (a === "C" ? -1 : b === "C" ? 1 : a === "H" ? -1 : b === "H" ? 1 : 0));

function percentages(ef: string) {
  const a = atoms(ef);
  const M = [...a].reduce((s, [el, n]) => s + AR[el] * n, 0);
  const els = order([...a.keys()]);
  const pct = els.map((el) => Math.round(((AR[el] * a.get(el)!) / M) * 1000) / 10);
  // Make them add to 100.0 exactly by adjusting the last.
  pct[pct.length - 1] = Math.round((100 - pct.slice(0, -1).reduce((s, x) => s + x, 0)) * 10) / 10;
  return { els, pct, counts: els.map((el) => a.get(el)!) };
}

function efPart(id: string, label: string, ef: string, byDifference: boolean, what: string, sample = 0): QuestionPart {
  const { els, pct, counts } = percentages(ef);
  // With a sample mass, the data are masses in grams (to 3 sf) instead of percentages.
  const masses = els.map((_, j) => Number(((pct[j] * sample) / 100).toPrecision(3)));
  const mols = els.map((el, j) => (sample ? masses[j] : pct[j]) / AR[el]);
  const small = Math.min(...mols);
  const ratio = mols.map((m) => m / small);
  const items = els.map((el, j) => (byDifference && j === els.length - 1 ? null : sample ? `${masses[j].toPrecision(3)} g of ${NAME[el]}` : `${pct[j].toFixed(1)}% ${NAME[el]}`)).filter((x): x is string => Boolean(x));
  const shown = byDifference || items.length < 2 ? items.join(", ") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
  const rest = byDifference ? ` and the rest is ${NAME[els[els.length - 1]]}` : "";
  const needsMultiply = ratio.some((r) => Math.abs(r - Math.round(r)) > 0.1);
  return {
    id,
    label,
    stem: sample
      ? `A ${sample.toPrecision(3)} g sample of ${what.replace(/^A sample of /, "").replace(/^A /, "a ")} contains ${shown}${byDifference ? `, and the rest is ${NAME[els[els.length - 1]]}` : ""}. Calculate its empirical formula. ${arData(ef)}`
      : `${what} contains, by mass, ${shown}${rest}. Calculate its empirical formula. ${arData(ef)}`,
    boxes: [
      { id: "w", label: `Amount of ${NAME[els[0]]}${sample ? "" : " in 100 g"} / mol:`, answer: n3(mols[0]) },
      { id: "x", label: `Amount of ${NAME[els[1]]} ÷ amount of ${NAME[els[0]]}:`, answer: { ...plain(mols[1] / mols[0]), accuracy: { kind: "range", min: (mols[1] / mols[0]) * 0.98, max: (mols[1] / mols[0]) * 1.02 } } },
      { id: "v", label: "Empirical formula:", answer: formulaSpec(ef) }
    ],
    rule: { kind: "final", final: "v", marks: 3, method: [{ box: "w", marks: 1 }, { box: "x", marks: 1 }] },
    markScheme: [
      `M1 divide each ${sample ? "mass" : "percentage"} by \\(A_r\\): ${els.map((el, j) => `${NAME[el]} ${sample ? masses[j].toPrecision(3) : pct[j].toFixed(1)} ÷ ${AR[el].toFixed(1)} = ${mols[j].toPrecision(3)}`).join("; ")}`,
      `M1 the ratio of amounts, e.g. ${NAME[els[1]]} ÷ ${NAME[els[0]]} = ${(mols[1] / mols[0]).toFixed(2)}; dividing by the smallest gives ${ratio.map((r) => r.toFixed(2)).join(" : ")}${needsMultiply ? ", then multiply to whole numbers" : ""}`,
      `A1 ${ef}`
    ],
    explanation: `${byDifference ? (sample ? `Mass of ${NAME[els[els.length - 1]]} = ${sample.toPrecision(3)} − ${masses.slice(0, -1).map((x) => x.toPrecision(3)).join(" − ")} = ${masses[masses.length - 1].toPrecision(3)} g. ` : `${cap(NAME[els[els.length - 1]])} = 100 − ${pct.slice(0, -1).map((x) => x.toFixed(1)).join(" − ")} = ${pct[pct.length - 1].toFixed(1)}%. `) : ""}Divide each by \\(A_r\\): ${els.map((el, j) => `${el} ${mols[j].toPrecision(3)}`).join(", ")}. Divide by the smallest: ${els.map((el, j) => `${el} ${ratio[j].toFixed(2)}`).join(", ")}.${needsMultiply ? ` These aren't all whole numbers, so multiply to get ${counts.join(" : ")}.` : ""} Empirical formula ${f(ef)}.`
  };
}
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

type EF1 = { t: number; h: number; fr: number; sm: number };

export const ef1: Pattern<EF1> = {
  pick(rng) {
    return { t: rng.int(0, TWO.length - 1), h: rng.int(0, THREE.length - 1), fr: rng.int(0, FRACTION.length - 1), sm: rng.pick([0, 0, 1.50, 2.40, 3.20, 0.880, 4.60]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") return { stem: "This question is about empirical formulae.", parts: [efPart("a", "(a)", TWO[p.t].ef, false, "A compound", p.sm)] };
    if (difficulty === "medium") {
      const C = THREE[p.h];
      const parts = [efPart("a", "(a)", C.ef, true, `A sample of ${C.name}`, p.sm)];
      if (C.mol && C.mol !== C.ef) {
        const M = mr(C.mol);
        parts.push({ id: "b", label: "(b)", stem: `The relative molecular mass of the compound is ${fmt(M)}. Give its molecular formula.`, boxes: [{ id: "v", label: "Molecular formula:", answer: formulaSpec(C.mol) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${C.mol}`], explanation: `${f(C.ef)} has a mass of ${fmt(mr(C.ef))}; ${fmt(M)} ÷ ${fmt(mr(C.ef))} = ${Math.round(M / mr(C.ef))}, so the molecular formula is ${f(C.mol)}.` });
      } else {
        parts.push(pickOne("b", "(b)", `The relative molecular mass of the compound is ${fmt(mr(C.ef))}. What is its molecular formula?`, `the same as its empirical formula`, [["twice its empirical formula", `The empirical formula's mass is ${fmt(mr(C.ef))}, equal to the relative molecular mass.`], ["half its empirical formula", "A molecular formula is a whole-number multiple (1, 2, 3 …) of the empirical formula."]], `${f(C.ef)} has a mass of ${fmt(mr(C.ef))}, equal to \\(M_r\\), so the molecular formula is ${f(C.ef)}.`));
      }
      return { stem: "This question is about empirical and molecular formulae.", parts };
    }
    const C = FRACTION[p.fr];
    const parts: QuestionPart[] = [efPart("a", "(a)", C.ef, false, "A compound", p.sm)];
    if (C.mol) {
      const M = mr(C.mol);
      parts.push({ id: "b", label: "(b)", stem: `The relative molecular mass of the compound is ${fmt(M)}. Give its molecular formula.`, boxes: [{ id: "v", label: "Molecular formula:", answer: formulaSpec(C.mol) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${C.mol}`], explanation: `${f(C.ef)} has a mass of ${fmt(mr(C.ef))}; ${fmt(M)} ÷ ${fmt(mr(C.ef))} = ${Math.round(M / mr(C.ef))}, so the molecular formula is ${f(C.mol)}.` });
    }
    return { stem: "This question is about empirical and molecular formulae.", parts };
  }
};

// ---------------------------------------------------------------------------
// EF2 · Percentage yield and the reactant in excess
// ---------------------------------------------------------------------------

type Side = Array<[number, string]>;
type Rx = { lhs: Side; rhs: Side; a: string; aName: string; b?: string; bName?: string; prod: string; prodName: string; yieldRange: [number, number] };
const ONE: Rx[] = [
  { lhs: [[1, "CaCO3"]], rhs: [[1, "CaO"], [1, "CO2"]], a: "CaCO3", aName: "calcium carbonate", prod: "CaO", prodName: "calcium oxide", yieldRange: [70, 95] },
  { lhs: [[1, "C2H5OH"], [1, "CH3COOH"]], rhs: [[1, "CH3COOC2H5"], [1, "H2O"]], a: "C2H5OH", aName: "ethanol", prod: "CH3COOC2H5", prodName: "ethyl ethanoate", yieldRange: [40, 75] },
  { lhs: [[1, "CuO"], [1, "H2SO4"], [4, "H2O"]], rhs: [[1, "CuSO4.5H2O"]], a: "CuO", aName: "copper(II) oxide", prod: "CuSO4.5H2O", prodName: "hydrated copper(II) sulfate crystals", yieldRange: [50, 85] },
  { lhs: [[1, "C6H10"], [1, "Br2"]], rhs: [[1, "C6H10Br2"]], a: "C6H10", aName: "cyclohexene", prod: "C6H10Br2", prodName: "1,2-dibromocyclohexane", yieldRange: [55, 90] },
  { lhs: [[1, "C4H9OH"], [1, "HBr"]], rhs: [[1, "C4H9Br"], [1, "H2O"]], a: "C4H9OH", aName: "butan-1-ol", prod: "C4H9Br", prodName: "1-bromobutane", yieldRange: [45, 80] },
  { lhs: [[2, "Mg"], [1, "O2"]], rhs: [[2, "MgO"]], a: "Mg", aName: "magnesium", prod: "MgO", prodName: "magnesium oxide", yieldRange: [75, 98] },
  { lhs: [[1, "C7H6O3"], [1, "C4H6O3"]], rhs: [[1, "C9H8O4"], [1, "CH3COOH"]], a: "C7H6O3", aName: "2-hydroxybenzoic acid", prod: "C9H8O4", prodName: "aspirin", yieldRange: [50, 85] },
  { lhs: [[1, "ZnO"], [1, "H2SO4"], [6, "H2O"]], rhs: [[1, "ZnSO4.7H2O"]], a: "ZnO", aName: "zinc oxide", prod: "ZnSO4.7H2O", prodName: "hydrated zinc sulfate crystals", yieldRange: [50, 85] }
];
const TWOR: Rx[] = [
  { lhs: [[1, "Fe"], [1, "S"]], rhs: [[1, "FeS"]], a: "Fe", aName: "iron", b: "S", bName: "sulfur", prod: "FeS", prodName: "iron(II) sulfide", yieldRange: [60, 90] },
  { lhs: [[1, "Zn"], [1, "I2"]], rhs: [[1, "ZnI2"]], a: "Zn", aName: "zinc", b: "I2", bName: "iodine", prod: "ZnI2", prodName: "zinc iodide", yieldRange: [60, 90] },
  { lhs: [[2, "Al"], [3, "I2"]], rhs: [[2, "AlI3"]], a: "Al", aName: "aluminium", b: "I2", bName: "iodine", prod: "AlI3", prodName: "aluminium iodide", yieldRange: [55, 90] },
  { lhs: [[1, "C2H5OH"], [1, "CH3COOH"]], rhs: [[1, "CH3COOC2H5"], [1, "H2O"]], a: "C2H5OH", aName: "ethanol", b: "CH3COOH", bName: "ethanoic acid", prod: "CH3COOC2H5", prodName: "ethyl ethanoate", yieldRange: [40, 75] },
  { lhs: [[1, "C7H6O3"], [1, "C4H6O3"]], rhs: [[1, "C9H8O4"], [1, "CH3COOH"]], a: "C7H6O3", aName: "2-hydroxybenzoic acid", b: "C4H6O3", bName: "ethanoic anhydride", prod: "C9H8O4", prodName: "aspirin", yieldRange: [50, 85] },
  { lhs: [[1, "C3H7OH"], [1, "CH3COOH"]], rhs: [[1, "CH3COOC3H7"], [1, "H2O"]], a: "C3H7OH", aName: "propan-1-ol", b: "CH3COOH", bName: "ethanoic acid", prod: "CH3COOC3H7", prodName: "propyl ethanoate", yieldRange: [40, 75] },
  { lhs: [[1, "Cu"], [1, "S"]], rhs: [[1, "CuS"]], a: "Cu", aName: "copper", b: "S", bName: "sulfur", prod: "CuS", prodName: "copper(II) sulfide", yieldRange: [60, 90] }
];
const coef = (r: Rx, x: string) => [...r.lhs, ...r.rhs].find(([, y]) => y === x)![0];

type EF2 = { r: number; t: number; m: number; y: number; ex: number; target: number };

export const ef2: Pattern<EF2> = {
  pick(rng) {
    return { r: rng.int(0, ONE.length - 1), t: rng.int(0, TWOR.length - 1), m: rng.pick([2.00, 2.50, 3.00, 4.00, 5.00, 6.00, 1.50, 10.0, 8.00, 12.0]), y: rng.int(0, 100), ex: rng.pick([1.2, 1.5, 0.6, 0.75, 2.0, 0.5]), target: rng.pick([5.00, 10.0, 2.50, 20.0, 50.0, 1.00]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy" || difficulty === "hard") {
      const R = ONE[p.r];
      const k = coef(R, R.prod) / coef(R, R.a);
      const pct = R.yieldRange[0] + Math.round(((R.yieldRange[1] - R.yieldRange[0]) * p.y) / 100);
      if (difficulty === "easy") {
        const n = p.m / mr(R.a);
        const theo = n * k * mr(R.prod);
        const actual = Number(((theo * pct) / 100).toPrecision(3));
        const py = (actual / theo) * 100;
        return {
          stem: `A student makes ${R.prodName} from ${R.aName}. ${eqn(R.lhs, R.rhs)}`,
          parts: [calc("a", "(a)", `The student uses ${g3(p.m)} g of ${R.aName}, with the other reactants in excess, and obtains ${g3(actual)} g of ${R.prodName}. Calculate the percentage yield. Give your answer to three significant figures. ${arData(R.a, R.prod)}`,
            { label: "Percentage yield / %:", answer: n3(py), errors: perr(py, [[(actual / (p.m * k)) * 100, "Compare amounts in moles (or masses of the product), not the mass of product with the mass of reactant."], [(theo / actual) * 100, "Percentage yield = actual ÷ theoretical × 100."], ...(R.prod.includes(".") ? ([[(actual / (n * k * mr(R.prod.split(".")[0]))) * 100, "The product is hydrated: include the water of crystallisation in its molar mass."]] as Array<[number, string]>) : [])]) },
            3, [`M1 amount of ${f(R.a)} = ${g3(p.m)} ÷ ${fmt(mr(R.a))} = ${sf3(n)} mol`, `M1 theoretical mass = ${sf3(n * k)} × ${fmt(mr(R.prod))} = ${sf3(theo)} g`, `A1 ${sf3(py)}%`],
            `Amount of ${f(R.a)} = ${g3(p.m)} ÷ ${fmt(mr(R.a))} = ${sf3(n)} mol, giving ${sf3(n * k)} mol of product. Theoretical mass = ${sf3(n * k)} × ${fmt(mr(R.prod))} = ${sf3(theo)} g. Yield = ${g3(actual)} ÷ ${sf3(theo)} × 100 = ${sf3(py)}%.`,
            [{ id: "w", label: `Amount of ${f(R.a)} / mol:`, answer: n3(n), marks: 1 }, { id: "x", label: "Theoretical mass / g:", answer: n3(theo), marks: 1 }])]
        };
      }
      // Hard: mass of reactant needed for a target mass of product at a given yield.
      const nP = p.target / mr(R.prod);
      const nTheo = nP / (pct / 100);
      const nA = nTheo / k;
      const mA = nA * mr(R.a);
      return {
        stem: `A chemist wants to make ${g3(p.target)} g of ${R.prodName} from ${R.aName}. ${eqn(R.lhs, R.rhs)} The reaction has a percentage yield of ${pct}%. ${arData(R.a, R.prod)}`,
        parts: [calc("a", "(a)", `Calculate the minimum mass of ${R.aName} needed. Give your answer to three significant figures.`,
          { label: "Mass / g:", answer: n3(mA), errors: perr(mA, [[nP / k * mr(R.a), `That assumes a 100% yield: divide by ${pct / 100} to allow for the ${pct}% yield.`], [(nP * (pct / 100)) / k * mr(R.a), `A yield below 100% means you need more reactant: divide by ${pct / 100}, don't multiply.`]]) },
          3, [`M1 amount of product = ${g3(p.target)} ÷ ${fmt(mr(R.prod))} = ${sf3(nP)} mol`, `M1 amount of ${f(R.a)} at 100% = ${sf3(nP / k)} mol, ÷ ${pct / 100} = ${sf3(nA)} mol`, `A1 ${sf3(mA)} g`],
          `Product needed = ${g3(p.target)} ÷ ${fmt(mr(R.prod))} = ${sf3(nP)} mol. At ${pct}% yield, the reaction must be set up to make ${sf3(nP)} ÷ ${pct / 100} = ${sf3(nTheo)} mol. That needs ${sf3(nA)} mol of ${f(R.a)}: ${sf3(nA)} × ${fmt(mr(R.a))} = ${sf3(mA)} g.`,
          [{ id: "w", label: "Amount of product / mol:", answer: n3(nP), marks: 1 }, { id: "x", label: `Amount of ${f(R.a)} / mol:`, answer: n3(nA), marks: 1 }])]
      };
    }
    // Medium: two reactant masses; the reactant in excess, then the percentage yield.
    const R = TWOR[p.t];
    const ka = coef(R, R.a);
    const kb = coef(R, R.b!);
    const kp = coef(R, R.prod);
    const na = p.m / mr(R.a);
    const nbNeeded = (na * kb) / ka;
    const nb = nbNeeded * p.ex;
    const mb = Number((nb * mr(R.b!)).toPrecision(3));
    const nbReal = mb / mr(R.b!);
    const aLimits = nbReal / kb > na / ka;
    const limiting = aLimits ? R.a : R.b!;
    const nLim = aLimits ? na : nbReal;
    const kLim = aLimits ? ka : kb;
    const theo = (nLim * kp) / kLim * mr(R.prod);
    const pct = R.yieldRange[0] + Math.round(((R.yieldRange[1] - R.yieldRange[0]) * p.y) / 100);
    const actual = Number(((theo * pct) / 100).toPrecision(3));
    const py = (actual / theo) * 100;
    const excessName = aLimits ? R.bName! : R.aName;
    const limName = aLimits ? R.aName : R.bName!;
    const wrongTheo = ((aLimits ? nbReal : na) * kp) / (aLimits ? kb : ka) * mr(R.prod);
    return {
      stem: `${cap(R.aName)} reacts with ${R.bName}. ${eqn(R.lhs, R.rhs)} A student mixes ${g3(p.m)} g of ${R.aName} with ${g3(mb)} g of ${R.bName} and obtains ${g3(actual)} g of ${R.prodName}. ${arData(R.a, R.b!, R.prod)}`,
      parts: [
        pickOne("a", "(a)", "Which reactant is in excess?", excessName, [[limName, `Compare amounts with the equation: ${g3(p.m)} g of ${R.aName} is ${sf3(na)} mol and ${g3(mb)} g of ${R.bName} is ${sf3(nbReal)} mol; the ratio needed is ${ka} : ${kb}.`], ["neither: they are in the exact ratio", "Work out both amounts in moles and compare with the equation's ratio."]], `${f(R.a)}: ${sf3(na)} mol; ${f(R.b!)}: ${sf3(nbReal)} mol. The equation needs ${ka} : ${kb}, so ${limName} runs out first and ${excessName} is in excess.`),
        calc("b", "(b)", "Calculate the percentage yield of the product. Give your answer to three significant figures.",
          { label: "Percentage yield / %:", answer: n3(py), errors: perr(py, [[(actual / wrongTheo) * 100, `Base the theoretical yield on the limiting reactant, ${limName}, not the one in excess.`]]) },
          3, [`M1 amount of limiting reactant ${f(limiting)} = ${sf3(nLim)} mol`, `M1 theoretical mass = ${sf3((nLim * kp) / kLim)} × ${fmt(mr(R.prod))} = ${sf3(theo)} g`, `A1 ${sf3(py)}%`],
          `${cap(limName)} is limiting: ${sf3(nLim)} mol gives ${sf3((nLim * kp) / kLim)} mol of ${f(R.prod)}, a theoretical ${sf3(theo)} g. Yield = ${g3(actual)} ÷ ${sf3(theo)} × 100 = ${sf3(py)}%.`,
          [{ id: "w", label: `Amount of ${f(limiting)} / mol:`, answer: n3(nLim), marks: 1 }, { id: "x", label: "Theoretical mass / g:", answer: n3(theo), marks: 1 }])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EF3 · Atom economy
// ---------------------------------------------------------------------------

type AE = { lhs: Side; rhs: Side; want: string; wantName: string };
const AE_SIMPLE: AE[] = [
  { lhs: [[1, "CaCO3"]], rhs: [[1, "CaO"], [1, "CO2"]], want: "CaO", wantName: "calcium oxide" },
  { lhs: [[1, "C2H5OH"]], rhs: [[1, "C2H4"], [1, "H2O"]], want: "C2H4", wantName: "ethene" },
  { lhs: [[1, "C2H5Br"], [1, "NaOH"]], rhs: [[1, "C2H5OH"], [1, "NaBr"]], want: "C2H5OH", wantName: "ethanol" },
  { lhs: [[1, "CH4"], [1, "Cl2"]], rhs: [[1, "CH3Cl"], [1, "HCl"]], want: "CH3Cl", wantName: "chloromethane" },
  { lhs: [[1, "C4H9OH"], [1, "HBr"]], rhs: [[1, "C4H9Br"], [1, "H2O"]], want: "C4H9Br", wantName: "1-bromobutane" },
  { lhs: [[1, "CuO"], [1, "H2SO4"]], rhs: [[1, "CuSO4"], [1, "H2O"]], want: "CuSO4", wantName: "copper(II) sulfate" },
  { lhs: [[1, "C2H5OH"], [1, "CH3COOH"]], rhs: [[1, "CH3COOC2H5"], [1, "H2O"]], want: "CH3COOC2H5", wantName: "ethyl ethanoate" }
];
const AE_COEF: AE[] = [
  { lhs: [[1, "Fe2O3"], [3, "CO"]], rhs: [[2, "Fe"], [3, "CO2"]], want: "Fe", wantName: "iron" },
  { lhs: [[1, "C6H12O6"]], rhs: [[2, "C2H5OH"], [2, "CO2"]], want: "C2H5OH", wantName: "ethanol" },
  { lhs: [[2, "NaCl"], [1, "H2SO4"]], rhs: [[1, "Na2SO4"], [2, "HCl"]], want: "HCl", wantName: "hydrogen chloride" },
  { lhs: [[1, "CH4"], [1, "H2O"]], rhs: [[1, "CO"], [3, "H2"]], want: "H2", wantName: "hydrogen" },
  { lhs: [[2, "KClO3"]], rhs: [[2, "KCl"], [3, "O2"]], want: "O2", wantName: "oxygen" },
  { lhs: [[1, "TiCl4"], [2, "Mg"]], rhs: [[1, "Ti"], [2, "MgCl2"]], want: "Ti", wantName: "titanium" },
  { lhs: [[2, "Al2O3"]], rhs: [[4, "Al"], [3, "O2"]], want: "Al", wantName: "aluminium" },
  { lhs: [[1, "Fe2O3"], [2, "Al"]], rhs: [[2, "Fe"], [1, "Al2O3"]], want: "Fe", wantName: "iron" },
  { lhs: [[2, "Pb(NO3)2"]], rhs: [[2, "PbO"], [4, "NO2"], [1, "O2"]], want: "PbO", wantName: "lead(II) oxide" },
  { lhs: [[4, "NH3"], [5, "O2"]], rhs: [[4, "NO"], [6, "H2O"]], want: "NO", wantName: "nitrogen monoxide" },
  { lhs: [[2, "NaHCO3"]], rhs: [[1, "Na2CO3"], [1, "H2O"], [1, "CO2"]], want: "Na2CO3", wantName: "sodium carbonate" },
  { lhs: [[1, "CaCO3"], [2, "HCl"]], rhs: [[1, "CaCl2"], [1, "H2O"], [1, "CO2"]], want: "CaCl2", wantName: "calcium chloride" },
  { lhs: [[1, "C2H6"], [1, "Cl2"]], rhs: [[1, "C2H5Cl"], [1, "HCl"]], want: "C2H5Cl", wantName: "chloroethane" }
];
const ROUTES: Array<{ product: string; name: string; routes: AE[] }> = [
  { product: "C2H5OH", name: "ethanol", routes: [
    { lhs: [[1, "C2H4"], [1, "H2O"]], rhs: [[1, "C2H5OH"]], want: "C2H5OH", wantName: "hydration of ethene" },
    { lhs: [[1, "C6H12O6"]], rhs: [[2, "C2H5OH"], [2, "CO2"]], want: "C2H5OH", wantName: "fermentation of glucose" },
    { lhs: [[1, "C2H5Br"], [1, "NaOH"]], rhs: [[1, "C2H5OH"], [1, "NaBr"]], want: "C2H5OH", wantName: "hydrolysis of bromoethane" },
    { lhs: [[1, "CH3COOC2H5"], [1, "H2O"]], rhs: [[1, "CH3COOH"], [1, "C2H5OH"]], want: "C2H5OH", wantName: "hydrolysis of ethyl ethanoate" }
  ] },
  { product: "H2", name: "hydrogen", routes: [
    { lhs: [[1, "CH4"], [1, "H2O"]], rhs: [[1, "CO"], [3, "H2"]], want: "H2", wantName: "steam reforming of methane" },
    { lhs: [[1, "C"], [1, "H2O"]], rhs: [[1, "CO"], [1, "H2"]], want: "H2", wantName: "reacting coke with steam" },
    { lhs: [[1, "Zn"], [2, "HCl"]], rhs: [[1, "ZnCl2"], [1, "H2"]], want: "H2", wantName: "zinc with hydrochloric acid" },
    { lhs: [[2, "H2O"]], rhs: [[2, "H2"], [1, "O2"]], want: "H2", wantName: "electrolysis of water" }
  ] },
  { product: "C2H5Cl", name: "chloroethane", routes: [
    { lhs: [[1, "C2H4"], [1, "HCl"]], rhs: [[1, "C2H5Cl"]], want: "C2H5Cl", wantName: "ethene with hydrogen chloride" },
    { lhs: [[1, "C2H6"], [1, "Cl2"]], rhs: [[1, "C2H5Cl"], [1, "HCl"]], want: "C2H5Cl", wantName: "ethane with chlorine" },
    { lhs: [[1, "C2H5OH"], [1, "PCl5"]], rhs: [[1, "C2H5Cl"], [1, "POCl3"], [1, "HCl"]], want: "C2H5Cl", wantName: "ethanol with phosphorus(V) chloride" },
    { lhs: [[1, "C2H5OH"], [1, "HCl"]], rhs: [[1, "C2H5Cl"], [1, "H2O"]], want: "C2H5Cl", wantName: "ethanol with hydrogen chloride" }
  ] }
];
const sideMass = (s: Side) => s.reduce((t, [k, x]) => t + k * mr(x), 0);
const economy = (r: AE) => ((r.rhs.find(([, x]) => x === r.want)![0] * mr(r.want)) / sideMass(r.rhs)) * 100;

function aePart(id: string, label: string, r: AE, stemName: string, product: string): QuestionPart {
  const k = r.rhs.find(([, x]) => x === r.want)![0];
  const total = sideMass(r.rhs);
  const ae = economy(r);
  const allEls = [...r.lhs, ...r.rhs].map(([, x]) => x);
  return calc(id, label, `${stemName} ${eqn(r.lhs, r.rhs)} Calculate the percentage atom economy for making ${product}. Give your answer to three significant figures. ${arData(...allEls)}`,
    { label: "Atom economy / %:", answer: n3(ae), errors: perr(ae, [...(k > 1 ? ([[(mr(r.want) / total) * 100, `Use the coefficients: ${k} × ${fmt(mr(r.want))} for the ${k} mol of ${f(r.want)}.`]] as Array<[number, string]>) : []), [((k * mr(r.want)) / (total - k * mr(r.want))) * 100, "Divide by the total mass of all the products (or all the reactants), not just the waste."]]) },
    2, [`M1 total mass of products = ${r.rhs.map(([kk, x]) => `${kk > 1 ? `${kk} × ` : ""}${fmt(mr(x))}`).join(" + ")} = ${fmt(total)}`, `A1 ${fmt(k * mr(r.want))} ÷ ${fmt(total)} × 100 = ${sf3(ae)}%`],
    `Atom economy = mass of desired product ÷ total mass of products × 100 = ${k > 1 ? `${k} × ` : ""}${fmt(mr(r.want))} ÷ ${fmt(total)} × 100 = ${sf3(ae)}%.`,
    [{ id: "w", label: "Total mass of products:", answer: { ...plain(total), accuracy: { kind: "range", min: total - 0.5, max: total + 0.5 } }, marks: 1 }]);
}

type EF3 = { s: number; c: number; set: number; low: number; one: number };

export const ef3: Pattern<EF3> = {
  pick(rng) {
    return { s: rng.int(0, AE_SIMPLE.length - 1), c: rng.int(0, AE_COEF.length - 1), set: rng.int(0, ROUTES.length - 1), low: rng.int(0, 1), one: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const r = AE_SIMPLE[p.s];
      return { stem: "This question is about atom economy.", parts: [aePart("a", "(a)", r, `${cap(r.wantName)} can be made by this reaction.`, r.wantName), pickOne("b", "(b)", "Why do chemists prefer reactions with a high atom economy?", "less waste is produced", [["the reaction is faster", "Atom economy says nothing about rate."], ["the percentage yield is higher", "Yield and atom economy are different: a reaction can have a high yield and a low atom economy."], ["less energy is needed", "Atom economy is about the mass of useful product, not energy."]], "A high atom economy means a larger share of the reactants' atoms end up in the desired product, so less waste is made (and fewer raw materials are used).")] };
    }
    if (difficulty === "medium") {
      const r = AE_COEF[p.c];
      const by = r.rhs.filter(([, x]) => x !== r.want).map(([, x]) => x);
      const second = p.low
        ? pickOne("b", "(b)", `How could the company making ${r.wantName} by this reaction improve its atom economy?`, `find a use for or sell the ${by.length > 1 ? "by-products" : "by-product"}`, [["increase the temperature", "Changing conditions can change the rate or yield, but not the atom economy of the equation."], ["use a catalyst", "A catalyst speeds up the reaction but doesn't change the products."], ["use an excess of one reactant", "Excess reactant can raise the yield, but the equation (and its atom economy) stays the same."]], `Atom economy depends only on the equation. Using the ${by.map((x) => f(x)).join(" and ")} rather than throwing ${by.length > 1 ? "them" : "it"} away makes better use of the atoms.`)
        : pickOne("b", "(b)", "A reaction has an atom economy of 100%. What does this mean?", "all the atoms in the reactants end up in the desired product", [["the yield is 100%", "Yield measures how much product you actually get; atom economy comes from the equation."], ["the reaction goes to completion", "Completion is about yield, not atom economy."], ["no energy is wasted", "Atom economy is about mass, not energy."]], "With 100% atom economy there is only one product: every atom in the reactants becomes part of it, as in an addition reaction.");
      return { stem: "This question is about atom economy.", parts: [aePart("a", "(a)", r, `${cap(r.wantName)} can be made by this reaction.`, r.wantName), second] };
    }
    const S = ROUTES[p.set];
    const ranked = [...S.routes].sort((a, b) => economy(a) - economy(b));
    const target = p.low ? ranked[0] : ranked[3];
    const list = S.routes.map((r) => `${r.wantName}: ${eqn(r.lhs, r.rhs)}`).join("; ");
    return {
      stem: `${cap(S.name)} can be made by four routes. ${list}`,
      parts: [
        pickOne("a", "(a)", `Which route has the ${p.low ? "lowest" : "highest"} atom economy?`, target.wantName, S.routes.filter((r) => r !== target).map((r) => [r.wantName, `Its atom economy is ${sf3(economy(r))}%.`] as [string, string]), `Atom economies: ${S.routes.map((r) => `${r.wantName} ${sf3(economy(r))}%`).join("; ")}.`),
        aePart("b", "(b)", S.routes[p.one], `For ${S.routes[p.one].wantName}:`, S.name)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EF4 · Water of crystallisation and counting C=C bonds
// ---------------------------------------------------------------------------

const HYDR: Array<{ salt: string; x: number; name: string }> = [
  { salt: "CuSO4", x: 5, name: "copper(II) sulfate" }, { salt: "MgSO4", x: 7, name: "magnesium sulfate" }, { salt: "Na2CO3", x: 10, name: "sodium carbonate" },
  { salt: "BaCl2", x: 2, name: "barium chloride" }, { salt: "CoCl2", x: 6, name: "cobalt(II) chloride" }, { salt: "FeSO4", x: 7, name: "iron(II) sulfate" },
  { salt: "Na2SO4", x: 10, name: "sodium sulfate" }, { salt: "ZnSO4", x: 7, name: "zinc sulfate" }, { salt: "CaCl2", x: 6, name: "calcium chloride" }, { salt: "MgCl2", x: 6, name: "magnesium chloride" }
];
const UNSAT: Array<{ f: string; name: string; db: number }> = [
  { f: "C18H34O2", name: "oleic acid", db: 1 }, { f: "C18H32O2", name: "linoleic acid", db: 2 }, { f: "C18H30O2", name: "linolenic acid", db: 3 },
  { f: "C10H16", name: "limonene", db: 2 }, { f: "C30H50", name: "squalene", db: 6 }, { f: "C20H32O2", name: "arachidonic acid", db: 4 }, { f: "C15H24", name: "humulene", db: 3 }
];

type EF4 = { h: number; m: number; u: number; um: number; hal: number };

export const ef4: Pattern<EF4> = {
  pick(rng) {
    return { h: rng.int(0, HYDR.length - 1), m: rng.pick([2.50, 3.00, 4.00, 5.00, 1.80, 2.00, 6.00]), u: rng.int(0, UNSAT.length - 1), um: rng.pick([0.500, 1.00, 2.00, 0.250, 1.50]), hal: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const H = HYDR[p.h];
    const hyd = `${H.salt}.${H.x}H2O`;
    const nSalt = p.m / mr(hyd);
    const mAnhyd = Number((nSalt * mr(H.salt)).toPrecision(3));
    const mWater = Number((p.m - mAnhyd).toPrecision(3));
    const nA = mAnhyd / mr(H.salt);
    const nW = mWater / 18;
    const xCalc = nW / nA;
    const xBox = (label: string): QuestionPart["boxes"][number] => ({ id: "v", label, answer: plain(H.x) });
    if (difficulty === "easy" || difficulty === "medium") {
      const before = difficulty === "medium";
      return {
        stem: before
          ? `A student heats ${g3(p.m)} g of hydrated ${H.name}, \\(\\mathrm{${tex(H.salt).slice(8, -1)}{\\cdot}xH_{2}O}\\), until all the water is lost. The mass of anhydrous ${f(H.salt)} left is ${g3(mAnhyd)} g. ${arData(H.salt, "H2O")}`
          : `A sample of hydrated ${H.name}, \\(\\mathrm{${tex(H.salt).slice(8, -1)}{\\cdot}xH_{2}O}\\), contains ${g3(mAnhyd)} g of ${f(H.salt)} and ${g3(mWater)} g of water. ${arData(H.salt, "H2O")}`,
        parts: [calc("a", "(a)", "Calculate the value of \\(x\\). Give your answer as a whole number.", { label: "\\(x\\) =", answer: plain(H.x) }, 3,
          [...(before ? [`M1 mass of water = ${g3(p.m)} − ${g3(mAnhyd)} = ${g3(mWater)} g`] : [`M1 amount of water = ${g3(mWater)} ÷ 18.0 = ${sf3(nW)} mol`]), `M1 amount of ${f(H.salt)} = ${g3(mAnhyd)} ÷ ${fmt(mr(H.salt))} = ${sf3(nA)} mol`, `A1 ratio ${sf3(xCalc)}, so \\(x\\) = ${H.x}`],
          `${before ? `Water lost = ${g3(p.m)} − ${g3(mAnhyd)} = ${g3(mWater)} g. ` : ""}Water: ${g3(mWater)} ÷ 18.0 = ${sf3(nW)} mol. ${f(H.salt)}: ${g3(mAnhyd)} ÷ ${fmt(mr(H.salt))} = ${sf3(nA)} mol. Ratio = ${sf3(nW)} ÷ ${sf3(nA)} = ${sf3(xCalc)}, so \\(x\\) = ${H.x}.`,
          before
            ? [{ id: "w", label: "Mass of water / g:", answer: n3(mWater), marks: 1 }, { id: "x", label: `Amount of ${f(H.salt)} / mol:`, answer: n3(nA), marks: 1 }]
            : [{ id: "w", label: "Amount of water / mol:", answer: n3(nW), marks: 1 }, { id: "x", label: `Amount of ${f(H.salt)} / mol:`, answer: n3(nA), marks: 1 }])].map((part) => ({ ...part, boxes: part.boxes.map((b) => (b.id === "v" ? xBox("\\(x\\) =") : b)) }))
      };
    }
    // Hard: the number of C=C bonds from the mass of halogen that adds, and the iodine number.
    const U = UNSAT[p.u];
    const hal = p.hal ? "I2" : "Br2";
    const hName = p.hal ? "iodine" : "bromine";
    const nU = p.um / mr(U.f);
    const mHal = Number((nU * U.db * mr(hal)).toPrecision(3));
    const nHal = mHal / mr(hal);
    const iodineNumber = (U.db * mr("I2") * 100) / mr(U.f);
    return {
      stem: `${cap(U.name)}, ${f(U.f)}, contains C=C double bonds. Each C=C adds one molecule of ${hName}. [Data: \\(M_r\\) of ${f(U.f)} = ${fmt(mr(U.f))}, \\(M_r\\) of ${f(hal)} = ${fmt(mr(hal))}${p.hal ? "" : `, \\(M_r\\) of \\(\\mathrm{I_{2}}\\) = ${fmt(mr("I2"))}`}]`,
      parts: [
        calc("a", "(a)", `${g3(p.um)} g of ${U.name} reacts with exactly ${g3(mHal)} g of ${hName}. Calculate the number of C=C double bonds in one molecule.`,
          { label: "Number of C=C bonds:", answer: plain(U.db) }, 3,
          [`M1 amount of ${U.name} = ${g3(p.um)} ÷ ${fmt(mr(U.f))} = ${sf3(nU)} mol`, `M1 amount of ${hName} = ${g3(mHal)} ÷ ${fmt(mr(hal))} = ${sf3(nHal)} mol`, `A1 ratio ${sf3(nHal / nU)}, so ${U.db}`],
          `Amount of ${U.name} = ${sf3(nU)} mol; amount of ${hName} = ${sf3(nHal)} mol. Each molecule takes ${sf3(nHal / nU)} ≈ ${U.db} molecules of ${hName}, so it has ${U.db} C=C bond${U.db > 1 ? "s" : ""}.`,
          [{ id: "w", label: `Amount of ${U.name} / mol:`, answer: n3(nU), marks: 1 }, { id: "x", label: `Amount of ${hName} / mol:`, answer: n3(nHal), marks: 1 }]),
        calc("b", "(b)", `The iodine number of a compound is the mass of iodine, in g, that reacts with 100 g of it. Calculate the iodine number of ${U.name}. Give your answer to three significant figures.`,
          { label: "Iodine number:", answer: n3(iodineNumber), errors: perr(iodineNumber, [[(U.db * mr("I2")) / mr(U.f), "Scale up to 100 g of the compound."]]) }, 2,
          [`M1 amount in 100 g = 100 ÷ ${fmt(mr(U.f))} = ${sf3(100 / mr(U.f))} mol, × ${U.db} mol of \\(\\mathrm{I_{2}}\\) each`, `A1 ${sf3(iodineNumber)}`],
          `100 g is ${sf3(100 / mr(U.f))} mol, which adds ${U.db} × ${sf3(100 / mr(U.f))} = ${sf3((U.db * 100) / mr(U.f))} mol of \\(\\mathrm{I_{2}}\\): ${sf3((U.db * 100) / mr(U.f))} × ${fmt(mr("I2"))} = ${sf3(iodineNumber)} g.`,
          [{ id: "w", label: "Amount of \\(\\mathrm{I_{2}}\\) for 100 g / mol:", answer: n3((U.db * 100) / mr(U.f)), marks: 1 }])
      ]
    };
  }
};
