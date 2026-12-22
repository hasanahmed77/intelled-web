// Questions built on drawings of atoms, ions, molecules, structures and particles (backlog C-7).
// Written answers reuse the topics' own mark points.
import { describeAtom, describeIon, describeMolecule, renderAtoms, renderIons, renderMolecule, type Ion, type Molecule } from "@/features/content/diagrams/electrons";
import { GIANT_WORDS, describeMixture, describeState, giantDrawing, metalDrawing, metallicLattice, mixtureDrawing, renderParticlePanels, stateDrawing, type Giant, type Particle, type State } from "@/features/content/diagrams/particles";
import { describePeriodic, renderPeriodic, type PeriodicPlace } from "@/features/content/diagrams/periodic";
import { finish } from "@/features/content/diagrams/svg";
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { ATOMIC_NUMBER, ELEMENT_NAME, calc, cap, explain, pickOne, plain, tex, type Pattern } from "./common";
import { DIAMOND, GRAPHITE, LOW_BP } from "./covalent-bonding";
import { count, drawn, letter, one, pickById, plural } from "./diagrams";
import { ALLOY } from "./extraction-of-metals";
import { FORM_ION } from "./ionic-bonding";
import { MALLEABLE, METAL_CONDUCT } from "./metallic-bonding";
import { GAS_PARTICLES } from "./diagrams-points";
import { MELT } from "./states-of-matter";
import { DOT_CROSS } from "./structures";

const exact = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value });

/** Electrons in each shell for atomic numbers up to 20. */
export function shellsOf(z: number): number[] {
  const out: number[] = [];
  for (const size of [2, 8, 8, 2]) {
    if (z <= 0) break;
    out.push(Math.min(size, z));
    z -= size;
  }
  return out;
}
const SYMBOLS = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];
const symbolOf = (z: number) => SYMBOLS[z - 1];
const nameOf = (z: number) => ELEMENT_NAME[symbolOf(z)];

// ---------------------------------------------------------------------------
// Atomic structure: an atom's shells
// ---------------------------------------------------------------------------

/** Neutrons in real isotopes of the first twenty elements, for atoms drawn with 3 or more electrons. */
const NEUTRONS: Record<number, number[]> = {
  3: [3, 4], 4: [5], 5: [5, 6], 6: [6, 7, 8], 7: [7, 8], 8: [8, 9, 10], 9: [10], 10: [10, 11, 12], 11: [12], 12: [12, 13, 14], 13: [14], 14: [14, 15, 16], 15: [16], 16: [16, 17, 18], 17: [18, 20], 18: [18, 20, 22], 19: [20, 22], 20: [20, 22, 24]
};
type AtomQ = { z: number; n: number; v: number };

export const atomDiagram: Pattern<AtomQ> = {
  pick(rng) {
    const z = rng.int(3, 20);
    return { z, n: rng.pick(NEUTRONS[z]), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    // hard asks for the ion, so leave out elements that don't form a simple one, and needs a second isotope
    return difficulty !== "hard" || (![4, 5, 6, 10, 14, 18].includes(p.z) && NEUTRONS[p.z].length > 1) || [9, 11, 13, 15].includes(p.z);
  },
  build(p, difficulty): QuestionContent {
    const shells = shellsOf(p.z);
    const outer = shells[shells.length - 1];
    const el = nameOf(p.z);
    const diagram = { svg: renderAtoms([{ shells }]), alt: describeAtom({ shells }) };
    const protons = count(
      "How many protons does this atom have?",
      "Protons:",
      p.z,
      `Count all the electrons: ${shells.join(" + ")} = ${p.z}. An atom has equal numbers of protons and electrons, so it has ${p.z} protons.`,
      [[outer, "That is only the outer shell. Count the electrons on every shell."], [shells.length, "That is the number of shells. Count the electrons."]]
    );
    const near = [p.z - 1, p.z + 1, p.z + 8 <= 20 ? p.z + 8 : p.z - 8].filter((z) => z >= 1 && z <= 20 && z !== p.z);
    const element = pickOne("b", "(b)", "Which element is it?", `${el} (atomic number ${p.z})`, near.map((z) => [`${nameOf(z)} (atomic number ${z})`, z === p.z - 1 || z === p.z + 1 ? "Count the electrons on every shell again." : "This has the same number of outer electrons, but a different number of shells."] as [string, string]), `The atom has ${p.z} electrons, so ${p.z} protons: atomic number ${p.z}, ${el}.`);
    if (difficulty === "easy") {
      const place = count("In which period of the Periodic Table is this element?", "Period:", shells.length, `The atom has ${shells.length} shells of electrons, so the element is in Period ${shells.length}.`, [[outer, "That is the number of outer electrons, which gives the group. The number of shells gives the period."]]);
      return drawn("The diagram represents an atom of an element. Each cross is an electron.", diagram, [protons, p.v ? element : place]);
    }
    const A = p.z + p.n;
    const mass = count("What is the mass number of this atom?", "Mass number:", A, `Protons = electrons = ${p.z}; mass number = protons + neutrons = ${p.z} + ${p.n} = ${A}.`, [[p.n + outer, "Count the electrons on every shell, not only the outer one, to find the number of protons."], [p.z, "That is the atomic number. Add the neutrons."], [p.n, "That is the number of neutrons. Add the protons."]]);
    const stem = `The diagram represents an atom of an element. Each cross is an electron. The nucleus of the atom contains ${p.n} neutrons.`;
    if (difficulty === "medium") {
      const neutral = pickOne("c", "(c)", "Why does the atom have no overall charge?", "it has equal numbers of protons and electrons", [["it has equal numbers of protons and neutrons", "Neutrons have no charge. Compare protons with electrons."], ["it has equal numbers of neutrons and electrons", "Neutrons have no charge. Compare protons with electrons."], ["it has a full outer shell", "A full shell makes an atom unreactive; it doesn't decide the charge."]], "Protons are positive and electrons are negative. With equal numbers of each, the charges cancel.");
      return drawn(stem, diagram, [mass, p.v ? element : neutral]);
    }
    const gain = outer > 4 ? 8 - outer : -outer;
    const charge = `${Math.abs(gain) === 1 ? "" : ` ${Math.abs(gain)}`}${gain > 0 ? "-" : "+"}`;
    const flip = charge.includes("-") ? charge.replace("-", "+") : charge.replace("+", "-");
    const sym = symbolOf(p.z);
    const ion = one("Give the formula of the ion this atom forms, with its charge.", "Ion:", exact(sym + charge), `B1 ${prettyFormula(sym + charge)}`, `${p.z} electrons means ${el}. It has ${plural(outer, "outer electron")}, so it ${gain > 0 ? `gains ${gain}` : `loses ${-gain}`} to get a full outer shell: \\(${tex(sym + charge)}\\).`, [{ match: exact(sym + flip), feedback: gain > 0 ? "It gains electrons, which are negative, so the ion is negative." : "It loses electrons, which are negative, so the ion is positive." }]);
    const others = NEUTRONS[p.z].filter((n) => n !== p.n);
    const more = others.length ? others[0] - p.n : 2;
    const iso = count(`Another isotope of this element has ${plural(Math.abs(more), `${more > 0 ? "more" : "fewer"} neutron`)}. How many electrons does an atom of this isotope have?`, "Electrons:", p.z, `Isotopes have the same number of protons, so their atoms have the same number of electrons too: ${p.z}.`, [[p.z + more, "Only the number of neutrons is different. The electrons match the protons."]]);
    return drawn(stem, diagram, [mass, ion, iso]);
  }
};

// ---------------------------------------------------------------------------
// Periodic Table: lettered places on an outline
// ---------------------------------------------------------------------------

type PtQ = { places: PeriodicPlace[]; k: number[] };
const LETTERS = ["J", "L", "Q", "R", "T"];
/** Atomic number of a main-group place in periods 1 to 3 (and Groups 1 and 2 of Period 4). */
const zOf = (p: PeriodicPlace): number | null => {
  if (p.group === "T") return null;
  if (p.period === 1) return p.group === 0 ? 2 : 1;
  const start = [0, 0, 2, 10, 18][p.period];
  if (p.period === 4 && (p.group === 0 || p.group > 2)) return null;
  return start + (p.group === 0 ? 8 : p.group);
};
const FAMILIES: Array<[string, string, (p: PeriodicPlace) => boolean]> = [
  ["a noble gas", "The noble gases are Group 0, the last column.", (p) => p.group === 0],
  ["a halogen", "The halogens are Group 7, the column just before the noble gases.", (p) => p.group === 7],
  ["an alkali metal", "The alkali metals are Group 1, the first column.", (p) => p.group === 1],
  ["a transition metal", "The transition metals are the block between Group 2 and Group 3.", (p) => p.group === "T"]
];
const whereIs = (p: PeriodicPlace) => (p.group === "T" ? "is in the block between Groups 2 and 3" : `is in Group ${p.group}`);

export const tableDiagram: Pattern<PtQ> = {
  pick(rng) {
    const labels = rng.shuffle(LETTERS);
    // one element from each family, and one more from the middle groups
    const spots: Array<Omit<PeriodicPlace, "label">> = [
      { group: 0, period: rng.int(1, 3) }, { group: 7, period: rng.int(2, 4) }, { group: 1, period: rng.int(2, 4) }, { group: "T", period: 4, column: rng.int(3, 11) }, { group: rng.pick([2, 3, 5, 6]), period: rng.int(2, 3) }
    ];
    return { places: spots.map((s, i) => ({ ...s, label: labels[i] })), k: rng.shuffle([0, 1, 2, 3]) };
  },
  build(p, difficulty): QuestionContent {
    const at = [...p.places].sort((a, b) => a.label.localeCompare(b.label));
    const diagram = { svg: renderPeriodic(at), alt: describePeriodic(at) };
    const names = at.map((x) => x.label);
    const find = (stem: string, right: PeriodicPlace, explanation: string) => letter(stem, right.label, names, Object.fromEntries(at.map((x) => [x.label, `${x.label} ${whereIs(x)}.`])), explanation);
    const family = (k: number) => {
      const [what, why, test] = FAMILIES[k];
      return find(`Which letter shows ${what}?`, at.find(test)!, why);
    };
    const stem = "The diagram shows the first four periods of the Periodic Table. The letters show the positions of five elements. They are not the symbols of the elements.";
    if (difficulty === "easy") return drawn(stem, diagram, [family(p.k[0]), family(p.k[1])]);
    const main = p.places[4];
    const z = zOf(main)!;
    const cfg = shellsOf(z).join(".");
    const config = one(`Give the electronic configuration of an atom of element ${main.label}.`, "Configuration:", { type: "electron-config", value: cfg }, `B1 ${cfg}`, `${main.label} is in Period ${main.period}, so its atoms have ${main.period} shells, and in Group ${main.group}, so there are ${main.group} electrons in the outer shell: ${cfg}.`, [{ match: { type: "electron-config", value: shellsOf(z + 1).join(".") }, feedback: "Count the group again: the group number is the number of outer electrons." }]);
    if (difficulty === "medium") return drawn(stem, diagram, [family(p.k[0]), config]);
    const halogen = p.places[1];
    const alkali = p.places[2];
    const react = p.k[2] % 2 === 0;
    const pair = react
      ? pickOne("a", "(a)", `Elements ${alkali.label} and ${halogen.label} react together. What type of bonding does the product have?`, "ionic, because a metal reacts with a non-metal", [["covalent, because electrons are shared", `${alkali.label} is a metal in Group 1. A metal and a non-metal form ions.`], ["metallic, because one of them is a metal", "Metallic bonding is found in metals on their own."]], `${alkali.label} is in Group 1 (a metal) and ${halogen.label} is in Group 7 (a non-metal). Each atom of ${alkali.label} gives one electron to an atom of ${halogen.label}, forming ions.`)
      : find("Which letter shows an element whose atoms have a full outer shell?", p.places[0], "Group 0 elements have full outer shells, so they are unreactive.");
    return drawn(stem, diagram, [
      count(`How many protons does an atom of element ${main.label} have?`, "Protons:", z, `The configuration is ${cfg}, which is ${z} electrons, so the atom has ${z} protons.`, [[Number(main.group), "That is the number of outer electrons. Add the electrons in the inner shells."], [main.period, "That is the number of shells."]]),
      config,
      pair
    ]);
  }
};

// ---------------------------------------------------------------------------
// Ionic bonding: atoms before, ions after
// ---------------------------------------------------------------------------

const METALS: Array<[string, number]> = [["Li", 1], ["Na", 1], ["K", 1], ["Mg", 2], ["Ca", 2]];
const NONMETALS: Array<[string, number]> = [["F", 1], ["Cl", 1], ["O", 2], ["S", 2]];
type IonQ = { m: number; x: number; v: number };
const pretty = (n: number, sign: "+" | "−") => `${n}${sign}`;
/** An option id that says the charge: ids are made from words, and a slug would drop the sign. */
const inWords = (n: number, sign: "+" | "−") => `${n}-${sign === "+" ? "positive" : "negative"}`;

export const ionDiagram: Pattern<IonQ> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), x: rng.int(0, NONMETALS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [M, lose] = METALS[p.m];
    const [X, gain] = NONMETALS[p.x];
    const [mName, xName] = [ELEMENT_NAME[M], ELEMENT_NAME[X]];
    const [ms, xs] = [shellsOf(ATOMIC_NUMBER[M]), shellsOf(ATOMIC_NUMBER[X])];
    const nm = lose === gain ? 1 : gain, nx = lose === gain ? 1 : lose;
    const formula = `${M}${nm > 1 ? nm : ""}${X}${nx > 1 ? nx : ""}`;
    const xIon = { F: "fluoride", Cl: "chloride", O: "oxide", S: "sulfide" }[X]!;
    const salt = `${mName} ${xIon}`;
    const atoms = [{ shells: ms, centre: M }, { shells: xs, centre: X, mark: "dot" as const }];
    const atomsShown = { svg: renderAtoms(atoms), alt: atoms.map(describeAtom).join(" ") };
    const formulaPart = one(`Give the formula of ${salt}.`, "Formula:", exact(formula), `B1 ${formula}`, `Each ${M} atom loses ${lose} and each ${X} atom gains ${gain}, so the electrons balance with ${nm} ${M} to ${nx} ${X}: \\(${tex(formula)}\\).`, formula === M + X ? [] : [{ match: exact(M + X), feedback: `The electrons don't balance one to one: each ${M} atom loses ${lose}, and each ${X} atom gains ${gain}.` }]);
    if (difficulty === "easy") {
      const metalFirst = p.v === 0;
      const outer = metalFirst ? ms[ms.length - 1] : xs[xs.length - 1];
      const [el, name, moved] = metalFirst ? [M, mName, lose] : [X, xName, gain];
      const ion = `${el}${moved === 1 ? "" : ` ${moved}`}${metalFirst ? "+" : "-"}`;
      return drawn(`The diagram shows the arrangement of electrons in an atom of ${mName} and an atom of ${xName}. They react to form ${salt}, which is ionic.`, atomsShown, [
        count(metalFirst ? `How many electrons does each ${name} atom lose?` : `How many electrons does each ${name} atom gain?`, "Electrons:", moved, metalFirst ? `The ${name} atom loses the ${outer === 1 ? "one electron" : "two electrons"} in its outer shell, leaving a full shell.` : `The ${name} atom has ${outer} electrons in its outer shell and needs ${moved} more to make 8.`, [[outer, metalFirst ? "Look at the outer shell only." : "That is how many outer electrons it has. How many more make 8?"], [8 - outer, "Metals lose their outer electrons; they don't gain more."]]),
        one(`Give the formula of the ${metalFirst ? mName : xIon} ion, with its charge.`, "Ion:", exact(ion), `B1 ${prettyFormula(ion)}`, metalFirst ? `Losing ${plural(moved, "negative electron")} leaves a charge of ${pretty(moved, "+")}: \\(${tex(ion)}\\).` : `Gaining ${plural(moved, "negative electron")} gives a charge of ${pretty(moved, "−")}: \\(${tex(ion)}\\).`, [{ match: exact(ion.replace(/[+-]$/, metalFirst ? "-" : "+")), feedback: metalFirst ? "Electrons are negative, so losing them leaves a positive ion." : "Electrons are negative, so gaining them makes a negative ion." }])
      ]);
    }
    if (difficulty === "medium") {
      const ions: Ion[] = [{ symbol: M, own: 0, mark: "cross" }, { symbol: X, own: xs[xs.length - 1], gained: gain, mark: "dot" }];
      const metal = p.v === 0;
      const [el, n, sign, other] = metal ? [M, lose, "+" as const, "−" as const] : [X, gain, "−" as const, "+" as const];
      const wrongN = n === 1 ? 2 : 1;
      return drawn(`The diagram shows the outer shells of one ${mName} ion and one ${xIon} ion in ${salt}. The charges are missing. Dots are electrons from ${xName} atoms and crosses are electrons from ${mName} atoms. The outer shell of the ${mName} atom is now empty.`, { svg: renderIons(ions), alt: ions.map(describeIon).join(". ") + "." }, [
        pickById(`What is the charge on the ${metal ? mName : xIon} ion?`, [[inWords(n, sign), pretty(n, sign)], [inWords(n, other), pretty(n, other), `${metal ? "Losing" : "Gaining"} negative electrons makes the ion ${metal ? "positive" : "negative"}.`], [inWords(wrongN, sign), pretty(wrongN, sign), `Count the crosses in the ${X} shell, and remember how many outer electrons ${mName} had.`], [inWords(8, sign), pretty(8, sign), "The full shell has 8 electrons, but the charge comes only from the electrons that moved."]], `${metal ? `Each ${M} atom has lost its ${lose === 1 ? "one outer electron" : "two outer electrons"}` : `The ${X} ion has gained ${plural(gain, "electron")} (${gain === 1 ? "the cross" : "the crosses"})`}, so the charge is ${pretty(n, sign)}.`),
        formulaPart
      ]);
    }
    return drawn(`The diagram shows the arrangement of electrons in an atom of ${mName} and an atom of ${xName}. They react to form ${salt}.`, atomsShown, [
      explain("a", "(a)", `Explain how the ${mName} atom forms an ion.`, FORM_ION, 3, `The ${mName} atom loses its ${lose === 1 ? "one outer electron" : "two outer electrons"}, leaving a full outer shell (${ms.slice(0, -1).join(".")}). It then has more protons than electrons, so the ion has a charge of ${pretty(lose, "+")}.`),
      count(`How many ${p.v ? xIon : mName} ions are there for ${p.v ? `every two ${mName}` : `every two ${xIon}`} ions in ${salt}?`, "Ions:", p.v ? (2 * nx) / nm : (2 * nm) / nx, `${p.v ? `Two ${M} ions have a total charge of ${2 * lose}+, balanced by ${(2 * nx) / nm} ${X}` : `Two ${X} ions have a total charge of ${2 * gain}−, balanced by ${(2 * nm) / nx} ${M}`} ${(p.v ? (2 * nx) / nm : (2 * nm) / nx) === 1 ? "ion" : "ions"}.`),
      formulaPart
    ]);
  }
};

// ---------------------------------------------------------------------------
// Covalent bonding: dot-and-cross molecules
// ---------------------------------------------------------------------------

const bondWord = { 1: "single", 2: "double", 3: "triple" } as const;
type MolQ = { m: number; v: number };
/** The atom hidden as X in the hard questions: the one that isn't hydrogen (or carbon beside oxygen). */
const HIDDEN: Record<string, { symbol: string; group: number; period: number; alike: string[] }> = {
  F2: { symbol: "F", group: 7, period: 2, alike: ["Cl", "O", "N"] }, Cl2: { symbol: "Cl", group: 7, period: 3, alike: ["F", "S", "P"] },
  HF: { symbol: "F", group: 7, period: 2, alike: ["Cl", "O", "N"] }, HCl: { symbol: "Cl", group: 7, period: 3, alike: ["F", "S", "P"] },
  H2O: { symbol: "O", group: 6, period: 2, alike: ["S", "N", "F"] }, H2S: { symbol: "S", group: 6, period: 3, alike: ["O", "P", "Cl"] },
  NH3: { symbol: "N", group: 5, period: 2, alike: ["P", "O", "C"] }, PH3: { symbol: "P", group: 5, period: 3, alike: ["N", "S", "Si"] },
  CH4: { symbol: "C", group: 4, period: 2, alike: ["Si", "N", "O"] }, SiH4: { symbol: "Si", group: 4, period: 3, alike: ["C", "P", "S"] },
  O2: { symbol: "O", group: 6, period: 2, alike: ["S", "N", "F"] }, N2: { symbol: "N", group: 5, period: 2, alike: ["P", "O", "C"] }
};
const relabel = (m: Molecule, from: string): Molecule => ({ ...m, atoms: m.atoms.map((a) => (a.symbol === from ? { ...a, symbol: "X" } : a)) });

export const moleculeDiagram: Pattern<MolQ> = {
  pick(rng) {
    return { m: rng.int(0, DOT_CROSS.length - 1), v: rng.int(0, 2) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || DOT_CROSS[p.m].formula in HIDDEN;
  },
  build(p, difficulty): QuestionContent {
    const d = DOT_CROSS[p.m];
    const shared = count("How many pairs of electrons are shared in this molecule?", "Shared pairs:", d.shared, `Each overlap holds the shared electrons, one dot and one cross for each pair: ${d.bonds}, so ${plural(d.shared, "shared pair")}.`, [[d.shared * 2, "That is the number of shared electrons. Two electrons make a pair."], [d.shared + d.lone, "Count only the pairs in the overlaps."]]);
    const lone = count("How many non-bonding pairs of electrons are there in this molecule?", "Non-bonding pairs:", d.lone, d.lone ? `Outside the overlaps there are ${d.lone * 2} electrons, which make ${plural(d.lone, "pair")}.` : "Every electron shown is in an overlap, so there are no non-bonding pairs.", [[d.lone * 2, "That is the number of electrons. Two electrons make a pair."], [d.shared, "Those are the shared pairs. Count the electrons outside the overlaps."]]);
    const formula = one("Give the formula of this molecule.", "Formula:", { type: "chem-formula", value: d.formula, match: "composition" }, `B1 ${d.formula}`, `Count the atoms of each element in the diagram: \\(${tex(d.formula)}\\).`);
    const stem = `The diagram shows the outer electrons in a molecule of ${d.name}. Dots and crosses are electrons from different atoms.`;
    if (difficulty === "easy") {
      const means = pickOne("b", "(b)", "What does a dot and a cross together in an overlap represent?", "a covalent bond", [["an ion", "No electrons have been lost or gained; they are shared."], ["a non-bonding pair of electrons", "Non-bonding pairs are outside the overlaps."], ["a delocalised electron", "These electrons are held between two atoms."]], "The dot and the cross are a pair of electrons shared by the two atoms, which is a covalent bond.");
      return drawn(p.v === 2 ? stem : stem.replace(` of ${d.name}`, ""), { svg: renderMolecule(d.m), alt: describeMolecule(d.m) }, [p.v === 2 ? shared : formula, p.v === 0 ? means : p.v === 1 ? shared : means]);
    }
    if (difficulty === "medium") {
      const orders = [...new Set(d.m.bonds.map((b) => b.pairs))];
      const strongest = d.m.bonds.find((b) => b.pairs === Math.max(...orders))!;
      const [s, t] = [d.m.atoms[strongest.a].symbol, d.m.atoms[strongest.b].symbol];
      const kind = pickOne("c", "(c)", s === t ? `What type of covalent bond joins the two ${ELEMENT_NAME[s]} atoms?` : `What type of covalent bond joins a ${ELEMENT_NAME[s]} atom to a ${ELEMENT_NAME[t]} atom in this molecule?`, `a ${bondWord[strongest.pairs]} bond`, ([1, 2, 3] as const).filter((n) => n !== strongest.pairs).map((n) => [`a ${bondWord[n]} bond`, `A ${bondWord[n]} bond is ${plural(n, "shared pair")}. Count the dots and crosses in the overlap.`] as [string, string]), `The overlap holds ${plural(strongest.pairs, "shared pair")}: a ${bondWord[strongest.pairs]} bond.`);
      return drawn(stem, { svg: renderMolecule(d.m), alt: describeMolecule(d.m) }, p.v === 0 ? [shared, lone] : p.v === 1 ? [shared, lone, kind] : [kind, lone]);
    }
    const h = HIDDEN[d.formula];
    const m = relabel(d.m, h.symbol);
    const others = h.alike.map((s) => [ELEMENT_NAME[s], `${cap(ELEMENT_NAME[s])} has ${[...shellsOf(ATOMIC_NUMBER[s])].pop()} outer electrons in Period ${shellsOf(ATOMIC_NUMBER[s]).length}.`] as [string, string]);
    const group = count("Use the diagram to work out the group of the Periodic Table that contains element X.", "Group:", h.group, `Each X atom brought ${h.group} outer electrons to the molecule, so X is in Group ${h.group}.`, [[8, "That is the full outer shell, which includes electrons shared by the other atom. Count only the electrons that came from X."], [d.lone, "Count the shared electrons that came from X as well."]]);
    const element = pickOne("b", "(b)", `Element X is in Period ${h.period}. Name element X.`, ELEMENT_NAME[h.symbol], others, `Group ${h.group}, Period ${h.period} is ${ELEMENT_NAME[h.symbol]}.`);
    const boil = explain("c", "(c)", "This substance has a low boiling point. Explain why.", LOW_BP, 2, "It is made of small molecules with weak forces of attraction between them, so little energy is needed to overcome these forces. The covalent bonds inside the molecules don't break.");
    return drawn("The diagram shows the outer electrons in a molecule that contains element X. X is not the symbol of the element. Dots and crosses are electrons from different atoms.", { svg: renderMolecule(m), alt: describeMolecule(m) }, p.v === 0 && d.formula !== "H2O" ? [group, element, boil] : p.v === 1 || d.formula === "H2O" ? [group, element, lone] : [group, lone, boil]);
  }
};

// ---------------------------------------------------------------------------
// Giant covalent structures
// ---------------------------------------------------------------------------

const GIANTS: Giant[] = ["diamond", "graphite", "silicon dioxide", "C60"];
const GIANT_NAME: Record<Giant, string> = { diamond: "diamond", graphite: "graphite", "silicon dioxide": "silicon dioxide", C60: "C₆₀ fullerene" };
const LOOKS: Record<Giant, string> = {
  diamond: "In diamond every carbon atom is joined to four others in a rigid network.",
  graphite: "Graphite is made of flat layers of hexagons.",
  "silicon dioxide": "Silicon dioxide has two kinds of atom, silicon and oxygen.",
  C60: "C₆₀ fullerene is a hollow ball of 60 carbon atoms."
};
type GiantQ = { order: Giant[]; k: number[]; v: number };
const giantPanels = (kinds: Giant[]) => ({
  svg: renderParticlePanels(kinds.map((k, i) => ({ label: "ABCD"[i], drawing: giantDrawing(k) }))),
  alt: kinds.map((k, i) => `Diagram ${"ABCD"[i]}: ${GIANT_WORDS[k]}.`).join(" ")
});

export const giantDiagram: Pattern<GiantQ> = {
  pick(rng) {
    return { order: rng.shuffle(GIANTS), k: rng.shuffle([0, 1, 2, 3, 4, 5]), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const names = ["A", "B", "C", "D"];
    const panel = (g: Giant) => names[p.order.indexOf(g)];
    const why = Object.fromEntries(p.order.map((g, i) => [names[i], `${names[i]} is ${GIANT_NAME[g]}. ${LOOKS[g]}`]));
    const ask = (stem: string, g: Giant, explanation: string) => letter(stem, panel(g), names, why, explanation);
    const questions: Array<() => QuestionPart> = [
      () => ask("Which diagram shows graphite?", "graphite", LOOKS.graphite),
      () => ask("Which diagram shows diamond?", "diamond", LOOKS.diamond),
      () => ask("Which diagram shows C₆₀ fullerene?", "C60", LOOKS.C60),
      () => ask("Which diagram shows a compound?", "silicon dioxide", "A compound contains atoms of different elements joined together. Only this structure has two kinds of atom."),
      () => ask("Which diagram shows a substance made of molecules, not a giant structure?", "C60", "The ball is complete in itself: it is a molecule of 60 atoms. The others carry on in every direction."),
      () => ask("Which diagram shows a substance that conducts electricity?", "graphite", "In graphite each carbon atom is joined to only three others, so one electron from each atom is delocalised and can move.")
    ];
    if (difficulty === "easy") {
      const answers = ["graphite", "diamond", "C60", "silicon dioxide", "C60"];
      const first = p.k.find((k) => k < 5)!;
      const pair = [first, p.k.find((k) => k < 5 && answers[k] !== answers[first])!];
      return drawn("The diagrams show parts of the structures of diamond, graphite, silicon dioxide and C₆₀ fullerene. In the diagram of silicon dioxide the filled circles are silicon atoms. In the others they are carbon atoms.", giantPanels(p.order), pair.map((k) => questions[k]()));
    }
    const which: Giant = p.v === 0 ? "diamond" : "graphite";
    const other = p.order.find((g) => g !== which)!;
    const two = p.order.indexOf(which) % 2 === 0 ? [which, other] : [other, which];
    const at = "AB"[two.indexOf(which)];
    const name = (g: Giant, l: string) => pickOne("a", "(a)", `Name the substance shown in diagram ${l}.`, GIANT_NAME[g], GIANTS.filter((x) => x !== g).map((x) => [GIANT_NAME[x], LOOKS[x]] as [string, string]), LOOKS[g]);
    const bonds = count(`In diagram ${at}, how many other atoms is each atom inside the structure joined to?`, "Atoms:", which === "diamond" ? 4 : 3, which === "diamond" ? "Follow the lines from one of the inner atoms: there are four." : "Follow the solid lines from one of the inner atoms: there are three. The dashed lines are weak forces between layers, not bonds.", [[which === "diamond" ? 3 : 4, which === "diamond" ? "Choose an atom in the middle, not at the edge." : "The dashed lines between the layers aren't covalent bonds."]]);
    const reason = which === "diamond"
      ? explain("b", "(b)", `Use the structure to explain why the substance in diagram ${at} has a very high melting point.`, DIAMOND, 3, "Each carbon atom is covalently bonded to four other carbon atoms in a giant structure of strong covalent bonds, so a lot of energy is needed to break them.")
      : explain("b", "(b)", `Use the structure to explain why the substance in diagram ${at} conducts electricity and is soft.`, GRAPHITE, 3, "Each carbon atom is bonded to three others, so one electron per atom is delocalised and can move through the structure to carry a current. The layers are held together by weak forces, so they slide over each other.");
    const stem = "The diagrams show parts of two structures.";
    const named = p.k[0] % 2 ? name(which, at) : name(other, "AB"[two.indexOf(other)]);
    const parts = difficulty === "medium" ? [named, bonds] : [named, bonds, reason];
    return drawn(stem, giantPanels(two), parts);
  }
};

// ---------------------------------------------------------------------------
// Metals and alloys
// ---------------------------------------------------------------------------

const METAL_LIST: Array<[string, "+" | "2+", number]> = [["lithium", "+", 1], ["sodium", "+", 1], ["potassium", "+", 1], ["silver", "+", 1], ["magnesium", "2+", 2], ["calcium", "2+", 2], ["barium", "2+", 2], ["zinc", "2+", 2], ["copper", "2+", 2], ["iron", "2+", 2]];
type MetalQ = { m: number; v: number; w: number };

export const metalDiagram: Pattern<MetalQ> = {
  pick(rng) {
    return { m: rng.int(0, METAL_LIST.length - 1), v: rng.int(0, 1), w: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [name, charge, n] = METAL_LIST[p.m];
    const [ion, electron] = p.v ? ["X", "Y"] : ["Y", "X"];
    const diagram = {
      svg: finish(metallicLattice({ ion, electron }, charge)),
      alt: `Rows of large circles, each marked ${charge}, with many small dots spread between them. ${ion} points to a large circle and ${electron} points to a small dot.`
    };
    const particle = (l: string) =>
      l === ion
        ? pickOne("a", "(a)", `What is the particle labelled ${l}?`, "a positive metal ion", [["a metal atom", "It carries a positive charge, so it isn't a neutral atom."], ["a proton", "A proton is inside a nucleus. Each large circle is a whole ion."], ["a delocalised electron", "The electrons are the small dots."]], `Each metal atom has lost its outer electrons, so the large circles are positive ions.`)
        : pickOne("a", "(a)", `What is the particle labelled ${l}?`, "a delocalised electron", [["a positive metal ion", "The ions are the large circles in rows."], ["a neutron", "Neutrons are inside a nucleus."], ["a negative ion", "Metals don't contain negative ions."]], "The small dots are electrons from the outer shells. They are free to move through the whole structure.");
    const stem = `The diagram represents the structure of ${name}.`;
    const holds = pickOne("b", "(b)", "What holds the structure together?", `attraction between ${ion} and ${electron}`, [[`attraction between one ${ion} and another ${ion}`, "They have the same charge, so they repel."], [`attraction between one ${electron} and another ${electron}`, "They have the same charge, so they repel."], ["pairs of electrons shared between two atoms", "That is a covalent bond. These electrons aren't held between two atoms."]], "Metallic bonding is the strong electrostatic attraction between the positive ions and the delocalised electrons.");
    const given = count(`How many electrons has each ${name} atom given to the structure?`, "Electrons:", n, `Each ion has a charge of ${charge}, so each atom has lost ${plural(n, "electron")}.`);
    if (difficulty === "easy") return drawn(stem, diagram, p.w === 0 ? [particle("X"), particle("Y")] : [particle(p.w === 1 ? "X" : "Y"), given]);
    const conduct = explain("b", "(b)", `Use the diagram to explain why ${name} conducts electricity.`, METAL_CONDUCT, 2, "Metals have delocalised electrons, which can move through the structure and carry charge.");
    if (difficulty === "medium") return drawn(stem, diagram, [p.w === 0 ? particle("X") : p.w === 1 ? holds : given, conduct]);
    return drawn(stem, diagram, [p.w === 0 ? particle("Y") : p.w === 1 ? holds : given, explain("b", "(b)", `Use the diagram to explain why ${name} can be bent and hammered into shape without breaking.`, MALLEABLE, 3, "The positive ions are in layers, which can slide over each other when a force is applied. The attraction between the ions and the delocalised electrons still holds the layers together.")]);
  }
};

const ALLOYS: Array<[alloy: string, metal: string, added: string]> = [["bronze", "copper", "tin"], ["brass", "copper", "zinc"], ["magnalium", "aluminium", "magnesium"], ["solder", "tin", "lead"]];
const BIG = ["1/1", "3/2", "0/3", "4/0", "2/3"];
type AlloyQ = { a: number; first: number; n: number; v: number };

export const alloyDiagram: Pattern<AlloyQ> = {
  pick(rng) {
    return { a: rng.int(0, ALLOYS.length - 1), first: rng.int(0, 1), n: rng.int(2, 5), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [alloy, metal, added] = ALLOYS[p.a];
    const pics = [metalDrawing(), metalDrawing({ larger: BIG.slice(0, p.n) })];
    const words = ["20 open circles of one size in straight rows", `${20 - p.n} open circles and ${p.n} larger filled circles; the rows are uneven`];
    const order = p.first ? [1, 0] : [0, 1];
    const diagram = { svg: renderParticlePanels(order.map((k, i) => ({ label: "AB"[i], drawing: pics[k] }))), alt: order.map((k, i) => `Diagram ${"AB"[i]}: ${words[k]}.`).join(" ") };
    const mixed = "AB"[order.indexOf(1)];
    const pure = "AB"[order.indexOf(0)];
    const which = letter(`Which diagram represents ${alloy}?`, mixed, ["A", "B"], { [pure]: `${pure} has atoms of one size only, so it is a pure metal.` }, `${cap(alloy)} is an alloy of ${metal} and ${added}, so its structure has atoms of two sizes.`);
    const stem = `One of the diagrams represents pure ${metal}. The other represents ${alloy}, an alloy of ${metal} with some ${added}.`;
    const harder = letter("Which diagram represents the harder substance?", mixed, ["A", "B"], { [pure]: "In straight, regular layers the atoms slide over each other easily, so the pure metal is softer." }, "The atoms of different size disrupt the layers, so they can't slide as easily: the alloy is harder.");
    const black = pickOne("b", "(b)", "What do the filled circles represent?", `${added} atoms`, [[`${metal} atoms`, `There are more open circles, and ${metal} is the main metal.`], ["delocalised electrons", "Electrons are far smaller than atoms and aren't shown here."], [`molecules of ${alloy}`, "An alloy is a mixture of atoms, not molecules."]], `The filled circles are the smaller number of atoms, so they are the added metal, ${added}.`);
    if (difficulty === "easy") return drawn(stem, diagram, [which, p.v ? harder : black]);
    const why = explain("b", "(b)", `Use the diagrams to explain why ${alloy} is harder than pure ${metal}.`, ALLOY, 3, "The alloy contains atoms of different sizes, which disrupt the regular layers, so the layers can't slide over each other as easily.");
    if (difficulty === "medium") return drawn(stem, diagram, [p.v ? which : black, why]);
    const percent = (p.n / 20) * 100;
    return drawn(stem, diagram, [
      calc("a", "(a)", `Use the diagram of ${alloy} to calculate the percentage of its atoms that are ${added} atoms.`, { label: "Percentage:", answer: plain(percent), errors: [{ match: plain(Number(((p.n / (20 - p.n)) * 100).toFixed(1)), 3), feedback: "Divide by the total number of atoms, not by the number of the other atoms." }] }, 2, [`M1 ${p.n} ÷ 20`, `A1 ${percent}%`], `There are ${p.n} filled circles out of 20 circles altogether: ${p.n} ÷ 20 × 100 = ${percent}%.`),
      p.v ? harder : which,
      why
    ]);
  }
};

// ---------------------------------------------------------------------------
// States of matter
// ---------------------------------------------------------------------------

const STATES: State[] = ["solid", "liquid", "gas"];
const CHANGE: Record<string, string> = { "solid>liquid": "melting", "liquid>solid": "freezing", "liquid>gas": "evaporation (boiling)", "gas>liquid": "condensation", "solid>gas": "sublimation" };
/** Melting and boiling points in °C. */
const SUBSTANCES: Array<[string, number, number]> = [["bromine", -7, 59], ["ethanol", -114, 78], ["mercury", -39, 357], ["sulfur", 115, 445], ["phosphorus", 44, 280], ["naphthalene", 80, 218], ["methanol", -98, 65], ["benzene", 6, 80], ["propanone", -95, 56], ["water", 0, 100], ["sodium", 98, 883], ["ethanoic acid", 17, 118]];
type StateQ = { order: State[]; s: number; step: number; at: number; v: number };

export const stateDiagram: Pattern<StateQ> = {
  pick(rng) {
    return { order: rng.shuffle(STATES), s: rng.int(0, SUBSTANCES.length - 1), step: rng.int(0, 4), at: rng.int(0, 2), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const names = ["A", "B", "C"];
    const at = (s: State) => names[p.order.indexOf(s)];
    const why = Object.fromEntries(p.order.map((s, i) => [names[i], `${names[i]} shows a ${s}: ${describeState(s)}.`]));
    const diagram = { svg: renderParticlePanels(p.order.map((s, i) => ({ label: names[i], drawing: stateDrawing(s) })), 3), alt: p.order.map((s, i) => `Diagram ${names[i]}: ${describeState(s)}.`).join(" ") };
    const stem = "The diagrams show how the particles are arranged in the three states of matter.";
    const [change, word] = Object.entries(CHANGE)[p.step];
    const [from, to] = change.split(">") as [State, State];
    const name = pickOne("b", "(b)", `What is the change of state from ${at(from)} to ${at(to)} called?`, word, Object.values(CHANGE).filter((w) => w !== word).slice(0, 3).map((w) => [w, `${cap(w)} is ${Object.keys(CHANGE).find((k) => CHANGE[k] === w)!.replace(">", " to ")}.`] as [string, string]), `${at(from)} is a ${from} and ${at(to)} is a ${to}. ${cap(from)} to ${to} is ${word}.`);
    if (difficulty === "easy") {
      const s = STATES[p.at];
      return drawn(stem, diagram, [letter(`Which diagram shows a ${s}?`, at(s), names, why, `In a ${s} the particles are ${{ solid: "touching, in a regular pattern", liquid: "touching, but in no pattern", gas: "far apart" }[s]}.`), name]);
    }
    const [sub, mp, bp] = SUBSTANCES[p.s];
    const temps: Record<State, number> = { solid: mp - 20 - p.v * 5, liquid: Math.round((mp + bp) / 2) + p.v, gas: bp + 15 + p.v * 10 };
    const s1 = STATES[p.at];
    const fact = `${cap(sub)} melts at ${String(mp).replace("-", "−")} °C and boils at ${bp} °C.`;
    const deg = (t: number) => `${String(t).replace("-", "−")} °C`;
    const choose = letter(`Which diagram shows ${sub} at ${deg(temps[s1])}?`, at(s1), names, why, `${deg(temps[s1])} is ${{ solid: "below the melting point", liquid: "between the melting and boiling points", gas: "above the boiling point" }[s1]}, so ${sub} is a ${s1}.`);
    if (difficulty === "medium") return drawn(`${stem} ${fact}`, diagram, [choose, p.v === 0 ? name : explain("b", "(b)", `Describe the arrangement and movement of the particles in diagram ${at("gas")}.`, GAS_PARTICLES, 2, "The particles are far apart in no pattern, and they move quickly in all directions.")]);
    const heat = pickOne("b", "(b)", `${cap(sub)} is heated slowly from ${deg(temps.solid)} to ${deg(temps.gas)}. In which order do the diagrams show it?`, `${at("solid")}, then ${at("liquid")}, then ${at("gas")}`, [[`${at("gas")}, then ${at("liquid")}, then ${at("solid")}`, "That is what happens on cooling."], [`${at("solid")}, then ${at("gas")}, then ${at("liquid")}`, "It melts before it boils."], [`${at("liquid")}, then ${at("solid")}, then ${at("gas")}`, `At ${deg(temps.solid)} it is below its melting point, so it starts as a solid.`]], "Heating a solid first melts it to a liquid and then boils it to a gas.");
    return drawn(`${stem} ${fact}`, diagram, [choose, heat, explain("c", "(c)", `Explain, in terms of particles, what happens when ${at("solid")} is heated and changes to ${at("liquid")}.`, MELT, 3, "The particles gain energy and vibrate more. The forces of attraction between them are partly overcome, so they can move past each other and are no longer in fixed positions.")]);
  }
};

// ---------------------------------------------------------------------------
// Elements, compounds and mixtures (Paper 2)
// ---------------------------------------------------------------------------

type Kind = "element" | "compound" | "mixture of elements" | "mixture with a compound";
const O: Particle = ["open", "open"];
const F: Particle = ["filled", "filled"];
const BOXES: Record<Kind, Particle[][]> = {
  element: [Array(6).fill(O), Array(7).fill(["filled"]), Array(5).fill(F), Array(8).fill(["open"])],
  compound: [Array(5).fill(["open", "filled"]), Array(5).fill(["filled", "open", "open"]), Array(6).fill(["open", "filled", "filled"]), Array(6).fill(["dotted", "filled"])],
  "mixture of elements": [[O, F, O, F, O, F], [["open"], F, ["open"], F, ["open"], ["open"]], [O, ["dotted"], O, ["dotted"], O], [F, ["dotted"], F, ["dotted"], F, F]],
  "mixture with a compound": [[["open", "filled"], O, ["open", "filled"], O, ["open", "filled"]], [["filled", "open", "open"], F, F, ["filled", "open", "open"], F], [["open", "filled", "filled"], ["dotted"], ["open", "filled", "filled"], ["dotted"], ["dotted"]], [["open", "filled"], ["dotted"], ["open", "filled"], ["open", "filled"], ["dotted"]]]
};
const KINDS = Object.keys(BOXES) as Kind[];
const KIND_WHY: Record<Kind, string> = {
  element: "every particle contains only one kind of atom, and all the particles are the same: an element",
  compound: "every particle is the same and contains two kinds of atom joined together: a compound",
  "mixture of elements": "there are two kinds of particle, and each contains only one kind of atom: a mixture of two elements",
  "mixture with a compound": "there are two kinds of particle, and one of them contains different atoms joined together: a mixture of an element and a compound"
};
type BoxQ = { order: Kind[]; pick: number[]; q: number[] };

export const boxDiagram: Pattern<BoxQ> = {
  pick(rng) {
    return { order: rng.shuffle(KINDS), pick: KINDS.map(() => rng.int(0, 3)), q: rng.shuffle([0, 1, 2, 3]) };
  },
  build(p, difficulty): QuestionContent {
    const names = ["A", "B", "C", "D"];
    const shown = difficulty === "easy" ? p.order.filter((k) => k !== "mixture with a compound") : p.order;
    const box = (k: Kind) => BOXES[k][p.pick[KINDS.indexOf(k)]];
    const at = (k: Kind) => names[shown.indexOf(k)];
    const letters = shown.map((k) => at(k));
    const why = Object.fromEntries(shown.map((k) => [at(k), `In ${at(k)}, ${KIND_WHY[k]}.`]));
    const diagram = { svg: renderParticlePanels(shown.map((k) => ({ label: at(k), drawing: mixtureDrawing(box(k)) }))), alt: `The particles in each box, separated by commas; circles joined by a dash are touching. ${shown.map((k) => `Box ${at(k)}: ${describeMixture(box(k))}.`).join(" ")}` };
    const ask: Record<Kind, string> = { element: "Which box contains a pure element?", compound: "Which box contains only a compound?", "mixture of elements": difficulty === "easy" ? "Which box contains a mixture?" : "Which box contains a mixture of two elements?", "mixture with a compound": "Which box contains a mixture of an element and a compound?" };
    const find = (k: Kind) => letter(ask[k], at(k), letters, why, `In ${at(k)}, ${KIND_WHY[k]}.`);
    const stem = "Each box shows the particles in a gas. Circles that look different are atoms of different elements, and circles that touch are joined together.";
    const wanted = p.q.map((i) => KINDS[i]).filter((k) => shown.includes(k));
    if (difficulty === "easy") return drawn(stem, diagram, [find(wanted[0]), find(wanted[1])]);
    const mix = box("mixture with a compound");
    const compounds = mix.filter((x) => new Set(x).size > 1).length;
    const both = count(`How many molecules of the compound are there in box ${at("mixture with a compound")}?`, "Molecules:", compounds, `A molecule of a compound has different atoms joined together. Box ${at("mixture with a compound")} has ${compounds}.`, [[mix.length, "That is every particle in the box. Count only those with two kinds of atom."], [mix.length - compounds, "Those are particles of the element."]]);
    if (difficulty === "medium") return drawn(stem, diagram, [find(wanted[0]), find(wanted[1]), both]);
    const c = box("compound");
    const [a, b] = [c[0].filter((x) => x === c[0][0]).length, c[0].filter((x) => x !== c[0][0]).length];
    const cold = pickOne("c", "(c)", `The gas in box ${at("mixture of elements")} is cooled. One gas turns to liquid before the other. Why can the two gases be separated this way?`, "they have different boiling points", [["they are chemically joined", "The two kinds of particle aren't joined to each other."], ["they have the same boiling point", "Then they would turn to liquid together."], ["they react when they are cooled", "Separating a mixture is a physical change."]], "In a mixture each substance keeps its own properties, such as its boiling point, so the gases condense at different temperatures.");
    return drawn(stem, diagram, [
      find(wanted[0]),
      count(`How many atoms are there in one molecule of the compound in box ${at("compound")}?`, "Atoms:", a + b, `Each particle in box ${at("compound")} is ${a + b} circles joined together.`, [[2, "That is the number of different elements. Count every circle in one molecule."], [c.length, "That is the number of molecules in the box."]]),
      cold
    ]);
  }
};
