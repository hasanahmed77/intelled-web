// Questions built on displayed formulae: naming, isomers, saturation, polymers, alcohols, acids and
// esters (backlog C-7). Written answers reuse the topics' own mark points.
import { describeDisplayed, displayedDrawing, renderDisplayed, type Displayed } from "@/features/content/diagrams/displayed";
import { finish, panels } from "@/features/content/diagrams/svg";
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { SATURATED } from "./alkanes-and-alkenes";
import { DISTINGUISH } from "./diagrams-points";
import { AR, calc, cap, explain, fmt, pickOne, plain, s3, tex, type Pattern } from "./common";
import { count, drawn, letter, one, pickById } from "./diagrams";
import { ADDITION, COMPOUNDS, compound, monomer, repeatUnit, type Compound } from "./structures";

/** Atoms in a molecular formula such as C4H8O2. */
export function atomsIn(formula: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [, el, n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[el] = (out[el] ?? 0) + Number(n || 1);
  return out;
}
const massOf = (formula: string) => Object.entries(atomsIn(formula)).reduce((m, [el, n]) => m + AR[el] * n, 0);
const sumOf = (formula: string) => Object.entries(atomsIn(formula)).map(([el, n]) => (n > 1 ? `${n} × ${AR[el]}` : `${AR[el]}`)).join(" + ");
function empirical(formula: string): string {
  const atoms = atomsIn(formula);
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const k = Object.values(atoms).reduce(gcd);
  return Object.entries(atoms).map(([el, n]) => `${el}${n / k > 1 ? n / k : ""}`).join("");
}
const composition = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const pretty = (f: string) => f.replace(/\d/g, (d) => SUB[Number(d)]);
const one1 = (c: Displayed) => ({ svg: renderDisplayed(c), alt: describeDisplayed(c) });
/** Lettered structures in up to `most` columns: as many as keep the atoms' symbols a readable size on a phone. */
const lettered = (list: Displayed[], most = 2, letters = "ABCD") => ({
  svg: finish([3, 2, 1].filter((n) => n <= most).map((columns) => panels(list.map((d, i) => ({ label: letters[i], drawing: displayedDrawing(d) })), { columns })).find((d, i, all) => d.width <= 400 || i === all.length - 1)!),
  alt: list.map((d, i) => `Structure ${letters[i]}: ${describeDisplayed(d).replace(/^Structure, f/, "f")}`).join(" ")
});
const named = (names: string[]) => names.map(compound);

const molecular = (stem: string, c: Compound): QuestionPart => {
  const a = atomsIn(c.mol);
  return one(stem, "Formula:", composition(c.mol), `B1 ${pretty(c.mol)}`, `Count every atom in the structure: ${Object.entries(a).map(([el, n]) => `${n} ${el}`).join(", ")}, so \\(${tex(c.mol)}\\).`);
};

// ---------------------------------------------------------------------------
// Organic basics
// ---------------------------------------------------------------------------

const BASICS = named(["methane", "ethane", "propane", "butane", "pentane", "methylpropane", "ethene", "propene", "but-1-ene", "but-2-ene", "methanol", "ethanol", "propan-1-ol", "ethanoic acid", "propanoic acid"]);
const SERIES: Array<[Compound["series"], string]> = [["alkane", "alkanes have only single C–C and C–H bonds"], ["alkene", "alkenes have a C=C bond"], ["alcohol", "alcohols have an –OH group on a carbon with no C=O"], ["carboxylic acid", "carboxylic acids have a –COOH group"]];
/** Structure X, an isomer of it, and two that aren't. X isn't A, so the options' own letters match the drawing. */
const SETS: Array<[string, string, string, string]> = [
  ["butane", "methylpropane", "propane", "but-1-ene"], ["methylpropane", "butane", "2-methylbutane", "methylpropene"], ["pentane", "2-methylbutane", "butane", "methylpropane"], ["2-methylbutane", "2,2-dimethylpropane", "methylpropane", "but-2-ene"], ["2,2-dimethylpropane", "pentane", "butane", "methylpropene"],
  ["but-1-ene", "but-2-ene", "butane", "propene"], ["but-2-ene", "methylpropene", "methylpropane", "propene"], ["methylpropene", "but-1-ene", "methylpropane", "butane"], ["propan-1-ol", "propan-2-ol", "ethanol", "propanoic acid"], ["propan-2-ol", "propan-1-ol", "ethanol", "propane"]
];
type BasicQ = { c: number; set: number; at: number; v: number };

export const structureDiagram: Pattern<BasicQ> = {
  pick(rng) {
    return { c: rng.int(0, BASICS.length - 1), set: rng.int(0, SETS.length - 1), at: rng.int(0, 2), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const c = BASICS[p.c];
      const wrong = BASICS.filter((x) => x.name !== c.name && x.series === c.series).concat(BASICS.filter((x) => x.series !== c.series && atomsIn(x.mol).C === atomsIn(c.mol).C));
      const name = pickOne("b", "(b)", "Name this compound.", c.name, wrong.slice(0, 3).map((x) => [x.name, `${cap(x.name)} is ${x.structural}.`] as [string, string]), `The structure is ${c.structural}, which is ${c.name}.`);
      const series = pickOne("b", "(b)", "Which homologous series does this compound belong to?", `${c.series}s`, SERIES.filter(([s]) => s !== c.series).map(([s, why]) => [`${s}s`, `${cap(why)}.`] as [string, string]), `${cap(SERIES.find(([s]) => s === c.series)![1])}.`);
      return drawn("The diagram shows the displayed formula of an organic compound.", one1(c.d), [molecular("Give the molecular formula of this compound.", c), p.v ? name : series]);
    }
    const [first, iso, no1, no2] = named([...SETS[p.set]]);
    const rest = [no1, no2];
    rest.splice(p.at, 0, iso);
    const list = [first, ...rest];
    const L = "XABC"[list.indexOf(iso)];
    const why = Object.fromEntries(rest.filter((c) => c !== iso).map((c) => ["XABC"[list.indexOf(c)], `${"XABC"[list.indexOf(c)]} is ${pretty(c.mol)}. An isomer of X must also be ${pretty(first.mol)}.`]));
    const isomer = letter("Which structure is an isomer of X?", L, ["A", "B", "C"], why, `Isomers have the same molecular formula but different structures. X and ${L} are both ${pretty(first.mol)}.`);
    const diagram = lettered(list.map((c) => c.d), 2, "XABC");
    const stem = "The diagram shows the displayed formulae of four organic compounds.";
    if (difficulty === "medium") return drawn(stem, diagram, [isomer, p.v ? molecular("Give the molecular formula of structure X.", first) : pickOne("b", "(b)", "Name structure X.", first.name, list.slice(1).map((c, i) => [c.name, `${cap(c.name)} is structure ${"ABC"[i]}.`] as [string, string]), `Structure X is ${first.structural}, which is ${first.name}.`)]);
    const target = p.v ? first : no1;
    const at = "XABC"[list.indexOf(target)];
    const Mr = massOf(target.mol), C = atomsIn(target.mol).C * 12;
    const emp = empirical(target.mol);
    return drawn(stem, diagram, [
      isomer,
      one(`Give the empirical formula of structure ${at}.`, "Formula:", composition(emp), `B1 ${pretty(emp)}`, `Its molecular formula is ${pretty(target.mol)}. ${emp === target.mol ? "The numbers have no common factor, so the empirical formula is the same" : "Divide by the largest common factor"}: \\(${tex(emp)}\\).`, emp === target.mol ? [] : [{ match: composition(target.mol), feedback: "That is the molecular formula. Divide the numbers of atoms by their largest common factor." }]),
      calc("c", "(c)", `Calculate the percentage by mass of carbon in structure ${at}. Give your answer to 3 significant figures.\n[relative atomic masses: H = 1, C = 12${atomsIn(target.mol).O ? ", O = 16" : ""}]`, { label: "Percentage:", answer: plain((C / Mr) * 100, 3), errors: [{ match: plain((1200 / Mr), 3), feedback: `Use the mass of all the carbon atoms: ${C / 12} × 12 = ${C}.` }].filter(() => C > 12) }, 2, [`M1 ${C} ÷ ${Mr}`, `A1 ${s3((C / Mr) * 100)}%`], `The relative formula mass is ${sumOf(target.mol)} = ${Mr}. Carbon makes up ${C} of this: ${C} ÷ ${Mr} × 100 = ${s3((C / Mr) * 100)}%.`)
    ]);
  }
};

// ---------------------------------------------------------------------------
// Alkanes and alkenes
// ---------------------------------------------------------------------------

const ALKANES = named(["ethane", "propane", "butane", "methylpropane", "pentane"]);
const ALKENES = named(["ethene", "propene", "but-1-ene", "but-2-ene", "methylpropene"]);
type SatQ = { a: number; e: number; first: number; v: number };

export const saturationDiagram: Pattern<SatQ> = {
  pick(rng) {
    return { a: rng.int(0, ALKANES.length - 1), e: rng.int(0, ALKENES.length - 1), first: rng.int(0, 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [ane, ene] = [ALKANES[p.a], ALKENES[p.e]];
    const list = p.first ? [ene, ane] : [ane, ene];
    const [A, E] = [list.indexOf(ane), list.indexOf(ene)].map((i) => "AB"[i]);
    const diagram = lettered(list.map((c) => c.d));
    const stem = "The diagram shows the displayed formulae of two hydrocarbons.";
    const unsat = letter("Which structure is an unsaturated hydrocarbon?", E, ["A", "B"], { [A]: `${A} has only single bonds, so it is saturated.` }, `${E} has a carbon–carbon double bond, so it is unsaturated.`);
    const alkane = letter("Which structure is an alkane?", A, ["A", "B"], { [E]: `${E} has a C=C bond, so it is an alkene.` }, `${A} has only single bonds, so it is an alkane.`);
    const plus = atomsIn(ene.mol);
    const product = `C${plus.C}H${plus.H}Br2`;
    const swapped = `C${plus.C}H${plus.H - 1}Br`;
    if (difficulty === "easy") {
      const decolour = letter("Which structure turns bromine water from orange to colourless without ultraviolet light?", E, ["A", "B"], { [A]: `${A} is an alkane. It doesn't react with bromine water unless there is ultraviolet light.` }, `${E} is an alkene: bromine adds across its C=C bond, and the orange colour disappears.`);
      const general = pickById(`Which general formula fits structure ${p.a % 2 ? A : E}?`, p.a % 2 ? [["a", "CₙH₂ₙ₊₂"], ["b", "CₙH₂ₙ", "That is the general formula of the alkenes."], ["c", "CₙH₂ₙ₋₂", "Count the hydrogen atoms: there are two more than twice the number of carbon atoms."]] : [["a", "CₙH₂ₙ"], ["b", "CₙH₂ₙ₊₂", "That is the general formula of the alkanes."], ["c", "CₙHₙ", "Count the hydrogen atoms: there are twice as many as carbon atoms."]], p.a % 2 ? `${A} is ${pretty(ane.mol)}: 2 × ${atomsIn(ane.mol).C} + 2 hydrogen atoms.` : `${E} is ${pretty(ene.mol)}: twice as many hydrogen atoms as carbon atoms.`);
      return drawn(stem, diagram, [p.v ? unsat : alkane, p.first ? decolour : general]);
    }
    const adds = one(`Structure ${E} reacts with bromine. Give the molecular formula of the product.`, "Formula:", composition(product), `B1 ${pretty(product)}`, `The C=C bond opens and both bromine atoms add on: \\(${tex(ene.mol)} + \\mathrm{Br_{2}} \\rightarrow ${tex(product)}\\).`, [{ match: composition(swapped), feedback: "That is substitution, the reaction of an alkane. An alkene adds both bromine atoms and keeps all its hydrogen atoms." }]);
    const sat = explain("b", "(b)", `Use structure ${A} to explain what is meant by a saturated hydrocarbon.`, SATURATED, 2, "It has only single bonds between its carbon atoms, so no more atoms can be added to it.");
    if (difficulty === "medium") return drawn(stem, diagram, p.v ? [unsat, sat] : [unsat, adds]);
    const chloro = `C${atomsIn(ane.mol).C === 1 ? "" : atomsIn(ane.mol).C}H${atomsIn(ane.mol).H - 1}Cl`;
    return drawn(stem, diagram, [
      adds,
      p.v ? one(`Structure ${A} reacts with chlorine in ultraviolet light. One hydrogen atom in each molecule is replaced by a chlorine atom. Give the molecular formula of the product.`, "Formula:", composition(chloro), `B1 ${pretty(chloro)}`, `Structure ${A} is ${pretty(ane.mol)}. One H is replaced by one Cl: \\(${tex(chloro)}\\). The other product is HCl.`, [{ match: composition(`${ane.mol}Cl`), feedback: "The chlorine atom replaces a hydrogen atom, so there is one hydrogen fewer." }]) : pickOne("b", "(b)", `What type of reaction happens between structure ${E} and bromine?`, "addition", [["substitution", "Nothing leaves the molecule; both bromine atoms join on."], ["combustion", "Combustion is burning in oxygen."], ["polymerisation", "Here the alkene joins to bromine, not to other alkene molecules."]], "The double bond opens and the bromine atoms join on, with nothing else formed: addition."),
      explain("c", "(c)", "Describe a chemical test to show which structure is the alkene. Give the result for the alkane and for the alkene.", DISTINGUISH, 3, "Shake each with bromine water. The alkene turns it from orange to colourless; with the alkane it stays orange.")
    ]);
  }
};

// ---------------------------------------------------------------------------
// Addition polymers
// ---------------------------------------------------------------------------

type PolyQ = { m: number; others: number[]; at: number; v: number; n: number };

export const polymerDiagram: Pattern<PolyQ> = {
  pick(rng) {
    const m = rng.int(0, ADDITION.length - 1);
    return { m, others: rng.shuffle(ADDITION.map((_, i) => i).filter((i) => i !== m)).slice(0, 2), at: rng.int(0, 2), v: rng.int(0, 2), n: rng.pick([50, 80, 120, 150, 200, 250, 400, 500]) };
  },
  build(p, difficulty): QuestionContent {
    const x = ADDITION[p.m];
    const monoName = x.mono;
    const formula = one(difficulty === "easy" ? "Give the molecular formula of the monomer shown." : "Give the molecular formula of the monomer.", "Formula:", composition(x.monoFormula), `B1 ${pretty(x.monoFormula)}`, `The monomer, ${monoName}, has the same atoms as one repeat unit: \\(${tex(x.monoFormula)}\\).`);
    if (difficulty === "easy") {
      const name = pickOne("b", "(b)", `This monomer is ${monoName}. Name the polymer it forms.`, x.poly, [...p.others.map((i) => [ADDITION[i].poly, `That is made from ${ADDITION[i].mono}.`] as [string, string]), ["polyester", "Polyesters are condensation polymers, made from two different kinds of molecule."]], `Put “poly” in front of the name of the monomer: ${x.poly}.`);
      const bond = pickOne("b", "(b)", "Which feature lets this molecule form an addition polymer?", "the C=C double bond", [["the single bonds to its other atoms", "These bonds stay as they are in the polymer."], ["its ions", "The molecule is covalent; it has no ions."], ["the forces between its molecules", "Those are broken when it boils. A bond has to open to form the chain."]], "The double bond opens, so each carbon can join to the next molecule in the chain.");
      const carbons = atomsIn(x.monoFormula).C;
      const chain = count(`A polymer molecule is made from ${p.n} molecules of this monomer. How many carbon atoms does it contain?`, "Carbon atoms:", carbons * p.n, `Every atom of the monomer ends up in the polymer. Each monomer has ${carbons} carbon atoms: ${p.n} × ${carbons} = ${carbons * p.n}.`, [[p.n, "Each monomer molecule brings more than one carbon atom."]]);
      return drawn("The diagram shows the displayed formula of a monomer.", one1(monomer(x)), [formula, [bond, name, chain][p.v]]);
    }
    if (difficulty === "medium") {
      const wrong = p.others.map((i) => ADDITION[i]);
      const list = [...wrong];
      list.splice(p.at, 0, x);
      const all = [...list.map(repeatUnit)];
      const L = "ABC"[p.at];
      const why = Object.fromEntries(list.map((q, i) => ["ABC"[i], `That is the repeat unit of ${q.poly}.`]));
      return drawn("The diagram shows the repeat units of three addition polymers. The letter n stands for a large number.", lettered(all, 3), [
        letter(`Which is the repeat unit of the polymer made from ${monoName}?`, L, ["A", "B", "C"], why, `Open the double bond in ${monoName}: the groups on each carbon stay the same, which gives ${L}.`),
        p.v
          ? pickOne("b", "(b)", `What is different about the bond between the two carbon atoms in the monomer that forms ${L}?`, "it is a double bond", [["it is a single bond", "It is a single bond in the repeat unit. In the monomer it is a double bond, which opens."], ["it is an ionic bond", "Both the monomer and the polymer are covalent."], ["it is weaker than in the polymer", "A C=C bond is stronger than a C–C bond."]], "The monomer has a C=C bond. It opens when the monomers join, leaving a single bond in the repeat unit.")
          : one(`Give the molecular formula of the monomer that forms ${L}.`, "Formula:", composition(x.monoFormula), `B1 ${pretty(x.monoFormula)}`, `The monomer, ${monoName}, has the same atoms as the repeat unit: \\(${tex(x.monoFormula)}\\).`)
      ]);
    }
    const M = massOf(x.monoFormula);
    const total = M * p.n;
    const masses = Object.keys(atomsIn(x.monoFormula)).map((el) => `${el} = ${AR[el]}`).join(", ");
    const mono = pickOne("b", "(b)", "Name the monomer.", monoName, [...p.others.map((i) => [ADDITION[i].mono, "Look at the groups on the two carbon atoms again."] as [string, string]), ["ethane", "Ethane has no double bond, so it can't form an addition polymer."]], `Put the double bond back between the two carbon atoms: the monomer is ${monoName}.`);
    return drawn("The diagram shows the repeat unit of an addition polymer. The letter n stands for a large number.", one1(repeatUnit(x)), [
      p.v ? mono : pickOne("a", "(a)", "Name this polymer.", x.poly, [...p.others.map((i) => [ADDITION[i].poly, "Look at the groups on the two carbon atoms again."] as [string, string]), ["polyester", "Polyesters have –COO– links along the chain."]], `The monomer is ${monoName}, so the polymer is ${x.poly}.`),
      formula,
      calc("c", "(c)", `One molecule of this polymer has a relative molecular mass of ${fmt(total)}. Calculate the value of n.\n[relative atomic masses: ${masses}]`, { label: "n =", answer: plain(p.n), errors: [] }, 2, [`M1 ${fmt(total)} ÷ ${M}`, `A1 ${p.n}`], `One repeat unit has a mass of ${sumOf(x.monoFormula)} = ${M}, so n = ${fmt(total)} ÷ ${M} = ${p.n}.`)
    ]);
  }
};

// ---------------------------------------------------------------------------
// Alcohols, carboxylic acids and esters (Paper 2)
// ---------------------------------------------------------------------------

const OXY = COMPOUNDS.filter((c) => ["alcohol", "carboxylic acid", "ester"].includes(c.series));
const ESTERS: Record<string, [acid: string, alcohol: string]> = { "methyl ethanoate": ["ethanoic acid", "methanol"], "ethyl ethanoate": ["ethanoic acid", "ethanol"], "methyl propanoate": ["propanoic acid", "methanol"], "ethyl methanoate": ["methanoic acid", "ethanol"] };
const ESTER_NAMES = Object.keys(ESTERS);
const GROUPS: Record<string, [string, string]> = { alcohol: ["–OH", "alcohols"], "carboxylic acid": ["–COOH", "carboxylic acids"], ester: ["–COO–", "esters"] };
type OxyQ = { c: number; e: number; order: number[]; v: number };

export const functionalDiagram: Pattern<OxyQ> = {
  pick(rng) {
    return { c: rng.int(0, OXY.length - 1), e: rng.int(0, ESTER_NAMES.length - 1), order: rng.shuffle([0, 1, 2]), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const ester = compound(ESTER_NAMES[p.e]);
    const [acid, alcohol] = ESTERS[ester.name];
    if (difficulty === "easy") {
      const c = OXY[p.c];
      const group = pickOne("a", "(a)", "Which functional group does this molecule contain?", GROUPS[c.series][0], [...Object.entries(GROUPS).filter(([s]) => s !== c.series).map(([, [g, s]]) => [g, `${g} is the functional group of ${s}.`] as [string, string]), ["C=C", "No two carbon atoms here are joined by a double bond."]], `The molecule has the ${GROUPS[c.series][0]} group, so it is ${c.series === "carboxylic acid" ? "a" : "an"} ${c.series}.`);
      const wrong = OXY.filter((x) => x.name !== c.name && x.series === c.series).concat(OXY.filter((x) => x.series !== c.series)).slice(0, 3);
      const name = pickOne("b", "(b)", "Name this compound.", c.name, wrong.map((x) => [x.name, `${cap(x.name)} is ${x.structural}.`] as [string, string]), `The structure is ${c.structural}, which is ${c.name}.`);
      return drawn("The diagram shows the displayed formula of an organic compound.", one1(c.d), [group, p.v === 0 ? name : molecular("Give the molecular formula of this compound.", c)]);
    }
    if (difficulty === "medium") {
      const three = [compound(acid), compound(alcohol), ester];
      const list = p.order.map((i) => three[i]);
      const at = (c: Compound) => "ABC"[list.findIndex((x) => x.name === c.name)];
      const why = Object.fromEntries(list.map((c) => [at(c), `${at(c)} is ${c.series === "carboxylic acid" ? "a" : "an"} ${c.series}: ${c.structural}.`]));
      const ph = letter("Which compound forms a solution with a pH below 7?", at(three[0]), ["A", "B", "C"], why, `${at(three[0])} has a –COOH group, so it is a carboxylic acid. Its solution is weakly acidic.`);
      const find = letter("Which compound is an ester?", at(ester), ["A", "B", "C"], why, `${at(ester)} has a –COO– group between two carbon-containing parts, so it is an ester.`);
      const water = one(`The other two compounds react together to form ${at(ester)}. Give the formula of the other product.`, "Formula:", { type: "chem-formula", value: "H2O" }, "B1 H₂O", "A carboxylic acid and an alcohol react to form an ester and water.");
      const catalyst = pickOne("c", "(c)", `What is used as the catalyst when ${at(ester)} is made from the other two compounds?`, "concentrated sulfuric acid", [["iron", "Iron is the catalyst in the Haber process."], ["dilute sodium hydroxide", "An alkali would neutralise the carboxylic acid."], ["yeast", "Yeast is used to make ethanol by fermentation."]], "A few drops of concentrated sulfuric acid speed up the formation of the ester.");
      return drawn("The diagram shows the displayed formulae of three organic compounds. Two of them react together to form the third.", lettered(list.map((c) => c.d)), p.v === 0 ? [find, ph] : p.v === 1 ? [find, water] : [ph, find, catalyst]);
    }
    const Mr = massOf(ester.mol);
    const O = 32;
    const acids = Object.values(ESTERS).map(([a]) => a).filter((a, i, all) => a !== acid && all.indexOf(a) === i);
    const madeFrom = pickOne("b", "(b)", "Which acid and alcohol react to form this ester?", `${acid} and ${alcohol}`, [...acids.slice(0, 2).map((a) => [`${a} and ${alcohol}`, `Count the carbon atoms on the side with the C=O group: they come from the acid.`] as [string, string]), [`${acid} and ${alcohol === "ethanol" ? "methanol" : "ethanol"}`, "Count the carbon atoms joined to the single-bonded oxygen: they come from the alcohol."]], `The part with the C=O group comes from ${acid}, and the part joined to the other oxygen comes from ${alcohol}.`);
    const name = pickOne("a", "(a)", "Name this ester.", ester.name, ESTER_NAMES.filter((n) => n !== ester.name).map((n) => [n, `${cap(n)} is ${compound(n).structural}.`] as [string, string]), `The alcohol part is named first and the acid part second: ${ester.name}.`);
    const percent = calc("c", "(c)", "Calculate the percentage by mass of oxygen in this ester. Give your answer to 3 significant figures.\n[relative atomic masses: H = 1, C = 12, O = 16]", { label: "Percentage:", answer: plain((O / Mr) * 100, 3), errors: [{ match: plain((16 / Mr) * 100, 3), feedback: "The molecule has two oxygen atoms." }] }, 2, [`M1 32 ÷ ${Mr}`, `A1 ${s3((O / Mr) * 100)}%`], `The formula is ${pretty(ester.mol)}, so the relative formula mass is ${sumOf(ester.mol)} = ${Mr}. Oxygen: 32 ÷ ${Mr} × 100 = ${s3((O / Mr) * 100)}%.`);
    const emp = empirical(ester.mol);
    const e = one("Give the empirical formula of this ester.", "Formula:", composition(emp), `B1 ${pretty(emp)}`, `The molecular formula is ${pretty(ester.mol)}. ${emp === ester.mol ? "The numbers have no common factor, so the empirical formula is the same" : "Divide by the largest common factor"}: \\(${tex(emp)}\\).`, emp === ester.mol ? [] : [{ match: composition(ester.mol), feedback: "That is the molecular formula. Divide the numbers of atoms by their largest common factor." }]);
    const hydrogens = count(`How many hydrogen atoms in one molecule of this ester came from the ${alcohol}?`, "Hydrogen atoms:", atomsIn(compound(alcohol).mol).H - 1, `The ${alcohol} loses the hydrogen of its –OH group when it forms the ester, so ${atomsIn(compound(alcohol).mol).H - 1} are left.`, [[atomsIn(compound(alcohol).mol).H, "The hydrogen of the –OH group is lost, in the water."]]);
    return drawn("The diagram shows the displayed formula of an ester.", one1(ester.d), p.v === 0 ? [name, madeFrom, percent] : p.v === 1 ? [madeFrom, e, percent] : [madeFrom, hydrogens, percent]);
  }
};
