// FN3: friction on horizontal and inclined planes (pattern catalogue: forces-and-newtons-laws.md).
// Spec: 6E Forces and Newton's laws of motion; 6H Friction F = μR for a moving particle.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { byG, g, G_NOTE, s3, SLOPES } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: sliding to rest on a rough floor: friction, deceleration, distance.
 * medium: pulled at an angle on a rough floor: reaction, then acceleration.
 * hard: projected up a rough slope: deceleration, distance, and whether it slides back.
 */
type Params = { m: number; mu: number; u: number; k: number; P: number; ctx: number };
const THING = ["block", "box", "parcel", "crate"];
const two = (x: number) => Number(x.toPrecision(2));

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(2, 24) / 2, mu: rng.int(3, 16) / 20, u: rng.int(3, 14), k: rng.int(0, 3), P: 5 * rng.int(2, 24), ctx: rng.int(0, 3) }),
  accept({ m, mu, k, P }, difficulty) {
    const s = SLOPES[k];
    if (difficulty === "easy") return mu <= 0.6;
    if (difficulty === "medium") { const N = m * g - P * s.sin, a = (P * s.cos - mu * N) / m; return k !== 1 && N > 0.3 * m * g && N < 0.9 * m * g && a > 0.8 && a < 6; }
    return Math.abs(mu - s.sin / s.cos) > 0.08 && mu >= 0.2;
  },
  build({ m, mu, u, k, P, ctx }, difficulty) {
    const s = SLOPES[k], what = THING[ctx], W = tidy(m * g);
    if (difficulty === "easy") {
      const F = mu * m * g, d = (u * u) / (2 * mu * g);
      return {
        stem: `A ${what} of mass ${m} kg slides across a rough horizontal floor. The coefficient of friction between the ${what} and the floor is ${mu}. Its speed at a point \\(A\\) is ${u} m s\\(^{-1}\\), and no other horizontal force acts on it. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the friction force.", boxes: [{ id: "f", label: "Friction (N):", answer: byG(F), commonErrors: [{ match: { type: "number", value: tidy(mu * m) }, feedback: "The reaction is the weight, \\(mg\\), not the mass." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(R = ${W}\\) and \\(F = ${mu}R\\)`, `A1 (2 marks) for \\(${s3(F)}\\) or \\(${two(F)}\\)`], explanation: `\\(R = mg = ${m} \\times 9.8 = ${W}\\) N. It is moving, so \\(F = \\mu R = ${mu} \\times ${W} = ${s3(F)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the distance it slides from \\(A\\) before it stops.", boxes: [{ id: "a", label: "Deceleration (m s\\(^{-2}\\)):", answer: byG(mu * g) }, { id: "d", label: "Distance (m):", answer: byG(d) }], rule: { kind: "final", final: "d", marks: 4, method: [{ box: "a", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for the deceleration, \\(${s3(mu * g)}\\)`, `M1 A1 (4 in all) for \\(0 = ${u}^{2} - 2 \\times ${s3(mu * g)}s\\), \\(s = ${s3(d)}\\) or \\(${two(d)}\\)`], explanation: `Friction is the only horizontal force, so the deceleration is \\(\\frac{${s3(F)}}{${m}} = ${s3(mu * g)}\\) m s\\(^{-2}\\). Then \\(0 = ${u}^{2} - 2 \\times ${s3(mu * g)}s\\), so \\(s = ${s3(d)}\\) m.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const N = m * g - P * s.sin, a = (P * s.cos - mu * N) / m, wrong = (P * s.cos - mu * m * g) / m;
      return {
        stem: `A ${what} of mass ${m} kg is pulled in a straight line along a rough horizontal floor by a rope. The tension is ${P} N, and the rope is at an angle \\(\\alpha\\) above the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). The coefficient of friction between the ${what} and the floor is ${mu}. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the normal reaction of the floor.", boxes: [{ id: "r", label: "Reaction (N):", answer: byG(N), commonErrors: [{ match: byG(m * g), feedback: "The rope also pulls upwards, so the reaction isn't equal to the weight." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R + ${P} \\times ${s.sinL} = ${W}\\)`, `A1 (3 marks) for \\(${s3(N)}\\) or \\(${two(N)}\\)`], explanation: `\\(\\sin\\alpha = ${s.sinL}\\). Vertically: \\(R + ${P} \\times ${s.sinL} = ${W}\\), so \\(R = ${s3(N)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the acceleration.", boxes: [{ id: "f", label: "Friction (N):", answer: byG(mu * N) }, { id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: { ...byG(a), accuracy: { kind: "range", min: tidy(Math.min(a, two(a)) - 0.04), max: tidy(Math.max(a, two(a)) + 0.04) } }, commonErrors: Math.abs(wrong - a) > 0.25 ? [{ match: byG(wrong), feedback: "Use your reaction from part (a) in \\(F = \\mu R\\), not the weight." }] : [] }], rule: { kind: "final", final: "a", marks: 4, method: [{ box: "f", marks: 1 }] }, markScheme: [`M1 (1 mark) for \\(F = ${mu} \\times ${s3(N)} = ${s3(mu * N)}\\)`, `M1 A1 A1 (4 in all) for \\(${P} \\times ${s.cosL} - ${s3(mu * N)} = ${m}a\\), \\(a = ${s3(a)}\\) or \\(${two(a)}\\)`], explanation: `\\(F = \\mu R = ${mu} \\times ${s3(N)} = ${s3(mu * N)}\\) N. Along the floor: \\(${P} \\times ${s.cosL} - ${s3(mu * N)} = ${m}a\\), so \\(a = ${s3(a)}\\) m s\\(^{-2}\\).` }
        ]
      };
    }
    const d = g * (s.sin + mu * s.cos), x = (u * u) / (2 * d), slides = mu < s.sin / s.cos;
    const yes = "It slides down, because the weight down the slope is more than the greatest friction", no = "It stays at rest, because the weight down the slope is less than the greatest friction";
    return {
      stem: `A ${what} of mass ${m} kg is projected up a line of greatest slope of a rough plane with speed ${u} m s\\(^{-1}\\). The plane is at an angle \\(\\alpha\\) to the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). The coefficient of friction between the ${what} and the plane is ${mu}. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the friction force while it moves up the plane.", boxes: [{ id: "f", label: "Friction (N):", answer: byG(mu * m * g * s.cos), commonErrors: s.cos < 0.9 ? [{ match: byG(mu * m * g), feedback: "On a slope the reaction is \\(mg\\cos\\alpha\\), not \\(mg\\)." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R = ${m} \\times 9.8 \\times ${s.cosL}\\)`, `A1 (3 marks) for \\(F = ${mu}R = ${s3(mu * m * g * s.cos)}\\) or \\(${two(mu * m * g * s.cos)}\\)`], explanation: `At right angles to the plane, \\(R = mg\\cos\\alpha = ${m} \\times 9.8 \\times ${s.cosL} = ${s3(m * g * s.cos)}\\) N. So \\(F = ${mu}R = ${s3(mu * m * g * s.cos)}\\) N.` },
        { id: "b", label: "(b)", stem: "Find the distance it moves up the plane before it stops for a moment.", boxes: [{ id: "a", label: "Deceleration (m s\\(^{-2}\\)):", answer: byG(d) }, { id: "x", label: "Distance (m):", answer: byG(x) }], rule: { kind: "final", final: "x", marks: 5, method: [{ box: "a", marks: 3 }] }, markScheme: [`M1 A1 A1 (3 marks) for \\(${m} \\times 9.8 \\times ${s.sinL} + F = ${m}a\\), \\(a = ${s3(d)}\\)`, `M1 A1 (5 in all) for \\(0 = ${u}^{2} - 2as\\), \\(s = ${s3(x)}\\) or \\(${two(x)}\\)`], explanation: `Going up, the weight down the slope and the friction both slow it: \\(mg\\sin\\alpha + F = ma\\), so \\(a = ${s3(d)}\\) m s\\(^{-2}\\). Then \\(0 = ${u}^{2} - 2 \\times ${s3(d)}s\\) gives \\(s = ${s3(x)}\\) m.` },
        { id: "c", label: "(c)", stem: "What happens after it stops?", boxes: [{ id: "w", label: "", answer: choiceOf(slides ? [yes, no, "It slides down, because friction doesn't act on an object at rest", "It stays at rest, because no force acts on an object at rest"] : [no, yes, "It slides down, because friction doesn't act on an object at rest", "It stays at rest, because no force acts on an object at rest"]) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for comparing \\(mg\\sin\\alpha = ${s3(m * g * s.sin)}\\) with \\(\\mu R = ${s3(mu * m * g * s.cos)}\\)`, `A1 (2 marks) for: ${(slides ? yes : no).charAt(0).toLowerCase()}${(slides ? yes : no).slice(1)}`], explanation: `Down the slope the weight has the part \\(mg\\sin\\alpha = ${s3(m * g * s.sin)}\\) N. The greatest friction is \\(\\mu R = ${s3(mu * m * g * s.cos)}\\) N. This is ${slides ? "not enough to hold it, so it slides down" : "enough to hold it, so it stays at rest"}.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-forces-friction",
  subject: "ial-maths", paper: 6, topic: "forces-and-newtons-laws", specRefs: ["6E", "6H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "FN3: friction F = μR and inclined planes",
  ...neatly(pattern)
});
