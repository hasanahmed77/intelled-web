// Organic nitrogen: amines, amino acids and polyamides, azo dyes (pattern catalogue: content/ial-chemistry/analysis/patterns/organic-nitrogen.md).
// Spec 5G, Unit 5. Displayed structures are chosen (M-9).
import type { QuestionContent } from "@/features/content/template";
import type { OrderSpec } from "@/features/marking/types";
import { calc, explain, hashChoice, pickOne, plain, type Pattern, type Point } from "./common";
import { namePart } from "./organic-intro";

// ---------------------------------------------------------------------------
// ON1 · Amines
// ---------------------------------------------------------------------------

const AMINES: Array<[string, string, string, string]> = [
  // amine, with chloroethane (secondary), with ethanoyl chloride, salt with HCl
  ["ethylamine", "diethylamine", "N-ethylethanamide", "ethylammonium chloride"],
  ["methylamine", "N-ethylmethylamine", "N-methylethanamide", "methylammonium chloride"],
  ["propylamine", "N-ethylpropylamine", "N-propylethanamide", "propylammonium chloride"],
  ["phenylamine", "N-ethylphenylamine", "N-phenylethanamide", "phenylammonium chloride"],
  ["butylamine", "N-ethylbutylamine", "N-butylethanamide", "butylammonium chloride"]
];
const SEC_ALT: Record<string, string[]> = {
  diethylamine: ["N-ethylethanamine", "N-ethylethylamine"],
  "N-ethylmethylamine": ["ethylmethylamine", "N-methylethanamine", "N-methylethylamine"],
  "N-ethylpropylamine": ["ethylpropylamine", "N-ethylpropan-1-amine", "N-propylethylamine", "N-propylethanamine"],
  "N-ethylphenylamine": ["ethylphenylamine", "N-ethylaniline"],
  "N-ethylbutylamine": ["ethylbutylamine", "N-ethylbutan-1-amine", "N-butylethylamine", "N-butylethanamine"]
};
const BASE_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why are amines bases?", "the lone pair on the nitrogen atom accepts a proton (H⁺)", [["they release OH⁻ ions directly from the molecule", "They accept H⁺; OH⁻ comes from water."], ["the nitrogen has a negative charge", "Nitrogen is neutral; its lone pair accepts H⁺."], ["they donate a proton", "That would be an acid."]], "The N lone pair accepts H⁺: a Brønsted–Lowry base."],
  ["Why is phenylamine a weaker base than ethylamine?", "the nitrogen lone pair is delocalised into the benzene ring, so it is less available to accept H⁺", [["the benzene ring pushes electrons onto the nitrogen", "The ring draws the lone pair in: less available."], ["phenylamine is less soluble in water", "Basicity depends on the lone pair's availability."], ["phenylamine has no lone pair", "It has one, but it is partly delocalised."]], "Delocalisation into the ring lowers the lone pair's availability."],
  ["Why is ethylamine a stronger base than ammonia?", "the ethyl group pushes electrons onto the nitrogen, making its lone pair more available", [["ethylamine has two lone pairs", "Each has one lone pair."], ["ethylamine is more soluble", "Basicity depends on the lone pair's availability."], ["the ethyl group withdraws electrons from the nitrogen", "Alkyl groups are electron-releasing."]], "The alkyl group's positive inductive effect increases electron density on N."],
  ["What is seen when excess butylamine solution is added to aqueous copper(II) sulfate?", "a pale blue precipitate that dissolves to give a deep blue solution", [["a white precipitate", "Copper(II) hydroxide is pale blue."], ["a green solution", "A deep blue complex forms, like with ammonia."], ["no change", "Amines behave like ammonia with Cu²⁺."]], "Like ammonia: Cu(OH)₂ precipitates, then a deep blue amine complex forms."]
];
const IMF: Array<[string, boolean]> = [["triethylamine, (CH₃CH₂)₃N", false], ["diethylamine, (CH₃CH₂)₂NH", true], ["trimethylamine, (CH₃)₃N", false], ["propylamine, CH₃CH₂CH₂NH₂", true]];

type ON1 = { a: number; b: number; i: number };

export const on1: Pattern<ON1> = {
  pick(rng) {
    return { a: rng.int(0, AMINES.length - 1), b: rng.int(0, BASE_Q.length - 1), i: rng.int(0, IMF.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [am, sec, amide, salt] = AMINES[p.a];
    if (difficulty === "easy") {
      return {
        stem: `This question is about ${am}.`,
        parts: [
          p.b % 2 ? namePart("a", "(a)", `Name the organic product when ${am} reacts with hydrochloric acid.`, salt, `The amine accepts H⁺: ${salt}, a salt.`) : namePart("a", "(a)", `Name the organic product when ${am} reacts with ethanoyl chloride.`, amide, `Addition–elimination gives the N-substituted amide ${amide} (and HCl).`),
          pickOne("b", "(b)", BASE_Q[0][0], BASE_Q[0][1], BASE_Q[0][2], BASE_Q[0][3])
        ]
      };
    }
    if (difficulty === "medium") {
      const [mol, hb] = IMF[p.i];
      return {
        stem: `Consider ${mol}.`,
        parts: [
          pickOne("a", "(a)", "Can molecules of this amine form hydrogen bonds with each other?", hb ? "yes, through an N–H bond and the lone pair on nitrogen" : "no, because no hydrogen atom is bonded to the nitrogen", [[hb ? "no, because no hydrogen atom is bonded to the nitrogen" : "yes, through an N–H bond and the lone pair on nitrogen", hb ? "It has an N–H bond, so hydrogen bonds form between its molecules." : "A tertiary amine has no N–H bond, so its molecules can't hydrogen bond to each other."], ["yes, through the C–H bonds", "C–H bonds are not polar enough to hydrogen bond."], ["no, because amines are non-polar", "Amines are polar; what matters is an H on the nitrogen."]], hb ? "An N–H bond and the nitrogen lone pair let the molecules hydrogen bond." : "A tertiary amine has no N–H bond: only dipole–dipole and London forces act between its molecules."),
          pickOne("b", "(b)", BASE_Q[1 + (p.b % 3)][0], BASE_Q[1 + (p.b % 3)][1], BASE_Q[1 + (p.b % 3)][2], BASE_Q[1 + (p.b % 3)][3])
        ]
      };
    }
    return {
      stem: `${am[0].toUpperCase() + am.slice(1)} is heated with excess chloroethane in a sealed tube.`,
      parts: [
        namePart("a", "(a)", "Name the secondary amine formed first.", sec, `The amine's lone pair attacks chloroethane (nucleophilic substitution): ${sec}.`, SEC_ALT[sec] ?? []),
        pickOne("b", "(b)", "Why is a mixture of products formed?", "each product amine still has a lone pair, so it can react further with chloroethane (up to a quaternary ammonium salt)", [["chloroethane decomposes on heating", "The amine products are themselves nucleophiles."], ["the reaction is reversible", "Further substitution happens, not reversal."], ["the amine is oxidised", "It's nucleophilic substitution, repeated."]], "Secondary and tertiary amines are also nucleophiles, so substitution continues to the quaternary salt.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ON2 · Amino acids, peptides, polyamides
// ---------------------------------------------------------------------------

const AA: Array<{ name: string; r: string; zw: string; low: string; high: string }> = [
  { name: "glycine", r: "H", zw: "H₃N⁺CH₂COO⁻", low: "H₃N⁺CH₂COOH", high: "H₂NCH₂COO⁻" },
  { name: "alanine", r: "CH₃", zw: "H₃N⁺CH(CH₃)COO⁻", low: "H₃N⁺CH(CH₃)COOH", high: "H₂NCH(CH₃)COO⁻" },
  { name: "valine", r: "CH(CH₃)₂", zw: "H₃N⁺CH(CH(CH₃)₂)COO⁻", low: "H₃N⁺CH(CH(CH₃)₂)COOH", high: "H₂NCH(CH(CH₃)₂)COO⁻" },
  { name: "serine", r: "CH₂OH", zw: "H₃N⁺CH(CH₂OH)COO⁻", low: "H₃N⁺CH(CH₂OH)COOH", high: "H₂NCH(CH₂OH)COO⁻" }
];
const MP: Point[] = [
  { id: "ionic", text: "Amino acids exist as zwitterions", accept: [["zwitterion*|ionic|ions|charged|charges|+ and -|positive and negative"]] },
  { id: "strong", text: "so there are strong ionic attractions between them, which need a lot of energy to break", accept: [["ionic|electrostatic|attraction* between ions|between opposite charges|between oppositely charged|ion-ion|ion ion", "strong*|lot of energy|more energy|much energy|hard to break|difficult to break"]], reject: [["covalent bonds break|breaking covalent"]] }
];
const POLY: Array<[string, string, string, string]> = [
  ["nylon-6,6", "hexane-1,6-diamine", "hexanedioic acid (or hexanedioyl dichloride)", "–NH(CH₂)₆NHCO(CH₂)₄CO–"],
  ["Kevlar", "benzene-1,4-diamine", "benzene-1,4-dicarboxylic acid (or its dichloride)", "–NHC₆H₄NHCOC₆H₄CO–"],
  ["nylon-6,10", "hexane-1,6-diamine", "decanedioic acid (or decanedioyl dichloride)", "–NH(CH₂)₆NHCO(CH₂)₈CO–"]
];

type ON2 = { a: number; b: number; p: number; q: number };

export const on2: Pattern<ON2> = {
  pick(rng) {
    return { a: rng.int(0, AA.length - 1), b: rng.int(0, AA.length - 1), p: rng.int(0, POLY.length - 1), q: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const A = AA[p.a];
    if (difficulty === "easy") {
      return {
        stem: `The amino acid ${A.name} has the side chain R = ${A.r}.`,
        parts: [
          hashChoice("a", "(a)", "Which is the zwitterion of this amino acid?", A.zw, [[A.low, "That is the form in acid: COO⁻ has gained H⁺."], [A.high, "That is the form in alkali: NH₃⁺ has lost H⁺."], [A.zw.replace("H₃N⁺", "H₂N").replace("COO⁻", "COOH"), "That is the uncharged form; in the solid and at the isoelectric point the zwitterion forms."]], `The zwitterion has NH₃⁺ and COO⁻: ${A.zw}.`),
          pickOne("b", "(b)", "What is a zwitterion?", "an ion with both a positive and a negative charge, overall neutral", [["an ion with an overall positive charge", "Its charges cancel."], ["a molecule with no charges", "It carries both charges."], ["a dipeptide", "A zwitterion is one molecule with both charges."]], "NH₃⁺ and COO⁻ on one molecule: overall neutral.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `The amino acid ${A.name} (R = ${A.r}) has a melting temperature above 200 °C.`,
        parts: [
          hashChoice("a", "(a)", `Which form of ${A.name} is present in a solution at ${p.q ? "low pH (acid)" : "high pH (alkali)"}?`, p.q ? A.low : A.high, [[A.zw, "That is the zwitterion, at the isoelectric point."], [p.q ? A.high : A.low, p.q ? "In acid the COO⁻ gains H⁺, giving the cation." : "In alkali the NH₃⁺ loses H⁺, giving the anion."], [A.zw.replace("H₃N⁺", "H₂N").replace("COO⁻", "COOH"), "Amino acids are charged in solution."]], p.q ? `In acid: ${A.low}.` : `In alkali: ${A.high}.`),
          explain("b", "(b)", "Explain why the melting temperature is high.", MP, 2, "Amino acids exist as zwitterions, so there are strong ionic attractions between them, which need a lot of energy to break.")
        ]
      };
    }
    const [poly, diamine, acid, unit] = POLY[p.p];
    const B = AA[p.b];
    return {
      stem: `This question is about condensation polymers and peptides.`,
      parts: [
        hashChoice("a", "(a)", `Which pair of monomers makes ${poly} (repeat unit ${unit})?`, `${diamine} and ${acid}`, POLY.filter((x) => x[0] !== poly && x[3] !== unit).map((x) => [`${x[1]} and ${x[2]}`, `That pair gives ${x[0]}.`] as [string, string]).concat([[`${diamine} only`, "A polyamide needs a diamine and a dicarboxylic acid."]]), `${poly}: ${diamine} + ${acid}, joined by amide links (water or HCl lost).`),
        pickOne("b", "(b)", `The dipeptide ${A.name}–${B.name} is boiled with excess aqueous sodium hydroxide. What form are the products in?`, "the sodium salts of the amino acids, with NH₂ and COO⁻ groups", [["the free amino acids with NH₃⁺ and COOH", "That is the form after acid hydrolysis."], ["zwitterions", "In excess alkali the NH₃⁺ is deprotonated and COOH becomes COO⁻."], ["the dipeptide doesn't react", "The amide (peptide) link hydrolyses on heating with alkali."]], "Alkaline hydrolysis breaks the peptide link; in excess OH⁻ each amino acid is present as H₂N–CHR–COO⁻ Na⁺.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ON3 · Diazonium salts and azo dyes
// ---------------------------------------------------------------------------

const STEPS = [
  { id: "nitro", text: "nitrate benzene with concentrated nitric and sulfuric acids (below 55 °C)" },
  { id: "reduce", text: "reduce nitrobenzene with tin and concentrated hydrochloric acid, then add sodium hydroxide" },
  { id: "diaz", text: "add sodium nitrite and hydrochloric acid to the phenylamine below 10 °C" },
  { id: "couple", text: "add the diazonium salt to phenol in sodium hydroxide solution" }
];
const ON3Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why is the diazotisation done below 10 °C?", "the diazonium ion decomposes above about 10 °C, releasing nitrogen", [["the reaction is very exothermic and would boil", "The issue is that the diazonium salt is unstable."], ["nitrous acid only forms above 10 °C", "HNO₂ forms in the cold; the product is unstable when warm."], ["to make the dye a brighter colour", "Low temperature keeps the diazonium ion from decomposing."]], "Benzenediazonium chloride decomposes to N₂ and phenol if it warms above about 10 °C."],
  ["Which reagents make the diazonium ion from phenylamine?", "sodium nitrite and hydrochloric acid (forming nitrous acid)", [["sodium nitrate and sulfuric acid", "Nitrite, not nitrate, is needed for nitrous acid."], ["tin and concentrated hydrochloric acid", "That reduces nitrobenzene to phenylamine."], ["concentrated nitric acid", "That would nitrate the ring."]], "NaNO₂ + HCl gives HNO₂, which converts ArNH₂ to ArN₂⁺."],
  ["What type of reaction is the coupling of a diazonium ion with phenol?", "electrophilic substitution", [["nucleophilic substitution", "The diazonium ion is an electrophile attacking the electron-rich ring."], ["electrophilic addition", "The ring stays aromatic: substitution."], ["condensation", "No small molecule is lost apart from H⁺."]], "The diazonium ion is a weak electrophile that substitutes onto the activated ring."],
  ["What is the colour of the precipitate formed when benzenediazonium chloride couples with phenol?", "yellow-orange", [["white", "Azo compounds are coloured."], ["deep blue", "Azo dyes are yellow, orange or red."], ["colourless", "The N=N linking two rings gives an extended delocalised system: coloured."]], "4-hydroxyazobenzene is a yellow-orange azo dye."],
  ["Why is the coupling carried out in alkaline solution?", "phenol forms the phenoxide ion, whose ring is more activated towards the electrophile", [["the diazonium ion is only stable in alkali", "It is made in acid; alkali activates phenol."], ["to neutralise the azo dye", "The alkali makes phenoxide, which reacts faster."], ["to keep the temperature low", "The alkali's role is to form phenoxide."]], "Phenoxide's O⁻ donates more electron density into the ring."]
];

type ON3 = { a: number; b: number };

export const on3: Pattern<ON3> = {
  pick(rng) {
    return { a: rng.int(0, ON3Q.length - 1), b: rng.int(0, ON3Q.length - 1) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => pickOne(id, label, ON3Q[i][0], ON3Q[i][1], ON3Q[i][2], ON3Q[i][3]);
    if (difficulty === "easy") return { stem: "Phenylamine is converted into an azo dye via a diazonium salt.", parts: [q("a", "(a)", p.b === 1 ? p.a : 1)] };
    if (difficulty === "medium") return { stem: "Benzenediazonium chloride is made from phenylamine and then coupled with phenol.", parts: [q("a", "(a)", p.a), q("b", "(b)", p.b)] };
    const order: OrderSpec = { type: "order", items: [STEPS[2], STEPS[0], STEPS[3], STEPS[1]], answer: STEPS.map((s) => s.id) };
    return {
      stem: "An azo dye is made from benzene in four steps.",
      parts: [
        { id: "a", label: "(a)", stem: "Put the steps in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }, markScheme: ["2 marks for: nitrate, reduce, diazotise below 10 °C, couple with phenol in alkali", "1 mark for at least two in the right place"], explanation: "Benzene → nitrobenzene → phenylamine → benzenediazonium chloride → azo dye." },
        q("b", "(b)", p.a)
      ]
    };
  }
};
