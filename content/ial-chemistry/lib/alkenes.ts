// Alkenes (pattern catalogue: content/ial-chemistry/analysis/patterns/alkenes.md). Spec 1L, Unit 1.
// Displayed formulae and curly arrows need drawing (M-9): products are named, and mechanisms
// are asked through their features.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { explain, f, pickOne, slug, type Pattern, type Point } from "./common";
import { namePart } from "./organic-intro";
import { pickEquation } from "./equations";

// ---------------------------------------------------------------------------
// AL1 · Geometric (E–Z) isomerism
// ---------------------------------------------------------------------------

const EZ_YES: Array<[string, string]> = [["but-2-ene", "CH3CH=CHCH3"], ["pent-2-ene", "CH3CH=CHCH2CH3"], ["1,2-dichloroethene", "CHCl=CHCl"], ["hex-3-ene", "CH3CH2CH=CHCH2CH3"], ["1-bromopropene", "CHBr=CHCH3"], ["hex-2-ene", "CH3CH=CHCH2CH2CH3"]];
const EZ_NO: Array<[string, string, string]> = [
  ["but-1-ene", "CH2=CHCH2CH3", "the first carbon of the C=C has two hydrogen atoms"], ["2-methylpropene", "CH2=C(CH3)2", "each carbon of the C=C has two identical groups (two H atoms, two methyl groups)"],
  ["propene", "CH2=CHCH3", "one carbon of the C=C has two hydrogen atoms"], ["1,1-dichloroethene", "CH2=CCl2", "each carbon of the C=C has two identical atoms (two H, two Cl)"],
  ["2-methylbut-2-ene", "(CH3)2C=CHCH3", "the second carbon has two identical methyl groups"], ["pent-1-ene", "CH2=CHCH2CH2CH3", "the first carbon of the C=C has two hydrogen atoms"], ["ethene", "CH2=CH2", "each carbon of the C=C has two hydrogen atoms"]
];
const WHY_NOT: Point[] = [
  { id: "rotation", text: "There is restricted rotation about the C=C double bond", accept: [["restricted|limited|cannot rotate|cant rotate|unable to rotate|no rotation|no free rotation|lack of rotation|doesnt rotate|does not rotate|prevent*", "rotat*|c=c|double bond|pi bond"]] },
  { id: "same", text: "But one carbon of the C=C has two identical groups attached, so both arrangements are the same molecule", accept: [["same|identical|two h|two hydrogen*|two methyl|two of the same|both h|both hydrogen*|two chlorine*|2 h", "group*|atom*|carbon|attached|bonded|end"]] }
];
// E/Z from priorities: [higher, lower] on each carbon of the C=C.
const EZ_CASES: Array<{ name: string; c1: [string, string]; c2: [string, string] }> = [
  { name: "1-bromo-1-chloropropene", c1: ["Br", "Cl"], c2: ["CH₃", "H"] },
  { name: "2-chlorobut-2-ene", c1: ["Cl", "CH₃"], c2: ["CH₃", "H"] },
  { name: "3-methylpent-2-ene", c1: ["CH₃", "H"], c2: ["C₂H₅", "CH₃"] },
  { name: "1-bromo-2-chloroethene", c1: ["Br", "H"], c2: ["Cl", "H"] },
  { name: "but-2-ene", c1: ["CH₃", "H"], c2: ["CH₃", "H"] },
  { name: "1-bromo-1-fluoropropene", c1: ["Br", "F"], c2: ["CH₃", "H"] },
  { name: "2-bromobut-2-ene", c1: ["Br", "CH₃"], c2: ["CH₃", "H"] }
];
const ONLY_EZ = ["1-bromo-1-chloropropene", "1-bromo-2-chloro-1-fluoroethene", "2-bromo-1-chloropropene", "1-bromo-1-fluoropropene"];
const CIS_TRANS = ["but-2-ene", "1,2-dichloroethene", "pent-2-ene", "hex-3-ene", "1,2-dibromoethene"];

type AL1 = { y: number; n: number[]; e: number; a: number; b: number; same: number; o: number; ct: number[] };

export const al1: Pattern<AL1> = {
  pick(rng) {
    return { y: rng.int(0, EZ_YES.length - 1), n: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 3), e: rng.int(0, EZ_CASES.length - 1), a: rng.int(0, 1), b: rng.int(0, 1), same: rng.int(0, 1), o: rng.int(0, ONLY_EZ.length - 1), ct: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const E = EZ_CASES[p.e];
    const X = E.c1[p.a];
    const Y = E.c2[p.b];
    const sameSide = p.same === 1;
    const bothHigh = p.a === p.b; // both higher or both lower priority
    const answer = (sameSide === bothHigh) ? "Z" : "E";
    const ez = pickOne("b", "(b)", `In one isomer of ${E.name}, ${X} (on the first carbon of the C=C) and ${Y} (on the second) are on ${sameSide ? "the same side" : "opposite sides"} of the double bond. Is this the E or the Z isomer?`, `${answer} isomer`, [[`${answer === "E" ? "Z" : "E"} isomer`, "Decide using the higher-priority group (higher atomic number) on each carbon, not the groups named."], ["it has no E–Z isomers", `${E.name} has two different groups on each carbon of the C=C.`]], `Priorities (higher atomic number of the attached atom first; if those tie, as in C₂H₅ and CH₃, compare the next atoms along): ${E.c1[0]} > ${E.c1[1]}; ${E.c2[0]} > ${E.c2[1]}. ${X} is the ${p.a === 0 ? "higher" : "lower"} and ${Y} the ${p.b === 0 ? "higher" : "lower"} priority group, so the two higher-priority groups are on ${answer === "Z" ? "the same side (Z, zusammen)" : "opposite sides (E, entgegen)"}.`);
    if (difficulty === "easy") {
      const [yes, yf] = EZ_YES[p.y];
      return { stem: "This question is about geometric (E–Z) isomerism.", parts: [pickOne("a", "(a)", "Which alkene has E–Z isomers?", `${yes}, ${yf.replace(/(\d)/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])}`, p.n.map((k) => [`${EZ_NO[k][0]}, ${EZ_NO[k][1].replace(/(\d)/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])}`, `In ${EZ_NO[k][0]}, ${EZ_NO[k][2]}.`] as [string, string]), `${yes} has two different groups on each carbon of the C=C, and rotation about the C=C is restricted.`)] };
    }
    if (difficulty === "medium") {
      const [no, nf, why] = EZ_NO[p.n[0]];
      return { stem: `${no[0].toUpperCase() + no.slice(1)}, ${f(nf)}, has no E–Z isomers.`, parts: [explain("a", "(a)", `Explain why ${no} has no E–Z isomers.`, WHY_NOT, 2, `There is restricted rotation about the C=C double bond. But ${why}, so swapping the groups over gives the same molecule.`), ez] };
    }
    const only = ONLY_EZ[p.o];
    return {
      stem: "Some alkenes can be named using cis–trans, but others only using E–Z.",
      parts: [
        pickOne("a", "(a)", "Which compound can be named using E–Z but not cis–trans?", only, p.ct.map((k) => [CIS_TRANS[k], `${CIS_TRANS[k]} has the same group (H) on each carbon of the C=C, so cis–trans works.`] as [string, string]), `In ${only} the two carbons of the C=C have no group in common, so cis–trans can't be used; E–Z uses priorities instead.`),
        ez
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AL2 · Addition reactions and electrophilic addition
// ---------------------------------------------------------------------------

const HYDRO: Array<[string, string, string[]?]> = [["ethene", "ethane"], ["propene", "propane"], ["but-1-ene", "butane"], ["but-2-ene", "butane"], ["cyclohexene", "cyclohexane"], ["pent-1-ene", "pentane"], ["2-methylpropene", "2-methylpropane", ["methylpropane"]], ["pent-2-ene", "pentane"]];
const OTHER_REAGENT: Array<{ q: string; right: string; wrong: Array<[string, string]>; why: string }> = [
  { q: "Which reagent and conditions convert ethene into ethanol?", right: "steam with a phosphoric acid catalyst, at about 300 °C and 60 atm", wrong: [["water with a nickel catalyst at 150 °C", "Nickel is the catalyst for adding hydrogen."], ["aqueous sodium hydroxide, heated under reflux", "That hydrolyses halogenoalkanes."], ["bromine water at room temperature", "Bromine water adds bromine, not water."]], why: "Hydration of ethene: steam with an H₃PO₄ catalyst." },
  { q: "What is seen when bromine water is shaken with an alkene?", right: "it changes from orange to colourless", wrong: [["it changes from colourless to orange", "The orange bromine is used up."], ["it changes from purple to colourless", "That is acidified potassium manganate(VII)."], ["a white precipitate forms", "No precipitate forms; the bromine adds across the C=C."]], why: "Bromine adds across the C=C, so the orange colour disappears." },
  { q: "What forms when ethene reacts with cold, dilute, acidified potassium manganate(VII)?", right: "ethane-1,2-diol", wrong: [["ethanol", "Hydration with steam gives ethanol."], ["ethanoic acid", "That needs the C=C split or ethanol oxidised."], ["ethane", "Ethane comes from adding hydrogen."]], why: "Two –OH groups are added across the C=C, giving ethane-1,2-diol (and the purple colour goes)." }
];
const MARKOV: Array<{ alkene: string; reagent: "HBr" | "HCl"; major: string; minor: string; cation: string; minorCation: string }> = [
  { alkene: "propene", reagent: "HBr", major: "2-bromopropane", minor: "1-bromopropane", cation: "secondary", minorCation: "primary" },
  { alkene: "but-1-ene", reagent: "HBr", major: "2-bromobutane", minor: "1-bromobutane", cation: "secondary", minorCation: "primary" },
  { alkene: "2-methylpropene", reagent: "HBr", major: "2-bromo-2-methylpropane", minor: "1-bromo-2-methylpropane", cation: "tertiary", minorCation: "primary" },
  { alkene: "pent-1-ene", reagent: "HBr", major: "2-bromopentane", minor: "1-bromopentane", cation: "secondary", minorCation: "primary" },
  { alkene: "propene", reagent: "HCl", major: "2-chloropropane", minor: "1-chloropropane", cation: "secondary", minorCation: "primary" },
  { alkene: "2-methylbut-2-ene", reagent: "HBr", major: "2-bromo-2-methylbutane", minor: "2-bromo-3-methylbutane", cation: "tertiary", minorCation: "secondary" },
  { alkene: "2-methylpropene", reagent: "HCl", major: "2-chloro-2-methylpropane", minor: "1-chloro-2-methylpropane", cation: "tertiary", minorCation: "primary" }
];
const DIBROMO: Array<[string, string]> = [["propene", "1,2-dibromopropane"], ["but-1-ene", "1,2-dibromobutane"], ["but-2-ene", "2,3-dibromobutane"], ["ethene", "1,2-dibromoethane"], ["cyclohexene", "1,2-dibromocyclohexane"], ["2-methylpropene", "1,2-dibromo-2-methylpropane"]];
const FEATURES_TRUE = ["the H–Br bond is polar, with Hδ+ and Brδ−", "a curly arrow goes from the C=C double bond to the H atom", "a carbocation intermediate forms", "a lone pair on Br⁻ forms a bond to the carbocation"];
const FEATURES_FALSE = ["a curly arrow goes from the H atom to the C=C double bond", "a free radical intermediate forms", "the Br⁻ ion attacks the C=C double bond first", "ultraviolet light is needed"];

type AL2 = { h: number; o: number; m: number; d: number; f: number[] };

export const al2: Pattern<AL2> = {
  pick(rng) {
    return { h: rng.int(0, HYDRO.length - 1), o: rng.int(0, OTHER_REAGENT.length - 1), m: rng.int(0, MARKOV.length - 1), d: rng.int(0, DIBROMO.length - 1), f: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [from, to, extra] = HYDRO[p.h];
      const O = OTHER_REAGENT[p.o];
      return {
        stem: `${from[0].toUpperCase() + from.slice(1)} reacts with hydrogen.`,
        parts: [
          pickOne("a", "(a)", "Give the conditions for this reaction.", "a nickel catalyst at about 150 °C", [["ultraviolet light", "UV light is for free radical substitution of alkanes."], ["a phosphoric acid catalyst with steam", "That adds water (hydration)."], ["aqueous sodium hydroxide", "That is for hydrolysing halogenoalkanes."]], "Hydrogenation needs a nickel catalyst, heated to about 150 °C (finely divided platinum or palladium also work)."),
          namePart("b", "(b)", "Name the product.", to, `Hydrogen adds across the C=C, giving the alkane ${to}.`, extra ?? []),
          pickOne("c", "(c)", O.q, O.right, O.wrong, O.why)
        ]
      };
    }
    const M = MARKOV[p.m];
    if (difficulty === "medium") {
      const [alk, prod] = DIBROMO[p.d];
      return {
        stem: `${M.alkene[0].toUpperCase() + M.alkene.slice(1)} reacts with hydrogen ${M.reagent === "HBr" ? "bromide" : "chloride"}, giving two products.`,
        parts: [
          namePart("a", "(a)", "Name the major product.", M.major, `The H adds to the carbon that already has more hydrogen atoms, so the more stable ${M.cation} carbocation forms; the halide ion then bonds to it: ${M.major}.`),
          pickOne("b", "(b)", "Why is this the major product?", `it forms from the more stable ${M.cation} carbocation`, [[`it forms from the less stable ${M.minorCation} carbocation`, "The major product comes from the more stable carbocation."], ["it forms from the more stable free radical", "Electrophilic addition goes through a carbocation, not a radical."], ["it has the higher boiling temperature", "Boiling temperatures don't decide which product forms most."]], `A ${M.cation} carbocation has more alkyl groups pushing electrons towards the positive carbon, so it is more stable and forms faster.`),
          namePart("c", "(c)", `Name the product when ${alk} reacts with bromine.`, prod, `Bromine adds across the C=C, one Br on each carbon: ${prod}.`)
        ]
      };
    }
    const opts = p.f.map((k) => (k < 4 ? FEATURES_TRUE[k] : FEATURES_FALSE[k - 4]));
    const select: SelectSpec = { type: "select", options: opts.map((t) => ({ id: slug(t), text: t })), answers: FEATURES_TRUE.map(slug) };
    const sel: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: "Select the four true statements about the mechanism of the reaction between an alkene and hydrogen bromide, HBr.",
      boxes: [{ id: "s", label: "True statements:", answer: select }],
      rule: { kind: "regions", box: "s", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
      markScheme: ["3 marks for all four true statements (score = right ticks − wrong ticks)", "2 marks for a score of 3, 1 mark for 2"],
      explanation: "Electrophilic addition: the polar H–Br (Hδ+) is attacked by the electrons of the C=C (arrow from C=C to H, and from the H–Br bond to Br), forming a carbocation and Br⁻; a lone pair on Br⁻ then bonds to the positive carbon."
    };
    return {
      stem: `${M.alkene[0].toUpperCase() + M.alkene.slice(1)} reacts with hydrogen ${M.reagent === "HBr" ? "bromide" : "chloride"}.`,
      parts: [
        namePart("a", "(a)", "Name the minor product.", M.minor, `The minor product forms from the less stable ${M.minorCation} carbocation: ${M.minor}.`),
        sel
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AL3 · Addition polymers
// ---------------------------------------------------------------------------

const POLYMERS: Array<{ monomer: string; polymer: string; unit: string; wrongUnits: string[] }> = [
  { monomer: "ethene", polymer: "poly(ethene)", unit: "–[CH₂–CH₂]–", wrongUnits: ["–[CH₂=CH₂]–", "–[CH₂–CH₂–CH₂]–", "–[CH=CH]–"] },
  { monomer: "propene", polymer: "poly(propene)", unit: "–[CH₂–CH(CH₃)]–", wrongUnits: ["–[CH₂–CH₂–CH₂]–", "–[CH₂=CH(CH₃)]–", "–[CH(CH₃)–CH(CH₃)]–"] },
  { monomer: "chloroethene", polymer: "poly(chloroethene)", unit: "–[CH₂–CHCl]–", wrongUnits: ["–[CH₂=CHCl]–", "–[CHCl–CHCl]–", "–[CH₂–CH₂Cl]–"] },
  { monomer: "tetrafluoroethene", polymer: "poly(tetrafluoroethene)", unit: "–[CF₂–CF₂]–", wrongUnits: ["–[CF₂=CF₂]–", "–[CF–CF]–", "–[CH₂–CF₂]–"] },
  { monomer: "phenylethene", polymer: "poly(phenylethene)", unit: "–[CH₂–CH(C₆H₅)]–", wrongUnits: ["–[CH₂=CH(C₆H₅)]–", "–[CH(C₆H₅)–CH(C₆H₅)]–", "–[CH₂–CH₂–C₆H₅]–"] },
  { monomer: "propenenitrile", polymer: "poly(propenenitrile)", unit: "–[CH₂–CH(CN)]–", wrongUnits: ["–[CH₂=CH(CN)]–", "–[CH(CN)–CH(CN)]–", "–[CH₂–CH₂–CN]–"] },
  { monomer: "but-2-ene", polymer: "poly(but-2-ene)", unit: "–[CH(CH₃)–CH(CH₃)]–", wrongUnits: ["–[CH₂–CH(C₂H₅)]–", "–[CH(CH₃)=CH(CH₃)]–", "–[CH₂–CH₂–CH₂–CH₂]–"] }
];
const DISPOSAL: Point[] = [
  { id: "landfill", text: "In landfill they are non-biodegradable, so they persist for a very long time", accept: [["non biodegradable|nonbiodegradable|not biodegradable|arent biodegradable|isnt biodegradable|dont biodegrade|do not biodegrade|doesnt biodegrade|cannot biodegrade|cant biodegrade|not broken down|dont break down|do not break down|doesnt break down|cannot be broken down|cant be broken down|dont decompose|do not decompose|doesnt decompose|dont rot|do not rot|persist*|last* for years|last* for hundreds|last* for centuries|last* for a long time|stay* for years|stay* for hundreds|remain* for years|remain* for hundreds|hundreds of years|thousands of years|centuries|very long time"]] },
  { id: "burn", text: "Burning them releases toxic gases such as hydrogen chloride or carbon monoxide (and CO2)", accept: [["burn*|incinerat*|combust*", "toxic|poison*|harmful|hcl|hydrogen chloride|carbon monoxide|co2|carbon dioxide|greenhouse|pollut*|fumes"]], reject: [["absorb* carbon dioxide|absorb* co2|absorb* the carbon dioxide|absorb* gases|take* in carbon dioxide|takes in co2|remove* carbon dioxide|removes co2"]] }
];

type AL3 = { k: number; others: number[] };

export const al3: Pattern<AL3> = {
  pick(rng) {
    return { k: rng.int(0, POLYMERS.length - 1), others: rng.shuffle([0, 1, 2, 3, 4, 5, 6]) };
  },
  build(p, difficulty): QuestionContent {
    const P = POLYMERS[p.k];
    const others = p.others.filter((k) => k !== p.k).slice(0, 3).map((k) => POLYMERS[k]);
    const monomer = pickOne("a", "(a)", `An addition polymer has the repeat unit ${P.unit}. What is its monomer?`, P.monomer, others.map((o) => [o.monomer, `${o.monomer} gives ${o.unit}.`] as [string, string]), `Put the C=C back between the two carbons of the repeat unit: the monomer is ${P.monomer}.`);
    const unit = pickEquation("b", "(b)", `What is the repeat unit of ${P.polymer}?`, P.unit, P.wrongUnits.map((u) => [u, u.includes("=") ? "The C=C opens up in polymerisation, so there is no double bond in the repeat unit." : "The repeat unit has only the two carbons of the C=C in the chain, with the side groups as in the monomer."] as [string, string]), `The C=C of ${P.monomer} opens up and the two carbons join the chain: ${P.unit}.`);
    if (difficulty === "easy") return { stem: "This question is about addition polymers.", parts: [monomer, pickOne("b", "(b)", "What type of polymerisation do alkenes undergo?", "addition polymerisation", [["condensation polymerisation", "Condensation polymers lose a small molecule such as water; alkenes don't."], ["free radical substitution", "That is how alkanes react with halogens."], ["hydrolysis", "Hydrolysis breaks bonds using water."]], "The C=C bonds open and the monomers join, with nothing else formed: addition polymerisation.")] };
    if (difficulty === "medium") return { stem: "This question is about addition polymers.", parts: [{ ...unit, id: "a", label: "(a)" }, { ...monomer, id: "b", label: "(b)", stem: `Another addition polymer has the repeat unit ${others[0].unit}. What is its monomer?`, boxes: [{ ...monomer.boxes[0], answer: { type: "choice", answer: slug(others[0].monomer), options: [others[0], others[1], others[2], P].map((o) => ({ id: slug(o.monomer), text: o.monomer, ...(o === others[0] ? {} : { feedback: `${o.monomer} gives ${o.unit}.` }) })) } }], markScheme: [`B1 ${others[0].monomer}`], explanation: `Put the C=C back between the two carbons: ${others[0].monomer}.` }] };
    return {
      stem: `${P.polymer[0].toUpperCase() + P.polymer.slice(1)} is a common addition polymer.`,
      parts: [
        { ...unit, id: "a", label: "(a)" },
        explain("b", "(b)", "Give two problems with disposing of waste addition polymers.", DISPOSAL, 2, "In landfill they are non-biodegradable, so they persist for hundreds of years. Burning them releases toxic gases, such as hydrogen chloride from PVC or carbon monoxide, and carbon dioxide.")
      ]
    };
  }
};
