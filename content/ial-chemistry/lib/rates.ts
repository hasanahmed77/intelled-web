// Rate equations (pattern catalogue: content/ial-chemistry/analysis/patterns/rate-equations.md). Spec 4A, Unit 4.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec, UnitSpec } from "@/features/marking/types";
import { calc, pickOne, plain, type Pattern } from "./common";

const sfx = (v: number, sf = 3): NumberSpec => ({ ...plain(v), accuracy: { kind: "sf", sf } });
const rangeSpec = (v: number, rel: number): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: Math.min(v * (1 - rel), v * (1 + rel)), max: Math.max(v * (1 - rel), v * (1 + rel)) } });
const unit = (accept: string[]): UnitSpec => ({ type: "unit", accept, prefixes: false });
function sci(v: number, sf = 3): string {
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / 10 ** e;
  if (e >= -2 && e <= 2) return Number(v.toPrecision(sf)).toString();
  return `\\(${m.toFixed(sf - 1)} \\times 10^{${e}}\\)`;
}
const round3 = (v: number) => Number(v.toPrecision(3));
const K_UNITS: Record<number, [string, string]> = { 0: ["mol dm^-3 s^-1", "mol dm⁻³ s⁻¹"], 1: ["s^-1", "s⁻¹"], 2: ["dm^3 mol^-1 s^-1", "dm³ mol⁻¹ s⁻¹"], 3: ["dm^6 mol^-2 s^-1", "dm⁶ mol⁻² s⁻¹"] };
const SPECIES: Array<[string, string]> = [["CH₃COCH₃", "H⁺"], ["NO", "O₂"], ["H₂", "NO"], ["BrO₃⁻", "Br⁻"], ["(CH₃)₃CBr", "OH⁻"], ["S₂O₈²⁻", "I⁻"], ["H₂O₂", "I⁻"]];
const eqText = (A: string, B: string, a: number, b: number) => `rate = k${a ? `[${A}]${a > 1 ? `^${a}` : ""}` : ""}${b ? `[${B}]${b > 1 ? `^${b}` : ""}` : ""}`;

type Table = { rows: Array<[number, number, number]>; text: string };
function table(A: string, B: string, a: number, b: number, k: number, a0: number, b0: number, fa: number, fb: number, both: boolean): Table {
  const r = (x: number, y: number) => round3(k * x ** a * y ** b);
  const rows: Array<[number, number, number]> = [[a0, b0, r(a0, b0)], [a0 * fa, b0, r(a0 * fa, b0)], both ? [a0 * fa, b0 * fb, r(a0 * fa, b0 * fb)] : [a0, b0 * fb, r(a0, b0 * fb)]];
  const text = rows.map(([x, y, z], i) => `Experiment ${i + 1}: [${A}] = ${x.toPrecision(2)}, [${B}] = ${y.toPrecision(2)} mol dm\\(^{-3}\\), initial rate = ${sci(z)} mol dm\\(^{-3}\\) s\\(^{-1}\\)`).join("; ");
  return { rows, text };
}

type RE1 = { s: number; a: number; b: number; km: number; ke: number; a0: number; b0: number; fa: number; fb: number };

export const re1: Pattern<RE1> = {
  pick(rng) {
    return { s: rng.int(0, SPECIES.length - 1), a: rng.int(0, 2), b: rng.int(0, 2), km: rng.int(11, 95) / 10, ke: rng.int(-4, 2), a0: rng.pick([0.010, 0.020, 0.050, 0.10]), b0: rng.pick([0.010, 0.020, 0.040, 0.10]), fa: rng.pick([2, 3]), fb: rng.pick([2, 3]) };
  },
  accept(p, difficulty) {
    const k = p.km * 10 ** p.ke;
    const rate = k * p.a0 ** p.a * p.b0 ** p.b;
    if (rate < 1e-7 || rate > 1) return false;
    if (difficulty === "medium") return p.a + p.b === 2;
    if (difficulty === "hard") return p.a >= 1 && p.b >= 1 && p.a + p.b <= 3;
    return true;
  },
  build(p, difficulty): QuestionContent {
    const [A, B] = SPECIES[p.s];
    const k = p.km * 10 ** p.ke;
    const both = difficulty === "hard";
    const T = table(A, B, p.a, p.b, k, p.a0, p.b0, p.fa, p.fb, both);
    const stem = `The initial rate of a reaction between ${A} and ${B} is measured at constant temperature. ${T.text}.`;
    const orderBox = (id: string, label: string, sp: string, order: number, how: string) => calc(id, label, `Give the order of reaction with respect to ${sp}.`, { label: "Order:", answer: plain(order), errors: [] }, 1, [`B1 ${order}, with comparison: ${how}`], how);
    const howA = `Experiments 1 and 2: [${A}] × ${p.fa} with [${B}] constant; rate × ${p.fa ** p.a === 1 ? "1 (unchanged)" : p.fa ** p.a}, so order ${p.a}.`;
    if (difficulty === "easy") {
      const howB = `Experiments 1 and 3: [${B}] × ${p.fb} with [${A}] constant; rate × ${p.fb ** p.b === 1 ? "1 (unchanged)" : p.fb ** p.b}, so order ${p.b}.`;
      const right = eqText(A, B, p.a, p.b);
      const wrongs = [[p.b, p.a], [p.a + 1 > 2 ? 0 : p.a + 1, p.b], [p.a, p.b + 1 > 2 ? 0 : p.b + 1]].map(([x, y]) => eqText(A, B, x, y)).filter((x, i, arr) => x !== right && arr.indexOf(x) === i && x !== "rate = k");
      return {
        stem,
        parts: [orderBox("a", "(a)", A, p.a, howA), orderBox("b", "(b)", B, p.b, howB), pickOne("c", "(c)", "Which is the rate equation?", right, wrongs.map((w) => [w, "Use the orders from the experiments as the powers."] as [string, string]), `${right}: the powers are the orders.`)]
      };
    }
    const [x, y, z] = T.rows[0];
    const kCalc = z / (x ** p.a * y ** p.b);
    const total = p.a + p.b;
    const [uAcc, uShow] = K_UNITS[total];
    if (difficulty === "medium") {
      const eq = eqText(A, B, p.a, p.b);
      return {
        stem: `${stem} The rate equation is ${eq}.`,
        parts: [
          calc("a", "(a)", "Use experiment 1 to calculate the rate constant, k. Give your answer to three significant figures.", { label: "k =", answer: rangeSpec(kCalc, 0.02), errors: [] }, 2, [`M1 k = rate ÷ (${p.a ? `[${A}]${p.a > 1 ? "²" : ""}` : ""}${p.b ? `[${B}]${p.b > 1 ? "²" : ""}` : ""})`, `A1 ${sci(kCalc)}`], `k = ${sci(z)} ÷ (${p.a ? `${x.toPrecision(2)}${p.a > 1 ? "²" : ""}` : ""}${p.a && p.b ? " × " : ""}${p.b ? `${y.toPrecision(2)}${p.b > 1 ? "²" : ""}` : ""}) = ${sci(kCalc)}.`),
          { id: "b", label: "(b)", stem: "Give the units of k.", boxes: [{ id: "u", label: "Units:", answer: unit([uAcc]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${uShow}`], explanation: `Overall order ${total}: units = (mol dm⁻³)¹⁻ⁿ s⁻¹ = ${uShow}.` }
        ]
      };
    }
    const fac = p.fa ** p.a;
    const ratio = round3(T.rows[2][2] / T.rows[0][2]);
    const howB = `Experiments 1 and 3: [${A}] × ${p.fa} accounts for rate × ${fac}; the rate went up × ${ratio}, so [${B}] × ${p.fb} caused × ${round3(ratio / fac)}, order ${p.b}.`;
    return {
      stem: `${stem} Note that both concentrations change between experiments 1 and 3.`,
      parts: [
        orderBox("a", "(a)", A, p.a, howA),
        orderBox("b", "(b)", B, p.b, howB),
        { id: "c", label: "(c)", stem: "Give the units of the rate constant.", boxes: [{ id: "u", label: "Units:", answer: unit([uAcc]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${uShow}`], explanation: `Overall order ${total}, so k has units ${uShow}.` }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RE2 · Half-life and graphs
// ---------------------------------------------------------------------------

const GRAPHS: Array<[number, string]> = [[0, "a horizontal straight line"], [1, "a straight line through the origin"], [2, "an upward curve through the origin"]];
const CT: Array<[number, string]> = [[0, "a straight line sloping down, with a constant gradient"], [1, "a curve with a constant half-life"], [2, "a curve whose half-life increases as the concentration falls"]];

type RE2 = { t: number; c0: number; o: number; v: number; g: number; rate: number };

export const re2: Pattern<RE2> = {
  pick(rng) {
    return { t: rng.pick([15, 20, 25, 30, 40, 45, 50, 60]), c0: rng.pick([0.80, 0.64, 0.40, 1.20, 0.96]), o: rng.int(0, 2), v: rng.int(0, 1), g: rng.int(0, 2), rate: rng.int(15, 32) / 10 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const times = [0, 1, 2, 3, 4].map((i) => i * p.t);
      const rows = times.map((t) => `${t} s: ${(p.c0 * 0.5 ** (t / p.t)).toFixed(3)}`).join("; ");
      return {
        stem: `The concentration of a reactant, in mol dm\\(^{-3}\\), is measured during a reaction: ${rows}.`,
        parts: [
          calc("a", "(a)", "What is the half-life of the reaction, in s?", { label: "Half-life / s:", answer: plain(p.t), errors: [] }, 1, [`B1 ${p.t} s`], `The concentration halves every ${p.t} s.`),
          pickOne("b", "(b)", "What is the order with respect to this reactant?", "first order: the half-life is constant", [["zero order: the half-life is constant", "Zero order gives a straight line; a constant half-life means first order."], ["second order: the half-life is constant", "Second-order half-lives increase as the concentration falls."], ["first order: the rate is constant", "The rate falls as the concentration falls."]], "A constant half-life is the signature of a first-order reaction.")
        ]
      };
    }
    if (difficulty === "medium") {
      const [o, shape] = GRAPHS[p.g];
      const k = Math.LN2 / p.t;
      return {
        stem: "Graphs can show the order of a reaction.",
        parts: [
          pickOne("a", "(a)", `What does a graph of rate against concentration look like for a reaction that is ${["zero", "first", "second"][o]} order in that reactant?`, shape, GRAPHS.filter(([x]) => x !== o).map(([x, s]) => [s, `That is ${["zero", "first", "second"][x]} order.`] as [string, string]), `${["Zero", "First", "Second"][o]} order: rate ∝ [X]${o === 0 ? "⁰ (constant)" : o === 1 ? "" : "²"}, giving ${shape}.`),
          calc("b", "(b)", `A first-order reaction has a half-life of ${p.t} s. Calculate the rate constant, in s\\(^{-1}\\), using \\(k = \\ln 2 / t_{1/2}\\). Give your answer to three significant figures.`, { label: "k / s\\(^{-1}\\):", answer: sfx(k), errors: [] }, 1, [`B1 0.693 ÷ ${p.t} = ${sci(k)}`], `k = ln 2 ÷ ${p.t} = ${sci(k)} s⁻¹.`)
        ]
      };
    }
    const rate = p.rate * 1e-5;
    const c0 = 0.0200;
    const rows = [0, 1, 2, 3, 4].map((i) => `${i * 120} s: ${(c0 - rate * i * 120).toFixed(4)}`).join("; ");
    const [o, shape] = CT[p.o];
    return {
      stem: `Propanone reacts with iodine in acid. Samples are removed, quenched and titrated to find [I₂], in mol dm\\(^{-3}\\): ${rows}.`,
      parts: [
        calc("a", "(a)", "What is the order with respect to iodine?", { label: "Order:", answer: plain(0), errors: [{ match: plain(1), feedback: "The concentration falls by the same amount in each interval: a constant rate, so zero order." }] }, 1, ["B1 0 (straight line: constant rate)"], "[I₂] falls by the same amount every 120 s: the rate doesn't depend on [I₂], so zero order."),
        calc("b", "(b)", "Calculate the rate of reaction, in mol dm\\(^{-3}\\) s\\(^{-1}\\). Give your answer to two significant figures.", { label: "Rate:", answer: sfx(rate, 2), errors: [] }, 1, [`B1 ${sci(rate, 2)}`], `Gradient = ${(rate * 120).toFixed(4)} ÷ 120 = ${sci(rate, 2)} mol dm⁻³ s⁻¹.`),
        pickOne("c", "(c)", `What does a concentration–time graph look like for a ${["zero", "first", "second"][o]}-order reactant?`, shape, CT.filter(([x]) => x !== o).map(([x, s]) => [s, `That is ${["zero", "first", "second"][x]} order.`] as [string, string]), `${["Zero", "First", "Second"][o]} order: ${shape}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RE3 · Experimental methods
// ---------------------------------------------------------------------------

const MONITOR: Array<[string, string, Array<[string, string]>]> = [
  ["CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)", "the loss of mass as carbon dioxide escapes", [["the colour of the solution", "None of the species is coloured."], ["the time for a cross to disappear", "No precipitate forms: calcium chloride is soluble."], ["the colour of the solid", "Calcium carbonate is white and no coloured product forms."]]],
  ["Br₂(aq) + HCOOH(aq) → 2HBr(aq) + CO₂(g)", "the colour of bromine fading, with a colorimeter", [["a precipitate forming", "No solid forms."], ["the colour of the methanoic acid", "Methanoic acid is colourless: it is the bromine that is coloured."], ["the time for a cross to disappear", "No cloudiness forms."]]],
  ["H₂(g) + I₂(g) ⇌ 2HI(g)", "the colour of iodine vapour fading", [["the total pressure", "Two moles of gas give two moles of gas: the pressure doesn't change."], ["the volume of gas", "The number of gas moles doesn't change."], ["the pH", "Everything is a gas."]]],
  ["2NO₂(g) → 2NO(g) + O₂(g)", "the increase in pressure at constant volume", [["the time for a cross to disappear", "Everything is a gas: nothing goes cloudy."], ["the pH", "Gases only."], ["a precipitate forming", "No solid forms."]]],
  ["CH₃COOCH₃(aq) + H₂O(l) → CH₃COOH(aq) + CH₃OH(aq)", "the pH falling as ethanoic acid forms", [["the colour of the solution", "No species is coloured."], ["the volume of gas", "No gas forms."], ["the mass of the solution", "Nothing escapes."]]],
  ["Na₂S₂O₃(aq) + 2HCl(aq) → 2NaCl(aq) + SO₂(g) + S(s) + H₂O(l)", "the time for a cross under the flask to be hidden by the sulfur precipitate", [["the volume of hydrogen given off", "No hydrogen forms."], ["the colour of iodine fading", "There is no iodine in this reaction."], ["the colour of the solution turning blue", "The mixture goes cloudy (sulfur), not blue."]]]
];
const MEDIUM_QS: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Why are the other reactants used in large excess when finding the order with respect to one reactant?", "their concentrations stay effectively constant, so only the chosen reactant's concentration affects the rate", [["to make the reaction go faster", "The aim is to isolate one reactant's effect."], ["to make sure all of the chosen reactant reacts", "The point is constant concentrations of the others."], ["so that they act as catalysts", "They are reactants."]], "With the others in large excess, the rate depends only on the reactant being studied."),
  () => pickOne("b", "(b)", "Why are initial rates used?", "the concentrations at the start are known exactly, and products haven't yet built up", [["the reaction is fastest at the start, so it is easier to time", "The reason is known concentrations."], ["the rate is constant during the reaction", "The rate usually falls."], ["the temperature is highest at the start", "Temperature is kept constant."]], "At t = 0 the concentrations are those mixed, so rate can be linked to known concentrations."),
  () => pickOne("b", "(b)", "Why is the reaction vessel kept in a water bath?", "the temperature must be constant, because k changes with temperature", [["to stop the reaction", "The bath keeps the temperature constant."], ["to dissolve the reactants", "It controls temperature."], ["to absorb the gas produced", "It controls temperature."]], "The rate constant depends on temperature, so it is held constant."),
  () => pickOne("b", "(b)", "In a clock reaction, what does 1/time measure?", "the initial rate (it is proportional to it)", [["the rate constant", "1/t ∝ initial rate; k needs the concentrations too."], ["the half-life", "That would need concentration–time data."], ["the activation energy", "Ea needs rates at several temperatures."]], "A fixed amount of product forms in time t, so rate ∝ 1/t.")
];
const HARD_QS: Array<() => QuestionPart> = [
  () => pickOne("a", "(a)", "Hydrochloric acid speeds up a reaction. How could you show that H⁺ ions, not Cl⁻ ions, are responsible?", "repeat with sodium chloride at the same [Cl⁻] (no effect), and with nitric acid at the same [H⁺] (same effect)", [["repeat with more concentrated hydrochloric acid", "That changes both ions together."], ["repeat at a higher temperature", "That changes the rate for another reason."], ["add sodium hydroxide", "That removes H⁺ but adds OH⁻ and Na⁺; it doesn't separate the ions cleanly."]], "Vary each ion on its own: Cl⁻ from NaCl, H⁺ from a different strong acid."),
  () => pickOne("a", "(a)", "Samples of an acid-catalysed iodination are quenched before titration with sodium thiosulfate. What is the best quenching method?", "add the sample to sodium hydrogencarbonate solution, which neutralises the acid catalyst", [["add sodium hydroxide", "NaOH also reacts with iodine, changing what you titrate."], ["add more acid", "That would speed it up."], ["warm the sample", "That speeds it up."]], "Removing the H⁺ catalyst stops the reaction without using up iodine."),
  () => pickOne("a", "(a)", "Why is quenching by rapid cooling (in ice) less reliable than chemical quenching?", "the reaction only slows down, so it continues a little during the titration", [["ice reacts with the reactants", "Ice dilutes and cools; the problem is incomplete stopping."], ["cooling speeds up the reaction", "Cooling slows it."], ["ice changes the colour of the indicator", "The issue is the reaction continuing."]], "Cooling slows but doesn't stop the reaction; chemical quenching removes a reactant or catalyst."),
  () => pickOne("a", "(a)", "Why can a gas syringe not be used to follow H₂(g) + I₂(g) ⇌ 2HI(g)?", "the number of moles of gas doesn't change, so the volume stays the same", [["iodine is a solid", "At the reaction temperature it is a gas."], ["the reaction is too fast", "The problem is no volume change."], ["hydrogen iodide dissolves in the syringe", "The problem is no volume change."]], "Two moles of gas → two moles of gas: no volume change to measure.")
];

type RE3 = { m: number; q: number; h: number; h2: number };

export const re3: Pattern<RE3> = {
  pick(rng) {
    return { m: rng.int(0, MONITOR.length - 1), q: rng.int(0, MEDIUM_QS.length - 1), h: rng.int(0, HARD_QS.length - 1), h2: rng.int(0, MEDIUM_QS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [rx, right, wrong] = MONITOR[p.m];
    const monitor = pickOne("a", "(a)", `Which measurement could be used to follow the rate of: ${rx}?`, right, wrong, `For ${rx}: ${right}.`);
    if (difficulty === "easy") return { stem: "Reaction rates can be followed by measuring a property that changes.", parts: [monitor] };
    if (difficulty === "medium") return { stem: "Reaction rates can be followed by measuring a property that changes.", parts: [monitor, MEDIUM_QS[p.q]()] };
    return { stem: "This question is about designing rate experiments.", parts: [HARD_QS[p.h](), { ...MEDIUM_QS[p.h2](), id: "b", label: "(b)" }] };
  }
};
