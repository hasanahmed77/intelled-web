// The molecules and structures drawn in Chemistry diagrams: dot-and-cross layouts (outer shells) and
// displayed formulae. Pure data; the renderers in src/features/content/diagrams check the electrons and bonds.
import type { Molecule } from "@/features/content/diagrams/electrons";
import type { Branch, Displayed, Unit } from "@/features/content/diagrams/displayed";

const hydride = (symbol: string, angles: number[], lone: number[] = []): Molecule => ({
  atoms: [{ symbol, mark: "cross", ...(lone.length ? { lone } : {}) }, ...angles.map(() => ({ symbol: "H", mark: "dot" as const }))],
  bonds: angles.map((angle, i) => ({ a: 0, b: i + 1, angle, pairs: 1 as const }))
});
const halogen = (x: string, y: string): Molecule => ({
  atoms: [{ symbol: x, mark: "dot", lone: [90, 180, 270] }, { symbol: y, mark: "cross", lone: [90, 0, 270] }],
  bonds: [{ a: 0, b: 1, angle: 0, pairs: 1 }]
});
const TETRA = [90, 0, 270, 180];

export type DrawnMolecule = { name: string; formula: string; shared: number; lone: number; bonds: string; m: Molecule };
const mol = (name: string, formula: string, bonds: string, m: Molecule): DrawnMolecule => ({
  name, formula, bonds, m,
  shared: m.bonds.reduce((s, b) => s + b.pairs, 0),
  lone: m.atoms.reduce((s, a) => s + (a.lone?.length ?? 0), 0)
});

export const DOT_CROSS: DrawnMolecule[] = [
  mol("hydrogen", "H2", "one single bond", { atoms: [{ symbol: "H", mark: "dot" }, { symbol: "H", mark: "cross" }], bonds: [{ a: 0, b: 1, angle: 0, pairs: 1 }] }),
  mol("fluorine", "F2", "one single bond", halogen("F", "F")),
  mol("chlorine", "Cl2", "one single bond", halogen("Cl", "Cl")),
  mol("bromine", "Br2", "one single bond", halogen("Br", "Br")),
  mol("hydrogen fluoride", "HF", "one single bond", hydride("F", [180], [90, 0, 270])),
  mol("hydrogen chloride", "HCl", "one single bond", hydride("Cl", [180], [90, 0, 270])),
  mol("hydrogen bromide", "HBr", "one single bond", hydride("Br", [180], [90, 0, 270])),
  mol("water", "H2O", "two single bonds", hydride("O", [218, 322], [60, 120])),
  mol("hydrogen sulfide", "H2S", "two single bonds", hydride("S", [218, 322], [60, 120])),
  mol("ammonia", "NH3", "three single bonds", hydride("N", [180, 270, 0], [90])),
  mol("phosphine", "PH3", "three single bonds", hydride("P", [180, 270, 0], [90])),
  mol("methane", "CH4", "four single bonds", hydride("C", TETRA)),
  mol("silane", "SiH4", "four single bonds", hydride("Si", TETRA)),
  mol("chloromethane", "CH3Cl", "four single bonds", {
    atoms: [{ symbol: "C", mark: "cross" }, { symbol: "Cl", mark: "dot", lone: [90, 0, 270] }, { symbol: "H", mark: "dot" }, { symbol: "H", mark: "dot" }, { symbol: "H", mark: "dot" }],
    bonds: [{ a: 0, b: 1, angle: 0, pairs: 1 }, { a: 0, b: 2, angle: 90, pairs: 1 }, { a: 0, b: 3, angle: 180, pairs: 1 }, { a: 0, b: 4, angle: 270, pairs: 1 }]
  }),
  mol("oxygen", "O2", "one double bond", { atoms: [{ symbol: "O", mark: "dot", lone: [130, 230] }, { symbol: "O", mark: "cross", lone: [50, 310] }], bonds: [{ a: 0, b: 1, angle: 0, pairs: 2 }] }),
  mol("nitrogen", "N2", "one triple bond", { atoms: [{ symbol: "N", mark: "dot", lone: [180] }, { symbol: "N", mark: "cross", lone: [0] }], bonds: [{ a: 0, b: 1, angle: 0, pairs: 3 }] }),
  mol("carbon dioxide", "CO2", "two double bonds", {
    atoms: [{ symbol: "C", mark: "cross" }, { symbol: "O", mark: "dot", lone: [130, 230] }, { symbol: "O", mark: "dot", lone: [50, 310] }],
    bonds: [{ a: 0, b: 1, angle: 180, pairs: 2 }, { a: 0, b: 2, angle: 0, pairs: 2 }]
  }),
  mol("ethene", "C2H4", "one double bond and four single bonds", {
    atoms: [{ symbol: "C", mark: "dot" }, { symbol: "C", mark: "cross" }, { symbol: "H", mark: "cross" }, { symbol: "H", mark: "cross" }, { symbol: "H", mark: "dot" }, { symbol: "H", mark: "dot" }],
    bonds: [{ a: 0, b: 1, angle: 0, pairs: 2 }, { a: 0, b: 2, angle: 120, pairs: 1 }, { a: 0, b: 3, angle: 240, pairs: 1 }, { a: 1, b: 4, angle: 60, pairs: 1 }, { a: 1, b: 5, angle: 300, pairs: 1 }]
  })
];

// ---------------------------------------------------------------------------
// Displayed formulae
// ---------------------------------------------------------------------------

const CH2: Unit = { up: "H", down: "H" };
const swap = (up: Branch, down: Branch = "H"): Unit => ({ up, down });
const chain = (n: number): Unit[] => Array.from({ length: n }, () => CH2);

export type Compound = { name: string; mol: string; structural: string; series: "alkane" | "alkene" | "alcohol" | "carboxylic acid" | "ester" | "halogenoalkane"; d: Displayed };
const cpd = (name: string, mol: string, structural: string, series: Compound["series"], units: Unit[], ends: Partial<Displayed> = {}): Compound => ({ name, mol, structural, series, d: { chain: units, ...ends } });
/** CH₂=CH–…: the first carbon has two hydrogens drawn above and below and none in line. */
const ENE: Unit[] = [{ up: "H", down: "H", next: 2 }, { up: "H" }];

export const COMPOUNDS: Compound[] = [
  cpd("methane", "CH4", "CH₄", "alkane", chain(1)),
  cpd("ethane", "C2H6", "CH₃CH₃", "alkane", chain(2)),
  cpd("propane", "C3H8", "CH₃CH₂CH₃", "alkane", chain(3)),
  cpd("butane", "C4H10", "CH₃CH₂CH₂CH₃", "alkane", chain(4)),
  cpd("pentane", "C5H12", "CH₃CH₂CH₂CH₂CH₃", "alkane", chain(5)),
  cpd("methylpropane", "C4H10", "CH₃CH(CH₃)CH₃", "alkane", [CH2, swap("CH3"), CH2]),
  cpd("2-methylbutane", "C5H12", "CH₃CH(CH₃)CH₂CH₃", "alkane", [CH2, swap("CH3"), CH2, CH2]),
  cpd("2,2-dimethylpropane", "C5H12", "C(CH₃)₄", "alkane", [CH2, swap("CH3", "CH3"), CH2]),
  cpd("ethene", "C2H4", "CH₂=CH₂", "alkene", [{ up: "H", down: "H", next: 2 }, CH2], { left: null, right: null }),
  cpd("propene", "C3H6", "CH₂=CHCH₃", "alkene", [...ENE, CH2], { left: null }),
  cpd("but-1-ene", "C4H8", "CH₂=CHCH₂CH₃", "alkene", [...ENE, CH2, CH2], { left: null }),
  cpd("but-2-ene", "C4H8", "CH₃CH=CHCH₃", "alkene", [CH2, { up: "H", next: 2 }, { up: "H" }, CH2]),
  cpd("methylpropene", "C4H8", "CH₂=C(CH₃)CH₃", "alkene", [{ up: "H", down: "H", next: 2 }, { up: "CH3" }, CH2], { left: null }),
  cpd("methanol", "CH4O", "CH₃OH", "alcohol", [CH2, { a: "O" }]),
  cpd("ethanol", "C2H6O", "CH₃CH₂OH", "alcohol", [CH2, CH2, { a: "O" }]),
  cpd("propan-1-ol", "C3H8O", "CH₃CH₂CH₂OH", "alcohol", [CH2, CH2, CH2, { a: "O" }]),
  cpd("propan-2-ol", "C3H8O", "CH₃CH(OH)CH₃", "alcohol", [CH2, swap("OH"), CH2]),
  cpd("methanoic acid", "CH2O2", "HCOOH", "carboxylic acid", [{ up: "=O" }, { a: "O" }]),
  cpd("ethanoic acid", "C2H4O2", "CH₃COOH", "carboxylic acid", [CH2, { up: "=O" }, { a: "O" }]),
  cpd("propanoic acid", "C3H6O2", "CH₃CH₂COOH", "carboxylic acid", [CH2, CH2, { up: "=O" }, { a: "O" }]),
  cpd("methyl ethanoate", "C3H6O2", "CH₃COOCH₃", "ester", [CH2, { up: "=O" }, { a: "O" }, CH2]),
  cpd("ethyl ethanoate", "C4H8O2", "CH₃COOCH₂CH₃", "ester", [CH2, { up: "=O" }, { a: "O" }, CH2, CH2]),
  cpd("methyl propanoate", "C4H8O2", "CH₃CH₂COOCH₃", "ester", [CH2, CH2, { up: "=O" }, { a: "O" }, CH2]),
  cpd("ethyl methanoate", "C3H6O2", "HCOOCH₂CH₃", "ester", [{ up: "=O" }, { a: "O" }, CH2, CH2]),
  cpd("chloromethane", "CH3Cl", "CH₃Cl", "halogenoalkane", [swap("Cl")]),
  cpd("bromoethane", "C2H5Br", "CH₃CH₂Br", "halogenoalkane", [CH2, swap("Br")]),
  cpd("1,2-dibromoethane", "C2H4Br2", "CH₂BrCH₂Br", "halogenoalkane", [swap("Br"), swap("Br")]),
  cpd("1,2-dibromopropane", "C3H6Br2", "CH₂BrCHBrCH₃", "halogenoalkane", [swap("Br"), swap("Br"), CH2])
];
export const compound = (name: string): Compound => {
  const c = COMPOUNDS.find((x) => x.name === name);
  if (!c) throw new Error(`no drawing for ${name}`);
  return c;
};

/** Addition polymers: the two groups on each carbon, from which the monomer and the repeat unit are drawn. */
export type AdditionPolymer = { mono: string; poly: string; first: [Branch, Branch]; second: [Branch, Branch]; monoFormula: string };
export const ADDITION: AdditionPolymer[] = [
  { mono: "ethene", poly: "poly(ethene)", first: ["H", "H"], second: ["H", "H"], monoFormula: "C2H4" },
  { mono: "propene", poly: "poly(propene)", first: ["H", "H"], second: ["CH3", "H"], monoFormula: "C3H6" },
  { mono: "chloroethene", poly: "poly(chloroethene)", first: ["H", "H"], second: ["Cl", "H"], monoFormula: "C2H3Cl" },
  { mono: "tetrafluoroethene", poly: "poly(tetrafluoroethene)", first: ["F", "F"], second: ["F", "F"], monoFormula: "C2F4" },
  { mono: "styrene", poly: "poly(styrene)", first: ["H", "H"], second: ["C6H5", "H"], monoFormula: "C8H8" },
  { mono: "bromoethene", poly: "poly(bromoethene)", first: ["H", "H"], second: ["Br", "H"], monoFormula: "C2H3Br" },
  { mono: "fluoroethene", poly: "poly(fluoroethene)", first: ["H", "H"], second: ["F", "H"], monoFormula: "C2H3F" },
  { mono: "1,1-dichloroethene", poly: "poly(1,1-dichloroethene)", first: ["H", "H"], second: ["Cl", "Cl"], monoFormula: "C2H2Cl2" },
  { mono: "but-2-ene", poly: "poly(but-2-ene)", first: ["CH3", "H"], second: ["H", "CH3"], monoFormula: "C4H8" }
];
export const repeatUnit = (p: AdditionPolymer): Displayed => ({ chain: [swap(...p.first), swap(...p.second)], repeat: "n" });
export const monomer = (p: AdditionPolymer): Displayed => ({ chain: [{ ...swap(...p.first), next: 2 }, swap(...p.second)], left: null, right: null });
