// FN2: forces at angles, resolving for motion (pattern catalogue: forces-and-newtons-laws.md).
// Spec: 6E Forces and Newton's laws of motion.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { about, byG, g, G_NOTE, neatTo, plain, rad, s3, SLOPES } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a pull at an angle with an exact cosine, on a smooth surface: acceleration and reaction.
 * medium: a pull at an angle with a resistance: the size of the pull.
 * hard: two ropes with no sideways force: the second tension, then the acceleration.
 */
type Params = { P: number; m: number; k: number; R: number; a: number; al: number; be: number; ctx: number };
const THINGS = [["sledge", "ice"], ["box", "a smooth floor"], ["trolley", "a smooth floor"], ["crate", "a smooth floor"]], BOATS = ["barge", "canal boat", "raft", "small ship"];

/** The acceleration of the boat in the hard question. */
const haul = (P: number, al: number, be: number, R: number, m: number) => (10 * P * Math.cos(rad(al)) + ((10 * P * Math.sin(rad(al))) / Math.sin(rad(be))) * Math.cos(rad(be)) - 50 * R) / (200 * m);

const pattern: Pattern<Params> = {
  pick: (rng) => ({ P: 5 * rng.int(4, 30), m: rng.int(4, 40), k: rng.pick([0, 1, 3]), R: rng.int(4, 40), a: rng.int(2, 20) / 10, al: rng.int(15, 40), be: rng.int(15, 40), ctx: rng.int(0, 3) }),
  accept({ P, m, k, R, a, al, be }, difficulty) {
    const s = SLOPES[k];
    if (difficulty === "easy") return neatTo((P * s.cos) / m, 2) && (P * s.cos) / m <= 6 && m * g - P * s.sin > 0.25 * m * g;
    if (difficulty === "medium") { const p = (m * a + R) / s.cos; return neatTo(p, 1) && p * s.sin < 0.7 * m * g; }
    return al !== be && P >= 50 && Math.abs(al - be) >= 4 && R >= 10 && haul(P, al, be, R, m) > 0.05 && haul(P, al, be, R, m) < 0.8;
  },
  build({ P, m, k, R, a, al, be, ctx }, difficulty) {
    const s = SLOPES[k], [thing, on] = THINGS[ctx];
    if (difficulty === "easy") {
      const A = tidy((P * s.cos) / m), N = m * g - P * s.sin;
      return {
        stem: `A ${thing} of mass ${m} kg is on ${on}, which is horizontal. A rope pulls it with a force of ${P} N at an angle \\(\\alpha\\) above the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). The ${thing} stays on the surface. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find its acceleration.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(A), commonErrors: [{ match: plain((P * s.sin) / m), feedback: "Along the ground, the part of the force is \\(P\\cos\\alpha\\)." }].filter(() => s.sin !== s.cos) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${P} \\times ${s.cosL} = ${m}a\\)`, `A1 (3 marks) for \\(${A}\\)`], explanation: `\\(\\tan\\alpha = ${s.tan}\\) gives \\(\\cos\\alpha = ${s.cosL}\\). Along the ground: \\(${P} \\times ${s.cosL} = ${m}a\\), so \\(a = ${A}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the normal reaction of the surface.", boxes: [{ id: "r", label: "Reaction (N):", answer: byG(N), commonErrors: (P * s.sin) / N > 0.15 ? [{ match: byG(m * g), feedback: "The rope also pulls upwards, so the reaction is less than the weight." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R + ${P} \\times ${s.sinL} = ${m} \\times 9.8\\)`, `A1 (3 marks) for \\(${s3(N)}\\) or \\(${Number(N.toPrecision(2))}\\)`], explanation: `There is no vertical motion: \\(R + ${P} \\times ${s.sinL} = ${m} \\times 9.8\\), so \\(R = ${tidy(m * g)} - ${tidy(P * s.sin)} = ${s3(N)}\\) N.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const p = tidy((m * a + R) / s.cos);
      return {
        stem: `A box of mass ${m} kg is pulled along a horizontal floor by a rope at an angle \\(\\alpha\\) above the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). There is a constant resistance of ${R} N to its motion. It starts from rest and its speed is ${tidy(a * 4)} m s\\(^{-1}\\) after 4 seconds of constant acceleration.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find its acceleration.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: plain(a) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${a}\\)`], explanation: `\\(a = \\frac{${tidy(a * 4)} - 0}{4} = ${a}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the tension in the rope.", boxes: [{ id: "t", label: "Tension (N):", answer: plain(p), commonErrors: [{ match: plain(m * a + R), feedback: "That is the horizontal part of the tension. Divide by \\(\\cos\\alpha\\)." }, { match: plain((m * a) / s.cos), feedback: `Include the resistance of ${R} N.` }] }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 A1 (on the paper) for \\(${s.cosL}T - ${R} = ${m} \\times ${a}\\)`, `A1 (4 marks) for \\(${p}\\)`], explanation: `\\(\\cos\\alpha = ${s.cosL}\\). Along the floor: \\(${s.cosL}T - ${R} = ${m} \\times ${a}\\), so \\(${s.cosL}T = ${tidy(m * a + R)}\\) and \\(T = ${p}\\) N.` }
        ]
      };
    }
    const p = 10 * P, res = 50 * R, M = 200 * m, q = (p * Math.sin(rad(al))) / Math.sin(rad(be)), F = p * Math.cos(rad(al)) + q * Math.cos(rad(be)) - res, A = F / M;
    return {
      stem: `Two horizontal ropes pull a ${BOATS[ctx]} of mass ${M} kg along a straight canal, parallel to the banks. One rope has tension ${p} N and is at ${al}° to the direction of motion. The other rope is on the opposite side, at ${be}° to the direction of motion, and has tension \\(T\\) N. The water resists the motion with a force of ${res} N.`,
      parts: [
        { id: "a", label: "(a)", stem: "Find \\(T\\), to 3 significant figures.", boxes: [{ id: "t", label: "\\(T =\\)", answer: about(q), commonErrors: Math.abs((p * Math.cos(rad(al))) / Math.cos(rad(be)) / q - 1) > 0.03 ? [{ match: about((p * Math.cos(rad(al))) / Math.cos(rad(be))), feedback: "Across the canal, the parts of the tensions use \\(\\sin\\)." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T\\sin ${be}° = ${p}\\sin ${al}°\\)`, `A1 (3 marks) for \\(${s3(q)}\\)`], explanation: `It doesn't move sideways, so the forces across the canal are equal: \\(T\\sin ${be}° = ${p}\\sin ${al}°\\). So \\(T = ${s3(q)}\\).` },
        { id: "b", label: "(b)", stem: "Find the acceleration, to 2 significant figures.", boxes: [{ id: "f", label: "Resultant force (N):", answer: { type: "number", value: Number(F.toPrecision(3)), accuracy: { kind: "range", min: tidy(F - 0.006 * (F + res)), max: tidy(F + 0.006 * (F + res)) } } }, { id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: { type: "number", value: Number(A.toPrecision(3)), accuracy: { kind: "range", min: tidy(Math.min(A, Number(A.toPrecision(2))) * 0.985), max: tidy(Math.max(A, Number(A.toPrecision(2))) * 1.015) } } }], rule: { kind: "final", final: "a", marks: 4, method: [{ box: "f", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for \\(${p}\\cos ${al}° + ${s3(q)}\\cos ${be}° - ${res} = ${s3(F)}\\)`, `M1 A1 (4 in all) for \\(\\frac{${s3(F)}}{${M}} = ${Number(A.toPrecision(2))}\\)`], explanation: `Along the canal: \\(${p}\\cos ${al}° + ${s3(q)}\\cos ${be}° - ${res} = ${s3(F)}\\) N. Then \\(a = \\frac{${s3(F)}}{${M}} = ${Number(A.toPrecision(2))}\\) m s\\(^{-2}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-forces-angles",
  subject: "ial-maths", paper: 6, topic: "forces-and-newtons-laws", specRefs: ["6E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "FN2: forces at angles, resolving for motion",
  ...neatly(pattern)
});
