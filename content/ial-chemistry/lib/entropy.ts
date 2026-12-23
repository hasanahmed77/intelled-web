// Entropy and feasibility (pattern catalogue: content/ial-chemistry/analysis/patterns/entropy.md). Spec 4C, Unit 4.
// Standard entropies in J K⁻¹ mol⁻¹ and enthalpies in kJ mol⁻¹ are rounded Data Booklet-style values.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, fmt, perr, pickOne, plain, type Pattern, sgf } from "./common";

const near = (v: number, d: number): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v - d, max: v + d } });
const sgn = (v: number, sf = 3) => (v > 0 ? "+" : "−") + fmt(Math.abs(v), sf);

type Rx = { eq: string; dh: number; sp: Array<[number, string, number]>; nr: number; why: string };
// sp: [coefficient, species with state, S°]; the first nr entries are reactants.
const RX: Rx[] = [
  { eq: "CaCO₃(s) → CaO(s) + CO₂(g)", dh: 178, sp: [[1, "CaCO₃(s)", 92.9], [1, "CaO(s)", 39.7], [1, "CO₂(g)", 213.6]], nr: 1, why: "a gas forms from a solid" },
  { eq: "NH₄Cl(s) → NH₃(g) + HCl(g)", dh: 176, sp: [[1, "NH₄Cl(s)", 94.6], [1, "NH₃(g)", 192.3], [1, "HCl(g)", 186.8]], nr: 1, why: "two moles of gas form from a solid" },
  { eq: "C₂H₄(g) + H₂(g) → C₂H₆(g)", dh: -137, sp: [[1, "C₂H₄(g)", 219.5], [1, "H₂(g)", 130.6], [1, "C₂H₆(g)", 229.5]], nr: 2, why: "two moles of gas become one" },
  { eq: "N₂(g) + 3H₂(g) → 2NH₃(g)", dh: -92, sp: [[1, "N₂(g)", 191.6], [3, "H₂(g)", 130.6], [2, "NH₃(g)", 192.3]], nr: 2, why: "four moles of gas become two" },
  { eq: "2SO₂(g) + O₂(g) → 2SO₃(g)", dh: -197, sp: [[2, "SO₂(g)", 248.1], [1, "O₂(g)", 205.0], [2, "SO₃(g)", 256.7]], nr: 2, why: "three moles of gas become two" },
  { eq: "2NO₂(g) → N₂O₄(g)", dh: -57, sp: [[2, "NO₂(g)", 240.0], [1, "N₂O₄(g)", 304.2]], nr: 1, why: "two moles of gas become one" },
  { eq: "2Mg(s) + O₂(g) → 2MgO(s)", dh: -1204, sp: [[2, "Mg(s)", 32.7], [1, "O₂(g)", 205.0], [2, "MgO(s)", 26.9]], nr: 2, why: "a gas is used up to form a solid" },
  { eq: "CH₄(g) + H₂O(g) → CO(g) + 3H₂(g)", dh: 206, sp: [[1, "CH₄(g)", 186.2], [1, "H₂O(g)", 188.7], [1, "CO(g)", 197.6], [3, "H₂(g)", 130.6]], nr: 2, why: "two moles of gas become four" },
  { eq: "C(s) + CO₂(g) → 2CO(g)", dh: 173, sp: [[1, "C(s)", 5.7], [1, "CO₂(g)", 213.6], [2, "CO(g)", 197.6]], nr: 2, why: "one mole of gas becomes two" },
  { eq: "C₂H₄(g) + H₂O(g) → C₂H₅OH(g)", dh: -45, sp: [[1, "C₂H₄(g)", 219.5], [1, "H₂O(g)", 188.7], [1, "C₂H₅OH(g)", 282.7]], nr: 2, why: "two moles of gas become one" },
  { eq: "CO(g) + H₂O(g) → CO₂(g) + H₂(g)", dh: -41, sp: [[1, "CO(g)", 197.6], [1, "H₂O(g)", 188.7], [1, "CO₂(g)", 213.6], [1, "H₂(g)", 130.6]], nr: 2, why: "the moles of gas stay the same, but the products are simpler molecules" },
  { eq: "PCl₅(g) → PCl₃(g) + Cl₂(g)", dh: 124, sp: [[1, "PCl₅(g)", 364.5], [1, "PCl₃(g)", 311.7], [1, "Cl₂(g)", 223.0]], nr: 1, why: "one mole of gas becomes two" },
  { eq: "MgCO₃(s) → MgO(s) + CO₂(g)", dh: 117, sp: [[1, "MgCO₃(s)", 65.7], [1, "MgO(s)", 26.9], [1, "CO₂(g)", 213.6]], nr: 1, why: "a gas forms from a solid" },
  { eq: "2H₂(g) + O₂(g) → 2H₂O(l)", dh: -572, sp: [[2, "H₂(g)", 130.6], [1, "O₂(g)", 205.0], [2, "H₂O(l)", 69.9]], nr: 2, why: "three moles of gas become a liquid" }
];
const dS = (r: Rx) => Math.round(10 * (r.sp.slice(r.nr).reduce((a, [n, , s]) => a + n * s, 0) - r.sp.slice(0, r.nr).reduce((a, [n, , s]) => a + n * s, 0))) / 10;
const noCoef = (r: Rx) => Math.round(10 * (r.sp.slice(r.nr).reduce((a, [, , s]) => a + s, 0) - r.sp.slice(0, r.nr).reduce((a, [, , s]) => a + s, 0))) / 10;
const data = (r: Rx) => r.sp.map(([, x, s]) => `${x} ${s}`).join("; ");

const STATE: Array<[string, "increases" | "decreases", string]> = [
  ["ice melting to water", "increases", "a solid becomes a liquid: the particles are more disordered"],
  ["water boiling to steam", "increases", "a liquid becomes a gas: far more ways to arrange the particles and energy"],
  ["steam condensing", "decreases", "a gas becomes a liquid"],
  ["sodium chloride dissolving in water", "increases", "the ions spread out through the solution"],
  ["iodine subliming", "increases", "a solid becomes a gas"],
  ["molten wax solidifying", "decreases", "a liquid becomes a solid"],
  ["bromine vapour condensing", "decreases", "a gas becomes a liquid"],
  ["a gas being heated at constant volume", "increases", "the particles have more energy, spread over more energy levels"]
];

type EN1 = { s: number; r: number };

export const en1: Pattern<EN1> = {
  pick(rng) {
    return { s: rng.int(0, STATE.length - 1), r: rng.int(0, RX.length - 1) };
  },
  accept(p, difficulty) {
    const r = RX[p.r];
    const simple = r.sp.every(([n]) => n === 1);
    if (difficulty === "medium") return simple;
    if (difficulty === "hard") return !simple;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [proc, dir, why] = STATE[p.s];
      const other = STATE[(p.s + 3) % STATE.length];
      return {
        stem: "Entropy is a measure of the number of ways particles and their energy can be arranged.",
        parts: [
          pickOne("a", "(a)", `What happens to the entropy of the system during ${proc}?`, dir, [[dir === "increases" ? "decreases" : "increases", `${why[0].toUpperCase() + why.slice(1)}.`], ["stays the same", "Any change of state or mixing changes the entropy."]], `The entropy ${dir}: ${why}.`),
          pickOne("b", "(b)", `What happens to the entropy of the system during ${other[0]}?`, other[1], [[other[1] === "increases" ? "decreases" : "increases", `${other[2][0].toUpperCase() + other[2].slice(1)}.`], ["stays the same", "Any change of state or mixing changes the entropy."]], `The entropy ${other[1]}: ${other[2]}.`)
        ]
      };
    }
    const r = RX[p.r];
    const v = dS(r);
    const stem = `${r.eq}. Standard entropies, S°, in J K\\(^{-1}\\) mol\\(^{-1}\\): ${data(r)}.`;
    const part = calc("a", "(a)", "Calculate the standard entropy change of the system, \\(\\Delta S^\\circ_{system}\\), in J K\\(^{-1}\\) mol\\(^{-1}\\).", { label: "\\(\\Delta S^\\circ_{system}\\):", answer: near(v, 0.6), errors: perr(v, [[-v, "ΔS = ΣS(products) − ΣS(reactants)."], [noCoef(r), "Multiply each entropy by its coefficient in the equation."]]) }, 2, [`M1 ΣS(products) − ΣS(reactants)${difficulty === "hard" ? ", with the coefficients" : ""}`, `A1 ${sgn(v, 4)} J K⁻¹ mol⁻¹`], `ΔS = ${r.sp.slice(r.nr).map(([n, x, s]) => `${n > 1 ? `${n} × ` : ""}${s}`).join(" + ")} − (${r.sp.slice(0, r.nr).map(([n, x, s]) => `${n > 1 ? `${n} × ` : ""}${s}`).join(" + ")}) = ${sgn(v, 4)} J K⁻¹ mol⁻¹.`);
    if (difficulty === "medium") {
      const [proc, dir, why] = STATE[p.s];
      return { stem, parts: [part, pickOne("b", "(b)", `In a separate process, what happens to the entropy of the system during ${proc}?`, dir, [[dir === "increases" ? "decreases" : "increases", `${why[0].toUpperCase() + why.slice(1)}.`], ["stays the same", "Any change of state or mixing changes the entropy."]], `The entropy ${dir}: ${why}.`)] };
    }
    return {
      stem,
      parts: [part, pickOne("b", "(b)", "Why is the sign of the entropy change expected?", v > 0 ? `the entropy increases because ${r.why}` : `the entropy decreases because ${r.why}`, [[v > 0 ? `the entropy decreases because ${r.why}` : `the entropy increases because ${r.why}`, `ΔS is ${v > 0 ? "positive" : "negative"}.`], [`the reaction is ${r.dh < 0 ? "exothermic" : "endothermic"}`, "ΔS of the system depends on disorder, mainly the moles of gas, not on ΔH."], ["the number of atoms changes", "Atoms are conserved; it is the moles of gas that change."]], `ΔS is ${v > 0 ? "positive" : "negative"}: ${r.why}.`)]
    };
  }
};

// ---------------------------------------------------------------------------
// EN2 · ΔS surroundings, total and feasibility
// ---------------------------------------------------------------------------

type EN2 = { r: number; t: number };

export const en2: Pattern<EN2> = {
  pick(rng) {
    return { r: rng.int(0, RX.length - 1), t: rng.pick([298, 350, 400, 500, 600, 800, 1000]) };
  },
  accept(p, difficulty) {
    const r = RX[p.r];
    const s = dS(r);
    if (difficulty === "medium") return p.t === 298;
    if (difficulty === "hard") return (r.dh > 0 && s > 0) || (r.dh < 0 && s < 0);
    return true;
  },
  build(p, difficulty): QuestionContent {
    const r = RX[p.r];
    const s = dS(r);
    const T = p.t;
    const surr = (-r.dh * 1000) / T;
    if (difficulty === "easy") {
      return {
        stem: `${r.eq}  ΔH = ${sgn(r.dh, 4)} kJ mol\\(^{-1}\\)`,
        parts: [calc("a", "(a)", `Calculate \\(\\Delta S_{surroundings}\\) at ${T} K, in J K\\(^{-1}\\) mol\\(^{-1}\\). Give your answer to three significant figures.`, { label: "\\(\\Delta S_{surroundings}\\):", answer: { ...plain(surr), accuracy: { kind: "sf", sf: 3 } }, errors: perr(surr, [[-surr, "ΔS(surroundings) = −ΔH ÷ T: an exothermic reaction increases the entropy of the surroundings."]]) }, 2, ["M1 −ΔH ÷ T with ΔH in J mol⁻¹", `A1 ${sgn(surr)} J K⁻¹ mol⁻¹`], `ΔS(surr) = −(${sgn(r.dh * 1000, 6)}) ÷ ${T} = ${sgn(surr)} J K⁻¹ mol⁻¹.`)]
      };
    }
    const tot = s + surr;
    const feas = tot > 0;
    if (difficulty === "medium") {
      return {
        stem: `${r.eq}  ΔH = ${sgn(r.dh, 4)} kJ mol\\(^{-1}\\), \\(\\Delta S^\\circ_{system}\\) = ${sgn(s, 4)} J K\\(^{-1}\\) mol\\(^{-1}\\)`,
        parts: [
          calc("a", "(a)", `Calculate \\(\\Delta S_{total}\\) at ${T} K, in J K\\(^{-1}\\) mol\\(^{-1}\\). Give your answer to three significant figures.`, { label: "\\(\\Delta S_{total}\\):", answer: { ...plain(tot), accuracy: { kind: "range", min: tot - Math.max(1, Math.abs(tot) * 0.005), max: tot + Math.max(1, Math.abs(tot) * 0.005) } }, errors: perr(tot, [[s - (r.dh * 1000) / T * -1, "ΔS(surroundings) = −ΔH ÷ T."], [s - r.dh / T, "Convert ΔH to J mol⁻¹ before dividing by T."]]) }, 3, ["M1 ΔS(surr) = −ΔH ÷ T in J", "M1 ΔS(total) = ΔS(system) + ΔS(surr)", `A1 ${sgn(tot)} J K⁻¹ mol⁻¹`], `ΔS(surr) = ${sgn(surr)}; ΔS(total) = ${sgn(s, 4)} + (${sgn(surr)}) = ${sgn(tot)} J K⁻¹ mol⁻¹.`, [{ id: "w", label: "\\(\\Delta S_{surroundings}\\):", answer: { ...plain(surr), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }]),
          pickOne("b", "(b)", `Is the reaction feasible at ${T} K?`, feas ? "yes, because ΔS(total) is positive" : "no, because ΔS(total) is negative", [[feas ? "no, because ΔS(total) is positive" : "yes, because ΔS(total) is negative", "A reaction is feasible when ΔS(total) is positive."], [r.dh < 0 ? "yes, because it is exothermic" : "no, because it is endothermic", "Feasibility depends on ΔS(total), not ΔH alone."]], `ΔS(total) = ${sgn(tot)}: ${feas ? "positive, so feasible" : "negative, so not feasible"}.`)
        ]
      };
    }
    const Tmin = (r.dh * 1000) / s;
    const above = r.dh > 0;
    return {
      stem: `${r.eq}  ΔH = ${sgn(r.dh, 4)} kJ mol\\(^{-1}\\), \\(\\Delta S^\\circ_{system}\\) = ${sgn(s, 4)} J K\\(^{-1}\\) mol\\(^{-1}\\). Assume ΔH and \\(\\Delta S_{system}\\) don't change with temperature.`,
      parts: [
        calc("a", "(a)", `Calculate the temperature ${above ? "above" : "below"} which the reaction is feasible, in K. Give your answer to three significant figures.`, { label: "T / K:", answer: { ...plain(Tmin), accuracy: { kind: "sf", sf: 3 } }, errors: perr(Tmin, [[r.dh / s, "Convert ΔH to J mol⁻¹."]]) }, 2, ["M1 ΔS(total) = 0, so T = ΔH ÷ ΔS(system) (ΔH in J)", `A1 ${sgf(Tmin, 3)} K`], `At the boundary ΔS(system) − ΔH/T = 0, so T = ${r.dh * 1000} ÷ ${s} = ${sgf(Tmin, 3)} K. ${above ? "Above it" : "Below it"} ΔS(total) is positive.`),
        pickOne("b", "(b)", "A reaction is feasible at room temperature but nothing is seen to happen. Why?", "the activation energy is high, so the rate is very slow", [["ΔS(total) is negative", "Feasible means ΔS(total) is positive."], ["the reaction is endothermic", "Feasibility already takes ΔH into account."], ["the reaction is at equilibrium", "Nothing has reacted; it is kinetically stable."]], "Feasibility says nothing about rate: a high activation energy makes it too slow to see.")
      ]
    };
  }
};
