// Motion (pattern catalogue: content/physics/analysis/patterns/motion.md). Both papers (spec 1A–1C).
// Not asked: reading or sketching drawn graphs (MO4: C-6, M-9) and plotting (MO6: M-18).
// Velocity–time graphs are described by the coordinates of their straight sections instead.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, plain, qty, sig, unitBox, type Pattern, type Point } from "./common";
import { calc, cap, errors, explain, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// MO1 · Average speed, distance and time
// ---------------------------------------------------------------------------

const TRAVEL = [
  { who: "a runner", v: [2, 5] },
  { who: "a cyclist", v: [5, 12] },
  { who: "a tram", v: [8, 20] },
  { who: "a horse", v: [3, 7] },
  { who: "a rowing boat", v: [2, 5] },
  { who: "a delivery van", v: [10, 25] }
];

type MO1 = { w: number; v: number; t: number; find: number };

export const mo1: Pattern<MO1> = {
  pick(rng, difficulty) {
    const w = rng.int(0, TRAVEL.length - 1);
    const v = rng.int(TRAVEL[w].v[0], TRAVEL[w].v[1]);
    return { w, v, t: difficulty === "easy" ? rng.int(4, 40) * 5 : rng.int(6, 45), find: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const { who } = TRAVEL[p.w];
    const f = formulaPart("a", "(a)", "speed");
    if (difficulty === "easy") {
      const s = p.v * p.t;
      if (p.find === 0) {
        return {
          stem: `${cap(who)} travels ${fmt(s)} m in ${p.t} s.`,
          parts: [f, calc("b", "(b)", "Calculate the average speed.", { label: "Average speed:", answer: qty(p.v, ["m/s"]), errors: errors(p.v, ["m/s"], [[p.t / s, "Speed is distance divided by time, not time divided by distance."]]) }, 2, [`M1 for ${fmt(s)} ÷ ${p.t}`, `A1 for ${p.v} m/s`], `average speed = distance ÷ time = ${fmt(s)} ÷ ${p.t} = ${p.v} m/s.`)]
        };
      }
      return {
        stem: `${cap(who)} moves at an average speed of ${p.v} m/s for ${p.t} s.`,
        parts: [f, calc("b", "(b)", "Calculate the distance travelled.", { label: "Distance:", answer: qty(s, ["m"]), errors: errors(s, ["m"], [[p.t / p.v, "Distance is speed multiplied by time."]]) }, 2, [`M1 for ${p.v} × ${p.t}`, `A1 for ${fmt(s)} m`], `distance = speed × time = ${p.v} × ${p.t} = ${fmt(s)} m.`)]
      };
    }
    const sec = p.t * 60;
    const km = (p.v * sec) / 1000;
    if (difficulty === "medium") {
      if (p.find === 0) {
        const d = sig(km, 3);
        const v = (d * 1000) / sec;
        return {
          stem: `${cap(who)} travels ${fmt(d)} km in ${p.t} minutes.`,
          parts: [f, calc("b", "(b)", "Calculate the average speed in m/s.", { label: "Average speed:", answer: qty(v, ["m/s"], { sf: 2 }), errors: errors(v, ["m/s"], [[(d * 1000) / p.t, "Change the time to seconds: × 60."]]) }, 3, [`B1 for ${p.t} × 60 = ${fmt(sec)} s (the time box)`, `M1 for ${fmt(d * 1000)} ÷ ${fmt(sec)}`, `A1 for ${fmt(sig(v, 2))} m/s`], `${fmt(d)} km = ${fmt(d * 1000)} m and ${p.t} minutes = ${fmt(sec)} s. Speed = ${fmt(d * 1000)} ÷ ${fmt(sec)} = ${fmt(sig(v, 2))} m/s.`, [{ id: "t", label: "Time in seconds:", answer: qty(sec, ["s"], { pot: false }), marks: 1 }])]
        };
      }
      return {
        stem: `${cap(who)} moves at an average speed of ${p.v} m/s for ${p.t} minutes.`,
        parts: [f, calc("b", "(b)", "Calculate the distance travelled. Give your answer in km.", { label: "Distance (km):", answer: qty(km, ["km"]), errors: errors(km, ["km"], [[p.v * p.t, "Change the time to seconds and the distance to km."], [(p.v * p.t) / 1000, "Change the time to seconds: × 60."]]) }, 3, [`B1 for ${p.t} × 60 = ${fmt(sec)} s (the time box)`, `M1 for ${p.v} × ${fmt(sec)}`, `A1 for ${fmt(km)} km`], `Time = ${fmt(sec)} s. Distance = ${p.v} × ${fmt(sec)} = ${fmt(p.v * sec)} m = ${fmt(km)} km.`, [{ id: "t", label: "Time in seconds:", answer: qty(sec, ["s"], { pot: false }), marks: 1 }])]
      };
    }
    // hard: km/h given, time wanted
    const kmh = 30 + p.v * 4;
    const dist = 100 + p.t * 20;
    const ms = (kmh * 1000) / 3600;
    const t = dist / ms;
    const car = ["car", "coach", "motorcycle"][p.find];
    return {
      stem: `A ${car} moves at a steady ${kmh} km/h along a straight road.`,
      parts: [
        calc("a", "(a)", "Convert this speed to m/s. Give your answer to 3 significant figures.", { label: "Speed:", answer: qty(ms, ["m/s"], { sf: 3 }), errors: errors(ms, ["m/s"], [[(kmh * 1000) / 60, "One hour is 3600 s, not 60 s."]]) }, 2, ["M1 for × 1000 and ÷ 3600", `A1 for ${fmt(sig(ms, 3))} m/s`], `${kmh} km/h = ${kmh} × 1000 ÷ 3600 = ${fmt(sig(ms, 3))} m/s.`),
        calc("b", "(b)", `Calculate the time it takes to travel ${fmt(dist)} m.`, { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[dist / kmh, "Use the speed in m/s, not km/h."]]) }, 2, [`M1 for ${fmt(dist)} ÷ ${fmt(sig(ms, 3))}`, `A1 for ${fmt(sig(t, 2))} s`], `time = distance ÷ speed = ${fmt(dist)} ÷ ${fmt(sig(ms, 3))} = ${fmt(sig(t, 3))} s.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO2 · Acceleration from a change in velocity
// ---------------------------------------------------------------------------

const ACCELERATES = ["A car", "A bus", "A motorcycle", "A cyclist", "A speedboat", "A tram"];

type MO2 = { o: number; u: number; a2: number; t: number; find: number };

export const mo2: Pattern<MO2> = {
  pick(rng) {
    return { o: rng.int(0, 5), u: rng.int(2, 12), a2: rng.int(1, 6), t: rng.int(2, 12), find: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const a = p.a2 / 2;
    const f = formulaPart("a", "(a)", "acceleration");
    const o = ACCELERATES[p.o];
    if (difficulty === "easy") {
      const v = a * p.t;
      return {
        stem: `${o} starts from rest and reaches a velocity of ${fmt(v)} m/s in ${p.t} s.`,
        parts: [
          f,
          calc("b", "(b)", "Calculate the acceleration.", { label: "Acceleration:", answer: qty(a, ["m/s²"]), errors: errors(a, ["m/s²"], [[v * p.t, "Divide the change in velocity by the time."]]) }, 2, [`M1 for ${fmt(v)} ÷ ${p.t}`, `A1 for ${fmt(a)} m/s²`], `a = (v − u) ÷ t = (${fmt(v)} − 0) ÷ ${p.t} = ${fmt(a)} m/s².`),
          { id: "c", label: "(c)", stem: "Give the unit of acceleration.", boxes: [{ id: "u", label: "Unit:", answer: unitBox(["m/s²", "N/kg"], false) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 m/s²"], explanation: "Velocity is in m/s and time in s, so acceleration is in m/s per second: m/s²." }
        ]
      };
    }
    if (difficulty === "medium") {
      const v = p.u + a * p.t;
      if (p.find === 0) {
        return {
          stem: `${o} is moving at ${p.u} m/s. It then accelerates at ${fmt(a)} m/s² for ${p.t} s.`,
          parts: [f, calc("b", "(b)", "Calculate its final velocity.", { label: "Final velocity:", answer: qty(v, ["m/s"]), errors: errors(v, ["m/s"], [[a * p.t, "That is the change in velocity: add it to the starting velocity."]]) }, 3, [`M1 for ${fmt(a)} × ${p.t} = ${fmt(a * p.t)} m/s (the change box)`, `M1 for ${p.u} + ${fmt(a * p.t)}`, `A1 for ${fmt(v)} m/s`], `Change in velocity = a × t = ${fmt(a * p.t)} m/s, so v = ${p.u} + ${fmt(a * p.t)} = ${fmt(v)} m/s.`, [{ id: "d", label: "Change in velocity:", answer: qty(a * p.t, ["m/s"]), marks: 1 }])]
        };
      }
      return {
        stem: `${o} speeds up from ${p.u} m/s to ${fmt(v)} m/s with an acceleration of ${fmt(a)} m/s².`,
        parts: [f, calc("b", "(b)", "Calculate the time this takes.", { label: "Time:", answer: qty(p.t, ["s"]), errors: errors(p.t, ["s"], [[v / a, "Use the change in velocity, v − u, not the final velocity."]]) }, 3, [`M1 for ${fmt(v)} − ${p.u} = ${fmt(v - p.u)} m/s (the change box)`, `M1 for ${fmt(v - p.u)} ÷ ${fmt(a)}`, `A1 for ${p.t} s`], `t = (v − u) ÷ a = ${fmt(v - p.u)} ÷ ${fmt(a)} = ${p.t} s.`, [{ id: "d", label: "Change in velocity:", answer: qty(v - p.u, ["m/s"]), marks: 1 }])]
      };
    }
    // hard: a two-stage journey, deceleration then distance from the average speed
    const v1 = p.u + 10;
    const v2 = p.u;
    const dec = (v1 - v2) / p.t;
    const d = ((v1 + v2) / 2) * p.t;
    return {
      stem: `${o} moving at ${v1} m/s slows down steadily to ${v2} m/s in ${p.t} s.`,
      parts: [
        calc("a", "(a)", "Calculate the deceleration.", { label: "Deceleration:", answer: { ...qty(dec, ["m/s²"], { sf: 2 }), alternatives: [-dec] }, errors: errors(dec, ["m/s²"], [[v1 / p.t, "Use the change in velocity, not the starting velocity."]]) }, 2, [`M1 for (${v1} − ${v2}) ÷ ${p.t}`, `A1 for ${fmt(sig(dec, 2))} m/s² (ignore a minus sign)`], `Change in velocity ÷ time = 10 ÷ ${p.t} = ${fmt(sig(dec, 3))} m/s².`),
        calc("b", "(b)", "Calculate the distance it travels while slowing down.", { label: "Distance:", answer: qty(d, ["m"], { sf: 2 }), errors: errors(d, ["m"], [[v1 * p.t, "The velocity is falling, so use the average of the two velocities (the area under the graph)."]]) }, 3, [`M1 for average velocity = (${v1} + ${v2}) ÷ 2 = ${fmt((v1 + v2) / 2)} m/s (the average box)`, `M1 for ${fmt((v1 + v2) / 2)} × ${p.t}`, `A1 for ${fmt(d)} m`], `Average velocity = ${fmt((v1 + v2) / 2)} m/s, so distance = ${fmt((v1 + v2) / 2)} × ${p.t} = ${fmt(d)} m.`, [{ id: "m", label: "Average velocity:", answer: qty((v1 + v2) / 2, ["m/s"]), marks: 1 }])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO3 · v² = u² + 2as (formula given)
// ---------------------------------------------------------------------------

const SUVAT = "Use \\(v^{2} = u^{2} + 2as\\).";

type MO3 = { u: number; v: number; a2: number; s: number; o: number; roll: boolean };

export const mo3: Pattern<MO3> = {
  pick(rng) {
    return { u: rng.int(3, 12), v: rng.int(14, 32), a2: rng.int(2, 8), s: rng.int(12, 60) * 5, o: rng.int(0, 2), roll: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const a = p.a2 / 2;
    if (difficulty === "easy") {
      const s = (p.v * p.v) / (2 * a);
      const who = ["A racing car", "A motorcycle", "A light aircraft"][p.o];
      return {
        stem: `${who} starts from rest and accelerates at ${fmt(a)} m/s² until its speed is ${p.v} m/s. ${SUVAT}`,
        parts: [calc("a", "", "Calculate the distance it travels.", { label: "Distance:", answer: qty(s, ["m"], { sf: 2 }), errors: errors(s, ["m"], [[p.v / (2 * a), "Square the speed."], [(p.v * p.v) / a, "Divide by 2a, not a."]]) }, 3, [`M1 for ${p.v}² = ${p.v * p.v} (the v² box)`, `M1 for ${p.v * p.v} ÷ (2 × ${fmt(a)})`, `A1 for ${fmt(sig(s, 3))} m`], `${p.v}² = 0 + 2 × ${fmt(a)} × s, so s = ${p.v * p.v} ÷ ${fmt(2 * a)} = ${fmt(sig(s, 3))} m.`, [{ id: "q", label: "v²:", answer: plain(p.v * p.v), marks: 1 }])]
      };
    }
    const diff = p.v * p.v - p.u * p.u;
    if (difficulty === "medium") {
      const s = diff / (2 * a);
      const who = ["A lorry", "A car", "A bus"][p.o];
      return {
        stem: p.roll ? `${who} speeds up from ${p.u} m/s to ${p.v} m/s with a constant acceleration of ${fmt(a)} m/s². ${SUVAT}` : `${who} brakes from ${p.v} m/s to ${p.u} m/s with a constant deceleration of ${fmt(a)} m/s². ${SUVAT}`,
        parts: [calc("a", "", `Calculate the distance it travels while ${p.roll ? "speeding up" : "braking"}.`, { label: "Distance:", answer: qty(s, ["m"], { sf: 2 }), errors: errors(s, ["m"], [[(p.v - p.u) ** 2 / (2 * a), "Square each speed first, then subtract."], [(p.v - p.u) / (2 * a), "The speeds must be squared."]]) }, 3, [`M1 for ${p.v}² − ${p.u}² = ${diff} (the difference box)`, `M1 for ${diff} ÷ (2 × ${fmt(a)})`, `A1 for ${fmt(sig(s, 3))} m`], `s = (v² − u²) ÷ 2a: the size of the change in v² is ${diff}, and ${diff} ÷ ${fmt(2 * a)} = ${fmt(sig(s, 3))} m.`, [{ id: "q", label: "Difference between v² and u²:", answer: plain(diff), marks: 1 }])]
      };
    }
    if (p.roll) {
      const acc = diff / (2 * p.s);
      return {
        stem: `A vehicle's speed increases steadily from ${p.u} m/s to ${p.v} m/s over a distance of ${p.s} m. ${SUVAT}`,
        parts: [calc("a", "", "Calculate the acceleration.", { label: "Acceleration:", answer: qty(acc, ["m/s²"], { sf: 2 }), errors: errors(acc, ["m/s²"], [[(p.v - p.u) ** 2 / (2 * p.s), "Square each speed first, then subtract."], [diff / p.s, "Divide by 2s, not s."]]) }, 4, [`M1 for ${p.v}² and ${p.u}² used`, `M1 for ${p.v}² − ${p.u}² = ${diff} (the difference box)`, `M1 for ${diff} ÷ (2 × ${p.s})`, `A1 for ${fmt(sig(acc, 2))} m/s²`], `a = (v² − u²) ÷ 2s = ${diff} ÷ ${2 * p.s} = ${fmt(sig(acc, 3))} m/s².`, [{ id: "q", label: "v² − u²:", answer: plain(diff), marks: 2 }])]
      };
    }
    const w2 = p.u * p.u + (a / 2) * p.s;
    const w = Math.sqrt(w2);
    return {
      stem: `A cyclist reaches the top of a hill at ${p.u} m/s and then accelerates at ${fmt(a / 4)} m/s² for ${p.s} m. ${SUVAT}`,
      parts: [
        calc("a", "", "Calculate the cyclist's final speed.", { label: "Final speed:", answer: qty(w, ["m/s"], { sf: 2 }), errors: errors(w, ["m/s"], [[w2, "That is v²: take the square root."], [Math.sqrt((a / 2) * p.s), "Include u²: the cyclist was already moving."]]) }, 4, [`M1 for ${p.u}² + 2 × ${fmt(a / 4)} × ${p.s}`, `M1 for v² = ${fmt(sig(w2, 4))} (the v² box)`, "M1 for taking the square root", `A1 for ${fmt(sig(w, 2))} m/s`], `v² = ${p.u}² + 2 × ${fmt(a / 4)} × ${p.s} = ${fmt(sig(w2, 4))}, so v = ${fmt(sig(w, 3))} m/s.`, [{ id: "q", label: "v²:", answer: plain(w2, 3), marks: 2 }])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO4 · What motion graphs show (sections described by coordinates)
// ---------------------------------------------------------------------------

const FEATURES: Array<[string, string]> = [
  ["the gradient of a distance–time graph", "speed"],
  ["the gradient of a velocity–time graph", "acceleration"],
  ["the area under a velocity–time graph", "distance travelled"],
  ["a horizontal line on a velocity–time graph", "constant velocity"],
  ["a horizontal line on a distance–time graph", "not moving"]
];

type MO4 = { t1: number; a2: number; t2: number; t3: number; drop: number; o: number };

export const mo4: Pattern<MO4> = {
  pick(rng) {
    return { t1: rng.int(2, 10) * 2, a2: rng.int(1, 5), t2: rng.int(5, 30), t3: rng.int(2, 8) * 2, drop: rng.int(0, 4), o: rng.int(0, 3) };
  },
  // road speeds and braking: at most 20 m/s and 4 m/s²
  accept: (p) => (p.a2 / 2) * p.t1 <= 20 && ((p.a2 / 2) * p.t1) / p.t3 <= 4,
  build(p, difficulty): QuestionContent {
    const v = (p.a2 / 2) * p.t1;
    const who = ["a tram", "a bus", "a car", "a motorcycle"][p.o];
    if (difficulty === "easy") {
      const T = p.t1 + p.t2;
      const s = v * p.t2;
      return {
        stem: `The distance–time graph for ${who} is a straight line from (0 s, 0 m) to (${p.t2} s, ${fmt(s)} m). It is then horizontal until ${T} s.`,
        parts: [
          calc("a", "(a)", `Calculate the speed during the first ${p.t2} s.`, { label: "Speed:", answer: qty(v, ["m/s"]), errors: errors(v, ["m/s"], [[s / T, `Use only the sloping section: it ends at ${p.t2} s.`]]) }, 2, [`M1 for gradient = ${fmt(s)} ÷ ${p.t2}`, `A1 for ${fmt(v)} m/s`], `Speed is the gradient: ${fmt(s)} ÷ ${p.t2} = ${fmt(v)} m/s.`),
          pickOne("b", "(b)", `What is happening after ${p.t2} s?`, "it is not moving", [["it is moving at a constant speed", "On a distance–time graph, a horizontal line means the distance is not changing."], ["it is accelerating", "Acceleration would be a curve getting steeper."], ["it is moving back to the start", "That would be a line sloping down."]], "A horizontal line on a distance–time graph means the distance stays the same, so it is stationary.")
        ]
      };
    }
    const T1 = p.t1;
    const T2 = p.t1 + p.t2;
    const T3 = T2 + p.t3;
    const base = `The velocity–time graph for ${who} is a straight line from (0 s, 0 m/s) to (${T1} s, ${fmt(v)} m/s). It is then horizontal until ${T2} s`;
    const accel = calc("a", "(a)", `Calculate the acceleration during the first ${T1} s.`, { label: "Acceleration:", answer: qty(p.a2 / 2, ["m/s²"]), errors: errors(p.a2 / 2, ["m/s²"], [[v * T1, "Acceleration is the gradient: change in velocity divided by time."]]) }, 2, [`M1 for gradient = ${fmt(v)} ÷ ${T1}`, `A1 for ${fmt(p.a2 / 2)} m/s²`], `Acceleration is the gradient: ${fmt(v)} ÷ ${T1} = ${fmt(p.a2 / 2)} m/s².`);
    const tri = (v * T1) / 2;
    const rect = v * p.t2;
    if (difficulty === "medium") {
      const four = FEATURES.filter((_, i) => i !== p.drop);
      return {
        stem: `${base}.`,
        parts: [
          accel,
          calc("b", "(b)", `Calculate the total distance travelled in ${T2} s.`, { label: "Distance:", answer: qty(tri + rect, ["m"], { sf: 3 }), errors: errors(tri + rect, ["m"], [[v * T2, "The first section is a triangle: its area is half of base × height."], [rect, "Add the distance during the first section too."]]) }, 3, [`M1 for area of the triangle = ½ × ${T1} × ${fmt(v)} = ${fmt(tri)} m (the first-section box)`, `M1 for adding ${fmt(v)} × ${p.t2} = ${fmt(rect)} m`, `A1 for ${fmt(tri + rect)} m`], `Distance is the area under the line: ${fmt(tri)} + ${fmt(rect)} = ${fmt(tri + rect)} m.`, [{ id: "d", label: "Distance in the first section:", answer: qty(tri, ["m"]), marks: 1 }]),
          tickOne("c", "(c)", "What does each feature of a motion graph show? Tick one box in each row.", ["speed", "acceleration", "distance travelled", "constant velocity", "not moving"], four, 3, "The gradient of distance–time is speed; the gradient of velocity–time is acceleration and the area under it is distance.")
        ]
      };
    }
    const tri2 = (v * p.t3) / 2;
    const total = tri + rect + tri2;
    return {
      stem: `${base}, and then falls in a straight line to (${T3} s, 0 m/s).`,
      parts: [
        calc("a", "(a)", `Calculate the deceleration during the last ${p.t3} s.`, { label: "Deceleration:", answer: { ...qty(v / p.t3, ["m/s²"], { sf: 2 }), alternatives: [-v / p.t3] }, errors: errors(v / p.t3, ["m/s²"], [[v / T3, `The last section lasts ${p.t3} s.`]]) }, 2, [`M1 for ${fmt(v)} ÷ ${p.t3}`, `A1 for ${fmt(sig(v / p.t3, 2))} m/s² (ignore a minus sign)`], `Gradient of the last section: ${fmt(v)} ÷ ${p.t3} = ${fmt(sig(v / p.t3, 3))} m/s².`),
        calc("b", "(b)", "Calculate the total distance travelled.", { label: "Distance:", answer: qty(total, ["m"], { sf: 3 }), errors: errors(total, ["m"], [[v * T3, "The sloping sections are triangles: half of base × height."]]) }, 4, ["M1 for distance = area under the line", `M1 for ${fmt(v)} × ${p.t2} = ${fmt(rect)} m (the steady-speed box)`, `M1 for adding the two triangles, ${fmt(tri)} m and ${fmt(tri2)} m`, `A1 for ${fmt(total)} m`], `Area = ${fmt(tri)} + ${fmt(rect)} + ${fmt(tri2)} = ${fmt(total)} m.`, [{ id: "d", label: "Distance at steady speed:", answer: qty(rect, ["m"]), marks: 2 }]),
        calc("c", "(c)", "Calculate the average speed for the whole journey.", { label: "Average speed:", answer: qty(total / T3, ["m/s"], { sf: 2 }), errors: errors(total / T3, ["m/s"], [[v / 2, "Divide the total distance by the total time."]]) }, 2, [`M1 for ${fmt(total)} ÷ ${T3}`, `A1 for ${fmt(sig(total / T3, 2))} m/s`], `Average speed = total distance ÷ total time = ${fmt(total)} ÷ ${T3} = ${fmt(sig(total / T3, 3))} m/s.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO5 · Measuring speed in an experiment
// ---------------------------------------------------------------------------

const METHOD: Point[] = [
  { id: "distance", text: "Measure the distance between the two markers with a tape measure (metre rule)", accept: [["distance|length", "measur*|metre rule*|tape|ruler|trundle"]], reject: [["stopwatch to measure the distance"]] },
  { id: "time", text: "Measure the time to travel between the markers with a stopwatch (or light gates)", accept: [["time|timed|timing|timer", "stopwatch|stop watch|stopclock|stop clock|light gate*|measur*|record*"]] },
  { id: "formula", text: "Divide the distance by the time to calculate the average speed", accept: [["divid*|over time|over the time|distance time", "distance", "time"]], reject: [["time divided by distance|divide the time by the distance|time over distance"]] },
  { id: "repeat", text: "Repeat the measurement and calculate a mean", accept: [["repeat*|again|several times|mean|average of"]] }
];

const TRIALS = [
  { who: "a car on a road", d: [40, 80], v: [8, 18] },
  { who: "a cyclist on a path", d: [25, 60], v: [4, 9] },
  { who: "a runner on a track", d: [20, 60], v: [4, 8] },
  { who: "a toy car on a corridor floor", d: [3, 12], v: [0.5, 1.5] },
  { who: "a boat on a straight canal", d: [30, 70], v: [1.2, 3] },
  { who: "a dog running along a beach", d: [20, 50], v: [5, 11] }
];

type MO5 = { o: number; dmm: number; tms: number };

export const mo5: Pattern<MO5> = {
  pick(rng) {
    return { o: rng.int(0, 5), dmm: rng.int(20, 60), tms: rng.int(8, 40) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const o = TRIALS[p.o];
      const who = o.who;
      const d = o.d[0] + ((p.dmm - 20) % (o.d[1] - o.d[0] + 1));
      const t = sig(d / (o.v[0] + ((o.v[1] - o.v[0]) * (p.tms - 8)) / 32), 2);
      return {
        stem: `A student wants to find the average speed of ${who}. Two markers are placed along its path.`,
        parts: [
          explain("a", "(a)", "Describe how the student can find the average speed. Name the measuring instruments.", METHOD, 4, "Measure the distance with a tape measure, time the journey between the markers with a stopwatch, divide distance by time, then repeat and find a mean."),
          calc("b", "(b)", `In one trial the distance is ${d} m and the time is ${fmt(t)} s. Calculate the average speed.`, { label: "Average speed:", answer: qty(d / t, ["m/s"], { sf: 2 }), errors: errors(d / t, ["m/s"], [[t / d, "Divide distance by time."]]) }, 2, [`M1 for ${d} ÷ ${fmt(t)}`, `A1 for ${fmt(sig(d / t, 2))} m/s`], `${d} ÷ ${fmt(t)} = ${fmt(sig(d / t, 3))} m/s.`)
        ]
      };
    }
    const v = p.dmm / p.tms;
    return {
      stem: `A ball of diameter ${p.dmm} mm rolls through a light gate. The ball blocks the light beam for ${fmt(p.tms / 1000)} s.`,
      parts: [
        calc("a", "(a)", "Calculate the speed of the ball in m/s.", { label: "Speed:", answer: qty(v, ["m/s"], { sf: 2 }), errors: errors(v, ["m/s"], [[p.tms / p.dmm, "Divide the diameter by the time."]]) }, 2, [`M1 for ${fmt(p.dmm / 1000)} ÷ ${fmt(p.tms / 1000)}`, `A1 for ${fmt(sig(v, 2))} m/s (−1 for a power-of-ten error)`], `The ball travels its own diameter while it blocks the beam: ${fmt(p.dmm / 1000)} m ÷ ${fmt(p.tms / 1000)} s = ${fmt(sig(v, 3))} m/s.`),
        explain("b", "(b)", "Give one reason why a light gate gives a better value than a stopwatch.", [{ id: "reaction", text: "A light gate removes human reaction time (the time is very short to measure by hand)", accept: [["reaction time|human error|reaction|too short|too fast|very short|automatic*"]] }], 1, "The time is a fraction of a second, similar to a person's reaction time, so a stopwatch reading would have a very large uncertainty.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO6 · Investigating motion: variables and testing a relationship
// ---------------------------------------------------------------------------

type MO6 = { k: number; rows: number[]; wob: number; fits: boolean };

export const mo6: Pattern<MO6> = {
  pick(rng) {
    return { k: rng.int(20, 50) * 2, rows: rng.shuffle([1, 2, 3, 4, 5]).slice(0, 2).sort((a, b) => a - b), wob: rng.int(0, 2), fits: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const k = p.k / 1000; // d = k t²  (0.04 to 0.1 m/s²)
    const [t1, t2] = [p.rows[0] + 1, p.rows[1] + 1];
    const d1 = sig(k * t1 * t1, 3);
    const d2 = sig(k * t2 * t2 * (p.fits ? 1 + (p.wob - 1) * 0.01 : 1.4), 3);
    const c1 = d1 / (t1 * t1);
    const c2 = d2 / (t2 * t2);
    if (difficulty === "medium") {
      return {
        stem: `A student rolls a ball from rest down a ramp and measures the time taken to travel different distances. The ramp is kept at the same angle. One result is ${fmt(d2)} m in ${t2} s.`,
        parts: [
          tickOne("a", "(a)", "Tick one box for each variable.", ["independent", "dependent", "control"], [["distance travelled", "independent"], ["time taken", "dependent"], ["angle of the ramp", "control"], ["mass of the ball", "control"]], 3, "The student chooses the distance (independent), measures the time (dependent), and keeps the ramp and ball the same (control)."),
          calc("b", "(b)", "Calculate the average speed for this result.", { label: "Average speed:", answer: qty(d2 / t2, ["m/s"], { sf: 2 }), errors: errors(d2 / t2, ["m/s"], [[t2 / d2, "Divide distance by time."]]) }, 2, [`M1 for ${fmt(d2)} ÷ ${t2}`, `A1 for ${fmt(sig(d2 / t2, 2))} m/s`], `${fmt(d2)} ÷ ${t2} = ${fmt(sig(d2 / t2, 3))} m/s.`),
          explain("c", "(c)", "Suggest one way to improve the accuracy of the timing.", [{ id: "better", text: "Use light gates (or repeat and find a mean)", accept: [["light gate*|repeat*|mean|average|video|slow motion|data logger|datalogger|electronic timer"]] }], 1, "Light gates remove reaction time; repeating and finding a mean reduces the effect of random errors.")
        ]
      };
    }
    const conclude: Point[] = p.fits
      ? [
          { id: "compare", text: "The two values of d ÷ t² are (about) the same", accept: [["same|equal|constant|similar|close|approximately"]], reject: [["different|not the same|not constant|not equal"]] },
          { id: "conclusion", text: "so the student is correct: d is proportional to t²", accept: [["correct|right|supports|support|proportional|agree*|true|yes"]], reject: [["incorrect|wrong|not proportional|not correct|not right"]] }
        ]
      : [
          { id: "compare", text: "The two values of d ÷ t² are different", accept: [["different|differ|not the same|not constant|not equal|vary|varies|unequal"]] },
          { id: "conclusion", text: "so the student is wrong (incorrect)", accept: [["wrong|incorrect|false|not proportional|not correct|not right|disagree*|not support*|does not support|doesn't support"]] }
        ];
    return {
      stem: `A ball rolls from rest down a ramp. It travels ${fmt(d1)} m in the first ${t1} s and ${fmt(d2)} m in the first ${t2} s. A student says the distance d is proportional to the time squared, t².`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate d ÷ t² for each result.",
          boxes: [
            { id: "k1", label: `At ${t1} s:`, answer: qty(c1, ["m/s²"], { sf: 2, pot: false }) },
            { id: "k2", label: `At ${t2} s:`, answer: qty(c2, ["m/s²"], { sf: 2, pot: false }) }
          ],
          rule: { kind: "each", marks: { k1: 1, k2: 1 } },
          markScheme: [`B1 ${fmt(d1)} ÷ ${t1}² = ${fmt(sig(c1, 3))}`, `B1 ${fmt(d2)} ÷ ${t2}² = ${fmt(sig(c2, 3))}`],
          explanation: `${fmt(d1)} ÷ ${t1 * t1} = ${fmt(sig(c1, 3))} and ${fmt(d2)} ÷ ${t2 * t2} = ${fmt(sig(c2, 3))}.`
        },
        explain("b", "(b)", "Is the student correct? Use your values to explain your answer.", conclude, 2, p.fits ? "If d ∝ t², d ÷ t² is constant. The two values agree closely, so the data support the student." : "If d ∝ t², d ÷ t² would be constant. The two values are clearly different, so the data do not support the student.")
      ]
    };
  }
};
