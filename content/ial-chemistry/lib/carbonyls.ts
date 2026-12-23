// Aldehydes, ketones and carboxylic acids (pattern catalogue: content/ial-chemistry/analysis/patterns/carbonyls-and-carboxylic-acids.md).
// Spec 4I, Unit 4. Mechanisms are asked as a select of features until drawing (M-9); products are named (M-24 later).
import type { QuestionContent } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { pickOne, type Pattern } from "./common";
import { namePart } from "./organic-intro";

type C = { name: string; ald: boolean; methyl: boolean; red: string; cn: string };
const CARB: C[] = [
  { name: "ethanal", ald: true, methyl: true, red: "ethanol", cn: "2-hydroxypropanenitrile" },
  { name: "propanal", ald: true, methyl: false, red: "propan-1-ol", cn: "2-hydroxybutanenitrile" },
  { name: "butanal", ald: true, methyl: false, red: "butan-1-ol", cn: "2-hydroxypentanenitrile" },
  { name: "propanone", ald: false, methyl: true, red: "propan-2-ol", cn: "2-hydroxy-2-methylpropanenitrile" },
  { name: "butanone", ald: false, methyl: true, red: "butan-2-ol", cn: "2-hydroxy-2-methylbutanenitrile" },
  { name: "pentan-3-one", ald: false, methyl: false, red: "pentan-3-ol", cn: "2-ethyl-2-hydroxybutanenitrile" },
  { name: "pentan-2-one", ald: false, methyl: true, red: "pentan-2-ol", cn: "2-hydroxy-2-methylpentanenitrile" }
];
const TESTS = [
  { id: "brady", text: "2,4-dinitrophenylhydrazine (Brady's reagent): orange precipitate", pos: (_: C) => true },
  { id: "tollens", text: "Tollens' reagent, warmed: silver mirror", pos: (c: C) => c.ald },
  { id: "fehling", text: "Fehling's solution, warmed: red-brown precipitate", pos: (c: C) => c.ald },
  { id: "iodoform", text: "iodine in alkali, warmed: pale yellow precipitate", pos: (c: C) => c.methyl }
];

type CC1 = { c: number; d: number; q: number };

export const cc1: Pattern<CC1> = {
  pick(rng) {
    return { c: rng.int(0, CARB.length - 1), d: rng.int(0, CARB.length - 1), q: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return p.c !== p.d && !CARB[p.c].ald && !CARB[p.d].ald && CARB[p.c].methyl !== CARB[p.d].methyl;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const X = CARB[p.c];
    if (difficulty === "easy") {
      return {
        stem: `${X.name[0].toUpperCase() + X.name.slice(1)} is warmed with Tollens' reagent.`,
        parts: [
          pickOne("a", "(a)", "What is seen?", X.ald ? "a silver mirror forms" : "no change (the solution stays colourless)", [[X.ald ? "no change (the solution stays colourless)" : "a silver mirror forms", X.ald ? "Aldehydes reduce Ag⁺ to silver." : "Ketones are not oxidised by Tollens' reagent."], ["a red-brown precipitate forms", "That is Fehling's solution."], ["an orange precipitate forms", "That is Brady's reagent."]], X.ald ? "The aldehyde is oxidised and reduces Ag⁺ to a silver mirror." : "Ketones can't be oxidised easily, so there is no change."),
          pickOne("b", "(b)", `What would be seen if ${X.name} were warmed with Fehling's solution?`, X.ald ? "the blue solution gives a red-brown precipitate" : "the solution stays blue", [[X.ald ? "the solution stays blue" : "the blue solution gives a red-brown precipitate", X.ald ? "Aldehydes reduce Cu²⁺ to Cu₂O." : "Ketones don't react."], ["a blue precipitate forms", "Fehling's is a blue solution; a positive result is a red-brown precipitate."]], X.ald ? "Cu²⁺ (blue) is reduced to red-brown copper(I) oxide." : "No reaction: the solution stays blue.")
        ]
      };
    }
    if (difficulty === "medium") {
      const select: SelectSpec = { type: "select", options: TESTS.map((t) => ({ id: t.id, text: t.text })), answers: TESTS.filter((t) => t.pos(X)).map((t) => t.id) };
      const n = select.answers.length;
      return {
        stem: `A sample of ${X.name} is tested.`,
        parts: [{ id: "a", label: "(a)", stem: "Select every positive result you would see.", boxes: [{ id: "s", label: "Positive results:", answer: select }], rule: n > 1 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: n - 1, marks: 1 }] } : { kind: "regions", box: "s", marks: 1, partial: [] }, markScheme: [`${n > 1 ? "2 marks" : "1 mark"} for: ${TESTS.filter((t) => t.pos(X)).map((t) => t.text.split(":")[0]).join("; ")} (score = right ticks − wrong ticks)`, ...(n > 1 ? ["1 mark for a score one less"] : [])], explanation: `${X.name[0].toUpperCase() + X.name.slice(1)} is ${X.ald ? "an aldehyde" : "a ketone"}${X.methyl ? " with a CH₃CO group" : ""}: Brady's${X.ald ? ", Tollens', Fehling's" : ""}${X.methyl ? ", iodoform" : ""} positive.` }]
      };
    }
    const Y = CARB[p.d];
    const [yes, no] = X.methyl ? [X, Y] : [Y, X];
    return {
      stem: `Two ketones, ${X.name} and ${Y.name}, are to be told apart.`,
      parts: [
        pickOne("a", "(a)", "Which test distinguishes them?", `warm with iodine in alkali: only ${yes.name} gives a pale yellow precipitate`, [["add Brady's reagent: only one gives an orange precipitate", "Both are carbonyl compounds."], ["warm with Tollens' reagent: only one gives a silver mirror", "Neither is an aldehyde."], [`warm with iodine in alkali: only ${no.name} gives a pale yellow precipitate`, `${no.name[0].toUpperCase() + no.name.slice(1)} has no CH₃CO group.`]], `${yes.name[0].toUpperCase() + yes.name.slice(1)} has a CH₃C=O group, so it gives tri-iodomethane (iodoform); ${no.name} doesn't.`),
        pickOne("b", "(b)", "How can the product with Brady's reagent be used to identify a carbonyl compound?", "purify it by recrystallisation, measure its melting temperature and compare with data", [["measure the mass of the precipitate", "The mass doesn't identify the compound."], ["measure the boiling temperature of the precipitate", "It's a solid derivative: use its melting temperature."], ["compare the colour of the precipitate with a chart", "Most are similar orange colours."]], "Each 2,4-DNP derivative has a characteristic melting temperature.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CC2 · Nucleophilic addition and reduction
// ---------------------------------------------------------------------------

const MECH_FEATURES = [
  { id: "dipole", text: "a dipole on C=O, with δ+ on carbon", right: true },
  { id: "cn-attack", text: "a curly arrow from the lone pair on carbon of :CN⁻ to the δ+ carbon", right: true },
  { id: "pi-break", text: "a curly arrow from the C=O π bond to the oxygen", right: true },
  { id: "alkoxide", text: "an intermediate with O⁻ on the former carbonyl oxygen", right: true },
  { id: "h-transfer", text: "a curly arrow from O⁻ to H of HCN (or H⁺), forming –OH", right: true },
  { id: "carbocation", text: "a carbocation intermediate", right: false },
  { id: "o-attack", text: "a curly arrow from the cyanide to the oxygen", right: false },
  { id: "radical", text: "homolytic fission of HCN into radicals", right: false }
];

type CC2 = { c: number; q: number };

export const cc2: Pattern<CC2> = {
  pick(rng) {
    return { c: rng.int(0, CARB.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const X = CARB[p.c];
    if (difficulty === "easy") {
      return {
        stem: `${X.name[0].toUpperCase() + X.name.slice(1)} is reduced with lithium tetrahydridoaluminate(III), LiAlH₄.`,
        parts: [
          pickOne("a", "(a)", "Which conditions are used?", "in dry ether (ethoxyethane), at room temperature", [["in aqueous solution, heated under reflux", "LiAlH₄ reacts violently with water."], ["with a nickel catalyst at 150 °C", "That is hydrogenation of C=C."], ["in ethanol with concentrated sulfuric acid", "Those are esterification conditions."]], "LiAlH₄ reacts with water, so it is used in dry ether."),
          namePart("b", "(b)", "Name the organic product.", X.red, `${X.ald ? "An aldehyde is reduced to a primary" : "A ketone is reduced to a secondary"} alcohol: ${X.red}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${X.name[0].toUpperCase() + X.name.slice(1)} reacts with hydrogen cyanide in the presence of potassium cyanide.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", X.cn, `CN⁻ adds to the carbonyl carbon and the O⁻ is protonated: ${X.cn}.`),
          pickOne("b", "(b)", "What type of reaction is this?", "nucleophilic addition", [["electrophilic addition", "The attacking species, CN⁻, is a nucleophile."], ["nucleophilic substitution", "Nothing is replaced: the groups add across C=O."], ["reduction", "HCN adds; it isn't a reducing agent."]], "CN⁻ is a nucleophile attracted to the δ+ carbon of C=O; the C=O π bond breaks and the groups add.")
        ]
      };
    }
    const select: SelectSpec = { type: "select", options: MECH_FEATURES.map((f) => ({ id: f.id, text: f.text })), answers: MECH_FEATURES.filter((f) => f.right).map((f) => f.id) };
    return {
      stem: `${X.name[0].toUpperCase() + X.name.slice(1)} reacts with HCN/KCN by nucleophilic addition.`,
      parts: [
        { id: "a", label: "(a)", stem: "Select every feature of a correct mechanism.", boxes: [{ id: "s", label: "Features:", answer: select }], rule: { kind: "regions", box: "s", marks: 4, partial: [{ minCorrect: 4, marks: 3 }, { minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: [`4 marks for: ${MECH_FEATURES.filter((f) => f.right).map((f) => f.text).join("; ")} (score = right ticks − wrong ticks)`, "3 marks for a score of 4, 2 for 3, 1 for 2"], explanation: "CN⁻ attacks the δ+ carbon, the π bond breaks onto O, and the alkoxide intermediate takes H⁺ from HCN." },
        p.q
          ? pickOne("b", "(b)", "Why does LiAlH₄ reduce C=O but not C=C?", "H⁻ is a nucleophile: it attacks the δ+ carbon of the polar C=O, but the C=C bond is non-polar and electron-rich, so it repels H⁻", [["C=C bonds are stronger than C=O bonds", "C=O is the stronger bond; the difference is polarity."], ["LiAlH₄ is an electrophile", "It supplies H⁻, a nucleophile."], ["C=C bonds are too far from the oxygen", "The point is the polarity of the bond."]], "Nucleophilic H⁻ needs a δ+ carbon; C=C is non-polar and electron-rich.")
          : pickOne("b", "(b)", "Why is the reaction done with KCN present rather than HCN alone?", "HCN is a weak acid, so it gives too few CN⁻ ions; KCN provides the nucleophile", [["KCN makes the HCN less toxic", "The point is the CN⁻ concentration."], ["KCN is a catalyst that removes water", "It supplies CN⁻."], ["HCN would reduce the carbonyl group", "HCN adds; it doesn't reduce."]], "CN⁻ is the nucleophile; HCN is only slightly ionised, so KCN is added.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CC3 · Carboxylic acids
// ---------------------------------------------------------------------------

const ACIDS: Array<[string, string, string, string, string]> = [
  // acid, acyl chloride, nitrile, sodium salt, alcohol from LiAlH₄
  ["ethanoic acid", "ethanoyl chloride", "ethanenitrile", "sodium ethanoate", "ethanol"], ["propanoic acid", "propanoyl chloride", "propanenitrile", "sodium propanoate", "propan-1-ol"],
  ["butanoic acid", "butanoyl chloride", "butanenitrile", "sodium butanoate", "butan-1-ol"], ["benzoic acid", "benzoyl chloride", "benzonitrile", "sodium benzoate", "phenylmethanol"],
  ["2-methylpropanoic acid", "2-methylpropanoyl chloride", "2-methylpropanenitrile", "sodium 2-methylpropanoate", "2-methylpropan-1-ol"], ["pentanoic acid", "pentanoyl chloride", "pentanenitrile", "sodium pentanoate", "pentan-1-ol"]
];
const DEDUCE: Array<{ f: string; tests: string; right: string; wrong: Array<[string, string]>; why: string }> = [
  { f: "C₄H₈O", tests: "it gives an orange precipitate with Brady's reagent, no change with Tollens' reagent, and a pale yellow precipitate with iodine in alkali", right: "butanone", wrong: [["butanal", "An aldehyde would give a silver mirror."], ["2-methylpropanal", "An aldehyde would give a silver mirror."], ["butan-2-ol", "An alcohol doesn't react with Brady's reagent."]], why: "Carbonyl (Brady's), not an aldehyde (Tollens'), with CH₃CO (iodoform): butanone." },
  { f: "C₅H₁₀O", tests: "it gives an orange precipitate with Brady's reagent, no change with Fehling's solution, and no precipitate with iodine in alkali", right: "pentan-3-one", wrong: [["pentan-2-one", "It has CH₃CO, so it gives iodoform."], ["3-methylbutan-2-one", "It has CH₃CO, so it gives iodoform."], ["pentanal", "An aldehyde would reduce Fehling's."]], why: "A ketone without a CH₃CO group: pentan-3-one." },
  { f: "C₃H₆O", tests: "it gives an orange precipitate with Brady's reagent and a silver mirror with Tollens' reagent", right: "propanal", wrong: [["propanone", "Ketones don't give a silver mirror."], ["prop-2-en-1-ol", "Not a carbonyl compound."], ["propan-1-ol", "Not a carbonyl compound."]], why: "Carbonyl and an aldehyde: propanal." },
  { f: "C₃H₈O", tests: "it turns acidified potassium dichromate(VI) green, gives no orange precipitate with Brady's reagent, and gives a pale yellow precipitate with iodine in alkali", right: "propan-2-ol", wrong: [["propan-1-ol", "It has no CH₃CH(OH) group, so no iodoform."], ["propanone", "A ketone would react with Brady's reagent."], ["methoxyethane", "An ether isn't oxidised by dichromate."]], why: "An oxidisable alcohol with a CH₃CH(OH) group: propan-2-ol." },
  { f: "C₄H₁₀O", tests: "it reacts with sodium, but acidified potassium dichromate(VI) stays orange when warmed with it", right: "2-methylpropan-2-ol", wrong: [["butan-1-ol", "Primary alcohols are oxidised: green."], ["butan-2-ol", "Secondary alcohols are oxidised: green."], ["ethoxyethane", "Ethers don't react with sodium."]], why: "An alcohol (reacts with Na) that isn't oxidised: tertiary, 2-methylpropan-2-ol." },
  { f: "C₂H₄O₂", tests: "it fizzes with sodium carbonate solution", right: "ethanoic acid", wrong: [["methyl methanoate", "Esters don't react with carbonates."], ["hydroxyethanal", "Not acidic enough to release CO₂."], ["ethane-1,2-diol", "Alcohols don't react with carbonates."]], why: "Only a carboxylic acid releases CO₂ from a carbonate." }
];

type CC3 = { a: number; d: number; q: number };

export const cc3: Pattern<CC3> = {
  pick(rng) {
    return { a: rng.int(0, ACIDS.length - 1), d: rng.int(0, DEDUCE.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [acid, acyl, nitrile, salt] = ACIDS[p.a];
    if (difficulty === "easy") {
      return {
        stem: `${acid[0].toUpperCase() + acid.slice(1)} reacts with phosphorus(V) chloride, PCl₅.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", acyl, `The –OH is replaced by –Cl: ${acyl}.`),
          pickOne("b", "(b)", "What are the inorganic products?", "POCl₃ and HCl", [["PCl₃ and Cl₂", "PCl₅ gives POCl₃, taking the oxygen."], ["H₃PO₃ and HCl", "That is from PCl₃."], ["POCl₃ and H₂O", "The H goes with Cl as HCl (steamy fumes)."]], "RCOOH + PCl₅ → RCOCl + POCl₃ + HCl (misty fumes of HCl).")
        ]
      };
    }
    if (difficulty === "medium") {
      const alk = p.q === 0;
      return {
        stem: `${nitrile[0].toUpperCase() + nitrile.slice(1)} is heated under reflux with ${alk ? "aqueous sodium hydroxide" : "dilute hydrochloric acid"}.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", alk ? salt : acid, alk ? `In alkali the acid formed is neutralised: ${salt} (and ammonia is given off).` : `Acid hydrolysis gives the carboxylic acid: ${acid} (and ammonium chloride).`),
          namePart("b", "(b)", `Name the organic product when ${ACIDS[p.d % ACIDS.length][0]} reacts with LiAlH₄ in dry ether.`, ACIDS[p.d % ACIDS.length][4], `Carboxylic acids are reduced to primary alcohols: ${ACIDS[p.d % ACIDS.length][4]}.`)
        ]
      };
    }
    const D = DEDUCE[p.d];
    return {
      stem: `Compound X has the molecular formula ${D.f}. ${D.tests[0].toUpperCase() + D.tests.slice(1)}.`,
      parts: [pickOne("a", "(a)", "What is X?", D.right, D.wrong, D.why), namePart("b", "(b)", `${acid[0].toUpperCase() + acid.slice(1)} is made by hydrolysing a nitrile with dilute acid. Name the nitrile.`, nitrile, `${nitrile[0].toUpperCase() + nitrile.slice(1)} → ${acid}.`)]
    };
  }
};

