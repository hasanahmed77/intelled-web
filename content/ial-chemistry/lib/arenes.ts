// Arenes: benzene's structure, electrophilic substitution, phenol (pattern catalogue: content/ial-chemistry/analysis/patterns/arenes.md).
// Spec 5F, Unit 5. Curly-arrow mechanisms wait for M-9: steps are chosen or selected.
import type { QuestionContent } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { calc, explain, fmt, hashChoice, pickOne, plain, type Pattern, type Point } from "./common";
import { equationPart, type Rx } from "./equations";
import { namePart } from "./organic-intro";

const neg = (v: number) => (v < 0 ? "−" : "") + Math.abs(v);
const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};

// ---------------------------------------------------------------------------
// AR1 · Structure of benzene
// ---------------------------------------------------------------------------

const EVIDENCE = [
  "all the carbon–carbon bonds are the same length",
  "the enthalpy change of hydrogenation is much less exothermic than three times that of cyclohexene",
  "benzene reacts by substitution rather than addition",
  "only one isomer of 1,2-dibromobenzene exists"
];
const NOT_EVIDENCE = ["all the C–H bonds are the same length", "benzene is a liquid at room temperature", "benzene burns with a smoky flame", "benzene is insoluble in water"];
const DELOC: Point[] = [
  { id: "expect", text: "A structure with three C=C double bonds would give three times the cyclohexene value", accept: [["three times|3 times|triple*|times three|times 3|x 3|multiplied by 3|multiplied by three|3 x|three x|3x"], ["three|3", "cyclohexene"]] },
  { id: "less", text: "The actual value is less exothermic, so benzene is more stable than expected", accept: [["less exothermic|less negative|smaller|lower|less energy released|less heat", "actual|benzene|real|measured|-208|−208|208"], ["benzene", "more stable|stabilit*|stabilised|lower in energy"]], reject: [["more exothermic|more negative|more bonds"], ["cyclohexene is more stable|cyclohexene is stabilised|kekule structure is more stable|kekulé structure is more stable|benzene is less stable|benzene is unstable|benzene is less stabilised"]] },
  { id: "deloc", text: "because the p electrons are delocalised in a ring above and below the plane", accept: [["delocali*|delocalized|delocalised"]] }
];

type AR1 = { e: number; n: number; a: number; b: number };

export const ar1: Pattern<AR1> = {
  pick(rng) {
    return { e: rng.int(0, 1), n: rng.int(0, 3), a: rng.pick([-118, -119, -120, -121]), b: rng.pick([-205, -206, -207, -208, -210]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      return {
        stem: "Benzene, C₆H₆, has a delocalised structure.",
        parts: [
          pickOne("a", "(a)", "How do the p orbitals of the carbon atoms overlap?", "sideways, forming a ring of delocalised electrons above and below the plane of the ring", [["end-on, forming σ bonds between the carbons", "σ bonds come from end-on overlap; the delocalised system is from p orbitals overlapping sideways."], ["sideways, in three separate pairs forming three C=C bonds", "That is the Kekulé model."], ["they don't overlap; each carbon keeps its p electron", "The p electrons are shared around the ring."]], "Each carbon's p orbital overlaps sideways with both neighbours, giving a delocalised π system above and below the ring."),
          calc("b", "(b)", "How many electrons are in the delocalised system of benzene?", { label: "Electrons:", answer: plain(6), errors: [{ match: plain(3), feedback: "One electron from each of the six carbons." }, { match: plain(12), feedback: "Each carbon gives one p electron." }] }, 1, ["B1 6"], "One p electron from each of six carbon atoms: 6.")
        ]
      };
    }
    if (difficulty === "medium") {
      const select: SelectSpec = { type: "select", options: [...EVIDENCE.map((t, i) => ({ id: `e${i}`, text: t })), ...NOT_EVIDENCE.filter((_, i) => i !== p.n).map((t, i) => ({ id: `n${i}`, text: t }))], answers: EVIDENCE.map((_, i) => `e${i}`) };
      return {
        stem: "Kekulé proposed that benzene has three C=C and three C–C bonds.",
        parts: [
          { id: "a", label: "(a)", stem: "Select every piece of evidence that benzene does not have the Kekulé structure.", boxes: [{ id: "s", label: "Evidence:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: [`2 marks for: ${EVIDENCE.join("; ")} (score = right ticks − wrong ticks)`, "1 mark for a score of 3"], explanation: `${EVIDENCE.join("; ")}. The C–H bonds are the same length in either model.` },
          p.e
            ? calc("b", "(b)", "If benzene had the Kekulé structure, how many different 1,2-dibromobenzenes would exist?", { label: "Isomers:", answer: plain(2), errors: [{ match: plain(1), feedback: "In the Kekulé model the two Br could be joined by C=C or by C–C." }] }, 1, ["B1 2"], "With alternating bonds, the C between the two Br atoms could be a C=C or a C–C: two isomers. Only one exists.")
            : hashChoice("b", "(b)", "How does the length of the carbon–carbon bonds in benzene compare with C–C and C=C bonds?", "all the same, between the lengths of C–C and C=C", [["three are the length of C–C and three of C=C", "That is what Kekulé's model predicts; X-ray data show all six are equal."], ["all the same as C=C", "They are longer than C=C."], ["all the same as C–C", "They are shorter than C–C."]], "X-ray diffraction shows six equal bonds, intermediate between single and double.")
        ]
      };
    }
    return {
      stem: `The enthalpy change of hydrogenation of cyclohexene is ${neg(p.a)} kJ mol\\(^{-1}\\). For benzene it is ${neg(p.b)} kJ mol\\(^{-1}\\).`,
      parts: [
        calc("a", "(a)", "Calculate how much more stable benzene is than the Kekulé structure (three C=C bonds) predicts, in kJ mol\\(^{-1}\\).", { label: "Stabilisation / kJ mol\\(^{-1}\\):", answer: plain(p.b - 3 * p.a), errors: [{ match: plain(p.b - p.a), feedback: "The Kekulé structure has three C=C bonds: use 3 × the cyclohexene value." }] }, 1, [`B1 ${p.b - 3 * p.a}`], `3 × ${neg(p.a)} = ${neg(3 * p.a)}; ${neg(p.b)} − (${neg(3 * p.a)}) = ${p.b - 3 * p.a} kJ mol⁻¹ less exothermic.`),
        explain("b", "(b)", "Explain what these values show about the structure and stability of benzene.", DELOC, 3, `A structure with three C=C double bonds would give three times the cyclohexene value, ${neg(3 * p.a)} kJ mol⁻¹. The actual value is less exothermic, so benzene is more stable than expected. This is because the p electrons are delocalised around the ring.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR2 · Electrophilic substitution
// ---------------------------------------------------------------------------

const SUBS: Array<{ name: string; reagent: string; electrophile: string; formation: Rx; ftext: string; product: string; mrP: number }> = [
  { name: "nitration", reagent: "concentrated nitric acid and concentrated sulfuric acid, below 55 °C", electrophile: "NO₂⁺", formation: { words: "", left: [[1, "HNO3", "l"], [2, "H2SO4", "l"]], right: [[1, "NO2+", "aq"], [2, "HSO4-", "aq"], [1, "H3O+", "aq"]] }, ftext: "HNO₃ + 2H₂SO₄ → NO₂⁺ + 2HSO₄⁻ + H₃O⁺", product: "nitrobenzene", mrP: 123 },
  { name: "bromination", reagent: "bromine with an iron(III) bromide (or iron) halogen carrier", electrophile: "Br⁺", formation: { words: "", left: [[1, "Br2", "l"], [1, "FeBr3", "s"]], right: [[1, "Br+", "aq"], [1, "FeBr4-", "aq"]] }, ftext: "Br₂ + FeBr₃ → Br⁺ + FeBr₄⁻", product: "bromobenzene", mrP: 157 },
  { name: "acylation", reagent: "ethanoyl chloride with aluminium chloride, under dry conditions", electrophile: "CH₃CO⁺", formation: { words: "", left: [[1, "CH3COCl", "l"], [1, "AlCl3", "s"]], right: [[1, "CH3CO+", "aq"], [1, "AlCl4-", "aq"]] }, ftext: "CH₃COCl + AlCl₃ → CH₃CO⁺ + AlCl₄⁻", product: "phenylethanone", mrP: 120 },
  { name: "alkylation", reagent: "chloroethane with aluminium chloride, under dry conditions", electrophile: "CH₃CH₂⁺", formation: { words: "", left: [[1, "CH3CH2Cl", "l"], [1, "AlCl3", "s"]], right: [[1, "CH3CH2+", "aq"], [1, "AlCl4-", "aq"]] }, ftext: "CH₃CH₂Cl + AlCl₃ → CH₃CH₂⁺ + AlCl₄⁻", product: "ethylbenzene", mrP: 106 },
  { name: "chlorination", reagent: "chlorine with an aluminium chloride (or iron(III) chloride) halogen carrier", electrophile: "Cl⁺", formation: { words: "", left: [[1, "Cl2", "g"], [1, "AlCl3", "s"]], right: [[1, "Cl+", "aq"], [1, "AlCl4-", "aq"]] }, ftext: "Cl₂ + AlCl₃ → Cl⁺ + AlCl₄⁻", product: "chlorobenzene", mrP: 112.5 }
];
const MECH_STEPS = [
  "the delocalised electrons attack the electrophile",
  "an intermediate forms in which the delocalised ring is broken (a positive horseshoe over five carbons)",
  "a C–H bond breaks, releasing H⁺",
  "the delocalised ring is restored"
];

type AR2 = { s: number; m: number; y: number };

export const ar2: Pattern<AR2> = {
  pick(rng) {
    return { s: rng.int(0, SUBS.length - 1), m: rng.int(30, 90) / 10, y: rng.int(55, 85) };
  },
  build(p, difficulty): QuestionContent {
    const X = SUBS[p.s];
    if (difficulty === "easy") {
      return {
        stem: `Benzene undergoes ${X.name} to form ${X.product}.`,
        parts: [
          pickOne("a", "(a)", "Which reagents and conditions are used?", X.reagent, SUBS.filter((y) => y !== X).slice(0, 3).map((y) => [y.reagent, `Those give ${y.product}.`] as [string, string]), `${X.name[0].toUpperCase() + X.name.slice(1)}: ${X.reagent}.`),
          pickOne("b", "(b)", "What type of reaction is this?", "electrophilic substitution", [["electrophilic addition", "Addition would destroy the stable delocalised ring."], ["nucleophilic substitution", "The attacking species is an electrophile, attracted to the electron-rich ring."], ["free radical substitution", "No radicals or UV light are involved."]], "An electrophile replaces an H atom, keeping the delocalised ring.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `In the ${X.name} of benzene (${X.reagent}), an electrophile is formed first.`,
        parts: [
          hashChoice("a", "(a)", "What is the electrophile?", X.electrophile, SUBS.filter((y) => y !== X).slice(0, 3).map((y) => [y.electrophile, `That is the electrophile in ${y.name}.`] as [string, string]), `The electrophile is ${X.electrophile}.`),
          equationPart("b", "(b)", "Write an equation for the formation of the electrophile. State symbols are not required.", X.formation, false, `${X.ftext}.${X.name === "nitration" ? "" : " The catalyst is regenerated when AlCl₄⁻ (or FeBr₄⁻) takes the H⁺ released."}`)
        ]
      };
    }
    const nB = p.m / 78;
    const mP = (nB * X.mrP * p.y) / 100;
    const items = MECH_STEPS.map((t, i) => ({ id: `m${i}`, text: t }));
    return {
      stem: `${p.m.toFixed(1)} g of benzene (\\(M_r\\) = 78.0) undergoes ${X.name} to give ${X.product} (\\(M_r\\) = ${X.mrP}).`,
      parts: [
        { id: "a", label: "(a)", stem: "Put the stages of the mechanism in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: { type: "order", items: [items[2], items[0], items[3], items[1]], answer: items.map((x) => x.id) } }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }, markScheme: ["2 marks for: attack on the electrophile, intermediate, C–H breaks, ring restored", "1 mark for at least two in the right place"], explanation: `The ring's delocalised electrons attack ${X.electrophile}; the intermediate has a broken ring; loss of H⁺ restores it.` },
        calc("b", "(b)", `The percentage yield is ${p.y}%. Calculate the mass of ${X.product} obtained, in g. Give your answer to three significant figures.`, { label: "Mass / g:", answer: { ...plain(mP), accuracy: { kind: "sf", sf: 3 } }, errors: [{ match: { ...plain((nB * X.mrP)), accuracy: { kind: "sf", sf: 3 } }, feedback: "Multiply the theoretical mass by the percentage yield." }] }, 2, [`M1 moles of benzene = ${p.m.toFixed(1)} ÷ 78.0 = ${sg(nB)}`, `A1 ${sg(mP)} g`], `Moles = ${sg(nB)}; theoretical mass = × ${X.mrP} = ${sg(nB * X.mrP)} g; × ${p.y}% = ${sg(mP)} g.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR3 · Phenol
// ---------------------------------------------------------------------------

const PHENOL_WHY: Point[] = [
  { id: "lone", text: "A lone pair on the oxygen is delocalised into the ring", accept: [["lone pair|p orbital|electron pair|electrons on the o|electrons from the o|oxygen*s electrons|electrons from oxygen", "delocali*|overlap*|donat*|into the ring|into the π|into the pi|part of the ring|with the ring|with the π|with the pi|feeds into|pushed into|spread* into|spread* over the ring|included in the ring"]], reject: [["electronegativ*"], ["lower* the electron density|lowers electron density|decreas* the electron density|reduc* the electron density|withdraw*|less electron density|draws electrons out|pulls electrons out|pulls electron density"]] },
  { id: "dense", text: "so the electron density of the ring increases", accept: [["electron density increase*|electron density of the ring increase*|electron density in the ring increase*|electron density is increased|electron density is higher|electron density is greater|increase* the electron density|increase* electron density|increase* in electron density|higher electron density|greater electron density|more electron density|more electron dense|more electron-dense|electron rich|electron-rich|more electron rich|richer in electrons|more electrons in the ring|more electrons available|activat*"]] },
  { id: "polarise", text: "so the ring polarises bromine more, and no halogen carrier is needed", accept: [["polari* bromine more|polari* the bromine more|polari* bromine molecules more|polari* the bromine molecule more|polari* it more|polari* * more|polari* more|more polari*|polari* bromine more easily|polari* * more easily|more easily polari*|polari* bromine enough|polari* bromine strongly|induce* a dipole|attract* the electrophile more|more easily attack*|attack* bromine more|no halogen carrier|no catalyst|without a catalyst|without a halogen carrier|halogen carrier is not needed|halogen carrier isnt needed|catalyst is not needed|catalyst isnt needed|doesnt need a halogen carrier|does not need a halogen carrier|doesnt need a catalyst|does not need a catalyst"]] }
];

type AR3 = { q: number; m: number };

const PHENOL_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Phenol dissolves in sodium hydroxide solution. What does this show?", "phenol is a weak acid", [["phenol is a base", "It reacts with a base, so it is acting as an acid."], ["phenol is a strong acid", "It doesn't react with sodium carbonate: it is weak."], ["phenol is an alcohol, like ethanol", "Ethanol doesn't react with sodium hydroxide; phenol is more acidic."]], "Phenol loses H⁺ to OH⁻, forming sodium phenoxide: it is a weak acid."],
  ["Why does phenol not give bubbles with sodium carbonate solution?", "phenol is too weak an acid to react with carbonate ions", [["phenol is insoluble in water", "It is slightly soluble; it is just too weak an acid."], ["phenol is a base", "It is a weak acid."], ["the carbon dioxide dissolves in the phenol", "No reaction happens: carboxylic acids are needed."]], "Phenol is weaker than carbonic acid, so it can't release CO₂ from carbonates."],
  ["Name the organic product when phenol reacts with ethanoyl chloride.", "phenyl ethanoate", [["ethyl phenoxide", "An ester forms: phenyl ethanoate."], ["phenylethanone", "That needs benzene, ethanoyl chloride and AlCl₃."], ["ethanoic acid", "The ethanoyl group joins the phenol oxygen."]], "The phenol O attacks the acyl chloride: phenyl ethanoate and HCl."],
  ["What type of reaction occurs between phenol and bromine water?", "electrophilic substitution", [["electrophilic addition", "The ring is kept: substitution."], ["nucleophilic substitution", "Bromine acts as an electrophile."], ["free radical substitution", "No UV light or radicals are involved."]], "Br replaces H on the ring at positions 2, 4 and 6."],
  ["How many moles of bromine react with one mole of phenol in excess bromine water?", "three", [["one", "Three H atoms are replaced (at 2, 4 and 6)."], ["two", "Three H atoms are replaced."], ["six", "Only the 2, 4 and 6 positions react."]], "C₆H₅OH + 3Br₂ → C₆H₂Br₃OH + 3HBr."]
];

export const ar3: Pattern<AR3> = {
  pick(rng) {
    return { q: rng.int(0, 4), m: rng.int(50, 200) / 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const mTBP = (p.m / 94) * 330.7;
      return {
        stem: `${p.m.toFixed(2)} g of phenol (\\(M_r\\) = 94.0) is added to excess bromine water.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", "2,4,6-tribromophenol", "Three H atoms (at 2, 4 and 6) are substituted by Br: 2,4,6-tribromophenol, a white precipitate."),
          p.q % 3 === 2
            ? calc("b", "(b)", "Calculate the maximum mass of product, in g (\\(M_r\\) = 330.7). Give your answer to three significant figures.", { label: "Mass / g:", answer: { ...plain(mTBP), accuracy: { kind: "sf", sf: 3 } }, errors: [] }, 1, [`B1 ${sg(mTBP)} g`], `${p.m.toFixed(2)} ÷ 94.0 × 330.7 = ${sg(mTBP)} g (1 : 1).`)
            : pickOne("b", "(b)", "What is seen?", "the bromine water is decolourised and a white precipitate forms", [["the bromine water is decolourised and no precipitate forms", "2,4,6-tribromophenol is a white solid."], ["a yellow precipitate forms", "The product is white."], ["no change: a halogen carrier is needed", "Phenol reacts without one."]], "Orange bromine water is decolourised and white 2,4,6-tribromophenol precipitates.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: "Phenol reacts with bromine water at room temperature, but benzene needs pure bromine and a halogen carrier.",
        parts: [explain("a", "(a)", "Explain why phenol reacts more readily than benzene.", PHENOL_WHY, 3, "A lone pair on the oxygen is delocalised into the ring, so the electron density of the ring increases. The ring polarises bromine molecules more, so no halogen carrier is needed."), pickOne("b", "(b)", ...PHENOL_Q[p.q])]
      };
    }
    return {
      stem: "Cyclohexene and phenol both decolourise bromine water.",
      parts: [
        pickOne("a", "(a)", "How does the type of reaction differ?", "cyclohexene undergoes electrophilic addition; phenol undergoes electrophilic substitution", [["both undergo electrophilic addition", "Phenol keeps its stable delocalised ring: substitution."], ["cyclohexene undergoes substitution; phenol undergoes addition", "It's the other way round."], ["both undergo nucleophilic substitution", "Bromine acts as an electrophile in both."]], "The alkene adds Br₂ across C=C; phenol substitutes to keep the delocalised ring."),
        pickOne("b", "(b)", "Why does cyclohexene polarise bromine more easily than benzene does?", "the π electrons in C=C are localised between two carbons, so the electron density there is higher", [["cyclohexene has more electrons", "The point is how concentrated the electron density is."], ["benzene has no π electrons", "Benzene's π electrons are delocalised, spreading the charge."], ["cyclohexene is a stronger acid", "Acidity doesn't apply here."]], "In C=C the π electron density is concentrated between two atoms; in benzene it's spread over six.")
      ]
    };
  }
};
