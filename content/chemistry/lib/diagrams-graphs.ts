// Questions built on graphs and energy diagrams: rate curves, heating and solubility curves, energy
// levels and reaction profiles (backlog C-7). Written answers reuse the topics' own mark points.
import { describeEnergy, renderEnergy, type EnergyDiagram } from "@/features/content/diagrams/energy";
import { describeScienceGraph, renderScienceGraph, type Curve, type ScienceGraph } from "@/features/content/diagrams/science-graph";
import type { QuestionContent } from "@/features/content/template";
import { calc, explain, fmt, pickOne, plain, s3, type Pattern } from "./common";
import { drawn, letter, one, reading } from "./diagrams";
import { COLLISION, EXO_BONDS } from "./diagrams-points";
import { FALLS, HOW_CATALYST } from "./rates-of-reaction";
import { MELT } from "./states-of-matter";

const shown = (g: ScienceGraph) => ({ svg: renderScienceGraph(g), alt: describeScienceGraph(g) });
/** One decimal is enough to draw with. */
const tenth = (v: number) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------------------
// Rate curves
// ---------------------------------------------------------------------------

/** Gas collected against time: steep at first, level from `done` onwards. At half of `done` it has reached 7/8 of the total. */
const gasCurve = (total: number, done: number, until: number): Array<[number, number]> => [
  ...Array.from({ length: 21 }, (_, i): [number, number] => [tenth((done * i) / 20), tenth(total * (1 - (1 - i / 20) ** 3))]),
  ...(until > done ? [[until, total] as [number, number]] : [])
];
/** Time axes: when the reaction finishes, the end of the axis, and its numbered steps. */
const TIMES: Array<{ done: number; max: number; major: number; minor: number }> = [
  { done: 40, max: 50, major: 10, minor: 5 }, { done: 80, max: 100, major: 20, minor: 5 }, { done: 120, max: 150, major: 30, minor: 6 }, { done: 160, max: 200, major: 40, minor: 4 }, { done: 200, max: 250, major: 50, minor: 5 }
];
const GAS: Array<[string, string]> = [["calcium carbonate", "carbon dioxide"], ["magnesium", "hydrogen"], ["zinc", "hydrogen"], ["sodium carbonate", "carbon dioxide"]];
type RateQ = { total: number; time: number; gas: number; v: number };

export const rateGraph: Pattern<RateQ> = {
  pick(rng) {
    return { total: rng.int(5, 10) * 8, time: rng.int(0, TIMES.length - 1), gas: rng.int(0, GAS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const { done, ...axis } = TIMES[p.time];
    const [solid, gas] = GAS[p.gas];
    const V = p.total;
    const half = done / 2;
    const at = V * 0.875;
    const graph: ScienceGraph = {
      x: { min: 0, ...axis, title: "time in s" },
      y: { min: 0, max: V * 1.25, major: 10, minor: 5, title: `volume of ${gas} in cm³` },
      curves: [{ points: gasCurve(V, done, axis.max) }],
      ...(difficulty === "hard" ? { lines: [{ from: [0, V / 2] as [number, number], to: [done, V * 1.25] as [number, number] }] } : {})
    };
    const stem = `A student adds ${solid} to an excess of dilute hydrochloric acid and measures the volume of ${gas} collected. The graph shows the results.`;
    const read = one(`What volume of ${gas} has been collected after ${half} s?`, "Volume (cm³):", reading(at, 1), `B1 ${at} cm³ (allow ± 1)`, `Go up from ${half} s to the curve, then across: ${at} cm³. Each small square is 2 cm³.`);
    const finish = one(`What is the total volume of ${gas} collected in the reaction?`, "Volume (cm³):", reading(V, 1), `B1 ${V} cm³ (allow ± 1)`, `The curve levels off at ${V} cm³. No more gas forms after that.`);
    const flat = pickOne("b", "(b)", "Why does the curve become horizontal?", `all the ${solid} has reacted`, [["the acid has become too hot", "The temperature doesn't stop the reaction."], [`the ${gas} starts to react`, `The volume would fall if the ${gas} was being used up.`], ["the reaction is at its fastest", "The reaction is fastest where the curve is steepest."]], `The acid is in excess, so the ${solid} is used up first. Then no more gas forms, and the volume stays the same.`);
    const steep = pickOne("b", "(b)", "When is the reaction fastest?", "at the start, where the curve is steepest", [["at the end, where the volume is greatest", "The volume is greatest there, but it isn't changing."], ["half way through, in the middle of the curve", "The curve is already less steep there than at the start."], ["at all times, because the same acid is used", "The steepness of the curve changes, so the rate changes."]], "The steeper the curve, the faster the gas is forming. It is steepest at the start.");
    if (difficulty === "easy") return drawn(stem, shown(graph), [read, p.v ? steep : finish]);
    if (difficulty === "medium") {
      const rate = at / half;
      return drawn(stem, shown(graph), [
        calc("a", "(a)", `Calculate the mean rate of reaction over the first ${half} s, in cm³/s.`, { label: "Mean rate (cm³/s):", answer: reading(Number(rate.toFixed(3)), 1 / half + 0.006), errors: [{ match: plain(V / done, 3), feedback: `Use the volume at ${half} s, not the total volume.` }] }, 2, [`M1 ${at} cm³ read from the graph (allow ± 1)`, `A1 ${at} ÷ ${half} = ${s3(rate)} cm³/s`], `At ${half} s the volume is ${at} cm³. Mean rate = ${at} ÷ ${half} = ${s3(rate)} cm³/s.`, [{ id: "r", label: `Volume at ${half} s (cm³):`, answer: reading(at, 1), marks: 1 }]),
        p.v ? steep : flat
      ]);
    }
    const slope = (0.75 * V) / done;
    return drawn(`${stem} A tangent to the curve has been drawn at ${half} s.`, shown(graph), [
      calc("a", "(a)", `Use the tangent to calculate the rate of reaction at ${half} s, in cm³/s.`, { label: "Rate (cm³/s):", answer: reading(Number(slope.toFixed(3)), slope * 0.06), errors: [{ match: plain(at / half, 3), feedback: `That is the mean rate over the first ${half} s. Use the slope of the tangent.` }] }, 3, [`M1 change in volume, e.g. ${V * 1.25} − ${V / 2} = ${V * 0.75} cm³`, `M2 divides by the change in time, e.g. ${done} s`, `A1 ${s3(slope)} cm³/s (allow answers within 6%)`, "Any two points on the tangent may be used."], `The tangent goes from (0, ${V / 2}) to (${done}, ${V * 1.25}). Rate = (${V * 1.25} − ${V / 2}) ÷ ${done} = ${V * 0.75} ÷ ${done} = ${s3(slope)} cm³/s.`),
      explain("b", "(b)", "Explain, in terms of particles, why the rate of reaction decreases with time.", FALLS, 2, "The reactants are used up as the reaction goes on, so there are fewer reactant particles and fewer collisions per second."),
      ...(p.v ? [flat] : [])
    ]);
  }
};

type Change = "faster" | "slower" | "less";
const CHANGES: Record<Change, Array<{ how: string; why?: keyof typeof COLLISION; words?: string }>> = {
  faster: [
    { how: "smaller pieces of the solid, with the same total mass", why: "surface", words: "Smaller pieces have a larger surface area, so there are more frequent collisions." },
    { how: "the same volume of more concentrated acid", why: "concentration", words: "There are more acid particles in the same volume, so there are more frequent collisions." },
    { how: "acid at a higher temperature", why: "temperature", words: "The particles have more kinetic energy, so they collide more often, and more of the collisions have at least the activation energy." }
  ],
  slower: [{ how: "larger pieces of the solid, with the same total mass" }, { how: "the same volume of less concentrated acid, still in excess" }, { how: "acid at a lower temperature" }],
  less: [{ how: "half the mass of the solid, in pieces of the same size" }, { how: "half as many pieces of the solid, each the same size as before" }]
};
type CompareQ = { total: number; time: number; gas: number; letters: number[]; f: number; s: number; l: number; ask: number };

export const rateComparison: Pattern<CompareQ> = {
  pick(rng) {
    return { total: rng.int(5, 10) * 8, time: rng.int(0, TIMES.length - 1), gas: rng.int(0, GAS.length - 1), letters: rng.shuffle([0, 1, 2]), f: rng.int(0, 2), s: rng.int(0, 2), l: rng.int(0, 1), ask: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const { done, ...axis } = TIMES[p.time];
    const [solid, gas] = GAS[p.gas];
    const L = p.letters.map((i) => "PQR"[i]);
    const at: Record<Change, string> = { faster: L[0], slower: L[1], less: L[2] };
    const V = p.total;
    const end = axis.max;
    const curve = (label: string, total: number, finish: number, labelAt: number, side: Curve["labelSide"], style?: Curve["style"]): Curve => ({ points: gasCurve(total, finish, end), label, labelAt, labelSide: side, ...(style ? { style } : {}) });
    const graph: ScienceGraph = {
      x: { min: 0, ...axis, title: "time in s" },
      y: { min: 0, max: V * 1.25, major: 10, minor: 5, title: `volume of ${gas} in cm³` },
      curves: [curve("S", V, done * 0.8, done * 0.32, "right"), curve(at.faster, V, done * 0.4, done * 0.12, "left", "dashed"), curve(at.slower, V, end, done * 0.62, "below", "dashed"), curve(at.less, V / 2, done * 0.8, done, "below", "dotted")]
    };
    const stem = `Curve S shows the volume of ${gas} formed when pieces of ${solid} react with an excess of dilute hydrochloric acid. The student changes one thing at a time and gets curves P, Q and R.`;
    const reasons: Record<Change, string> = { faster: "is steeper than S at the start and levels off at the same volume: a faster reaction with the same amount of solid", slower: "is less steep than S and reaches the same volume later: a slower reaction with the same amount of solid", less: "levels off at half the volume of S: half as much solid" };
    const why = Object.fromEntries((Object.keys(at) as Change[]).map((c) => [at[c], `${at[c]} ${reasons[c]}.`]));
    const index: Record<Change, number> = { faster: p.f, slower: p.s, less: p.l };
    const find = (c: Change) => letter(`Which curve is obtained by using ${CHANGES[c][index[c]].how}?`, at[c], ["P", "Q", "R"], why, `${at[c]} ${reasons[c]}.`);
    const order = (["faster", "slower", "less"] as Change[]).filter((_, i) => i !== p.ask);
    const quick = letter("Which curve shows the fastest reaction?", at.faster, ["P", "Q", "R"], why, `The fastest reaction has the steepest curve at the start: ${at.faster}.`);
    if (difficulty === "easy") return drawn(stem, shown(graph), [quick, find(p.ask === 1 ? "less" : "slower")]);
    const same = pickOne("b", "(b)", `Why do curves S and ${at.slower} level off at the same volume?`, `the same mass of ${solid} was used`, [["the reactions were equally fast", `${at.slower} is less steep than S, so the reaction was slower.`], ["the same syringe was used", "The syringe only measures the gas."], ["the acid was used up", "The acid is in excess, so some is left at the end."]], `The acid is in excess, so the mass of ${solid} decides how much gas forms. It was the same in both.`);
    if (difficulty === "medium") return drawn(stem, shown(graph), [find(order[0]), find(order[1]), ...(p.f ? [same] : [])]);
    const c = CHANGES.faster[p.f];
    return drawn(stem, shown(graph), [
      find("less"),
      one(`What total volume of ${gas} is formed in the experiment shown by curve ${at.less}?`, "Volume (cm³):", reading(V / 2, 1), `B1 ${V / 2} cm³ (allow ± 1)`, `${at.less} levels off at ${V / 2} cm³, half the volume for S.`),
      explain("c", "(c)", `Curve ${at.faster} is obtained by using ${c.how}. Explain, in terms of particles, why the reaction is faster than in S.`, COLLISION[c.why!], COLLISION[c.why!].length, c.words!)
    ]);
  }
};

// ---------------------------------------------------------------------------
// Heating curves (Paper 1)
// ---------------------------------------------------------------------------

type HeatingQ = { mp: number; bp: number; s: number; v: number; w: number };
const SECTIONS = ["P", "Q", "R", "S", "T"];
const STATE_IN = ["X is a solid and its temperature is rising", "X is melting, so there is solid and liquid", "X is a liquid and its temperature is rising", "X is boiling, so there is liquid and gas", "X is a gas and its temperature is rising"];

export const heatingCurve: Pattern<HeatingQ> = {
  pick(rng) {
    return { mp: rng.int(6, 14) * 5, bp: rng.int(20, 28) * 5, s: rng.int(0, 4), v: rng.int(0, 1), w: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const { mp, bp } = p;
    const knots: Array<[number, number]> = [[0, mp - 25], [4, mp], [8, mp], [14, bp], [21, bp], [24, bp + 15]];
    const graph: ScienceGraph = {
      x: { min: 0, max: 25, major: 5, minor: 5, title: "time in minutes" },
      y: { min: 0, max: 160, major: 20, minor: 4, title: "temperature in °C" },
      curves: SECTIONS.map((label, i) => ({ points: [knots[i], knots[i + 1]], label, labelAt: (knots[i][0] + knots[i + 1][0]) / 2, labelSide: i % 2 ? "above" : "right" }))
    };
    const alt = `Graph of temperature in °C against time in minutes, made of five straight sections. ${SECTIONS.map((l, i) => `${l} goes from ${knots[i][1]} °C at ${knots[i][0]} minutes to ${knots[i + 1][1]} °C at ${knots[i + 1][0]} minutes`).join("; ")}.`;
    const diagram = { svg: renderScienceGraph(graph), alt };
    const stem = "A solid, X, is heated steadily until it has all turned to gas. The graph shows how its temperature changes. The five sections of the graph are labelled P, Q, R, S and T.";
    const why = Object.fromEntries(SECTIONS.map((l, i) => [l, `In ${l}, ${STATE_IN[i]}.`]));
    const find = (stem2: string, i: number) => letter(stem2, SECTIONS[i], SECTIONS, why, `In ${SECTIONS[i]}, ${STATE_IN[i]}.`);
    const asks = ["In which section is X only a solid?", "In which section is X melting?", "In which section is X only a liquid?", "In which section is X boiling?", "In which section is X only a gas?"];
    const melt = one("What is the melting point of X?", "Melting point (°C):", reading(mp, 2), `B1 ${mp} °C (allow ± 2)`, `The temperature stays at ${mp} °C while X melts, in section Q. Each small square is 5 °C.`, [{ match: reading(bp, 2), feedback: "That is the boiling point, the second flat section." }]);
    const boil = one("What is the boiling point of X?", "Boiling point (°C):", reading(bp, 2), `B1 ${bp} °C (allow ± 2)`, `The temperature stays at ${bp} °C while X boils, in section S. Each small square is 5 °C.`, [{ match: reading(mp, 2), feedback: "That is the melting point, the first flat section." }]);
    if (difficulty === "easy") return drawn(stem, diagram, [p.v ? melt : boil, find(asks[p.s], p.s)]);
    const mid = Math.round((mp + bp) / 10) * 5;
    const temps = [mp - 15, mid, bp + 10];
    const states = ["solid", "liquid", "gas"];
    const state = pickOne("b", "(b)", `What is the state of X at ${temps[p.w]} °C?`, states[p.w], states.filter((_, i) => i !== p.w).map((s) => [s, `X melts at ${mp} °C and boils at ${bp} °C. Compare ${temps[p.w]} °C with these.`] as [string, string]), `X melts at ${mp} °C and boils at ${bp} °C, so at ${temps[p.w]} °C it is a ${states[p.w]}.`);
    const pure = pickOne("c", "(c)", "How does the graph show that X is a pure substance?", "it melts at one fixed temperature", [["its temperature rises when it is heated", "That happens to mixtures as well."], ["it changes from a solid to a liquid", "Mixtures can melt as well."], ["it is heated for 24 minutes", "The time depends on the heater and the amount of X."]], "A pure substance melts at a fixed temperature, so section Q is flat. A mixture melts over a range of temperatures.");
    if (difficulty === "medium") return drawn(stem, diagram, p.v ? [melt, state, pure] : [boil, state, find(asks[p.s], p.s)]);
    return drawn(stem, diagram, [
      calc("a", "(a)", "Over how many degrees is X a liquid, from its melting point to its boiling point?", { label: "Range (°C):", answer: reading(bp - mp, 4), errors: [] }, 2, [`M1 melting point ${mp} °C (allow ± 2)`, `A1 ${bp} − ${mp} = ${bp - mp} °C (allow ± 4)`], `X melts at ${mp} °C and boils at ${bp} °C: ${bp} − ${mp} = ${bp - mp} °C.`, [{ id: "m", label: "Melting point (°C):", answer: reading(mp, 2), marks: 1 }]),
      p.v ? pure : state,
      explain("c", "(c)", "Explain, in terms of particles, what happens to X from the start of section P to the end of section Q.", MELT, 3, "The particles gain energy and vibrate more. The forces of attraction between them are partly overcome, so they are no longer in fixed positions and can move past each other.")
    ]);
  }
};

// ---------------------------------------------------------------------------
// Solubility curves (Paper 2)
// ---------------------------------------------------------------------------

/** Grams per 100 g of water at 0, 20, 40, 60 and 80 °C. */
const SALTS: Record<string, number[]> = {
  "potassium nitrate": [13, 32, 64, 110, 169], "sodium nitrate": [73, 88, 104, 124, 148], "potassium chloride": [28, 34, 40, 46, 51], "ammonium chloride": [29, 37, 46, 55, 66], "copper(II) sulfate": [23, 32, 44, 62, 84], "potassium sulfate": [7, 11, 15, 18, 21]
};
const SALT_PAIRS: Array<[string, string]> = [["potassium nitrate", "sodium nitrate"], ["copper(II) sulfate", "potassium sulfate"], ["potassium chloride", "potassium sulfate"], ["ammonium chloride", "potassium sulfate"], ["copper(II) sulfate", "potassium chloride"], ["potassium nitrate", "potassium chloride"], ["sodium nitrate", "ammonium chloride"], ["potassium nitrate", "ammonium chloride"]];
/** A smooth curve through values 20 °C apart (Catmull–Rom), drawn every 4 °C. */
function smooth(v: number[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < v.length - 1; i += 1) {
    const [a, b, c, d] = [v[i - 1] ?? 2 * v[i] - v[i + 1], v[i], v[i + 1], v[i + 2] ?? 2 * v[i + 1] - v[i]];
    for (let k = 0; k < 5; k += 1) {
      const t = k / 5;
      out.push([20 * i + 4 * k, tenth(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))]);
    }
  }
  return [...out, [20 * (v.length - 1), v[v.length - 1]]];
}
type SolQ = { pair: number; hot: number; cold: number; w: number; first: number; v: number };

export const solubilityGraph: Pattern<SolQ> = {
  pick(rng) {
    return { pair: rng.int(0, SALT_PAIRS.length - 1), hot: rng.int(3, 4), cold: rng.int(1, 2), w: rng.pick([25, 50, 200, 250]), first: rng.int(0, 1), v: rng.int(0, 1) };
  },
  // the masses compared must be many squares apart, or reading the graph would decide the answer
  accept(p, difficulty) {
    const both = SALT_PAIRS[p.pair].map((s) => SALTS[s]);
    const square = Math.max(...both.flat()) > 100 ? 4 : 2;
    const v = both[0][4] - both[0][1] > both[1][4] - both[1][1] ? both[0] : both[1];
    return difficulty === "easy" || v[p.hot] - v[p.cold] >= 8 * square;
  },
  build(p, difficulty): QuestionContent {
    const pair = p.first ? [...SALT_PAIRS[p.pair]].reverse() : SALT_PAIRS[p.pair];
    const data = pair.map((s) => SALTS[s]);
    const tall = Math.max(...data.flat()) > 100;
    const square = tall ? 4 : 2;
    const graph: ScienceGraph = {
      x: { min: 0, max: 80, major: 10, minor: 5, title: "temperature in °C" },
      y: { min: 0, max: tall ? 180 : 90, major: tall ? 20 : 10, minor: 5, title: "solubility in g per 100 g of water" },
      curves: data.map((v, i) => ({ points: smooth(v), label: "AB"[i], labelAt: 72, labelSide: (v[4] - v[3]) / (tall ? 180 : 90) > 0.2 ? "left" : "above", ...(i ? { style: "dashed" } : {}) }))
    };
    const stem = `The graph shows the solubility curves of two salts. Curve A is ${pair[0]} and curve B is ${pair[1]}.`;
    // ask about the salt whose solubility changes more
    const k = data[0][4] - data[0][1] > data[1][4] - data[1][1] ? 0 : 1;
    const [salt, v] = [pair[k], data[k]];
    const T = (i: number) => i * 20;
    const read = (i: number) => one(`What is the solubility of ${salt} at ${T(i)} °C, in g per 100 g of water?`, "Solubility:", reading(v[i], square), `B1 ${v[i]} (allow ± ${square})`, `Go up from ${T(i)} °C to curve ${"AB"[k]}, then across: ${v[i]} g per 100 g of water. Each small square is ${square} g.`, Math.abs(data[1 - k][i] - v[i]) > 2 * square ? [{ match: reading(data[1 - k][i], square), feedback: `That is ${pair[1 - k]}. Read curve ${"AB"[k]}.` }] : []);
    const more = p.hot;
    const upper = data[0][more] > data[1][more] ? 0 : 1;
    const compare = letter(`Which salt is more soluble at ${T(more)} °C, A or B?`, "AB"[upper], ["A", "B"], { ["AB"[1 - upper]]: `At ${T(more)} °C curve ${"AB"[1 - upper]} is lower, so that salt is less soluble.` }, `At ${T(more)} °C curve ${"AB"[upper]} is higher, so more of that salt dissolves.`);
    const trend = letter("Which salt's solubility changes more as the temperature rises from 20 °C to 80 °C, A or B?", "AB"[k], ["A", "B"], { ["AB"[1 - k]]: `Curve ${"AB"[1 - k]} is less steep, so that salt's solubility changes less.` }, `Curve ${"AB"[k]} is steeper, so the solubility of that salt changes more.`);
    if (difficulty === "easy") return drawn(stem, shown(graph), [read(p.v ? p.hot : p.cold), p.v ? trend : compare]);
    const [hi, lo] = [v[p.hot], v[p.cold]];
    const drop = hi - lo;
    const per100 = calc("b", "(b)", `A saturated solution of ${salt} in 100 g of water is cooled from ${T(p.hot)} °C to ${T(p.cold)} °C. What mass of crystals forms?`, { label: "Mass (g):", answer: reading(drop, 1.5 * square), errors: [] }, 2, [`M1 ${hi} g read from the graph at ${T(p.hot)} °C (allow ± ${square})`, `A1 ${hi} − ${lo} = ${drop} g (allow ± ${1.5 * square})`], `At ${T(p.hot)} °C, ${hi} g is dissolved. At ${T(p.cold)} °C only ${lo} g stays dissolved, so ${hi} − ${lo} = ${drop} g forms crystals.`, [{ id: "h", label: `Solubility at ${T(p.hot)} °C:`, answer: reading(hi, square), marks: 1 }]);
    if (difficulty === "medium") return drawn(stem, shown(graph), [p.v ? trend : compare, per100]);
    const mass = (drop * p.w) / 100;
    const dissolved = (lo + hi) / 2;
    const grams = Math.round(dissolved);
    const unsat = pickOne("b", "(b)", `${grams} g of ${salt} is added to 100 g of water at ${T(p.hot)} °C and stirred well. What does the graph show about the solution?`, "it is not saturated, because more could dissolve", [["it is saturated, because all the solid dissolves", `At ${T(p.hot)} °C, about ${hi} g can dissolve in 100 g of water. Compare this with ${grams} g.`], ["some solid is left at the bottom", `At ${T(p.hot)} °C, about ${hi} g can dissolve in 100 g of water, so all of the ${grams} g dissolves.`]], `At ${T(p.hot)} °C the solubility is ${hi} g per 100 g of water. Only ${grams} g was added, so it all dissolves and more could dissolve.`);
    return drawn(stem, shown(graph), [
      calc("a", "(a)", `A saturated solution of ${salt} in ${p.w} g of water is cooled from ${T(p.hot)} °C to ${T(p.cold)} °C. Calculate the mass of crystals that forms.`, { label: "Mass (g):", answer: reading(mass, (1.5 * square * p.w) / 100), errors: [{ match: plain(drop), feedback: `That is for 100 g of water. There are ${p.w} g here.` }].filter(() => Math.abs(drop - mass) > (2 * square * p.w) / 100 + 0.5) }, 3, [`M1 ${hi} g read from the graph at ${T(p.hot)} °C (allow ± ${square})`, `M2 ${hi} − ${lo} = ${drop} g for 100 g of water`, `A1 ${drop} × ${p.w} ÷ 100 = ${fmt(mass)} g`], `For 100 g of water: ${hi} − ${lo} = ${drop} g of crystals. For ${p.w} g of water: ${drop} × ${p.w} ÷ 100 = ${fmt(mass)} g.`, [{ id: "h", label: `Solubility at ${T(p.hot)} °C:`, answer: reading(hi, square), marks: 1 }, { id: "d", label: "Crystals from 100 g of water (g):", answer: reading(drop, 1.5 * square), marks: 1 }]),
      unsat,
      ...(p.v ? [trend] : [])
    ]);
  }
};

// ---------------------------------------------------------------------------
// Energy levels and bond energies (Paper 2)
// ---------------------------------------------------------------------------

/** Energy taken in to break the bonds and given out when new ones form, in kJ. */
const REACTIONS: Array<{ from: string; to: string; broken: number; made: number }> = [
  { from: "H₂ + Cl₂", to: "2HCl", broken: 678, made: 862 }, { from: "H₂ + Br₂", to: "2HBr", broken: 629, made: 732 }, { from: "CH₄ + 2O₂", to: "CO₂ + 2H₂O", broken: 2640, made: 3338 }, { from: "N₂ + 3H₂", to: "2NH₃", broken: 2252, made: 2328 }, { from: "2H₂ + O₂", to: "2H₂O", broken: 1368, made: 1852 }, { from: "H₂ + F₂", to: "2HF", broken: 594, made: 1124 }, { from: "C₂H₄ + H₂", to: "C₂H₆", broken: 2696, made: 2820 },
  { from: "2NH₃", to: "N₂ + 3H₂", broken: 2328, made: 2252 }, { from: "2H₂O", to: "2H₂ + O₂", broken: 1852, made: 1368 }, { from: "2HCl", to: "H₂ + Cl₂", broken: 862, made: 678 }, { from: "2HBr", to: "H₂ + Br₂", broken: 732, made: 629 }, { from: "N₂ + O₂", to: "2NO", broken: 1440, made: 1260 }
];
type LevelQ = { r: number; letters: number[]; v: number };
const signed = (v: number) => `${v < 0 ? "−" : "+"}${fmt(Math.abs(v))}`;

export const energyLevels: Pattern<LevelQ> = {
  pick(rng) {
    return { r: rng.int(0, REACTIONS.length - 1), letters: rng.shuffle([0, 1]), v: rng.int(0, 1) };
  },
  accept: (p, difficulty) => difficulty !== "hard" || REACTIONS[p.r].made > REACTIONS[p.r].broken,
  build(p, difficulty): QuestionContent {
    const r = REACTIONS[p.r];
    const dH = r.broken - r.made;
    const exo = dH < 0;
    const levels = exo ? { reactants: 58, products: 22 } : { reactants: 22, products: 58 };
    const names = { reactants: r.from, products: r.to };
    const kind = pickOne("a", "(a)", "What type of reaction does the diagram show?", exo ? "exothermic, because the products have less energy than the reactants" : "endothermic, because the products have more energy than the reactants", exo ? [["endothermic, because the products have less energy than the reactants", "The energy that the chemicals lose is given out, so the reaction is exothermic."], ["exothermic, because the products have more energy than the reactants", "Compare the heights of the two levels."]] : [["exothermic, because the products have more energy than the reactants", "The chemicals gain energy, so it is taken in: the reaction is endothermic."], ["endothermic, because the products have less energy than the reactants", "Compare the heights of the two levels."]], exo ? "The products are at a lower level, so energy has been given out to the surroundings." : "The products are at a higher level, so energy has been taken in from the surroundings.");
    if (difficulty === "easy") {
      const e: EnergyDiagram = { ...levels, names, arrows: [{ from: "reactants", to: "products", label: "X" }] };
      return drawn("The diagram shows the energy levels of the reactants and products in a reaction.", { svg: renderEnergy(e), alt: describeEnergy(e) }, [
        kind,
        p.v
          ? pickOne("b", "(b)", "What does arrow X represent?", "the enthalpy change, ΔH", [["the activation energy", "The activation energy is measured from the reactants up to the top of a curve, which isn't shown here."], ["the rate of reaction", "The diagram shows energy, not how fast the reaction is."], ["the temperature of the reactants", "The diagram shows energy, not temperature."]], "X goes from the energy of the reactants to the energy of the products: the enthalpy change, ΔH.")
          : pickOne("b", "(b)", "What happens to the temperature of the surroundings during this reaction?", exo ? "it rises" : "it falls", [[exo ? "it falls" : "it rises", exo ? "Energy is given out to the surroundings, so they get warmer." : "Energy is taken in from the surroundings, so they get cooler."], ["it stays the same", "The two levels are different, so energy is transferred."]], exo ? "Energy is given out, so the surroundings get warmer." : "Energy is taken in, so the surroundings get cooler.")
      ]);
    }
    const [A, B] = p.letters.map((i) => "AB"[i]);
    const e: EnergyDiagram = { ...levels, names, peak: 92, middle: "separate atoms", arrows: [{ from: "reactants", to: "peak", label: A }, { from: "peak", to: "products", label: B }] };
    const stem = `The diagram shows the energy changes in a reaction. All the bonds in the reactants are broken to give separate atoms, and then new bonds form to make the products. Arrow ${A} represents ${fmt(r.broken)} kJ and arrow ${B} represents ${fmt(r.made)} kJ.`;
    const diagram = { svg: renderEnergy(e), alt: describeEnergy(e) };
    const breaking = letter("Which arrow represents the energy needed to break the bonds in the reactants?", A, ["A", "B"], { [B]: `${B} goes down from the separate atoms to the products: energy is given out as new bonds form.` }, `${A} goes up from the reactants to the separate atoms, so it is the energy taken in to break the bonds.`);
    const change = calc("b", "(b)", "Calculate the enthalpy change, ΔH, for the reaction in kJ. Include the sign.", { label: "ΔH (kJ):", answer: plain(dH), errors: [{ match: plain(-dH), feedback: "ΔH = energy taken in to break bonds − energy given out when bonds form." }, { match: plain(r.broken + r.made), feedback: "The two arrows go in opposite directions, so subtract." }] }, 2, [`M1 ${fmt(r.broken)} − ${fmt(r.made)}`, `A1 ${signed(dH)} kJ`], `ΔH = energy taken in − energy given out = ${fmt(r.broken)} − ${fmt(r.made)} = ${signed(dH)} kJ.`);
    if (difficulty === "medium") return drawn(stem, diagram, [p.v ? breaking : kind, change]);
    return drawn(stem, diagram, [...(p.v ? [breaking] : [kind]), change, explain("c", "(c)", "Explain, in terms of bond breaking and bond making, why this reaction is exothermic.", EXO_BONDS, 2, "Breaking bonds takes in energy and making bonds gives out energy. More energy is given out when the new bonds form than is taken in to break the old ones.")]);
  }
};

// ---------------------------------------------------------------------------
// Reaction profiles (Paper 2)
// ---------------------------------------------------------------------------

type ProfileQ = { r: number; letters: number[]; v: number; w: number };
const PROFILES: Array<{ from: string; to: string; exo: boolean }> = [
  { from: "2H₂O₂", to: "2H₂O + O₂", exo: true }, { from: "2SO₂ + O₂", to: "2SO₃", exo: true }, { from: "N₂ + 3H₂", to: "2NH₃", exo: true }, { from: "C₂H₄ + H₂O", to: "C₂H₅OH", exo: true }, { from: "2NH₃", to: "N₂ + 3H₂", exo: false }, { from: "CH₄ + H₂O", to: "CO + 3H₂", exo: false }, { from: "C₁₀H₂₂", to: "C₈H₁₈ + C₂H₄", exo: false }
];

export const reactionProfile: Pattern<ProfileQ> = {
  pick(rng) {
    return { r: rng.int(0, PROFILES.length - 1), letters: rng.shuffle([0, 1, 2]), v: rng.int(0, 1), w: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const r = PROFILES[p.r];
    const levels = r.exo ? { reactants: 45, products: 18 } : { reactants: 18, products: 45 };
    const simple = difficulty === "easy";
    // two arrows are always A and B, so the options' own letters match the drawing
    const [without, withCat, change] = simple ? (p.letters[0] < p.letters[2] ? ["A", "", "B"] : ["B", "", "A"]) : p.letters.map((i) => "ABC"[i]);
    const e: EnergyDiagram = {
      ...levels, names: { reactants: r.from, products: r.to }, peak: 94, ...(simple ? {} : { peak2: 72 }),
      arrows: [{ from: "reactants", to: "peak", label: without }, ...(simple ? [] : [{ from: "reactants" as const, to: "peak2" as const, label: withCat }]), { from: "reactants", to: "products", label: change }]
    };
    const diagram = { svg: renderEnergy(e), alt: describeEnergy(e) };
    const letters = (simple ? [without, change] : [without, withCat, change]).sort();
    const why = { [without]: `${without} goes from the reactants to the top of the ${simple ? "" : "solid "}curve: the activation energy${simple ? "" : " without a catalyst"}.`, [withCat]: `${withCat} goes from the reactants to the top of the dashed curve: the activation energy with a catalyst.`, [change]: `${change} goes from the reactants to the products: the enthalpy change.` };
    const energy = letter(`Which arrow shows the activation energy${simple ? "" : " without a catalyst"}?`, without, letters, why, why[without]);
    const dH = letter("Which arrow shows the enthalpy change, ΔH?", change, letters, why, why[change]);
    const cat = letter("Which arrow shows the activation energy with a catalyst?", withCat, letters, why, why[withCat]);
    const kind = pickOne("b", "(b)", "Is the reaction exothermic or endothermic?", r.exo ? "exothermic, because the products have less energy" : "endothermic, because the products have more energy", r.exo ? [["endothermic, because the curve goes up first", "Compare the reactants with the products, not with the top of the curve."], ["exothermic, because the curve goes up first", "Every reaction profile rises first. Compare the reactants with the products."]] : [["exothermic, because the curve comes down at the end", "Compare the reactants with the products, not with the top of the curve."], ["endothermic, because the curve goes up first", "Every reaction profile rises first. Compare the reactants with the products."]], r.exo ? "The products are at a lower level than the reactants, so energy is given out." : "The products are at a higher level than the reactants, so energy is taken in.");
    const means = pickOne("b", "(b)", "What is the activation energy?", "the minimum energy that colliding particles need to react", [["the energy given out by the reaction", "That is linked to the enthalpy change."], ["the energy of the products", "The activation energy is measured from the reactants to the top of the curve."], ["the total energy of all the particles", "It is a minimum, needed in each collision."]], "Particles react only if they collide with at least the activation energy.");
    if (simple) return drawn("The diagram shows the reaction profile for a reaction.", diagram, [p.v ? energy : dH, p.w ? kind : means]);
    const stem = "The diagram shows the reaction profile for a reaction without a catalyst (solid curve) and with a catalyst (dashed curve).";
    const same = pickOne("c", "(c)", "What effect does the catalyst have on ΔH?", "it stays the same", [["it becomes smaller", "The levels of the reactants and products don't move. Only the curve between them changes."], ["it becomes larger", "The levels of the reactants and products don't move. Only the curve between them changes."]], "The catalyst changes only the route. The reactants and products have the same energies, so ΔH is the same.");
    if (difficulty === "medium") return drawn(stem, diagram, p.v ? [cat, dH, ...(p.w ? [same] : [])] : [energy, p.w ? same : cat]);
    return drawn(stem, diagram, [p.v ? cat : energy, p.w ? same : kind, explain("c", "(c)", "Use the diagram to explain how the catalyst increases the rate of the reaction.", HOW_CATALYST, 2, "The catalyst provides an alternative route (pathway) with a lower activation energy, so more of the collisions have enough energy to react.")]);
  }
};
