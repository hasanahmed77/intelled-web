// Unit 3 quantitative practicals: titrations, mass and gas measurements, uncertainty, thermometric data
// (pattern catalogue: content/ial-chemistry/analysis/patterns/quantitative-practicals-i.md). Spec 3C.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, fmt, pickOne, plain, type Pattern } from "./common";

const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const neg = (v: number) => sg(v).replace("-", "−");
const rel = (v: number, r = 0.01): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: Math.min(v * (1 - r), v * (1 + r)), max: Math.max(v * (1 - r), v * (1 + r)) } });
const dp2 = (v: number): NumberSpec => ({ ...plain(Number(v.toFixed(2))), accuracy: { kind: "range", min: v - 0.006, max: v + 0.006 } });

// ---------------------------------------------------------------------------
// MD1 · Titration procedure and results
// ---------------------------------------------------------------------------

const RINSE: Array<[string, string, string, Array<[string, string]>, string]> = [
  ["the burette", "with water only", "the titre increases", [["the titre decreases", "Water dilutes the titrant, so more is needed."], ["no effect", "The titrant is diluted."]], "The titrant is diluted, so a larger volume is needed: titre too high. Rinse with the titrant."],
  ["the pipette", "with water only", "the titre decreases", [["the titre increases", "The pipetted solution is diluted: fewer moles, so less titrant."], ["no effect", "The solution in the pipette is diluted."]], "The 25.0 cm³ portion contains fewer moles, so less titrant is needed. Rinse with the solution it will deliver."],
  ["the conical flask", "with water, and left wet", "no effect", [["the titre increases", "Water doesn't change the moles in the flask."], ["the titre decreases", "The moles of solute pipetted are unchanged."]], "Extra water doesn't change the number of moles in the flask."],
  ["the conical flask", "with the solution from the pipette", "the titre increases", [["no effect", "Extra solution stays in the flask, adding moles."], ["the titre decreases", "There are more moles to react."]], "Solution left in the flask adds extra moles, so more titrant is needed."]
];
const ENDPOINT: Array<[string, string, string]> = [
  ["methyl orange", "sodium hydroxide being titrated with hydrochloric acid", "yellow to orange"],
  ["phenolphthalein", "ethanoic acid being titrated with sodium hydroxide", "colourless to pink"],
  ["methyl orange", "sodium carbonate being titrated with hydrochloric acid", "yellow to orange"],
  ["phenolphthalein", "hydrochloric acid being titrated with sodium hydroxide", "colourless to pink"]
];
const COLOURS = ["yellow to orange", "colourless to pink", "red to yellow", "pink to colourless", "orange to green"];

type MD1 = { r: number; e: number; t: number; c: number; x: number; m: number };

export const md1: Pattern<MD1> = {
  pick(rng) {
    return { r: rng.int(0, RINSE.length - 1), e: rng.int(0, ENDPOINT.length - 1), t: (rng.int(1100, 1350) * 2) / 100, c: rng.pick([0.1, 0.05]), x: rng.int(0, 3), m: rng.int(120, 200) / 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [ind, what, col] = ENDPOINT[p.e];
      const [app, how, eff, w, why] = RINSE[p.r];
      return {
        stem: `A titration is carried out with ${what}, using ${ind} as indicator.`,
        parts: [
          pickOne("a", "(a)", "What is the colour change at the end point?", col, COLOURS.filter((c) => c !== col).slice(0, 3).map((c) => [c, `${ind[0].toUpperCase() + ind.slice(1)} at this end point: ${col}.`] as [string, string]), `${ind[0].toUpperCase() + ind.slice(1)} goes ${col}.`),
          pickOne("b", "(b)", `What is the effect on the titre if ${app} is rinsed ${how} before use?`, eff, w, why)
        ]
      };
    }
    const r1 = p.t;
    const titres = [r1 + 0.6 + (p.x % 2) * 0.3, r1, r1 + 0.04 * ((p.x % 3) + 1) + 0.02, r1 + 0.45];
    const conc = [titres[1], titres[2]];
    const mean = (conc[0] + conc[1]) / 2;
    if (difficulty === "medium") {
      return {
        stem: `Titres (cm\\(^3\\)): rough ${titres[0].toFixed(2)}; run 1 ${titres[1].toFixed(2)}; run 2 ${titres[2].toFixed(2)}; run 3 ${titres[3].toFixed(2)}. Concordant titres agree within 0.20 cm\\(^3\\).`,
        parts: [
          calc("a", "(a)", "Calculate the mean of the concordant titres, in cm\\(^3\\), to two decimal places.", { label: "Mean titre / cm\\(^3\\):", answer: dp2(mean), errors: [{ match: dp2((titres[0] + titres[1] + titres[2] + titres[3]) / 4), feedback: "Leave out the rough titre and any titre that isn't concordant." }, { match: dp2((titres[1] + titres[2] + titres[3]) / 3), feedback: "Run 3 isn't within 0.20 cm³ of the others." }] }, 1, [`B1 ${mean.toFixed(2)} cm³`], `Runs 1 and 2 agree within 0.20 cm³: (${titres[1].toFixed(2)} + ${titres[2].toFixed(2)}) ÷ 2 = ${mean.toFixed(2)} cm³.`),
          pickOne("b", "(b)", `What is the effect on the titre if ${RINSE[p.r][0]} is rinsed ${RINSE[p.r][1]} before use?`, RINSE[p.r][2], RINSE[p.r][3], RINSE[p.r][4])
        ]
      };
    }
    // Na2CO3·nH2O: m g made up to 250 cm3; 25.0 cm3 titrated with HCl (2:1)
    const n = [10, 7, 1][p.x % 3];
    const Mr = 106 + 18 * n;
    const nCarb25 = (r1 * p.c) / 1000 / 2;
    const nCarb = nCarb25 * 10;
    const mass = Number((nCarb * Mr).toFixed(3));
    const mrFound = mass / nCarb;
    const nFound = (mrFound - 106) / 18;
    return {
      stem: `${mass.toFixed(3)} g of hydrated sodium carbonate, Na₂CO₃·nH₂O, is dissolved and made up to 250.0 cm\\(^3\\). 25.0 cm\\(^3\\) portions need a mean titre of ${r1.toFixed(2)} cm\\(^3\\) of ${p.c.toFixed(3)} mol dm\\(^{-3}\\) hydrochloric acid. Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂. [\\(M_r\\) Na₂CO₃ = 106, H₂O = 18]`,
      parts: [
        calc("a", "(a)", "Calculate the value of n (a whole number).", { label: "n =", answer: plain(Math.round(nFound)), errors: [] }, 4, [`M1 moles HCl = ${sg((r1 * p.c) / 1000)}; moles Na₂CO₃ in 25.0 cm³ = ÷ 2 = ${sg(nCarb25)}`, `M1 in 250 cm³ = × 10 = ${sg(nCarb)}`, `M1 Mr = ${mass.toFixed(3)} ÷ ${sg(nCarb)} = ${sg(mrFound, 4)}`, `A1 n = (${sg(mrFound, 4)} − 106) ÷ 18 = ${Math.round(nFound)}`], `Moles of HCl = ${sg((r1 * p.c) / 1000)}; Na₂CO₃ = ${sg(nCarb25)} per portion, ${sg(nCarb)} in total. Mr = ${sg(mrFound, 4)}; water = ${sg(mrFound - 106, 3)} ÷ 18 = ${Math.round(nFound)}.`, [
          { id: "w", label: "Moles of Na₂CO₃ in 250 cm\\(^3\\):", answer: rel(nCarb), marks: 2 },
          { id: "x", label: "\\(M_r\\) of the hydrated salt:", answer: rel(mrFound), marks: 1 }
        ])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MD2 · Mass and gas measurements
// ---------------------------------------------------------------------------

const GASM: Array<[string, number]> = [["butane", 58], ["propane", 44], ["carbon dioxide", 44], ["oxygen", 32], ["methane", 16], ["nitrogen", 28]];
const MASS_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why is the solid heated to constant mass?", "to make sure all the water (or gas) has been driven off and decomposition is complete", [["to make sure the crucible is dry", "The crucible is weighed empty first."], ["to stop the solid melting", "The point is complete decomposition."], ["so the mass can be read more precisely", "Repeating until the mass stops changing shows the reaction is complete."]], "When two weighings agree, no more gas or water is being lost."],
  ["Why is a lid placed loosely on the crucible?", "to let gas escape while stopping solid being lost", [["to stop air getting in", "Gas must escape."], ["to keep the temperature low", "It prevents spitting of solid."], ["to collect the water", "The water escapes as steam."]], "A loose lid lets gases out but stops solid spitting out."],
  ["Give a reason why the measured volume of gas may be lower than expected.", "some gas escaped before the bung was put in", [["the gas syringe was too large", "Its size doesn't lower the volume collected."], ["the reaction was too slow", "Waiting until it stops still collects all the gas."], ["too much acid was used", "Excess acid makes sure all the solid reacts."]], "Gas lost before sealing (or dissolving in water) gives a low volume."]
];
const CARB: Array<[string, number, number, string]> = [
  // compound decomposing, Mr, mass lost per mole, products
  ["calcium carbonate", 100.1, 44.0, "CaCO₃ → CaO + CO₂"],
  ["magnesium carbonate", 84.3, 44.0, "MgCO₃ → MgO + CO₂"],
  ["sodium hydrogencarbonate", 84.0, 31.0, "2NaHCO₃ → Na₂CO₃ + H₂O + CO₂ (62 g lost per 2 mol)"]
];

type MD2 = { g: number; v: number; q: number; c: number; f: number; m: number };

export const md2: Pattern<MD2> = {
  pick(rng) {
    return { g: rng.int(0, GASM.length - 1), v: rng.int(80, 240) * 0.5, q: rng.int(0, MASS_Q.length - 1), c: rng.int(0, CARB.length - 1), f: rng.int(30, 75), m: rng.int(200, 500) / 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") return { stem: "A hydrated salt is heated in a crucible to remove the water of crystallisation.", parts: [pickOne("a", "(a)", MASS_Q[p.q][0], MASS_Q[p.q][1], MASS_Q[p.q][2], MASS_Q[p.q][3])] };
    if (difficulty === "medium") {
      const [gas, M] = GASM[p.g];
      const mass = Number(((p.v / 24000) * M).toFixed(3));
      const mr = (mass / p.v) * 24000;
      return {
        stem: `A canister of ${gas} loses ${mass.toFixed(3)} g when ${p.v.toFixed(1)} cm\\(^3\\) of the gas is released and collected at room temperature and pressure. [molar volume = 24.0 dm\\(^3\\) mol\\(^{-1}\\)]`,
        parts: [
          calc("a", "(a)", "Calculate the molar mass of the gas, in g mol\\(^{-1}\\). Give your answer to two significant figures.", { label: "Molar mass:", answer: rel(mr, 0.05), errors: [{ match: rel((mass / p.v) * 24, 0.05), feedback: "Convert cm³ to dm³ (÷ 1000)." }] }, 2, [`M1 moles = ${p.v.toFixed(1)} ÷ 24 000 = ${sg(p.v / 24000)}`, `A1 ${sg(mr, 2)} g mol⁻¹`], `Moles = ${sg(p.v / 24000)}; M = ${mass.toFixed(3)} ÷ ${sg(p.v / 24000)} = ${sg(mr, 2)} g mol⁻¹.`),
          pickOne("b", "(b)", MASS_Q[2][0], MASS_Q[2][1], MASS_Q[2][2], MASS_Q[2][3])
        ]
      };
    }
    const [cmp, Mr, lossPerMol, eq] = CARB[p.c];
    const mCarb = (p.m * p.f) / 100;
    const loss = Number(((mCarb / Mr) * lossPerMol).toFixed(3));
    const pct = (((loss / lossPerMol) * Mr) / p.m) * 100;
    return {
      stem: `${p.m.toFixed(2)} g of a mixture of ${cmp} and sodium chloride is heated to constant mass; the mass falls by ${loss.toFixed(3)} g. ${eq}. Sodium chloride doesn't decompose.`,
      parts: [
        calc("a", "(a)", `What percentage of the mixture's mass is ${cmp}? Give your answer to three significant figures.`, { label: "Percentage:", answer: rel(pct), errors: [{ match: rel((loss / p.m) * 100), feedback: `The mass lost is the gas, not the ${cmp}: convert it to moles of ${cmp}.` }] }, 3, [`M1 moles of gas lost (or ${lossPerMol} g per mol of ${cmp}): ${loss.toFixed(3)} ÷ ${lossPerMol} = ${sg(loss / lossPerMol)}`, `M1 mass of ${cmp} = × ${Mr} = ${sg((loss / lossPerMol) * Mr)} g`, `A1 ${sg(pct)}%`], `${loss.toFixed(3)} g lost ÷ ${lossPerMol} = ${sg(loss / lossPerMol)} mol of ${cmp} = ${sg((loss / lossPerMol) * Mr)} g; ÷ ${p.m.toFixed(2)} × 100 = ${sg(pct)}%.`, [{ id: "w", label: `Mass of ${cmp} / g:`, answer: rel((loss / lossPerMol) * Mr), marks: 2 }])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MD3 · Uncertainty and evaluation
// ---------------------------------------------------------------------------

const APP: Array<[string, number, number]> = [
  // apparatus, uncertainty, typical value
  ["a 25.0 cm³ pipette", 0.06, 25.0], ["a 250 cm³ volumetric flask", 0.3, 250], ["a 50 cm³ measuring cylinder", 0.5, 50], ["a 10.0 cm³ pipette", 0.04, 10.0], ["a 100 cm³ measuring cylinder", 1.0, 100]
];
const EVAL: Array<[string, string, Array<[string, string]>, string]> = [
  ["A student wants to improve the accuracy of an enthalpy change found with a polystyrene cup. Which change helps most?", "add a lid and insulate the cup to reduce heat loss", [["use a larger beaker made of glass", "Glass conducts heat away more."], ["repeat the experiment", "Repeats improve reliability, not systematic heat loss."], ["use a thermometer with a larger range", "A smaller graduation helps more; heat loss is the main error."]], "Heat loss to the surroundings is the largest error; insulation reduces it."],
  ["Why is a small mass of solid less suitable for a mass-loss experiment?", "the percentage uncertainty in the mass is larger", [["it reacts too quickly", "The problem is the uncertainty in weighing."], ["it doesn't decompose", "It decomposes, but small mass changes are less precise."], ["the balance can't weigh small masses", "It can, but the relative uncertainty is larger."]], "The same absolute uncertainty is a larger percentage of a smaller mass."],
  ["What is the difference between accuracy and precision?", "accuracy is closeness to the true value; precision is how close repeated results are to each other", [["they mean the same thing", "Accurate means close to the true value; precise means repeatable."], ["precision is closeness to the true value", "That is accuracy."], ["accuracy depends only on the apparatus", "Method errors also affect accuracy."]], "Accurate: near the true value. Precise: results close together."]
];

type MD3 = { a: number; b: number; e: number; t: number };

export const md3: Pattern<MD3> = {
  pick(rng) {
    return { a: rng.int(0, APP.length - 1), b: rng.int(0, APP.length - 1), e: rng.int(0, EVAL.length - 1), t: rng.int(1500, 3000) / 100 };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return p.a !== p.b && Math.abs(APP[p.a][1] / APP[p.a][2] - APP[p.b][1] / APP[p.b][2]) > 1e-4;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const [app, u, v] = APP[p.a];
    const pu = (u / v) * 100;
    const pct = (id: string, label: string, a: [string, number, number]) => calc(id, label, `${a[0][0].toUpperCase() + a[0].slice(1)} has an uncertainty of ±${a[1]} cm\\(^3\\). Calculate the percentage uncertainty when it measures ${a[2]} cm\\(^3\\), to two significant figures.`, { label: "Uncertainty / %:", answer: rel((a[1] / a[2]) * 100, 0.03), errors: [] }, 1, [`B1 ${sg((a[1] / a[2]) * 100, 2)}%`], `${a[1]} ÷ ${a[2]} × 100 = ${sg((a[1] / a[2]) * 100, 2)}%.`);
    if (difficulty === "easy") {
      const pu2 = ((2 * 0.05) / p.t) * 100;
      return {
        stem: "Apparatus used in volumetric analysis has stated uncertainties.",
        parts: [
          pct("a", "(a)", APP[p.a]),
          calc("b", "(b)", `A burette reads to ±0.05 cm\\(^3\\). A titre of ${p.t.toFixed(2)} cm\\(^3\\) comes from two readings. Calculate its percentage uncertainty, to two significant figures.`, { label: "Uncertainty / %:", answer: rel(pu2, 0.03), errors: [{ match: rel(pu2 / 2, 0.03), feedback: "Two readings: the uncertainty is 2 × 0.05 cm³." }] }, 1, [`B1 ${sg(pu2, 2)}%`], `2 × 0.05 ÷ ${p.t.toFixed(2)} × 100 = ${sg(pu2, 2)}%.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const B = APP[p.b];
      const better = pu < (B[1] / B[2]) * 100 ? app : B[0];
      return {
        stem: `A student can measure a volume with ${app} (±${u} cm\\(^3\\) at ${v} cm\\(^3\\)) or ${B[0]} (±${B[1]} cm\\(^3\\) at ${B[2]} cm\\(^3\\)).`,
        parts: [pct("a", "(a)", APP[p.a]), pickOne("b", "(b)", "Which has the smaller percentage uncertainty?", better, [[better === app ? B[0] : app, "Compare uncertainty ÷ volume × 100 for each."]], `${app}: ${sg(pu, 2)}%; ${B[0]}: ${sg((B[1] / B[2]) * 100, 2)}%.`)]
      };
    }
    return { stem: "Evaluating experiments.", parts: [pickOne("a", "(a)", EVAL[p.e][0], EVAL[p.e][1], EVAL[p.e][2], EVAL[p.e][3]), pickOne("b", "(b)", EVAL[(p.e + 1) % EVAL.length][0], EVAL[(p.e + 1) % EVAL.length][1], EVAL[(p.e + 1) % EVAL.length][2], EVAL[(p.e + 1) % EVAL.length][3]), pct("c", "(c)", APP[p.a])] };
  }
};

// ---------------------------------------------------------------------------
// MD4 · Thermometric titrations
// ---------------------------------------------------------------------------

type MD4 = { v: number; c: number; t0: number; k: number };

export const md4: Pattern<MD4> = {
  pick(rng) {
    return { v: rng.int(140, 360) / 10, c: rng.pick([1.0, 2.0, 1.5]), t0: rng.int(180, 230) / 10, k: rng.int(-3, 3) };
  },
  build(p, difficulty): QuestionContent {
    // the temperature rise follows from ΔH ≈ −57 kJ mol⁻¹ (with a little experimental scatter)
    const vAcid = difficulty === "hard" ? 50 : 25;
    const tMax = Number((p.t0 + (57100 * (1 + p.k / 100) * ((p.c * p.v) / 1000)) / ((vAcid + p.v) * 4.18)).toFixed(1));
    const ext = `Best-fit lines through the rising and falling points meet at ${p.v.toFixed(1)} cm\\(^3\\) and ${tMax.toFixed(1)} °C.`;
    if (difficulty === "easy") {
      return {
        stem: `In a thermometric titration, ${p.c.toFixed(2)} mol dm\\(^{-3}\\) sodium hydroxide is added from a burette to 25.0 cm\\(^3\\) of hydrochloric acid. ${ext}`,
        parts: [
          calc("a", "(a)", "What volume of sodium hydroxide neutralises the acid, in cm\\(^3\\)?", { label: "Volume / cm\\(^3\\):", answer: dp2(p.v), errors: [] }, 1, [`B1 ${p.v.toFixed(1)} cm³`], `The end point is where the two lines meet: ${p.v.toFixed(1)} cm³.`),
          pickOne("b", "(b)", "Why are lines of best fit extrapolated, rather than using the highest temperature recorded?", "heat is lost to the surroundings, so the highest reading is lower than the true maximum", [["the thermometer can't read high temperatures", "Extrapolating corrects for heat loss."], ["the reaction is endothermic after the end point", "After the end point, cooler alkali and heat loss lower the temperature."], ["to make the graph look smoother", "It corrects for heat loss near the end point."]], "Heat loss means the peak reading underestimates the maximum; the intersection gives the end point and maximum.")
        ]
      };
    }
    const nOH = (p.c * p.v) / 1000;
    const cA = nOH / 0.025;
    const dH = -((50 + p.v) * 4.18 * (tMax - p.t0)) / nOH / 1000;
    if (difficulty === "medium") {
      return {
        stem: `In a thermometric titration, ${p.c.toFixed(2)} mol dm\\(^{-3}\\) sodium hydroxide is added to 25.0 cm\\(^3\\) of hydrochloric acid. ${ext}`,
        parts: [calc("a", "(a)", "Calculate the concentration of the hydrochloric acid, in mol dm\\(^{-3}\\). Give your answer to three significant figures.", { label: "Concentration:", answer: rel(cA), errors: [{ match: rel(nOH), feedback: "Divide the moles by the acid volume in dm³ (0.0250)." }] }, 2, [`M1 moles NaOH = ${p.c.toFixed(2)} × ${p.v.toFixed(1)} ÷ 1000 = ${sg(nOH)}`, `A1 ${sg(cA)} mol dm⁻³`], `Moles NaOH = ${sg(nOH)} = moles HCl (1 : 1); ÷ 0.0250 = ${sg(cA)} mol dm⁻³.`)]
      };
    }
    return {
      stem: `${p.c.toFixed(2)} mol dm\\(^{-3}\\) sodium hydroxide is added to 50.0 cm\\(^3\\) of hydrochloric acid at ${p.t0.toFixed(1)} °C. ${ext} Assume the solution has density 1.00 g cm\\(^{-3}\\) and specific heat capacity 4.18 J g\\(^{-1}\\) °C\\(^{-1}\\).`,
      parts: [calc("a", "(a)", "Calculate the enthalpy change of neutralisation, in kJ mol\\(^{-1}\\), using the total volume at the end point. Give your answer to three significant figures.", { label: "ΔH / kJ mol\\(^{-1}\\):", answer: rel(dH, 0.02), errors: [{ match: rel(-dH, 0.02), feedback: "The reaction is exothermic: ΔH is negative." }, { match: rel((dH * 50) / (50 + p.v), 0.02), feedback: "Use the total volume at the end point (acid + alkali)." }] }, 3, [`M1 Q = (50.0 + ${p.v.toFixed(1)}) × 4.18 × ${(tMax - p.t0).toFixed(1)} = ${sg((50 + p.v) * 4.18 * (tMax - p.t0))} J`, `M1 moles of water = ${sg(nOH)}`, `A1 ${neg(dH)} kJ mol⁻¹ (sign needed)`], `ΔT = ${(tMax - p.t0).toFixed(1)} °C; Q = ${sg((50 + p.v) * 4.18 * (tMax - p.t0))} J; ÷ ${sg(nOH)} mol = ${neg(dH)} kJ mol⁻¹.`, [{ id: "w", label: "Q / J:", answer: rel((50 + p.v) * 4.18 * (tMax - p.t0)), marks: 1 }])]
    };
  }
};
