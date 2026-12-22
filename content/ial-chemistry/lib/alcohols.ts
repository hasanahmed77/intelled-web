// Alcohols (pattern catalogue: content/ial-chemistry/analysis/patterns/alcohols.md). Spec 2K, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { OrderSpec } from "@/features/marking/types";
import { pickOne, slug, type Pattern } from "./common";
import { equationPart, equationText, pickEquation, type Rx } from "./equations";
import { namePart } from "./organic-intro";

type Alc = { name: string; f: string; cls: "primary" | "secondary" | "tertiary"; ald?: string; acid?: string; ketone?: string };
const ALCS: Alc[] = [
  { name: "ethanol", f: "CH₃CH₂OH", cls: "primary", ald: "ethanal", acid: "ethanoic acid" },
  { name: "propan-1-ol", f: "CH₃CH₂CH₂OH", cls: "primary", ald: "propanal", acid: "propanoic acid" },
  { name: "butan-1-ol", f: "CH₃(CH₂)₃OH", cls: "primary", ald: "butanal", acid: "butanoic acid" },
  { name: "methanol", f: "CH₃OH", cls: "primary", ald: "methanal", acid: "methanoic acid" },
  { name: "pentan-1-ol", f: "CH₃(CH₂)₄OH", cls: "primary", ald: "pentanal", acid: "pentanoic acid" },
  { name: "2-methylpropan-1-ol", f: "(CH₃)₂CHCH₂OH", cls: "primary", ald: "2-methylpropanal", acid: "2-methylpropanoic acid" },
  { name: "propan-2-ol", f: "CH₃CH(OH)CH₃", cls: "secondary", ketone: "propanone" },
  { name: "butan-2-ol", f: "CH₃CH₂CH(OH)CH₃", cls: "secondary", ketone: "butanone" },
  { name: "pentan-3-ol", f: "CH₃CH₂CH(OH)CH₂CH₃", cls: "secondary", ketone: "pentan-3-one" },
  { name: "pentan-2-ol", f: "CH₃CH₂CH₂CH(OH)CH₃", cls: "secondary", ketone: "pentan-2-one" },
  { name: "2-methylpropan-2-ol", f: "(CH₃)₃COH", cls: "tertiary" },
  { name: "2-methylbutan-2-ol", f: "CH₃CH₂C(CH₃)₂OH", cls: "tertiary" }
];
const CLASSES = ["primary", "secondary", "tertiary"];
const TESTS: Array<[string, string, Array<[string, string]>, string]> = [
  ["Which test distinguishes propanal from propan-1-ol?", "warm with Fehling's solution: a red precipitate forms with propanal only", [["add sodium: effervescence with propanal only", "Sodium reacts with the alcohol's O–H, not the aldehyde."], ["add PCl₅: steamy fumes with propanal only", "PCl₅ gives HCl fumes with the alcohol (O–H), not the aldehyde."], ["add sodium carbonate: fizzing with propanal", "Neither is acidic enough to fizz with carbonate."]], "Aldehydes reduce Fehling's (blue Cu²⁺ → red Cu₂O); alcohols don't."],
  ["Which test distinguishes ethanoic acid from ethanol?", "add sodium carbonate: effervescence (CO₂) with ethanoic acid only", [["add sodium: effervescence with ethanoic acid only", "Sodium fizzes with both (both have O–H)."], ["add PCl₅: steamy fumes with ethanoic acid only", "PCl₅ gives HCl fumes with both."], ["warm with Fehling's: red precipitate with ethanoic acid", "Neither is an aldehyde."]], "Only the carboxylic acid is acidic enough to release CO₂ from a carbonate."],
  ["Which test distinguishes 2-methylpropan-2-ol from butan-1-ol?", "warm with acidified potassium dichromate(VI): it turns green with butan-1-ol only", [["add sodium: fizzing with butan-1-ol only", "Both alcohols react with sodium."], ["add PCl₅: steamy fumes with butan-1-ol only", "PCl₅ reacts with both."], ["warm with Fehling's: red precipitate with butan-1-ol", "Alcohols don't react with Fehling's."]], "Tertiary alcohols aren't oxidised, so the dichromate stays orange; primary alcohols turn it green."],
  ["Which test shows that a compound contains an –OH group?", "add PCl₅: steamy white fumes of HCl", [["warm with Fehling's: red precipitate", "That tests for aldehydes."], ["add bromine water: decolourised", "That tests for C=C."], ["add silver nitrate: white precipitate", "That tests for chloride ions."]], "PCl₅ reacts with O–H groups (alcohols and acids), giving HCl fumes that turn damp blue litmus red."],
  ["Which test distinguishes propanone from propanal?", "warm with Fehling's solution: a red precipitate forms with propanal only", [["warm with acidified dichromate: green with propanone", "Ketones aren't easily oxidised; aldehydes are."], ["add PCl₅: steamy fumes with propanone", "Neither has an O–H group."], ["add sodium: fizzing with propanal", "Neither has an O–H group."]], "Aldehydes are oxidised by Fehling's (red Cu₂O); ketones aren't."]
];
const OXEQ: Array<{ q: string; right: string; wrong: Array<[string, string]>; why: string }> = [
  { q: "Which equation shows ethanol being oxidised to ethanal?", right: "CH₃CH₂OH + [O] → CH₃CHO + H₂O", wrong: [["CH₃CH₂OH + 2[O] → CH₃COOH + H₂O", "That is full oxidation to ethanoic acid."], ["CH₃CH₂OH + [O] → CH₃CHO + H₂", "The hydrogen leaves as water."], ["CH₃CH₂OH → CH₂=CH₂ + H₂O", "That is dehydration."]], why: "One [O] removes two H atoms as H₂O: CH₃CH₂OH + [O] → CH₃CHO + H₂O." },
  { q: "Which equation shows propan-1-ol being oxidised to propanoic acid?", right: "CH₃CH₂CH₂OH + 2[O] → CH₃CH₂COOH + H₂O", wrong: [["CH₃CH₂CH₂OH + [O] → CH₃CH₂CHO + H₂O", "That stops at the aldehyde."], ["CH₃CH₂CH₂OH + 2[O] → CH₃CH₂COOH + 2H₂O", "Count the hydrogens: only one H₂O forms."], ["CH₃CH₂CH₂OH + [O] → CH₃COCH₃ + H₂O", "Propanone comes from propan-2-ol."]], why: "Two [O]: one to the aldehyde (losing H₂O), one more to the acid." },
  { q: "Which equation shows propan-2-ol being oxidised?", right: "CH₃CH(OH)CH₃ + [O] → CH₃COCH₃ + H₂O", wrong: [["CH₃CH(OH)CH₃ + 2[O] → CH₃CH₂COOH + H₂O", "Secondary alcohols give ketones, not acids."], ["CH₃CH(OH)CH₃ + [O] → CH₃CH₂CHO + H₂O", "A secondary alcohol gives a ketone, not an aldehyde."], ["CH₃CH(OH)CH₃ → CH₃CH=CH₂ + H₂O", "That is dehydration."]], why: "A secondary alcohol is oxidised to a ketone: propanone." }
];

type AC1 = { a: number; b: number; reflux: number; t: number; e: number };

export const ac1: Pattern<AC1> = {
  pick(rng) {
    return { a: rng.int(0, ALCS.length - 1), b: rng.int(0, ALCS.length - 1), reflux: rng.int(0, 1), t: rng.int(0, TESTS.length - 1), e: rng.int(0, OXEQ.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return ALCS[p.a].cls !== "tertiary";
    return true;
  },
  build(p, difficulty): QuestionContent {
    const A = ALCS[p.a];
    if (difficulty === "easy") {
      const B = ALCS[p.b];
      return {
        stem: `${A.name[0].toUpperCase() + A.name.slice(1)}, ${A.f}, is warmed with acidified potassium dichromate(VI).`,
        parts: [
          pickOne("a", "(a)", "What colour change is seen?", A.cls === "tertiary" ? "none: it stays orange" : "orange to green", [[A.cls === "tertiary" ? "orange to green" : "none: it stays orange", A.cls === "tertiary" ? "Tertiary alcohols are not oxidised." : `${A.name} is a ${A.cls} alcohol, so it is oxidised.`], ["green to orange", "Dichromate(VI) is orange; Cr³⁺ is green."], ["purple to colourless", "That is manganate(VII)."]], A.cls === "tertiary" ? "Tertiary alcohols resist oxidation, so the dichromate stays orange." : "Cr₂O₇²⁻ (orange) is reduced to Cr³⁺ (green) as the alcohol is oxidised."),
          pickOne("b", "(b)", `Classify ${B.name}, ${B.f}.`, B.cls, CLASSES.filter((c) => c !== B.cls).map((c) => [c, "Count the carbon atoms bonded to the C–OH carbon."] as [string, string]), `The C–OH carbon in ${B.name} is bonded to ${B.cls === "primary" ? "one other carbon (or none, for methanol)" : B.cls === "secondary" ? "two other carbons" : "three other carbons"}: ${B.cls}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const reflux = p.reflux === 1;
      const product = A.cls === "secondary" ? A.ketone! : reflux ? A.acid! : A.ald!;
      const how = reflux ? "heated under reflux with excess acidified potassium dichromate(VI)" : "warmed with acidified potassium dichromate(VI), distilling off the product as it forms";
      return {
        stem: `${A.name[0].toUpperCase() + A.name.slice(1)}, ${A.f}, is ${how}.`,
        parts: [
          namePart("a", "(a)", "Name the organic product.", product, A.cls === "secondary" ? `Secondary alcohols are oxidised to ketones: ${product}.` : reflux ? `Under reflux the aldehyde can't escape and is oxidised further to the carboxylic acid: ${product}.` : `Distilling removes the aldehyde before it is oxidised further: ${product}.`),
          reflux
            ? pickOne("b", "(b)", "Why is the mixture heated under reflux?", "vapours condense and return to the flask, so the reaction can go to completion without losing volatile substances", [["to remove the product as it forms", "That is distillation."], ["to keep the mixture cool", "Reflux lets the mixture be heated for a long time."], ["to separate the layers", "That is a separating funnel."]], "Reflux heats the mixture for a long time without loss of volatile reactants or intermediates.")
            : pickOne("b", "(b)", "Why is the product distilled off as it forms?", "the aldehyde is removed before it can be oxidised further to a carboxylic acid", [["to stop it reacting with the alcohol", "The concern is further oxidation."], ["because the aldehyde has a higher boiling temperature than the alcohol", "The aldehyde has the lower boiling temperature (no hydrogen bonds), so it distils first."], ["to make the reaction go faster", "The aim is to stop at the aldehyde."]], "The aldehyde boils lower than the alcohol, so it distils off before it meets more oxidising agent.")
        ]
      };
    }
    const [q, right, wrong, why] = TESTS[p.t];
    const E = OXEQ[p.e];
    return { stem: "This question is about telling organic compounds apart and the oxidation of alcohols.", parts: [pickOne("a", "(a)", q, right, wrong, why), pickEquation("b", "(b)", E.q, E.right, E.wrong, E.why)] };
  }
};

// ---------------------------------------------------------------------------
// AC2 · Halogenation and preparing a liquid
// ---------------------------------------------------------------------------

const KIT: Array<() => QuestionPart> = [
  () => pickOne("a", "(a)", "How is the condenser arranged for heating under reflux?", "vertically above the flask, with water entering at the bottom", [["sloping down to a collecting flask", "That is distillation."], ["vertically, with water entering at the top", "Water enters at the bottom so the jacket fills completely."], ["with no water flowing", "Cold water must flow to condense the vapours."]], "A vertical condenser returns condensed vapour to the flask; water flows in at the bottom."),
  () => pickOne("a", "(a)", "Why are anti-bumping granules added before heating?", "to give smooth boiling, without large bubbles forming suddenly", [["to speed up the reaction as a catalyst", "They are not catalysts."], ["to absorb water from the mixture", "That is a drying agent."], ["to neutralise the acid", "They are inert."]], "The granules provide sites for small bubbles, so the liquid boils smoothly."),
  () => pickOne("a", "(a)", "Why is a reaction mixture containing ethanol heated with an electric heater or water bath rather than a Bunsen burner?", "ethanol is flammable", [["ethanol is toxic", "The concern with a flame is flammability."], ["a Bunsen burner is too cold", "Bunsen flames are hot; the risk is fire."], ["ethanol reacts with methane", "The risk is that the vapour catches fire."]], "Organic liquids like ethanol are flammable, so naked flames are avoided."),
  () => pickOne("a", "(a)", "Why must the apparatus never be sealed when heating?", "pressure would build up and the apparatus could explode", [["air is needed for the reaction", "The reason is pressure build-up."], ["the condenser would stop working", "Pressure is the hazard."], ["the product would decompose", "It is about pressure."]], "A heated closed system builds pressure; reflux and distillation apparatus is open at the top or end.")
];
type Hx = { alcohol: string; target: string; reagent: string; rx: Rx };
const HALO: Hx[] = [
  { alcohol: "ethanol", target: "chloroethane", reagent: "phosphorus(V) chloride, PCl₅, at room temperature", rx: { words: "", left: [[1, "C2H5OH", "l"], [1, "PCl5", "s"]], right: [[1, "C2H5Cl", "g"], [1, "POCl3", "l"], [1, "HCl", "g"]] } },
  { alcohol: "propan-1-ol", target: "1-chloropropane", reagent: "phosphorus(V) chloride, PCl₅, at room temperature", rx: { words: "", left: [[1, "C3H7OH", "l"], [1, "PCl5", "s"]], right: [[1, "C3H7Cl", "l"], [1, "POCl3", "l"], [1, "HCl", "g"]] } },
  { alcohol: "butan-1-ol", target: "1-chlorobutane", reagent: "phosphorus(V) chloride, PCl₅, at room temperature", rx: { words: "", left: [[1, "C4H9OH", "l"], [1, "PCl5", "s"]], right: [[1, "C4H9Cl", "l"], [1, "POCl3", "l"], [1, "HCl", "g"]] } },
  { alcohol: "propan-2-ol", target: "2-bromopropane", reagent: "potassium bromide and 50% concentrated sulfuric acid (making HBr), heated", rx: { words: "", left: [[1, "C3H7OH", "l"], [1, "HBr", "g"]], right: [[1, "C3H7Br", "l"], [1, "H2O", "l"]] } },
  { alcohol: "ethanol", target: "bromoethane", reagent: "potassium bromide and 50% concentrated sulfuric acid (making HBr), heated", rx: { words: "", left: [[1, "C2H5OH", "l"], [1, "HBr", "g"]], right: [[1, "C2H5Br", "l"], [1, "H2O", "l"]] } },
  { alcohol: "butan-1-ol", target: "1-iodobutane", reagent: "red phosphorus and iodine (making PI₃), heated under reflux", rx: { words: "", left: [[3, "C4H9OH", "l"], [1, "PI3", "s"]], right: [[3, "C4H9I", "l"], [1, "H3PO3", "s"]] } },
  { alcohol: "ethanol", target: "iodoethane", reagent: "red phosphorus and iodine (making PI₃), heated under reflux", rx: { words: "", left: [[3, "C2H5OH", "l"], [1, "PI3", "s"]], right: [[3, "C2H5I", "l"], [1, "H3PO3", "s"]] } }
];
const REAG = ["phosphorus(V) chloride, PCl₅, at room temperature", "potassium bromide and 50% concentrated sulfuric acid (making HBr), heated", "red phosphorus and iodine (making PI₃), heated under reflux", "aqueous sodium hydroxide, heated under reflux"];
const STEPS: Array<[string, string]> = [
  ["shake the alcohol with concentrated hydrochloric acid in a separating funnel", "react"],
  ["run off and discard the lower aqueous layer", "separate"],
  ["shake the organic layer with sodium hydrogencarbonate solution, releasing the pressure often", "neutralise"],
  ["add anhydrous sodium sulfate and swirl until the liquid is clear", "dry"],
  ["filter or decant, then distil, collecting the fraction at the product's boiling temperature", "distil"]
];
const STEP_WHY: QuestionPart[] = [
  pickOne("b", "(b)", "Why is the organic layer shaken with sodium hydrogencarbonate solution?", "to neutralise and remove any remaining acid", [["to dry the product", "Drying uses an anhydrous salt."], ["to react with unreacted alcohol", "It removes acid."], ["to make the layers separate", "The layers separate anyway."]], "NaHCO₃ neutralises leftover HCl (giving CO₂, hence releasing the pressure)."),
  pickOne("b", "(b)", "Why must the tap of the separating funnel be opened often during the washing?", "carbon dioxide is produced and pressure would build up", [["to let air in so the layers mix", "It is to release CO₂ pressure."], ["to stop the product evaporating", "Pressure from CO₂ is the reason."], ["to run off the organic layer", "The pressure is released through the inverted tap."]], "NaHCO₃ reacting with acid releases CO₂; venting stops the stopper being forced out."),
  pickOne("b", "(b)", "How can you tell when the product is dry?", "the cloudy liquid becomes clear", [["it turns blue", "That would need cobalt chloride."], ["it starts to boil", "Drying is done cold."], ["the drying agent dissolves", "The anhydrous salt stays as a solid."]], "Water droplets make the liquid cloudy; once absorbed, the liquid is clear."),
  pickOne("b", "(b)", "Why is the product distilled at the end?", "to separate it from impurities with different boiling temperatures", [["to dry it", "Drying uses an anhydrous salt."], ["to neutralise acid", "That is the hydrogencarbonate wash."], ["to make more product", "Distillation purifies; it doesn't make more."]], "Collecting only the fraction near the product's boiling temperature leaves other substances behind.")
];

type AC2 = { k: number; h: number; s: number };

export const ac2: Pattern<AC2> = {
  pick(rng) {
    return { k: rng.int(0, KIT.length - 1), h: rng.int(0, HALO.length - 1), s: rng.int(0, STEP_WHY.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const H = HALO[p.h];
    if (difficulty === "easy") {
      const other = KIT[(p.k + 1) % KIT.length]();
      return { stem: "This question is about preparing organic liquids.", parts: [KIT[p.k](), { ...other, id: "b", label: "(b)" }] };
    }
    if (difficulty === "medium") {
      return {
        stem: `${H.target[0].toUpperCase() + H.target.slice(1)} is made from ${H.alcohol}.`,
        parts: [
          pickOne("a", "(a)", "Which reagent and conditions are used?", H.reagent, REAG.filter((r) => r !== H.reagent).map((r) => [r, r.includes("sodium hydroxide") ? "That turns halogenoalkanes into alcohols." : r.includes("PCl") ? "PCl₅ gives a chloroalkane." : r.includes("bromide") ? "KBr and acid give a bromoalkane." : "Red P and iodine give an iodoalkane."] as [string, string]), `For ${H.target}: ${H.reagent}.`),
          equationPart("b", "(b)", "Write an equation for the reaction, using molecular formulae for the organic compounds. State symbols are not required.", H.rx, false, `${equationText(H.rx, false)}.`)
        ]
      };
    }
    const items = STEPS.map(([t]) => ({ id: slug(t.split(" ").slice(0, 4).join(" ")), text: t }));
    const shuffled = [items[2], items[0], items[4], items[1], items[3]];
    const order: OrderSpec = { type: "order", items: shuffled, answer: items.map((x) => x.id) };
    return {
      stem: "2-chloro-2-methylpropane is made by shaking 2-methylpropan-2-ol with concentrated hydrochloric acid at room temperature, then purifying the product.",
      parts: [
        { id: "a", label: "(a)", stem: "Put the steps in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: ["2 marks for all five steps in order: react, separate, neutralise, dry, distil", "1 mark for at least three in the right place"], explanation: "React, separate the aqueous layer, neutralise acid with NaHCO₃, dry with an anhydrous salt, then distil." },
        STEP_WHY[p.s]
      ]
    };
  }
};
