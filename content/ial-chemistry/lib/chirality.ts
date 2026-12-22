// Chirality and optical activity (pattern catalogue: content/ial-chemistry/analysis/patterns/chirality.md). Spec 4H, Unit 4.
// 3D drawings wait for M-9; asked as counts, choices and explanations.
import type { QuestionContent } from "@/features/content/template";
import { calc, explain, pickOne, plain, type Pattern, type Point } from "./common";

const MOL: Array<[string, string, number]> = [
  ["butan-2-ol", "CH₃CH(OH)CH₂CH₃", 1], ["propan-2-ol", "CH₃CH(OH)CH₃", 0], ["2-chlorobutane", "CH₃CHClCH₂CH₃", 1], ["1-chlorobutane", "CH₃CH₂CH₂CH₂Cl", 0],
  ["2-hydroxypropanoic acid", "CH₃CH(OH)COOH", 1], ["2-aminopropanoic acid", "CH₃CH(NH₂)COOH", 1], ["aminoethanoic acid", "H₂NCH₂COOH", 0], ["butanone", "CH₃COCH₂CH₃", 0],
  ["3-methylhexane", "CH₃CH₂CH(CH₃)CH₂CH₂CH₃", 1], ["pentan-3-ol", "CH₃CH₂CH(OH)CH₂CH₃", 0], ["2-methylbutanal", "CH₃CH₂CH(CH₃)CHO", 1], ["3-methylpentane", "CH₃CH₂CH(CH₃)CH₂CH₃", 0],
  ["2-bromopropanoic acid", "CH₃CHBrCOOH", 1], ["2-methylpropan-2-ol", "(CH₃)₃COH", 0]
];
const BIG: Array<[string, string, number]> = [
  ["2-bromo-3-chlorobutane", "CH₃CHBrCHClCH₃", 2], ["3-chlorobutan-2-ol", "CH₃CHClCH(OH)CH₃", 2], ["2,3-dibromopentane", "CH₃CHBrCHBrCH₂CH₃", 2], ["3-methylpentan-2-ol", "CH₃CH(OH)CH(CH₃)CH₂CH₃", 2],
  ["2-amino-3-methylpentanoic acid", "CH₃CH₂CH(CH₃)CH(NH₂)COOH", 2], ["2,4-dichloropentane", "CH₃CHClCH₂CHClCH₃", 2], ["3-bromo-2-methylpentane", "(CH₃)₂CHCHBrCH₂CH₃", 1],
  ["1,2-dichloropropane", "CH₂ClCHClCH₃", 1], ["2-methylbutan-1-ol", "CH₃CH₂CH(CH₃)CH₂OH", 1], ["4-methylhexan-2-ol", "CH₃CH(OH)CH₂CH(CH₃)CH₂CH₃", 2], ["2,3-dichloro-2-methylbutane", "(CH₃)₂CClCHClCH₃", 1],
  ["3-chloro-4-methylhexane", "CH₃CH₂CHClCH(CH₃)CH₂CH₃", 2]
];
// No meso forms among these, so 2ⁿ isomers.
const ISO = BIG.filter(([n]) => n !== "2,4-dichloropentane");

type CH1 = { a: number; b: number; c: number };

export const ch1: Pattern<CH1> = {
  pick(rng) {
    return { a: rng.int(0, MOL.length - 1), b: rng.int(0, MOL.length - 1), c: rng.int(0, BIG.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") return p.a !== p.b && MOL[p.a][2] !== MOL[p.b][2];
    if (difficulty === "hard") return ISO.includes(BIG[p.c]) && BIG[p.c][2] === 2;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const yesNo = (id: string, label: string, [name, f, n]: [string, string, number]) =>
      pickOne(id, label, `Does ${name}, ${f}, have a chiral centre?`, n ? "yes" : "no", [[n ? "no" : "yes", n ? "One carbon has four different groups attached." : "No carbon has four different groups: look for two identical groups (two CH₃, or two H)."]], n ? `Yes: one carbon carries four different groups.` : `No: every carbon has at least two identical groups (or a double bond).`);
    if (difficulty === "easy") return { stem: "A chiral centre is a carbon atom with four different groups attached.", parts: [yesNo("a", "(a)", MOL[p.a]), yesNo("b", "(b)", MOL[p.b])] };
    const [name, f, n] = BIG[p.c];
    if (difficulty === "medium") {
      return {
        stem: `The structure of ${name} is ${f}.`,
        parts: [
          calc("a", "(a)", "How many chiral centres does the molecule have?", { label: "Number:", answer: plain(n), errors: [] }, 1, [`B1 ${n}`], `Count the carbons with four different groups: ${n}.`),
          yesNo("b", "(b)", MOL[p.a])
        ]
      };
    }
    return {
      stem: `The structure of ${name} is ${f}. It has two chiral centres.`,
      parts: [
        calc("a", "(a)", "What is the maximum number of optical isomers (stereoisomers) of this molecule?", { label: "Number:", answer: plain(4), errors: [{ match: plain(2), feedback: "Each chiral centre doubles the number: 2² = 4." }] }, 1, ["B1 4"], "Two chiral centres: 2² = 4 stereoisomers (two pairs of enantiomers)."),
        pickOne("b", "(b)", "What are enantiomers?", "non-superimposable mirror images of each other", [["molecules with the same structural formula but different functional groups", "That describes structural isomers."], ["isomers that differ in arrangement about a C=C bond", "That is E/Z isomerism."], ["identical molecules drawn in different orientations", "Enantiomers can't be superimposed."]], "Enantiomers are mirror images that cannot be superimposed.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CH2 · Optical activity and mechanisms
// ---------------------------------------------------------------------------

const ADD: Array<[string, string, string]> = [
  ["butanone", "sodium tetrahydridoborate(III), NaBH₄", "butan-2-ol"], ["ethanal", "hydrogen cyanide in the presence of cyanide ions", "2-hydroxypropanenitrile"],
  ["propanal", "hydrogen cyanide in the presence of cyanide ions", "2-hydroxybutanenitrile"], ["pentan-2-one", "sodium tetrahydridoborate(III), NaBH₄", "pentan-2-ol"],
  ["butanal", "hydrogen cyanide in the presence of cyanide ions", "2-hydroxypentanenitrile"], ["3-methylbutan-2-one", "sodium tetrahydridoborate(III), NaBH₄", "3-methylbutan-2-ol"]
];
const RACEMIC: Point[] = [
  { id: "planar", text: "The C=O group is planar", accept: [["planar|flat|trigonal planar"]], reject: [["not planar|tetrahedral c=o"]] },
  { id: "sides", text: "so the nucleophile attacks equally from either side, giving a racemic mixture (equal amounts of each enantiomer)", accept: [["either side|both sides|above and below|either face|both faces|both directions|from above or below|top or bottom|top and bottom"], ["racemic|racemate|equal amount*|equal mixture|50:50|50/50|equimolar"]] }
];
const SUBST: Array<[string, "SN1" | "SN2"]> = [["(R)-2-bromobutane", "SN2"], ["(S)-2-chlorobutane", "SN2"], ["(S)-2-iodopentane", "SN2"], ["(R)-3-bromo-3-methylhexane", "SN1"], ["(S)-3-chloro-3-methylheptane", "SN1"], ["(R)-2-bromo-2-methylpentan-1-ol", "SN1"]];

type CH2 = { a: number; s: number; q: number };

export const ch2: Pattern<CH2> = {
  pick(rng) {
    return { a: rng.int(0, ADD.length - 1), s: rng.int(0, SUBST.length - 1), q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const racemic = pickOne("a", "(a)", "What is the effect of a racemic mixture on plane-polarised light?", "no rotation, because the two enantiomers rotate it equally in opposite directions", [["it rotates it clockwise", "The rotations cancel."], ["it rotates it by twice as much as one enantiomer", "The rotations cancel."], ["it absorbs it", "Optical activity is about rotation."]], "The equal and opposite rotations of the two enantiomers cancel.");
    if (difficulty === "easy") {
      const q2 = [
        pickOne("b", "(b)", "What does a single enantiomer do to plane-polarised light?", "it rotates the plane of polarisation", [["it doesn't affect it", "A single enantiomer is optically active."], ["it reflects it", "It rotates the plane."], ["it changes its colour", "It rotates the plane."]], "Optically active compounds rotate the plane of plane-polarised light; the other enantiomer rotates it the opposite way."),
        pickOne("b", "(b)", "How do the two enantiomers of a compound differ in their effect on plane-polarised light?", "they rotate it by the same angle in opposite directions", [["one rotates it and the other doesn't", "Both rotate it."], ["they rotate it in the same direction", "Opposite directions."], ["they rotate it by different angles in the same direction", "Same angle, opposite directions."]], "Enantiomers rotate plane-polarised light equally in opposite directions."),
        pickOne("b", "(b)", "What is a racemic mixture?", "an equimolar mixture of two enantiomers", [["a mixture of two structural isomers", "It is two enantiomers."], ["a pure sample of one enantiomer", "That would be optically active."], ["a mixture of E and Z isomers", "That is geometric isomerism."]], "Racemic = equal amounts of both enantiomers.")
      ][p.q];
      return { stem: "Optical isomers can be distinguished using plane-polarised light.", parts: [racemic, q2] };
    }
    if (difficulty === "medium") {
      const [sub, mech] = SUBST[p.s];
      const sn1 = mech === "SN1";
      return {
        stem: `A pure sample of ${sub} is hydrolysed by aqueous hydroxide ions by an ${mech} mechanism.`,
        parts: [
          pickOne("a", "(a)", "What is the effect of the alcohol formed on plane-polarised light?", sn1 ? "no rotation: a racemic mixture forms" : "it rotates it: one enantiomer forms, with inverted configuration", [[sn1 ? "it rotates it: one enantiomer forms, with inverted configuration" : "no rotation: a racemic mixture forms", sn1 ? "SN1 goes through a planar carbocation, attacked equally from both sides." : "SN2 attack is from the side opposite the leaving group: one enantiomer."], ["it rotates it: the same enantiomer forms, with the same configuration", "Neither mechanism keeps the configuration."]], sn1 ? "The planar carbocation is attacked equally from either side: racemic, no rotation." : "OH⁻ attacks from the side opposite the halogen, inverting the configuration: optically active."),
          pickOne("b", "(b)", `Which intermediate or transition state is involved in ${mech}?`, sn1 ? "a planar carbocation intermediate" : "a transition state with OH and the halogen partly bonded to the carbon", [[sn1 ? "a transition state with OH and the halogen partly bonded to the carbon" : "a planar carbocation intermediate", sn1 ? "That is SN2." : "That is SN1."], ["a free radical", "Radicals are for substitution in alkanes."]], sn1 ? "SN1: C–X breaks first, giving a planar carbocation." : "SN2: one step, through a five-groups-around-carbon transition state.")
        ]
      };
    }
    const [k, reag, prod] = ADD[p.a];
    return {
      stem: `A student predicts that the ${prod} formed when ${k} reacts with ${reag} will rotate plane-polarised light.`,
      parts: [
        pickOne("a", "(a)", "Is the prediction correct?", "no: the product is a racemic mixture", [["yes: the product has a chiral centre", "It has a chiral centre, but both enantiomers form equally."], ["yes: the starting material is optically active", `${k[0].toUpperCase() + k.slice(1)} has no chiral centre.`], ["no: the product has no chiral centre", "It does have one."]], "The product is chiral, but both enantiomers form in equal amounts."),
        explain("b", "(b)", "Explain why.", RACEMIC, 2, "The C=O group is planar, so the nucleophile attacks equally from either side, giving a racemic mixture (equal amounts of each enantiomer), whose rotations cancel.")
      ]
    };
  }
};
