// Halogenoalkanes (pattern catalogue: content/ial-chemistry/analysis/patterns/halogenoalkanes.md).
// Spec 2J, Unit 2. Drawn mechanisms are asked as features to select (drawing answers: M-9).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { calc, pickOne, plain, slug, type Pattern } from "./common";
import { namePart } from "./organic-intro";

type Hal = { name: string; f: string; cls: "primary" | "secondary" | "tertiary" };
const HALS: Hal[] = [
  { name: "1-bromobutane", f: "CH₃CH₂CH₂CH₂Br", cls: "primary" }, { name: "2-bromobutane", f: "CH₃CH₂CHBrCH₃", cls: "secondary" },
  { name: "2-bromo-2-methylpropane", f: "(CH₃)₃CBr", cls: "tertiary" }, { name: "1-bromo-2-methylpropane", f: "(CH₃)₂CHCH₂Br", cls: "primary" },
  { name: "1-chloropropane", f: "CH₃CH₂CH₂Cl", cls: "primary" }, { name: "2-chloropropane", f: "CH₃CHClCH₃", cls: "secondary" },
  { name: "2-iodo-2-methylbutane", f: "CH₃CH₂C(CH₃)₂I", cls: "tertiary" }, { name: "3-chloropentane", f: "CH₃CH₂CHClCH₂CH₃", cls: "secondary" },
  { name: "chloroethane", f: "CH₃CH₂Cl", cls: "primary" }, { name: "2-chloro-2-methylpropane", f: "(CH₃)₃CCl", cls: "tertiary" },
  { name: "1-iodopentane", f: "CH₃(CH₂)₄I", cls: "primary" }, { name: "2-bromopentane", f: "CH₃CH₂CH₂CHBrCH₃", cls: "secondary" }
];
const CLASSES = ["primary", "secondary", "tertiary"];
// formula, isomers, [primary, secondary, tertiary]
const ISOMERS: Array<[string, number, [number, number, number]]> = [["C₄H₉Br", 4, [2, 1, 1]], ["C₃H₇Cl", 2, [1, 1, 0]], ["C₅H₁₁Br", 8, [4, 3, 1]], ["C₄H₉Cl", 4, [2, 1, 1]], ["C₃H₇Br", 2, [1, 1, 0]], ["C₄H₉I", 4, [2, 1, 1]], ["C₅H₁₁Cl", 8, [4, 3, 1]]];
const REACT: Array<[string, string, Array<[string, string]>, string]> = [
  ["Which reacts fastest with water (hydrolysis)?", "1-iodobutane", [["1-chlorobutane", "C–Cl is the strongest of these bonds."], ["1-bromobutane", "C–Br is stronger than C–I."], ["1-fluorobutane", "C–F is the strongest: it hardly reacts."]], "C–I has the lowest bond enthalpy, so it breaks most easily."],
  ["Which gives a precipitate fastest with silver nitrate in ethanol?", "2-iodo-2-methylpropane", [["2-chloro-2-methylpropane", "C–Cl is stronger than C–I."], ["2-bromo-2-methylpropane", "C–Br is stronger than C–I."], ["2-fluoro-2-methylpropane", "C–F barely breaks."]], "The weakest carbon–halogen bond (C–I) breaks fastest to release halide ions."],
  ["Which of these bromoalkanes is hydrolysed fastest by water?", "2-bromo-2-methylpropane", [["1-bromobutane", "Primary halogenoalkanes are hydrolysed slowest (SN2)."], ["2-bromobutane", "Secondary are slower than tertiary."], ["bromomethane", "Methyl halides react by SN2, slowly with water."]], "Tertiary halogenoalkanes react fastest: they form a stable tertiary carbocation (SN1)."]
];
const WHY_FAST: Array<[string, Array<[string, string]>, string]> = [
  ["the C–I bond has the lowest bond enthalpy, so it breaks most easily", [["the C–I bond is the most polar", "C–I is the least polar; bond strength matters more than polarity."], ["iodine is the most electronegative halogen", "Iodine is the least electronegative."], ["iodide ions are the best nucleophiles", "The halogen leaves; it isn't the nucleophile."]], "Rate is decided by bond enthalpy: C–I (about 240 kJ mol⁻¹) is weakest, C–F strongest."]
];

type HA1 = { a: number; b: number; i: number; r: number; c: number };

export const ha1: Pattern<HA1> = {
  pick(rng) {
    return { a: rng.int(0, HALS.length - 1), b: rng.int(0, HALS.length - 1), i: rng.int(0, ISOMERS.length - 1), r: rng.int(0, REACT.length - 1), c: rng.int(0, 2) };
  },
  accept(p, difficulty) {
    return difficulty !== "easy" || p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const A = HALS[p.a];
      const B = HALS[p.b];
      return {
        stem: "This question is about halogenoalkanes.",
        parts: [
          pickOne("a", "(a)", `Classify ${A.f}.`, A.cls, CLASSES.filter((c) => c !== A.cls).map((c) => [c, "Count the carbon atoms bonded to the carbon that carries the halogen: one is primary, two secondary, three tertiary."] as [string, string]), `The carbon bonded to the halogen in ${A.f} is attached to ${A.cls === "primary" ? "one other carbon" : A.cls === "secondary" ? "two other carbons" : "three other carbons"}: ${A.cls}.`),
          namePart("b", "(b)", `Name ${B.f}.`, B.name, `${B.f} is ${B.name}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const [f, n, t] = ISOMERS[p.i];
      return {
        stem: `Consider the structural isomers with the molecular formula ${f}.`,
        parts: [
          calc("a", "(a)", "How many structural isomers are there?", { label: "Number:", answer: plain(n), errors: [] }, 1, [`B1 ${n}`], `Draw each carbon chain, then each position for the halogen: ${n} isomers.`),
          calc("b", "(b)", `How many of them are ${CLASSES[p.c]}?`, { label: "Number:", answer: plain(t[p.c]), errors: [] }, 1, [`B1 ${t[p.c]}`], `Classify each isomer by the number of carbons bonded to the C–X carbon (one: primary, two: secondary, three: tertiary): ${t[0]} primary, ${t[1]} secondary, ${t[2]} tertiary.`)
        ]
      };
    }
    const [q, right, wrong, why] = REACT[p.r];
    const [w, ww, wwhy] = WHY_FAST[0];
    return {
      stem: "Halogenoalkanes react at different rates.",
      parts: [pickOne("a", "(a)", q, right, wrong, why), p.r < 2 ? pickOne("b", "(b)", "Why does the iodoalkane react fastest?", w, ww, wwhy) : pickOne("b", "(b)", "Why does the tertiary halogenoalkane react fastest?", "it forms a tertiary carbocation, stabilised by the three alkyl groups", [["it has the most polar C–Br bond", "The bonds are all C–Br; carbocation stability decides."], ["the nucleophile can reach the carbon most easily", "Tertiary carbons are crowded; they react via a carbocation."], ["it has the weakest C–Br bond because it is tertiary", "Carbocation stability is the reason."]], "Tertiary halogenoalkanes react by SN1: the tertiary carbocation is stabilised by the electron-releasing alkyl groups.")]
    };
  }
};

// ---------------------------------------------------------------------------
// HA2 · Nucleophilic substitution
// ---------------------------------------------------------------------------

const REAGENTS = ["aqueous sodium hydroxide, heated under reflux", "potassium cyanide in ethanol, heated under reflux", "excess ammonia in ethanol, heated in a sealed tube", "potassium hydroxide in ethanol, heated"];
const SUBS: Array<{ hal: string; alcohol: string; nitrile: string; amine: string; amineAlt: string[] }> = [
  { hal: "bromoethane", alcohol: "ethanol", nitrile: "propanenitrile", amine: "ethylamine", amineAlt: ["ethanamine"] },
  { hal: "1-bromopropane", alcohol: "propan-1-ol", nitrile: "butanenitrile", amine: "propylamine", amineAlt: ["propan-1-amine", "1-propylamine"] },
  { hal: "1-chlorobutane", alcohol: "butan-1-ol", nitrile: "pentanenitrile", amine: "butylamine", amineAlt: ["butan-1-amine", "1-butylamine"] },
  { hal: "chloromethane", alcohol: "methanol", nitrile: "ethanenitrile", amine: "methylamine", amineAlt: ["methanamine"] },
  { hal: "1-iodopentane", alcohol: "pentan-1-ol", nitrile: "hexanenitrile", amine: "pentylamine", amineAlt: ["pentan-1-amine", "1-pentylamine"] },
  { hal: "2-bromopropane", alcohol: "propan-2-ol", nitrile: "2-methylpropanenitrile", amine: "isopropylamine", amineAlt: ["propan-2-amine", "2-propylamine"] }
];
const SN2_OPTS = ["a curly arrow from a lone pair on OH⁻ to the δ+ carbon", "a curly arrow from the C–Br bond to the bromine", "a transition state with the OH and Br partly bonded to the carbon", "a carbocation intermediate", "a curly arrow from the bromine to the hydroxide ion", "OH⁻ attacking the δ− bromine atom"];
const SN1_OPTS = ["the C–Br bond breaks first, the arrow going to the bromine", "a tertiary carbocation intermediate", "a curly arrow from a lone pair on OH⁻ to the positive carbon", "a transition state with five groups around the carbon", "OH⁻ attacking the δ− bromine atom", "a curly arrow from the carbon to the bromide ion"];

type HA2 = { s: number; v: number; tert: number };

export const ha2: Pattern<HA2> = {
  pick(rng) {
    return { s: rng.int(0, SUBS.length - 1), v: rng.int(0, 2), tert: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const S = SUBS[p.s];
    if (difficulty === "easy") {
      return {
        stem: `${S.hal[0].toUpperCase() + S.hal.slice(1)} is converted into an alcohol.`,
        parts: [
          pickOne("a", "(a)", "Which reagent and conditions are used?", REAGENTS[0], REAGENTS.slice(1).map((r) => [r, r.includes("cyanide") ? "That gives a nitrile." : r.includes("ammonia") ? "That gives an amine." : "Ethanolic hydroxide favours elimination to an alkene."] as [string, string]), "Aqueous NaOH (or KOH), heated under reflux: OH⁻ substitutes for the halogen."),
          namePart("b", "(b)", "Name the alcohol formed.", S.alcohol, `The OH replaces the halogen on the same carbon: ${S.alcohol}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const third: QuestionPart = p.v === 0
        ? namePart("c", "(c)", `${S.hal[0].toUpperCase() + S.hal.slice(1)} is heated under reflux with potassium cyanide in ethanol. Name the organic product.`, S.nitrile, `CN⁻ substitutes for the halogen, adding a carbon: ${S.nitrile}.`)
        : p.v === 1
          ? namePart("c", "(c)", "Name the amine formed.", S.amine, `NH₂ replaces the halogen: ${S.amine}.`, S.amineAlt)
          : pickOne("c", "(c)", "What type of reaction is this?", "nucleophilic substitution", [["electrophilic addition", "That is for alkenes."], ["elimination", "Elimination gives an alkene."], ["free radical substitution", "That is alkanes with halogens in UV."]], "Ammonia is a nucleophile (lone pair) that replaces the halogen.");
      return {
        stem: `${S.hal[0].toUpperCase() + S.hal.slice(1)} is heated with ammonia in ethanol to make an amine.`,
        parts: [
          pickOne("a", "(a)", "Why is excess ammonia used?", "to reduce further substitution, which would give secondary and tertiary amines", [["to make the reaction faster", "The excess limits further reaction of the amine."], ["because ammonia is a catalyst", "Ammonia is a reactant."], ["to neutralise the acid formed", "The main reason is to stop the amine reacting further."]], "The amine product is also a nucleophile; excess ammonia makes it more likely the halogenoalkane meets NH₃ instead."),
          pickOne("b", "(b)", "Why is the mixture heated in a sealed tube?", "ammonia is a gas (volatile) and would escape", [["to keep out oxygen", "The point is to keep the volatile ammonia in."], ["to increase the yield of alkene", "No alkene is wanted."], ["to stop the amine reacting with water", "The tube keeps ammonia from escaping."]], "Ammonia boils at −33 °C; a sealed tube keeps it in contact with the halogenoalkane."),
          third
        ]
      };
    }
    const tert = p.tert === 1;
    const opts = tert ? SN1_OPTS : SN2_OPTS;
    const right = opts.slice(0, 3);
    const select: SelectSpec = { type: "select", options: opts.map((o) => ({ id: slug(o.replace(/⁻/g, "-").replace(/δ\+/g, "dplus").replace(/δ−/g, "dminus")), text: o })), answers: right.map((o) => slug(o.replace(/⁻/g, "-").replace(/δ\+/g, "dplus").replace(/δ−/g, "dminus"))) };
    const name = tert ? "2-bromo-2-methylpropane" : "1-bromobutane";
    return {
      stem: `${name[0].toUpperCase() + name.slice(1)} reacts with aqueous hydroxide ions by an ${tert ? "SN1" : "SN2"} mechanism.`,
      parts: [
        { id: "a", label: "(a)", stem: "Select every feature of a correct mechanism.", boxes: [{ id: "s", label: "Features:", answer: select }], rule: { kind: "regions", box: "s", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] }, markScheme: [`3 marks for: ${right.join("; ")} (score = right ticks − wrong ticks)`, "2 marks for a score of 2, 1 mark for 1"], explanation: tert ? "SN1: the C–Br bond breaks heterolytically to give a tertiary carbocation and Br⁻; then a lone pair on OH⁻ attacks the carbocation." : "SN2: a lone pair on OH⁻ attacks the δ+ carbon as the C–Br bond breaks, through a transition state; Br⁻ leaves." },
        pickOne("b", "(b)", "What is a nucleophile?", "a species that donates a pair of electrons to form a covalent bond", [["a species that accepts a pair of electrons", "That is an electrophile."], ["a species with an unpaired electron", "That is a free radical."], ["a positive ion that attacks a lone pair", "Nucleophiles are electron-pair donors, often negative."]], "A nucleophile is an electron-pair donor: it attacks a δ+ carbon.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// HA3 · Elimination
// ---------------------------------------------------------------------------

const ELIM: Array<{ hal: string; structural: number; total: number; alcohol: string; alkenes: string }> = [
  { hal: "2-bromobutane", structural: 2, total: 3, alcohol: "butan-2-ol", alkenes: "but-1-ene, and E- and Z-but-2-ene" },
  { hal: "2-bromopentane", structural: 2, total: 3, alcohol: "pentan-2-ol", alkenes: "pent-1-ene, and E- and Z-pent-2-ene" },
  { hal: "3-bromopentane", structural: 1, total: 2, alcohol: "pentan-3-ol", alkenes: "E- and Z-pent-2-ene" },
  { hal: "2-bromopropane", structural: 1, total: 1, alcohol: "propan-2-ol", alkenes: "propene only" },
  { hal: "1-bromobutane", structural: 1, total: 1, alcohol: "butan-1-ol", alkenes: "but-1-ene only" },
  { hal: "2-bromo-2-methylbutane", structural: 2, total: 2, alcohol: "2-methylbutan-2-ol", alkenes: "2-methylbut-1-ene and 2-methylbut-2-ene (neither has E/Z isomers)" },
  { hal: "2-chloro-2-methylpropane", structural: 1, total: 1, alcohol: "2-methylpropan-2-ol", alkenes: "methylpropene only" },
  { hal: "2-chlorobutane", structural: 2, total: 3, alcohol: "butan-2-ol", alkenes: "but-1-ene, and E- and Z-but-2-ene" }
];
const ELIM_EXTRA: QuestionPart[] = [
  pickOne("b", "(b)", "What is the role of the hydroxide ion in elimination?", "a base: it removes an H⁺ from the carbon next to the C–X carbon", [["a nucleophile: it bonds to the carbon", "That is substitution."], ["an electrophile", "Hydroxide donates electrons."], ["a catalyst", "It is used up."]], "In elimination OH⁻ acts as a base, removing H⁺ to form a C=C bond and water."),
  pickOne("b", "(b)", "Which conditions favour substitution rather than elimination?", "aqueous solvent and a lower temperature", [["ethanol as solvent and a high temperature", "These favour elimination."], ["concentrated sulfuric acid", "That dehydrates alcohols."], ["UV light", "UV is for free radical reactions."]], "Water as solvent (OH⁻ as nucleophile), warm: substitution. Ethanol and hot: elimination."),
  pickOne("b", "(b)", "Besides the alkene, what are the other products of elimination with potassium hydroxide?", "water and potassium bromide (halide)", [["hydrogen and potassium oxide", "OH⁻ takes H⁺ to form water."], ["an alcohol only", "The alcohol comes from substitution."], ["carbon dioxide and water", "No combustion happens."]], "RX + KOH → alkene + H₂O + KX.")
];

type HA3 = { e: number; x: number };

export const ha3: Pattern<HA3> = {
  pick(rng) {
    return { e: rng.int(0, ELIM.length - 1), x: rng.int(0, ELIM_EXTRA.length - 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "hard" || ELIM[p.e].total > 1;
  },
  build(p, difficulty): QuestionContent {
    const E = ELIM[p.e];
    if (difficulty === "easy") {
      return {
        stem: `${E.hal[0].toUpperCase() + E.hal.slice(1)} is converted into an alkene.`,
        parts: [pickOne("a", "(a)", "Which conditions are used?", REAGENTS[3], [[REAGENTS[0], "Aqueous hydroxide favours substitution to an alcohol."], [REAGENTS[1], "Cyanide gives a nitrile."], [REAGENTS[2], "Ammonia gives an amine."]], "Potassium hydroxide dissolved in ethanol, heated: elimination."), ELIM_EXTRA[p.x]]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${E.hal[0].toUpperCase() + E.hal.slice(1)} is heated with potassium hydroxide in ethanol.`,
        parts: [calc("a", "(a)", "How many structurally different alkenes can form? (Don't count E/Z isomers separately.)", { label: "Number:", answer: plain(E.structural), errors: [] }, 1, [`B1 ${E.structural}`], `The H can be removed from any carbon next to the C–X carbon: ${E.alkenes}.`), ELIM_EXTRA[p.x]]
      };
    }
    return {
      stem: `${E.hal[0].toUpperCase() + E.hal.slice(1)} is heated with potassium hydroxide. Depending on the conditions, it can undergo substitution or elimination.`,
      parts: [
        calc("a", "(a)", "How many different alkenes can form, counting E/Z isomers separately?", { label: "Number:", answer: plain(E.total), errors: E.total !== E.structural ? [{ match: plain(E.structural), feedback: "Count E and Z isomers separately." }] : [] }, 1, [`B1 ${E.total}`], `${E.alkenes}: ${E.total} alkenes.`),
        namePart("b", "(b)", "Name the substitution product.", E.alcohol, `OH replaces the halogen: ${E.alcohol}.`),
        pickOne("c", "(c)", "What type of isomerism do the alkenes show between them?", E.total > E.structural ? "both structural and E/Z (geometric) isomerism" : "structural isomerism only", [[E.total > E.structural ? "structural isomerism only" : "both structural and E/Z (geometric) isomerism", `The alkenes are ${E.alkenes}.`], ["optical isomerism only", "Optical isomerism needs a chiral centre, not a C=C."]], `The alkenes are ${E.alkenes}.`)
      ]
    };
  }
};
