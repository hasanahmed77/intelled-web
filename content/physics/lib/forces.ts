// Forces (pattern catalogue: content/physics/analysis/patterns/forces.md). Both papers (spec 1D–1F).
// Not asked: drawing force arrows (FO2: M-9) and reading stopping-distance graphs (FO5: C-6);
// directions are chosen and distances are given as numbers.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, G_ALTS, qty, sig, type Pattern, type Point } from "./common";
import { calc, cap, errors, explain, matchUp, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// FO1 · Vectors, scalars and units of quantities
// ---------------------------------------------------------------------------

const QUANTITIES: Array<{ q: string; unit: string; vector: boolean }> = [
  { q: "force", unit: "N", vector: true },
  { q: "velocity", unit: "m/s", vector: true },
  { q: "acceleration", unit: "m/s²", vector: true },
  { q: "mass", unit: "kg", vector: false },
  { q: "energy", unit: "J", vector: false },
  { q: "distance", unit: "m", vector: false },
  { q: "time", unit: "s", vector: false },
  { q: "gravitational field strength", unit: "N/kg", vector: true },
  { q: "power", unit: "W", vector: false }
];
const unitText = (u: string) => ({ N: "newton (N)", "m/s": "metre per second (m/s)", "m/s²": "metre per second squared (m/s²)", kg: "kilogram (kg)", J: "joule (J)", m: "metre (m)", s: "second (s)", "N/kg": "newton per kilogram (N/kg)", W: "watt (W)" })[u]!;

type FO1 = { order: number[]; ex: number };

export const fo1: Pattern<FO1> = {
  pick(rng) {
    return { order: rng.shuffle(QUANTITIES.map((_, i) => i)), ex: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const qs = p.order.map((i) => QUANTITIES[i]);
    const vectors = qs.filter((q) => q.vector);
    const scalars = qs.filter((q) => !q.vector);
    if (difficulty === "easy") {
      const four = qs.slice(0, 4);
      return {
        stem: "Physical quantities have units. Some quantities are vectors and some are scalars.",
        parts: [
          matchUp("a", "(a)", "Draw one line from each quantity to its unit.", four.map((q) => [q.q, unitText(q.unit)]), 3, four.map((q) => `${q.q}: ${q.unit}`).join("; ") + ".", [unitText(qs[4].unit)]),
          pickOne("b", "(b)", "Which of these quantities is a scalar?", scalars[0].q, vectors.slice(0, 3).map((v) => [v.q, `${cap(v.q)} has a direction, so it is a vector.`] as [string, string]), `${cap(scalars[0].q)} has a size only, so it is a scalar.`)
        ]
      };
    }
    const four = [vectors[0], scalars[0], vectors[1], scalars[1]].sort((a, b) => a.q.localeCompare(b.q));
    const pair = [["speed", "velocity"], ["distance", "displacement"], ["mass", "weight"]][p.ex];
    return {
      stem: `${cap(pair[0])} is a scalar quantity. ${cap(pair[1])} is a vector quantity.`,
      parts: [
        explain("a", "(a)", "State the difference between a vector quantity and a scalar quantity.", [
          { id: "vector", text: "A vector has both size and direction", accept: [["vector*", "direction"]], reject: [["scalar has direction|scalars have direction|vector has only size|vectors only have size"]] },
          { id: "scalar", text: "A scalar has size (magnitude) only", accept: [["scalar doesn't|scalar does not|scalars don't|scalars do not|scalar has no|scalars have no"], ["scalar*", "only|just", "size|magnitude|value"], ["scalar*", "no direction|not direction|without direction|without a direction|doesn't have direction|does not have direction|does not have a direction|doesn't have a direction|not have direction|not have a direction"]], reject: [["scalar has direction|scalars have direction"]] }
        ], 2, "Both have a size (magnitude); only a vector also has a direction."),
        tickOne("b", "(b)", "Tick one box in each row.", ["vector", "scalar"], four.map((q) => [q.q, q.vector ? "vector" : "scalar"]), 2, `Vectors here: ${four.filter((q) => q.vector).map((q) => q.q).join(", ")}. The others have size only.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FO2 · Resultant force
// ---------------------------------------------------------------------------

const PUSHED = [
  { who: "A car", fwd: "driving force", F: [600, 3000], step: 50 },
  { who: "A boat", fwd: "thrust from its engine", F: [400, 2000], step: 50 },
  { who: "A cyclist", fwd: "driving force", F: [60, 200], step: 5 },
  { who: "A sledge", fwd: "pull of the rope", F: [40, 160], step: 5 }
];

type FO2 = { o: number; F: number; r: number; extra: number; faster: boolean };

export const fo2: Pattern<FO2> = {
  pick(rng) {
    const o = rng.int(0, 3);
    const { F, step } = PUSHED[o];
    return { o, F: rng.int(F[0] / step, F[1] / step) * step, r: rng.int(3, 8), extra: rng.int(2, 6), faster: rng.bool() };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return true;
    const { step } = PUSHED[p.o];
    const R = Math.round((p.F * p.r) / 10 / step) * step;
    const R2 = p.faster ? Math.round((p.F * p.extra) / 20 / step) * step : Math.round((p.F * p.extra) / 5 / step) * step;
    return R2 > 0 && p.F !== R + R2;
  },
  build(p, difficulty): QuestionContent {
    const o = PUSHED[p.o];
    const R = Math.round((p.F * p.r) / 10 / o.step) * o.step;
    if (difficulty !== "hard") {
      const net = p.F - R;
      return {
        stem: `${o.who} moves to the right. The ${o.fwd} is ${fmt(p.F)} N to the right. The total resistive force is ${fmt(R)} N to the left.`,
        parts: [
          calc("a", "(a)", "Calculate the size of the resultant force.", { label: "Resultant force:", answer: qty(net, ["N"]), errors: errors(net, ["N"], [[p.F + R, "The forces act in opposite directions: subtract them."]]) }, 1, [`B1 ${fmt(p.F)} − ${fmt(R)} = ${fmt(net)} N`], `Opposite directions, so subtract: ${fmt(p.F)} − ${fmt(R)} = ${fmt(net)} N to the right.`),
          pickOne("b", "(b)", `What happens to the ${o.who.slice(2)}?`, "it speeds up", [["it slows down", "The resultant force is in the direction of motion, so it speeds up."], ["it moves at a constant speed", "That needs a resultant force of zero."], ["it changes direction", "The forces act along the line of motion."]], "The resultant force is in the direction of motion, so it accelerates."),
          pickOne("c", "(c)", `Later the resistive force rises to ${fmt(p.F)} N while the ${o.fwd} stays the same. What happens now?`, "it moves at a constant speed", [["it stops immediately", "With balanced forces, the velocity stays the same."], ["it keeps speeding up", "The forces are balanced, so there is no acceleration."], ["it slows down", "Slowing needs a resultant force backwards."]], "The forces are balanced, so the resultant force is zero and the velocity stays the same.")
        ]
      };
    }
    // three forces along a line, with a direction, and an explanation of the change in motion
    const R2 = p.faster ? Math.round((p.F * p.extra) / 20 / o.step) * o.step : Math.round((p.F * p.extra) / 5 / o.step) * o.step;
    const net = p.F - R - R2;
    const right = net > 0;
    const motion: Point[] = right
      ? [
          { id: "direction", text: "The resultant force is in the direction of motion (forwards)", accept: [["resultant|force|forces|driving", "same direction|direction of motion|forward*|to the right|right|greater than|bigger than|larger than"]], reject: [["opposite|backward*|to the left|than the driving|than the thrust|than the pull|than driving force|than thrust"]] },
          { id: "effect", text: "so it accelerates (speeds up)", accept: [["accelerat*|speeds up|speed up|faster|speed increases|velocity increases"]], reject: [["decelerat*|slows"]] }
        ]
      : [
          { id: "direction", text: "The resultant force is opposite to the direction of motion (backwards)", accept: [["resultant|force|forces|resistive|friction|drag", "opposite|opposes|backward*|to the left|left|against|greater than|bigger than|larger than"]], reject: [["driving force is greater|driving force is bigger|driving force is larger|thrust is greater|thrust is bigger|thrust is larger|forwards|to the right"]] },
          { id: "effect", text: "so it decelerates (slows down)", accept: [["decelerat*|slows|slow down|slowing|slower|speed decreases|velocity decreases"]], reject: [["speeds up|faster"]] }
        ];
    return {
      stem: `${o.who} is moving to the right. The ${o.fwd} is ${fmt(p.F)} N to the right. Friction is ${fmt(R)} N and drag is ${fmt(R2)} N, both to the left.`,
      parts: [
        calc("a", "(a)", "Calculate the size of the resultant force.", { label: "Resultant force:", answer: qty(Math.abs(net), ["N"]), errors: errors(Math.abs(net), ["N"], [[p.F + R + R2, "Friction and drag act the opposite way: subtract them."], [Math.abs(p.F - R), "Include both the friction and the drag."]]) }, 2, [`M1 for ${fmt(R)} + ${fmt(R2)} = ${fmt(R + R2)} N to the left`, `A1 for ${fmt(Math.abs(net))} N`], `To the right: ${fmt(p.F)} N. To the left: ${fmt(R + R2)} N. Resultant: ${fmt(Math.abs(net))} N.`),
        pickOne("b", "(b)", "In which direction does the resultant force act?", right ? "to the right" : "to the left", [[right ? "to the left" : "to the right", `The larger total is to the ${right ? "right" : "left"}.`]], `The larger total force is to the ${right ? "right" : "left"}.`),
        explain("c", "(c)", `Explain how this changes the motion of the ${o.who.slice(2)}.`, motion, 2, right ? "A resultant force in the direction of motion makes the object accelerate." : "A resultant force opposite to the motion makes the object decelerate; it still moves to the right as it slows.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FO3 · F = ma
// ---------------------------------------------------------------------------

const MASSES = [
  { who: "a car", kg: [800, 1600], step: 50, a: [1, 5] },
  { who: "a motorcycle and rider", kg: [200, 360], step: 10, a: [2, 7] },
  { who: "a shopping trolley", kg: [12, 40], step: 1, a: [1, 3] },
  { who: "a lorry", kg: [6000, 18000], step: 500, a: [1, 2] }
];
const LIGHT = [
  { who: "tennis ball", g: [56, 59] },
  { who: "hockey puck", g: [156, 170] },
  { who: "toy car", g: [80, 240] },
  { who: "football", g: [410, 450] }
];

type FO3 = { c: number; m: number; a: number; g: number; lt: number; find: boolean };

export const fo3: Pattern<FO3> = {
  pick(rng) {
    const c = rng.int(0, 3);
    const { kg, step, a } = MASSES[c];
    const lt = rng.int(0, 3);
    return { c, m: rng.int(kg[0] / step, kg[1] / step) * step, a: rng.int(a[0] * 2, a[1] * 2) / 2, g: rng.int(LIGHT[lt].g[0], LIGHT[lt].g[1]), lt, find: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const f = formulaPart("a", "(a)", "force");
    const o = MASSES[p.c];
    const F = p.m * p.a;
    if (difficulty === "easy") {
      if (p.find) {
        return {
          stem: `The mass of ${o.who} is ${fmt(p.m)} kg. Its acceleration is ${fmt(p.a)} m/s².`,
          parts: [f, calc("b", "(b)", "Calculate the resultant force.", { label: "Resultant force:", answer: qty(F, ["N"]), errors: errors(F, ["N"], [[p.m / p.a, "Force is mass multiplied by acceleration."]]) }, 2, [`M1 for ${fmt(p.m)} × ${fmt(p.a)}`, `A1 for ${fmt(F)} N`], `F = m × a = ${fmt(p.m)} × ${fmt(p.a)} = ${fmt(F)} N.`)]
        };
      }
      return {
        stem: `A resultant force of ${fmt(F)} N acts on ${o.who} of mass ${fmt(p.m)} kg.`,
        parts: [f, calc("b", "(b)", "Calculate the acceleration.", { label: "Acceleration:", answer: qty(p.a, ["m/s²", "N/kg"]), errors: errors(p.a, ["m/s²"], [[F * p.m, "Divide the force by the mass."], [p.m / F, "Divide the force by the mass, not the other way round."]]) }, 2, [`M1 for ${fmt(F)} ÷ ${fmt(p.m)}`, `A1 for ${fmt(p.a)} m/s²`], `a = F ÷ m = ${fmt(F)} ÷ ${fmt(p.m)} = ${fmt(p.a)} m/s².`)]
      };
    }
    if (difficulty === "medium") {
      const L = LIGHT[p.lt];
      const acc = p.a * 20 + (p.m % 7) * 5;
      const force = sig((p.g / 1000) * acc, 2);
      const a = force / (p.g / 1000);
      return {
        stem: `A ${L.who} has a mass of ${p.g} g. The resultant force on it is ${fmt(force)} N as it is hit.`.replace("as it is hit", p.lt === 2 ? "as a spring launches it" : "as it is hit"),
        parts: [f, calc("b", "(b)", `Calculate the acceleration of the ${L.who}.`, { label: "Acceleration:", answer: qty(a, ["m/s²", "N/kg"], { sf: 2 }), errors: errors(a, ["m/s²"], [[(force * p.g) / 1000, "Divide the force by the mass."]]) }, 3, [`B1 for ${p.g} g = ${fmt(p.g / 1000)} kg (the mass box)`, `M1 for ${fmt(force)} ÷ ${fmt(p.g / 1000)}`, `A1 for ${fmt(sig(a, 2))} m/s² (−1 for a power-of-ten error)`], `m = ${fmt(p.g / 1000)} kg, so a = ${fmt(force)} ÷ ${fmt(p.g / 1000)} = ${fmt(sig(a, 3))} m/s².`, [{ id: "m", label: "Mass in kg:", answer: qty(p.g / 1000, ["kg"], { pot: false }), marks: 1 }])]
      };
    }
    // hard: thrust and weight, resultant first
    const m = p.m % 2 ? 2 + (p.g % 40) / 10 : 3 + (p.g % 50) / 10;
    const W = m * 10;
    const T = Math.round(m * (10 + p.a * 2 + 2));
    const a = (T - W) / m;
    const alt = G_ALTS((g) => (T - m * g) / m);
    return {
      stem: `A model rocket has a mass of ${fmt(m)} kg. Its engine gives an upward thrust of ${T} N. (g = 10 N/kg)`,
      parts: [
        calc("a", "(a)", "Calculate the weight of the rocket.", { label: "Weight:", answer: qty(W, ["N"], { alternatives: G_ALTS((g) => m * g) }) }, 1, [`B1 ${fmt(m)} × 10 = ${fmt(W)} N`], `W = m × g = ${fmt(m)} × 10 = ${fmt(W)} N.`),
        calc("b", "(b)", "Calculate the acceleration of the rocket as it takes off.", { label: "Acceleration:", answer: qty(a, ["m/s²", "N/kg"], { sf: 2, alternatives: alt }), errors: errors(a, ["m/s²"], [[T / m, "Use the resultant force: thrust minus weight."], [(T + W) / m, "The weight acts downwards: subtract it from the thrust."]]) }, 3, [`M1 for resultant = ${T} − ${fmt(W)} = ${fmt(T - W)} N (the resultant box)`, `M1 for ${fmt(T - W)} ÷ ${fmt(m)}`, `A1 for ${fmt(sig(a, 2))} m/s²`], `Resultant = ${T} − ${fmt(W)} = ${fmt(T - W)} N. a = F ÷ m = ${fmt(T - W)} ÷ ${fmt(m)} = ${fmt(sig(a, 3))} m/s².`, [{ id: "f", label: "Resultant force:", answer: qty(T - W, ["N"], { alternatives: G_ALTS((g) => T - m * g) }), marks: 1 }]),
        explain("c", "(c)", "The thrust stays the same as the fuel burns. Explain why the acceleration increases.", [
          { id: "mass", text: "The mass (weight) of the rocket decreases as fuel is used", accept: [["mass|weight|lighter", "decreas*|less|lower|smaller|reduc*|lighter|falls|loses|lost"]] },
          { id: "resultant", text: "so the resultant force increases (and a = F ÷ m has a smaller m)", accept: [["resultant|net force|unbalanced force", "increas*|bigger|greater|larger|more|higher"], ["same force", "smaller mass|less mass|lower mass"], ["f/m|f = ma|f=ma|force divided by mass|inversely"]] }
        ], 2, "Burning fuel reduces the mass, so the weight falls, the resultant force rises, and there is less mass to accelerate.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FO4 · Weight, mass and g
// ---------------------------------------------------------------------------

const THINGS = [
  { who: "a bag of rice", g: [500, 5000], step: 100 },
  { who: "a mobile phone", g: [140, 240], step: 5 },
  { who: "a textbook", g: [400, 1400], step: 50 },
  { who: "an apple", g: [90, 210], step: 5 },
  { who: "a school bag", g: [2500, 8000], step: 100 }
];

type FO4 = { o: number; g: number; w: boolean; pick: number };

export const fo4: Pattern<FO4> = {
  pick(rng) {
    const o = rng.int(0, 4);
    const t = THINGS[o];
    return { o, g: rng.int(t.g[0] / t.step, t.g[1] / t.step) * t.step, w: rng.bool(), pick: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const { who } = THINGS[p.o];
    const m = p.g / 1000;
    const W = m * 10;
    const f = formulaPart("a", "(a)", "weight");
    const alt = G_ALTS((g) => m * g);
    const meaning = pickOne("c", "(c)", "What is weight?", "the force of gravity on an object", [["the amount of matter in an object", "That is mass, measured in kg."], ["the density of an object", "Density is mass per unit volume."], ["the pressure an object puts on the ground", "Pressure is force per unit area."]], "Weight is the gravitational force on an object, in newtons. Mass is the amount of matter, in kilograms.");
    if (difficulty === "easy") {
      return {
        stem: `The mass of ${who} is ${fmt(m)} kg. (gravitational field strength g = 10 N/kg)`,
        parts: [f, calc("b", "(b)", "Calculate its weight.", { label: "Weight:", answer: qty(W, ["N"], { alternatives: alt }) }, 2, [`M1 for ${fmt(m)} × 10`, `A1 for ${fmt(W)} N`], `W = m × g = ${fmt(m)} × 10 = ${fmt(W)} N.`), meaning]
      };
    }
    if (p.w) {
      return {
        stem: `The mass of ${who} is ${fmt(p.g)} g. (gravitational field strength g = 10 N/kg)`,
        parts: [f, calc("b", "(b)", "Calculate its weight.", { label: "Weight:", answer: qty(W, ["N"], { alternatives: alt }) }, 3, [`B1 for ${fmt(p.g)} g = ${fmt(m)} kg (the mass box)`, `M1 for ${fmt(m)} × 10`, `A1 for ${fmt(W)} N (−1 for a power-of-ten error)`], `m = ${fmt(m)} kg, so W = ${fmt(m)} × 10 = ${fmt(W)} N.`, [{ id: "m", label: "Mass in kg:", answer: qty(m, ["kg"], { pot: false }), marks: 1 }]), meaning]
      };
    }
    return {
      stem: `The weight of ${who} is ${fmt(W)} N. (gravitational field strength g = 10 N/kg)`,
      parts: [f, calc("b", "(b)", "Calculate its mass.", { label: "Mass:", answer: { ...qty(m, ["kg"], { sf: 3, alternatives: G_ALTS((g) => W / g) }) } }, 2, [`M1 for ${fmt(W)} ÷ 10`, `A1 for ${fmt(m)} kg (−1 for a power-of-ten error)`], `m = W ÷ g = ${fmt(W)} ÷ 10 = ${fmt(m)} kg.`), meaning]
    };
  }
};

// ---------------------------------------------------------------------------
// FO5 · Stopping distance: thinking and braking
// ---------------------------------------------------------------------------

const FACTORS: Array<[string, string]> = [
  ["the driver is tired", "thinking distance"],
  ["the driver has drunk alcohol", "thinking distance"],
  ["the driver is distracted by a phone", "thinking distance"],
  ["the road is icy", "braking distance"],
  ["the tyres are worn", "braking distance"],
  ["the car carries a heavy load", "braking distance"],
  ["the brakes are in poor condition", "braking distance"],
  ["the car is travelling faster", "both distances"]
];

type FO5 = { f: number[]; v: number; r: number; d: number; ice: boolean };

export const fo5: Pattern<FO5> = {
  pick(rng) {
    return { f: [...rng.shuffle([0, 1, 2]).slice(0, 1 + rng.int(0, 1)), ...rng.shuffle([3, 4, 5, 6]).slice(0, 2), 7].slice(0, 5), v: rng.int(8, 30), r: rng.int(10, 19), d: rng.int(10, 16), ice: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const tr = (p.r * 5) / 100; // 0.5 to 0.95 s
    const dec = p.d / 2; // 5 to 8 m/s²
    const think = p.v * tr;
    const brake = sig((p.v * p.v) / (2 * dec), 3);
    const rows = p.f.map((i) => FACTORS[i]);
    const table = tickOne("a", "(a)", "Which distance does each factor increase? Tick one box in each row.", ["thinking distance", "braking distance", "both distances"], rows, 3, "Anything that slows the driver's reactions increases the thinking distance; anything that reduces the braking force or increases the mass increases the braking distance. Speed increases both.");
    if (difficulty === "easy") {
      const th = Math.round(think);
      const br = Math.round(brake);
      return {
        stem: `A car travels at ${p.v} m/s. The driver sees a hazard and stops. The thinking distance is ${th} m and the braking distance is ${br} m.`,
        parts: [table, calc("b", "(b)", "Calculate the stopping distance.", { label: "Stopping distance:", answer: qty(th + br, ["m"]), errors: errors(th + br, ["m"], [[Math.abs(br - th), "Add the two distances."]]) }, 1, [`B1 ${th} + ${br} = ${th + br} m`], `Stopping distance = thinking distance + braking distance = ${th} + ${br} = ${th + br} m.`)]
      };
    }
    if (difficulty === "medium") {
      const br = Math.round(brake);
      const total = think + br;
      return {
        stem: `A car travels at ${p.v} m/s. The driver's reaction time is ${fmt(tr)} s. The braking distance is ${br} m.`,
        parts: [
          calc("a", "(a)", "Calculate the stopping distance.", { label: "Stopping distance:", answer: qty(total, ["m"], { sf: 2 }), errors: errors(total, ["m"], [[br + tr, "Turn the reaction time into a distance first: speed × time."]]) }, 3, [`M1 for ${p.v} × ${fmt(tr)} = ${fmt(sig(think, 3))} m (the thinking-distance box)`, `M1 for adding ${br} m`, `A1 for ${fmt(sig(total, 3))} m`], `Thinking distance = ${p.v} × ${fmt(tr)} = ${fmt(sig(think, 3))} m. Stopping distance = ${fmt(sig(think, 3))} + ${br} = ${fmt(sig(total, 3))} m.`, [{ id: "d", label: "Thinking distance:", answer: qty(think, ["m"], { sf: 2 }), marks: 1 }]),
          { ...table, id: "b", label: "(b)" }
        ]
      };
    }
    return {
      stem: `A car travelling at ${p.v} m/s stops. The thinking distance is ${fmt(sig(think, 3))} m and the braking distance is ${fmt(brake)} m.`,
      parts: [
        calc("a", "(a)", "Calculate the driver's reaction time.", { label: "Reaction time:", answer: qty(sig(think, 3) / p.v, ["s"], { sf: 2 }), errors: errors(tr, ["s"], [[p.v / think, "Time is distance divided by speed."], [(think + brake) / p.v, "Use only the thinking distance."]]) }, 2, [`M1 for ${fmt(sig(think, 3))} ÷ ${p.v}`, `A1 for ${fmt(sig(tr, 2))} s`], `The car moves at constant speed while the driver reacts: t = ${fmt(sig(think, 3))} ÷ ${p.v} = ${fmt(sig(tr, 2))} s.`),
        calc("b", "(b)", "Calculate the size of the deceleration while braking. Use \\(v^{2} = u^{2} + 2as\\).", { label: "Deceleration:", answer: { ...qty(dec, ["m/s²"], { sf: 2 }), alternatives: [-dec] }, errors: errors(dec, ["m/s²"], [[(p.v * p.v) / (2 * (think + brake)), "Use only the braking distance."], [p.v / (2 * brake), "Square the speed."], [(p.v * p.v) / brake, "Divide by 2s, not s."]]) }, 3, [`M1 for 0 = ${p.v}² + 2 × a × ${fmt(brake)}`, `M1 for a = ${p.v * p.v} ÷ ${fmt(2 * brake)}`, `A1 for ${fmt(dec)} m/s² (ignore a minus sign)`], `a = u² ÷ 2s = ${p.v * p.v} ÷ (2 × ${fmt(brake)}) = ${fmt(dec)} m/s².`),
        explain("c", "(c)", `Explain how ${p.ice ? "an icy road" : "worn tyres"} would change the stopping distance.`, [
          { id: "friction", text: "There is less friction (grip) between the tyres and the road", accept: [["friction|grip|traction", "less|lower|reduc*|decreas*|smaller|low"]] },
          { id: "braking", text: "so the braking distance (and the stopping distance) increases", accept: [["braking distance|stopping distance|distance to stop|distance needed to stop|braking", "increas*|longer|greater|bigger|further|more"]] }
        ], 2, "Less friction means a smaller deceleration, so the braking distance, and so the stopping distance, is longer. The thinking distance is unchanged.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FO6 · Explaining motion with forces (terminal velocity)
// ---------------------------------------------------------------------------

const FALLERS = [
  { who: "a skydiver", res: "air resistance", medium: "air" },
  { who: "a steel ball falling through oil", res: "drag", medium: "oil" },
  { who: "a hailstone", res: "air resistance", medium: "air" },
  { who: "a paper cone dropped from a balcony", res: "air resistance", medium: "air" }
];
const DRAG = "air resistance|drag|upward force|resistance|resistive force";
const UP = "increas*|bigger|greater|larger|rises|grows|more|gets higher";
const DOWN = "decreas*|smaller|less|lower|falls to|reduc*|gets lower";

type FO6 = { o: number; W: number; k: number };

export const fo6: Pattern<FO6> = {
  pick(rng) {
    return { o: rng.int(0, 3), W: rng.int(12, 19) * 50, k: rng.int(2, 8) };
  },
  build(p, difficulty): QuestionContent {
    const o = FALLERS[p.o];
    const terminal: Point[] = [
      { id: "drag", text: `As the speed increases, the ${o.res} increases`, accept: [[DRAG, UP]] },
      { id: "resultant", text: "The resultant force (and the acceleration) decreases", accept: [["resultant|net force|unbalanced force|acceleration", DOWN]] },
      { id: "balance", text: `The ${o.res} becomes equal to the weight, so the forces are balanced`, accept: [[DRAG, "equal*|balanc*|same as|same size"], ["forces|weight", "balanc*|equal*"], ["resultant force is zero|resultant is zero|zero resultant"]] },
      { id: "constant", text: "It then moves at a constant (terminal) velocity", accept: [["constant|terminal|steady", "speed|velocity"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: `${cap(o.who.replace(" falling through oil", ""))} falls from rest through ${o.medium} and reaches terminal velocity.`,
        parts: [
          explain("a", "(a)", "Explain why it reaches a terminal velocity.", terminal, 3, `The ${o.res} grows with speed until it equals the weight. Then the resultant force is zero, so the velocity stays constant.`),
          pickOne("b", "(b)", "What is the acceleration at terminal velocity?", "zero", [["10 m/s²", "That is the acceleration at the very start, before there is any resistance."], ["increasing", "The forces are balanced, so the velocity stays the same."], ["decreasing but not zero", "At terminal velocity the resultant force is already zero."]], "Balanced forces give no resultant force, so there is no acceleration."),
          pickOne("c", "(c)", "Which force stays the same size during the fall?", "weight", [[o.res, "It grows as the speed grows."], ["the resultant force", "It falls from the full weight to zero."]], "The mass and g stay the same, so the weight is constant.")
        ]
      };
    }
    const m = p.W / 10;
    const drag = Math.round((p.W * (1 - p.k / 10)) / 10) * 10;
    const a = (p.W - drag) / m;
    const chute: Point[] = [
      { id: "bigger", text: "Opening the parachute makes the air resistance much larger (a larger area)", accept: [["air resistance|drag|upward force", UP], ["area", UP]] },
      { id: "up", text: "The air resistance is now greater than the weight, so the resultant force is upwards", accept: [["air resistance|drag|upward force", "greater than|bigger than|larger than|more than|exceeds", "weight"], ["resultant|net force", "upward*|up"]] },
      { id: "slow", text: "so the skydiver decelerates (slows down)", accept: [["decelerat*|slows|slow down|slower|speed decreases|velocity decreases"]], reject: [["moves up|goes up|moving upwards|go up"]] },
      { id: "new", text: "The air resistance falls until it equals the weight again, giving a new, lower terminal velocity", accept: [["lower terminal|new terminal|slower terminal|smaller terminal"], ["terminal velocity|terminal speed|constant speed|constant velocity", "lower|new|slower|smaller|another|second|balanc*|equal*"]] }
    ];
    return {
      stem: `A skydiver has a mass of ${m} kg and a weight of ${p.W} N. At one moment while falling, before the parachute opens, the air resistance is ${drag} N.`,
      parts: [
        calc("a", "(a)", "Calculate the acceleration of the skydiver at this moment.", { label: "Acceleration:", answer: qty(a, ["m/s²", "N/kg"], { sf: 2 }), errors: errors(a, ["m/s²"], [[drag / m, "Use the resultant force: weight minus air resistance."], [(p.W + drag) / m, "The air resistance acts upwards: subtract it from the weight."]]) }, 3, [`M1 for ${p.W} − ${drag} = ${p.W - drag} N (the resultant box)`, `M1 for ${p.W - drag} ÷ ${m}`, `A1 for ${fmt(sig(a, 2))} m/s²`], `Resultant = ${p.W - drag} N; a = F ÷ m = ${p.W - drag} ÷ ${m} = ${fmt(sig(a, 3))} m/s².`, [{ id: "f", label: "Resultant force:", answer: qty(p.W - drag, ["N"]), marks: 1 }]),
        explain("b", "(b)", "The skydiver reaches terminal velocity, then opens the parachute. Explain how the velocity changes after the parachute opens.", chute, 4, "The parachute increases the air resistance above the weight, so the resultant force is upwards and the skydiver slows. As the speed falls the air resistance falls, until it equals the weight again at a lower terminal velocity.")
      ]
    };
  }
};
