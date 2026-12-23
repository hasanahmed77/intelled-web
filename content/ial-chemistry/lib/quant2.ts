// Unit 6 quantitative practicals: titrations and pH curves, rates, heating and gases, cells
// (pattern catalogue: content/ial-chemistry/analysis/patterns/quantitative-practicals-ii.md). Spec 6B.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec, SelectSpec } from "@/features/marking/types";
import { calc, fmt, hashChoice, pickOne, plain, type Pattern } from "./common";

const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const rel = (v: number, r = 0.01): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: Math.min(v * (1 - r), v * (1 + r)), max: Math.max(v * (1 - r), v * (1 + r)) } });
const sv = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);

// ---------------------------------------------------------------------------
// MD5 · Titrations: redox, pH curves and indicators
// ---------------------------------------------------------------------------

const INDIC: Array<[string, number, number]> = [["methyl orange", 3.1, 4.4], ["methyl red", 4.2, 6.3], ["bromothymol blue", 6.0, 7.6], ["phenolphthalein", 8.3, 10.0], ["thymol blue (second range)", 8.0, 9.6]];
const CURVES: Array<[string, number, number, string]> = [
  // titration, vertical section low, high, best indicator
  ["ethanoic acid with sodium hydroxide", 7.5, 10.5, "phenolphthalein"],
  ["ammonia with hydrochloric acid", 3.5, 6.5, "methyl red"],
  ["hydrochloric acid with sodium hydroxide", 3.5, 10.5, "any of these"],
  ["methanoic acid with potassium hydroxide", 7.0, 10.5, "phenolphthalein"]
];

type MD5 = { m: number; v: number; c: number; k: number; ph: number };

export const md5: Pattern<MD5> = {
  pick(rng) {
    return { m: rng.int(150, 300) / 100, v: rng.int(150, 280) / 10, c: rng.pick([0.1, 0.12, 0.15]), k: rng.int(0, 2), ph: rng.int(360, 500) / 100 };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return CURVES[p.k][3] !== "any of these";
    if (difficulty === "hard" && p.k === 0) {
      const pc = ((((p.v * p.c) / 1000) * 10 * 63.5) / p.m) * 100;
      return pc > 45 && pc < 90;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      return {
        stem: "Iodine released in a reaction is titrated with sodium thiosulfate solution.",
        parts: [
          pickOne("a", "(a)", "Which indicator is used?", "starch, added near the end point", [["starch, added at the start", "Added too early, starch binds a lot of iodine and the end point is unclear."], ["phenolphthalein", "That is an acid–base indicator."], ["methyl orange", "That is an acid–base indicator."]], "Starch is added when the solution is pale yellow."),
          pickOne("b", "(b)", "What is the colour change at the end point?", "blue-black to colourless", [["colourless to blue-black", "Thiosulfate removes the last iodine."], ["yellow to orange", "That is methyl orange."], ["orange to green", "That is dichromate."]], "The starch–iodine colour disappears.")
        ]
      };
    }
    if (difficulty === "medium") {
      const [tit, lo, hi, best] = CURVES[p.k];
      return {
        stem: `The pH curve for ${tit} has a vertical section from pH ${lo.toFixed(1)} to ${hi.toFixed(1)}. Indicator ranges: ${INDIC.map(([n, a, b]) => `${n} ${a.toFixed(1)}–${b.toFixed(1)}`).join("; ")}.`,
        parts: [pickOne("a", "(a)", "Which indicator is most suitable?", best, INDIC.filter(([n, a, b]) => n !== best && !(a >= lo && b <= hi)).slice(0, 3).map(([n, a, b]) => [n, `Its range (${a.toFixed(1)}–${b.toFixed(1)}) isn't within the vertical section.`] as [string, string]), `The whole range of ${best} lies within pH ${lo.toFixed(1)}–${hi.toFixed(1)}.`)]
      };
    }
    if (p.k === 0) {
      const nT = (p.v * p.c) / 1000;
      const nCu = nT * 10;
      const pc = ((nCu * 63.5) / p.m) * 100;
      return {
        stem: `${p.m.toFixed(2)} g of brass is dissolved in nitric acid, neutralised and made up to 250 cm\\(^3\\). 25.0 cm\\(^3\\) portions are added to excess potassium iodide; the iodine needs a mean titre of ${p.v.toFixed(2)} cm\\(^3\\) of ${p.c.toFixed(3)} mol dm\\(^{-3}\\) sodium thiosulfate. 2Cu²⁺ + 4I⁻ → 2CuI + I₂; I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻. [\\(A_r\\) Cu = 63.5]`,
        parts: [calc("a", "(a)", "Calculate the percentage by mass of copper in the brass. Give your answer to three significant figures.", { label: "Percentage:", answer: rel(pc), errors: [{ match: rel(pc / 10), feedback: "Scale up from 25.0 cm³ to 250 cm³." }, { match: rel(pc / 2), feedback: "2Cu²⁺ : I₂ : 2S₂O₃²⁻ is 1 : 1 for Cu²⁺ and thiosulfate." }] }, 3, [`M1 moles S₂O₃²⁻ = moles Cu²⁺ in 25.0 cm³ = ${sg(nT)}`, `M1 in 250 cm³ = ${sg(nCu)}; mass = ${sg(nCu * 63.5)} g`, `A1 ${sg(pc)}%`], `Thiosulfate: ${sg(nT)} mol = Cu²⁺ per portion; × 10 = ${sg(nCu)} mol = ${sg(nCu * 63.5)} g; ÷ ${p.m.toFixed(2)} × 100 = ${sg(pc)}%.`, [{ id: "w", label: "Moles of Cu²⁺ in 250 cm\\(^3\\):", answer: rel(nCu), marks: 2 }])]
      };
    }
    const ka = 10 ** -p.ph;
    return {
      stem: `A weak acid HA is titrated with sodium hydroxide using a pH probe. The equivalence point is at ${(p.v).toFixed(2)} cm\\(^3\\); at ${(p.v / 2).toFixed(2)} cm\\(^3\\) the pH is ${p.ph.toFixed(2)}.`,
      parts: [
        calc("a", "(a)", "Calculate \\(K_a\\) of the acid, in mol dm\\(^{-3}\\). Give your answer to two significant figures.", { label: "\\(K_a\\):", answer: rel(ka, 0.03), errors: [] }, 2, ["M1 at half-neutralisation [HA] = [A⁻], so pH = pKa", `A1 ${sg(ka, 2)} mol dm⁻³`], `At half the equivalence volume, pKa = pH = ${p.ph.toFixed(2)}; Ka = \\(10^{-${p.ph.toFixed(2)}}\\) = ${sg(ka, 2)} mol dm⁻³.`),
        pickOne("b", "(b)", "Why is the pH at half-neutralisation equal to pKa?", "half the acid has been converted to A⁻, so [HA] = [A⁻] and Ka = [H⁺]", [["the solution is neutral there", "It is acidic: pH = pKa."], ["all the acid has reacted", "That is the equivalence point."], ["the indicator changes colour there", "It's because [HA] = [A⁻]."]], "Ka = [H⁺][A⁻]/[HA] and [A⁻] = [HA], so Ka = [H⁺].")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MD6 · Rate experiments
// ---------------------------------------------------------------------------

const RATE_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["In a clock reaction, why can 1/t be used as a measure of the initial rate?", "the same amount of product forms by the time the colour appears, so rate ∝ amount/t ∝ 1/t", [["the reaction is zero order", "It works for any order: a fixed amount of product forms in time t."], ["t is the half-life", "t is the time to reach a fixed amount of product."], ["the rate constant equals 1/t", "1/t is proportional to the rate, not equal to k."]], "A fixed amount of reaction happens in time t, so rate ∝ 1/t."],
  ["What does a straight line sloping down on a concentration–time graph show?", "the reaction is zero order with respect to that reactant", [["first order", "First order gives a curve with constant half-life."], ["second order", "Second order gives a steeper curve with increasing half-lives."], ["the reaction has stopped", "A constant gradient means a constant rate."]], "Constant gradient: the rate doesn't depend on concentration."],
  ["How is the activation energy found from a graph of ln k against 1/T?", "Ea = −gradient × R", [["Ea = gradient × R", "The gradient is −Ea/R, so multiply by −R."], ["Ea = −gradient ÷ R", "Multiply by R."], ["Ea = the y-intercept", "The intercept is ln A."]], "ln k = −Ea/(RT) + ln A: the gradient is −Ea/R."],
  ["Why are samples quenched in a sampling method?", "to stop the reaction so the composition at that time can be measured", [["to speed the reaction up", "Quenching stops it."], ["to neutralise the titrant", "It freezes the reaction at the time of sampling."], ["to make the end point sharper", "It stops further reaction before titration."]], "Quenching (cooling, diluting or removing a catalyst) stops the reaction."],
  ["What does a constant half-life on a concentration–time graph show?", "the reaction is first order with respect to that reactant", [["zero order", "Zero order gives a straight line."], ["second order", "Second-order half-lives increase."], ["the rate is constant", "The rate falls as concentration falls."]], "Constant half-life is the signature of first order."]
];

type MD6 = { a: number; b: number; g: number };

export const md6: Pattern<MD6> = {
  pick(rng) {
    return { a: rng.int(0, RATE_Q.length - 1), b: rng.int(0, RATE_Q.length - 1), g: rng.int(-150, -40) * 100 };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => hashChoice(id, label, RATE_Q[i][0], RATE_Q[i][1], RATE_Q[i][2], RATE_Q[i][3]);
    if (difficulty === "easy") return { stem: "The rate of a reaction is investigated.", parts: [q("a", "(a)", p.a)] };
    if (difficulty === "medium") return { stem: "The rate of a reaction is investigated.", parts: [q("a", "(a)", p.a), q("b", "(b)", p.b)] };
    const ea = (-p.g * 8.31) / 1000;
    return {
      stem: `A graph of ln k against 1/T (in K\\(^{-1}\\)) is a straight line with gradient −${Math.abs(p.g)} K. [R = 8.31 J K\\(^{-1}\\) mol\\(^{-1}\\)]`,
      parts: [
        calc("a", "(a)", "Calculate the activation energy, in kJ mol\\(^{-1}\\). Give your answer to three significant figures.", { label: "\\(E_a\\) / kJ mol\\(^{-1}\\):", answer: rel(ea), errors: [{ match: rel(-ea), feedback: "Ea = −gradient × R, which is positive." }, { match: rel(ea * 1000), feedback: "Convert J to kJ." }] }, 2, [`M1 Ea = −gradient × R = ${Math.abs(p.g)} × 8.31`, `A1 ${sg(ea)} kJ mol⁻¹`], `Ea = −gradient × R = ${-p.g} × 8.31 = ${sg(ea * 1000)} J mol⁻¹ = ${sg(ea)} kJ mol⁻¹.`),
        q("b", "(b)", p.a)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MD7 · Heating and gas measurements
// ---------------------------------------------------------------------------

const NITRATES: Array<[string, number]> = [["Mg", 24.3], ["Ca", 40.1], ["Sr", 87.6], ["Ba", 137.3], ["Cu", 63.5], ["Zn", 65.4]];

type MD7 = { n: number; m: number; q: number };

export const md7: Pattern<MD7> = {
  pick(rng) {
    return { n: rng.int(0, NITRATES.length - 1), m: rng.int(40, 120) / 100, q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [el, ar] = NITRATES[p.n];
    if (difficulty === "easy") {
      return {
        stem: `Solid ${el === "Cu" ? "copper(II)" : el === "Zn" ? "zinc" : { Mg: "magnesium", Ca: "calcium", Sr: "strontium", Ba: "barium" }[el]} nitrate is heated strongly.`,
        parts: [
          pickOne("a", "(a)", "Which observations are made?", "brown fumes are given off and a glowing splint relights", [["a colourless gas that turns limewater milky", "Nitrates give NO₂ (brown) and O₂."], ["no change", "Group 2 and d-block nitrates decompose on heating."], ["a purple vapour", "That is iodine."]], "2M(NO₃)₂ → 2MO + 4NO₂ + O₂: brown NO₂ and O₂."),
          pickOne("b", "(b)", ["Why must the experiment be done in a fume cupboard?", "Why is the solid heated to constant mass?", "Why is a nitrate labelled oxidising?"][p.q], ["nitrogen dioxide is toxic", "to make sure decomposition is complete", "it releases oxygen, which helps other materials burn"][p.q], [[["oxygen is flammable", "Oxygen supports burning; NO₂ is the toxic gas."], ["the solid spits", "Fume cupboards remove toxic gas."], ["to keep the solid dry", "NO₂ is toxic."]], [["to dry the crucible", "The crucible is weighed empty."], ["to stop the solid melting", "Constant mass shows no more gas is lost."], ["to make the reaction faster", "It is about completion."]], [["it is toxic", "Oxidising means it releases oxygen."], ["it reacts with water", "Oxidising means it helps things burn."], ["it is corrosive", "The label is about releasing oxygen."]]][p.q] as Array<[string, string]>, ["NO₂ is a toxic gas.", "Repeat heating and weighing until the mass stops changing.", "Nitrates release O₂ and can intensify fires."][p.q])
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: "A student heats a nitrate in a crucible and weighs it once after heating.",
        parts: [pickOne("a", "(a)", "What extra step makes sure the decomposition is complete?", "reheat, cool and reweigh until two masses agree", [["heat for longer the first time", "Only repeated weighings show completion."], ["use a larger crucible", "Constant mass shows completion."], ["weigh while hot", "Weigh after cooling (in a desiccator)."]], "Heat to constant mass: repeat heating and weighing until the mass is unchanged."), pickOne("b", "(b)", "Why is the crucible cooled before weighing?", "a hot crucible causes convection currents that make the balance reading inaccurate", [["to stop the solid decomposing further", "The point is an accurate balance reading."], ["hot crucibles weigh more", "Convection currents disturb the reading."], ["to let the gas escape", "The gas escapes during heating."]], "Weigh at room temperature for an accurate reading.")]
      };
    }
    const Mr = ar + 124;
    const n = p.m / Mr;
    const vol = Number((n * 2.5 * 24000).toFixed(1));
    const arFound = p.m / (vol / 24000 / 2.5) - 124;
    return {
      stem: `M is a metal from Group 2 or the d block. Heating ${p.m.toFixed(2)} g of M(NO₃)₂ decomposes it completely: 2M(NO₃)₂ → 2MO + 4NO₂ + O₂. Together the gases occupy ${vol.toFixed(1)} cm\\(^3\\) at room temperature and pressure. [molar volume = 24 000 cm\\(^3\\) mol\\(^{-1}\\); \\(M_r\\) of NO₃ groups = 124]`,
      parts: [
        calc("a", "(a)", "Calculate the relative atomic mass of M.", { label: "\\(A_r\\):", answer: rel(arFound, 0.03), errors: [{ match: rel(p.m / (vol / 24000 / 2) - 124, 0.03), feedback: "Both gases count: 5 mol of gas per 2 mol of nitrate (2.5 per mol)." }] }, 3, [`M1 moles of gas = ${vol.toFixed(1)} ÷ 24 000 = ${sg(vol / 24000)}`, `M1 moles of nitrate = ÷ 2.5 = ${sg(vol / 24000 / 2.5)}; Mr = ${sg(p.m / (vol / 24000 / 2.5))}`, `A1 Ar = ${sg(arFound)}`], `Gas = ${sg(vol / 24000)} mol; nitrate = ${sg(vol / 24000 / 2.5)} mol; Mr = ${sg(p.m / (vol / 24000 / 2.5))}; Ar = Mr − 124 = ${sg(arFound)}.`, [{ id: "w", label: "Moles of nitrate:", answer: rel(n, 0.02), marks: 2 }]),
        pickOne("b", "(b)", "Identify M.", el, NITRATES.filter(([e]) => e !== el).slice(0, 3).map(([e, a]) => [e, `${e} has Ar ${a}.`] as [string, string]), `Ar ≈ ${sg(arFound)}: ${el} (${ar}).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MD8 · Electrochemical cell measurements
// ---------------------------------------------------------------------------

const HC: Array<[string, number]> = [["Zn²⁺/Zn", -0.76], ["Cu²⁺/Cu", 0.34], ["Ag⁺/Ag", 0.8], ["Fe²⁺/Fe", -0.44], ["Ni²⁺/Ni", -0.25], ["Pb²⁺/Pb", -0.13], ["Mg²⁺/Mg", -2.37]];
const SET = ["a salt bridge of filter paper soaked in saturated potassium nitrate", "a high-resistance voltmeter", "solutions at 1.00 mol dm⁻³", "a temperature of 298 K"];
const SET_BAD = ["a salt bridge soaked in potassium chloride (with silver ions present)", "an ammeter", "solutions at any concentration", "a copper wire as the salt bridge"];

type MD8 = { a: number; b: number; k: number };

export const md8: Pattern<MD8> = {
  pick(rng) {
    return { a: rng.int(0, HC.length - 1), b: rng.int(0, HC.length - 1), k: rng.int(0, 3) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const [A, ea] = HC[p.a];
    const [B, eb] = HC[p.b];
    const ec = Math.abs(ea - eb);
    const ePart = calc("a", "(a)", `A cell is made from the ${A} (E° = ${sv(ea)} V) and ${B} (E° = ${sv(eb)} V) half-cells. Calculate \\(E^\\circ_{cell}\\), in V.`, { label: "\\(E^\\circ_{cell}\\) / V:", answer: rel(ec, 0.005), errors: [] }, 1, [`B1 ${sv(ec)} V`], `E°cell = E°(positive) − E°(negative) = ${sv(Math.max(ea, eb))} − (${sv(Math.min(ea, eb))}) = ${sv(ec)} V.`);
    if (difficulty === "easy") return { stem: "Electrode potentials are measured in the laboratory.", parts: [ePart] };
    if (difficulty === "medium") {
      return {
        stem: "Electrode potentials are measured in the laboratory.",
        parts: [ePart, pickOne("b", "(b)", "How is a salt bridge made?", "filter paper soaked in saturated potassium nitrate solution", [["a copper wire", "Ions must flow: a wire carries electrons."], ["filter paper soaked in water", "It needs mobile ions."], ["filter paper soaked in potassium chloride with silver half-cells", "Cl⁻ would precipitate AgCl."]], "KNO₃ conducts by ions and forms no precipitates.")]
      };
    }
    const sel: SelectSpec = { type: "select", options: [...SET.map((t, i) => ({ id: `g${i}`, text: t })), ...SET_BAD.filter((_, i) => i !== p.k).map((t, i) => ({ id: `b${i}`, text: t }))], answers: SET.map((_, i) => `g${i}`) };
    const neg = ea < eb ? A : B;
    return {
      stem: "Electrode potentials are measured in the laboratory.",
      parts: [
        ePart,
        { id: "b", label: "(b)", stem: "Select everything needed to measure \\(E^\\circ_{cell}\\) accurately.", boxes: [{ id: "s", label: "Needed:", answer: sel }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: [`2 marks for: ${SET.join("; ")} (score = right ticks − wrong ticks)`, "1 mark for a score of 3"], explanation: `${SET.join("; ")}.` },
        pickOne("c", "(c)", "The cell is connected to a lamp for several hours. What happens to the negative electrode?", `the ${neg.split("/")[1]} electrode loses mass as it is oxidised`, [[`the ${neg.split("/")[1]} electrode gains mass`, "The negative electrode is oxidised: the metal dissolves."], ["nothing changes", "The metal at the negative electrode dissolves as ions."], ["it becomes the positive electrode", "The polarity doesn't change."]], `${neg.split("/")[1]} (more negative E°) is oxidised to ions, so it loses mass.`)
      ]
    };
  }
};
