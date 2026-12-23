// Unit 3 preparations: organic preparation steps, apparatus, hazards
// (pattern catalogue: content/ial-chemistry/analysis/patterns/preparations-i.md). Spec 3D.
// Apparatus diagrams wait for M-9: errors and techniques are chosen or selected.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec, SelectSpec } from "@/features/marking/types";
import { calc, fmt, pickOne, plain, type Pattern } from "./common";

const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const rel = (v: number, r = 0.01): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v * (1 - r), max: v * (1 + r) } });

const STEP_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why are anti-bumping granules added before heating?", "to make the boiling smooth, stopping large bubbles forming suddenly", [["to speed up the reaction", "They don't act as a catalyst."], ["to absorb water", "That is a drying agent's job."], ["to stop the mixture boiling", "They make it boil smoothly."]], "Granules give many small bubbles instead of violent bumping."],
  ["Why is the separating funnel inverted and the tap opened from time to time while shaking?", "to release the pressure of gas or vapour that builds up", [["to let air in so the layers separate", "It releases pressure from gas (e.g. CO₂) or vapour."], ["to mix the layers more", "Venting releases pressure."], ["to drain the lower layer", "That is done with the funnel upright."]], "Gas (e.g. CO₂ from hydrogencarbonate) or solvent vapour would build up pressure."],
  ["Why is the organic layer shaken with sodium hydrogencarbonate solution?", "to neutralise and remove acidic impurities", [["to dry the product", "A drying agent removes water."], ["to make the product react", "It removes acid left in the layer."], ["to increase the yield", "It purifies the product."]], "Acid impurities react to give a salt, which goes into the aqueous layer."],
  ["Why is anhydrous sodium sulfate added to the organic product?", "to remove water from it (drying agent)", [["to neutralise acid", "Sodium hydrogencarbonate does that."], ["to remove organic impurities", "It only removes water."], ["to make the layers separate", "It is added after separating, to dry the product."]], "Anhydrous salts take up water, drying the organic liquid."],
  ["Why is the reaction mixture cooled in ice while the reagent is added?", "the reaction is exothermic, so cooling stops volatile substances evaporating", [["to make the reaction faster", "Cooling slows it down."], ["the reaction needs a low temperature to be feasible", "It's to control the heat released and limit evaporation."], ["to crystallise the product", "The product is a liquid; cooling controls the exothermic reaction."]], "Cooling controls the exothermic reaction and stops loss of volatile reagents and products."],
  ["Why is a water bath used rather than a Bunsen burner to heat the mixture?", "the organic liquids are flammable", [["a water bath is hotter", "It is cooler (up to 100 °C)."], ["water is needed in the reaction", "It is about flammability."], ["a Bunsen can't heat glass", "The vapour could catch fire from a flame."]], "No naked flame near flammable organic vapours."]
];
const PREP: Array<{ product: string; reactant: string; density: number; mrR: number; mrP: number; ratio: number }> = [
  { product: "2-chloro-2-methylpropane", reactant: "2-methylpropan-2-ol", density: 0.775, mrR: 74.0, mrP: 92.5, ratio: 1 },
  { product: "1-bromobutane", reactant: "butan-1-ol", density: 0.810, mrR: 74.0, mrP: 137, ratio: 1 },
  { product: "ethyl ethanoate", reactant: "ethanol", density: 0.789, mrR: 46.0, mrP: 88.0, ratio: 1 },
  { product: "cyclohexene", reactant: "cyclohexanol", density: 0.962, mrR: 100, mrP: 82.0, ratio: 1 }
];
const LAYERS: Array<[string, number, string]> = [["1-bromobutane", 1.27, "the lower layer"], ["2-chloro-2-methylpropane", 0.84, "the upper layer"], ["ethyl ethanoate", 0.90, "the upper layer"], ["1-iodobutane", 1.62, "the lower layer"]];

type PT1 = { a: number; b: number; p: number; v: number; y: number; l: number };

export const pt1: Pattern<PT1> = {
  pick(rng) {
    return { a: rng.int(0, STEP_Q.length - 1), b: rng.int(0, STEP_Q.length - 1), p: rng.int(0, PREP.length - 1), v: rng.int(80, 200) / 10, y: rng.int(40, 80), l: rng.int(0, LAYERS.length - 1) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => pickOne(id, label, STEP_Q[i][0], STEP_Q[i][1], STEP_Q[i][2], STEP_Q[i][3]);
    if (difficulty === "easy") return { stem: "An organic liquid is prepared, separated and purified.", parts: [q("a", "(a)", p.a), q("b", "(b)", p.b)] };
    if (difficulty === "medium") {
      const [name, d, layer] = LAYERS[p.l];
      return {
        stem: `${name[0].toUpperCase() + name.slice(1)} (density ${d.toFixed(2)} g cm\\(^{-3}\\)) is shaken with water in a separating funnel. Water has density 1.00 g cm\\(^{-3}\\).`,
        parts: [pickOne("a", "(a)", "Which layer is the organic product?", layer, [[layer === "the lower layer" ? "the upper layer" : "the lower layer", "The denser liquid forms the lower layer."], ["they mix, so there is one layer", "The organic product is immiscible with water."]], `Density ${d.toFixed(2)} ${d > 1 ? ">" : "<"} 1.00 g cm⁻³: ${layer}.`), q("b", "(b)", p.a)]
      };
    }
    const P = PREP[p.p];
    const nR = (p.v * P.density) / P.mrR;
    const mP = Number(((nR * P.mrP * p.y) / 100).toFixed(2));
    const yld = (mP / (nR * P.mrP)) * 100;
    return {
      stem: `${p.v.toFixed(1)} cm\\(^3\\) of ${P.reactant} (density ${P.density.toFixed(3)} g cm\\(^{-3}\\), \\(M_r\\) = ${P.mrR}) is converted into ${P.product} (\\(M_r\\) = ${P.mrP}). ${mP.toFixed(2)} g of pure product is obtained. The other reagents are in excess.`,
      parts: [
        calc("a", "(a)", "Calculate the percentage yield. Give your answer to three significant figures.", { label: "Yield / %:", answer: rel(yld), errors: [{ match: rel((mP / ((p.v / P.mrR) * P.mrP)) * 100), feedback: "Convert the volume to a mass with the density first." }] }, 3, [`M1 mass of ${P.reactant} = ${p.v.toFixed(1)} × ${P.density.toFixed(3)} = ${sg(p.v * P.density)} g`, `M1 moles = ÷ ${P.mrR} = ${sg(nR)}; theoretical mass = × ${P.mrP} = ${sg(nR * P.mrP)} g`, `A1 ${sg(yld)}%`], `Mass = ${sg(p.v * P.density)} g; moles = ${sg(nR)}; theoretical product = ${sg(nR * P.mrP)} g; ${mP.toFixed(2)} ÷ ${sg(nR * P.mrP)} × 100 = ${sg(yld)}%.`, [{ id: "w", label: "Theoretical mass / g:", answer: rel(nR * P.mrP), marks: 2 }]),
        q("b", "(b)", p.a)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// PT2 · Apparatus: reflux, distillation, separation
// ---------------------------------------------------------------------------

const TECH: Array<[string, string, string]> = [
  ["heating under reflux", "a condenser fitted vertically above the flask, so vapour condenses and returns", "to oxidise a primary alcohol fully to a carboxylic acid"],
  ["distillation", "a condenser sloping down from a still head, with the thermometer bulb at the side arm", "to collect an aldehyde as it forms"],
  ["solvent extraction with a separating funnel", "two immiscible liquids shaken and run off one at a time", "to separate an organic product from an aqueous layer"],
  ["recrystallisation", "dissolving in the minimum of hot solvent, filtering hot, cooling and filtering under suction", "to purify an impure solid"]
];
const ERRORS_OK = ["the water enters the condenser at the bottom and leaves at the top", "the thermometer bulb is level with the side arm", "the apparatus is open at the receiver end", "the flask is heated with a water bath or heating mantle"];
const ERRORS_BAD = ["the water enters the condenser at the top", "the thermometer bulb is in the liquid", "the apparatus is completely sealed", "the flask is heated with a Bunsen flame with flammable liquids"];

type PT2 = { t: number; e: number; k: number };

export const pt2: Pattern<PT2> = {
  pick(rng) {
    return { t: rng.int(0, TECH.length - 1), e: rng.int(1, 3), k: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const [name, setup, use] = TECH[p.t];
    if (difficulty === "easy") {
      return {
        stem: `A student uses ${setup}.`,
        parts: [pickOne("a", "(a)", "Name the technique.", name, TECH.filter((x) => x[0] !== name).map((x) => [x[0], `That uses ${x[1]}.`] as [string, string]), `${name[0].toUpperCase() + name.slice(1)}: ${setup}.`), pickOne("b", "(b)", "What is it used for here?", use, TECH.filter((x) => x[2] !== use).map((x) => [x[2], `That needs ${x[0]}.`] as [string, string]), `${name[0].toUpperCase() + name.slice(1)} is used ${use}.`)]
      };
    }
    if (difficulty === "medium") {
      const ald = p.k % 2 === 0;
      return {
        stem: `Propan-1-ol is oxidised with acidified potassium dichromate(VI) to make ${ald ? "propanal" : "propanoic acid"}.`,
        parts: [
          pickOne("a", "(a)", "Which technique is used?", ald ? "distillation, collecting the product as it forms" : "heating under reflux, then distillation", [[ald ? "heating under reflux, then distillation" : "distillation, collecting the product as it forms", ald ? "Reflux would oxidise the aldehyde further to the acid." : "The aldehyde must stay in the flask to be oxidised further."], ["recrystallisation", "The products are liquids."]], ald ? "Propanal (bp 49 °C) distils off before it can be oxidised further." : "Refluxing returns the aldehyde to the flask until it is fully oxidised; distillation then separates the acid."),
          pickOne("b", "(b)", "What colour change is seen in the flask?", "orange to green", [["green to orange", "Cr₂O₇²⁻ (orange) is reduced to Cr³⁺ (green)."], ["purple to colourless", "That is manganate(VII)."], ["colourless to orange", "Dichromate is orange to start with."]], "Cr₂O₇²⁻ (orange) is reduced to Cr³⁺ (green).")
        ]
      };
    }
    const wrong = [0, 1, 2, 3].filter((i) => i < p.e || i === 3).slice(0, p.e).map((i) => (i + p.k) % 4);
    const statements = [0, 1, 2, 3].map((i) => (wrong.includes(i) ? ERRORS_BAD[i] : ERRORS_OK[i]));
    const sel: SelectSpec = { type: "select", options: statements.map((t, i) => ({ id: `d${i}`, text: t })), answers: wrong.map((i) => `d${i}`) };
    return {
      stem: `A student sets up distillation apparatus to purify a flammable organic liquid. Some features of the set-up are listed below.`,
      parts: [{ id: "a", label: "(a)", stem: "Select every feature that is wrong.", boxes: [{ id: "s", label: "Errors:", answer: sel }], rule: wrong.length > 1 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: wrong.length - 1, marks: 1 }] } : { kind: "all", marks: 1 }, markScheme: [`${wrong.length > 1 ? "2 marks" : "B1"} for: ${wrong.map((i) => ERRORS_BAD[i]).join("; ")} (score = right ticks − wrong ticks)`, ...(wrong.length > 1 ? ["1 mark for a score one less"] : [])], explanation: `Correct set-up: ${ERRORS_OK.join("; ")}.` }]
    };
  }
};

// ---------------------------------------------------------------------------
// PT3 · Hazards and safety
// ---------------------------------------------------------------------------

const HAZ: Array<[string, string, string, Array<[string, string]>]> = [
  ["concentrated sulfuric acid", "corrosive", "wear gloves and add it slowly", [["toxic", "Its main hazard is that it burns skin and eyes."], ["flammable", "It isn't flammable."], ["oxidising", "Concentrated sulfuric acid is labelled corrosive."]]],
  ["ethanol", "flammable", "keep away from naked flames; heat with a water bath", [["corrosive", "Ethanol doesn't burn skin."], ["oxidising", "It is a fuel, not an oxidiser."], ["toxic", "Its labelled hazard is flammability."]]],
  ["potassium dichromate(VI)", "toxic (and oxidising)", "wear gloves and avoid contact with skin", [["flammable", "It isn't flammable."], ["corrosive only", "It is toxic and carcinogenic."], ["harmless", "Chromium(VI) is toxic."]]],
  ["bromine", "toxic and corrosive", "use in a fume cupboard and wear gloves", [["flammable", "Bromine isn't flammable."], ["harmless in small amounts", "Its vapour is toxic."], ["oxidising only", "It is toxic and corrosive."]]],
  ["phosphorus(V) chloride", "corrosive (reacts with water to give HCl fumes)", "use in a fume cupboard and keep dry", [["flammable", "It reacts violently with water."], ["oxidising", "Its hazard is corrosive HCl fumes."], ["harmless", "It releases HCl."]]],
  ["hydrogen peroxide (concentrated)", "oxidising (and corrosive)", "keep away from flammable materials", [["flammable", "It supports burning; it isn't a fuel."], ["toxic only", "Its key hazard is as an oxidiser."], ["harmless", "Concentrated H₂O₂ is oxidising and corrosive."]]]
];

type PT3 = { h: number; g: number };

export const pt3: Pattern<PT3> = {
  pick(rng) {
    return { h: rng.int(0, HAZ.length - 1), g: rng.int(0, HAZ.length - 1) };
  },
  accept(p) {
    return p.h !== p.g;
  },
  build(p, difficulty): QuestionContent {
    const [sub, hz, prec, wrong] = HAZ[p.h];
    const hazPart = pickOne("a", "(a)", `What is the main hazard of ${sub}?`, hz, wrong, `${sub[0].toUpperCase() + sub.slice(1)} is ${hz}.`);
    const precPart = (id: string, label: string, i: number) => pickOne(id, label, `Which precaution suits ${HAZ[i][0]}?`, HAZ[i][2], HAZ.filter((x) => x[2] !== HAZ[i][2]).slice(0, 3).map((x) => [x[2], `That suits ${x[0]}.`] as [string, string]), `${HAZ[i][0][0].toUpperCase() + HAZ[i][0].slice(1)} is ${HAZ[i][1]}: ${HAZ[i][2]}.`);
    if (difficulty === "easy") return { stem: "Laboratory chemicals carry hazard labels.", parts: [hazPart] };
    if (difficulty === "medium") return { stem: "Laboratory chemicals carry hazard labels.", parts: [hazPart, precPart("b", "(b)", p.h)] };
    return {
      stem: "Risk assessments list each hazard and how to control it.",
      parts: [
        hazPart,
        precPart("b", "(b)", p.g),
        pickOne("c", "(c)", "Why is wearing eye protection not usually accepted as the answer to 'give a precaution'?", "it is expected in every practical, so it isn't specific to the hazard", [["eye protection doesn't work", "It is always worn; the answer must address the specific hazard."], ["it is only needed for flammable substances", "It is needed always."], ["gloves are always better", "The precaution must match the hazard."]], "A precaution should address the particular hazard (fumes, flammability, skin contact).")
      ]
    };
  }
};
