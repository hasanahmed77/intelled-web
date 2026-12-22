// Organic chemistry basics (pattern catalogue: content/chemistry/analysis/patterns/organic-basics.md). Spec 4A, both papers.
// Displayed formulae need drawing; molecular and empirical formulae are typed, names chosen.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec } from "@/features/marking/types";
import { cap, explain, pickOne, tickOne, type Pattern, type Point } from "./common";

type Cpd = { name: string; mol: string; emp: string; structural: string; series: string };
const CPDS: Cpd[] = [
  { name: "methane", mol: "CH4", emp: "CH4", structural: "CH₄", series: "alkane" },
  { name: "ethane", mol: "C2H6", emp: "CH3", structural: "CH₃CH₃", series: "alkane" },
  { name: "propane", mol: "C3H8", emp: "C3H8", structural: "CH₃CH₂CH₃", series: "alkane" },
  { name: "butane", mol: "C4H10", emp: "C2H5", structural: "CH₃CH₂CH₂CH₃", series: "alkane" },
  { name: "pentane", mol: "C5H12", emp: "C5H12", structural: "CH₃CH₂CH₂CH₂CH₃", series: "alkane" },
  { name: "ethene", mol: "C2H4", emp: "CH2", structural: "CH₂=CH₂", series: "alkene" },
  { name: "propene", mol: "C3H6", emp: "CH2", structural: "CH₂=CHCH₃", series: "alkene" },
  { name: "but-1-ene", mol: "C4H8", emp: "CH2", structural: "CH₂=CHCH₂CH₃", series: "alkene" },
  { name: "methanol", mol: "CH4O", emp: "CH4O", structural: "CH₃OH", series: "alcohol" },
  { name: "ethanol", mol: "C2H6O", emp: "C2H6O", structural: "CH₃CH₂OH", series: "alcohol" },
  { name: "propan-1-ol", mol: "C3H8O", emp: "C3H8O", structural: "CH₃CH₂CH₂OH", series: "alcohol" },
  { name: "ethanoic acid", mol: "C2H4O2", emp: "CH2O", structural: "CH₃COOH", series: "carboxylic acid" },
  { name: "hexane", mol: "C6H14", emp: "C3H7", structural: "CH₃CH₂CH₂CH₂CH₂CH₃", series: "alkane" },
  { name: "octane", mol: "C8H18", emp: "C4H9", structural: "CH₃(CH₂)₆CH₃", series: "alkane" },
  { name: "pent-1-ene", mol: "C5H10", emp: "CH2", structural: "CH₂=CHCH₂CH₂CH₃", series: "alkene" },
  { name: "but-2-ene", mol: "C4H8", emp: "CH2", structural: "CH₃CH=CHCH₃", series: "alkene" }
];
const comp = (f: string): ChemFormulaSpec => ({ type: "chem-formula", value: f, match: "composition" });
const sub = (f: string) => f.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

// ---------------------------------------------------------------------------
// OB1 · Formulae and naming
// ---------------------------------------------------------------------------

const ISOMERS: Array<{ of: string; mol: string; isomer: string; not: string[] }> = [
  { of: "butane", mol: "C4H10", isomer: "methylpropane", not: ["propane", "butene", "methylbutane"] },
  { of: "pentane", mol: "C5H12", isomer: "2-methylbutane", not: ["butane", "pentene", "methylpropane"] },
  { of: "but-1-ene", mol: "C4H8", isomer: "but-2-ene", not: ["butane", "propene", "but-1-yne"] },
  { of: "propan-1-ol", mol: "C3H8O", isomer: "propan-2-ol", not: ["propane", "propanoic acid", "ethanol"] },
  { of: "pentane", mol: "C5H12", isomer: "2,2-dimethylpropane", not: ["propane", "pentene", "dimethylethane"] }
];

type OB1 = { c: number; i: number; v: number };

export const ob1: Pattern<OB1> = {
  pick(rng) {
    return { c: rng.int(0, CPDS.length - 1), i: rng.int(0, ISOMERS.length - 1), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "medium" || CPDS[p.c].emp !== CPDS[p.c].mol;
  },
  build(p, difficulty): QuestionContent {
    const c = CPDS[p.c];
    const name = pickOne("a", "(a)", `Name the compound with the structural formula ${c.structural}.`, c.name, CPDS.filter((x) => x.name !== c.name && (x.series === c.series || x.mol.slice(0, 2) === c.mol.slice(0, 2))).slice(0, 3).map((x) => [x.name, `${cap(x.name)} is ${x.structural}.`] as [string, string]), `${c.structural} is ${c.name}, ${c.series === "alkane" || c.series === "alkene" ? "an" : "a"} ${c.series}.`);
    const mol: QuestionPart = { id: "b", label: "(b)", stem: `Give the molecular formula of ${c.name}.`, boxes: [{ id: "f", label: "Molecular formula:", answer: comp(c.mol) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(c.mol)}`], explanation: `${cap(c.name)} is ${c.structural}: molecular formula ${sub(c.mol)}.` };
    if (difficulty === "easy") return { stem: "This question is about naming organic compounds.", parts: p.i % 2 === 0 ? [name] : [name, mol] };
    if (difficulty === "medium") {
      return {
        stem: `The structural formula of ${c.name} is ${c.structural}.`,
        parts: [
          p.v === 0 ? { ...mol, id: "a", label: "(a)" } : pickOne("a", "(a)", `Which homologous series does ${c.name} belong to?`, `${c.series}s`, ["alkanes", "alkenes", "alcohols", "carboxylic acids"].filter((x) => x !== `${c.series}s`).map((x) => [x, `${cap(x)} have a different functional group.`] as [string, string]), `${cap(c.name)} is ${c.series === "alkane" || c.series === "alkene" || c.series === "alcohol" ? "an" : "a"} ${c.series}.`),
          { id: "b", label: "(b)", stem: `Give the empirical formula of ${c.name}.`, boxes: [{ id: "f", label: "Empirical formula:", answer: comp(c.emp), commonErrors: [{ match: comp(c.mol), feedback: "That is the molecular formula. The empirical formula is the simplest whole-number ratio of atoms." }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(c.emp)}`], explanation: `${sub(c.mol)} in its simplest whole-number ratio is ${sub(c.emp)}.` }
        ]
      };
    }
    const iso = ISOMERS[p.i];
    return {
      stem: `The molecular formula of ${iso.of} is ${sub(iso.mol)}.`,
      parts: [
        pickOne("a", "(a)", `Which compound is an isomer of ${iso.of}?`, iso.isomer, iso.not.map((n) => [n, `An isomer has the same molecular formula (${sub(iso.mol)}) but a different structure; ${n} has a different molecular formula.`] as [string, string]), `${cap(iso.isomer)} has the same molecular formula as ${iso.of}, ${sub(iso.mol)}, but a different structural formula.`),
        pickOne("b", "(b)", "What are structural isomers?", "compounds with the same molecular formula but different structural formulae", [["compounds with the same structural formula but different molecular formulae", "It is the other way round."], ["compounds in the same homologous series", "Members of a series have different molecular formulae."], ["atoms of the same element with different numbers of neutrons", "Those are isotopes."]], "Structural isomers have the same molecular formula but different structural formulae.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// OB2 · Homologous series and functional groups
// ---------------------------------------------------------------------------

export const SERIES: Point[] = [
  { id: "general", text: "They have the same general formula", accept: [["same|common|one", "general formula"]] },
  { id: "group", text: "They have the same functional group, so similar chemical properties", accept: [["same|similar|common", "functional group|chemical properties|chemical reactions|react in the same way|reactions"]], reject: [["same physical properties|same boiling point"]] },
  { id: "ch2", text: "Each member differs from the next by CH₂", accept: [["ch2|ch₂", "differ*|different|each|next|add*|extra|more|increase*|by"]] },
  { id: "trend", text: "There is a gradual trend in physical properties (such as boiling point)", accept: [["trend|gradual*|gradually|increase*|change*", "physical properties|boiling point*|melting point*|physical"]], reject: [["same physical properties|same boiling point"]] }
];
const GENERAL: Array<[string, string, string]> = [["alkanes", "CnH2n+2", "single C–C bonds only"], ["alkenes", "CnH2n", "a C=C double bond"], ["alcohols", "CnH2n+1OH", "the –OH group"], ["carboxylic acids", "CnH2n+1COOH", "the –COOH group"]];

type OB2 = { s: number; v: number; w: number };

export const ob2: Pattern<OB2> = {
  pick(rng) {
    return { s: rng.int(0, 3), v: rng.int(0, 3), w: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [series, general, group] = GENERAL[p.s];
    const gen = pickOne("a", "(a)", `What is the general formula of the ${series}?`, general, GENERAL.filter(([s]) => s !== series).map(([s, g]) => [g, `That is the general formula of the ${s}.`] as [string, string]), `The ${series} have the general formula ${general}.`);
    const fg = pickOne("b", "(b)", `Which functional group do the ${series} have?`, group, GENERAL.filter(([s]) => s !== series).map(([s, , g]) => [g, `That is the functional group of the ${s}.`] as [string, string]), `The ${series} contain ${group}.`);
    if (difficulty === "easy") return { stem: "This question is about homologous series.", parts: [gen, fg] };
    const n = [3, 4, 5, 6][p.v];
    const member = { alkanes: `C${n}H${2 * n + 2}`, alkenes: `C${n}H${2 * n}`, alcohols: `C${n}H${2 * n + 1}OH`, "carboxylic acids": `C${n - 1}H${2 * (n - 1) + 1}COOH` }[series]!;
    const fill: QuestionPart = { id: "b", label: "(b)", stem: `Use the general formula to give the molecular formula of the member of the ${series} with ${n} carbon atoms.`, boxes: [{ id: "f", label: "Formula:", answer: comp(member) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(member)} (any order of atoms)`], explanation: `${general} with n = ${series === "carboxylic acids" ? n - 1 : n}: ${sub(member)}.` };
    if (difficulty === "medium") return { stem: "This question is about homologous series.", parts: [gen, fill] };
    return { stem: "This question is about homologous series.", parts: [explain("a", "(a)", `The ${series} form a homologous series. Give three features of a homologous series.`, SERIES, 3, "Members have the same general formula and functional group (so similar chemical properties), differ by CH₂, and show a gradual trend in physical properties."), fill, p.w === 0 ? { ...gen, id: "c", label: "(c)" } : { ...fg, id: "c", label: "(c)" }] };
  }
};

// ---------------------------------------------------------------------------
// OB3 · Reaction types
// ---------------------------------------------------------------------------

const REACTIONS: Array<[string, string, string]> = [
  ["methane reacts with chlorine in UV light", "substitution", "chloromethane and hydrogen chloride"],
  ["ethane reacts with bromine in UV light", "substitution", "bromoethane and hydrogen bromide"],
  ["ethene reacts with bromine", "addition", "1,2-dibromoethane"],
  ["ethene reacts with steam", "addition", "ethanol"],
  ["ethene reacts with hydrogen", "addition", "ethane"],
  ["propane burns in oxygen", "combustion", "carbon dioxide and water"],
  ["ethanol burns in oxygen", "combustion", "carbon dioxide and water"]
];
const MEANING: Record<string, string> = { substitution: "an atom (or group) is replaced by another", addition: "two molecules join to make one product", combustion: "a substance burns in oxygen" };

type OB3 = { rows: number[]; r: number };

export const ob3: Pattern<OB3> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4), r: rng.int(0, REACTIONS.length - 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => REACTIONS[k][1])).size === 3;
  },
  build(p, difficulty): QuestionContent {
    const [what, type, products] = REACTIONS[p.r];
    const classify = pickOne("a", "(a)", `What type of reaction happens when ${what}?`, type, ["substitution", "addition", "combustion", "neutralisation"].filter((t) => t !== type).map((t) => [t, t === "neutralisation" ? "Neutralisation is an acid reacting with a base." : `In ${t}, ${MEANING[t]}.`] as [string, string]), `This is ${type}: ${MEANING[type]}.`);
    if (difficulty === "easy") return { stem: "This question is about types of organic reaction.", parts: [classify] };
    const table = tickOne("a", "(a)", "Tick one box in each row to show the type of reaction.", ["substitution", "addition", "combustion"], p.rows.map((k) => [REACTIONS[k][0], REACTIONS[k][1]] as [string, string]), 3, "Alkanes + halogens in UV: substitution. Alkenes + bromine, steam or hydrogen: addition. Burning in oxygen: combustion.");
    if (difficulty === "medium") return { stem: "This question is about types of organic reaction.", parts: [table] };
    return {
      stem: `When ${what}, ${products} ${products.includes(" and ") ? "are" : "is"} formed.`,
      parts: [
        classify,
        pickOne("b", "(b)", `What happens in ${type === "substitution" ? "a substitution" : "an addition"} reaction?`, type === "combustion" ? MEANING.addition : MEANING[type], (type === "combustion" ? ["substitution", "combustion"] : ["substitution", "addition", "combustion"].filter((t) => t !== type)).map((t) => [MEANING[t], `That describes ${t}.`] as [string, string]).concat([["water is removed between two molecules", "That is condensation."]]), type === "combustion" ? "In an addition reaction two molecules join to make one product (such as ethene + bromine)." : `In ${type}, ${MEANING[type]}.`)
      ]
    };
  }
};
