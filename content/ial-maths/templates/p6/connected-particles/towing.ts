// CP3: towing and lifts (pattern catalogue: connected-particles.md).
// Spec: 6F Connected particles, pulleys and inclined planes.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, plain, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a vehicle tows a trailer: acceleration and tension.
 * medium: braking: the deceleration and the thrust in the tow-bar.
 * hard: a lift with a load: the tension in the cable, the reaction on the load, and the greatest load.
 */
type Params = { M: number; m: number; R: number; r: number; a: number; ctx: number; down: boolean };
const TOW = [["car", "trailer"], ["van", "caravan"], ["tractor", "cart"], ["truck", "boat trailer"]], LOAD = ["crate", "piano", "machine", "pallet of bricks"];
const two = (x: number) => Number(x.toPrecision(2));

const pattern: Pattern<Params> = {
  pick: (rng) => ({ M: 50 * rng.int(16, 48), m: 50 * rng.int(4, 18), R: 20 * rng.int(10, 40), r: 20 * rng.int(4, 18), a: rng.int(3, 30) / 10, ctx: rng.int(0, 3), down: rng.bool() }),
  accept: ({ M, m, R, r, a }, difficulty) => M > m && (difficulty === "easy" ? a <= 1.8 : difficulty === "medium" ? a >= 1 && m * a - r >= 60 && (M + m) * a - R - r > 200 : a <= 1.5 && M <= 1200 && m <= 500),
  build({ M, m, R, r, a, ctx, down }, difficulty) {
    const [car, trailer] = TOW[ctx];
    if (difficulty === "easy") {
      const D = tidy((M + m) * a + R + r), T = tidy(m * a + r);
      return {
        stem: `A ${car} of mass ${M} kg tows a ${trailer} of mass ${m} kg along a straight horizontal road, using a light horizontal tow-bar. The resistances to motion are ${R} N on the ${car} and ${r} N on the ${trailer}. The engine of the ${car} gives a driving force of ${D} N.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the acceleration.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(a) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${D} - ${R} - ${r} = ${M + m}a\\)`, `A1 (3 marks) for \\(${a}\\)`], explanation: `Treat them as one object of mass ${M + m} kg: \\(${D} - ${R} - ${r} = ${M + m}a\\), so \\(a = ${a}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the tension in the tow-bar.", boxes: [{ id: "t", label: "Tension (N):", answer: plain(T), commonErrors: [{ match: plain(m * a), feedback: `The tow-bar must also overcome the resistance of ${r} N on the ${trailer}.` }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T - ${r} = ${m} \\times ${a}\\)`, `A1 (3 marks) for \\(${T}\\)`], explanation: `Now look at the ${trailer} only: \\(T - ${r} = ${m} \\times ${a}\\), so \\(T = ${T}\\) N.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const B = tidy((M + m) * a - R - r), T = tidy(m * a - r);
      return {
        stem: `A ${car} of mass ${M} kg tows a ${trailer} of mass ${m} kg along a straight horizontal road, using a light horizontal tow-bar. The resistances to motion are ${R} N on the ${car} and ${r} N on the ${trailer}. The driver brakes. The engine then gives no force, and the brakes give a force of ${B} N on the ${car} only.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the deceleration.", boxes: [{ id: "a", label: "Deceleration (m s\\(^{-2}\\)):", answer: plain(a) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${B} + ${R} + ${r} = ${M + m}a\\)`, `A1 (3 marks) for \\(${a}\\)`], explanation: `All three forces act backwards: \\(${B} + ${R} + ${r} = ${M + m}a\\), so the deceleration is \\(${a}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: `Find the size of the force in the tow-bar.`, boxes: [{ id: "t", label: "Force (N):", answer: plain(T), commonErrors: [{ match: plain(m * a + r), feedback: `The resistance also slows the ${trailer} down, so the tow-bar has less to do.` }, { match: plain(m * a), feedback: `Include the resistance of ${r} N on the ${trailer}.` }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T + ${r} = ${m} \\times ${a}\\)`, `A1 (3 marks) for \\(${T}\\) (a thrust)`], explanation: `The ${trailer} slows down because of the resistance and the push back from the tow-bar: \\(T + ${r} = ${m} \\times ${a}\\), so \\(T = ${T}\\) N. The bar pushes, so this is a thrust, not a tension.` }
        ]
      };
    }
    const s = down ? -1 : 1, T = (M + m) * (g + s * a), N = m * (g + s * a), lim = Math.ceil(((M + m) * (g + a) * 1.15) / 500) * 500, most = lim / (g + a) - M, load = LOAD[ctx];
    return {
      stem: `A lift of mass ${M} kg is raised and lowered by a light vertical cable. A ${load} of mass ${m} kg stands on its floor. Ignore any resistance to the motion. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: `The lift accelerates ${down ? "downwards" : "upwards"} at ${a} m s\\(^{-2}\\). Find the tension in the cable.`, boxes: [{ id: "t", label: "Tension (N):", answer: byG(T) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${down ? `${M + m}g - T` : `T - ${M + m}g`} = ${M + m} \\times ${a}\\)`, `A1 (3 marks) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `For the lift and the ${load} together: \\(${down ? `${M + m} \\times 9.8 - T` : `T - ${M + m} \\times 9.8`} = ${M + m} \\times ${a}\\), so \\(T = ${s3(T)}\\) N.` },
        { id: "b", label: "(b)", stem: `Find the force of the lift floor on the ${load} during this acceleration.`, boxes: [{ id: "n", label: "Force (N):", answer: byG(N), commonErrors: a >= 1.2 ? [{ match: byG(m * (g - s * a)), feedback: `The lift accelerates ${down ? "downwards, so the force from the floor is less" : "upwards, so the force from the floor is greater"} than the weight.` }] : [] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${down ? `${m}g - R` : `R - ${m}g`} = ${m} \\times ${a}\\)`, `A1 (2 marks) for \\(${s3(N)}\\) or \\(${two(N)}\\)`], explanation: `For the ${load} only: \\(${down ? `${m} \\times 9.8 - R` : `R - ${m} \\times 9.8`} = ${m} \\times ${a}\\), so \\(R = ${s3(N)}\\) N.` },
        { id: "c", label: "(c)", stem: `The tension in the cable must not be more than ${lim} N. Find the greatest load that the lift can carry when it accelerates upwards at ${a} m s\\(^{-2}\\).`, boxes: [{ id: "m", label: "Greatest load (kg):", answer: { type: "number", value: Number(most.toPrecision(3)), accuracy: { kind: "range", min: tidy(Math.min(most, two(most)) - 0.003 * (most + M)), max: tidy(Math.max(most, two(most)) + 0.003 * (most + M)) } } }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${lim} - (${M} + m)g = (${M} + m) \\times ${a}\\)`, `A1 (3 marks) for \\(${s3(most)}\\) or \\(${two(most)}\\)`], explanation: `At the limit, \\(${lim} = (${M} + m)(9.8 + ${a})\\), so \\(${M} + m = ${(lim / (g + a)).toFixed(1)}\\) and \\(m = ${s3(most)}\\) kg.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-connected-towing",
  subject: "ial-maths", paper: 6, topic: "connected-particles", specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CP3: towing and lifts",
  ...neatly(pattern)
});
