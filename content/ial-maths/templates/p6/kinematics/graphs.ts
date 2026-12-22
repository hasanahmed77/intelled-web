// KN3: speed-time graphs (pattern catalogue: kinematics.md).
// Spec: 6D Displacement-time, velocity-time and speed-time graphs.
import { defineTemplate } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import type { Pattern } from "../../../lib/common";
import { neatTo, plain } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: read a graph: acceleration, deceleration and distance.
 * medium: an unknown top speed from the total distance.
 * hard: one vehicle catches up another.
 */
type Params = { V: number; t1: number; t2: number; t3: number; U: number; ctx: number };
const TRIPS = [["train", "two stations"], ["tram", "two stops"], ["bus", "two bus stops"], ["lift", "two floors"], ["cable car", "two platforms"]];
const PAIRS = [["lorry", "police car"], ["van", "motorbike"], ["bus", "car"], ["tractor", "scooter"]];

const pattern: Pattern<Params> = {
  pick: (rng, difficulty) => ({ V: rng.int(4, 30), t1: difficulty === "easy" ? rng.pick([4, 8, 10, 16, 20]) : 2 * rng.int(1, 15), t2: 2 * rng.int(3, difficulty === "easy" ? 15 : 40), t3: difficulty === "easy" ? rng.pick([4, 8, 10, 16, 20]) : 2 * rng.int(1, 15), U: rng.int(4, 24), ctx: rng.int(0, 4) }),
  accept({ V, t1, t2, t3, U, ctx }, difficulty) {
    if (difficulty === "easy") return V % 2 === 0 && V <= 20 && t1 + t2 + t3 <= 60 && t1 >= 4 && t3 >= 4 && t1 !== t3 && neatTo(V / t1, 2) && neatTo(V / t3, 2) && ctx !== 3;
    if (difficulty === "medium") return V / t1 <= 3 && V / t3 <= 3 && t1 !== t3 && neatTo(V / t1, 2) && (ctx === 3 ? V <= 8 && t1 + t2 + t3 < 50 : ctx === 4 ? V <= 10 : V >= 8);
    const T = (V * t1) / 2 / (V - U);
    return V > U && neatTo(T, 1) && T > t1 && T < 120 && V / t1 <= 5 && (ctx % 4 === 3 ? U <= 9 && V <= 14 : U >= 10);
  },
  build({ V, t1, t2, t3, U, ctx }, difficulty) {
    const T = t1 + t2 + t3, D = tidy((V * (T + t2)) / 2);
    if (difficulty === "easy") {
      const [who, between] = TRIPS[ctx], xs = T <= 30 ? 2 : 4, X = Math.ceil(T / xs) * xs;
      return {
        stem: `The graph shows the speed, \\(v\\) m s\\(^{-1}\\), of a ${who} as it travels between ${between}. \\(t\\) is the time in seconds. The speed is ${V} m s\\(^{-1}\\) from \\(t = ${t1}\\) to \\(t = ${t1 + t2}\\), and it stops at \\(t = ${T}\\).`,
        diagram: { svg: renderGraph({ x: [0, X], y: [0, V + 2], step: { x: xs, y: 2 }, cells: "fill", axisNames: { x: "t", y: "v" }, curves: [{ points: [[0, 0], [t1, V], [t1 + t2, V], [T, 0]] }] }), alt: `Speed-time graph: straight lines from (0, 0) to (${t1}, ${V}), to (${t1 + t2}, ${V}), to (${T}, 0).` },
        parts: [
          { id: "a", label: "(a)", stem: "Find the acceleration in the first stage and the deceleration in the last stage.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(V / t1) }, { id: "d", label: "Deceleration (m s\\(^{-2}\\)):", answer: plain(V / t3) }], rule: { kind: "each", marks: { a: 1, d: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(\\frac{${V}}{${t1}} = ${tidy(V / t1)}\\)`, `B1 (1 mark) for \\(\\frac{${V}}{${t3}} = ${tidy(V / t3)}\\)`], explanation: `The acceleration is the gradient: \\(\\frac{${V}}{${t1}} = ${tidy(V / t1)}\\). In the last stage the speed falls by ${V} in ${t3} s, so the deceleration is \\(\\frac{${V}}{${t3}} = ${tidy(V / t3)}\\).` },
          { id: "b", label: "(b)", stem: "Find the total distance travelled.", boxes: [{ id: "s", label: "Distance (m):", answer: plain(D), commonErrors: [{ match: plain(V * T), feedback: "The ends of the graph are triangles, not parts of a rectangle." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for the area under the graph, \\(\\frac{1}{2}(${t2} + ${T}) \\times ${V}\\)`, `A1 (2 marks) for \\(${D}\\)`], explanation: `The distance is the area of the trapezium: \\(\\frac{1}{2}(${t2} + ${T}) \\times ${V} = ${D}\\) m.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const [who, between] = TRIPS[ctx];
      return {
        stem: `A ${who} travels in a straight line between ${between}, which are ${D} m apart. It starts from rest and accelerates uniformly for ${t1} seconds until its speed is \\(V\\) m s\\(^{-1}\\). It keeps this speed for ${t2} seconds. Then it slows down uniformly for ${t3} seconds until it stops.`,
        parts: [
          { id: "a", label: "(a)", stem: "Sketch the speed–time graph on paper. Use its area to find the value of \\(V\\).", boxes: [{ id: "v", label: "\\(V =\\)", answer: plain(V) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\frac{1}{2}(${t2} + ${T})V = ${D}\\)`, `A1 (3 marks) for \\(V = ${V}\\)`], explanation: `The graph is a trapezium with parallel sides ${t2} and ${T} and height \\(V\\). Its area is the distance: \\(\\frac{1}{2}(${t2} + ${T})V = ${D}\\), so \\(V = ${V}\\).` },
          { id: "b", label: "(b)", stem: `Find the distance travelled in the first ${t1 + 2} seconds.`, boxes: [{ id: "s", label: "Distance (m):", answer: plain((V * t1) / 2 + 2 * V) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{1}{2} \\times ${t1} \\times ${V} + 2 \\times ${V}\\)`, `A1 (2 marks) for \\(${tidy((V * t1) / 2 + 2 * V)}\\)`], explanation: `The first ${t1} s is a triangle and the next 2 s is a rectangle: \\(\\frac{1}{2} \\times ${t1} \\times ${V} + 2 \\times ${V} = ${tidy((V * t1) / 2 + 2 * V)}\\) m.` },
          { id: "c", label: "(c)", stem: "Find the acceleration in the first stage.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(V / t1) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(\\frac{${V}}{${t1}} = ${tidy(V / t1)}\\)`], explanation: `The gradient is \\(\\frac{${V}}{${t1}} = ${tidy(V / t1)}\\).` }
        ]
      };
    }
    const [slow, fast] = PAIRS[ctx % 4], C = tidy((V * t1) / 2 / (V - U)), gap = tidy(U * t1 - (V * t1) / 2);
    return {
      stem: `A ${slow} moves along a straight road at a constant ${U} m s\\(^{-1}\\). At time \\(t = 0\\) it passes a ${fast} that is at rest. At that moment the ${fast} starts to move in the same direction. It accelerates uniformly for ${t1} seconds to a speed of ${V} m s\\(^{-1}\\), and then keeps this speed.`,
      parts: [
        { id: "a", label: "(a)", stem: `How far has each one travelled when \\(t = ${t1}\\)?`, boxes: [{ id: "s", label: `Distance for the ${slow} (m):`, answer: plain(U * t1) }, { id: "f", label: `Distance for the ${fast} (m):`, answer: plain((V * t1) / 2), commonErrors: [{ match: plain(V * t1), feedback: "It starts from rest, so the area is a triangle: use half." }] }], rule: { kind: "each", marks: { s: 1, f: 1 } as Record<string, number> }, markScheme: [`B1 (1 mark) for \\(${U} \\times ${t1} = ${U * t1}\\)`, `B1 (1 mark) for \\(\\frac{1}{2} \\times ${t1} \\times ${V} = ${tidy((V * t1) / 2)}\\)`], explanation: `Use the area under each graph. The ${slow}: \\(${U} \\times ${t1} = ${U * t1}\\) m. The ${fast}: \\(\\frac{1}{2} \\times ${t1} \\times ${V} = ${tidy((V * t1) / 2)}\\) m.` },
        { id: "b", label: "(b)", stem: `Find the value of \\(t\\) when the ${fast} catches up with the ${slow}, and how far they are from the point where the ${slow} first passed it.`, boxes: [{ id: "t", label: "\\(t =\\)", answer: plain(C) }, { id: "d", label: "Distance (m):", answer: plain(U * C) }], rule: { kind: "each", marks: { t: 4, d: 1 } as Record<string, number> }, markScheme: [`M1 A1 A1 (on the paper) for \\(${tidy((V * t1) / 2)} + ${V}(t - ${t1}) = ${U}t\\)`, `A1 (4 marks) for \\(t = ${C}\\)`, `A1 (1 mark) for \\(${tidy(U * C)}\\)`], explanation: `At \\(t = ${t1}\\) the ${fast} is ${gap} m behind. For \\(t > ${t1}\\) the distances are equal when \\(${tidy((V * t1) / 2)} + ${V}(t - ${t1}) = ${U}t\\), so \\(${V - U}t = ${tidy((V * t1) / 2)}\\) and \\(t = ${C}\\). The distance is \\(${U} \\times ${C} = ${tidy(U * C)}\\) m.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-kinematics-graphs",
  subject: "ial-maths", paper: 6, topic: "kinematics", specRefs: ["6D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "KN3: speed-time graphs (sketching itself: M-9)",
  ...neatly(pattern)
});
