// FN1: Newton's second law in a straight line (pattern catalogue: forces-and-newtons-laws.md).
// Spec: 6E Forces and Newton's laws of motion.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, neatTo, plain, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: driving force and resistance: the acceleration, then a speed.
 * medium: braking to rest: the deceleration from the distance, then the braking force.
 * hard: a load raised by a cable: the tension, then the greatest safe acceleration.
 */
type Params = { m: number; a: number; R: number; t: number; u: number; ctx: number; k: number };
const CARS = ["car", "van", "truck", "minibus"], LOADS = [["crate", "crane"], ["steel beam", "crane"], ["lift", "motor"], ["block of stone", "winch"]];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: 50 * rng.int(16, 60), a: rng.int(2, 24) / 10, R: 50 * rng.int(4, 20), t: rng.int(4, 12), u: rng.int(10, 30), ctx: rng.int(0, 3), k: rng.int(11, 16) }),
  accept({ m, a, u, R, t }, difficulty) {
    if (difficulty === "medium") return neatTo((u * u) / (2 * a), 1) && m * a > R + 100 && a >= 1;
    return difficulty === "hard" ? a <= 1.6 : a * t <= 28;
  },
  build({ m, a, R, t, u, ctx, k }, difficulty) {
    const car = CARS[ctx];
    if (difficulty === "easy") {
      const D = tidy(m * a + R);
      return {
        stem: `A ${car} of mass ${m} kg moves along a straight horizontal road. Its engine gives a constant driving force of ${D} N, and the total resistance to its motion is ${R} N.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find its acceleration.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(a), commonErrors: neatTo(D / m, 6) ? [{ match: plain(D / m), feedback: `Subtract the resistance of ${R} N first.` }] : [] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${D} - ${R} = ${m}a\\)`, `A1 (2 marks) for \\(a = ${a}\\)`], explanation: `The resultant force is \\(${D} - ${R} = ${tidy(D - R)}\\) N. \\(F = ma\\), so \\(a = \\frac{${tidy(D - R)}}{${m}} = ${a}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: `It starts from rest. Find its speed after ${t} seconds.`, boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: plain(a * t) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${a} \\times ${t} = ${tidy(a * t)}\\)`], explanation: `The acceleration is constant, so \\(v = u + at = 0 + ${a} \\times ${t} = ${tidy(a * t)}\\) m s\\(^{-1}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const s = tidy((u * u) / (2 * a)), B = tidy(m * a - R);
      return {
        stem: `A ${car} of mass ${m} kg is moving at ${u} m s\\(^{-1}\\) on a straight horizontal road when the driver brakes. It stops after ${s} m. While it slows down, the braking force is constant and there is also a constant resistance of ${R} N. The engine gives no force.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the deceleration.", boxes: [{ id: "a", label: "Deceleration (m s\\(^{-2}\\)):", answer: plain(a) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(0 = ${u}^{2} - 2a \\times ${s}\\)`, `A1 (2 marks) for \\(${a}\\)`], explanation: `\\(v^{2} = u^{2} + 2as\\) with \\(v = 0\\): the deceleration is \\(\\frac{${u}^{2}}{2 \\times ${s}} = ${a}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the braking force.", boxes: [{ id: "b", label: "Braking force (N):", answer: plain(B), commonErrors: [{ match: plain(m * a), feedback: `That is the total force. The resistance of ${R} N is part of it.` }, { match: plain(m * a + R), feedback: "The resistance and the braking force act in the same direction, so together they make \\(ma\\)." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(B + ${R} = ${m} \\times ${a}\\)`, `A1 (3 marks) for \\(${B}\\)`], explanation: `Both forces act backwards, so \\(B + ${R} = ${m} \\times ${a} = ${tidy(m * a)}\\) and \\(B = ${B}\\) N.` }
        ]
      };
    }
    const [load, what] = LOADS[ctx], T = m * (g + a), Tmax = Math.round((m * g * k) / 1000) * 100, amax = Tmax / m - g;
    return {
      stem: `A ${load} of mass ${m} kg hangs from a light cable. A ${what} raises it vertically with an acceleration of ${a} m s\\(^{-2}\\). Ignore air resistance. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the tension in the cable.", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T), commonErrors: a / (g + a) > 0.1 ? [{ match: byG(m * (g - a)), feedback: "It accelerates upwards, so the tension is greater than the weight." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T - ${m} \\times 9.8 = ${m} \\times ${a}\\)`, `A1 (3 marks) for \\(${s3(T)}\\) or \\(${Number(T.toPrecision(2))}\\)`], explanation: `Upwards: \\(T - ${m} \\times 9.8 = ${m} \\times ${a}\\), so \\(T = ${tidy(T)}\\) N, which is \\(${s3(T)}\\) N to 3 significant figures.` },
        { id: "b", label: "(b)", stem: `The cable breaks if the tension is greater than ${Tmax} N. Find the greatest acceleration with which it can be raised.`, boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: byG(amax) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${Tmax} - ${m} \\times 9.8 = ${m}a\\)`, `A1 (2 marks) for \\(${s3(amax)}\\) or \\(${Number(amax.toPrecision(2))}\\)`], explanation: `At the limit \\(T = ${Tmax}\\): \\(${Tmax} - ${tidy(m * g)} = ${m}a\\), so \\(a = ${s3(amax)}\\) m s\\(^{-2}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-forces-line",
  subject: "ial-maths", paper: 6, topic: "forces-and-newtons-laws", specRefs: ["6E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "FN1: Newton's second law in a line",
  ...neatly(pattern)
});
