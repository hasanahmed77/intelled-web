// Unit 6 qualitative tests: d-block ions, organic tests across the course, spectra
// (pattern catalogue: content/ial-chemistry/analysis/patterns/qualitative-tests-ii.md). Spec 6A.
import type { QuestionContent } from "@/features/content/template";
import type { ChemFormulaSpec, SelectSpec } from "@/features/marking/types";
import { calc, hashChoice, pickOne, plain, type Pattern } from "./common";

const cplx = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });

const IONS: Array<{ ion: string; few: string; excessOH: string; excessNH3: string }> = [
  { ion: "Cu²⁺", few: "blue precipitate", excessOH: "precipitate stays", excessNH3: "precipitate dissolves to give a deep blue solution" },
  { ion: "Fe²⁺", few: "green precipitate, turning orange-brown at the surface on standing", excessOH: "precipitate stays", excessNH3: "precipitate stays" },
  { ion: "Fe³⁺", few: "orange-brown precipitate", excessOH: "precipitate stays", excessNH3: "precipitate stays" },
  { ion: "Cr³⁺", few: "grey-green precipitate", excessOH: "precipitate dissolves to give a dark green solution", excessNH3: "precipitate dissolves slowly to give a purple solution" },
  { ion: "Ni²⁺", few: "green precipitate", excessOH: "precipitate stays", excessNH3: "precipitate dissolves to give a blue-violet solution" },
  { ion: "Co²⁺", few: "blue precipitate, turning pink", excessOH: "precipitate stays", excessNH3: "precipitate dissolves to give a straw-coloured solution, darkening in air" },
  { ion: "Mn²⁺", few: "off-white precipitate, darkening in air", excessOH: "precipitate stays", excessNH3: "precipitate stays" },
  { ion: "Zn²⁺", few: "white precipitate", excessOH: "precipitate dissolves to give a colourless solution", excessNH3: "precipitate dissolves to give a colourless solution" }
];
const CU_SEQ: Array<[string, string, string, string]> = [
  ["a few drops of sodium hydroxide", "a blue precipitate", "Cu(OH)2(H2O)4", "[Cu(OH)₂(H₂O)₄]"],
  ["excess aqueous ammonia", "a deep blue solution", "[Cu(NH3)4(H2O)2] 2+", "[Cu(NH₃)₄(H₂O)₂]²⁺"],
  ["excess concentrated hydrochloric acid", "a yellow (yellow-green) solution", "[CuCl4] 2-", "[CuCl₄]²⁻"]
];

type TA1 = { i: number; j: number; s: number };

export const ta1: Pattern<TA1> = {
  pick(rng) {
    return { i: rng.int(0, IONS.length - 1), j: rng.int(0, IONS.length - 1), s: rng.int(0, CU_SEQ.length - 1) };
  },
  accept(p, difficulty) {
    return difficulty === "easy" || IONS[p.i].few !== IONS[p.j].few;
  },
  build(p, difficulty): QuestionContent {
    const X = IONS[p.i];
    if (difficulty === "easy") {
      return {
        stem: `Aqueous sodium hydroxide is added to a solution containing ${X.ion} ions, a few drops at a time, then in excess.`,
        parts: [
          pickOne("a", "(a)", "What is seen with a few drops?", X.few, IONS.filter((y) => y.few !== X.few).slice(0, 3).map((y) => [y.few, `That is ${y.ion}.`] as [string, string]), `${X.ion}: ${X.few}.`),
          pickOne("b", "(b)", "What is seen in excess sodium hydroxide?", X.excessOH, [[X.excessOH === "precipitate stays" ? "precipitate dissolves to give a colourless solution" : "precipitate stays", X.excessOH === "precipitate stays" ? `${X.ion}'s hydroxide isn't amphoteric.` : `${X.ion}'s hydroxide is amphoteric and dissolves in excess.`]], `${X.ion} in excess NaOH: ${X.excessOH}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `A solution contains one of the ions ${X.ion} or ${IONS[p.j].ion}.`,
        parts: [
          hashChoice("a", "(a)", `Which observation with excess aqueous ammonia is given by ${X.ion}?`, X.excessNH3 === "precipitate stays" ? `${X.few}; the precipitate stays in excess` : `${X.few}; then the ${X.excessNH3}`, IONS.filter((y) => y.ion !== X.ion && y.few !== X.few).slice(0, 3).map((y) => [y.excessNH3 === "precipitate stays" ? `${y.few}; the precipitate stays in excess` : `${y.few}; then the ${y.excessNH3}`, `That is ${y.ion}.`] as [string, string]), `${X.ion}: ${X.few}; in excess ammonia the ${X.excessNH3}.`),
          pickOne("b", "(b)", "What type of reaction forms the precipitate with a few drops of ammonia?", "deprotonation (acid–base)", [["ligand exchange", "Ligand exchange happens in excess ammonia for some ions."], ["redox", "No change in oxidation state."], ["condensation", "H⁺ is removed from water ligands."]], "Ammonia acts as a base, removing H⁺ from water ligands.")
        ]
      };
    }
    const [reagent, seen, spec, shown] = CU_SEQ[p.s];
    return {
      stem: `${reagent[0].toUpperCase() + reagent.slice(1)} is added to aqueous copper(II) sulfate, giving ${seen}.`,
      parts: [
        { id: "a", label: "(a)", stem: "Give the formula of the copper-containing species formed.", boxes: [{ id: "f", label: "Formula:", answer: cplx(spec) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${shown}`], explanation: `${reagent[0].toUpperCase() + reagent.slice(1)} gives ${shown}.` },
        pickOne("b", "(b)", "What type of reaction is this?", p.s === 0 ? "deprotonation (acid–base)" : "ligand exchange", [[p.s === 0 ? "ligand exchange" : "deprotonation (acid–base)", p.s === 0 ? "OH⁻ removes H⁺ from water ligands." : "Ligands replace water around Cu²⁺."], ["redox", "Copper stays +2."]], p.s === 0 ? "Two water ligands lose H⁺: deprotonation." : "Water ligands are replaced: ligand exchange.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TA2 · Organic tests across the course
// ---------------------------------------------------------------------------

const ORG: Array<[string, string[]]> = [
  ["propanal", ["brady", "tollens", "dichrom"]], ["propanone", ["brady", "iodo"]], ["butanone", ["brady", "iodo"]], ["pentan-3-one", ["brady"]],
  ["ethanal", ["brady", "tollens", "dichrom", "iodo"]], ["ethanol", ["dichrom", "iodo"]], ["propan-2-ol", ["dichrom", "iodo"]], ["propan-1-ol", ["dichrom"]],
  ["ethanoic acid", ["carb"]], ["methyl ethanoate", []], ["phenol", ["brw"]], ["2-methylpropan-2-ol", []]
];
const TST = [
  { id: "brady", text: "2,4-dinitrophenylhydrazine (Brady's reagent): orange precipitate" },
  { id: "tollens", text: "Tollens' reagent, warmed: silver mirror" },
  { id: "dichrom", text: "acidified potassium dichromate(VI), warmed: orange to green" },
  { id: "iodo", text: "iodine in alkali: pale yellow precipitate of CHI₃" },
  { id: "carb", text: "sodium hydrogencarbonate: effervescence" },
  { id: "brw", text: "bromine water: decolourised, with a white precipitate" }
];

type TA2 = { a: number; b: number };

export const ta2: Pattern<TA2> = {
  pick(rng) {
    return { a: rng.int(0, ORG.length - 1), b: rng.int(0, ORG.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return ORG[p.a][1].length > 0;
    if (difficulty === "hard") return p.a !== p.b && ORG[p.a][1].some((t) => !ORG[p.b][1].includes(t));
    return true;
  },
  build(p, difficulty): QuestionContent {
    const [name, pos] = ORG[p.a];
    const show = (id: string) => TST.find((t) => t.id === id)!.text;
    if (difficulty === "easy") {
      const t = pos[p.b % pos.length];
      const [reagent, result] = show(t).split(": ");
      return { stem: `${name[0].toUpperCase() + name.slice(1)} is tested with ${reagent}.`, parts: [pickOne("a", "(a)", "What is seen?", result, TST.filter((x) => x.id !== t).slice(0, 3).map((x) => [x.text.split(": ")[1], `That is the result with ${x.text.split(": ")[0]}.`] as [string, string]), `${reagent[0].toUpperCase() + reagent.slice(1)} with ${name}: ${result}.`)] };
    }
    if (difficulty === "medium") {
      const sel: SelectSpec = { type: "select", options: TST.map((t) => ({ id: t.id, text: t.text })), answers: pos };
      return {
        stem: `A sample of ${name} is tested.`,
        parts: [{ id: "a", label: "(a)", stem: "Select every positive result.", boxes: [{ id: "s", label: "Positive results:", answer: sel }], rule: pos.length > 1 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: pos.length - 1, marks: 1 }] } : { kind: "all", marks: 1 }, markScheme: [`${pos.length > 1 ? "2 marks" : "B1"} for: ${pos.length ? pos.map(show).join("; ") : "no positive results"} (score = right ticks − wrong ticks)`, ...(pos.length > 1 ? ["1 mark for a score one less"] : [])], explanation: `${name[0].toUpperCase() + name.slice(1)}: ${pos.length ? pos.map(show).join("; ") : "none of these tests is positive"}.` }]
      };
    }
    const [other, opos] = ORG[p.b];
    const right = pos.find((t) => !opos.includes(t))!;
    const wrongs = TST.filter((t) => t.id !== right && pos.includes(t.id) === opos.includes(t.id)).slice(0, 3).map((t) => [t.text, pos.includes(t.id) ? "Both give this result." : "Neither gives this result."] as [string, string]);
    return {
      stem: `Two unlabelled bottles contain ${name} and ${other}.`,
      parts: [hashChoice("a", "(a)", `Which test is positive for ${name} but not for ${other}?`, show(right), wrongs.length ? wrongs : [["no test can tell them apart", "One of the tests is positive for only one of them."]], `${show(right)} with ${name} only.`)]
    };
  }
};

// ---------------------------------------------------------------------------
// TA3 · Spectra in identification
// ---------------------------------------------------------------------------

const MOL: Array<{ name: string; f: string; c13: number; h: number; areas: string; split?: [string, string] }> = [
  { name: "propanone", f: "CH₃COCH₃", c13: 2, h: 1, areas: "6" },
  { name: "propan-1-ol", f: "CH₃CH₂CH₂OH", c13: 3, h: 4, areas: "3:2:2:1" },
  { name: "propan-2-ol", f: "(CH₃)₂CHOH", c13: 2, h: 3, areas: "6:1:1", split: ["CH₃", "doublet"] },
  { name: "ethyl ethanoate", f: "CH₃COOCH₂CH₃", c13: 4, h: 3, areas: "3:2:3", split: ["CH₂", "quartet"] },
  { name: "butanone", f: "CH₃COCH₂CH₃", c13: 4, h: 3, areas: "3:2:3", split: ["CH₂", "quartet"] },
  { name: "methyl propanoate", f: "CH₃CH₂COOCH₃", c13: 4, h: 3, areas: "3:2:3", split: ["CH₃ of the ethyl group", "triplet"] },
  { name: "2-methylpropan-2-ol", f: "(CH₃)₃COH", c13: 2, h: 2, areas: "9:1" },
  { name: "propanal", f: "CH₃CH₂CHO", c13: 3, h: 3, areas: "3:2:1", split: ["CH₃", "triplet"] },
  { name: "1,4-dimethylbenzene", f: "CH₃C₆H₄CH₃", c13: 3, h: 2, areas: "6:4 (3:2)" },
  { name: "ethanoic acid", f: "CH₃COOH", c13: 2, h: 2, areas: "3:1" },
  { name: "ethanol", f: "CH₃CH₂OH", c13: 2, h: 3, areas: "3:2:1", split: ["CH₃", "triplet"] },
  { name: "methyl ethanoate", f: "CH₃COOCH₃", c13: 3, h: 2, areas: "3:3 (1:1)" },
  { name: "propanoic acid", f: "CH₃CH₂COOH", c13: 3, h: 3, areas: "3:2:1", split: ["CH₂", "quartet"] },
  { name: "pentan-3-one", f: "CH₃CH₂COCH₂CH₃", c13: 3, h: 2, areas: "6:4 (3:2)", split: ["CH₃", "triplet"] },
  { name: "ethanal", f: "CH₃CHO", c13: 2, h: 2, areas: "3:1", split: ["CH₃", "doublet"] }
];

type TA3 = { m: number; k: number };

export const ta3: Pattern<TA3> = {
  pick(rng) {
    return { m: rng.int(0, MOL.length - 1), k: rng.int(0, MOL.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return !!MOL[p.m].split && p.m !== p.k;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const M = MOL[p.m];
    if (difficulty === "easy") {
      return { stem: `Consider ${M.name}, ${M.f}.`, parts: [calc("a", "(a)", "How many peaks are there in its ¹³C NMR spectrum?", { label: "Peaks:", answer: plain(M.c13), errors: [] }, 1, [`B1 ${M.c13}`], `${M.name[0].toUpperCase() + M.name.slice(1)} has ${M.c13} carbon environments.`), calc("b", "(b)", "How many peaks are there in its low-resolution ¹H NMR spectrum?", { label: "Peaks:", answer: plain(M.h), errors: [] }, 1, [`B1 ${M.h}`], `${M.h} proton environment${M.h > 1 ? "s" : ""}.`)] };
    }
    if (difficulty === "medium") {
      return {
        stem: `Consider ${M.name}, ${M.f}.`,
        parts: [
          calc("a", "(a)", "How many peaks are there in its low-resolution ¹H NMR spectrum?", { label: "Peaks:", answer: plain(M.h), errors: [] }, 1, [`B1 ${M.h}`], `${M.h} proton environment${M.h > 1 ? "s" : ""}.`),
          hashChoice("b", "(b)", "What is the ratio of the peak areas?", M.areas, [...new Set(MOL.filter((x) => x.areas !== M.areas).map((x) => x.areas))].slice(p.k % 3, (p.k % 3) + 3).map((areas) => ({ areas })).map((x) => [x.areas, "Count the hydrogens in each environment."] as [string, string]), `Areas are proportional to the number of H in each environment: ${M.areas}.`)
        ]
      };
    }
    const [grp, mult] = M.split!;
    const others = MOL.filter((x) => x.name !== M.name && !(x.c13 === M.c13 && x.h === M.h && x.areas === M.areas)).slice(p.k % 5, (p.k % 5) + 3);
    return {
      stem: `An unknown compound has ${M.c13} peaks in its ¹³C NMR spectrum and ${M.h} peaks in its ¹H NMR spectrum, with areas ${M.areas}.`,
      parts: [
        hashChoice("a", "(a)", "Which compound fits these data?", M.name, others.map((x) => [x.name, `${x.name[0].toUpperCase() + x.name.slice(1)}: ${x.c13} ¹³C peaks, ${x.h} ¹H peaks (${x.areas}).`] as [string, string]), `${M.name[0].toUpperCase() + M.name.slice(1)} (${M.f}) fits.`),
        pickOne("b", "(b)", `In the high-resolution spectrum, what is the splitting of the ${grp} peak?`, mult, ["singlet", "doublet", "triplet", "quartet"].filter((x) => x !== mult).map((x) => [x, "Use the n + 1 rule: count H on the neighbouring carbon."] as [string, string]), `n + 1 rule: ${mult}.`)
      ]
    };
  }
};
