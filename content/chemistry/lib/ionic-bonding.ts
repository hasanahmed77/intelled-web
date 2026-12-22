// Ionic bonding (pattern catalogue: content/chemistry/analysis/patterns/ionic-bonding.md). Spec 1K, both papers.
// Dot-and-cross diagrams need drawing; until then the electron transfer is asked through ion charges and the
// ions' electronic configurations (electron-config answer type).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, ElectronConfigSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { ATOMIC_NUMBER, ELEMENT_NAME, explain, pickOne, tex, tickOne, type Pattern, type Point } from "./common";

type Ion = { name: string; formula: string; charge: number; poly?: boolean };

const CATIONS: Ion[] = [
  { name: "lithium", formula: "Li", charge: 1 }, { name: "sodium", formula: "Na", charge: 1 }, { name: "potassium", formula: "K", charge: 1 },
  { name: "magnesium", formula: "Mg", charge: 2 }, { name: "calcium", formula: "Ca", charge: 2 }, { name: "barium", formula: "Ba", charge: 2 },
  { name: "aluminium", formula: "Al", charge: 3 }, { name: "iron(II)", formula: "Fe", charge: 2 }, { name: "iron(III)", formula: "Fe", charge: 3 },
  { name: "copper(II)", formula: "Cu", charge: 2 }, { name: "zinc", formula: "Zn", charge: 2 }, { name: "ammonium", formula: "NH4", charge: 1, poly: true }
];
const ANIONS: Ion[] = [
  { name: "fluoride", formula: "F", charge: -1 }, { name: "chloride", formula: "Cl", charge: -1 }, { name: "bromide", formula: "Br", charge: -1 },
  { name: "iodide", formula: "I", charge: -1 }, { name: "oxide", formula: "O", charge: -2 }, { name: "sulfide", formula: "S", charge: -2 },
  { name: "hydroxide", formula: "OH", charge: -1, poly: true }, { name: "nitrate", formula: "NO3", charge: -1, poly: true },
  { name: "sulfate", formula: "SO4", charge: -2, poly: true }, { name: "carbonate", formula: "CO3", charge: -2, poly: true }, { name: "nitride", formula: "N", charge: -3 }
];

/** The ion as a spec formula: "Na+", "Mg 2+", "SO4 2-". */
const ionFormula = (i: Ion) => `${i.formula}${Math.abs(i.charge) === 1 ? "" : " " + Math.abs(i.charge)}${i.charge > 0 ? "+" : "-"}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** The formula of the compound of two ions, with brackets round a polyatomic ion taken more than once. */
export function ionicFormula(c: Ion, a: Ion): string {
  const g = gcd(c.charge, -a.charge);
  const nc = -a.charge / g, na = c.charge / g;
  const part = (i: Ion, n: number) => (n === 1 ? i.formula : i.poly ? `(${i.formula})${n}` : `${i.formula}${n}`);
  return part(c, nc) + part(a, na);
}
const compoundName = (c: Ion, a: Ion) => `${c.name} ${a.name}`;
const exact = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value });

/** Elements that form simple ions, with their atoms' shells, for configurations. */
const SIMPLE = ["Li", "Na", "K", "Mg", "Ca", "Al", "F", "Cl", "O", "S", "N"];
const CHARGE: Record<string, number> = { Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3, F: -1, Cl: -1, O: -2, S: -2, N: -3 };
function shells(z: number): number[] {
  const out: number[] = [];
  for (const cap of [2, 8, 8, 2]) {
    if (z <= 0) break;
    out.push(Math.min(cap, z));
    z -= cap;
  }
  return out;
}

export const FORM_ION: Point[] = [
  { id: "electrons", text: "The atom loses the electrons in its outer shell", accept: [["lose*|lost|give* away|give* up|donat*|transfer*|remov*", "electron*"]], reject: [["shares electrons|share electrons|sharing electrons|gains electrons|gain electrons|gains an electron|loses protons|gains protons|lose protons|gain protons"]] },
  { id: "full", text: "leaving a full outer shell (the electronic configuration of a noble gas)", accept: [["full|complete|stable|noble gas|8 electrons|eight electrons", "outer shell|shell|configuration|arrangement|noble gas|octet|electrons"]] },
  { id: "charge", text: "so there are more protons than electrons, giving a positive charge", accept: [["more|fewer|less|greater|unequal|different number", "protons|electrons", "than|charge|positive"]], reject: [["more electrons than protons|fewer protons than electrons|more neutrons|fewer neutrons|loses protons|gains protons"]] }
];

type IB1 = { c: number; a: number; e: number; e2: number };

export const ib1: Pattern<IB1> = {
  pick(rng) {
    return { c: rng.int(0, CATIONS.length - 1), a: rng.int(0, ANIONS.length - 1), e: rng.int(0, SIMPLE.length - 1), e2: rng.int(0, SIMPLE.length - 1) };
  },
  accept(p) {
    return p.e !== p.e2 && Math.sign(CHARGE[SIMPLE[p.e]]) !== Math.sign(CHARGE[SIMPLE[p.e2]]);
  },
  build(p, difficulty): QuestionContent {
    const C = CATIONS[p.c], A = ANIONS[p.a];
    const f = ionicFormula(C, A);
    const naive = C.formula + A.formula;
    const unbracketed = f.replace(/[()]/g, "");
    const errs = [
      ...(naive !== f ? [{ match: exact(naive), feedback: `The charges must cancel: ${prettyFormula(ionFormula(C))} and ${prettyFormula(ionFormula(A))} don't combine one to one.` }] : []),
      ...(unbracketed !== f ? [{ match: exact(unbracketed), feedback: "Put brackets round a group of atoms (an ion like OH⁻ or NO₃⁻) when there is more than one of it." }] : [])
    ];
    const formula: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `The ions are \\(${tex(ionFormula(C))}\\) and \\(${tex(ionFormula(A))}\\). Give the formula of ${compoundName(C, A)}.`,
      boxes: [{ id: "f", label: "Formula:", answer: exact(f), ...(errs.length ? { commonErrors: errs } : {}) }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${f}`],
      explanation: `The total charge must be zero: ${f.match(/\d+$/) || f.includes(")") ? "the ions combine in the ratio that cancels the charges" : "one of each cancels"}, giving \\(${tex(f)}\\).`
    };
    const el = SIMPLE[p.e];
    const z = ATOMIC_NUMBER[el];
    const q = CHARGE[el];
    const ionSpec = exact(`${el}${Math.abs(q) === 1 ? "" : " " + Math.abs(q)}${q > 0 ? "+" : "-"}`);
    const ionPart: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `An atom of ${ELEMENT_NAME[el]} has the electronic configuration ${shells(z).join(".")}. Give the formula of the ion it forms, with its charge.`,
      boxes: [{ id: "f", label: "Ion:", answer: ionSpec, commonErrors: [{ match: exact(`${el}${Math.abs(q) === 1 ? "" : " " + Math.abs(q)}${q > 0 ? "-" : "+"}`), feedback: q > 0 ? "Metal atoms lose electrons, so their ions are positive." : "Non-metal atoms gain electrons, so their ions are negative." }] }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${prettyFormula(ionSpec.value)}`],
      explanation: q > 0 ? `${ELEMENT_NAME[el]} has ${q} outer electron${q > 1 ? "s" : ""}; it loses ${q > 1 ? "them" : "it"} to get a full outer shell, so the ion is \\(${tex(ionSpec.value)}\\).` : `${ELEMENT_NAME[el]} needs ${-q} more electron${q < -1 ? "s" : ""} for a full outer shell; it gains ${-q > 1 ? "them" : "it"}, so the ion is \\(${tex(ionSpec.value)}\\).`
    };
    if (difficulty === "easy") return { stem: "This question is about ions.", parts: [ionPart, formula] };
    // The ion's configuration stands in for the outer shell of a dot-and-cross diagram.
    const el2 = SIMPLE[p.e2];
    const q2 = CHARGE[el2];
    const cfg: ElectronConfigSpec = { type: "electron-config", value: shells(ATOMIC_NUMBER[el2] - q2).join(".") };
    const cfgPart: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `${ELEMENT_NAME[el2][0].toUpperCase()}${ELEMENT_NAME[el2].slice(1)} (atomic number ${ATOMIC_NUMBER[el2]}) forms the ion \\(${tex(`${el2}${Math.abs(q2) === 1 ? "" : " " + Math.abs(q2)}${q2 > 0 ? "+" : "-"}`)}\\). Give the electronic configuration of this ion.`,
      boxes: [{ id: "c", label: "Configuration:", answer: cfg, commonErrors: [{ match: { type: "electron-config", value: shells(ATOMIC_NUMBER[el2]).join(".") }, feedback: "That is the atom. The ion has lost or gained electrons." }] }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${cfg.value}`],
      explanation: `The atom is ${shells(ATOMIC_NUMBER[el2]).join(".")}; it ${q2 > 0 ? `loses ${q2}` : `gains ${-q2}`} electron${Math.abs(q2) > 1 ? "s" : ""}, giving ${cfg.value}, a full outer shell like a noble gas.`
    };
    if (difficulty === "medium") return { stem: "This question is about ions and ionic compounds.", parts: [ionPart, formula, cfgPart] };
    const metal = SIMPLE.filter((s) => CHARGE[s] > 0)[p.e % 6];
    const mq = CHARGE[metal];
    return {
      stem: "This question is about ions and ionic compounds.",
      parts: [
        { ...formula, id: "a", label: "(a)" },
        { ...cfgPart, id: "b", label: "(b)" },
        explain("c", "(c)", `An atom of ${ELEMENT_NAME[metal]} (${shells(ATOMIC_NUMBER[metal]).join(".")}) forms an ion with a ${mq}+ charge. Explain how.`, FORM_ION, 3, `The atom loses ${mq > 1 ? `its ${mq} outer electrons` : "its outer electron"}, leaving a full outer shell (${shells(ATOMIC_NUMBER[metal] - mq).join(".")}, like a noble gas); it now has ${mq} more proton${mq > 1 ? "s" : ""} than electrons, so the ion has a ${mq}+ charge.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IB3 · Properties of ionic compounds
// ---------------------------------------------------------------------------

export const HIGH_MP: Point[] = [
  { id: "lattice", text: "Ionic compounds have a giant lattice structure (of ions)", accept: [["giant|lattice|regular arrangement|many ions"]], reject: [["it is a simple molecul*|it has a simple molecul*|has simple molecul*|is made of molecules|made of small molecules|made up of molecules|consists of molecules|has intermolecular|have intermolecular|strong intermolecular|intermolecular forces are strong"]] },
  { id: "attraction", text: "There are strong electrostatic forces of attraction between oppositely charged ions", accept: [["strong|lots of|many", "electrostatic|attraction|attract*|ionic bond*|forces"], ["oppositely charged|opposite charges|positive and negative", "ion*|attract*|force*"]], reject: [["the molecules have|molecules have strong|pull the molecules|separate the molecules|strong intermolecular|intermolecular forces are strong|has intermolecular|have intermolecular|between its molecules|strong forces between molecules|strong forces between the molecules|weak attraction between the ions|weak attraction between ions|weak forces between the ions|weak forces between ions|ions are weakly|electrons are shared|shared electrons|shares electrons|share electrons|strong covalent bonds between"]] },
  { id: "energy", text: "so a lot of (heat) energy is needed to overcome them", accept: [["lot of energy|lots of energy|much energy|large amount of energy|more energy|high energy|a lot of heat|lots of heat|high temperature|large amount of heat|great deal of energy|lot of heat"]], reject: [["overcome its intermolecular|break its intermolecular|strong intermolecular|intermolecular forces are strong|needs little energy|needs only a little energy|only needs a little energy|requires little energy|it needs less energy|not much energy is needed"]] }
];
export const CONDUCT: Point[] = [
  { id: "solid", text: "In the solid the ions are held in fixed positions and cannot move", accept: [["solid", "ions", "fixed|cannot move|cant move|can not move|not free|held|not able to move|unable to move|dont move|do not move|locked|vibrate"], ["ions", "fixed|cannot move|cant move|can not move|not free|held in place|not able to move|unable to move|locked|in place"]], reject: [["electrons cannot move|electrons cant move|electrons are fixed|ions can move in the solid|ions are free in the solid"]] },
  { id: "free", text: "When molten or dissolved, the ions are free to move (and carry the charge)", accept: [["ions", "free|move|moving|mobile|flow|carry"], ["molten|melted|dissolved|solution|aqueous|liquid", "ions", "free|move|mobile|flow|carry"], ["solid|fixed|cannot|cant|not", "molten|melted|dissolved|solution|aqueous|liquid", "ions", "free|mobile|flow|carry|move"]], reject: [["cannot move when molten|cant move when molten|not free when molten|molten the ions cannot|molten the ions cant|molten the ions are not|ions cannot move in the molten|electrons are free|electrons move|electrons can move|has free electrons|have free electrons|free electrons move|free electrons carry|has delocalised electrons|delocalised electrons move|electrons flow|electrons carry"]] }
];

type IB3 = { c: number; rows: number[]; pair: number; state: number };
const PAIRS: Array<[string, number, string, string, number, string]> = [
  ["magnesium oxide", 2852, "Mg²⁺ and O²⁻", "sodium chloride", 801, "Na⁺ and Cl⁻"],
  ["calcium oxide", 2613, "Ca²⁺ and O²⁻", "potassium chloride", 770, "K⁺ and Cl⁻"],
  ["magnesium oxide", 2852, "Mg²⁺ and O²⁻", "lithium fluoride", 845, "Li⁺ and F⁻"],
  ["calcium oxide", 2613, "Ca²⁺ and O²⁻", "sodium bromide", 747, "Na⁺ and Br⁻"]
];
const COMPOUNDS = [["sodium chloride", "801"], ["magnesium oxide", "2852"], ["potassium bromide", "734"], ["calcium chloride", "772"], ["lithium fluoride", "845"]];
const FACTS: Array<[string, string]> = [
  ["has a high melting point", "true"], ["conducts electricity when solid", "false"], ["conducts electricity when molten", "true"],
  ["conducts electricity when dissolved in water", "true"], ["is made of small molecules", "false"], ["has a giant lattice of ions", "true"], ["is held together by shared pairs of electrons", "false"]
];

export const ib3: Pattern<IB3> = {
  pick(rng) {
    return { c: rng.int(0, COMPOUNDS.length - 1), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4), pair: rng.int(0, PAIRS.length - 1), state: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const [name, mp] = COMPOUNDS[p.c];
    const facts = tickOne("a", "(a)", `Tick one box in each row to show whether the statement about ${name} is true or false.`, ["true", "false"], p.rows.map((k) => FACTS[k]), 2, "Ionic compounds are giant lattices of ions with high melting points; they conduct only when molten or dissolved, because then the ions can move.");
    const melt = explain("b", "(b)", `${name[0].toUpperCase()}${name.slice(1)} melts at ${mp} °C. Explain why its melting point is high.`, HIGH_MP, 3, `${name[0].toUpperCase()}${name.slice(1)} is a giant lattice held together by strong electrostatic attraction between oppositely charged ions, so a lot of energy is needed to overcome these forces.`);
    if (difficulty === "easy") return { stem: `${name[0].toUpperCase()}${name.slice(1)} is an ionic compound.`, parts: [facts] };
    if (difficulty === "medium") return { stem: `${name[0].toUpperCase()}${name.slice(1)} is an ionic compound.`, parts: [facts, melt] };
    const [hiName, hiMp, hiIons, loName, loMp, loIons] = PAIRS[p.pair];
    const liquid = p.state === 0 ? "molten" : "dissolved in water";
    return {
      stem: `${name[0].toUpperCase()}${name.slice(1)} is an ionic compound.`,
      parts: [
        { ...melt, id: "a", label: "(a)" },
        pickOne("b", "(b)", `${hiName[0].toUpperCase()}${hiName.slice(1)} (ions ${hiIons}) melts at ${hiMp} °C; ${loName} (ions ${loIons}) melts at ${loMp} °C. Why is the melting point of ${hiName} higher?`, "its ions have larger charges, so the attraction between them is stronger", [["its covalent bonds are stronger", "Both are ionic: there are no covalent bonds between the ions."], ["its intermolecular forces are stronger", "Ionic compounds are giant lattices, not molecules."], ["it has more electrons that are free to move", "Ionic compounds have no free electrons; the charges on the ions matter."]], `${hiIons} carry 2+ and 2− charges against 1+ and 1−, so the electrostatic attraction is much stronger and more energy is needed to overcome it.`),
        explain("c", "(c)", `Explain why solid ${name} does not conduct electricity, but ${name} ${liquid} does.`, CONDUCT, 2, `In the solid the ions are held in fixed positions in the lattice and can't move; when it is ${liquid} the ions are free to move and carry the charge.`)
      ]
    };
  }
};
