// Moles and calculations (pattern catalogue: content/ial-chemistry/analysis/patterns/moles-and-calculations.md).
// Spec 1B, Unit 1. Units are named in each question ("in mol dm⁻³") and answers are plain numbers
// until the unit reader knows mol and dm (asked of the Physics/Chemistry session).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { AR, arData, atomCount, calc, cap, perr, f, fmt, L, mr, pickOne, plain, R, sig, stdForm, tex, type Pattern, sgf } from "./common";

const n3 = (v: number) => plain(v, 3);
const sf3 = (v: number) => (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3 ? `\\(${stdForm(v)}\\)` : v.toPrecision(3).includes("e") ? fmt(Number(v.toPrecision(3))) : v.toPrecision(3));
/** A measured value as given in a question, to 3 sf (4.00 g, 12.5 cm³). */
const g3 = (v: number) => (v >= 1000 ? fmt(v) : v.toPrecision(3));
const big = (v: number) => `\\(${stdForm(v)}\\)`;
const LDATA = "[Data: Avogadro constant \\(L = 6.02 \\times 10^{23}\\) mol\\(^{-1}\\)]";
const VDATA = "[Data: at r.t.p., one mole of any gas occupies 24.0 dm\\(^3\\)]";
const RDATA = "[Data: the gas constant is \\(R = 8.31\\) J K\\(^{-1}\\) mol\\(^{-1}\\)]";

// ---------------------------------------------------------------------------
// MC1 · Particles and the Avogadro constant
// ---------------------------------------------------------------------------

const MOLECULAR: Array<[string, string]> = [
  ["H2O2", "hydrogen peroxide"], ["NH3", "ammonia"], ["CH4", "methane"], ["C2H6", "ethane"], ["CO2", "carbon dioxide"], ["C3H8", "propane"],
  ["SO2", "sulfur dioxide"], ["C2H5OH", "ethanol"], ["N2O4", "dinitrogen tetroxide"], ["CH3OH", "methanol"], ["H2S", "hydrogen sulfide"], ["C4H10", "butane"]
];
const SALTS: Array<[string, string, number]> = [
  ["Fe2(SO4)3", "iron(III) sulfate", 5], ["Al2(SO4)3", "aluminium sulfate", 5], ["Na2SO4", "sodium sulfate", 3], ["CaCl2", "calcium chloride", 3],
  ["K2CO3", "potassium carbonate", 3], ["MgCl2", "magnesium chloride", 3], ["(NH4)2SO4", "ammonium sulfate", 3], ["AlCl3", "aluminium chloride", 4],
  ["Na3PO4", "sodium phosphate", 4], ["Mg(NO3)2", "magnesium nitrate", 3]
];
const NOBLE: Array<[string, string]> = [["He", "helium"], ["Ne", "neon"], ["Ar", "argon"], ["Kr", "krypton"]];
const IE: Array<[string, number]> = [["hydrogen", 1312], ["sodium", 496], ["magnesium", 738], ["helium", 2372], ["lithium", 520], ["potassium", 419], ["neon", 2081], ["aluminium", 578]];

type MC1 = { c: number; s: number; mass: number; g: [number, number]; gm: number; ie: number };

export const mc1: Pattern<MC1> = {
  pick(rng) {
    const g0 = rng.int(0, NOBLE.length - 1);
    let g1 = rng.int(0, NOBLE.length - 2);
    if (g1 >= g0) g1++;
    return { c: rng.int(0, MOLECULAR.length - 1), s: rng.int(0, SALTS.length - 1), mass: rng.pick([2.5, 4.0, 5.0, 8.5, 10.0, 12.0, 15.0, 17.0, 20.0, 25.0, 3.4, 6.8]), g: [g0, g1], gm: rng.pick([2.0, 5.0, 10.0, 1.0, 4.0]), ie: rng.int(0, IE.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [form, name] = MOLECULAR[p.c];
    const M = mr(form);
    const n = p.mass / M;
    const molecules = n * L;
    const mrPart = calc("a", "(a)", `Calculate the molar mass of ${name}, ${f(form)}. ${arData(form)}`, { label: "Molar mass / g mol\\(^{-1}\\):", answer: { ...plain(M), accuracy: { kind: "range", min: M - 0.15, max: M + 0.15 } } }, 1, [`B1 ${fmt(M)}`], `Add the relative atomic masses of every atom in ${f(form)}: ${fmt(M)} g mol\\(^{-1}\\).`);
    const molPart = (id: string, label: string, what: "molecules" | "atoms"): QuestionPart => {
      const k = what === "atoms" ? atomCount(form) : 1;
      const v = molecules * k;
      return calc(
        id,
        label,
        `Calculate the number of ${what} in ${g3(p.mass)} g of ${name}, ${f(form)}. Give your answer to three significant figures. ${arData(form)} ${LDATA}`,
        { label: `Number of ${what}:`, answer: n3(v), errors: perr(v, [[n * k, "That is an amount in moles: multiply by the Avogadro constant."], ...(k > 1 ? ([[molecules, `Each molecule of ${f(form)} contains ${k} atoms: multiply the number of molecules by ${k}.`]] as Array<[number, string]>) : []), [p.mass * L, "Divide the mass by the molar mass first, to get the amount in moles."]]) },
        k > 1 ? 3 : 2,
        [`M1 amount = ${g3(p.mass)} ÷ ${fmt(M)} = ${sf3(n)} mol`, ...(k > 1 ? [`M1 amount of atoms = ${sf3(n)} × ${k} = ${sf3(n * k)} mol`] : []), `A1 \\(${stdForm(v)}\\)`],
        `Amount = mass ÷ molar mass = ${g3(p.mass)} ÷ ${fmt(M)} = ${sf3(n)} mol. Molecules = amount × \\(L\\) = ${big(molecules)}.${k > 1 ? ` Each molecule has ${k} atoms, so atoms = ${big(molecules)} × ${k} = ${big(v)}.` : ""}`,
        [{ id: "w", label: `Amount of ${f(form)} / mol:`, answer: n3(n), marks: 1 }, ...(k > 1 ? [{ id: "x", label: "Amount of atoms / mol:", answer: n3(n * k), marks: 1 }] : [])]
      );
    };
    if (difficulty === "easy") return { stem: `This question is about ${name}.`, parts: [mrPart, molPart("b", "(b)", "molecules")] };
    if (difficulty === "medium") {
      const [atom, ie] = IE[p.ie];
      const perAtom = (ie * 1000) / L;
      return {
        stem: "This question is about amounts of substance and the Avogadro constant.",
        parts: [
          molPart("a", "(a)", "atoms"),
          calc("b", "(b)", `The first ionisation energy of ${atom} is ${ie} kJ mol\\(^{-1}\\). Calculate the energy, in joules, needed to ionise one atom of ${atom}. Give your answer to three significant figures. ${LDATA}`, { label: "Energy per atom / J:", answer: n3(perAtom), errors: perr(perAtom, [[ie / L, "The ionisation energy is in kJ: multiply by 1000 to get joules."], [ie * 1000 * L, "Divide by the Avogadro constant: one mole contains \\(6.02 \\times 10^{23}\\) atoms."]]) }, 2, [`M1 energy for one mole = ${ie} × 1000 = ${fmt(ie * 1000)} J`, `A1 \\(${stdForm(perAtom)}\\)`], `Energy for one mole = ${ie} × 1000 = ${fmt(ie * 1000)} J. One mole has \\(6.02 \\times 10^{23}\\) atoms, so one atom needs ${fmt(ie * 1000)} ÷ \\(6.02 \\times 10^{23}\\) = ${big(perAtom)} J.`, [{ id: "w", label: "Energy for one mole / J:", answer: plain(ie * 1000), marks: 1 }])
        ]
      };
    }
    const [sform, sname, ions] = SALTS[p.s];
    const SM = mr(sform);
    const sn = p.mass / SM;
    const ionCount = sn * ions * L;
    const [a, b] = p.g.map((i) => NOBLE[i]);
    const ratio = AR[b[0] as keyof typeof AR] / AR[a[0] as keyof typeof AR];
    return {
      stem: "This question is about counting particles.",
      parts: [
        calc("a", "(a)", `How many ions are there altogether in a ${g3(p.mass)} g sample of ${sname}, ${f(sform)}. Give your answer to three significant figures. [Data: molar mass of ${f(sform)} = ${fmt(SM)} g mol\\(^{-1}\\)] ${LDATA}`, { label: "Number of ions:", answer: n3(ionCount), errors: perr(ionCount, [[sn * L, `Each formula unit of ${f(sform)} contains ${ions} ions: multiply by ${ions}.`], [sn * L * atomCount(sform), "Count ions, not atoms: a polyatomic ion such as sulfate is one ion."]]) }, 3, [`M1 amount = ${g3(p.mass)} ÷ ${fmt(SM)} = ${sf3(sn)} mol`, `M1 amount of ions = ${sf3(sn)} × ${ions} = ${sf3(sn * ions)} mol`, `A1 \\(${stdForm(ionCount)}\\)`], `Amount = ${g3(p.mass)} ÷ ${fmt(SM)} = ${sf3(sn)} mol. Each formula unit gives ${ions} ions, so ions = ${sf3(sn)} × ${ions} × \\(6.02 \\times 10^{23}\\) = ${big(ionCount)}.`, [{ id: "w", label: `Amount of ${f(sform)} / mol:`, answer: n3(sn), marks: 1 }, { id: "x", label: "Amount of ions / mol:", answer: n3(sn * ions), marks: 1 }]),
        calc("b", "(b)", `A sample of gas contains ${g3(p.gm)} g of ${a[1]} and ${g3(p.gm)} g of ${b[1]}. How many times more atoms of ${a[1]} are there than atoms of ${b[1]}? Give your answer to three significant figures. [Data: \\(A_r\\) values ${a[0]} = ${AR[a[0]].toFixed(1)}, ${b[0]} = ${AR[b[0]].toFixed(1)}]`, { label: "Ratio:", answer: n3(ratio), errors: perr(ratio, [[1 / ratio, `That is atoms of ${b[1]} per atom of ${a[1]}: the lighter atoms are the more numerous.`]]) }, 1, [`B1 ${sf3(ratio)}`], `Equal masses: amount = mass ÷ \\(A_r\\), so the ratio of atoms is the inverse ratio of the \\(A_r\\) values: ${AR[b[0]].toFixed(1)} ÷ ${AR[a[0]].toFixed(1)} = ${sf3(ratio)}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MC2 · Concentration
// ---------------------------------------------------------------------------

const SOLUTES: Array<[string, string, number, string]> = [
  ["NaOH", "sodium hydroxide", 1, "Na+"], ["NaCl", "sodium chloride", 1, "Na+"], ["KOH", "potassium hydroxide", 1, "K+"], ["NaNO3", "sodium nitrate", 1, "Na+"],
  ["BaCl2", "barium chloride", 2, "Cl-"], ["MgCl2", "magnesium chloride", 2, "Cl-"], ["Na2SO4", "sodium sulfate", 2, "Na+"], ["K2CO3", "potassium carbonate", 2, "K+"],
  ["CuSO4", "copper(II) sulfate", 1, "Cu 2+"], ["AlCl3", "aluminium chloride", 3, "Cl-"]
];
const HYDRATES: Array<[string, string, string, number, string]> = [
  ["Na2CO3.10H2O", "hydrated sodium carbonate", "Na+", 2, "sodium"], ["CuSO4.5H2O", "hydrated copper(II) sulfate", "SO4 2-", 1, "sulfate"],
  ["MgSO4.7H2O", "hydrated magnesium sulfate", "Mg 2+", 1, "magnesium"], ["FeSO4.7H2O", "hydrated iron(II) sulfate", "Fe 2+", 1, "iron(II)"],
  ["CoCl2.6H2O", "hydrated cobalt(II) chloride", "Cl-", 2, "chloride"], ["Na2SO4.10H2O", "hydrated sodium sulfate", "Na+", 2, "sodium"]
];

type MC2 = { s: number; h: number; n: number; v: number; c: number; m: number };

export const mc2: Pattern<MC2> = {
  pick(rng) {
    return { s: rng.int(0, SOLUTES.length - 1), h: rng.int(0, HYDRATES.length - 1), n: rng.pick([0.010, 0.020, 0.025, 0.050, 0.100, 0.0150, 0.0400, 0.0125]), v: rng.pick([100, 200, 250, 500, 50, 25]), c: rng.pick([0.100, 0.200, 0.0500, 0.250, 0.150, 0.500]), m: rng.pick([2.50, 5.72, 3.15, 4.29, 6.00, 7.50, 1.86, 2.86]) };
  },
  accept(p, difficulty) {
    return difficulty !== "medium" || SOLUTES[p.s][2] > 1;
  },
  build(p, difficulty): QuestionContent {
    const [form, name, ionsPer, ion] = SOLUTES[p.s];
    const M = mr(form);
    const c = p.n / (p.v / 1000);
    const conc = calc("a", "(a)", `${g3(p.n)} mol of ${name} is dissolved in deionised water to make ${p.v} cm\\(^3\\) of solution. Calculate the concentration of the solution, in mol dm\\(^{-3}\\).`, { label: "Concentration / mol dm\\(^{-3}\\):", answer: n3(c), errors: perr(c, [[p.n / p.v, "Convert the volume to dm\\(^3\\) first: divide cm\\(^3\\) by 1000."], [p.n * p.v / 1000, "Concentration = amount ÷ volume, not amount × volume."]]) }, 1, [`B1 ${sf3(c)}`], `Volume = ${p.v} ÷ 1000 = ${fmt(p.v / 1000)} dm\\(^3\\). Concentration = ${fmt(p.n)} ÷ ${fmt(p.v / 1000)} = ${sf3(c)} mol dm\\(^{-3}\\).`);
    if (difficulty === "easy") {
      const mol = p.c * (p.v / 1000);
      const mass = mol * M;
      return {
        stem: `This question is about solutions of ${name}, ${f(form)}.`,
        parts: [
          conc,
          calc("b", "(b)", `Calculate the mass of ${f(form)}, in g, needed to make ${p.v} cm\\(^3\\) of a ${g3(p.c)} mol dm\\(^{-3}\\) solution. Give your answer to three significant figures. ${arData(form)}`, { label: "Mass / g:", answer: n3(mass), errors: perr(mass, [[p.c * p.v * M, "Convert the volume to dm\\(^3\\) first: divide cm\\(^3\\) by 1000."], [mol, "That is the amount in moles: multiply by the molar mass."]]) }, 2, [`M1 amount = ${fmt(p.c)} × ${fmt(p.v / 1000)} = ${sf3(mol)} mol`, `A1 mass = ${sf3(mol)} × ${fmt(M)} = ${sf3(mass)} g`], `Amount = concentration × volume = ${fmt(p.c)} × ${fmt(p.v / 1000)} = ${sf3(mol)} mol. Mass = amount × molar mass = ${sf3(mol)} × ${fmt(M)} = ${sf3(mass)} g.`, [{ id: "w", label: "Amount / mol:", answer: n3(mol), marks: 1 }])
        ]
      };
    }
    if (difficulty === "medium") {
      const gdm = c * M;
      const ionMol = p.c * (p.v / 1000) * ionsPer;
      return {
        stem: `This question is about solutions of ${name}, ${f(form)}.`,
        parts: [
          calc("a", "(a)", `${g3(p.n)} mol of ${f(form)} is dissolved in deionised water to make ${p.v} cm\\(^3\\) of solution. Calculate the concentration of the solution, in g dm\\(^{-3}\\). ${arData(form)}`, { label: "Concentration / g dm\\(^{-3}\\):", answer: n3(gdm), errors: perr(gdm, [[c, "That is the concentration in mol dm\\(^{-3}\\): multiply by the molar mass to get g dm\\(^{-3}\\)."], [p.n * M / p.v, "Convert the volume to dm\\(^3\\) first: divide cm\\(^3\\) by 1000."]]) }, 2, [`M1 concentration = ${sf3(c)} mol dm\\(^{-3}\\)`, `A1 ${sf3(gdm)} g dm\\(^{-3}\\)`], `Mass = ${fmt(p.n)} × ${fmt(M)} = ${sf3(p.n * M)} g in ${fmt(p.v / 1000)} dm\\(^3\\), so concentration = ${sf3(p.n * M)} ÷ ${fmt(p.v / 1000)} = ${sf3(gdm)} g dm\\(^{-3}\\).`, [{ id: "w", label: "Concentration / mol dm\\(^{-3}\\):", answer: n3(c), marks: 1 }]),
          calc("b", "(b)", `Calculate the amount, in mol, of ${f(ion)} ions in ${p.v} cm\\(^3\\) of a ${g3(p.c)} mol dm\\(^{-3}\\) solution of ${f(form)}.`, { label: "Amount / mol:", answer: n3(ionMol), errors: perr(ionMol, [[ionMol / ionsPer, `Each ${f(form)} gives ${ionsPer} ${f(ion)} ions: multiply by ${ionsPer}.`]].filter(() => ionsPer > 1) as Array<[number, string]>) }, 2, [`M1 amount of ${f(form)} = ${fmt(p.c)} × ${fmt(p.v / 1000)}`, `A1 × ${ionsPer} = ${sf3(ionMol)} mol`], `Amount of ${f(form)} = ${fmt(p.c)} × ${fmt(p.v / 1000)} = ${sf3(ionMol / ionsPer)} mol. Each formula unit gives ${ionsPer} ${f(ion)}, so ${sf3(ionMol)} mol of ${f(ion)}.`, [{ id: "w", label: `Amount of ${f(form)} / mol:`, answer: n3(ionMol / ionsPer), marks: 1 }])
        ]
      };
    }
    const [hform, hname, hion, hk, hword] = HYDRATES[p.h];
    const HM = mr(hform);
    const anhydrous = mr(hform.split(".")[0]);
    const hn = p.m / HM;
    const hc = hn / (p.v / 1000);
    return {
      stem: `A student dissolves ${g3(p.m)} g of ${hname}, ${f(hform)}, in deionised water and makes the solution up to ${p.v} cm\\(^3\\). ${arData(hform)}`,
      parts: [
        calc("a", "(a)", "Calculate the concentration of the solution, in mol dm\\(^{-3}\\). Give your answer to three significant figures.", { label: "Concentration / mol dm\\(^{-3}\\):", answer: n3(hc), errors: perr(hc, [[p.m / anhydrous / (p.v / 1000), "Use the molar mass of the hydrated salt, including the water of crystallisation."], [hn / p.v, "Convert the volume to dm\\(^3\\): divide cm\\(^3\\) by 1000."]]) }, 3, [`M1 molar mass = ${fmt(HM)} g mol\\(^{-1}\\)`, `M1 amount = ${g3(p.m)} ÷ ${fmt(HM)} = ${sf3(hn)} mol`, `A1 ${sf3(hc)} mol dm\\(^{-3}\\)`], `Molar mass of ${f(hform)} = ${fmt(HM)} g mol\\(^{-1}\\) (including the water). Amount = ${g3(p.m)} ÷ ${fmt(HM)} = ${sf3(hn)} mol. Concentration = ${sf3(hn)} ÷ ${fmt(p.v / 1000)} = ${sf3(hc)} mol dm\\(^{-3}\\).`, [{ id: "m", label: "Molar mass / g mol\\(^{-1}\\):", answer: { ...plain(HM), accuracy: { kind: "range", min: HM - 0.3, max: HM + 0.3 } }, marks: 1 }, { id: "w", label: "Amount / mol:", answer: n3(hn), marks: 1 }]),
        calc("b", "(b)", `Calculate the concentration of ${hword} ions, ${f(hion)}, in this solution, in mol dm\\(^{-3}\\).`, { label: "Concentration / mol dm\\(^{-3}\\):", answer: n3(hc * hk), errors: perr(hc * hk, [[hc, `Each formula unit gives ${hk} ${f(hion)} ions.`]].filter(() => hk > 1) as Array<[number, string]>) }, 1, [`B1 ${sf3(hc * hk)}`], `Each ${f(hform)} gives ${hk} ${f(hion)}, so the concentration is ${hk} × ${sf3(hc)} = ${sf3(hc * hk)} mol dm\\(^{-3}\\).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MC3 · Reacting masses and gas volumes
// ---------------------------------------------------------------------------

type Side = Array<[number, string]>;
/** An equation as inline maths, coefficients of 1 left out. */
export const eqn = (lhs: Side, rhs: Side) => {
  const side = (s: Side) => s.map(([k, x]) => `${k === 1 ? "" : k}${tex(x)}`).join(" + ");
  return `\\(${side(lhs)} \\rightarrow ${side(rhs)}\\)`;
};
type Rxn = { lhs: Side; rhs: Side; from: string; fromName: string; to: string; toName: string };
const coef = (r: Rxn, x: string) => [...r.lhs, ...r.rhs].find(([, y]) => y === x)![0];

const MASS_RXNS: Rxn[] = [
  { lhs: [[1, "CaCO3"]], rhs: [[1, "CaO"], [1, "CO2"]], from: "CaCO3", fromName: "calcium carbonate", to: "CaO", toName: "calcium oxide" },
  { lhs: [[2, "Mg"], [1, "O2"]], rhs: [[2, "MgO"]], from: "Mg", fromName: "magnesium", to: "MgO", toName: "magnesium oxide" },
  { lhs: [[2, "Na"], [1, "Cl2"]], rhs: [[2, "NaCl"]], from: "Na", fromName: "sodium", to: "NaCl", toName: "sodium chloride" },
  { lhs: [[1, "CuO"], [1, "H2"]], rhs: [[1, "Cu"], [1, "H2O"]], from: "CuO", fromName: "copper(II) oxide", to: "Cu", toName: "copper" },
  { lhs: [[1, "Fe2O3"], [3, "CO"]], rhs: [[2, "Fe"], [3, "CO2"]], from: "Fe2O3", fromName: "iron(III) oxide", to: "Fe", toName: "iron" },
  { lhs: [[2, "NaHCO3"]], rhs: [[1, "Na2CO3"], [1, "H2O"], [1, "CO2"]], from: "NaHCO3", fromName: "sodium hydrogencarbonate", to: "Na2CO3", toName: "sodium carbonate" },
  { lhs: [[1, "MgCO3"]], rhs: [[1, "MgO"], [1, "CO2"]], from: "MgCO3", fromName: "magnesium carbonate", to: "MgO", toName: "magnesium oxide" },
  { lhs: [[4, "Al"], [3, "O2"]], rhs: [[2, "Al2O3"]], from: "Al", fromName: "aluminium", to: "Al2O3", toName: "aluminium oxide" }
];
const GAS_RXNS: Rxn[] = [
  { lhs: [[1, "Mg"], [2, "HCl"]], rhs: [[1, "MgCl2"], [1, "H2"]], from: "Mg", fromName: "magnesium", to: "H2", toName: "hydrogen" },
  { lhs: [[2, "Al"], [6, "HCl"]], rhs: [[2, "AlCl3"], [3, "H2"]], from: "Al", fromName: "aluminium", to: "H2", toName: "hydrogen" },
  { lhs: [[2, "NaHCO3"]], rhs: [[1, "Na2CO3"], [1, "H2O"], [1, "CO2"]], from: "NaHCO3", fromName: "sodium hydrogencarbonate", to: "CO2", toName: "carbon dioxide" },
  { lhs: [[2, "KClO3"]], rhs: [[2, "KCl"], [3, "O2"]], from: "KClO3", fromName: "potassium chlorate(V)", to: "O2", toName: "oxygen" },
  { lhs: [[1, "Zn"], [1, "H2SO4"]], rhs: [[1, "ZnSO4"], [1, "H2"]], from: "Zn", fromName: "zinc", to: "H2", toName: "hydrogen" },
  { lhs: [[2, "Pb(NO3)2"]], rhs: [[2, "PbO"], [4, "NO2"], [1, "O2"]], from: "Pb(NO3)2", fromName: "lead(II) nitrate", to: "NO2", toName: "nitrogen dioxide" },
  { lhs: [[1, "CaCO3"], [2, "HCl"]], rhs: [[1, "CaCl2"], [1, "H2O"], [1, "CO2"]], from: "CaCO3", fromName: "calcium carbonate", to: "CO2", toName: "carbon dioxide" }
];
const PURITY: Array<{ lhs: Side; rhs: Side; from: string; name: string; gas: string; what: string }> = [
  { lhs: [[1, "NaHCO3"], [1, "HCl"]], rhs: [[1, "NaCl"], [1, "H2O"], [1, "CO2"]], from: "NaHCO3", name: "sodium hydrogencarbonate", gas: "carbon dioxide", what: "baking powder" },
  { lhs: [[1, "CaCO3"], [2, "HCl"]], rhs: [[1, "CaCl2"], [1, "H2O"], [1, "CO2"]], from: "CaCO3", name: "calcium carbonate", gas: "carbon dioxide", what: "limestone" },
  { lhs: [[1, "Mg"], [2, "HCl"]], rhs: [[1, "MgCl2"], [1, "H2"]], from: "Mg", name: "magnesium", gas: "hydrogen", what: "magnesium ribbon with an oxide coating" },
  { lhs: [[1, "Zn"], [2, "HCl"]], rhs: [[1, "ZnCl2"], [1, "H2"]], from: "Zn", name: "zinc", gas: "hydrogen", what: "zinc granules" }
];
const FUELS: Array<[string, string, number, number]> = [["CH4", "methane", 1, 4], ["C2H4", "ethene", 2, 4], ["C2H6", "ethane", 2, 6], ["C3H8", "propane", 3, 8], ["C3H6", "propene", 3, 6], ["C4H8", "but-1-ene", 4, 8]];

type MC3 = { r: number; g: number; u: number; mass: number; pure: number; sample: number; fu: number; a: number; extra: number };

export const mc3: Pattern<MC3> = {
  pick(rng) {
    return { r: rng.int(0, MASS_RXNS.length - 1), g: rng.int(0, GAS_RXNS.length - 1), u: rng.int(0, PURITY.length - 1), mass: rng.pick([2.00, 2.50, 3.00, 4.00, 5.00, 1.20, 0.500, 0.750, 6.00, 10.0]), pure: rng.int(60, 96), sample: rng.pick([1.10, 1.50, 2.00, 0.800, 1.25, 2.50]), fu: rng.int(0, FUELS.length - 1), a: rng.pick([10, 20, 25, 30, 50]), extra: rng.pick([10, 20, 30, 40, 50, 60, 80, 100]) };
  },
  build(p, difficulty): QuestionContent {
    const massPart = (id: string, label: string, r: Rxn): QuestionPart => {
      const ratio = coef(r, r.to) / coef(r, r.from);
      const n = p.mass / mr(r.from);
      const m = n * ratio * mr(r.to);
      return calc(id, label, `${cap(r.fromName)} reacts as shown. ${eqn(r.lhs, r.rhs)} Calculate the maximum mass, in g, of ${r.toName} that forms from ${g3(p.mass)} g of ${r.fromName}. Give your answer to three significant figures. ${arData(r.from, r.to)}`,
        { label: "Mass / g:", answer: n3(m), errors: perr(m, [...(ratio !== 1 ? ([[n * mr(r.to), `Use the mole ratio from the equation: ${coef(r, r.from)} mol of ${f(r.from)} gives ${coef(r, r.to)} mol of ${f(r.to)}.`]] as Array<[number, string]>) : []), [p.mass * ratio, "Convert the mass to moles first: moles do the reacting, not grams."]]) },
        3, [`M1 amount of ${f(r.from)} = ${g3(p.mass)} ÷ ${fmt(mr(r.from))} = ${sf3(n)} mol`, `M1 amount of ${f(r.to)} = ${sf3(n * ratio)} mol (mole ratio ${coef(r, r.from)} : ${coef(r, r.to)})`, `A1 ${sf3(m)} g`],
        `Amount of ${f(r.from)} = ${g3(p.mass)} ÷ ${fmt(mr(r.from))} = ${sf3(n)} mol. From the equation, ${coef(r, r.from)} mol gives ${coef(r, r.to)} mol of ${f(r.to)}: ${sf3(n * ratio)} mol. Mass = ${sf3(n * ratio)} × ${fmt(mr(r.to))} = ${sf3(m)} g.`,
        [{ id: "w", label: `Amount of ${f(r.from)} / mol:`, answer: n3(n), marks: 1 }, { id: "x", label: `Amount of ${f(r.to)} / mol:`, answer: n3(n * ratio), marks: 1 }]);
    };
    if (difficulty === "easy") return { stem: "This question is about reacting masses.", parts: [massPart("a", "(a)", MASS_RXNS[p.r])] };
    const r = GAS_RXNS[p.g];
    const ratio = coef(r, r.to) / coef(r, r.from);
    const n = p.mass / mr(r.from);
    const vol = n * ratio * 24000;
    const gasPart = calc("b", "(b)", `${cap(r.fromName)} reacts as shown. ${eqn(r.lhs, r.rhs)} Calculate the volume, in cm\\(^3\\), of ${r.toName} gas formed at r.t.p. from ${g3(p.mass)} g of ${r.fromName}. Give your answer to three significant figures. ${arData(r.from)} ${VDATA}`,
      { label: "Volume / cm\\(^3\\):", answer: n3(vol), errors: perr(vol, [...(ratio !== 1 ? ([[n * 24000, `Use the mole ratio: ${coef(r, r.from)} mol of ${f(r.from)} gives ${coef(r, r.to)} mol of ${f(r.to)}.`]] as Array<[number, string]>) : [])]) },
      3, [`M1 amount of ${f(r.from)} = ${g3(p.mass)} ÷ ${fmt(mr(r.from))} = ${sf3(n)} mol`, `M1 amount of ${f(r.to)} = ${sf3(n * ratio)} mol`, `A1 ${sf3(vol)} cm\\(^3\\)`],
      `Amount of ${f(r.from)} = ${g3(p.mass)} ÷ ${fmt(mr(r.from))} = ${sf3(n)} mol, giving ${sf3(n * ratio)} mol of ${f(r.to)}. Volume = ${sf3(n * ratio)} × 24 000 = ${sf3(vol)} cm\\(^3\\).`,
      [{ id: "w", label: `Amount of ${f(r.from)} / mol:`, answer: n3(n), marks: 1 }, { id: "x", label: `Amount of ${f(r.to)} / mol:`, answer: n3(n * ratio), marks: 1 }]);
    if (difficulty === "medium") return { stem: "This question is about reacting masses and gas volumes.", parts: [massPart("a", "(a)", MASS_RXNS[p.r]), gasPart] };
    const u = PURITY[p.u];
    const k = coef({ lhs: u.lhs, rhs: u.rhs } as Rxn, u.from);
    const gasFormula = u.gas === "hydrogen" ? "H2" : "CO2";
    const V = sig((p.sample * p.pure / 100 / mr(u.from)) * 24000 / k, 3);
    const nGas = V / 24000;
    const mPure = nGas * k * mr(u.from);
    const pct = (mPure / p.sample) * 100;
    const [fuel, fname, x, y] = FUELS[p.fu];
    const need = x + y / 4;
    const o2 = need * p.a + p.extra;
    const left = x * p.a + p.extra;
    return {
      stem: "This question is about gas volumes in reactions.",
      parts: [
        calc("a", "(a)", `A ${g3(p.sample)} g sample of ${u.what} reacts with excess dilute hydrochloric acid. Only the ${u.name} gives off a gas. ${eqn(u.lhs, u.rhs)} The volume of ${u.gas} collected at r.t.p. is ${fmt(V)} cm\\(^3\\). What percentage of the sample's mass is ${u.name}? ${arData(u.from)} ${VDATA}`,
          { label: "Percentage / %:", answer: n3(pct), errors: perr(pct, [[100 - pct, `That is the percentage of the impurity, not of the ${u.name}.`], [pct / 1000, "Convert cm\\(^3\\) to dm\\(^3\\) consistently with 24.0 dm\\(^3\\) mol\\(^{-1}\\)."]]) },
          3, [`M1 amount of ${f(gasFormula)} = ${fmt(V)} ÷ 24 000 = ${sf3(nGas)} mol`, `M1 mass of ${f(u.from)} = ${sf3(nGas * k)} × ${fmt(mr(u.from))} = ${sf3(mPure)} g`, `A1 ${sf3(pct)}%`],
          `Amount of ${u.gas} = ${fmt(V)} ÷ 24 000 = ${sf3(nGas)} mol, so ${sf3(nGas * k)} mol of ${f(u.from)} reacted. Mass = ${sf3(nGas * k)} × ${fmt(mr(u.from))} = ${sf3(mPure)} g. Percentage = ${sf3(mPure)} ÷ ${g3(p.sample)} × 100 = ${sf3(pct)}%.`,
          [{ id: "w", label: `Amount of ${u.gas} / mol:`, answer: n3(nGas), marks: 1 }, { id: "x", label: `Mass of ${u.name} / g:`, answer: n3(mPure), marks: 1 }]),
        calc("b", "(b)", `${fmt(p.a)} cm\\(^3\\) of ${fname} is burned completely in ${fmt(o2)} cm\\(^3\\) of oxygen. ${Number.isInteger(need) ? eqn([[1, fuel], [need, "O2"]], [[x, "CO2"], [y / 2, "H2O"]]) : eqn([[2, fuel], [2 * need, "O2"]], [[2 * x, "CO2"], [y, "H2O"]])} The mixture returns to room temperature and pressure, so the water is a liquid. What is the total volume of gas, in cm\\(^3\\), at the end?`,
          { label: "Volume / cm\\(^3\\):", answer: plain(left), errors: perr(left, [[left + (y / 2) * p.a, "At room temperature the water is a liquid: don't count it as a gas."], [x * p.a, "Some oxygen is left over: add the unreacted oxygen."], [p.extra, "Carbon dioxide is a gas too: add it to the leftover oxygen."]]) },
          1, [`B1 ${fmt(left)} cm\\(^3\\)`],
          `${fmt(p.a)} cm\\(^3\\) of ${fname} uses ${fmt(need * p.a)} cm\\(^3\\) of oxygen, leaving ${fmt(p.extra)} cm\\(^3\\) of oxygen. It makes ${fmt(x * p.a)} cm\\(^3\\) of carbon dioxide; the water is liquid. Total gas = ${fmt(p.extra)} + ${fmt(x * p.a)} = ${fmt(left)} cm\\(^3\\).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MC4 · The ideal gas equation
// ---------------------------------------------------------------------------

const GASES: Array<[string, string]> = [["CO2", "carbon dioxide"], ["O2", "oxygen"], ["N2", "nitrogen"], ["CH4", "methane"], ["NH3", "ammonia"], ["Cl2", "chlorine"], ["SO2", "sulfur dioxide"], ["C2H4", "ethene"]];
const LIQUIDS: Array<[string, string, number]> = [["C3H8", "propane", 0.585], ["C4H10", "butane", 0.601]];

type MC4 = { gas: number; n: number; pPa: number; T: number; m: number; kPa: number; C: number; liq: number; Vl: number; hard: number; Vcm: number };

export const mc4: Pattern<MC4> = {
  pick(rng) {
    return { gas: rng.int(0, GASES.length - 1), n: rng.pick([0.0100, 0.0250, 0.200, 0.500, 1.50, 0.0500, 2.00]), pPa: rng.pick([100000, 101000, 200000, 150000, 250000]), T: rng.pick([273, 298, 350, 400, 523, 323]), m: rng.pick([2.00, 4.40, 5.00, 8.00, 10.0, 3.20]), kPa: rng.pick([101, 100, 150, 200, 95.0, 120]), C: rng.pick([25, 20, 18.5, 30, 50, 100, 0]), liq: rng.int(0, 1), Vl: rng.pick([10.0, 18.4, 5.00, 25.0, 12.5]), hard: rng.int(0, 1), Vcm: rng.pick([120, 150, 250, 96.0, 500]) };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard" || p.hard === 0) return true;
    const T = (p.kPa * 1000 * p.Vcm * 1e-6) / (p.n * 0.01 * R) - 273;
    return T > -50 && T < 500;
  },
  build(p, difficulty): QuestionContent {
    const [gform, gname] = GASES[p.gas];
    if (difficulty === "easy") {
      const nRT = p.n * R * p.T;
      const V = nRT / p.pPa;
      return {
        stem: `A sample of ${gname} gas behaves as an ideal gas. ${RDATA}`,
        parts: [calc("a", "(a)", `Calculate the volume, in m\\(^3\\), occupied by ${g3(p.n)} mol of ${gname} at ${fmt(p.pPa)} Pa and ${p.T} K. Use the ideal gas equation, \\(pV = nRT\\). Give your answer to three significant figures.`,
          { label: "Volume / m\\(^3\\):", answer: n3(V), errors: perr(V, [[p.pPa / nRT, "Rearrange: \\(V = nRT \\div p\\)."], [(p.n * p.pPa) / (R * p.T), "Rearrange: \\(V = nRT \\div p\\)."]]) },
          2, [`M1 \\(V = nRT \\div p\\) = ${fmt(p.n)} × 8.31 × ${p.T} ÷ ${fmt(p.pPa)}`, `A1 ${sf3(V)} m\\(^3\\)`],
          `\\(V = nRT \\div p\\) = ${fmt(p.n)} × 8.31 × ${p.T} ÷ ${fmt(p.pPa)} = ${sf3(V)} m\\(^3\\). The answer is in m\\(^3\\) because \\(p\\) is in Pa.`,
          [{ id: "w", label: "\\(nRT\\) / J:", answer: n3(nRT), marks: 1 }])]
      };
    }
    if (difficulty === "medium") {
      const n = p.m / mr(gform);
      const T = p.C + 273;
      const V = (n * R * T) / (p.kPa * 1000) * 1000;
      return {
        stem: `A cylinder releases ${g3(p.m)} g of ${gname}, ${f(gform)}. ${arData(gform)} ${RDATA}`,
        parts: [calc("a", "(a)", `Calculate the volume, in dm\\(^3\\), of this gas at ${fmt(p.kPa)} kPa and ${fmt(p.C)} °C. Use the ideal gas equation, \\(pV = nRT\\). Give your answer to three significant figures.`,
          { label: "Volume / dm\\(^3\\):", answer: n3(V), errors: perr(V, [[(n * R * p.C) / (p.kPa * 1000) * 1000, "Convert the temperature to kelvin: add 273."], [(n * R * T) / p.kPa, "Convert the pressure to Pa: 1 kPa = 1000 Pa."]]) },
          4, [`M1 amount = ${g3(p.m)} ÷ ${fmt(mr(gform))} = ${sf3(n)} mol`, `M1 \\(T\\) = ${T} K`, `M1 \\(p\\) = ${fmt(p.kPa * 1000)} Pa`, `A1 \\(V\\) = ${sf3(V / 1000)} m\\(^3\\) = ${sf3(V)} dm\\(^3\\)`],
          `Amount = ${g3(p.m)} ÷ ${fmt(mr(gform))} = ${sf3(n)} mol. In SI units, \\(T\\) = ${T} K and \\(p\\) = ${fmt(p.kPa * 1000)} Pa. \\(V = nRT \\div p\\) = ${sf3(V / 1000)} m\\(^3\\) = ${sf3(V)} dm\\(^3\\).`,
          [{ id: "w", label: "Amount / mol:", answer: n3(n), marks: 1 }, { id: "t", label: "Temperature / K:", answer: plain(T), marks: 1 }, { id: "p", label: "Pressure / Pa:", answer: plain(p.kPa * 1000), marks: 1 }])]
      };
    }
    if (p.hard === 0) {
      const [lform, lname, d] = LIQUIDS[p.liq];
      const mass = d * p.Vl * 1000;
      const n = mass / mr(lform);
      const T = p.C + 273;
      const V = (n * R * T) / (p.kPa * 1000);
      return {
        stem: `${cap(lname)}, ${f(lform)}, is stored as a liquid in a gas cylinder. When the valve is opened it becomes a gas. The liquid has a density of ${d} g cm\\(^{-3}\\). ${arData(lform)} ${RDATA}`,
        parts: [calc("a", "(a)", `A cylinder contains ${g3(p.Vl)} dm\\(^3\\) of liquid ${lname}. Calculate the volume, in m\\(^3\\), of gas it gives at ${fmt(p.kPa)} kPa and ${fmt(p.C)} °C. Give your answer to three significant figures.`,
          { label: "Volume / m\\(^3\\):", answer: n3(V), errors: perr(V, [[(d * p.Vl / mr(lform)) * R * T / (p.kPa * 1000), "Convert dm\\(^3\\) to cm\\(^3\\) before using the density in g cm\\(^{-3}\\)."], [(n * R * p.C) / (p.kPa * 1000), "Convert the temperature to kelvin."]]) },
          4, [`M1 mass = ${d} × ${fmt(p.Vl * 1000)} = ${fmt(mass)} g`, `M1 amount = ${fmt(mass)} ÷ ${fmt(mr(lform))} = ${sf3(n)} mol`, `M1 \\(T\\) = ${T} K and \\(p\\) = ${fmt(p.kPa * 1000)} Pa`, `A1 ${sf3(V)} m\\(^3\\)`],
          `Mass = density × volume = ${d} × ${fmt(p.Vl * 1000)} cm\\(^3\\) = ${fmt(mass)} g. Amount = ${fmt(mass)} ÷ ${fmt(mr(lform))} = ${sf3(n)} mol. \\(V = nRT \\div p\\) = ${sf3(n)} × 8.31 × ${T} ÷ ${fmt(p.kPa * 1000)} = ${sf3(V)} m\\(^3\\).`,
          [{ id: "w", label: "Mass / g:", answer: n3(mass), marks: 1 }, { id: "x", label: "Amount / mol:", answer: n3(n), marks: 1 }, { id: "t", label: "Temperature / K:", answer: plain(T), marks: 1 }])]
      };
    }
    const n = p.n * 0.01;
    const TK = (p.kPa * 1000 * p.Vcm * 1e-6) / (n * R);
    const TC = TK - 273;
    return {
      stem: `A student heats a solid and collects ${fmt(n)} mol of a gas mixture. ${RDATA}`,
      parts: [calc("a", "(a)", `At ${fmt(p.kPa)} kPa the gas has a volume of ${fmt(p.Vcm)} cm\\(^3\\). Calculate the temperature of the gas, in °C. Use the ideal gas equation, \\(pV = nRT\\). Give your answer to three significant figures.`,
        { label: "Temperature / °C:", answer: { ...plain(TC), accuracy: { kind: "range", min: TC - Math.max(0.5, Math.abs(TC) * 0.005), max: TC + Math.max(0.5, Math.abs(TC) * 0.005) } }, errors: perr(TC, [[TK, "That is in kelvin: subtract 273 for °C."]]) },
        3, [`M1 \\(V\\) = ${fmt(p.Vcm * 1e-6)} m\\(^3\\) and \\(p\\) = ${fmt(p.kPa * 1000)} Pa`, `M1 \\(T = pV \\div nR\\) = ${sf3(TK)} K`, `A1 ${sf3(TC)} °C`],
        `\\(T = pV \\div nR\\) = ${fmt(p.kPa * 1000)} × ${fmt(p.Vcm * 1e-6)} ÷ (${fmt(n)} × 8.31) = ${sf3(TK)} K, which is ${sf3(TK)} − 273 = ${sf3(TC)} °C.`,
        [{ id: "v", label: "Volume / m\\(^3\\):", answer: n3(p.Vcm * 1e-6), marks: 1 }, { id: "t", label: "Temperature / K:", answer: n3(TK), marks: 1 }].map((w) => (w.id === "v" ? { ...w, id: "vm" } : w)))]
    };
  }
};

// ---------------------------------------------------------------------------
// MC5 · Parts per million
// ---------------------------------------------------------------------------

type MC5 = { v: number; room: number; nf: number; paste: number; limit: number; rel: number; lab: number };

export const mc5: Pattern<MC5> = {
  pick(rng) {
    return { v: rng.pick([28.0, 12.5, 45.0, 60.0, 8.40, 150]), room: rng.pick([50.2, 85.0, 45.0, 120, 30.0, 64.0]), nf: rng.pick([5.68e-5, 4.20e-5, 7.50e-5, 3.95e-5, 6.10e-5]), paste: rng.pick([1.00, 2.00, 1.50, 0.800]), limit: rng.pick([20, 30, 50, 25, 5]), rel: rng.pick([28.0, 40.0, 15.0, 55.0]), lab: rng.pick([85000, 60000, 120000, 40000]) };
  },
  build(p, difficulty): QuestionContent {
    const roomCm = p.room * 1e6;
    const ppm = (p.v / roomCm) * 1e6;
    const vol = calc("a", "(a)", `${fmt(p.v)} cm\\(^3\\) of carbon monoxide leaks into a room of volume ${fmt(p.room)} m\\(^3\\). Calculate the concentration of carbon monoxide in the room, in parts per million (ppm) by volume. Give your answer to three significant figures.`,
      { label: "Concentration / ppm:", answer: n3(ppm), errors: perr(ppm, [[(p.v / p.room) * 1e6, "Use the same units for both volumes: 1 m\\(^3\\) = \\(10^6\\) cm\\(^3\\)."]]) },
      2, [`M1 room volume = \\(${stdForm(roomCm)}\\) cm\\(^3\\)`, `A1 ${fmt(p.v)} ÷ \\(${stdForm(roomCm)}\\) × \\(10^6\\) = ${sf3(ppm)} ppm`],
      `Room volume = ${fmt(p.room)} × \\(10^6\\) = \\(${stdForm(roomCm)}\\) cm\\(^3\\). ppm = ${fmt(p.v)} ÷ \\(${stdForm(roomCm)}\\) × \\(10^6\\) = ${sf3(ppm)} ppm.`,
      [{ id: "w", label: "Room volume / cm\\(^3\\):", answer: n3(roomCm), marks: 1 }]);
    if (difficulty === "easy") return { stem: "This question is about concentrations of gases in air.", parts: [vol] };
    const mF = p.nf * 19.0;
    const perG = mF / p.paste;
    const ppmF = perG * 1e6;
    const fluoride = calc("b", "(b)", `A ${fmt(p.paste)} g sample of toothpaste contains \\(${stdForm(p.nf)}\\) mol of sodium fluoride, NaF. Calculate the concentration of fluoride ions in the toothpaste, in ppm by mass. Give your answer to three significant figures. [Data: \\(A_r\\) F = 19.0]`,
      { label: "Concentration / ppm:", answer: n3(ppmF), errors: perr(ppmF, [[(p.nf * 42.0 / p.paste) * 1e6, "Use the mass of fluoride ions only (F = 19.0), not of sodium fluoride."], [p.nf / p.paste * 1e6, "Convert moles of fluoride to a mass first."]]) },
      3, [`M1 mass of F\\(^-\\) = \\(${stdForm(p.nf)}\\) × 19.0 = \\(${stdForm(mF)}\\) g`, `M1 mass per gram of toothpaste = \\(${stdForm(perG)}\\) g`, `A1 × \\(10^6\\) = ${sf3(ppmF)} ppm`],
      `Mass of fluoride = \\(${stdForm(p.nf)}\\) × 19.0 = \\(${stdForm(mF)}\\) g in ${fmt(p.paste)} g, which is \\(${stdForm(perG)}\\) g per gram. Multiply by \\(10^6\\): ${sf3(ppmF)} ppm.`,
      [{ id: "w", label: "Mass of fluoride / g:", answer: n3(mF), marks: 1 }, { id: "x", label: "Mass of fluoride per gram / g:", answer: n3(perG), marks: 1 }]);
    if (difficulty === "medium") return { stem: "This question is about parts per million.", parts: [vol, fluoride] };
    const coDm = p.room * 1000 * p.limit * 1e-6;
    const coMol = coDm / 24;
    const molecules = coMol * L;
    const relPpm = (p.rel / (p.lab * 1000)) * 1e6;
    const over = relPpm > 0.5;
    return {
      stem: `Carbon monoxide is toxic. A workplace exposure limit is ${p.limit} ppm by volume. ${LDATA} [Data: one mole of any gas occupies 24 dm\\(^3\\) at room conditions]`,
      parts: [
        calc("a", "(a)", `A workroom has a volume of ${fmt(p.room)} m\\(^3\\). Work out the largest number of carbon monoxide molecules the room may contain without going over the limit. Give your answer to three significant figures.`,
          { label: "Number of molecules:", answer: n3(molecules), errors: perr(molecules, [[(p.room * p.limit * 1e-6 / 24) * L, "Convert m\\(^3\\) to dm\\(^3\\): 1 m\\(^3\\) = 1000 dm\\(^3\\)."], [coMol, "That is the amount in moles: multiply by the Avogadro constant."]]) },
          3, [`M1 volume of CO = ${fmt(p.room * 1000)} × ${p.limit} × \\(10^{-6}\\) = ${sf3(coDm)} dm\\(^3\\)`, `M1 amount = ${sf3(coDm)} ÷ 24 = ${sf3(coMol)} mol`, `A1 \\(${stdForm(molecules)}\\)`],
          `Room = ${fmt(p.room * 1000)} dm\\(^3\\); ${p.limit} ppm of it is ${sf3(coDm)} dm\\(^3\\) of CO. Amount = ${sf3(coDm)} ÷ 24 = ${sf3(coMol)} mol. Molecules = ${sf3(coMol)} × \\(6.02 \\times 10^{23}\\) = ${big(molecules)}.`,
          [{ id: "w", label: "Volume of CO / dm\\(^3\\):", answer: n3(coDm), marks: 1 }, { id: "x", label: "Amount / mol:", answer: n3(coMol), marks: 1 }]),
        calc("b", "(b)", `Nitrogen dioxide has a short-term exposure limit of 0.5 ppm. ${fmt(p.rel)} cm\\(^3\\) of nitrogen dioxide is released into a laboratory of volume ${fmt(p.lab)} dm\\(^3\\). Calculate the concentration of nitrogen dioxide in ppm. Give your answer to two significant figures.`,
          { label: "Concentration / ppm:", answer: plain(relPpm, 2), errors: perr(relPpm, [[(p.rel / p.lab) * 1e6, "Use the same units: 1 dm\\(^3\\) = 1000 cm\\(^3\\)."]]) },
          2, [`M1 laboratory volume = ${big(p.lab * 1000)} cm\\(^3\\)`, `A1 ${sgf(relPpm, 2)} ppm`],
          `Laboratory = ${fmt(p.lab)} × 1000 = ${big(p.lab * 1000)} cm\\(^3\\). ppm = ${fmt(p.rel)} ÷ ${big(p.lab * 1000)} × \\(10^6\\) = ${sgf(relPpm, 2)} ppm.`,
          [{ id: "w", label: "Laboratory volume / cm\\(^3\\):", answer: plain(p.lab * 1000), marks: 1 }]),
        pickOne("c", "(c)", "Has the short-term exposure limit for nitrogen dioxide been exceeded?", over ? "yes, the concentration is above 0.5 ppm" : "no, the concentration is below 0.5 ppm", [[over ? "no, the concentration is below 0.5 ppm" : "yes, the concentration is above 0.5 ppm", `Compare your answer to (b) with 0.5 ppm: ${sgf(relPpm, 2)} is ${over ? "above" : "below"} it.`], ["it can't be decided without the temperature", "The ppm by volume compares two volumes at the same conditions, so the temperature isn't needed."]], `${sgf(relPpm, 2)} ppm is ${over ? "more" : "less"} than 0.5 ppm, so the limit ${over ? "has" : "has not"} been exceeded.`)
      ]
    };
  }
};
