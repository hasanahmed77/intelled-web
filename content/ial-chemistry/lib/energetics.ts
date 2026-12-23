// Energetics I: enthalpy changes, Hess's law and bond enthalpies (pattern catalogues:
// content/ial-chemistry/analysis/patterns/enthalpy-changes.md, hess-law-and-bond-enthalpies.md).
// Spec 2A, 2B, Unit 2. Values in kJ mol⁻¹; the sign is part of the answer.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, explain, fmt, perr, pickOne, plain, type Pattern, type Point } from "./common";
import { pickEquation } from "./equations";

const KJ = "/ kJ mol\\(^{-1}\\)";
const s3 = (v: number): NumberSpec => plain(v, 3);
const signed = (v: number, dp = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(dp)}`;
const m3 = (v: number) => fmt(v, 3).replace(/^-/, "−");
const signedInt = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(Math.round(v))}`;
const near = (v: number, tol = 1): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v - tol, max: v + tol } });
const flip = (v: number, fb = "Check the sign: an exothermic change has a negative ΔH."): Array<[number, string]> => [[-v, fb]];

// ---------------------------------------------------------------------------
// EC1 · Definitions, standard conditions and enthalpy profiles
// ---------------------------------------------------------------------------

const SIGNS: Array<[string, string, string]> = [
  ["standard enthalpy change of combustion", "always negative", "Combustion always releases energy: bonds made in CO₂ and H₂O are stronger than those broken."],
  ["standard enthalpy change of atomisation", "always positive", "Making gaseous atoms means breaking bonds, which always takes in energy."],
  ["standard enthalpy change of neutralisation", "always negative", "Forming water from H⁺ and OH⁻ always releases energy."],
  ["standard enthalpy change of formation", "can be positive or negative", "Most compounds have negative ΔfH, but some (e.g. benzene, NO) are positive."],
  ["first ionisation energy", "always positive", "Removing an electron from an atom always needs energy."],
  ["bond dissociation enthalpy", "always positive", "Breaking a bond always takes in energy."]
];
const DEF_EQ: Array<{ what: string; right: string; wrong: Array<[string, string]> }> = [
  { what: "the standard enthalpy change of formation of water", right: "H₂(g) + ½O₂(g) → H₂O(l)", wrong: [["2H₂(g) + O₂(g) → 2H₂O(l)", "Formation is for one mole of the compound."], ["H₂(g) + ½O₂(g) → H₂O(g)", "Water's standard state (298 K, 100 kPa) is liquid."], ["2H(g) + O(g) → H₂O(l)", "Formation starts from elements in their standard states, not gaseous atoms."]] },
  { what: "the standard enthalpy change of formation of ethanol", right: "2C(s) + 3H₂(g) + ½O₂(g) → C₂H₅OH(l)", wrong: [["C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)", "That is combustion of ethanol."], ["2C(g) + 6H(g) + O(g) → C₂H₅OH(l)", "Use elements in their standard states, not gaseous atoms."], ["4C(s) + 6H₂(g) + O₂(g) → 2C₂H₅OH(l)", "Formation is for one mole of the compound."]] },
  { what: "the standard enthalpy change of combustion of methane", right: "CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)", wrong: [["CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)", "Under standard conditions water is a liquid."], ["C(s) + 2H₂(g) → CH₄(g)", "That is formation of methane."], ["2CH₄(g) + 4O₂(g) → 2CO₂(g) + 4H₂O(l)", "Combustion is for one mole of the fuel."]] },
  { what: "the standard enthalpy change of combustion of ethanol", right: "C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)", wrong: [["C₂H₅OH(g) + 3O₂(g) → 2CO₂(g) + 3H₂O(g)", "Ethanol and water are liquids under standard conditions."], ["2C₂H₅OH(l) + 6O₂(g) → 4CO₂(g) + 6H₂O(l)", "Combustion is for one mole of the fuel."], ["C₂H₅OH(l) + 2O₂(g) → 2CO(g) + 3H₂O(l)", "Combustion in excess oxygen is complete: CO₂, not CO."]] },
  { what: "the standard enthalpy change of formation of sodium chloride", right: "Na(s) + ½Cl₂(g) → NaCl(s)", wrong: [["Na⁺(g) + Cl⁻(g) → NaCl(s)", "That is lattice formation, from gaseous ions."], ["2Na(s) + Cl₂(g) → 2NaCl(s)", "Formation is for one mole of the compound."], ["Na(g) + Cl(g) → NaCl(s)", "Use elements in their standard states: Na(s) and Cl₂(g)."]] },
  { what: "the standard enthalpy change of atomisation of chlorine", right: "½Cl₂(g) → Cl(g)", wrong: [["Cl₂(g) → 2Cl(g)", "Atomisation makes one mole of gaseous atoms; this makes two (it is the bond enthalpy)."], ["Cl₂(g) → Cl⁺(g) + Cl⁻(g)", "Atomisation makes atoms, not ions."], ["½Cl₂(l) → Cl(g)", "Chlorine is a gas under standard conditions."]] },
  { what: "the standard enthalpy change of combustion of propane", right: "C₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(l)", wrong: [["C₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(g)", "Under standard conditions water is a liquid."], ["C₃H₈(g) + 3½O₂(g) → 3CO(g) + 4H₂O(l)", "Combustion in excess oxygen is complete: CO₂, not CO."], ["2C₃H₈(g) + 10O₂(g) → 6CO₂(g) + 8H₂O(l)", "Combustion is for one mole of the fuel."]] }
];

type EC1 = { s: number; r: number; ts: number; p: number; d: number };

export const ec1: Pattern<EC1> = {
  pick(rng) {
    return { s: rng.int(0, SIGNS.length - 1), r: rng.int(-150, 150), ts: rng.int(40, 220), p: rng.int(0, 1), d: rng.int(0, DEF_EQ.length - 1) };
  },
  accept(p) {
    return Math.abs(p.r) >= 20 && p.r % 5 === 0 && p.ts % 5 === 0;
  },
  build(p, difficulty): QuestionContent {
    const conditions = pickOne("b", "(b)", "Which are standard conditions for enthalpy changes?", "100 kPa and a stated temperature, usually 298 K", [["101 kPa and 273 K", "Standard pressure is 100 kPa; 273 K is not the usual standard temperature."], ["1 atm and 0 °C", "That is s.t.p. for gases, not standard conditions for enthalpy."], ["any pressure, at 298 K", "Pressure must be 100 kPa."]], "Standard conditions: a pressure of 100 kPa, a stated temperature (usually 298 K), solutions at 1 mol dm⁻³, and every substance in its standard state.");
    if (difficulty === "easy") {
      const [what, right, why] = SIGNS[p.s];
      return { stem: "This question is about enthalpy changes.", parts: [pickOne("a", "(a)", `What is the sign of the ${what}?`, right, ["always negative", "always positive", "can be positive or negative", "always zero"].filter((x) => x !== right).map((x) => [x, why] as [string, string]), why), conditions] };
    }
    if (difficulty === "medium") {
      const dH = p.r;
      const ea = Math.max(dH, 0) + p.ts;
      const back = ea - dH;
      return {
        stem: `On an enthalpy profile for a reaction, the reactants are at 0 kJ mol\\(^{-1}\\), the transition state is at ${signedInt(ea)} kJ mol\\(^{-1}\\) and the products are at ${signedInt(dH)} kJ mol\\(^{-1}\\).`,
        parts: [
          calc("a", "(a)", "Give ΔH for the forward reaction.", { label: `ΔH ${KJ}:`, answer: plain(dH), errors: perr(dH, flip(dH, "ΔH = enthalpy of products − enthalpy of reactants, so watch the sign.")) }, 1, [`B1 ${signedInt(dH)}`], `ΔH = products − reactants = ${signedInt(dH)} − 0 = ${signedInt(dH)} kJ mol⁻¹ (${dH < 0 ? "exothermic" : "endothermic"}).`),
          calc("b", "(b)", "Give the activation energy for the forward reaction.", { label: `\\(E_a\\) ${KJ}:`, answer: plain(ea), errors: perr(ea, [[ea - dH, "That is the activation energy for the reverse reaction."], [p.ts, "Measure from the reactants up to the transition state."]]) }, 1, [`B1 ${ea}`], `\\(E_a\\) is the climb from the reactants (0) to the transition state: ${ea} kJ mol⁻¹.`),
          calc("c", "(c)", "Give the activation energy for the reverse reaction.", { label: `\\(E_a\\) (reverse) ${KJ}:`, answer: plain(back), errors: perr(back, [[ea, "That is the forward activation energy: the reverse starts from the products."]]) }, 1, [`B1 ${back}`], `The reverse reaction climbs from the products (${signedInt(dH)}) to the transition state (${signedInt(ea)}): ${back} kJ mol⁻¹. Check: \\(E_a\\)(reverse) = \\(E_a\\)(forward) − ΔH.`)
        ]
      };
    }
    const D = DEF_EQ[p.d];
    return { stem: "Standard enthalpy changes are defined for particular amounts and standard states.", parts: [pickEquation("a", "(a)", `Which equation represents ${D.what}?`, D.right, D.wrong, `${D.right}: one mole of the named substance, from or to substances in their standard states (298 K, 100 kPa).`), conditions] };
  }
};

// ---------------------------------------------------------------------------
// EC2 · Calorimetry
// ---------------------------------------------------------------------------

const ALCOHOLS: Array<{ name: string; f: string; M: number; dc: number }> = [
  { name: "methanol", f: "CH₃OH", M: 32.0, dc: -726 }, { name: "ethanol", f: "C₂H₅OH", M: 46.0, dc: -1367 }, { name: "propan-1-ol", f: "C₃H₇OH", M: 60.0, dc: -2021 }, { name: "butan-1-ol", f: "C₄H₉OH", M: 74.0, dc: -2676 }
];
const C_WATER = 4.18;
const REASONS: Point[] = [{ id: "loss", text: "Heat is lost to the surroundings (or incomplete combustion), so less of the energy heats the water", accept: [["heat loss|heat lost|energy lost|energy loss|lost to the surroundings|lost to surroundings|lost to the air|heats the air|heats the surroundings|heat escapes|incomplete combustion|not all|evaporat*|heats the beaker|heats the can|heat capacity of the|absorbed by the"]] }];

type EC2 = { w: number; dT: number; a: number; burnt: number; eff: number; v: number; vol: number; conc: number };

export const ec2: Pattern<EC2> = {
  pick(rng) {
    return { w: rng.pick([50, 100, 150, 200, 250]), dT: rng.int(80, 450) / 10, a: rng.int(0, ALCOHOLS.length - 1), burnt: rng.int(20, 90) / 100, eff: rng.int(35, 65) / 100, v: rng.int(0, 1), vol: rng.pick([25, 50]), conc: rng.pick([0.5, 1, 1.5, 2]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const Q = p.w * C_WATER * p.dT;
      return {
        stem: `A fuel heats ${p.w} g of water from 20.0 °C to ${(20 + p.dT).toFixed(1)} °C. [Specific heat capacity of water = 4.18 J g\\(^{-1}\\) K\\(^{-1}\\)]`,
        parts: [
          calc("a", "(a)", "Calculate the energy transferred to the water, in J. Give your answer to three significant figures.", { label: "Q / J:", answer: s3(Q), errors: perr(Q, [[p.w * C_WATER * (20 + p.dT), "Use the temperature change, not the final temperature."]]) }, 1, [`B1 Q = mcΔT = ${p.w} × 4.18 × ${p.dT.toFixed(1)} = ${fmt(Q, 3)} J`], `Q = mcΔT = ${p.w} × 4.18 × ${p.dT.toFixed(1)} = ${fmt(Q, 3)} J.`),
          explain("b", "(b)", "The value of ΔcH found this way is less exothermic than the Data Booklet value. Give one reason.", REASONS, 1, "Heat is lost to the surroundings, so less of the energy released heats the water (combustion may also be incomplete).")
        ]
      };
    }
    if (difficulty === "medium") {
      const A = ALCOHOLS[p.a];
      let burnt = p.burnt;
      while ((-A.dc * 1000 * (burnt / A.M) * p.eff) / (p.w * C_WATER) < 5) burnt += 0.3;
      p = { ...p, burnt: Number(burnt.toFixed(2)) };
      const n = p.burnt / A.M;
      const dT = Number(((-A.dc * 1000 * n * p.eff) / (p.w * C_WATER)).toFixed(1));
      const Q = p.w * C_WATER * dT;
      const dH = -(Q / 1000) / n;
      return {
        stem: `A spirit burner containing ${A.name}, ${A.f}, heats ${p.w} g of water. The burner loses ${p.burnt.toFixed(2)} g of ${A.name} and the temperature of the water rises by ${dT.toFixed(1)} °C. [Specific heat capacity of water = 4.18 J g\\(^{-1}\\) K\\(^{-1}\\); \\(M_r\\) of ${A.name} = ${A.M.toFixed(1)}]`,
        parts: [
          calc("a", "(a)", `Calculate the enthalpy change of combustion of ${A.name}. Give your answer to three significant figures, with a sign.`, { label: `\\(\\Delta_c H\\) ${KJ}:`, answer: s3(dH), errors: perr(dH, [[-dH, "Combustion is exothermic, so ΔcH is negative."], [-(p.burnt * C_WATER * dT / 1000) / n, `Use the mass of water (${p.w} g) in Q = mcΔT, not the mass of fuel.`]]) }, 3, [`M1 Q = ${p.w} × 4.18 × ${dT.toFixed(1)} = ${fmt(Q, 4)} J`, `M1 amount = ${p.burnt.toFixed(2)} ÷ ${A.M.toFixed(1)} = ${n.toPrecision(3)} mol`, `A1 ΔcH = −${fmt(Q / 1000, 4)} ÷ ${n.toPrecision(3)} = ${m3(dH)} kJ mol⁻¹ (negative sign needed)`], `Q = mcΔT = ${p.w} × 4.18 × ${dT.toFixed(1)} = ${fmt(Q, 4)} J = ${fmt(Q / 1000, 4)} kJ. Amount = ${p.burnt.toFixed(2)} ÷ ${A.M.toFixed(1)} = ${n.toPrecision(3)} mol. ΔcH = −${fmt(Q / 1000, 4)} ÷ ${n.toPrecision(3)} = ${m3(dH)} kJ mol⁻¹ (negative: heat is released).`, [{ id: "w", label: "Q / J:", answer: s3(Q), marks: 1 }, { id: "x", label: `Amount of ${A.name} / mol:`, answer: s3(n), marks: 1 }]),
          explain("b", "(b)", `The Data Booklet value is ${A.dc} kJ mol\\(^{-1}\\). Give one reason why the experimental value is less exothermic.`, REASONS, 1, "Heat is lost to the surroundings, so less of the energy released heats the water (combustion may also be incomplete).")
        ]
      };
    }
    // Hard: neutralisation or displacement in a polystyrene cup.
    const neut = p.v === 0;
    const total = neut ? 2 * p.vol : p.vol;
    const n = (p.vol / 1000) * p.conc;
    const dTrue = neut ? -57.1 : -217;
    const dT = Number(((-dTrue * 1000 * n * 0.92) / (total * C_WATER)).toFixed(1));
    const Q = total * C_WATER * dT;
    const dH = -(Q / 1000) / n;
    const stem = neut
      ? `${p.vol} cm\\(^3\\) of ${p.conc.toFixed(2)} mol dm\\(^{-3}\\) hydrochloric acid is mixed with ${p.vol} cm\\(^3\\) of ${p.conc.toFixed(2)} mol dm\\(^{-3}\\) sodium hydroxide solution in a polystyrene cup. The temperature rises by ${dT.toFixed(1)} °C. Assume the solution has a density of 1.00 g cm\\(^{-3}\\) and a specific heat capacity of 4.18 J g\\(^{-1}\\) K\\(^{-1}\\).`
      : `Excess zinc powder is added to ${p.vol} cm\\(^3\\) of ${p.conc.toFixed(2)} mol dm\\(^{-3}\\) copper(II) sulfate solution in a polystyrene cup. The temperature rises by ${dT.toFixed(1)} °C. Assume the solution has a density of 1.00 g cm\\(^{-3}\\) and a specific heat capacity of 4.18 J g\\(^{-1}\\) K\\(^{-1}\\).`;
    const what = neut ? "the enthalpy change of neutralisation, per mole of water formed" : "the enthalpy change for the reaction, per mole of copper(II) sulfate";
    return {
      stem,
      parts: [
        calc("a", "(a)", `Calculate ${what}. Give your answer to three significant figures, with a sign.`, { label: `ΔH ${KJ}:`, answer: s3(dH), errors: perr(dH, [[-dH, "The temperature rose, so the reaction is exothermic: ΔH is negative."], ...(neut ? ([[-(p.vol * C_WATER * dT / 1000) / n, `Use the total volume of solution (${total} cm³), not just one of them.`]] as Array<[number, string]>) : [])]) }, 3, [`M1 Q = ${total} × 4.18 × ${dT.toFixed(1)} = ${fmt(Q, 4)} J`, `M1 amount = ${p.vol} ÷ 1000 × ${p.conc.toFixed(2)} = ${n.toPrecision(3)} mol`, `A1 ΔH = ${m3(dH)} kJ mol⁻¹ (negative sign needed)`], `Mass of solution = ${total} g, so Q = ${total} × 4.18 × ${dT.toFixed(1)} = ${fmt(Q, 4)} J. Amount = ${n.toPrecision(3)} mol. ΔH = −${fmt(Q / 1000, 4)} ÷ ${n.toPrecision(3)} = ${m3(dH)} kJ mol⁻¹.`, [{ id: "w", label: "Q / J:", answer: s3(Q), marks: 1 }, { id: "x", label: "Amount / mol:", answer: s3(n), marks: 1 }]),
        pickOne("b", "(b)", "Why is a polystyrene cup used rather than a glass beaker?", "polystyrene is a good thermal insulator, so less heat is lost", [["polystyrene doesn't react with acids", "Glass doesn't react either; the point is insulation."], ["polystyrene has a high specific heat capacity, so it absorbs the heat", "We want the solution, not the cup, to take the heat."], ["polystyrene makes the reaction faster", "The cup doesn't change the rate."]], "Polystyrene is a poor conductor of heat and has a low heat capacity, so nearly all the energy goes into the solution.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EC3 · Trends in ΔcH
// ---------------------------------------------------------------------------

const ALKANE_DC: Array<[string, number]> = [["methane", -890], ["ethane", -1560], ["propane", -2219], ["butane", -2877], ["pentane", -3509], ["hexane", -4163], ["heptane", -4817], ["octane", -5470]];
const ALCOHOL_DC: Array<[string, number]> = [["methanol", -726], ["ethanol", -1367], ["propan-1-ol", -2021], ["butan-1-ol", -2676], ["pentan-1-ol", -3329], ["hexan-1-ol", -3984]];
const MR: Record<string, number> = { methane: 16.0, ethane: 30.0, propane: 44.0, butane: 58.0, pentane: 72.0, hexane: 86.0, heptane: 100.0, octane: 114.0, methanol: 32.0, ethanol: 46.0, "propan-1-ol": 60.0, "butan-1-ol": 74.0, "pentan-1-ol": 88.0, "hexan-1-ol": 102.0 };
const INCREMENT: Point[] = [
  { id: "ch2", text: "Each member has one more CH2 group than the last", accept: [["ch2|one more carbon|one extra carbon|extra carbon|additional carbon|one carbon and two hydrogen*"]] },
  { id: "bonds", text: "So each extra CH2 means the same extra bonds broken (one C–C and two C–H) and made (in CO2 and H2O)", accept: [["same|extra|additional|constant|equal|one more|1 more", "c-c|c–c|c-h|c–h|c=o|o-h|o–h|bond*"]] }
];

type EC3 = { k: number; others: number[]; miss: number; v: number };

export const ec3: Pattern<EC3> = {
  pick(rng) {
    return { k: rng.int(0, ALKANE_DC.length - 1), others: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]), miss: rng.int(1, 6), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [name, dc] = ALKANE_DC[p.k];
    if (difficulty === "easy") {
      return { stem: `An alkane has a standard enthalpy change of combustion of ${dc} kJ mol\\(^{-1}\\).`, parts: [pickOne("a", "(a)", "Which alkane is it? Use the trend: each extra CH₂ adds about −650 kJ mol⁻¹, starting from methane at −890 kJ mol⁻¹.", name, p.others.filter((k) => k !== p.k).slice(0, 3).map((k) => [ALKANE_DC[k][0], `${ALKANE_DC[k][0]}: ${ALKANE_DC[k][1]} kJ mol⁻¹.`] as [string, string]), `Counting from methane (−890) in steps of about −650 kJ mol⁻¹ reaches ${dc} at ${name}.`)] };
    }
    const SER = p.v === 0 ? ALKANE_DC : ALCOHOL_DC;
    const mi = Math.min(p.miss, SER.length - 2);
    const shown = SER.slice(Math.max(0, mi - 2), mi + 3);
    const missing = SER[mi];
    const table = shown.map(([n, v]) => `${n}: ${n === missing[0] ? "?" : v}`).join("; ");
    const est = calc("a", "(a)", `Values of \\(\\Delta_c H\\) / kJ mol\\(^{-1}\\): ${table}. Estimate \\(\\Delta_c H\\) of ${missing[0]}.`, { label: `\\(\\Delta_c H\\) ${KJ}:`, answer: near(missing[1], 40), errors: perr(missing[1], [[-missing[1], "Combustion is exothermic: the value is negative."]]) }, 1, [`B1 ${missing[1]} (allow ±40)`], `The values change by about −650 kJ mol⁻¹ per CH₂, so ${missing[0]} is about ${missing[1]} kJ mol⁻¹.`);
    const series = p.v === 0 ? "alkanes" : "alcohols";
    if (difficulty === "medium") return { stem: `The standard enthalpy changes of combustion of the ${series} change steadily along the series.`, parts: [est, pickOne("b", "(b)", "Why does ΔcH become more negative along the series?", "each molecule has more bonds, and more bonds are made in the products than are broken", [["the molecules have stronger intermolecular forces", "Intermolecular forces affect boiling temperature, not ΔcH much."], ["larger molecules have weaker C–H bonds", "Bond strengths stay about the same."], ["larger molecules burn faster", "Rate doesn't change the enthalpy change."]], "Each CH₂ adds the same bonds to break and more C=O and O–H bonds made in the products, so more energy is released per mole.")] };
    const [gname, gdc] = SER[p.k % SER.length];
    const perGram = -gdc / MR[gname];
    const pg = calc("c", "(c)", `Calculate the energy released per gram when ${gname} (\\(M_r\\) = ${MR[gname].toFixed(1)}) burns completely, using \\(\\Delta_c H\\) = ${gdc} kJ mol\\(^{-1}\\). Give your answer to three significant figures.`, { label: "Energy / kJ g\\(^{-1}\\):", answer: s3(perGram), errors: perr(perGram, [[-gdc * MR[gname], "Divide by the molar mass, don't multiply."]]) }, 1, [`B1 ${gdc * -1} ÷ ${MR[gname].toFixed(1)} = ${perGram.toPrecision(3)}`], `Energy per gram = ${-gdc} ÷ ${MR[gname].toFixed(1)} = ${perGram.toPrecision(3)} kJ g⁻¹.`);
    return { stem: `The standard enthalpy changes of combustion of the ${series} change steadily along the series.`, parts: [pg, est, explain("b", "(b)", "Explain why ΔcH changes by about the same amount from one member of the series to the next.", INCREMENT, 2, "Each member has one more CH2 group than the last. So each extra CH2 means the same extra bonds broken (one C–C and two C–H) and made (in CO2 and H2O), giving the same extra energy.")].map((x, i) => ({ ...x, id: ["a", "b", "c"][i], label: ["(a)", "(b)", "(c)"][i] })) };
  }
};

// ---------------------------------------------------------------------------
// HL1 · Hess's law
// ---------------------------------------------------------------------------

type Sp = [number, string, number]; // coefficient, formula (display), ΔfH
const FORM: Array<{ l: Sp[]; r: Sp[]; easy?: boolean }> = [
  { l: [[1, "CaCO₃(s)", -1206.9]], r: [[1, "CaO(s)", -635.1], [1, "CO₂(g)", -393.5]], easy: true },
  { l: [[1, "C₂H₄(g)", 52.3], [1, "H₂(g)", 0]], r: [[1, "C₂H₆(g)", -84.7]], easy: true },
  { l: [[1, "NH₃(g)", -46.1], [1, "HCl(g)", -92.3]], r: [[1, "NH₄Cl(s)", -314.4]], easy: true },
  { l: [[1, "MgCO₃(s)", -1095.8]], r: [[1, "MgO(s)", -601.7], [1, "CO₂(g)", -393.5]], easy: true },
  { l: [[1, "C₂H₄(g)", 52.3], [1, "H₂O(g)", -241.8]], r: [[1, "C₂H₅OH(l)", -277.1]], easy: true },
  { l: [[1, "CuO(s)", -157.3], [1, "H₂(g)", 0]], r: [[1, "Cu(s)", 0], [1, "H₂O(l)", -285.8]], easy: true },
  { l: [[1, "PCl₃(l)", -319.7], [1, "Cl₂(g)", 0]], r: [[1, "PCl₅(s)", -443.5]], easy: true },
  { l: [[1, "ZnO(s)", -348.3], [1, "C(s)", 0]], r: [[1, "Zn(s)", 0], [1, "CO(g)", -110.5]], easy: true },
  { l: [[1, "BaCO₃(s)", -1216.3]], r: [[1, "BaO(s)", -553.5], [1, "CO₂(g)", -393.5]], easy: true },
  { l: [[1, "CO(g)", -110.5], [1, "H₂O(g)", -241.8]], r: [[1, "CO₂(g)", -393.5], [1, "H₂(g)", 0]], easy: true },
  { l: [[1, "SO₃(g)", -395.7], [1, "H₂O(l)", -285.8]], r: [[1, "H₂SO₄(l)", -814.0]], easy: true },
  { l: [[1, "CH₄(g)", -74.8], [2, "O₂(g)", 0]], r: [[1, "CO₂(g)", -393.5], [2, "H₂O(l)", -285.8]] },
  { l: [[1, "C₂H₅OH(l)", -277.1], [3, "O₂(g)", 0]], r: [[2, "CO₂(g)", -393.5], [3, "H₂O(l)", -285.8]] },
  { l: [[1, "Fe₂O₃(s)", -824.2], [3, "CO(g)", -110.5]], r: [[2, "Fe(s)", 0], [3, "CO₂(g)", -393.5]] },
  { l: [[2, "NaHCO₃(s)", -950.8]], r: [[1, "Na₂CO₃(s)", -1130.7], [1, "H₂O(l)", -285.8], [1, "CO₂(g)", -393.5]] },
  { l: [[4, "NH₃(g)", -46.1], [5, "O₂(g)", 0]], r: [[4, "NO(g)", 90.3], [6, "H₂O(g)", -241.8]] },
  { l: [[1, "C₃H₈(g)", -104.5], [5, "O₂(g)", 0]], r: [[3, "CO₂(g)", -393.5], [4, "H₂O(l)", -285.8]] },
  { l: [[2, "Al(s)", 0], [1, "Fe₂O₃(s)", -824.2]], r: [[1, "Al₂O₃(s)", -1675.7], [2, "Fe(s)", 0]] },
  { l: [[2, "SO₂(g)", -296.8], [1, "O₂(g)", 0]], r: [[2, "SO₃(g)", -395.7]] },
  { l: [[2, "NO(g)", 90.3], [1, "O₂(g)", 0]], r: [[2, "NO₂(g)", 33.2]] },
  { l: [[2, "H₂S(g)", -20.6], [3, "O₂(g)", 0]], r: [[2, "SO₂(g)", -296.8], [2, "H₂O(l)", -285.8]] },
  { l: [[1, "CH₄(g)", -74.8], [1, "H₂O(g)", -241.8]], r: [[1, "CO(g)", -110.5], [3, "H₂(g)", 0]] }
];
const EASY_FORM = FORM.filter((x) => x.easy);
const MED_FORM = FORM.filter((x) => !x.easy);
const sum = (list: Sp[]) => list.reduce((a, [c, , h]) => a + c * h, 0);
const eqStr = (l: Sp[], r: Sp[]) => `${l.map(([c, s]) => `${c === 1 ? "" : c}${s}`).join(" + ")} → ${r.map(([c, s]) => `${c === 1 ? "" : c}${s}`).join(" + ")}`;
const dataLine = (list: Sp[]) => [...new Map(list.filter(([, , h]) => h !== 0).map(([, s, h]) => [s, h])).entries()].map(([s, h]) => `${s} ${signed(h)}`).join("; ");
const COMB: Array<{ name: string; formula: string; c: number; h: number; o: number; dc: number }> = [
  { name: "methane", formula: "CH₄(g)", c: 1, h: 2, o: 0, dc: -890.3 }, { name: "ethanol", formula: "C₂H₅OH(l)", c: 2, h: 3, o: 0.5, dc: -1367.3 },
  { name: "propane", formula: "C₃H₈(g)", c: 3, h: 4, o: 0, dc: -2219.2 }, { name: "benzene", formula: "C₆H₆(l)", c: 6, h: 3, o: 0, dc: -3267.6 },
  { name: "butane", formula: "C₄H₁₀(g)", c: 4, h: 5, o: 0, dc: -2877.5 }, { name: "methanol", formula: "CH₃OH(l)", c: 1, h: 2, o: 0.5, dc: -726.0 },
  { name: "ethane", formula: "C₂H₆(g)", c: 2, h: 3, o: 0, dc: -1559.7 }, { name: "propan-1-ol", formula: "C₃H₇OH(l)", c: 3, h: 4, o: 0.5, dc: -2021.0 }
];
const DC_C = -393.5;
const DC_H2 = -285.8;

const HESS_IDEAS: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Why is the standard enthalpy change of formation of oxygen, O₂(g), zero?", "it is an element in its standard state", [["oxygen doesn't burn", "Combustion has nothing to do with it."], ["oxygen is a gas", "Being a gas isn't the reason; any element in its standard state has ΔfH = 0."], ["no bonds are broken when it forms", "The definition sets ΔfH = 0 for elements in their standard states."]], "Forming an element in its standard state from itself involves no change, so ΔfH = 0 by definition."),
  () => pickOne("b", "(b)", "What does Hess's law state?", "the enthalpy change for a reaction is independent of the route taken", [["energy can't be created or destroyed in a reaction", "That is the law of conservation of energy, which Hess's law follows from."], ["the enthalpy change depends on the catalyst used", "A catalyst changes the route but not ΔH."], ["the enthalpy change is the same as the activation energy", "Activation energy and ΔH are different quantities."]], "Hess's law: the overall enthalpy change depends only on the start and end states, not the route."),
  () => pickOne("b", "(b)", "Why is Hess's law useful?", "it lets enthalpy changes that can't be measured directly be calculated", [["it makes reactions go faster", "Hess's law is about energy, not rate."], ["it gives the activation energy of a reaction", "Activation energies can't be found from Hess cycles."], ["it shows which reactions are reversible", "It says nothing about reversibility."]], "Using reactions that can be measured, a cycle gives the enthalpy change of one that can't."),
  () => pickOne("b", "(b)", "A reaction is reversed. What happens to its enthalpy change?", "it has the same size but the opposite sign", [["it stays exactly the same", "Reversing a reaction reverses the energy transfer."], ["it becomes zero", "Only the sign changes."], ["it doubles", "Doubling the equation would double ΔH; reversing changes the sign."]], "Reversing a reaction changes the sign of ΔH, keeping its size.")
];

type HL1 = { e: number; m: number; c: number; q: number };

export const hl1: Pattern<HL1> = {
  pick(rng) {
    return { e: rng.int(0, EASY_FORM.length - 1), m: rng.int(0, MED_FORM.length - 1), c: rng.int(0, COMB.length - 1), q: rng.int(0, HESS_IDEAS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty !== "hard") {
      const F = difficulty === "easy" ? EASY_FORM[p.e] : MED_FORM[p.m];
      const P = sum(F.r);
      const R = sum(F.l);
      const dH = P - R;
      const stem = `Use the standard enthalpy changes of formation, in kJ mol\\(^{-1}\\), to calculate ΔH for this reaction: ${eqStr(F.l, F.r)}. [ΔfH: ${dataLine([...F.l, ...F.r])}; elements 0]`;
      const errs = perr(dH, [[R - P, "ΔH = Σ ΔfH(products) − Σ ΔfH(reactants), not the other way round."], [F.r.reduce((a, [, , h]) => a + h, 0) - F.l.reduce((a, [, , h]) => a + h, 0), "Multiply each ΔfH by its coefficient in the equation."]]);
      if (difficulty === "easy") return { stem: "This question is about Hess's law.", parts: [calc("a", "(a)", `${stem} Give your answer to one decimal place.`, { label: `ΔH ${KJ}:`, answer: { ...plain(dH), accuracy: { kind: "dp", dp: 1 } }, errors: errs }, 2, [`M1 Σ products − Σ reactants: (${signed(P)}) − (${signed(R)})`, `A1 ${signed(dH)} (sign needed)`], `ΔH = Σ ΔfH(products) − Σ ΔfH(reactants) = (${signed(P)}) − (${signed(R)}) = ${signed(dH)} kJ mol⁻¹.`, [{ id: "w", label: `Σ ΔfH(products) ${KJ}:`, answer: { ...plain(P), accuracy: { kind: "dp", dp: 1 } }, marks: 1 }]), HESS_IDEAS[p.q]()] };
      return { stem: "This question is about Hess's law.", parts: [calc("a", "(a)", `${stem} Give your answer to one decimal place.`, { label: `ΔH ${KJ}:`, answer: { ...plain(dH), accuracy: { kind: "dp", dp: 1 } }, errors: errs }, 3, [`M1 Σ ΔfH(products) = ${signed(P)} (with coefficients)`, `M1 Σ ΔfH(reactants) = ${signed(R)}`, `A1 ΔH = ${signed(dH)} (sign needed)`], `Products: ${F.r.map(([c, s, h]) => `${c} × ${signed(h)} (${s})`).join(" + ")} = ${signed(P)}. Reactants: ${F.l.map(([c, s, h]) => `${c} × ${signed(h)} (${s})`).join(" + ")} = ${signed(R)}. ΔH = ${signed(P)} − (${signed(R)}) = ${signed(dH)} kJ mol⁻¹.`, [{ id: "w", label: `Σ ΔfH(products) ${KJ}:`, answer: { ...plain(P), accuracy: { kind: "dp", dp: 1 } }, marks: 1 }, { id: "x", label: `Σ ΔfH(reactants) ${KJ}:`, answer: { ...plain(R), accuracy: { kind: "dp", dp: 1 } }, marks: 1 }]), HESS_IDEAS[p.q]()] };
    }
    const C = COMB[p.c];
    const elems = C.c * DC_C + C.h * DC_H2;
    const dfH = elems - C.dc;
    const formEq = `${C.c === 1 ? "" : C.c}C(s) + ${C.h === 1 ? "" : C.h}H₂(g)${C.o ? " + ½O₂(g)" : ""} → ${C.formula}`;
    return {
      stem: `The standard enthalpy change of formation of ${C.name} can't be measured directly. ${formEq} [ΔcH / kJ mol\\(^{-1}\\): C(s) ${signed(DC_C)}; H₂(g) ${signed(DC_H2)}; ${C.formula} ${signed(C.dc)}]`,
      parts: [
        calc("a", "(a)", `Use the enthalpy changes of combustion to calculate the standard enthalpy change of formation of ${C.name}. Give your answer to one decimal place.`, { label: `\\(\\Delta_f H\\) ${KJ}:`, answer: { ...plain(dfH), accuracy: { kind: "dp", dp: 1 } }, errors: perr(dfH, [[-dfH, "With combustion data, ΔH = Σ ΔcH(reactants) − Σ ΔcH(products)."], [DC_C + DC_H2 - C.dc, "Multiply each ΔcH by the number of moles in the formation equation."]]) }, 3, [`M1 Σ ΔcH(reactants) = ${C.c} × (${signed(DC_C)}) + ${C.h} × (${signed(DC_H2)}) = ${signed(elems)}`, `M1 ΔfH = Σ ΔcH(reactants) − ΔcH(${C.name})`, `A1 ${signed(dfH)}`], `Both sides burn to the same CO₂ and H₂O. ΔfH = Σ ΔcH(reactants) − ΔcH(product) = ${signed(elems)} − (${signed(C.dc)}) = ${signed(dfH)} kJ mol⁻¹.`, [{ id: "w", label: `Σ ΔcH(reactants) ${KJ}:`, answer: { ...plain(elems), accuracy: { kind: "dp", dp: 1 } }, marks: 2 }]),
        pickOne("b", "(b)", `Why can't the enthalpy change of formation of ${C.name} be measured directly?`, "carbon and hydrogen don't react directly to give only this product", [["the reaction is too exothermic to measure", "The problem is that the reaction doesn't happen cleanly, not the size of ΔH."], [`${C.name} is unstable`, `${C.name[0].toUpperCase() + C.name.slice(1)} is stable; it just can't be made directly from its elements.`], ["the elements are gases", "Carbon is a solid; the issue is that they don't combine to give only this compound."]], "The elements don't react directly to give just this compound, so Hess's law uses reactions that can be measured.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// HL2 · Mean bond enthalpies
// ---------------------------------------------------------------------------

const BE: Record<string, number> = { "H–H": 436, "C–H": 413, "C–C": 347, "C=C": 612, "O=O": 498, "C=O": 805, "O–H": 464, "Cl–Cl": 243, "H–Cl": 432, "Br–Br": 193, "H–Br": 366, "C–Cl": 346, "C–Br": 290, "N≡N": 945, "N–H": 391, "I–I": 151, "H–I": 299, "F–F": 158, "H–F": 568 };
type Bonds = Array<[number, string]>;
const BOND_RX: Array<{ eq: string; broken: Bonds; made: Bonds; hard?: boolean }> = [
  { eq: "H₂(g) + Cl₂(g) → 2HCl(g)", broken: [[1, "H–H"], [1, "Cl–Cl"]], made: [[2, "H–Cl"]] },
  { eq: "H₂(g) + Br₂(g) → 2HBr(g)", broken: [[1, "H–H"], [1, "Br–Br"]], made: [[2, "H–Br"]] },
  { eq: "H₂(g) + I₂(g) → 2HI(g)", broken: [[1, "H–H"], [1, "I–I"]], made: [[2, "H–I"]] },
  { eq: "N₂(g) + 3H₂(g) → 2NH₃(g)", broken: [[1, "N≡N"], [3, "H–H"]], made: [[6, "N–H"]] },
  { eq: "2H₂(g) + O₂(g) → 2H₂O(g)", broken: [[2, "H–H"], [1, "O=O"]], made: [[4, "O–H"]] },
  { eq: "H₂(g) + F₂(g) → 2HF(g)", broken: [[1, "H–H"], [1, "F–F"]], made: [[2, "H–F"]] },
  { eq: "CH₄(g) + Cl₂(g) → CH₃Cl(g) + HCl(g)", broken: [[4, "C–H"], [1, "Cl–Cl"]], made: [[3, "C–H"], [1, "C–Cl"], [1, "H–Cl"]] },
  { eq: "CH₄(g) + Br₂(g) → CH₃Br(g) + HBr(g)", broken: [[4, "C–H"], [1, "Br–Br"]], made: [[3, "C–H"], [1, "C–Br"], [1, "H–Br"]] },
  { eq: "C₂H₆(g) + Cl₂(g) → C₂H₅Cl(g) + HCl(g)", broken: [[6, "C–H"], [1, "C–C"], [1, "Cl–Cl"]], made: [[5, "C–H"], [1, "C–C"], [1, "C–Cl"], [1, "H–Cl"]] },
  { eq: "2HI(g) → H₂(g) + I₂(g)", broken: [[2, "H–I"]], made: [[1, "H–H"], [1, "I–I"]] },
  { eq: "2NH₃(g) → N₂(g) + 3H₂(g)", broken: [[6, "N–H"]], made: [[1, "N≡N"], [3, "H–H"]] },
  { eq: "2HCl(g) → H₂(g) + Cl₂(g)", broken: [[2, "H–Cl"]], made: [[1, "H–H"], [1, "Cl–Cl"]] },
  { eq: "2HBr(g) + Cl₂(g) → 2HCl(g) + Br₂(g)", broken: [[2, "H–Br"], [1, "Cl–Cl"]], made: [[2, "H–Cl"], [1, "Br–Br"]] },
  { eq: "C₂H₄(g) + H₂(g) → C₂H₆(g)", broken: [[4, "C–H"], [1, "C=C"], [1, "H–H"]], made: [[6, "C–H"], [1, "C–C"]], hard: true },
  { eq: "C₂H₄(g) + Br₂(g) → C₂H₄Br₂(g)", broken: [[4, "C–H"], [1, "C=C"], [1, "Br–Br"]], made: [[4, "C–H"], [1, "C–C"], [2, "C–Br"]], hard: true },
  { eq: "C₂H₄(g) + HBr(g) → C₂H₅Br(g)", broken: [[4, "C–H"], [1, "C=C"], [1, "H–Br"]], made: [[5, "C–H"], [1, "C–C"], [1, "C–Br"]], hard: true },
  { eq: "C₂H₄(g) + Cl₂(g) → C₂H₄Cl₂(g)", broken: [[4, "C–H"], [1, "C=C"], [1, "Cl–Cl"]], made: [[4, "C–H"], [1, "C–C"], [2, "C–Cl"]], hard: true },
  { eq: "CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)", broken: [[4, "C–H"], [2, "O=O"]], made: [[2, "C=O"], [4, "O–H"]], hard: true },
  { eq: "C₂H₆(g) + 3½O₂(g) → 2CO₂(g) + 3H₂O(g)", broken: [[1, "C–C"], [6, "C–H"], [3.5, "O=O"]], made: [[4, "C=O"], [6, "O–H"]], hard: true }
];
const SIMPLE = BOND_RX.filter((x) => !x.hard);
const HARD_RX = BOND_RX.filter((x) => x.hard);
const tot = (b: Bonds) => b.reduce((a, [n, k]) => a + n * BE[k], 0);
const bondsUsed = (r: { broken: Bonds; made: Bonds }) => [...new Set([...r.broken, ...r.made].map(([, k]) => k))].map((k) => `${k} ${BE[k]}`).join("; ");
const WHY_DIFF: Point[] = [{ id: "mean", text: "Mean bond enthalpies are averages over many compounds, so they differ from the actual values in these molecules", accept: [["mean|average*|averaged", "bond*|value*|enthalp*|compound*|molecule*"], ["different compound*|different molecule*|vary|varies|depend* on the molecule|depends on the compound"]], reject: [["enthalp* of formation are average*|enthalp* of formation is an average|enthalp* of formation are mean|formation enthalp* are average*|enthalp* of formation * average*|enthalp* of combustion are average*|enthalp* of combustion * average*"]] }];

const BOND_IDEAS: Array<() => QuestionPart> = [
  () => pickOne("c", "(c)", "What is meant by the mean bond enthalpy of a bond?", "the average energy needed to break one mole of that bond, in gaseous molecules, over many different compounds", [["the energy released when one mole of the bond forms in one particular compound", "Mean values are averages over many compounds."], ["the energy needed to break one bond in a solid", "Bond enthalpies are for gaseous molecules, per mole of bonds."], ["the energy needed to remove an electron from the bond", "That is nothing to do with bond enthalpy."]], "A mean bond enthalpy is the energy to break one mole of a bond in gaseous molecules, averaged over a range of compounds."),
  () => pickOne("c", "(c)", "Why is bond breaking endothermic?", "energy is needed to overcome the attraction between the bonding electrons and the nuclei", [["bonds release energy when they break", "Breaking bonds always takes in energy; making them releases it."], ["the atoms move faster after the bond breaks", "The energy goes into overcoming the attraction, not speed."], ["it only happens at high temperatures", "Breaking any bond takes in energy, whatever the temperature."]], "The shared electrons are attracted to both nuclei; separating the atoms needs energy."),
  () => pickOne("c", "(c)", "Which bond is the strongest?", "N≡N", [["N–H", "N–H (391 kJ mol⁻¹) is much weaker than N≡N (945)."], ["H–H", "H–H is 436 kJ mol⁻¹, weaker than N≡N (945)."], ["C=C", "C=C is 612 kJ mol⁻¹, weaker than N≡N (945)."]], "N≡N, a triple bond, has the largest bond enthalpy here (945 kJ mol⁻¹).")
];

type HL2 = { r: number; h: number; hide: number; v: number; q: number };

export const hl2: Pattern<HL2> = {
  pick(rng) {
    return { r: rng.int(0, SIMPLE.length - 1), h: rng.int(0, HARD_RX.length - 1), hide: rng.int(0, 5), v: rng.int(0, 1), q: rng.int(0, BOND_IDEAS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const R = difficulty === "hard" ? HARD_RX[p.h] : SIMPLE[p.r];
    const B = tot(R.broken);
    const M = tot(R.made);
    const dH = B - M;
    const listing = (b: Bonds) => b.map(([n, k]) => `${n} × ${k}`).join(" + ");
    if (difficulty === "medium") {
      const madeKinds = [...new Set(R.made.map(([, k]) => k))].filter((k) => !R.broken.some(([, j]) => j === k));
      const hidden = madeKinds[p.hide % madeKinds.length];
      const count = R.made.filter(([, k]) => k === hidden).reduce((a, [n]) => a + n, 0);
      const otherMade = M - count * BE[hidden];
      const shown = [...new Set([...R.broken, ...R.made].map(([, k]) => k))].filter((k) => k !== hidden).map((k) => `${k} ${BE[k]}`).join("; ");
      return {
        stem: `For the reaction ${R.eq}, ΔH = ${signedInt(dH)} kJ mol\\(^{-1}\\). [Mean bond enthalpies / kJ mol\\(^{-1}\\): ${shown}]`,
        parts: [calc("a", "(a)", `Calculate the mean bond enthalpy of the ${hidden} bond.`, { label: `${hidden} ${KJ}:`, answer: near(BE[hidden], 1), errors: perr(BE[hidden], [[(B - dH - otherMade), `Divide by the number of ${hidden} bonds made (${count}).`]].filter(() => count > 1) as Array<[number, string]>) }, 3, [`M1 bonds broken = ${listing(R.broken)} = ${B}`, `M1 ${dH} = ${B} − (${otherMade ? `${otherMade} + ` : ""}${count === 1 ? "" : count}E)`, `A1 E(${hidden}) = ${BE[hidden]}`], `ΔH = bonds broken − bonds made, so ${signedInt(dH)} = ${B} − (${otherMade ? `${otherMade} + ` : ""}${count === 1 ? "" : count}E). Bonds made = ${B} − (${signedInt(dH)}) = ${M}, so ${count === 1 ? "" : count}E = ${count * BE[hidden]} and E = ${BE[hidden]} kJ mol⁻¹.`, [{ id: "w", label: `Bonds broken ${KJ}:`, answer: near(B, 1), marks: 1 }, { id: "x", label: `Bonds made ${KJ}:`, answer: near(M, 1), marks: 1 }]), { ...BOND_IDEAS[p.q](), id: "b", label: "(b)" }]
      };
    }
    const part = calc("a", "(a)", `Use the mean bond enthalpies to calculate ΔH for ${R.eq}. [Mean bond enthalpies / kJ mol\\(^{-1}\\): ${bondsUsed(R)}]`, { label: `ΔH ${KJ}:`, answer: near(dH, 1), errors: perr(dH, [[M - B, "ΔH = bonds broken − bonds made, not made − broken."]]) }, 3, [`M1 bonds broken = ${listing(R.broken)} = ${B}`, `M1 bonds made = ${listing(R.made)} = ${M}`, `A1 ΔH = ${B} − ${M} = ${signedInt(dH)}`], `Bonds broken: ${listing(R.broken)} = ${B} kJ. Bonds made: ${listing(R.made)} = ${M} kJ. ΔH = broken − made = ${signedInt(dH)} kJ mol⁻¹.`, [{ id: "w", label: `Bonds broken ${KJ}:`, answer: near(B, 1), marks: 1 }, { id: "x", label: `Bonds made ${KJ}:`, answer: near(M, 1), marks: 1 }]);
    if (difficulty === "easy") return { stem: "This question is about bond enthalpies.", parts: [part, pickOne("b", "(b)", "Is the reaction exothermic or endothermic?", dH < 0 ? "exothermic" : "endothermic", [[dH < 0 ? "endothermic" : "exothermic", dH < 0 ? "More energy is released making bonds than is taken in breaking them, so ΔH is negative." : "More energy is taken in breaking bonds than is released making them, so ΔH is positive."]], `ΔH = ${signedInt(dH)} kJ mol⁻¹: ${dH < 0 ? "negative, so exothermic" : "positive, so endothermic"}.`), BOND_IDEAS[p.q]()] };
    return {
      stem: "This question is about bond enthalpies.",
      parts: [
        part,
        p.v === 0
          ? explain("b", "(b)", "The value calculated from mean bond enthalpies differs from the value found using enthalpies of formation. Give one reason.", WHY_DIFF, 1, "Mean bond enthalpies are averages over many compounds, so they differ from the actual values in these molecules.")
          : pickOne("b", "(b)", "Why is it necessary for all the species to be gases when using mean bond enthalpies?", "bond enthalpies are for breaking bonds in gaseous molecules; other states involve intermolecular forces too", [["gases react faster", "Rate doesn't affect enthalpy changes."], ["only gases have covalent bonds", "Liquids and solids have covalent bonds too."], ["standard states are always gases", "Many standard states are solids or liquids."]], "Bond enthalpies are defined for gaseous molecules; for liquids or solids, energy for changes of state would also be involved.")
      ]
    };
  }
};
