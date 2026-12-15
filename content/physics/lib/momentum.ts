// Momentum (pattern catalogue: content/physics/analysis/patterns/momentum.md).
// Paper 2 only (spec 1.25P–1.29P). Collision directions are given in words.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { choice, fmt, formulaPart, FORMULA_LATEX, plain, qty, sig, unitBox, written, type Pattern, type Point } from "./common";

const P_UNITS = ["kg m/s", "N s"];

const DIRECTION = (answer: "left" | "right", why: string) =>
  choice(
    `to-the-${answer}`,
    [
      { id: "to-the-left", text: "to the left" },
      { id: "to-the-right", text: "to the right" }
    ].map((o) => ({ ...o, ...(o.id === `to-the-${answer}` ? {} : { feedback: why }) })),
    true
  );

// ---------------------------------------------------------------------------
// MM1 · p = mv
// ---------------------------------------------------------------------------

const MOVERS = [
  { what: "a bowling ball", kg: [4, 7], v: [3, 9] },
  { what: "a cyclist and bicycle", kg: [60, 95], v: [4, 12] },
  { what: "a crash-test dummy", kg: [50, 80], v: [5, 15] },
  { what: "a delivery van", kg: [1500, 3200], v: [8, 25] },
  { what: "a sprinter", kg: [55, 90], v: [6, 10] }
];

const SMALL = [
  { what: "tennis ball", g: [56, 59] },
  { what: "golf ball", g: [44, 46] },
  { what: "pigeon", g: [280, 380] },
  { what: "hockey puck", g: [156, 170] },
  { what: "arrow", g: [20, 35] }
];

type MM1 = { c: number; m: number; v: number; vt: number };

export const mm1: Pattern<MM1> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const c = rng.int(0, MOVERS.length - 1);
      const k = MOVERS[c].kg;
      const step = k[1] > 1000 ? 50 : 1;
      return { c, m: rng.int(k[0] / step, k[1] / step) * step, v: rng.int(MOVERS[c].v[0], MOVERS[c].v[1]), vt: 0 };
    }
    const c = rng.int(0, SMALL.length - 1);
    return { c, m: rng.int(SMALL[c].g[0], SMALL[c].g[1]), v: rng.int(8, 60), vt: rng.int(105, 640) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const mom = (p.m / 1000) * (p.vt / 10);
      return Math.abs(sig(mom, 2) - mom) / mom > 0.005;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const c = MOVERS[p.c];
      const mom = p.m * p.v;
      return {
        stem: `The mass of ${c.what} is ${fmt(p.m)} kg. It moves at a velocity of ${p.v} m/s.`,
        parts: [
          formulaPart("a", "(a)", "momentum"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate its momentum.",
            boxes: [{ id: "p", label: "Momentum (kg m/s):", answer: qty(mom, P_UNITS), commonErrors: [{ match: qty(p.m / p.v, P_UNITS, { sf: 3, pot: false }), feedback: "Momentum is mass multiplied by velocity." }] }],
            rule: { kind: "final", final: "p", marks: 2 },
            markScheme: [`M1 for \\(${fmt(p.m)} \\times ${p.v}\\)`, `A1 for ${fmt(mom)} kg m/s`],
            explanation: `${FORMULA_LATEX.momentum}: \\(p = ${fmt(p.m)} \\times ${p.v} = ${fmt(mom)}\\) kg m/s.`
          }
        ]
      };
    }
    const s = SMALL[p.c];
    const kg = p.m / 1000;
    if (difficulty === "medium") {
      const mom = kg * p.v;
      return {
        stem: `A ${s.what} has a mass of ${p.m} g. Its momentum is ${fmt(mom)} kg m/s.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Calculate the velocity of the ${s.what}.`,
            boxes: [
              { id: "m", label: "Mass (kg):", answer: plain(kg) },
              { id: "v", label: "Velocity (m/s):", answer: qty(p.v, ["m/s"], { sf: 3 }), commonErrors: [{ match: qty(mom * kg, ["m/s"], { sf: 3, pot: false }), feedback: "Rearrange \\(p = mv\\) to \\(v = \\frac{p}{m}\\)." }] }
            ],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "m", marks: 1 }] },
            markScheme: [`C1 for ${p.m} g = ${fmt(kg)} kg`, `M1 for \\(v = \\frac{${fmt(mom)}}{${fmt(kg)}}\\)`, `A1 for ${p.v} m/s (−1 for a power-of-ten error, e.g. using grams)`],
            explanation: `${p.m} g = ${fmt(kg)} kg. \\(v = \\frac{p}{m} = \\frac{${fmt(mom)}}{${fmt(kg)}} = ${p.v}\\) m/s.`
          }
        ]
      };
    }
    const v = p.vt / 10;
    const mom = kg * v;
    const shown = sig(mom, 2);
    return {
      stem: `A ${s.what} of mass ${p.m} g moves at ${fmt(v)} m/s.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Show that the momentum of the ${s.what} is about ${fmt(shown)} kg m/s.`,
          boxes: [{ id: "p", label: "Momentum (kg m/s), to 3 significant figures:", answer: qty(mom, P_UNITS, { sf: 3 }) }],
          rule: { kind: "final", final: "p", marks: 2 },
          markScheme: [`M1 for \\(${fmt(kg)} \\times ${fmt(v)}\\)`, `A1 for ${fmt(sig(mom, 3))} kg m/s (more figures than the value given; −1 for using grams)`],
          explanation: `${p.m} g = ${fmt(kg)} kg. \\(p = mv = ${fmt(kg)} \\times ${fmt(v)} = ${fmt(sig(mom, 4))}\\) kg m/s, about ${fmt(shown)} kg m/s.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Give the unit of momentum.",
          boxes: [{ id: "u", label: "Unit:", answer: unitBox(P_UNITS) }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 for kg m/s (or N s)"],
          explanation: "Momentum = mass × velocity, so its unit is kg × m/s = kg m/s. The newton second, N s, is the same unit."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM2 · Conservation of momentum
// ---------------------------------------------------------------------------

const PRINCIPLE: Point = {
  id: "principle",
  text: "The total momentum before a collision (or explosion) equals the total momentum after it (in a closed system)",
  accept: [["before", "after", "total|sum|equal*|same|equals"]]
};

// m: mass range in kg (with a step), u: speed range in m/s
const PAIRS = [
  { a: "A railway truck", the: "The truck", b: "a second truck", m: [10, 30, 1000], u: [1, 4], join: "couple together" },
  { a: "A trolley", the: "The trolley", b: "a second trolley", m: [1, 6, 1], u: [1, 5], join: "stick together" },
  { a: "An ice hockey player", the: "The player", b: "a second player", m: [55, 100, 1], u: [2, 9], join: "move off together" },
  { a: "A bumper car", the: "The bumper car", b: "a second bumper car", m: [20, 35, 10], u: [1, 4], join: "lock together" }
];

const RECOILS = [
  { a: "skater A", b: "skater B", mA: [40, 90, 1], mB: [40, 90, 1], u: [10, 40], setup: (mA: number, mB: number) => `Two skaters stand at rest on smooth ice. Skater A has a mass of ${mA} kg and skater B has a mass of ${mB} kg. They push each other apart.` },
  { a: "the cannon", b: "the cannonball", mA: [20, 80, 10], mB: [5, 20, 1], u: [5, 30], setup: (mA: number, mB: number) => `A cannon of mass ${mA} kg is at rest. It fires a cannonball of mass ${mB} kg horizontally.` },
  { a: "the probe", b: "the capsule", mA: [30, 90, 10], mB: [20, 80, 1], u: [1, 6], setup: (mA: number, mB: number) => `A space probe of mass ${mA} kg and a capsule of mass ${mB} kg are joined and at rest in space. A spring pushes them apart.` },
  { a: "the boat", b: "the person", mA: [10, 30, 10], mB: [50, 90, 1], u: [5, 25], setup: (mA: number, mB: number) => `A rowing boat of mass ${mA} kg floats at rest. A person of mass ${mB} kg jumps horizontally off the back of the boat.` }
];

const inRange = (rng: { int: (a: number, b: number) => number }, r: number[]) => rng.int(r[0], r[1]) * r[2];

type MM2 = { pair: number; mA: number; mB: number; uA: number; uB: number; opposite: boolean };

export const mm2: Pattern<MM2> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const r = RECOILS[rng.int(0, RECOILS.length - 1)];
      return { pair: RECOILS.indexOf(r), mA: inRange(rng, r.mA), mB: inRange(rng, r.mB), uA: rng.int(r.u[0], r.u[1]) / 10, uB: 0, opposite: false };
    }
    const c = PAIRS[rng.int(0, PAIRS.length - 1)];
    return { pair: PAIRS.indexOf(c), mA: inRange(rng, c.m), mB: inRange(rng, c.m), uA: rng.int(c.u[0], c.u[1]), uB: rng.int(c.u[0], c.u[1]), opposite: rng.bool() };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const vB = (p.mA * p.uA) / p.mB;
      return p.mA !== p.mB && Math.abs(sig(vB, 3) - vB) < 1e-9 * vB && vB < 200;
    }
    const total = p.mA * p.uA + (difficulty === "medium" ? (p.opposite ? -1 : 1) * p.mB * p.uB : 0);
    const v = total / (p.mA + p.mB);
    return total !== 0 && Math.abs(sig(v, 3) - v) < 1e-9 * Math.abs(v) && (difficulty !== "medium" || p.uB !== p.uA);
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy" || difficulty === "medium") {
      const c = PAIRS[p.pair];
      const sign = difficulty === "medium" && p.opposite ? -1 : 1;
      const uB = difficulty === "medium" ? p.uB : 0;
      const total = p.mA * p.uA + sign * p.mB * uB;
      const v = total / (p.mA + p.mB);
      const stem =
        difficulty === "medium"
          ? `${c.a} of mass ${fmt(p.mA)} kg moves to the right at ${p.uA} m/s. ${c.the} collides with ${c.b} of mass ${fmt(p.mB)} kg moving to the ${sign === 1 ? "right" : "left"} at ${uB} m/s. They ${c.join}.`
          : `${c.a} of mass ${fmt(p.mA)} kg moves to the right at ${p.uA} m/s. ${c.the} collides with ${c.b} of mass ${fmt(p.mB)} kg, which is at rest. They ${c.join}.`;
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: difficulty === "medium" ? "(a)" : "",
          stem: "Calculate the speed of the two objects just after the collision.",
          boxes: [
            {
              id: "p",
              label: "Size of the total momentum before (kg m/s):",
              answer: qty(Math.abs(total), P_UNITS),
              ...(sign === -1 ? { commonErrors: [{ match: qty(p.mA * p.uA + p.mB * uB, P_UNITS, { pot: false }), feedback: "They move in opposite directions: take one direction as positive and subtract." }] } : {})
            },
            { id: "v", label: "Speed after (m/s):", answer: qty(Math.abs(v), ["m/s"], { sf: 3 }), commonErrors: [{ match: qty(Math.abs(total) / p.mA, ["m/s"], { sf: 3, pot: false }), feedback: "After the collision both objects move together: divide by the total mass." }] }
          ],
          rule: { kind: "final", final: "v", marks: 3, method: [{ box: "p", marks: 1 }] },
          markScheme: [
            `M1 for total momentum before: \\(${p.mA} \\times ${p.uA}${uB ? ` ${sign === 1 ? "+" : "-"} ${p.mB} \\times ${uB}` : ""} = ${total}\\) kg m/s`,
            `M1 for dividing by the total mass, ${p.mA + p.mB} kg`,
            `A1 for ${fmt(Math.abs(v))} m/s`
          ],
          explanation: `Momentum is conserved. Taking right as positive, total momentum before = ${p.mA} × ${p.uA}${uB ? ` ${sign === 1 ? "+" : "−"} ${p.mB} × ${uB}` : ""} = ${total} kg m/s. After: \\(v = \\frac{${total}}{${p.mA} + ${p.mB}} = ${fmt(v)}\\) m/s.`
        }
      ];
      if (difficulty === "medium") {
        parts.push({
          id: "b",
          label: "(b)",
          stem: "In which direction do they move after the collision?",
          boxes: [{ id: "d", label: "Direction:", answer: DIRECTION(v > 0 ? "right" : "left", "Follow the sign of the total momentum: it is the direction of the larger momentum before.") }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for to the ${v > 0 ? "right" : "left"}`],
          explanation: `The total momentum before is ${total > 0 ? "to the right" : "to the left"} (${total} kg m/s with right positive), so they move ${v > 0 ? "to the right" : "to the left"} afterwards.`
        });
      }
      return { stem, parts };
    }
    const c = RECOILS[p.pair];
    const vB = (p.mA * p.uA) / p.mB;
    return {
      stem: `${c.setup(p.mA, p.mB)} Afterwards, ${c.a} moves to the left at ${fmt(p.uA)} m/s.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "State the principle of conservation of momentum.",
          boxes: [{ id: "x", label: "Answer:", answer: written([PRINCIPLE], "The total momentum before a collision or explosion equals the total momentum after it, in a closed system.") }],
          rule: { kind: "points", box: "x", marks: 1 },
          markScheme: ["B1 total momentum before = total momentum after (in a closed system)", "Do not credit “momentum is conserved” on its own."],
          explanation: "In a closed system (no external force), the total momentum before an interaction equals the total momentum after it."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Calculate the speed of ${c.b}.`,
          boxes: [{ id: "v", label: "Speed (m/s):", answer: qty(vB, ["m/s"], { sf: 3 }), commonErrors: [{ match: qty((p.mB * p.uA) / p.mA, ["m/s"], { sf: 3, pot: false }), feedback: "Momentum before is zero, so the two momenta are equal in size: \\(m_A v_A = m_B v_B\\)." }] }],
          rule: { kind: "final", final: "v", marks: 3 },
          markScheme: ["M1 for total momentum before = 0", `M1 for \\(${p.mA} \\times ${fmt(p.uA)} = ${p.mB} \\times v\\)`, `A1 for ${fmt(sig(vB, 3))} m/s`],
          explanation: `Before, everything is at rest, so the total momentum is 0. After, the momenta are equal and opposite: \\(${p.mA} \\times ${fmt(p.uA)} = ${p.mB} \\times v\\), so \\(v = ${fmt(sig(vB, 3))}\\) m/s.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `In which direction does ${c.b} move?`,
          boxes: [{ id: "d", label: "Direction:", answer: DIRECTION("right", "The total momentum stays zero, so it must move in the opposite direction to the other object.") }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 for to the right (opposite direction)"],
          explanation: "The total momentum stays zero, so the two momenta must cancel: it moves to the right."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM3 · Force as rate of change of momentum
// ---------------------------------------------------------------------------

const F_FORMULA = "\\(F = \\frac{mv - mu}{t}\\)";
const BALLS = [
  { what: "tennis ball", g: [56, 59] },
  { what: "squash ball", g: [23, 25] },
  { what: "football", g: [410, 450] },
  { what: "rubber ball", g: [40, 120] }
];

type MM3 = { dp: number; t: number; m: number; v: number; F: number; ball: number; g: number; u: number; w: number; ms: number };

export const mm3: Pattern<MM3> = {
  pick(rng) {
    const ball = rng.int(0, BALLS.length - 1);
    return { dp: rng.int(4, 90) * 50, t: rng.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.5, 2]), m: rng.int(16, 40) * 50, v: rng.int(5, 25), F: rng.int(10, 120), ball, g: rng.int(BALLS[ball].g[0], BALLS[ball].g[1]), u: rng.int(8, 40), w: rng.int(4, 30), ms: rng.int(4, 40) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return p.w < p.u;
    if (difficulty === "medium") return Math.abs(sig((p.m * p.v) / (p.F * 1000), 3) - (p.m * p.v) / (p.F * 1000)) < 1e-9;
    return Number.isInteger(p.dp / p.t);
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const F = p.dp / p.t;
      return {
        stem: `During a collision, the momentum of a car changes by ${fmt(p.dp)} kg m/s in ${p.t} s.\nThe force is given by ${F_FORMULA}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the average force on the car.",
            boxes: [{ id: "f", label: "Force (N):", answer: qty(F, ["N"]), commonErrors: [{ match: qty(p.dp * p.t, ["N"], { sf: 3, pot: false }), feedback: "Force is the change in momentum divided by the time." }] }],
            rule: { kind: "final", final: "f", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fmt(p.dp)}}{${p.t}}\\)`, `A1 for ${fmt(F)} N`],
            explanation: `Force = rate of change of momentum = \\(\\frac{${fmt(p.dp)}}{${p.t}} = ${fmt(F)}\\) N.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const dp = p.m * p.v;
      const t = dp / (p.F * 1000);
      return {
        stem: `In a safety test, a car of mass ${fmt(p.m)} kg travelling at ${p.v} m/s hits a barrier and stops. The average force on the car is ${p.F} kN.\nThe force is given by ${F_FORMULA}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the time the car takes to stop.",
            boxes: [
              { id: "dp", label: "Change in momentum (kg m/s):", answer: qty(dp, P_UNITS) },
              { id: "t", label: "Time (s):", answer: qty(t, ["s"], { sf: 3 }), commonErrors: [{ match: qty(dp / p.F, ["s"], { sf: 3, pot: false }), feedback: "Convert the force to newtons: 1 kN = 1000 N." }] }
            ],
            rule: { kind: "final", final: "t", marks: 3, method: [{ box: "dp", marks: 1 }] },
            markScheme: [`M1 for change in momentum = \\(${fmt(p.m)} \\times ${p.v} = ${fmt(dp)}\\) kg m/s`, `M1 for \\(t = \\frac{${fmt(dp)}}{${p.F * 1000}}\\)`, `A1 for ${fmt(t)} s (−1 for a power-of-ten error, e.g. kN not converted)`],
            explanation: `Change in momentum = \\(mv - mu = 0 - ${fmt(p.m)} \\times ${p.v}\\), size ${fmt(dp)} kg m/s. \\(t = \\frac{\\Delta p}{F} = \\frac{${fmt(dp)}}{${fmt(p.F * 1000)}} = ${fmt(t)}\\) s.`
          }
        ]
      };
    }
    const b = BALLS[p.ball];
    const kg = p.g / 1000;
    const dp = kg * (p.u + p.w);
    const F = dp / (p.ms / 1000);
    return {
      stem: `A ${b.what} of mass ${p.g} g hits a wall at ${p.u} m/s and bounces straight back at ${p.w} m/s. It is in contact with the wall for ${p.ms} ms.\nThe force is given by ${F_FORMULA}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the size of the change in momentum of the ball. Give the unit.",
          boxes: [
            {
              id: "dp",
              label: "Change in momentum:",
              answer: { ...qty(dp, P_UNITS, { sf: 3 }), unit: { accept: P_UNITS, box: "unit" } },
              commonErrors: [{ match: qty(kg * (p.u - p.w), P_UNITS, { sf: 3, pot: false }), feedback: "The ball reverses: its velocity changes from +u to −v, so the change is \\(m(u + v)\\)." }]
            },
            { id: "unit", label: "Unit:", answer: unitBox(P_UNITS) }
          ],
          rule: { kind: "each", marks: { dp: 2, unit: 1 } },
          markScheme: [`M1 for \\(${fmt(kg)} \\times (${p.u} + ${p.w})\\) (the speeds add because the ball reverses)`, `A1 for ${fmt(sig(dp, 3))}`, "B1 for kg m/s (or N s)"],
          explanation: `Taking towards the wall as positive, \\(u = ${p.u}\\) m/s and \\(v = -${p.w}\\) m/s. Change = \\(m(v - u) = ${fmt(kg)} \\times (-${p.w} - ${p.u}) = -${fmt(sig(dp, 4))}\\) kg m/s, size ${fmt(sig(dp, 3))} kg m/s.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the average force the wall exerts on the ball.",
          boxes: [{ id: "f", label: "Force (N):", answer: qty(F, ["N"], { sf: 2 }), commonErrors: [{ match: qty(dp / p.ms, ["N"], { sf: 2, pot: false }), feedback: "Convert the time to seconds: 1 ms = 0.001 s." }] }],
          rule: { kind: "final", final: "f", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(sig(dp, 3))}}{${fmt(p.ms / 1000)}}\\)`, `A1 for ${fmt(sig(F, 2))} N`],
          explanation: `${p.ms} ms = ${fmt(p.ms / 1000)} s. \\(F = \\frac{${fmt(sig(dp, 4))}}{${fmt(p.ms / 1000)}} = ${fmt(sig(F, 3))}\\) N.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM4 · Safety features
// ---------------------------------------------------------------------------

const FEATURES = [
  { stem: "Cars have crumple zones at the front and back.", ask: "Explain, using ideas about momentum, how a crumple zone reduces the force on the passengers in a crash." },
  { stem: "Cars are fitted with airbags.", ask: "Explain, using ideas about momentum, how an airbag reduces the force on a driver's head in a crash." },
  { stem: "Cyclists wear helmets with a foam lining.", ask: "Explain, using ideas about momentum, how the foam lining reduces the force on a cyclist's head in a fall." },
  { stem: "Gymnasts land on thick, soft mats.", ask: "Explain, using ideas about momentum, how a soft mat reduces the force on a gymnast when they land." },
  { stem: "A parachutist bends their knees when they land.", ask: "Explain, using ideas about momentum, why bending the knees reduces the force on the parachutist's legs." }
];

const SAFETY_POINTS: Point[] = [
  { id: "time", text: "The time taken to stop (the collision time) increases", accept: [["increas*|longer|extend*|more|greater", "time"], ["longer|more slowly|gradual*|slower", "stop*|collision|impact|decelerat*|change"]] },
  { id: "same", text: "The change in momentum is the same", accept: [["same|unchanged|constant|equal|doesnt change|does not change", "momentum"]] },
  { id: "rate", text: "So the rate of change of momentum, and so the force, is smaller", accept: [["rate|force", "decreas*|smaller|less|reduc*|lower"]], reject: [["absorb* the force|absorbs force|absorb force|absorbs the impact"]] }
];

const SAFETY_MODEL = "It increases the time taken for the person to stop. The change in momentum is the same. So the rate of change of momentum is smaller, and the force is smaller.";

type MM4 = { f: number; dp: number; t1: number; k: number };

export const mm4: Pattern<MM4> = {
  pick(rng) {
    return { f: rng.int(0, FEATURES.length - 1), dp: rng.int(10, 40) * 1000, t1: rng.pick([0.02, 0.04, 0.05, 0.08, 0.1]), k: rng.pick([2, 3, 4, 5]) };
  },
  build(p, difficulty): QuestionContent {
    const f = FEATURES[difficulty === "hard" ? 0 : p.f];
    const explain: QuestionPart = {
      id: "a",
      label: difficulty === "hard" ? "(a)" : "",
      stem: f.ask,
      boxes: [{ id: "x", label: "Answer:", answer: written(SAFETY_POINTS, SAFETY_MODEL) }],
      rule: { kind: "points", box: "x", marks: difficulty === "hard" ? 3 : 2 },
      markScheme: [difficulty === "hard" ? "All three of:" : "Any two from:", ...SAFETY_POINTS.map((pt) => `B1 ${pt.text}`), "Do not credit “absorbs the force”."],
      explanation: `${SAFETY_MODEL} Force = change in momentum ÷ time, so a longer time with the same change gives a smaller force.`
    };
    if (difficulty === "easy") return { stem: f.stem, parts: [explain] };
    const F1 = p.dp / p.t1;
    const t2 = p.t1 * p.k;
    const F2 = p.dp / t2;
    return {
      stem: `${f.stem} In a crash test, a car's momentum changes by ${fmt(p.dp)} kg m/s. Without a crumple zone the car stops in ${fmt(p.t1)} s; with a crumple zone it takes ${fmt(t2)} s.`,
      parts: [
        explain,
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the average force on the car with the crumple zone.",
          boxes: [{ id: "f", label: "Force (N):", answer: qty(F2, ["N"], { sf: 3 }), commonErrors: [{ match: qty(F1, ["N"], { sf: 3, pot: false }), feedback: "That is the force without the crumple zone. Use the longer time." }] }],
          rule: { kind: "final", final: "f", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(p.dp)}}{${fmt(t2)}}\\)`, `A1 for ${fmt(sig(F2, 3))} N`],
          explanation: `\\(F = \\frac{\\Delta p}{t} = \\frac{${fmt(p.dp)}}{${fmt(t2)}} = ${fmt(sig(F2, 3))}\\) N, which is \\(\\frac{1}{${p.k}}\\) of the ${fmt(sig(F1, 3))} N without the crumple zone.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM5 · Newton's third law
// ---------------------------------------------------------------------------

const PUSHERS = [
  { a: "a lorry", b: "a small car" },
  { a: "a heavy snooker ball", b: "a light snooker ball" },
  { a: "an adult skater", b: "a child skater" },
  { a: "a tug boat", b: "a rowing boat" }
];

const NOT_PAIR = [
  { stem: "A book rests on a table. The weight of the book and the upward force of the table on the book are equal in size and opposite in direction.", obj: "book" },
  { stem: "A lamp hangs from a cable and is at rest. The weight of the lamp and the tension in the cable pulling up on the lamp are equal in size and opposite in direction.", obj: "lamp" },
  { stem: "A box sits on the floor of a lift that is not moving. The weight of the box and the upward force of the floor on the box are equal in size and opposite in direction.", obj: "box" },
  { stem: "A boat floats at rest on a lake. The weight of the boat and the upthrust of the water on the boat are equal in size and opposite in direction.", obj: "boat" },
  { stem: "An apple hangs at rest from a tree. The weight of the apple and the pull of the stalk on the apple are equal in size and opposite in direction.", obj: "apple" },
  { stem: "A picture hangs at rest from a nail on a wall. The weight of the picture and the upward pull of the string on the picture are equal in size and opposite in direction.", obj: "picture" },
  { stem: "A helium balloon is tied to a post and is at rest. The upthrust of the air on the balloon and the pull of the string on the balloon are equal in size and opposite in direction.", obj: "balloon" }
];

type MM5 = { c: number; F: number; toRight: boolean; n: number };

export const mm5: Pattern<MM5> = {
  pick(rng) {
    return { c: rng.int(0, PUSHERS.length - 1), F: rng.int(4, 90) * 50, toRight: rng.bool(), n: rng.int(0, NOT_PAIR.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const c0 = PUSHERS[p.c];
    const c = { a: c0.a.replace(/^an? /, "the "), b: c0.b.replace(/^an? /, "the ") };
    const compare: QuestionPart = {
      id: "a",
      label: difficulty === "easy" ? "" : "(a)",
      stem: `During the collision, how does the force that ${c.a} exerts on ${c.b} compare with the force that ${c.b} exerts on ${c.a}?`,
      boxes: [
        {
          id: "c",
          label: "Answer:",
          answer: choice("equal", [
            { id: "equal", text: "same size, opposite direction" },
            { id: "bigger", text: `bigger, because ${c.a} is heavier`, feedback: "Newton's third law: the forces are always equal in size, whatever the masses." },
            { id: "smaller", text: "smaller, opposite direction", feedback: "Newton's third law: the two forces are equal in size and opposite in direction." },
            { id: "same-way", text: "same size, same direction", feedback: "The forces act in opposite directions: each object pushes the other away." }
          ])
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 for same size, opposite direction"],
      explanation: "By Newton's third law, when two objects interact they exert equal and opposite forces on each other, even if one is much heavier."
    };
    const stem = `${c0.a[0].toUpperCase()}${c0.a.slice(1)} collides with ${c0.b}.`;
    if (difficulty === "easy") return { stem, parts: [compare] };
    if (difficulty === "medium") {
      const dir = p.toRight ? "right" : "left";
      return {
        stem: `${stem} During the collision, ${c.a} exerts a force of ${fmt(p.F)} N to the ${dir} on ${c.b}.`,
        parts: [
          compare,
          {
            id: "b",
            label: "(b)",
            stem: `State the size and direction of the force that ${c.b} exerts on ${c.a}.`,
            boxes: [
              { id: "f", label: "Size (N):", answer: qty(p.F, ["N"]) },
              { id: "d", label: "Direction:", answer: DIRECTION(p.toRight ? "left" : "right", "Third-law forces act in opposite directions.") }
            ],
            rule: { kind: "each", marks: { f: 1, d: 1 } },
            markScheme: [`B1 for ${fmt(p.F)} N`, `B1 for to the ${p.toRight ? "left" : "right"}`],
            explanation: `Newton's third law: ${fmt(p.F)} N, to the ${p.toRight ? "left" : "right"}.`
          }
        ]
      };
    }
    const n = NOT_PAIR[p.n];
    return {
      stem: n.stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Explain why these two forces are not a Newton's third law pair.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  { id: "same-body", text: `Both forces act on the same object (the ${n.obj}); a third-law pair acts on two different objects`, accept: [["same|both|one", `object|body|thing|${n.obj}`]] },
                  { id: "types", text: "They are different types of force (gravitational and contact); a third-law pair is the same type", accept: [["different", "type*|kind*|nature"], ["gravit*|weight|upthrust", "contact|normal|reaction|tension|upthrust|pull|string"]] }
                ],
                `Both forces act on the same object, the ${n.obj}, but a third-law pair acts on two different objects. They are different types of force.`
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: [`B1 both forces act on the same object (the ${n.obj})`, "B1 they are different types of force (e.g. gravitational and contact)"],
          explanation: `A Newton's third law pair acts on two different objects and is the same type of force. Here both act on the ${n.obj}. ${n.obj === "balloon" ? "The partner of the string's pull on the balloon is the balloon's pull on the string." : `The partner of the ${n.obj}'s weight is the ${n.obj}'s gravitational pull on the Earth.`}`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM6 · Elastic or not
// ---------------------------------------------------------------------------

type MM6 = { kind: number; m: number; u: number };

export const mm6: Pattern<MM6> = {
  pick(rng) {
    return { kind: rng.int(0, 2), m: rng.int(2, 12) * 50, u: rng.int(2, 8) * 3 };
  },
  build(p): QuestionContent {
    // 0: equal masses, A stops and B moves off at u (elastic)
    // 1: equal masses stick together at u/2 (not elastic)
    // 2: A twice the mass of B; A continues at u/3, B moves at 4u/3 (elastic)
    const kg = p.m / 1000;
    const mA = p.kind === 2 ? 2 * kg : kg;
    const mB = kg;
    const after =
      p.kind === 0
        ? { text: `Trolley A stops and trolley B moves off to the right at ${p.u} m/s.`, ke: 0.5 * mB * p.u * p.u }
        : p.kind === 1
          ? { text: `The trolleys stick together and move off to the right at ${fmt(p.u / 2)} m/s.`, ke: 0.5 * (mA + mB) * (p.u / 2) ** 2 }
          : { text: `Trolley A moves on to the right at ${fmt(p.u / 3)} m/s and trolley B moves off to the right at ${fmt((4 * p.u) / 3)} m/s.`, ke: 0.5 * mA * (p.u / 3) ** 2 + 0.5 * mB * ((4 * p.u) / 3) ** 2 };
    const before = 0.5 * mA * p.u * p.u;
    const elastic = Math.abs(after.ke - before) < 1e-9;
    return {
      stem: `Trolley A, of mass ${fmt(mA * 1000)} g, moves to the right at ${p.u} m/s and collides with trolley B, of mass ${fmt(mB * 1000)} g, which is at rest. ${after.text}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Deduce whether the collision is elastic. Show your working.",
          boxes: [
            { id: "kb", label: "Kinetic energy before (J):", answer: qty(before, ["J"], { sf: 3 }) },
            { id: "ka", label: "Kinetic energy after (J):", answer: qty(after.ke, ["J"], { sf: 3 }) },
            {
              id: "c",
              label: "Conclusion:",
              answer: choice(elastic ? "elastic" : "inelastic", [
                { id: "elastic", text: "elastic: kinetic energy is conserved", ...(elastic ? {} : { feedback: "The kinetic energy after is less than before, so the collision is not elastic." }) },
                { id: "inelastic", text: "not elastic: kinetic energy is lost", ...(elastic ? { feedback: "The kinetic energies before and after are equal, so the collision is elastic." } : {}) }
              ], true)
            }
          ],
          rule: { kind: "each", marks: { kb: 2, ka: 1, c: 1 } },
          markScheme: [`M1 for \\(\\text{KE} = \\frac{1}{2}mv^{2}\\) with the masses in kg`, `A1 for KE before = ${fmt(sig(before, 3))} J`, `A1 for KE after = ${fmt(sig(after.ke, 3))} J`, `B1 for ${elastic ? "elastic, because the kinetic energy is the same" : "not elastic, because kinetic energy is lost"}`],
          explanation: `Before: \\(\\frac{1}{2} \\times ${fmt(mA)} \\times ${p.u}^{2} = ${fmt(sig(before, 4))}\\) J. After: ${fmt(sig(after.ke, 4))} J. ${elastic ? "The kinetic energy is unchanged, so the collision is elastic." : `${fmt(sig(before - after.ke, 3))} J of kinetic energy is transferred to other stores (thermal, sound), so it is not elastic.`} Momentum is conserved in both kinds of collision.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MM7 · Momentum experiments
// ---------------------------------------------------------------------------

type MM7 = { m: number; card: number; times: number[]; imp: number; set: number };

const RIGS = ["two trolleys on a runway", "two toy cars on a track", "two trolleys on a bench"];

const IMPROVEMENTS: { stem: string; ask: string; points: Point[]; model: string; explanation: string }[] = [
  {
    stem: "At first the student times each trolley over a measured distance with a stopwatch. A teacher suggests using light gates instead.",
    ask: "Explain why using light gates would improve the investigation.",
    points: [
      { id: "reaction", text: "Light gates remove human reaction time (no delay starting and stopping the timer)", accept: [["reaction|human error|human"]] },
      { id: "precise", text: "They measure short times more precisely (higher resolution)", accept: [["precis*|resolution|more decimal places|smaller time*|short time*|milliseconds|ms"]] },
      { id: "speed", text: "So the speeds (and momenta) calculated are more accurate", accept: [["speed*|velocit*|momentum|results|values", "accurate|better|more correct|true value"]] }
    ],
    model: "Light gates remove human reaction time. They measure short times more precisely. So the speeds and momenta calculated are more accurate.",
    explanation: "A collision lasts a fraction of a second, so human reaction time is a large part of a stopwatch reading. Light gates start and stop electronically, timing to a millisecond or better, which makes the speeds and momenta more accurate."
  },
  {
    stem: "The student does each collision once. A teacher suggests repeating each collision three times and calculating a mean.",
    ask: "Explain why repeating the collisions and calculating a mean would improve the investigation.",
    points: [
      { id: "random", text: "It reduces the effect of random errors (random variation between runs)", accept: [["random|variation|vary|varies|uncertaint*"]] },
      { id: "anomaly", text: "Anomalous results can be spotted and left out", accept: [["anomal*|outlier*|odd result*|unusual|mistake*"]] },
      { id: "mean", text: "So the mean is closer to the true value (more reliable)", accept: [["mean|average|result*|value*", "reliable|accurate|true value|closer|repeatable|better"]] }
    ],
    model: "Repeating reduces the effect of random errors. Anomalous results can be spotted and left out. So the mean is more reliable and closer to the true value.",
    explanation: "Each run varies a little at random (how the trolley is pushed, small timing differences). Repeats let you spot anomalous runs, and a mean of several runs is closer to the true value than a single run."
  },
  {
    stem: "The student notices that the trolleys slow down as they move along the flat runway. A teacher suggests tilting the runway slightly, just enough that a trolley rolls at a steady speed.",
    ask: "Explain why tilting the runway would improve the investigation.",
    points: [
      { id: "friction", text: "Friction acts on the trolleys, an external force that slows them down", accept: [["friction|resistance|external force"]] },
      { id: "balance", text: "Tilting lets a component of the weight balance friction, so the speed stays constant", accept: [["balance*|cancel*|compensat*|steady|constant speed|constant velocity|same speed|equal"]] },
      { id: "conserved", text: "So the momenta measured before and after the collision can be compared fairly (momentum is conserved only with no external force)", accept: [["momentum", "conserv*|compare*|same|equal|before|after|accurate"]] }
    ],
    model: "Friction is an external force that slows the trolleys down. Tilting the runway lets gravity balance the friction, so the trolleys move at a steady speed. So the momentum before and after the collision can be compared fairly.",
    explanation: "Momentum is conserved only when no external force acts. Friction slows the trolleys between the timing points, so the measured momentum after looks smaller. A slight slope lets part of the weight cancel friction, so the speeds stay steady."
  }
];

export const mm7: Pattern<MM7> = {
  pick(rng) {
    const base = rng.int(40, 200);
    return { m: rng.int(4, 16) * 50, card: rng.pick([5, 8, 10]), times: [0, 1, 2].map(() => base + rng.int(-6, 6)), imp: rng.int(0, IMPROVEMENTS.length - 1), set: rng.int(0, RIGS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") return true;
    const sum = p.times.reduce((a, b) => a + b, 0);
    return new Set(p.times).size === 3 && sum % 3 !== 0;
  },
  build(p, difficulty): QuestionContent {
    const sum = p.times.reduce((a, b) => a + b, 0);
    const meanMs = sum / 3;
    const meanS = meanMs / 1000;
    const v = p.card / 100 / meanS;
    const stem = `A student measures the speed of a trolley of mass ${p.m} g. A card ${p.card} cm long on the trolley passes through a light gate. The times recorded in three runs were ${p.times.join(" ms, ")} ms.`;
    const mean: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Calculate the mean time. Give your answer to 3 significant figures.",
      boxes: [{ id: "t", label: "Mean time (ms):", answer: qty(meanMs, ["ms"], { sf: 3, pot: false }) }],
      rule: { kind: "final", final: "t", marks: 2 },
      markScheme: [`M1 for \\(\\frac{${p.times.join(" + ")}}{3}\\)`, `A1 for ${fmt(sig(meanMs, 3))} ms`],
      explanation: `Mean = \\(\\frac{${p.times.join(" + ")}}{3} = \\frac{${sum}}{3} = ${fmt(sig(meanMs, 5))}\\) ms = ${fmt(sig(meanMs, 3))} ms to 3 significant figures.`
    };
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          mean,
          {
            id: "b",
            label: "(b)",
            stem: "Give one reason why the three times are not all the same.",
            boxes: [
              {
                id: "x",
                label: "Answer:",
                answer: written(
                  [{ id: "random", text: "Random variation: the trolley was released differently (a different push or starting point), or friction varied", accept: [["random|different*|vary|varies|varied|not the same|change*", "push*|releas*|start*|speed|friction|force|position|height"]] }],
                  "The trolley was released with a slightly different push each time, so its speed varied."
                )
              }
            ],
            rule: { kind: "points", box: "x", marks: 1 },
            markScheme: ["B1 for a random variation, e.g. a different push or starting position, or friction varying"],
            explanation: "Small, uncontrolled differences between runs, such as how hard the trolley is pushed or where it starts, change its speed slightly. This random variation is why repeats and a mean are used."
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const pM = (p.m / 1000) * v;
      return {
        stem,
        parts: [
          mean,
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the momentum of the trolley.",
            boxes: [
              { id: "v", label: "Speed (m/s):", answer: qty(v, ["m/s"], { sf: 2, alternatives: [p.card / 100 / (sig(meanMs, 3) / 1000)] }) },
              { id: "p", label: "Momentum (kg m/s):", answer: qty(pM, P_UNITS, { sf: 2, alternatives: [(p.m / 1000) * (p.card / 100 / (sig(meanMs, 3) / 1000))] }) }
            ],
            rule: { kind: "final", final: "p", marks: 3, method: [{ box: "v", marks: 1 }] },
            markScheme: [`M1 for speed = \\(\\frac{${fmt(p.card / 100)}}{${fmt(sig(meanS, 3))}}\\) = ${fmt(sig(v, 3))} m/s`, `M1 for \\(${fmt(p.m / 1000)} \\times v\\)`, `A1 for ${fmt(sig(pM, 2))} kg m/s`],
            explanation: `Speed = \\(\\frac{\\text{card length}}{\\text{time}} = \\frac{${fmt(p.card / 100)}}{${fmt(sig(meanS, 3))}} = ${fmt(sig(v, 3))}\\) m/s. Momentum = \\(${fmt(p.m / 1000)} \\times ${fmt(sig(v, 3))} = ${fmt(sig(pM, 3))}\\) kg m/s.`
          }
        ]
      };
    }
    const imp = IMPROVEMENTS[p.imp];
    return {
      stem: `A student investigates momentum in collisions between ${RIGS[p.set]}. ${imp.stem}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: imp.ask,
          boxes: [{ id: "x", label: "Answer:", answer: written(imp.points, imp.model) }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: imp.points.map((pt) => `B1 ${pt.text}`),
          explanation: imp.explanation
        }
      ]
    };
  }
};
