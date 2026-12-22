// KN1: constant acceleration in a straight line (pattern catalogue: kinematics.md).
// Spec: 6C Constant acceleration formulae.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { about, neatTo, plain, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: acceleration and distance from u, v and t.
 * medium: two stages of the same motion: u and a from two distances.
 * hard: speed at the halfway point, and the time to get there.
 */
type Params = { u: number; a: number; t: number; t2: number; ctx: number; slow: boolean };
const WHO = ["car", "tram", "motorbike", "van", "scooter", "lorry"];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ u: rng.int(2, 20), a: rng.int(1, 10) / 4, t: rng.int(4, 12), t2: rng.int(2, 8), ctx: rng.int(0, 5), slow: rng.bool() }),
  accept({ u, a, t, t2, ctx, slow }, difficulty) {
    const max = ctx === 4 ? 20 : 34;
    if (difficulty === "easy") return a * t < u + 30 && neatTo(a * t, 1) && u + a * t <= max && (!slow || u > 3);
    const v = u + a * (difficulty === "medium" ? t + t2 : t);
    if (v > max || a > 2) return false;
    return difficulty === "medium" ? t !== t2 && neatTo(u * t + (a * t * t) / 2, 1) && neatTo(u * t2 + a * t * t2 + (a * t2 * t2) / 2, 1) : neatTo(a * t, 0) && neatTo(((u + v) * t) / 2, 1);
  },
  build({ u, a, t, t2, ctx, slow }, difficulty) {
    const who = WHO[ctx];
    if (difficulty === "easy") {
      const w = tidy(u + a * t), [U, V] = slow ? [w, u] : [u, w], A = slow ? -a : a, s = tidy(((U + V) * t) / 2);
      return {
        stem: `A ${who} moves along a straight road with constant acceleration. Its speed changes from ${U} m s\\(^{-1}\\) to ${V} m s\\(^{-1}\\) in ${t} seconds.`.replace("road", ctx === 1 ? "track" : "road"),
        parts: [
          { id: "a", label: "(a)", stem: "Find the acceleration. Use a negative value if it slows down.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(A), commonErrors: [{ match: plain(-A), feedback: `The speed ${slow ? "decreases, so the acceleration is negative" : "increases, so the acceleration is positive"}.` }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${V} = ${U} + ${t}a\\)`, `A1 (2 marks) for \\(a = ${A}\\)`], explanation: `\\(v = u + at\\): \\(${V} = ${U} + ${t}a\\), so \\(a = \\frac{${V} - ${U}}{${t}} = ${A}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the distance it moves in this time.", boxes: [{ id: "s", label: "Distance (m):", answer: plain(s) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{1}{2}(${U} + ${V}) \\times ${t}\\)`, `A1 (2 marks) for \\(${s}\\)`], explanation: `\\(s = \\frac{1}{2}(u + v)t = \\frac{1}{2}(${U} + ${V}) \\times ${t} = ${s}\\) m.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const s1 = tidy(u * t + (a * t * t) / 2), T = t + t2, S = tidy(u * T + (a * T * T) / 2), s2 = tidy(S - s1), v = tidy(u + a * T);
      return {
        stem: `The points \\(A\\), \\(B\\) and \\(C\\) are in this order on a straight track. A ${who} has constant acceleration \\(a\\) m s\\(^{-2}\\), and its speed at \\(A\\) is \\(u\\) m s\\(^{-1}\\). It takes ${t} seconds to go from \\(A\\) to \\(B\\) and ${t2} more seconds to go from \\(B\\) to \\(C\\). \\(AB = ${s1}\\) m and \\(BC = ${s2}\\) m.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the values of \\(a\\) and \\(u\\).", boxes: [{ id: "a", label: "\\(a =\\)", answer: plain(a) }, { id: "u", label: "\\(u =\\)", answer: plain(u) }], rule: { kind: "each", marks: { a: 4, u: 1 } }, markScheme: [`M1 A1 (on the paper) for \\(${s1} = ${t}u + ${tidy((t * t) / 2)}a\\)`, `M1 (on the paper) for \\(${S} = ${T}u + ${tidy((T * T) / 2)}a\\), or a second equation for \\(BC\\)`, `A1 (4 marks) for \\(a = ${a}\\)`, `A1 (1 mark) for \\(u = ${u}\\)`], explanation: `Use \\(s = ut + \\frac{1}{2}at^{2}\\) from \\(A\\) each time. To \\(B\\): \\(${s1} = ${t}u + ${tidy((t * t) / 2)}a\\). To \\(C\\): \\(AC = ${S}\\) and the time is ${T} s, so \\(${S} = ${T}u + ${tidy((T * T) / 2)}a\\). Solve them together: \\(a = ${a}\\) and \\(u = ${u}\\).` },
          { id: "b", label: "(b)", stem: "Find its speed at \\(C\\).", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: plain(v) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${u} + ${a} \\times ${T}\\)`, `A1 (2 marks) for \\(${v}\\)`], explanation: `\\(v = u + at = ${u} + ${a} \\times ${T} = ${v}\\) m s\\(^{-1}\\).` }
        ]
      };
    }
    const v = tidy(u + a * t), s = tidy(((u + v) * t) / 2), m2 = (u * u + v * v) / 2, m = Math.sqrt(m2), tm = (m - u) / a;
    return {
      stem: `A ${who} passes a point \\(P\\) at ${u} m s\\(^{-1}\\) and a point \\(Q\\) at ${v} m s\\(^{-1}\\). It moves in a straight line with constant acceleration, and \\(PQ = ${s}\\) m. \\(M\\) is the midpoint of \\(PQ\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the acceleration.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(a) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${v}^{2} = ${u}^{2} + 2a \\times ${s}\\)`, `A1 (2 marks) for \\(${a}\\)`], explanation: `\\(v^{2} = u^{2} + 2as\\): \\(${v * v} = ${u * u} + ${tidy(2 * s)}a\\), so \\(a = ${a}\\).` },
        { id: "b", label: "(b)", stem: "Find the speed at \\(M\\), to 3 significant figures.", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: about(m), commonErrors: Math.abs(m - (u + v) / 2) > 0.02 * m ? [{ match: plain((u + v) / 2), feedback: "The average of the two speeds is the speed at the middle time, not at the middle point." }] : [] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${u}^{2} + 2 \\times ${a} \\times ${tidy(s / 2)}\\)`, `A1 (2 marks) for \\(${s3(m)}\\)`], explanation: `\\(PM = ${tidy(s / 2)}\\) m, so \\(v^{2} = ${u * u} + 2 \\times ${a} \\times ${tidy(s / 2)} = ${tidy(m2)}\\), and \\(v = ${s3(m)}\\).` },
        { id: "c", label: "(c)", stem: "Find the time taken to go from \\(P\\) to \\(M\\), to 2 significant figures.", boxes: [{ id: "t", label: "Time (s):", answer: { type: "number", value: Number(tm.toPrecision(3)), accuracy: { kind: "range", min: tidy(Math.min(tm, Number(tm.toPrecision(2))) - 0.03), max: tidy(Math.max(tm, Number(tm.toPrecision(2))) + 0.03) } } }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${s3(m)} = ${u} + ${a}t\\)`, `A1 (2 marks) for \\(${Number(tm.toPrecision(2))}\\)`], explanation: `\\(v = u + at\\), so \\(t = \\frac{${s3(m)} - ${u}}{${a}} = ${Number(tm.toPrecision(2))}\\) s. This is more than half of the ${t} s, because it is slower at first.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-kinematics-suvat",
  subject: "ial-maths", paper: 6, topic: "kinematics", specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "KN1: suvat in a straight line",
  ...neatly(pattern)
});
