// Acyl chlorides, esters and polyesters (pattern catalogue: content/ial-chemistry/analysis/patterns/acyl-chlorides-and-esters.md).
// Spec 4J, Unit 4. Products are named (M-24 later); repeat units are chosen until drawing (M-9).
import type { QuestionContent } from "@/features/content/template";
import { calc, hashChoice, pickOne, plain, type Pattern } from "./common";
import { namePart } from "./organic-intro";

const ESTERS: Array<[string, string, string, string]> = [
  // ester, acid, alcohol, sodium salt
  ["ethyl ethanoate", "ethanoic acid", "ethanol", "sodium ethanoate"], ["methyl propanoate", "propanoic acid", "methanol", "sodium propanoate"],
  ["propyl ethanoate", "ethanoic acid", "propan-1-ol", "sodium ethanoate"], ["ethyl methanoate", "methanoic acid", "ethanol", "sodium methanoate"],
  ["methyl butanoate", "butanoic acid", "methanol", "sodium butanoate"], ["butyl ethanoate", "ethanoic acid", "butan-1-ol", "sodium ethanoate"],
  ["ethyl propanoate", "propanoic acid", "ethanol", "sodium propanoate"], ["ethyl butanoate", "butanoic acid", "ethanol", "sodium butanoate"],
  ["propyl propanoate", "propanoic acid", "propan-1-ol", "sodium propanoate"], ["methyl methanoate", "methanoic acid", "methanol", "sodium methanoate"],
  ["pentyl ethanoate", "ethanoic acid", "pentan-1-ol", "sodium ethanoate"], ["methyl benzoate", "benzoic acid", "methanol", "sodium benzoate"]
];
const AMIDES: Array<[string, string, string, string]> = [
  // acyl chloride, nitrogen compound, amide, acid with water
  ["ethanoyl chloride", "ammonia", "ethanamide", "ethanoic acid"], ["ethanoyl chloride", "methylamine", "N-methylethanamide", "ethanoic acid"],
  ["propanoyl chloride", "ethylamine", "N-ethylpropanamide", "propanoic acid"], ["butanoyl chloride", "methylamine", "N-methylbutanamide", "butanoic acid"],
  ["propanoyl chloride", "ammonia", "propanamide", "propanoic acid"], ["ethanoyl chloride", "ethylamine", "N-ethylethanamide", "ethanoic acid"]
];
const PROS: Array<[string, string, Array<[string, string]>]> = [
  ["Which is an advantage of making an ester from an acyl chloride rather than a carboxylic acid?", "the reaction goes to completion (it isn't reversible), so the yield is higher", [["acyl chlorides are cheap and safe to store", "They are expensive and react with moisture."], ["no hydrogen chloride is produced", "HCl is produced."], ["the reaction stops at equilibrium, so it is easy to control", "The acyl chloride reaction is not an equilibrium: it goes to completion."]]],
  ["Which is a disadvantage of using an acyl chloride to make an ester?", "acyl chlorides react vigorously with water and give off toxic, corrosive HCl fumes", [["the reaction is reversible, so the yield is low", "That is the carboxylic acid route."], ["the reaction is very slow at room temperature", "It is fast at room temperature."], ["an acid catalyst is needed", "No catalyst is needed."]]]
];

type AE1 = { e: number; a: number; q: number };

export const ae1: Pattern<AE1> = {
  pick(rng) {
    return { e: rng.int(0, ESTERS.length - 1), a: rng.int(0, AMIDES.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [ester, acid, alc, salt] = ESTERS[p.e];
    if (difficulty === "easy") {
      return {
        stem: `${ester[0].toUpperCase() + ester.slice(1)} is heated under reflux with dilute sulfuric acid.`,
        parts: [
          namePart("a", "(a)", "Name the carboxylic acid formed.", acid, `Acid hydrolysis splits the ester into ${acid} and ${alc}.`),
          namePart("b", "(b)", "Name the alcohol formed.", alc, `The alcohol part of ${ester} is ${alc}.`),
          p.q
            ? pickOne("c", "(c)", "Why is hydrolysis with aqueous sodium hydroxide often preferred?", "it goes to completion, because the acid is removed as its salt", [["it is faster because the ester dissolves in alkali", "The point is that the reaction isn't reversible in alkali."], ["it gives the free carboxylic acid directly", "It gives the salt; acidify to get the acid."], ["it doesn't need heating", "Both are heated under reflux."]], `In alkali the acid is turned into ${salt}, so the reaction can't reverse.`)
            : namePart("c", "(c)", "Name the organic salt formed if aqueous sodium hydroxide is used instead.", salt, `In alkali the acid is neutralised: ${salt} (and ${alc}). This hydrolysis goes to completion.`)
        ]
      };
    }
    const [acyl, nitro, amide, acidW] = AMIDES[p.a];
    if (difficulty === "medium") {
      return {
        stem: `${acyl[0].toUpperCase() + acyl.slice(1)} reacts with ${nitro}.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", amide, `The –Cl is replaced by the nitrogen group: ${amide}.`),
          pickOne("b", "(b)", `${acyl[0].toUpperCase() + acyl.slice(1)} is added to water. What is seen?`, "misty (steamy) fumes of hydrogen chloride", [["a white precipitate", "The products are soluble."], ["effervescence of carbon dioxide", "HCl is given off, not CO₂."], ["no visible change", "The reaction is vigorous, giving HCl fumes."]], `${acyl[0].toUpperCase() + acyl.slice(1)} + water → ${acidW} + HCl: steamy fumes.`)
        ]
      };
    }
    const [q, right, wrong] = PROS[p.q];
    return {
      stem: `${ester[0].toUpperCase() + ester.slice(1)} can be made from ${alc} and either ${acid} or its acyl chloride.`,
      parts: [pickOne("a", "(a)", q, right, wrong, p.q ? "Acyl chlorides are hazardous: they react with water in the air, releasing HCl." : "Acyl chlorides react completely at room temperature: no equilibrium."), namePart("b", "(b)", "Name the acyl chloride needed.", acid.replace(" acid", "").replace(/oic$/, "oyl") + " chloride", `The acyl chloride of ${acid}.`)]
    };
  }
};

// ---------------------------------------------------------------------------
// AE2 · Polyesters
// ---------------------------------------------------------------------------

const POLY: Array<{ m1: string; m2: string; unit: string; wrong: Array<[string, string]>; mr: number; name: string }> = [
  { m1: "ethane-1,2-diol", m2: "benzene-1,4-dicarboxylic acid", unit: "–OCH₂CH₂OOC–C₆H₄–CO–", wrong: [["–HOCH₂CH₂OOC–C₆H₄–COOH–", "The H and OH lost as water aren't in the repeat unit."], ["–OCH₂CH₂O–C₆H₄–", "The C=O groups of the acid stay in the polymer."], ["–CH₂CH₂–C₆H₄–", "The ester links must be shown."]], mr: 192, name: "PET" },
  { m1: "ethane-1,2-diol", m2: "hexanedioic acid", unit: "–OCH₂CH₂OOC(CH₂)₄CO–", wrong: [["–HOCH₂CH₂OOC(CH₂)₄COOH–", "The H and OH lost as water aren't in the repeat unit."], ["–OCH₂CH₂O(CH₂)₄–", "The C=O groups stay in the polymer."], ["–CH₂CH₂(CH₂)₄–", "The ester links must be shown."]], mr: 172, name: "a polyester" },
  { m1: "propane-1,3-diol", m2: "benzene-1,4-dicarboxylic acid", unit: "–O(CH₂)₃OOC–C₆H₄–CO–", wrong: [["–HO(CH₂)₃OOC–C₆H₄–COOH–", "The H and OH lost as water aren't in the repeat unit."], ["–O(CH₂)₃O–C₆H₄–", "The C=O groups stay in the polymer."], ["–(CH₂)₃–C₆H₄–", "The ester links must be shown."]], mr: 206, name: "a polyester" },
  { m1: "butane-1,4-diol", m2: "butanedioic acid", unit: "–O(CH₂)₄OOC(CH₂)₂CO–", wrong: [["–HO(CH₂)₄OOC(CH₂)₂COOH–", "The H and OH lost as water aren't in the repeat unit."], ["–O(CH₂)₄O(CH₂)₂–", "The C=O groups stay in the polymer."], ["–(CH₂)₄(CH₂)₂–", "The ester links must be shown."]], mr: 172, name: "a polyester" },
  { m1: "2-hydroxypropanoic acid (lactic acid)", m2: "", unit: "–OCH(CH₃)CO–", wrong: [["–HOCH(CH₃)COOH–", "Water is lost between molecules."], ["–CH(CH₃)CO–", "The ester oxygen is part of the chain."], ["–OCH₂CH₂CO–", "Lactic acid has CH(CH₃), not CH₂CH₂."]], mr: 72, name: "poly(lactic acid)" }
];

type AE2 = { m: number; n: number; q: number };

export const ae2: Pattern<AE2> = {
  pick(rng) {
    return { m: rng.int(0, POLY.length - 1), n: rng.pick([150, 200, 250, 300, 400, 500, 750, 1000]), q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const P = POLY[p.m];
    const mons = P.m2 ? `${P.m1} and ${P.m2}` : P.m1;
    if (difficulty === "easy") {
      return {
        stem: `${P.name === "PET" || P.name === "poly(lactic acid)" ? `${P.name} is` : "A polyester is"} made from ${mons}.`,
        parts: [
          pickOne("a", "(a)", "What type of polymerisation is this?", "condensation", [["addition", "Addition polymers form from C=C monomers with nothing lost."], ["hydrolysis", "Hydrolysis breaks the polymer down."], ["substitution", "Ester links form with loss of a small molecule."]], "Ester links form with loss of water: condensation polymerisation."),
          pickOne("b", "(b)", ["Which small molecule is lost as each ester link forms?", "What type of reaction breaks the polyester down when it biodegrades?", "If a diacyl chloride were used instead of the dicarboxylic acid, which small molecule would be lost?"][p.q], ["water", "hydrolysis", "hydrogen chloride"][p.q], [[["hydrogen chloride", "That is with an acyl chloride."], ["carbon dioxide", "C–O–H + H–O gives water."], ["ammonia", "That would be from an amine."]], [["oxidation", "Ester links are broken by water."], ["addition", "Polymers break down by hydrolysis of the ester links."], ["combustion", "Biodegradation is by hydrolysis."]], [["water", "With an acyl chloride, H from the OH joins Cl."], ["chlorine", "HCl is lost."], ["carbon dioxide", "HCl is lost."]]][p.q] as Array<[string, string]>, ["–COOH + HO– → –COO– + H₂O.", "The ester links are hydrolysed (by water, acid or alkali).", "–COCl + HO– → –COO– + HCl."][p.q])
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${P.name === "PET" || P.name === "poly(lactic acid)" ? `${P.name} is` : "A polyester is"} made from ${mons}.`,
        parts: [hashChoice("a", "(a)", "Which is the repeat unit?", P.unit, P.wrong, `Remove H from each –OH and OH from each –COOH, and join with ester links: ${P.unit}.`)]
      };
    }
    const M = P.mr * p.n;
    return {
      stem: `The repeat unit of ${P.name === "PET" || P.name === "poly(lactic acid)" ? P.name : "a polyester made from " + mons} is ${P.unit} (\\(M_r\\) = ${P.mr}).`,
      parts: [
        calc("a", "(a)", `A polymer chain has a relative molecular mass of ${M}. How many repeat units does it contain? Ignore the end groups.`, { label: "Number:", answer: plain(p.n), errors: [] }, 1, [`B1 ${M} ÷ ${P.mr} = ${p.n}`], `${M} ÷ ${P.mr} = ${p.n} repeat units.`),
        pickOne("b", "(b)", "Why are polyesters more biodegradable than poly(alkene)s?", "the polar ester links can be hydrolysed, but the C–C and C–H bonds of poly(alkene)s are non-polar and unreactive", [["polyesters have weaker C–C bonds", "The ester link is the difference."], ["polyesters dissolve in water", "They are hydrolysed slowly; they don't simply dissolve."], ["poly(alkene)s contain C=C double bonds", "Poly(alkene)s are saturated."]], "Ester links are attacked by water (hydrolysis); poly(alkene) chains have only unreactive non-polar bonds.")
      ]
    };
  }
};
