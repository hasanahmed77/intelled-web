// Work, kinetic and potential energy, power (pattern catalogue:
// content/physics/analysis/patterns/work-and-power.md). WP5's Sankey diagram
// needs C-6 and is not asked; its efficiency calculation and reasons are.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { choice, fmt, formulaPart, FORMULA_LATEX, G_ALTS, plain, qty, sig, unitBox, written, type Pattern } from "./common";

const J = ["J"];

// ---------------------------------------------------------------------------
// WP1 · Work done = force × distance
// ---------------------------------------------------------------------------

const PUSHES = [
  { who: "A worker pushes a crate", obj: "crate" },
  { who: "A tractor pulls a trailer", obj: "trailer" },
  { who: "A shopper pushes a trolley", obj: "trolley" },
  { who: "A horse pulls a cart", obj: "cart" },
  { who: "A winch drags a boat", obj: "boat" },
  { who: "A student pulls a sledge", obj: "sledge" }
];

const VEHICLES = ["car", "van", "motorbike", "minibus"];
const VEHICLE_MASS: Record<string, [number, number]> = { car: [20, 36], van: [36, 56], motorbike: [4, 8], minibus: [50, 70] };

type WP1 = { ctx: number; F: number; d: number; veh: number; m: number; v: number; dist: number };

export const wp1: Pattern<WP1> = {
  pick(rng, difficulty) {
    const veh = rng.int(0, VEHICLES.length - 1);
    const [lo, hi] = VEHICLE_MASS[VEHICLES[veh]];
    return {
      ctx: rng.int(0, PUSHES.length - 1),
      F: difficulty === "easy" ? rng.int(4, 90) * 5 : rng.int(12, 160) * 5,
      d: difficulty === "easy" ? rng.int(2, 40) : rng.int(4, 60),
      veh,
      m: rng.int(lo, hi) * 50,
      v: rng.int(9, 31),
      dist: rng.int(12, 80)
    };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return (p.F * p.d) % 100 === 0 && p.F * p.d >= 1000;
    if (difficulty === "hard") {
      const ke = 0.5 * p.m * p.v * p.v;
      const shown = sig(ke, 2);
      return Math.abs(ke - shown) / ke > 0.004 && Math.abs(ke - shown) / ke < 0.04;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    const c = PUSHES[p.ctx];
    if (difficulty === "easy") {
      const W = p.F * p.d;
      return {
        stem: `${c.who} along level ground with a constant force of ${p.F} N. The ${c.obj} moves ${p.d} m in the direction of the force.`,
        parts: [
          formulaPart("a", "(a)", "work"),
          {
            id: "b",
            label: "(b)",
            stem: `Calculate the work done on the ${c.obj}.`,
            boxes: [
              {
                id: "w",
                label: "Work done (J):",
                answer: qty(W, J),
                commonErrors: [{ match: qty(p.F / p.d, J, { pot: false, sf: 3 }), feedback: "Work done is force multiplied by distance, not divided." }]
              }
            ],
            rule: { kind: "final", final: "w", marks: 2 },
            markScheme: [`M1 for substitution: \\(${p.F} \\times ${p.d}\\)`, `A1 for ${fmt(W)} J (−1 for a power-of-ten error)`],
            explanation: `${FORMULA_LATEX.work}: work done = ${p.F} × ${p.d} = ${fmt(W)} J.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const W = p.F * p.d;
      const kJ = W / 1000;
      return {
        stem: `${c.who} a distance of ${p.d} m over rough, level ground at a steady speed. The work done on the ${c.obj} is ${fmt(kJ)} kJ.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Calculate the force on the ${c.obj} in the direction it moves.`,
            boxes: [
              {
                id: "f",
                label: "Force (N):",
                answer: qty(p.F, ["N"]),
                commonErrors: [
                  { match: qty(kJ * p.d, ["N"], { pot: false }), feedback: "Rearrange \\(W = F \\times d\\) to \\(F = \\frac{W}{d}\\): divide the work done by the distance." }
                ]
              }
            ],
            rule: { kind: "final", final: "f", marks: 3 },
            markScheme: [
              `C1 for converting ${fmt(kJ)} kJ to ${fmt(W)} J`,
              `M1 for \\(F = \\frac{W}{d}\\), e.g. \\(\\frac{${W}}{${p.d}}\\)`,
              `A1 for ${fmt(p.F)} N (−1 for a power-of-ten error)`
            ],
            explanation: `${FORMULA_LATEX.work}, so \\(F = \\frac{W}{d}\\). ${fmt(kJ)} kJ = ${fmt(W)} J, so \\(F = \\frac{${W}}{${p.d}} = ${p.F}\\) N.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `The ${c.obj} moves at a steady speed, so its kinetic energy does not change. Which energy store does the work done mostly go into?`,
            boxes: [
              {
                id: "store",
                label: "Store:",
                answer: choice("thermal", [
                  { id: "thermal", text: "the thermal store of the floor, the " + c.obj + " and the surroundings" },
                  { id: "kinetic", text: `the kinetic store of the ${c.obj}`, feedback: "Its speed is steady, so its kinetic store does not change." },
                  { id: "gravitational", text: `the gravitational potential store of the ${c.obj}`, feedback: "The floor is level, so its height and its gravitational potential store do not change." },
                  { id: "chemical", text: `the chemical store of the ${c.obj}`, feedback: "Nothing reacts; friction heats the surfaces, so the energy goes to thermal stores." }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for the thermal store (heating of the surfaces and surroundings by friction)"],
            explanation: "Friction between the surfaces opposes the motion. The work done against friction heats the surfaces, so the energy goes to thermal stores and is dissipated to the surroundings."
          }
        ]
      };
    }
    // hard: braking car, work done by the brakes = kinetic energy lost
    const veh = VEHICLES[p.veh];
    const ke = 0.5 * p.m * p.v * p.v;
    const shown = sig(ke, 2);
    const F = ke / p.dist;
    return {
      stem: `A ${veh} of mass ${fmt(p.m)} kg is travelling at ${p.v} m/s along a level road. The driver brakes and the ${veh} comes to a stop.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Which quantity is equal to the work done by the braking force?`,
          boxes: [
            {
              id: "q",
              label: "Answer:",
              answer: choice("ke", [
                { id: "ke", text: `the kinetic energy of the ${veh} just before braking` },
                { id: "momentum", text: `the momentum of the ${veh} just before braking`, feedback: "Momentum is not energy; work done is an energy transfer." },
                { id: "gpe", text: `the gravitational potential energy of the ${veh}`, feedback: "The road is level, so the gravitational potential energy does not change." },
                { id: "weight", text: `the weight of the ${veh} multiplied by its speed`, feedback: "Weight × speed is not an energy. The brakes transfer the kinetic energy to thermal energy." }
              ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 for the kinetic energy just before braking"],
          explanation: `The brakes do work against the motion until the ${veh} stops, so the work done equals the kinetic energy the ${veh} loses: all of its kinetic energy.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Show that the kinetic energy of the ${veh} before braking is about ${fmt(shown / 1000)} kJ.`,
          boxes: [
            {
              id: "ke",
              label: "Kinetic energy (kJ), to 3 significant figures:",
              answer: qty(ke / 1000, ["kJ"], { sf: 3 }),
              commonErrors: [
                { match: qty((p.m * p.v * p.v) / 1000, ["kJ"], { pot: false, sf: 3 }), feedback: "Kinetic energy is \\(\\frac{1}{2}mv^{2}\\): remember the half." },
                { match: qty((0.5 * p.m * p.v) / 1000, ["kJ"], { pot: false, sf: 3 }), feedback: "Square the speed: \\(\\text{KE} = \\frac{1}{2}mv^{2}\\)." }
              ]
            }
          ],
          rule: { kind: "final", final: "ke", marks: 2 },
          markScheme: [`M1 for substitution: \\(\\frac{1}{2} \\times ${p.m} \\times ${p.v}^{2}\\)`, `A1 for ${fmt(sig(ke / 1000, 3))} kJ (or ${fmt(ke)} J), to at least 3 significant figures`],
          explanation: `${FORMULA_LATEX.ke}: \\(\\frac{1}{2} \\times ${p.m} \\times ${p.v}^{2} = ${ke}\\) J \\(= ${fmt(ke / 1000)}\\) kJ, which is about ${fmt(shown / 1000)} kJ.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `The ${veh} stops in a distance of ${p.dist} m. Calculate the average braking force.`,
          boxes: [
            {
              id: "f",
              label: "Braking force (N):",
              answer: qty(F, ["N"], { sf: 2, alternatives: [shown / p.dist] }),
              commonErrors: [{ match: qty(ke * p.dist, ["N"], { pot: false, sf: 2 }), feedback: "Work done = force × distance, so force = work done ÷ distance." }]
            }
          ],
          rule: { kind: "final", final: "f", marks: 2 },
          markScheme: [
            `M1 for \\(F = \\frac{\\text{work done}}{d}\\), e.g. \\(\\frac{${ke}}{${p.dist}}\\) (or using ${fmt(shown)} J)`,
            `A1 for ${fmt(sig(F, 2))} N${sig(shown / p.dist, 2) === sig(F, 2) ? "" : ` (${fmt(sig(shown / p.dist, 2))} N from the rounded value)`}`
          ],
          explanation: `Work done by the brakes = kinetic energy lost = ${fmt(ke)} J. \\(F = \\frac{W}{d} = \\frac{${ke}}{${p.dist}} = ${fmt(sig(F, 3))}\\) N, about ${fmt(sig(F, 2))} N.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WP2 · Gravitational potential energy
// ---------------------------------------------------------------------------

const LIFTS = [
  { who: "A crane lifts a steel beam", obj: "beam", mass: [200, 900] },
  { who: "A builder carries a bag of cement up a ladder", obj: "bag", mass: [20, 50] },
  { who: "A lift raises a box of books", obj: "box", mass: [10, 60] },
  { who: "A fork-lift truck raises a pallet", obj: "pallet", mass: [80, 400] },
  { who: "A climber hauls a rucksack up a cliff", obj: "rucksack", mass: [8, 25] }
];

const G_NOTE = "Gravitational field strength \\(g\\) = 10 N/kg.";

type WP2 = { ctx: number; m: number; h: number; steps: number; stepCm: number; t: number };

export const wp2: Pattern<WP2> = {
  pick(rng, difficulty) {
    const ctx = rng.int(0, LIFTS.length - 1);
    const [lo, hi] = LIFTS[ctx].mass;
    if (difficulty === "hard") return { ctx, m: rng.int(45, 85), h: 0, steps: rng.int(12, 40), stepCm: rng.int(14, 22), t: rng.int(5, 18) };
    return { ctx, m: rng.int(lo, hi), h: difficulty === "easy" ? rng.int(2, 30) : rng.int(3, 40), steps: 0, stepCm: 0, t: 0 };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return (p.m * 10 * p.h) % 100 === 0;
    if (difficulty === "hard") {
      const gpe = (p.m * p.steps * p.stepCm) / 10;
      const shown = sig(gpe, 1);
      return Math.abs(gpe - shown) / gpe > 0.01 && Math.abs(gpe - shown) / gpe < 0.12 && Number.isInteger(gpe);
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    const c = LIFTS[p.ctx];
    if (difficulty === "easy") {
      const E = p.m * 10 * p.h;
      return {
        stem: `${c.who}. The ${c.obj} has a mass of ${p.m} kg and is raised through a height of ${p.h} m. ${G_NOTE}`,
        parts: [
          formulaPart("a", "(a)", "gpe"),
          {
            id: "b",
            label: "(b)",
            stem: `Calculate the gravitational potential energy gained by the ${c.obj}.`,
            boxes: [
              {
                id: "gpe",
                label: "GPE gained (J):",
                answer: qty(E, J, { alternatives: G_ALTS((g) => p.m * g * p.h) }),
                commonErrors: [{ match: qty(p.m * p.h, J, { pot: false }), feedback: "Multiply by the gravitational field strength too: GPE = \\(m \\times g \\times h\\)." }]
              }
            ],
            rule: { kind: "final", final: "gpe", marks: 2 },
            markScheme: [`M1 for substitution: \\(${p.m} \\times 10 \\times ${p.h}\\)`, `A1 for ${fmt(E)} J (allow answers using \\(g\\) = 9.8 or 9.81)`],
            explanation: `${FORMULA_LATEX.gpe}: GPE = ${p.m} × 10 × ${p.h} = ${fmt(E)} J.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const E = p.m * 10 * p.h;
      return {
        stem: `${c.who}. The ${c.obj} has a mass of ${p.m} kg. It gains ${fmt(E / 1000)} kJ of gravitational potential energy. ${G_NOTE}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Calculate the height through which the ${c.obj} is raised.`,
            boxes: [
              {
                id: "h",
                label: "Height (m):",
                answer: qty(p.h, ["m"], { sf: 3, alternatives: G_ALTS((g) => E / (p.m * g)) }),
                commonErrors: [{ match: qty(E / p.m, ["m"], { pot: false, sf: 3 }), feedback: "Divide by both the mass and \\(g\\): \\(h = \\frac{\\text{GPE}}{m \\times g}\\)." }]
              }
            ],
            rule: { kind: "final", final: "h", marks: 3 },
            markScheme: [
              `C1 for ${fmt(E / 1000)} kJ = ${fmt(E)} J`,
              `M1 for \\(h = \\frac{\\text{GPE}}{m \\times g}\\), e.g. \\(\\frac{${E}}{${p.m} \\times 10}\\)`,
              `A1 for ${p.h} m (allow answers using \\(g\\) = 9.8 or 9.81; −1 for a power-of-ten error)`
            ],
            explanation: `${FORMULA_LATEX.gpe}, so \\(h = \\frac{\\text{GPE}}{m \\times g}\\). ${fmt(E / 1000)} kJ = ${fmt(E)} J, so \\(h = \\frac{${E}}{${p.m} \\times 10} = ${p.h}\\) m.`
          }
        ]
      };
    }
    // hard: running upstairs: total height, GPE (show that), power
    const hM = (p.steps * p.stepCm) / 100;
    const gpe = (p.m * p.steps * p.stepCm) / 10;
    const shown = sig(gpe, 1);
    const P = gpe / p.t;
    return {
      stem: `A student of mass ${p.m} kg runs up a flight of ${p.steps} steps. Each step is ${p.stepCm} cm high. ${G_NOTE}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Show that the gravitational potential energy gained by the student is about ${fmt(shown)} J.`,
          boxes: [
            {
              id: "h",
              label: "Total height climbed (m):",
              answer: qty(hM, ["m"]),
              commonErrors: [{ match: qty(p.stepCm / 100, ["m"], { pot: false }), feedback: "That is one step. Multiply by the number of steps." }]
            },
            {
              id: "gpe",
              label: "GPE gained (J), to at least 2 significant figures:",
              answer: qty(gpe, J, { sf: 2, alternatives: G_ALTS((g) => p.m * g * hM) }),
              commonErrors: [{ match: qty(p.m * 10 * (p.stepCm / 100), J, { pot: false, sf: 2 }), feedback: "Use the total height of all the steps, not one step." }]
            }
          ],
          rule: { kind: "final", final: "gpe", marks: 3, method: [{ box: "h", marks: 1 }] },
          markScheme: [
            `C1 for the total height: \\(${p.steps} \\times ${p.stepCm}\\) cm = ${fmt(hM)} m`,
            `M1 for substitution into GPE = \\(m \\times g \\times h\\)`,
            `A1 for ${fmt(gpe)} J (at least 2 significant figures)`
          ],
          explanation: `Height = ${p.steps} × ${p.stepCm} cm = ${p.steps * p.stepCm} cm = ${fmt(hM)} m. GPE = \\(m g h\\) = ${p.m} × 10 × ${fmt(hM)} = ${fmt(gpe)} J, about ${fmt(shown)} J.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The student takes ${p.t} s to run up the steps. Calculate the useful power developed by the student.`,
          boxes: [
            {
              id: "p",
              label: "Power (W):",
              answer: qty(P, ["W"], { sf: 2, alternatives: [shown / p.t] }),
              commonErrors: [{ match: qty(gpe * p.t, ["W"], { pot: false, sf: 2 }), feedback: "Power is energy transferred divided by time." }]
            }
          ],
          rule: { kind: "final", final: "p", marks: 2 },
          markScheme: [`M1 for \\(P = \\frac{E}{t}\\), e.g. \\(\\frac{${fmt(gpe)}}{${p.t}}\\) (or using ${fmt(shown)} J)`, `A1 for ${fmt(sig(P, 2))} W${sig(shown / p.t, 2) === sig(P, 2) ? "" : ` (${fmt(sig(shown / p.t, 2))} W from the rounded value)`}`],
          explanation: `${FORMULA_LATEX.powerWork}: \\(P = \\frac{${fmt(gpe)}}{${p.t}} = ${fmt(sig(P, 3))}\\) W.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WP3 · Kinetic energy
// ---------------------------------------------------------------------------

const MOVERS = [
  { what: "a sprinter", mass: [50, 90], v: [6, 10] },
  { what: "a cyclist and her bicycle", mass: [60, 95], v: [4, 14] },
  { what: "a horse", mass: [400, 650], v: [5, 15] },
  { what: "a rowing boat", mass: [150, 300], v: [2, 6] },
  { what: "a car", mass: [800, 1600], v: [8, 30] }
];

const BALLS = [
  { what: "tennis ball", g: [55, 60] },
  { what: "cricket ball", g: [155, 165] },
  { what: "hockey ball", g: [156, 163] },
  { what: "golf ball", g: [44, 46] },
  { what: "football", g: [410, 450] }
];

type WP3 = { ctx: number; m: number; v: number; vTenths: number; electron: boolean; keCoef: number; keExp: number };

const ELECTRON_MASS = 9.1e-31;

export const wp3: Pattern<WP3> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const ctx = rng.int(0, BALLS.length - 1);
      const [lo, hi] = BALLS[ctx].g;
      return { ctx, m: rng.int(lo, hi), v: 0, vTenths: rng.int(80, 450), electron: rng.bool(0.4), keCoef: rng.int(11, 95) / 10, keExp: rng.pick([-17, -18, -19]) };
    }
    const ctx = rng.int(0, MOVERS.length - 1);
    const c = MOVERS[ctx];
    const step = c.mass[1] > 300 ? 10 : 1;
    return { ctx, m: rng.int(c.mass[0] / step, c.mass[1] / step) * step, v: rng.int(c.v[0], c.v[1]), vTenths: 0, electron: false, keCoef: 0, keExp: 0 };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return (p.m * p.v * p.v) % 2 === 0;
    if (difficulty === "hard" && p.electron) {
      const v = Math.sqrt((2 * p.keCoef * 10 ** p.keExp) / ELECTRON_MASS);
      return v > 1e5 && v < 2e7;
    }
    if (difficulty === "hard") {
      const ke = 0.5 * (p.m / 1000) * (p.vTenths / 10) ** 2;
      return !Number.isInteger(ke * 100);
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const c = MOVERS[p.ctx];
      const ke = 0.5 * p.m * p.v * p.v;
      return {
        stem: `The mass of ${c.what} is ${p.m} kg. It moves at a speed of ${p.v} m/s.`,
        parts: [
          formulaPart("a", "(a)", "ke"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate its kinetic energy.",
            boxes: [
              {
                id: "ke",
                label: "Kinetic energy (J):",
                answer: qty(ke, J),
                commonErrors: [
                  { match: qty(p.m * p.v * p.v, J, { pot: false }), feedback: "You forgot the half: \\(\\text{KE} = \\frac{1}{2}mv^{2}\\)." },
                  { match: qty(0.5 * p.m * p.v, J, { pot: false }), feedback: "Square the speed: \\(\\text{KE} = \\frac{1}{2}mv^{2}\\)." }
                ]
              }
            ],
            rule: { kind: "final", final: "ke", marks: 2 },
            markScheme: [`M1 for substitution: \\(\\frac{1}{2} \\times ${p.m} \\times ${p.v}^{2}\\)`, `A1 for ${fmt(ke)} J (−1 for a power-of-ten error)`],
            explanation: `${FORMULA_LATEX.ke}: KE = \\(\\frac{1}{2} \\times ${p.m} \\times ${p.v}^{2} = \\frac{1}{2} \\times ${p.m} \\times ${p.v * p.v} = ${fmt(ke)}\\) J.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const c = MOVERS[p.ctx];
      const ke = 0.5 * p.m * p.v * p.v;
      return {
        stem: `The mass of ${c.what} is ${p.m} kg. Its kinetic energy is ${fmt(ke)} J.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate its speed.",
            boxes: [
              { id: "v2", label: "\\(v^{2}\\) (m²/s²):", answer: qty(p.v * p.v, ["m^2/s^2"], { pot: false }) },
              {
                id: "v",
                label: "Speed (m/s):",
                answer: qty(p.v, ["m/s"]),
                commonErrors: [{ match: qty(p.v * p.v, ["m/s"], { pot: false }), feedback: "That is \\(v^{2}\\). Take the square root to find the speed." }]
              }
            ],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "v2", marks: 2 }] },
            markScheme: [
              `M1 for substitution: \\(${fmt(ke)} = \\frac{1}{2} \\times ${p.m} \\times v^{2}\\)`,
              `M1 for \\(v^{2} = \\frac{2 \\times ${fmt(ke)}}{${p.m}} = ${p.v * p.v}\\)`,
              `A1 for ${p.v} m/s`
            ],
            explanation: `${FORMULA_LATEX.ke}, so \\(v^{2} = \\frac{2 \\times \\text{KE}}{m} = \\frac{2 \\times ${ke}}{${p.m}} = ${p.v * p.v}\\) and \\(v = \\sqrt{${p.v * p.v}} = ${p.v}\\) m/s.`
          }
        ]
      };
    }
    if (p.electron) {
      const ke = p.keCoef * 10 ** p.keExp;
      const v2 = (2 * ke) / ELECTRON_MASS;
      const v = Math.sqrt(v2);
      const keL = `${p.keCoef} \\times 10^{${p.keExp}}`;
      return {
        stem: `In a cathode ray tube, an electron is accelerated until its kinetic energy is \\(${keL}\\) J. The mass of an electron is \\(9.1 \\times 10^{-31}\\) kg.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the speed of the electron. Give your answer in standard form to 2 significant figures.",
            boxes: [
              { id: "v2", label: "\\(v^{2}\\) (m²/s²):", answer: { ...qty(v2, ["m^2/s^2"], { sf: 2, pot: false }), standardForm: true } },
              {
                id: "v",
                label: "Speed (m/s):",
                answer: { ...qty(v, ["m/s"], { sf: 2 }), standardForm: true },
                commonErrors: [{ match: { ...qty(v2, ["m/s"], { sf: 2, pot: false }), standardForm: true }, feedback: "That is \\(v^{2}\\). Take the square root to find the speed." }]
              }
            ],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "v2", marks: 2 }] },
            markScheme: [
              `M1 for substitution: \\(${keL} = \\frac{1}{2} \\times 9.1 \\times 10^{-31} \\times v^{2}\\)`,
              `M1 for \\(v^{2} = \\frac{2 \\times ${keL}}{9.1 \\times 10^{-31}}\\)`,
              `A1 for \\(${sfLatex(v, 2)}\\) m/s`
            ],
            explanation: `\\(v^{2} = \\frac{2 \\times \\text{KE}}{m} = \\frac{2 \\times ${keL}}{9.1 \\times 10^{-31}} = ${sfLatex(v2, 3)}\\), so \\(v = ${sfLatex(v, 2)}\\) m/s.`
          }
        ]
      };
    }
    const b = BALLS[p.ctx];
    const v = p.vTenths / 10;
    const kg = p.m / 1000;
    const ke = 0.5 * kg * v * v;
    return {
      stem: `A ${b.what} has a mass of ${p.m} g. It is hit and leaves the bat or club at a speed of ${fmt(v)} m/s.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Calculate the kinetic energy of the ball. Give your answer to 3 significant figures.",
          boxes: [
            { id: "m", label: "Mass (kg):", answer: plain(kg) },
            {
              id: "ke",
              label: "Kinetic energy (J):",
              answer: qty(ke, J, { sf: 3 }),
              commonErrors: [{ match: qty(kg * v * v, J, { sf: 3, pot: false }), feedback: "You forgot the half: \\(\\text{KE} = \\frac{1}{2}mv^{2}\\)." }]
            }
          ],
          rule: { kind: "final", final: "ke", marks: 3, method: [{ box: "m", marks: 1 }] },
          markScheme: [
            `C1 for ${p.m} g = ${fmt(kg)} kg`,
            `M1 for substitution: \\(\\frac{1}{2} \\times ${fmt(kg)} \\times ${fmt(v)}^{2}\\)`,
            `A1 for ${fmt(sig(ke, 3))} J to 3 significant figures (−1 for a power-of-ten error, e.g. using grams)`
          ],
          explanation: `${p.m} g = ${fmt(kg)} kg. KE = \\(\\frac{1}{2} \\times ${fmt(kg)} \\times ${fmt(v)}^{2} = ${fmt(sig(ke, 6))}\\) J = ${fmt(sig(ke, 3))} J to 3 significant figures.`
        }
      ]
    };
  }
};

/** A positive number in standard form to sf significant figures, as LaTeX: 1.2 \times 10^{7}. */
export function sfLatex(x: number, sf: number): string {
  const [m, e] = x.toExponential(sf - 1).split("e");
  return `${m} \\times 10^{${Number(e)}}`;
}

// ---------------------------------------------------------------------------
// WP4 · Power as rate of energy transfer
// ---------------------------------------------------------------------------

const MACHINES = ["An electric motor", "A water pump", "A lift motor", "A conveyor belt motor", "A food mixer"];

type WP4 = { ctx: number; P: number; t: number; times: number[]; E: number };

export const wp4: Pattern<WP4> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const base = rng.int(40, 140) / 10;
      const times = [0, 1, 2].map(() => Number((base + rng.int(-6, 6) / 10).toFixed(1)));
      return { ctx: rng.int(0, MACHINES.length - 1), P: 0, t: 0, times, E: rng.int(18, 60) * 100 };
    }
    if (difficulty === "medium") return { ctx: rng.int(0, MACHINES.length - 1), P: rng.int(4, 60) / 4, t: rng.int(2, 20), times: [], E: 0 };
    return { ctx: rng.int(0, MACHINES.length - 1), P: rng.int(2, 80) * 25, t: rng.int(2, 60), times: [], E: 0 };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const sum = p.times.reduce((a, b) => a + b, 0);
      const mean = sum / 3;
      return new Set(p.times).size === 3 && !exactMean(sum) && Math.abs(sig(mean, 3) - mean) > 1e-9;
    }
    if (difficulty === "medium") return Number.isInteger(p.P * 60 * p.t);
    return true;
  },
  build(p, difficulty): QuestionContent {
    const m = MACHINES[p.ctx];
    if (difficulty === "easy") {
      const E = p.P * p.t;
      return {
        stem: `${m} transfers ${fmt(E)} J of energy in ${p.t} s.`,
        parts: [
          formulaPart("a", "(a)", "powerWork"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the power of the motor. Give the unit.",
            boxes: [
              {
                id: "p",
                label: "Power:",
                answer: { ...qty(p.P, ["W"]), unit: { accept: ["W"], box: "unit" } },
                commonErrors: [{ match: qty(E * p.t, ["W"], { pot: false }), feedback: "Power is energy divided by time, not multiplied." }]
              },
              { id: "unit", label: "Unit:", answer: unitBox(["W", "J/s"]) }
            ],
            rule: { kind: "each", marks: { p: 2, unit: 1 } },
            markScheme: [`M1 for substitution: \\(\\frac{${E}}{${p.t}}\\)`, `A1 for ${fmt(p.P)}`, "B1 for the unit W (or J/s)"],
            explanation: `${FORMULA_LATEX.powerWork}: \\(P = \\frac{${E}}{${p.t}} = ${p.P}\\) W. The unit of power is the watt, W (one joule per second).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const s = p.t * 60;
      const EkJ = p.P * s;
      return {
        stem: `${m} has a useful power output of ${fmt(p.P)} kW.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Calculate the useful energy it transfers in ${p.t} minutes. Give your answer in kJ.`,
            boxes: [
              { id: "t", label: "Time (s):", answer: plain(s) },
              {
                id: "e",
                label: "Energy (kJ):",
                answer: qty(EkJ, ["kJ"]),
                commonErrors: [
                  { match: qty(p.P * p.t, ["kJ"], { pot: false }), feedback: "Convert the time to seconds first: 1 minute = 60 s." },
                  { match: qty(p.P / s, ["kJ"], { pot: false, sf: 3 }), feedback: "Energy = power × time, not power ÷ time." }
                ]
              }
            ],
            rule: { kind: "final", final: "e", marks: 3, method: [{ box: "t", marks: 1 }] },
            markScheme: [`C1 for ${p.t} minutes = ${s} s`, `M1 for \\(E = P \\times t\\), e.g. \\(${fmt(p.P)} \\times ${s}\\)`, `A1 for ${fmt(EkJ)} kJ`],
            explanation: `${p.t} minutes = ${p.t} × 60 = ${s} s. \\(E = P \\times t = ${fmt(p.P)} \\text{ kW} \\times ${s} \\text{ s} = ${fmt(EkJ)}\\) kJ.`
          }
        ]
      };
    }
    // hard: mean of three timings to 3 sf, then mean power
    const sum = p.times.reduce((a, b) => a + b, 0);
    const mean = sum / 3;
    const meanR = sig(mean, 3);
    const P = p.E / mean;
    return {
      stem: `A student investigates the power of a winch motor. The motor lifts the same load through the same height three times. Each time the load gains ${fmt(p.E)} J of gravitational potential energy. The times taken were ${p.times.map((t) => `${t.toFixed(1)} s`).join(", ").replace(/, ([^,]*)$/, " and $1")}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the mean time. Give your answer to 3 significant figures.",
          boxes: [{ id: "mean", label: "Mean time (s):", answer: qty(mean, ["s"], { sf: 3, pot: false }) }],
          rule: { kind: "final", final: "mean", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${p.times.map((t) => t.toFixed(1)).join(" + ")}}{3}\\)`, `A1 for ${fmt(meanR)} s (3 significant figures)`],
          explanation: `Mean = \\(\\frac{${p.times.map((t) => t.toFixed(1)).join(" + ")}}{3} = \\frac{${fmt(sum)}}{3} = ${fmt(sig(mean, 6))}\\) s = ${fmt(meanR)} s to 3 significant figures.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the mean useful power output of the motor. Give the unit.",
          boxes: [
            {
              id: "p",
              label: "Power:",
              answer: { ...qty(P, ["W"], { sf: 2, alternatives: [p.E / meanR] }), unit: { accept: ["W"], box: "unit" } },
              commonErrors: [{ match: qty(p.E * mean, ["W"], { pot: false, sf: 2 }), feedback: "Power is energy divided by time." }]
            },
            { id: "unit", label: "Unit:", answer: unitBox(["W", "J/s"]) }
          ],
          rule: { kind: "each", marks: { p: 2, unit: 1 } },
          markScheme: [`M1 for \\(\\frac{${fmt(p.E)}}{${fmt(meanR)}}\\) (ecf from (a))`, `A1 for ${fmt(sig(P, 3))} (at least 2 significant figures)`, "B1 for W (or J/s)"],
          explanation: `\\(P = \\frac{E}{t} = \\frac{${fmt(p.E)}}{${fmt(meanR)}} = ${fmt(sig(p.E / meanR, 3))}\\) W.`
        }
      ]
    };
  }
};

function exactMean(sum: number): boolean {
  return Math.abs(Math.round(sum * 10) % 3) === 0;
}

// ---------------------------------------------------------------------------
// WP5 · Efficiency of machines (the Sankey diagram itself needs C-6)
// ---------------------------------------------------------------------------

const DEVICES = [
  { what: "A filament lamp", useful: "light", eff: [0.04, 0.05, 0.08, 0.1, 0.12, 0.15] },
  { what: "An LED lamp", useful: "light", eff: [0.35, 0.4, 0.45, 0.5, 0.55, 0.6] },
  { what: "A hairdryer fan", useful: "kinetic energy of the air", eff: [0.2, 0.25, 0.3, 0.35] },
  { what: "An electric motor", useful: "kinetic energy", eff: [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9] },
  { what: "A television", useful: "light and sound", eff: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45] }
];

const MOTOR_EFFICIENCIES = [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];

const WASTE_POINTS = {
  thermal: {
    id: "thermal",
    text: "Some energy is wasted / dissipated as thermal energy (heating the motor and surroundings)",
    accept: [
      ["thermal|heat*|warm*|hot|hotter|internal energy"],
      ["dissipat*|wasted|lost|surroundings", "thermal|heat*|warm*"]
    ]
  },
  cause: {
    id: "cause",
    text: "because of friction between moving parts, or the resistance of the wires (or sound)",
    accept: [["friction"], ["resistance", "wire*|coil*|current"], ["sound|noise"]]
  }
};

type WP5 = { dev: number; eff: number; Ein: number; m: number; h: number; P: number; t: number };

export const wp5: Pattern<WP5> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { dev: 0, eff: 0, Ein: 0, m: rng.int(10, 120), h: rng.int(3, 25), P: rng.int(4, 60) * 25, t: rng.int(4, 40) };
    const dev = rng.int(0, DEVICES.length - 1);
    return { dev, eff: rng.pick(difficulty === "medium" ? MOTOR_EFFICIENCIES : DEVICES[dev].eff), Ein: rng.int(4, 120) * (difficulty === "medium" ? 500 : 20), m: 0, h: 0, P: 0, t: 0 };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const useful = p.m * 10 * p.h;
      const total = p.P * p.t;
      const e = useful / total;
      return e > 0.3 && e < 0.92 && Math.abs(sig(useful, 2) - useful) / useful > 0.004;
    }
    return Number.isInteger(p.Ein * p.eff);
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const d = DEVICES[p.dev];
      const useful = Math.round(p.Ein * p.eff);
      return {
        stem: `${d.what} is supplied with ${fmt(p.Ein)} J of electrical energy. It transfers ${fmt(useful)} J usefully as ${d.useful}.`,
        parts: [
          formulaPart("a", "(a)", "efficiency"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the efficiency of the device.",
            boxes: [
              {
                id: "e",
                label: "Efficiency (as a decimal or a percentage):",
                answer: { type: "number", value: p.eff, ratio: true, alternatives: [Number((p.eff * 100).toPrecision(12))] },
                commonErrors:
                  Math.abs(p.Ein / useful - p.eff * 100) > 1e-6
                    ? [{ match: { type: "number", value: p.Ein / useful, accuracy: { kind: "sf", sf: 3 } }, feedback: "Efficiency is useful energy output ÷ total energy input, so it can't be more than 1 (100%)." }]
                    : []
              }
            ],
            rule: { kind: "final", final: "e", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${useful}}{${p.Ein}}\\)`, `A1 for ${fmt(p.eff)} or ${fmt(p.eff * 100)}%`],
            explanation: `${FORMULA_LATEX.efficiency}: \\(\\frac{${useful}}{${p.Ein}} = ${fmt(p.eff)}\\), or ${fmt(p.eff * 100)}%.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const useful = p.Ein * p.eff;
      const wasted = p.Ein - useful;
      const pct = Math.round(p.eff * 100);
      return {
        stem: `An electric motor has an efficiency of ${pct}%. It is supplied with ${fmt(p.Ein / 1000)} kJ of electrical energy.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the useful energy output of the motor, in kJ.",
            boxes: [
              {
                id: "u",
                label: "Useful energy (kJ):",
                answer: qty(useful / 1000, ["kJ"]),
                commonErrors: [{ match: qty(p.Ein / p.eff / 1000, ["kJ"], { pot: false, sf: 3 }), feedback: "Useful energy = efficiency × total energy input." }]
              }
            ],
            rule: { kind: "final", final: "u", marks: 2 },
            markScheme: [`M1 for \\(${fmt(p.eff)} \\times ${fmt(p.Ein / 1000)}\\)`, `A1 for ${fmt(useful / 1000)} kJ`],
            explanation: `Useful energy output = efficiency × total energy input = ${fmt(p.eff)} × ${fmt(p.Ein / 1000)} kJ = ${fmt(useful / 1000)} kJ.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the energy wasted by the motor, in kJ.",
            boxes: [{ id: "w", label: "Wasted energy (kJ):", answer: qty(wasted / 1000, ["kJ"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${fmt(p.Ein / 1000)} − ${fmt(useful / 1000)} = ${fmt(wasted / 1000)} kJ`],
            explanation: `Energy is conserved: wasted energy = total input − useful output = ${fmt(p.Ein / 1000)} − ${fmt(useful / 1000)} = ${fmt(wasted / 1000)} kJ.`
          },
          {
            id: "c",
            label: "(c)",
            stem: "Describe what happens to the wasted energy, and why.",
            boxes: [
              {
                id: "x",
                label: "Answer:",
                answer: written([WASTE_POINTS.thermal, WASTE_POINTS.cause], "It is dissipated as thermal energy, heating the motor and the surroundings. This is because of friction between the moving parts and the resistance of the wires.")
              }
            ],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: ["B1 for thermal energy / heating (dissipated to the surroundings)", "B1 for a cause: friction, resistance of the wires, or sound"],
            explanation: "The wasted energy is dissipated to the surroundings, mostly heating the motor and the air. Friction between moving parts and the electrical resistance of the coil cause this heating; a little is transferred as sound."
          }
        ]
      };
    }
    // hard: a motor lifting a load: GPE (show that), efficiency, why not 100%
    const useful = p.m * 10 * p.h;
    const shown = sig(useful, 2);
    const total = p.P * p.t;
    const e = useful / total;
    return {
      stem: `An electric motor lifts a load of mass ${p.m} kg through a height of ${p.h} m. ${G_NOTE}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Show that the gravitational potential energy gained by the load is about ${fmt(shown)} J.`,
          boxes: [{ id: "gpe", label: "GPE gained (J):", answer: qty(useful, J, { alternatives: G_ALTS((g) => p.m * g * p.h) }) }],
          rule: { kind: "final", final: "gpe", marks: 2 },
          markScheme: [`M1 for \\(${p.m} \\times 10 \\times ${p.h}\\)`, `A1 for ${fmt(useful)} J`],
          explanation: `GPE = \\(m g h\\) = ${p.m} × 10 × ${p.h} = ${fmt(useful)} J, about ${fmt(shown)} J.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The motor takes ${p.t} s to lift the load. The input power to the motor is ${fmt(p.P)} W. Calculate the efficiency of the motor.`,
          boxes: [
            { id: "total", label: "Total energy input (J):", answer: qty(total, J) },
            {
              id: "e",
              label: "Efficiency (as a decimal or a percentage):",
              answer: { type: "number", value: Number(e.toPrecision(12)), accuracy: { kind: "sf", sf: 2 }, ratio: true, alternatives: [Number((shown / total).toPrecision(12)), Number((e * 100).toPrecision(12)), Number(((shown / total) * 100).toPrecision(12))] },
              commonErrors: [{ match: { type: "number", value: Number((total / useful).toPrecision(12)), accuracy: { kind: "sf", sf: 2 } }, feedback: "Efficiency = useful energy output ÷ total energy input: the smaller energy goes on top." }]
            }
          ],
          rule: { kind: "final", final: "e", marks: 3, method: [{ box: "total", marks: 1 }] },
          markScheme: [`C1 for total input = \\(${fmt(p.P)} \\times ${p.t} = ${fmt(total)}\\) J`, `M1 for \\(\\frac{${fmt(useful)}}{${fmt(total)}}\\) (or using ${fmt(shown)} J)`, `A1 for ${fmt(sig(e, 2))} or ${fmt(sig(e * 100, 2))}%`],
          explanation: `Total energy input = \\(P \\times t\\) = ${fmt(p.P)} × ${p.t} = ${fmt(total)} J. Efficiency = \\(\\frac{${fmt(useful)}}{${fmt(total)}} = ${fmt(sig(e, 3))}\\), or ${fmt(sig(e * 100, 3))}%.`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Explain why the efficiency of the motor is less than 100%.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written([WASTE_POINTS.thermal, WASTE_POINTS.cause], "Some of the input energy is wasted as thermal energy, heating the motor and the surroundings. This happens because of friction in the moving parts and the resistance of the wires.")
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["B1 for some energy wasted / dissipated as thermal energy (heating)", "B1 for a cause: friction, resistance of the wires, or sound"],
          explanation: "Not all of the input energy ends up in the load's gravitational potential store. Some is dissipated as thermal energy because of friction between moving parts and the resistance of the motor's wires, and a little as sound."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WP6 · Conservation of energy reasoning
// ---------------------------------------------------------------------------

const KIN = "kinetic|ke|movement|motion";
const GRAV = "gravitational|gpe|potential";
const toStore = (words: string) =>
  words
    .split("|")
    .flatMap((w) => [`to ${w}`, `into ${w}`, `to its ${w}`, `into its ${w}`, `to the ${w}`, `into the ${w}`, `to a ${w}`])
    .join("|");

const DISSIPATE: { id: string; text: string; accept: string[][] } = {
  id: "dissipate",
  text: "Some energy is dissipated to the thermal store of the surroundings by air resistance (or friction)",
  accept: [
    ["air resistance|friction|drag", "thermal|heat*|warm*|surroundings|internal"],
    ["dissipat*|wasted", "thermal|heat*|warm*|surroundings"]
  ]
};

const SCENES = [
  {
    stem: "A ball is thrown straight up. It rises, stops for an instant at the top and falls back down.",
    describe: "Describe the energy transfers from the moment the ball leaves the hand until it falls back to the same height.",
    up: "rises",
    down: "falls",
    model: "As the ball rises, energy is transferred from its kinetic store to its gravitational potential store. As it falls, energy is transferred from the gravitational potential store to the kinetic store. Some energy is dissipated to the surroundings as thermal energy by air resistance."
  },
  {
    stem: "A pendulum bob is pulled to one side and released. It swings down through the lowest point and up the other side.",
    describe: "Describe the energy transfers as the bob swings from its highest point, down through the lowest point and up the other side.",
    up: "swings up",
    down: "swings down",
    model: "As the bob swings down, energy is transferred from its gravitational potential store to its kinetic store. As it swings up again, energy is transferred from the kinetic store to the gravitational potential store. Some energy is dissipated to the surroundings as thermal energy by air resistance."
  },
  {
    stem: "A skateboarder starts at rest at the top of a curved ramp, rolls down and rises up the other side of the ramp.",
    describe: "Describe the energy transfers as the skateboarder rolls down and up the other side.",
    up: "rises",
    down: "rolls down",
    model: "As the skateboarder rolls down, energy is transferred from the gravitational potential store to the kinetic store. As they rise up the other side, energy is transferred from the kinetic store to the gravitational potential store. Some energy is dissipated as thermal energy to the surroundings by friction and air resistance."
  }
];

type WP6 = { scene: number; k: number; v: number; d: number; veh: number };

export const wp6: Pattern<WP6> = {
  pick(rng) {
    return { scene: rng.int(0, SCENES.length - 1), k: rng.pick([2, 3]), v: rng.int(8, 16), d: rng.int(6, 30), veh: rng.int(0, VEHICLES.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const s = SCENES[p.scene];
    const transfers: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: s.describe,
      boxes: [
        {
          id: "x",
          label: "Answer:",
          answer: written(
            [
              { id: "k-to-g", text: "Kinetic energy is transferred to gravitational potential energy as it goes up", accept: [[KIN, toStore(GRAV)]] },
              { id: "g-to-k", text: "Gravitational potential energy is transferred to kinetic energy as it comes down", accept: [[GRAV, toStore(KIN)]] },
              DISSIPATE
            ],
            s.model
          )
        }
      ],
      rule: { kind: "points", box: "x", marks: 3 },
      markScheme: [
        "B1 for kinetic → gravitational potential on the way up",
        "B1 for gravitational potential → kinetic on the way down",
        "B1 for some energy dissipated as thermal energy to the surroundings (air resistance or friction)"
      ],
      explanation: `${s.model} The total energy stays the same: none is created or destroyed.`
    };
    if (difficulty === "medium") {
      return {
        stem: s.stem,
        parts: [
          transfers,
          {
            id: "b",
            label: "(b)",
            stem: "Which statement about the total energy is correct?",
            boxes: [
              {
                id: "c",
                label: "Answer:",
                answer: choice("same", [
                  { id: "same", text: "The total energy stays the same." },
                  { id: "used", text: "Some energy is used up, so the total decreases.", feedback: "Energy is never used up; it is transferred to other stores, mostly thermal." },
                  { id: "created", text: "Energy is created when the object speeds up.", feedback: "Energy can't be created; the kinetic energy comes from another store." },
                  { id: "destroyed", text: "Air resistance destroys some of the energy.", feedback: "Air resistance transfers energy to the thermal store of the surroundings; it doesn't destroy it." }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for: the total energy stays the same"],
            explanation: "Energy is conserved: it cannot be created or destroyed, only transferred between stores. The energy dissipated by air resistance is still there, in the thermal store of the surroundings."
          }
        ]
      };
    }
    // hard: comment on "the energy is used up", then braking distance at k × speed
    const veh = VEHICLES[p.veh];
    const d2 = p.k * p.k * p.d;
    return {
      stem: s.stem,
      parts: [
        transfers,
        {
          id: "b",
          label: "(b)",
          stem: "After a while the motion stops. A student says: “It stops because its energy has been used up.” Comment on the student's statement.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  {
                    id: "conserved",
                    text: "Energy cannot be created or destroyed (energy is conserved), so it is not used up",
                    accept: [["cannot|can not|cant|not|never", "destroy*|used up|disappear*"], ["conserv*"]],
                    reject: [["energy", "is destroyed|was destroyed|gets destroyed|been destroyed"], ["used up|runs out|run out|ran out"]]
                  },
                  {
                    id: "where",
                    text: "The energy is transferred (dissipated) to the thermal store of the surroundings",
                    accept: [
                      ["transfer*|dissipat*|goes|go|ends up|spread*|wasted", "thermal|heat*|warm*|surroundings|air|internal"]
                    ]
                  }
                ],
                "The student is wrong: energy cannot be created or destroyed, so it cannot be used up. The energy is transferred to the thermal store of the surroundings by air resistance."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["B1 for energy cannot be created or destroyed / energy is conserved", "B1 for the energy is transferred (dissipated) to the thermal store of the surroundings"],
          explanation: "Energy is conserved, so it is never “used up”. Work done against air resistance and friction transfers the energy to the thermal store of the surroundings, where it is spread out and no longer useful."
        },
        {
          id: "c",
          label: "(c)",
          stem: `A ${veh} travelling at ${p.v} m/s brakes and stops in ${p.d} m. The same braking force acts when it travels at ${p.k * p.v} m/s. Calculate its braking distance at ${p.k * p.v} m/s.`,
          boxes: [
            {
              id: "d",
              label: "Braking distance (m):",
              answer: qty(d2, ["m"]),
              commonErrors: [{ match: qty(p.k * p.d, ["m"], { pot: false }), feedback: "Kinetic energy depends on speed squared, so the braking distance does too." }]
            }
          ],
          rule: { kind: "final", final: "d", marks: 2 },
          markScheme: [`M1 for kinetic energy (and so work done = \\(F \\times d\\)) ∝ \\(v^{2}\\): a factor of \\(${p.k}^{2} = ${p.k * p.k}\\)`, `A1 for ${d2} m`],
          explanation: `Work done by the brakes = kinetic energy = \\(\\frac{1}{2}mv^{2}\\). With the same force, distance ∝ \\(v^{2}\\). ${p.k} times the speed gives \\(${p.k}^{2} = ${p.k * p.k}\\) times the kinetic energy, so the distance is ${p.k * p.k} × ${p.d} = ${d2} m.`
        }
      ]
    };
  }
};
