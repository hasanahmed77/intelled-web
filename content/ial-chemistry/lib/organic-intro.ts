// Introductory organic chemistry (pattern catalogue:
// content/ial-chemistry/analysis/patterns/introductory-organic.md). Spec 1J, Unit 1.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, TextSpec } from "@/features/marking/types";
import { explain, f, pickOne, plain, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// Names: accepted spellings (hyphens, commas and spaces vary; locants and order must match)
// ---------------------------------------------------------------------------

const PARENT = /(yl|o)(?=(meth|eth|prop|but|pent|hex|hept|oct|cyclo))/g;
export function nameVariants(name: string, extra: string[] = []): string[] {
  const out = new Set<string>();
  for (const base of [name, ...extra]) {
    for (const spaced of [base, base.replace(PARENT, "$1 ")]) {
      for (const hy of ["-", " ", " - "]) {
        for (const co of [",", ", "]) out.add(spaced.replace(/-/g, hy).replace(/,/g, co));
      }
    }
  }
  return [name, ...[...out].filter((x) => x !== name)];
}
const nameSpec = (name: string, extra: string[] = []): TextSpec => ({ type: "text", accept: nameVariants(name, extra) });
const formulaSpec = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });

export function namePart(id: string, label: string, stem: string, name: string, explanation: string, extra: string[] = []): QuestionPart {
  return { id, label, stem, boxes: [{ id: "v", label: "Name:", answer: nameSpec(name, extra) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${name}${extra.length ? ` (also ${extra.join(", ")})` : ""}`], explanation };
}

// ---------------------------------------------------------------------------
// IO1 · Homologous series and general formulae
// ---------------------------------------------------------------------------

const SERIES: Array<{ name: string; general: string; f: (n: number) => string; fg: string; start: number; mr: (n: number) => number }> = [
  { name: "alkanes", general: "C_{n}H_{2n+2}", f: (n) => `C${n > 1 ? n : ""}H${2 * n + 2}`, fg: "none (C–C and C–H single bonds only)", start: 1, mr: (n) => 14 * n + 2 },
  { name: "alkenes", general: "C_{n}H_{2n}", f: (n) => `C${n}H${2 * n}`, fg: "C=C", start: 2, mr: (n) => 14 * n },
  { name: "alcohols", general: "C_{n}H_{2n+1}OH", f: (n) => `C${n > 1 ? n : ""}H${2 * n + 1}OH`, fg: "–OH", start: 1, mr: (n) => 14 * n + 18 },
  { name: "chloroalkanes", general: "C_{n}H_{2n+1}Cl", f: (n) => `C${n > 1 ? n : ""}H${2 * n + 1}Cl`, fg: "C–Cl", start: 1, mr: (n) => 14 * n + 36.5 }
];
export const CHARACTERISTICS: Point[] = [
  { id: "general", text: "They have the same general formula", accept: [["general formula"]], reject: [["different general formula*|general formula* are different|general formula* is different|general formula* differ*|no general formula|no common general formula"]] },
  { id: "group", text: "They have the same functional group and similar chemical properties", accept: [["same functional group*|functional group is the same|functional groups are the same|identical functional group*|similar chemical propert*|same chemical propert*|chemical propert* are similar|chemical propert* are the same|react* similar*|react* in a similar way|react* in the same way|react* the same|similar reaction*|same reaction*|chemically similar|similar chemistry"]] },
  { id: "ch2", text: "Each member differs from the next by CH2", accept: [["ch2|ch 2|one carbon|one more carbon"]] },
  { id: "trend", text: "There is a gradual trend in physical properties such as boiling temperature", accept: [["trend|gradual*|gradation|increas*", "physical|boiling|melting|propert*"]], reject: [["same physical|identical physical"]] }
];

type IO1 = { s: number; n: number; v: number };

export const io1: Pattern<IO1> = {
  pick(rng) {
    return { s: rng.int(0, SERIES.length - 1), n: rng.int(2, 6), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const S = SERIES[p.s];
    const first = Math.max(S.start, p.n - 2);
    const three = [first, first + 1, first + 2];
    const next = first + 3;
    const nextPart: QuestionPart = { id: "a", label: "(a)", stem: `The first members shown of a homologous series are ${three.map((k) => f(S.f(k))).join(", ")}. Give the molecular formula of the next member.`, boxes: [{ id: "v", label: "Formula:", answer: formulaSpec(S.f(next)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${S.f(next)} (atoms in any order)`], explanation: `Each member adds \\(\\mathrm{CH_{2}}\\): the next is ${f(S.f(next))}, general formula \\(\\mathrm{${S.general}}\\).` };
    if (difficulty === "easy") {
      return { stem: "This question is about homologous series.", parts: [nextPart, pickOne("b", "(b)", `What is the functional group of the ${S.name}?`, S.fg, SERIES.filter((x) => x !== S).map((x) => [x.fg, `${x.fg} is the functional group of the ${x.name}.`] as [string, string]), `The ${S.name} ${S.name === "alkanes" ? "have no functional group" : `all contain ${S.fg}`}.`)] };
    }
    if (difficulty === "medium") {
      return { stem: "This question is about homologous series.", parts: [nextPart, explain("b", "(b)", "Give two characteristics of the members of a homologous series.", CHARACTERISTICS, 2, "They have the same general formula and the same functional group, so similar chemical properties. Each differs from the next by CH₂, and physical properties such as boiling temperature change gradually.")] };
    }
    const n = p.n + 1;
    const mr = S.mr(n);
    return {
      stem: `A member of the ${S.name}, general formula \\(\\mathrm{${S.general}}\\), has a relative molecular mass of ${mr}. [Data: \\(A_r\\)(H) = 1.0, \\(A_r\\)(C) = 12.0, \\(A_r\\)(O) = 16.0, \\(A_r\\)(Cl) = 35.5]`,
      parts: [
        { id: "a", label: "(a)", stem: "Deduce its molecular formula.", boxes: [{ id: "w", label: "\\(n\\) =", answer: plain(n) }, { id: "v", label: "Formula:", answer: formulaSpec(S.f(n)) }], rule: { kind: "final", marks: 2, final: "v", method: [{ box: "w", marks: 1 }] }, markScheme: [`M1 ${S.mr(0) ? `14n + ${S.mr(0)}` : "14n"} = ${mr}, so n = ${n}`, `A1 ${S.f(n)}`], explanation: `Each CH₂ is 14, so ${S.mr(0) ? `14n + ${S.mr(0)}` : "14n"} = ${mr}: n = ${n}. The formula is ${f(S.f(n))}.` },
        pickOne("b", "(b)", "Why do members of a homologous series have similar chemical properties?", "they have the same functional group", [["they have the same molecular formula", "Members differ by CH₂, so their molecular formulae are different."], ["they have the same boiling temperature", "Boiling temperatures rise along the series."], ["they have the same number of carbon atoms", "Each member has one more carbon than the last."]], "Chemical reactions happen at the functional group, which every member shares.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IO2 · IUPAC names
// ---------------------------------------------------------------------------

type Named = [string, string, string[]?];
const STRAIGHT: Named[] = [
  ["CH3CH2CH2CH3", "butane"], ["CH3CH2CH2CH2CH3", "pentane"], ["CH3CH2CH2CH2CH2CH3", "hexane"], ["CH2=CHCH2CH3", "but-1-ene", ["1-butene"]],
  ["CH3CH=CHCH3", "but-2-ene", ["2-butene"]], ["CH3CH2CH2OH", "propan-1-ol", ["1-propanol"]], ["CH3CH(OH)CH3", "propan-2-ol", ["2-propanol"]], ["CH3CH2Cl", "chloroethane"],
  ["CH3CH2CH2Br", "1-bromopropane"], ["CH3CHBrCH3", "2-bromopropane"], ["CH2=CHCH2CH2CH3", "pent-1-ene", ["1-pentene"]], ["CH3CH=CHCH2CH3", "pent-2-ene", ["2-pentene"]],
  ["CH3CH2CH2CH2OH", "butan-1-ol", ["1-butanol"]], ["CH3CH2CH2CH2CH2CH2CH3", "heptane"], ["CH3CH2CHClCH3", "2-chlorobutane"], ["CH2=CH2", "ethene"]
];
const BRANCHED: Named[] = [
  ["CH3CH(CH3)CH(CH3)CH3", "2,3-dimethylbutane"], ["CH3C(CH3)2CH2CH3", "2,2-dimethylbutane"], ["CH3CH(CH3)CH2CH(CH3)CH3", "2,4-dimethylpentane"],
  ["CH3CH(CH3)CH2CH3", "2-methylbutane", ["methylbutane"]], ["CH3CH2CH(CH3)CH2CH3", "3-methylpentane"], ["CH3CH(CH3)CH2CH2CH3", "2-methylpentane"],
  ["CH3CBr(CH3)CH3", "2-bromo-2-methylpropane"], ["CH2ClCH(CH3)CH3", "1-chloro-2-methylpropane"], ["CH3CHClCH(CH3)CH3", "2-chloro-3-methylbutane"],
  ["CH3C(CH3)=CHCH3", "2-methylbut-2-ene", ["2-methyl-2-butene"]], ["CH2=C(CH3)CH3", "2-methylpropene", ["methylpropene", "2-methylprop-1-ene"]],
  ["CH3C(CH3)(OH)CH3", "2-methylpropan-2-ol"], ["CH3CH(CH3)CH(CH3)CH2CH3", "2,3-dimethylpentane"], ["CH3CHBrCHBrCH3", "2,3-dibromobutane"], ["CH2BrCH2Br", "1,2-dibromoethane"]
];
const BENT: Named[] = [
  ["CH3CH(CH2CH3)CH2CH3", "3-methylpentane"], ["CH3CH2CH(CH2CH3)CH2CH2CH3", "3-ethylhexane"], ["CH3CH(CH2CH3)CH3", "2-methylbutane", ["methylbutane"]],
  ["CH3CH(CH2CH3)CH(CH3)CH3", "2,3-dimethylpentane"], ["CH3CH(CH2CH3)CH2CH2CH3", "3-methylhexane"], ["CH2=C(CH2CH3)CH3", "2-methylbut-1-ene", ["2-methyl-1-butene"]],
  ["CH3CH(CH3)CH(CH2CH3)CH3", "2,3-dimethylpentane"]
];
const MISNAMED: Array<[string, string]> = [
  ["2-ethylbutane", "3-methylpentane"], ["2-ethylpropane", "2-methylbutane"], ["4-methylpentane", "2-methylpentane"], ["3,3-dimethylbutane", "2,2-dimethylbutane"],
  ["2-ethylpentane", "3-methylhexane"], ["1-methylbutane", "pentane"], ["2-methylbut-3-ene", "3-methylbut-1-ene"], ["3-bromopropane", "1-bromopropane"], ["butan-3-ol", "butan-2-ol"],
  ["3-chlorobutane", "2-chlorobutane"], ["1,1-dimethylpropane", "2-methylbutane"], ["2-propylpentane", "4-methylheptane"]
];
const shown = (s: string) => f(s);

type IO2 = { a: number; b: number; c: number; m: number };

export const io2: Pattern<IO2> = {
  pick(rng) {
    return { a: rng.int(0, STRAIGHT.length - 1), b: rng.int(0, BRANCHED.length - 1), c: rng.int(0, BENT.length - 1), m: rng.int(0, MISNAMED.length - 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || BENT[p.c][1] !== MISNAMED[p.m][1];
  },
  build(p, difficulty): QuestionContent {
    const ask = ([s, n, extra]: Named, id: string, label: string, how: string) => namePart(id, label, `Give the IUPAC name of ${shown(s)}.`, n, how, extra ?? []);
    if (difficulty === "easy") {
      const S = STRAIGHT[p.a];
      const B = BRANCHED[p.b];
      return { stem: "This question is about naming organic compounds.", parts: [ask(S, "a", "(a)", `${S[1]}: count the carbons in the chain and number from the end that gives the functional group or substituent the lowest number.`), ask(B, "b", "(b)", `${B[1]}: the longest chain gives the stem; substituents take the lowest numbers, with di-, tri- for repeats.`)] };
    }
    if (difficulty === "medium") {
      const B = BRANCHED[p.b];
      const S = STRAIGHT[p.a];
      return { stem: "This question is about naming organic compounds.", parts: [ask(B, "a", "(a)", `${B[1]}: find the longest chain, number it from the end nearest the substituents (lowest numbers), list substituents alphabetically with di-, tri- for repeats.`), pickOne("b", "(b)", `Which is the IUPAC name of ${shown(S[0])}?`, S[1], wrongNames(S[1]), `${S[1]}: the stem counts the carbons in the longest chain, and the chain is numbered from the end that gives the functional group or substituent the lowest number.`)] };
    }
    const C = BENT[p.c];
    const [bad, good] = MISNAMED[p.m];
    return {
      stem: "When naming a compound, the longest carbon chain may not be the one written in a straight line.",
      parts: [
        ask(C, "a", "(a)", `${C[1]}: the side group in brackets can be part of the longest chain. Count every route through the carbons and use the longest.`),
        namePart("b", "(b)", `A student named a compound ${bad}. This name is incorrect. Give the correct IUPAC name of the compound.`, good, `${bad} breaks the rules (longest chain or lowest numbers); the same molecule is ${good}.`)
      ]
    };
  }
};
function wrongNames(right: string): Array<[string, string]> {
  const swaps: Array<[RegExp, string, string]> = [
    [/^(\d)-/, "", "Every substituent or functional group needs a locant number."],
    [/an-(\d)-ol/, "an-%-ol", "Number from the end that gives the –OH group the lowest number."],
    [/-(\d)-ene/, "-%-ene", "Number from the end that gives the C=C the lowest number."],
    [/^(\d)-(bromo|chloro)/, "%-$2", "Number from the end that gives the halogen the lowest number."]
  ];
  const chainLen = (n: string) => ({ eth: 2, prop: 3, but: 4, pent: 5, hex: 6, hept: 7 } as Record<string, number>)[(n.match(/(eth|prop|but|pent|hex|hept)/) ?? ["", ""])[1]] ?? 4;
  const L = chainLen(right);
  const opts: Array<[string, string]> = [];
  for (const [re, rep, fb] of swaps) {
    const m = right.match(re);
    if (!m) continue;
    const k = Number(m[1]);
    if (rep === "") opts.push([right.replace(re, ""), fb]);
    else if (L + 1 - k !== k) opts.push([right.replace(re, rep.replace("%", String(L + 1 - k))), fb]);
  }
  const stems = ["eth", "prop", "but", "pent", "hex", "hept"];
  const st = right.match(/(eth|prop|but|pent|hex|hept)/)?.[1];
  if (st) {
    const i = stems.indexOf(st);
    for (const j of [i + 1, i - 1]) if (stems[j] && opts.length < 3) opts.push([right.replace(st, stems[j]), `The stem gives the number of carbons in the longest chain: ${chainLen(right)}.`]);
  }
  return opts.filter(([t], k, a) => t !== right && a.findIndex(([u]) => u === t) === k).slice(0, 3);
}

// ---------------------------------------------------------------------------
// IO3 · Structural isomers
// ---------------------------------------------------------------------------

const COUNT_EASY: Array<[string, number, string]> = [
  ["C4H10", 2, "butane and 2-methylpropane"], ["C5H12", 3, "pentane, 2-methylbutane and 2,2-dimethylpropane"], ["C6H14", 5, "hexane, 2-methylpentane, 3-methylpentane, 2,2-dimethylbutane and 2,3-dimethylbutane"], ["C3H7Cl", 2, "1-chloropropane and 2-chloropropane"]
];
const COUNT_MEDIUM: Array<[string, number, string, string]> = [
  ["C4H9Br", 4, "halogenoalkanes", "1-bromobutane, 2-bromobutane, 1-bromo-2-methylpropane and 2-bromo-2-methylpropane"], ["C3H6Cl2", 4, "halogenoalkanes", "1,1-, 1,2-, 1,3- and 2,2-dichloropropane"],
  ["C4H9OH", 4, "alcohols", "butan-1-ol, butan-2-ol, 2-methylpropan-1-ol and 2-methylpropan-2-ol"], ["C2H4Cl2", 2, "halogenoalkanes", "1,1- and 1,2-dichloroethane"],
  ["C4H8", 3, "alkenes (structural isomers only)", "but-1-ene, but-2-ene and 2-methylpropene"], ["C3H7OH", 2, "alcohols", "propan-1-ol and propan-2-ol"]
];
const COUNT_HARD: Array<[string, number, string, string]> = [
  ["C5H10", 5, "cycloalkanes", "cyclopentane, methylcyclobutane, ethylcyclopropane, 1,1- and 1,2-dimethylcyclopropane"], ["C4H8", 2, "cycloalkanes", "cyclobutane and methylcyclopropane"],
  ["C5H10", 5, "alkenes (structural isomers only)", "pent-1-ene, pent-2-ene, 2-methylbut-1-ene, 3-methylbut-1-ene and 2-methylbut-2-ene"], ["C4H8", 5, "compounds (alkenes and cycloalkanes, structural isomers only)", "but-1-ene, but-2-ene, 2-methylpropene, cyclobutane and methylcyclopropane"]
];
const PAIRS: Array<[string, string]> = [["butane", "2-methylpropane"], ["pentane", "2,2-dimethylpropane"], ["propan-1-ol", "propan-2-ol"], ["but-1-ene", "cyclobutane"], ["1-bromobutane", "2-bromo-2-methylpropane"], ["hexane", "2,3-dimethylbutane"]];
const NOT_PAIRS: Array<[string, string, string]> = [["butane", "propane", "They have different numbers of carbons."], ["but-1-ene", "butane", "C₄H₈ and C₄H₁₀ have different formulae."], ["ethanol", "propan-1-ol", "Members of a homologous series differ by CH₂."], ["cyclohexane", "hexane", "C₆H₁₂ and C₆H₁₄ have different formulae."], ["pentane", "pent-1-ene", "C₅H₁₂ and C₅H₁₀ have different formulae."]];
const DEFINE_ISOMER = "compounds with the same molecular formula but different structural formulae";

type IO3 = { e: number; m: number; h: number; pr: number; np: number[] };

export const io3: Pattern<IO3> = {
  pick(rng) {
    return { e: rng.int(0, COUNT_EASY.length - 1), m: rng.int(0, COUNT_MEDIUM.length - 1), h: rng.int(0, COUNT_HARD.length - 1), pr: rng.int(0, PAIRS.length - 1), np: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const count = (id: string, label: string, formula: string, n: number, what: string, list: string): QuestionPart => ({ id, label, stem: `How many structural isomers ${what === "" ? "" : `that are ${what} `}have the molecular formula ${f(formula)}?`, boxes: [{ id: "v", label: "Number:", answer: plain(n) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${n}`], explanation: `There are ${n}: ${list}. Check you haven't drawn the same molecule twice in a different orientation.` });
    const pair = PAIRS[p.pr];
    const pairPart = pickOne("b", "(b)", "Which pair of compounds are structural isomers of each other?", `${pair[0]} and ${pair[1]}`, p.np.map((k) => [`${NOT_PAIRS[k][0]} and ${NOT_PAIRS[k][1]}`, NOT_PAIRS[k][2]] as [string, string]), `${pair[0]} and ${pair[1]} have the same molecular formula but different structures.`);
    if (difficulty === "easy") {
      const [fo, n, list] = COUNT_EASY[p.e];
      return { stem: "This question is about structural isomers.", parts: [count("a", "(a)", fo, n, "", list), pairPart] };
    }
    if (difficulty === "medium") {
      const [fo, n, what, list] = COUNT_MEDIUM[p.m];
      return { stem: "This question is about structural isomers.", parts: [count("a", "(a)", fo, n, what, list), pickOne("b", "(b)", "What are structural isomers?", DEFINE_ISOMER, [["compounds with the same structural formula but different molecular formulae", "It's the other way round: same molecular formula, different structures."], ["atoms of the same element with different numbers of neutrons", "Those are isotopes."], ["compounds in the same homologous series", "Members of a series have different molecular formulae."]], "Structural isomers share a molecular formula but their atoms are joined differently.")] };
    }
    const [fo, n, what, list] = COUNT_HARD[p.h];
    return {
      stem: "This question is about structural isomers.",
      parts: [
        count("a", "(a)", fo, n, what, list),
        pickOne("b", "(b)", `Why can't a compound be named from its molecular formula, such as ${f(fo)}, alone?`, "several different structures can have the same molecular formula", [["the molecular formula doesn't show the number of atoms", "It does show the number of each atom."], ["names only depend on the relative molecular mass", "Names come from the structure."], ["the molecular formula is always the same as the empirical formula", "That isn't true, and it wouldn't decide the name anyway."]], `${f(fo)} has several structural isomers with different names, so the structure is needed.`),
        { ...pairPart, id: "c", label: "(c)" }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IO4 · Hazard and risk
// ---------------------------------------------------------------------------

const FLAMMABLE: Point[] = [{ id: "flame", text: "Heat it with a water bath or electric heater, with no naked flames nearby", accept: [["water bath|electric heater|heating mantle|hot plate|hotplate|no flame*|no naked|no bunsen|away from flame*|without a flame|without flames|extinguish"]] }];
const CORROSIVE: Point[] = [{ id: "protect", text: "Wear gloves and eye protection (goggles)", accept: [["gloves|goggles|eye protection|safety glasses|safety spectacles|face shield|dilute|lower concentration|less concentrated"]] }];
const TOXIC: Point[] = [
  { id: "fume", text: "Use a fume cupboard", accept: [["fume cupboard|fume hood|fume-cupboard|extraction|well ventilated|well-ventilated|ventilat*"]] },
  { id: "small", text: "Use the smallest amount (or a low concentration)", accept: [["small amount*|small quantit*|small volume*|smaller amount*|smaller quantit*|smallest|low concentration|lower concentration|less of|minimum"]] }
];
const HAZARDS: Array<{ name: string; hazard: string; points: Point[]; model: string }> = [
  { name: "ethanol", hazard: "flammable", points: FLAMMABLE, model: "Heat it with a water bath or electric heater, with no naked flames nearby." },
  { name: "cyclohexane", hazard: "flammable", points: FLAMMABLE, model: "Heat it with a water bath or electric heater, with no naked flames nearby." },
  { name: "concentrated sulfuric acid", hazard: "corrosive", points: CORROSIVE, model: "Wear gloves and eye protection (goggles)." },
  { name: "sodium hydroxide solution", hazard: "corrosive", points: CORROSIVE, model: "Wear gloves and eye protection (goggles)." },
  { name: "bromine", hazard: "toxic", points: TOXIC.slice(0, 1), model: "Use a fume cupboard." },
  { name: "sulfur dioxide", hazard: "toxic", points: TOXIC.slice(0, 1), model: "Use a fume cupboard." }
];
const GASES = ["chlorine", "sulfur dioxide", "nitrogen dioxide", "hydrogen sulfide", "bromine vapour", "ammonia"];

type IO4 = { h: number; g: number; v: number };

export const io4: Pattern<IO4> = {
  pick(rng) {
    return { h: rng.int(0, HAZARDS.length - 1), g: rng.int(0, GASES.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const hazard = pickOne("a", "(a)", "What is a hazard?", "something that could cause harm", [["the chance that harm will happen", "That is the risk."], ["a step taken to make an experiment safer", "That is a control measure."], ["an accident that has happened", "A hazard is a possible source of harm."]], "A hazard is anything that could cause harm; the risk is how likely that harm is, given how the substance is used.");
    const risk = pickOne("b", "(b)", "What is meant by the risk of a procedure?", "the chance that harm will be caused", [["something that could cause harm", "That is the hazard."], ["the amount of a toxic substance used", "Using less can lower the risk, but the risk is the chance of harm."], ["a safety symbol on a bottle", "Symbols show hazards."]], "Risk is the chance of harm actually happening; control measures lower it.");
    if (difficulty === "easy") return { stem: "Chemists assess hazards and risks before an experiment.", parts: [hazard, risk] };
    const H = HAZARDS[p.h];
    if (difficulty === "medium") {
      return { stem: `A student uses ${H.name}, which is ${H.hazard}, in an experiment.`, parts: [explain("a", "(a)", `Give one way to reduce the risk from the ${H.hazard} ${H.name}.`, H.points, 1, H.model), { ...risk, id: "b", label: "(b)" }] };
    }
    const G = GASES[p.g];
    return {
      stem: `A reaction gives off ${G}, which is toxic.`,
      parts: [
        explain("a", "(a)", `Give two ways to reduce the risk from the ${G}.`, TOXIC, 2, `Do the reaction in a fume cupboard, and use the smallest amount of reactants (or low concentrations), so little ${G} is made.`),
        { ...hazard, id: "b", label: "(b)" }
      ]
    };
  }
};
