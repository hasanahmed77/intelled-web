// Kinematics (pattern catalogue: content/ial-physics/analysis/patterns/kinematics.md). Unit 1, spec 1A.
// Not asked: sketching motion graphs (KN2 sketches: M-9). Graphs are described by their corner points.
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, cap, calc, tied, errors, explain, fmt, lettered, pickOne, pr, qty, sig, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const MS2 = ["m s⁻²", "m/s^2"];

// ---------------------------------------------------------------------------
// KN1 · Equations of uniformly accelerated motion
// ---------------------------------------------------------------------------

const STARTERS = [
  { who: "A sprinter", a: [2, 5] },
  { who: "A motorcycle", a: [3, 7] },
  { who: "A tram", a: [1, 2] },
  { who: "A model rocket on a horizontal track", a: [6, 14] },
  { who: "A train", a: [0.4, 1.2] }
];
const BRAKERS = ["A car", "A delivery van", "A taxi", "A bus", "A motorcycle"];
const THROWS = ["a ball", "a stone", "a small rock", "a tennis ball"];

type KN1 = { w: number; a: number; t: number; u: number; s: number; h: number; k: number };

export const kn1: Pattern<KN1> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const w = rng.int(0, STARTERS.length - 1);
      const [lo, hi] = STARTERS[w].a;
      const a = lo < 1 ? rng.int(lo * 10, hi * 10) / 10 : rng.int(lo * 2, hi * 2) / 2;
      return { w, a, t: rng.int(3, 12), u: 0, s: 0, h: 0, k: rng.int(0, 1) };
    }
    if (difficulty === "medium") return { w: rng.int(0, BRAKERS.length - 1), a: 0, t: 0, u: rng.int(8, 30), s: rng.int(12, 90), h: 0, k: rng.int(0, 1) };
    return { w: rng.int(0, THROWS.length - 1), a: 0, t: 0, u: rng.int(6, 18), s: 0, h: rng.int(12, 45), k: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") {
      const a = (p.u * p.u) / (2 * p.s);
      return a >= 1.5 && a <= 9;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const { who } = STARTERS[p.w];
      const v = p.a * p.t;
      const s = 0.5 * p.a * p.t * p.t;
      return {
        stem: `${who} starts from rest and accelerates uniformly at ${fmt(p.a)} m s⁻² for ${p.t} s.`,
        parts: [
          calc("a", "(a)", "Calculate the final velocity.", { label: "Final velocity:", answer: qty(v, MS), errors: errors(v, MS, [[p.a / p.t, "Use v = u + at: multiply the acceleration by the time."]]) }, 2, ["M1 use of v = u + at", `A1 ${pr(v, 3)} m s⁻¹`], `v = u + at = 0 + ${fmt(p.a)} × ${p.t} = ${fmt(sig(v, 3))} m s⁻¹.`),
          calc("b", "(b)", "Calculate the distance travelled in this time.", { label: "Distance:", answer: qty(s, ["m"]), errors: errors(s, ["m"], [[p.a * p.t * p.t, "The velocity is not constant: in s = ut + ½at² the at² term is halved (or use the average velocity, half the final velocity)."]]) }, 2, ["M1 use of s = ut + ½at² (or s = ½(u + v)t)", `A1 ${pr(s, 3)} m`], `s = ut + ½at² = 0 + ½ × ${fmt(p.a)} × ${p.t}² = ${fmt(sig(s, 3))} m.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const who = BRAKERS[p.w];
      const a = (p.u * p.u) / (2 * p.s);
      const t = (2 * p.s) / p.u;
      const relation = pickOne(
        "c",
        "(c)",
        "The same vehicle brakes from twice the speed with the same deceleration. Which describes the new stopping distance?",
        "four times as far",
        [
          ["twice as far", "With v² = u² + 2as, the distance is proportional to u², not u."],
          ["the same distance", "A faster vehicle needs further to stop with the same deceleration."],
          ["half as far", "A faster vehicle needs further to stop, not less."]
        ],
        "With v = 0, s = u²/2a: doubling u multiplies s by 2² = 4."
      );
      return {
        stem: `${who} is travelling at ${p.u} m s⁻¹ when the brakes are applied. It decelerates uniformly and stops in a distance of ${p.s} m.`,
        parts: [
          calc("a", "(a)", "Calculate the deceleration.", { label: "Deceleration:", answer: qty(a, MS2, { sf: 2, alternatives: [-a] }), errors: errors(a, MS2, [[(p.u * p.u) / p.s, "v² = u² + 2as: divide u² by 2s, not by s."], [p.u / p.s, "Use v² = u² + 2as; speed ÷ distance is not an acceleration."]]) }, 2, ["M1 use of v² = u² + 2as", `A1 ${pr(a, 2)} m s⁻² (accept ${fmt(sig(-a, 2))} m s⁻²)`], `0 = ${p.u}² + 2a × ${p.s}, so a = −${p.u}² ÷ (2 × ${p.s}) = −${fmt(sig(a, 3))} m s⁻². The deceleration is ${fmt(sig(a, 2))} m s⁻².`),
          calc("b", "(b)", "Calculate the time taken to stop.", { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[p.s / p.u, "The speed falls from u to 0, so the average speed is u/2: t = 2s/u."]]) }, 2, ["M1 use of s = ½(u + v)t or v = u + at", `A1 ${pr(t, 2)} s`], `s = ½(u + v)t, so t = 2s ÷ u = 2 × ${p.s} ÷ ${p.u} = ${fmt(sig(t, 3))} s.`),
          relation
        ]
      };
    }
    // hard: thrown vertically upwards from the top of a cliff of height h, lands at the bottom.
    const what = THROWS[p.w];
    const H = (p.u * p.u) / (2 * G_ACC);
    const v = Math.sqrt(p.u * p.u + 2 * G_ACC * p.h);
    const t = (p.u + v) / G_ACC;
    return {
      stem: `A student throws ${what} vertically upwards at ${p.u} m s⁻¹ from the edge of a cliff ${p.h} m above the sea. The ${what.split(" ").slice(-1)[0]} rises, then falls past the cliff edge into the sea. Air resistance is negligible. g = ${G_ACC} m s⁻².`,
      parts: [
        calc("a", "(a)", "Calculate the maximum height above the cliff edge.", { label: "Height:", answer: qty(H, ["m"], { sf: 2 }), errors: errors(H, ["m"], [[(p.u * p.u) / G_ACC, "At the top v = 0: 0 = u² − 2gs, so s = u²/2g."]]) }, 2, ["M1 use of v² = u² + 2as with v = 0", `A1 ${pr(H, 2)} m`], `At the top v = 0: 0 = ${p.u}² − 2 × ${G_ACC} × s, so s = ${fmt(sig(H, 3))} m.`),
        calc("b", "(b)", "Calculate the speed with which it hits the sea.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[Math.sqrt(2 * G_ACC * p.h), "It is thrown upwards at u, so it passes the cliff edge on the way down at u as well: use v² = u² + 2as with s = the cliff height."], [Math.sqrt(Math.abs(p.u * p.u - 2 * G_ACC * p.h)), "Downwards the displacement and the acceleration are in the same direction: add 2gh to u²."]]) }, 3, ["M1 v² = u² + 2as with s = the cliff height (taking down as positive, u = the throw speed)", "M1 correct substitution", `A1 ${pr(v, 2)} m s⁻¹`], `Taking down as positive: v² = (−${p.u})² + 2 × ${G_ACC} × ${p.h} = ${fmt(sig(v * v, 4))}, so v = ${fmt(sig(v, 3))} m s⁻¹.`),
        calc("c", "(c)", "Calculate the time from the throw until it hits the sea.", { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[(v - p.u) / G_ACC, "The velocity changes from u upwards to v downwards: the change is u + v."], [v / G_ACC, "The ball starts by moving upwards at u: t = (u + v)/g."]]) }, 2, ["M1 use of v = u + at with opposite signs for u and v", `A1 ${pr(t, 2)} s`], `Taking down as positive: ${fmt(sig(v, 3))} = −${p.u} + ${G_ACC}t, so t = (${p.u} + ${fmt(sig(v, 3))}) ÷ ${G_ACC} = ${fmt(sig(t, 3))} s.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// KN2 · Motion graphs (velocity–time graphs described by their corner points)
// ---------------------------------------------------------------------------

export const LIFT_GRAPH: Point[] = [
            { id: "grad", text: "The gradient of a displacement–time graph is the velocity", accept: [["gradient|slope", "velocity|speed"]], reject: [["gradient is the acceleration|gradient shows the acceleration|gradient represents the acceleration|gradient gives the acceleration|slope is the acceleration|area under"]] },
            { id: "const", text: "A straight line means the velocity is constant, so the acceleration is zero at first", accept: [["straight|constant gradient|same gradient|steady gradient", "constant|steady|same|uniform", "velocity|speed"], ["acceleration is zero|zero acceleration|no acceleration|not accelerating|acceleration of zero|acceleration is 0|acceleration = 0"]], reject: [["constant acceleration|accelerat* uniformly|acceleration is constant"]] },
            { id: "dec", text: "The gradient decreases, so the velocity decreases and the lift decelerates", accept: [[tied(["velocity", "speed", "gradient", "slope"], "down")], ["decelerat*|slows down|slowing down|negative acceleration|acceleration is negative"]], reject: [[`${tied(["velocity", "speed"], "up")}|is speeding up|keeps speeding up`]] },
            { id: "stop", text: "A horizontal line means the velocity is zero: the lift has stopped", accept: [["horizontal|flat|zero gradient|gradient is zero|gradient of zero", "stop*|stationary|at rest|zero velocity|velocity is zero|not moving|velocity of zero|speed is zero|zero speed"]] }
          ];

const MOVERS = ["A lift", "A train between two stations", "A cyclist", "A goods trolley in a warehouse", "An electric scooter"];

type KN2 = { w: number; v: number; t1: number; t2: number; t3: number; floor: number; k: number };

function corners(p: KN2): string {
  return `(0 s, 0), (${p.t1} s, ${fmt(p.v)} m s⁻¹), (${p.t2} s, ${fmt(p.v)} m s⁻¹) and (${p.t3} s, 0)`;
}

export const kn2: Pattern<KN2> = {
  pick(rng, difficulty) {
    const v = difficulty === "easy" ? rng.int(2, 12) : rng.int(4, 30) / 2;
    const t1 = rng.int(2, 8);
    const t2 = t1 + rng.int(3, 12);
    const t3 = t2 + rng.int(2, 8);
    return { w: rng.int(0, MOVERS.length - 1), v, t1, t2, t3, floor: rng.int(30, 45) / 10, k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const who = MOVERS[p.w];
    const a1 = p.v / p.t1;
    const a3 = p.v / (p.t3 - p.t2);
    const area = 0.5 * p.v * p.t1 + p.v * (p.t2 - p.t1) + 0.5 * p.v * (p.t3 - p.t2);
    const graph = `The velocity–time graph for its motion is made of straight lines joining the points ${corners(p)}.`;
    const accPart = calc("a", "(a)", "Calculate the acceleration during the first stage.", { label: "Acceleration:", answer: qty(a1, MS2, { sf: 2 }), errors: errors(a1, MS2, [[p.v * p.t1, "Acceleration is the gradient: change in velocity ÷ time."], [p.t1 / p.v, "Gradient = change in velocity ÷ time, not time ÷ velocity."]]) }, 2, ["M1 gradient = Δv/Δt", `A1 ${pr(a1, 2)} m s⁻²`], `Gradient of the first section = ${fmt(p.v)} ÷ ${p.t1} = ${fmt(sig(a1, 3))} m s⁻².`);
    const areaPart = (id: string, label: string) =>
      calc(id, label, "Calculate the total distance travelled.", { label: "Distance:", answer: qty(area, ["m"]), errors: errors(area, ["m"], [[p.v * p.t3, "The first and last sections are triangles: use ½ × base × height for them."], [0.5 * p.v * p.t3, "The middle section is a rectangle: only the first and last sections are triangles."]]) }, 3, ["M1 area under the graph", "M1 areas of the triangles and the rectangle added", `A1 ${pr(area, 3)} m`], `Distance = area = ½ × ${p.t1} × ${fmt(p.v)} + ${p.t2 - p.t1} × ${fmt(p.v)} + ½ × ${p.t3 - p.t2} × ${fmt(p.v)} = ${fmt(sig(area, 4))} m.`);
    if (difficulty === "easy") {
      return {
        stem: `${who} starts from rest. ${graph}`,
        parts: [
          accPart,
          pickOne("b", "(b)", `What is the acceleration between ${p.t1} s and ${p.t2} s?`, "zero", [[`${fmt(p.v)} m s⁻²`, "The velocity is constant here, so the gradient is zero."], [`${fmt(sig(p.v / (p.t2 - p.t1), 2))} m s⁻²`, "The velocity does not change, so the acceleration is zero."]], "The graph is horizontal, so the gradient (the acceleration) is zero: the velocity is constant."),
          areaPart("c", "(c)")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${who} starts from rest. ${graph}`,
        parts: [
          calc("a", "(a)", "Calculate the deceleration during the last stage.", { label: "Deceleration:", answer: qty(a3, MS2, { sf: 2, alternatives: [-a3] }), errors: errors(a3, MS2, [[p.v / p.t3, "Use the time for the last stage only."]]) }, 2, ["M1 gradient of the last section", `A1 ${pr(a3, 2)} m s⁻² (accept ${fmt(sig(-a3, 2))} m s⁻²)`], `Gradient = −${fmt(p.v)} ÷ ${p.t3 - p.t2} = −${fmt(sig(a3, 3))} m s⁻², a deceleration of ${fmt(sig(a3, 2))} m s⁻².`),
          areaPart("b", "(b)"),
          calc("c", "(c)", "Calculate the average speed for the whole journey.", { label: "Average speed:", answer: qty(area / p.t3, MS, { sf: 2 }), errors: errors(area / p.t3, MS, [[p.v / 2, "Average speed is total distance ÷ total time, not half the top speed."]]) }, 2, ["M1 total distance ÷ total time", `A1 ${pr(area / p.t3, 2)} m s⁻¹`], `Average speed = ${fmt(sig(area, 4))} ÷ ${p.t3} = ${fmt(sig(area / p.t3, 3))} m s⁻¹.`)
        ]
      };
    }
    // hard: a lift rising between floors, then a written part about a displacement–time graph.
    const floors = Math.floor(area / p.floor + 1e-9);
    return {
      stem: `A lift in a building starts from rest at the ground floor and moves upwards. ${graph.replace("its motion", "the lift")} The floors are ${fmt(p.floor)} m apart.`,
      parts: [
        areaPart("a", "(a)"),
        calc("b", "(b)", "Determine the highest floor the lift passes or reaches (the ground floor is floor 0).", { label: "Floor:", answer: { type: "number", value: floors } }, 2, ["M1 distance ÷ floor spacing", `A1 floor ${floors} (rounded down)`], `${fmt(sig(area, 4))} ÷ ${fmt(p.floor)} = ${fmt(sig(area / p.floor, 3))}, so the lift reaches floor ${floors} (it does not reach the next one).`),
        explain(
          "c",
          "(c)",
          "Later the lift moves upwards again. Its displacement–time graph is a straight line for the first part of the motion, then curves so that the gradient gets smaller until the line is horizontal. Explain what the graph shows about the velocity and the acceleration of the lift.",
          LIFT_GRAPH,
          4,
          "The gradient of a displacement–time graph is the velocity. The straight section has a constant gradient, so the lift moves at constant velocity (zero acceleration). Where the line curves the gradient decreases, so the velocity decreases: the lift decelerates. When the line is horizontal the gradient is zero, so the lift has stopped."
        )
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// KN3 · Determining g (core practical 1)
// ---------------------------------------------------------------------------

export const STOPWATCH: Point[] = [
        { id: "reaction", text: "The human reaction time in starting and stopping the stopwatch is significant compared with the short fall time", accept: [["reaction"]], reject: [["reaction time is negligible|reaction time is insignificant|reaction time is small|reaction time is tiny|reaction time is very small|reaction time doesn't matter|reaction time does not matter|no reaction time"]] },
        { id: "random", text: "So there are large random errors in the measured times", accept: [["random"], ["times|timing|readings|measurements", "vary|varies|different|inconsistent|spread|range"]] }
      ];

const DROPPED: Array<[string, string]> = [["a steel ball", "ball"], ["a metal cylinder", "cylinder"], ["a small mass with a card attached", "mass"]];

type KN3 = { w: number; u: number; d: number; k: number };

export const kn3: Pattern<KN3> = {
  pick(rng) {
    return { w: rng.int(0, DROPPED.length - 1), u: rng.int(90, 200) / 100, d: rng.int(250, 600), k: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [what, noun] = DROPPED[p.w];
    const g = 9.6 + (p.k * 0.1 + (p.d % 7) * 0.02);
    const v = Math.sqrt(p.u * p.u + 2 * g * (p.d / 1000));
    const vr = sig(v, 3);
    const gm = (vr * vr - p.u * p.u) / (2 * (p.d / 1000));
    const notEnough = pickOne(
      "a",
      "(a)",
      `A student drops ${what} from rest. Which pair of measurements would not be enough to determine the acceleration of free fall?`,
      ["the mass of the object and the time to reach the ground", "the mass of the object and the distance fallen", "the mass of the object and the final velocity"][p.k],
      [
        ["the distance fallen and the time to reach the ground", "s = ½gt² gives g from these two."],
        ["the distance fallen and the final velocity", "v² = 2gs gives g from these two."],
        ["the final velocity and the time to reach the ground", "v = gt gives g from these two."]
      ],
      "Mass does not appear in the equations of motion for free fall: two of distance, time and final velocity are needed."
    );
    const light = calc("b", "(b)", `${difficulty === "easy" ? `The ${noun}` : cap(what)} falls through two light gates ${p.d} mm apart. Its speed is ${fmt(p.u)} m s⁻¹ at the first gate and ${fmt(vr)} m s⁻¹ at the second. Calculate the acceleration.`, { label: "Acceleration:", answer: qty(gm, MS2, { sf: 3 }), errors: errors(gm, MS2, [[(vr * vr - p.u * p.u) / (2 * p.d), "Change the distance from mm to m."], [(vr - p.u) ** 2 / (2 * (p.d / 1000)), "Use v² − u², not (v − u)²."]]) }, 2, ["M1 use of v² = u² + 2as", `A1 ${pr(gm, 3)} m s⁻²`], `a = (v² − u²) ÷ 2s = (${fmt(vr)}² − ${fmt(p.u)}²) ÷ (2 × ${fmt(p.d / 1000)}) = ${fmt(sig(gm, 3))} m s⁻².`);
    if (difficulty === "easy") return { stem: "A student investigates the acceleration of a freely falling object.", parts: [notEnough, light] };
    const stopwatch = explain(
      "c",
      "(c)",
      "Another student drops the object from a height of about 1 m and times its fall with a stopwatch. She repeats this several times. Explain why there is a large uncertainty in her value of the acceleration.",
      STOPWATCH,
      2,
      "Starting and stopping a stopwatch depends on human reaction time, which is large compared with a fall of well under a second, and varies from one drop to the next: the times have large random errors."
    );
    if (difficulty === "medium") return { stem: "A student investigates the acceleration of a freely falling object.", parts: lettered([light, stopwatch]) };
    const other = pickOne("d", "(d)", "The data logger records the time for the object to pass through each light gate. What other measurement is needed to find the speed at each gate?", "the length of the object", [["the distance between the light gates", "That is needed for the acceleration, not for each speed."], ["the mass of the object", "Mass is not needed: speed = length ÷ time to pass the gate."], ["the height of the first gate above the floor", "Speed at a gate = length of the object ÷ time it takes to pass the gate."]], "Speed at a gate = length of the object (or card) ÷ time to pass through the beam.");
    return { stem: "A student investigates the acceleration of a freely falling object using light gates connected to a data logger.", parts: lettered([light, stopwatch, other]) };
  }
};

