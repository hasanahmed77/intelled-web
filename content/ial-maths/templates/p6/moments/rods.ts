// MO1: a uniform rod on two supports or ropes (pattern catalogue: moments.md).
// Spec: 6J Moments and equilibrium of rods.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, neatTo, plain, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a beam on two supports with one load: both reactions.
 * medium: the position of a load from the ratio of the tensions.
 * hard: the greatest load at the end before it tilts, and how far a person can walk.
 * Distances are measured from A, in metres.
 */
type Params = { L: number; M: number; m: number; c: number; d: number; x: number; k: number; ctx: number };
const two = (x: number) => Number(x.toPrecision(2)), BEAM = ["plank", "beam", "wooden board", "steel girder"], LOAD = ["box", "crate", "sack", "toolbox"];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ L: rng.int(4, 12), M: 2 * rng.int(5, 40), m: 5 * rng.int(2, 18), c: rng.int(0, 5) / 2, d: rng.int(5, 22) / 2, x: rng.int(1, 40) / 4, k: rng.int(2, 4), ctx: rng.int(0, 3) }),
  accept({ L, M, m, c, d, x, k }, difficulty) {
    if (d > L || d - c < 2) return false;
    if (difficulty === "easy") { const RD = (M * L / 2 + m * x - (M + m) * c) / (d - c), RC = M + m - RD; return c === 0 && x < L && x !== L / 2 && x !== d && RD > 0.1 * (M + m) && RC > 0.1 * (M + m); }
    if (difficulty === "medium") { const X = ((M + m) * (c + k * d) / (k + 1) - (M * L) / 2) / m; return c > 0 && d < L && neatTo(X, 2) && X > 0.2 && X < L - 0.1 && Math.abs(X - L / 2) > 0.1; }
    return c > 0 && d < L && d > L / 2 + 0.4 && c < L / 2 && neatTo((M * (d - L / 2)) / (L - d), 1) && neatTo((M * (d - L / 2)) / (m + 40), 2) && (M * (d - L / 2)) / (m + 40) < L - d - 0.05;
  },
  build({ L, M, m, c, d, x, k, ctx }, difficulty) {
    const beam = BEAM[ctx], load = LOAD[ctx];
    if (difficulty === "easy") {
      const RD = (g * ((M * L) / 2 + m * x)) / d, RA = (M + m) * g - RD;
      return {
        stem: `A uniform ${beam} \\(AB\\) has length ${L} m and mass ${M} kg. It rests horizontally on two supports, one at \\(A\\) and one at \\(C\\), where \\(AC = ${d}\\) m. A ${load} of mass ${m} kg is on the ${beam} at a distance of ${x} m from \\(A\\). The ${beam} is modelled as a rod and the ${load} as a particle. ${G_NOTE}`.replace("one at \\(C\\), where \\(AC = " + L + "\\) m", "one at \\(B\\)"),
        parts: [
          { id: "a", label: "(a)", stem: `Find the reaction of the support at \\(${d === L ? "B" : "C"}\\).`, boxes: [{ id: "r", label: "Reaction (N):", answer: byG(RD) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for moments about \\(A\\): \\(${d}R = ${M}g \\times ${L / 2} + ${m}g \\times ${x}\\)`, `A1 (3 marks) for \\(${s3(RD)}\\) or \\(${two(RD)}\\)`], explanation: `The weight of the ${beam} acts at its middle, ${L / 2} m from \\(A\\). Moments about \\(A\\): \\(${d}R = ${M}g \\times ${L / 2} + ${m}g \\times ${x}\\), so \\(R = ${s3(RD)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the reaction of the support at \\(A\\).", boxes: [{ id: "r", label: "Reaction (N):", answer: { ...byG(RA), accuracy: { kind: "range", min: tidy(Math.min(RA, two(RA)) - 0.004 * (M + m) * g), max: tidy(Math.max(RA, two(RA)) + 0.004 * (M + m) * g) } } }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(R_{A} + ${s3(RD)} = ${M}g + ${m}g\\)`, `A1 (2 marks) for \\(${s3(RA)}\\) or \\(${two(RA)}\\)`], explanation: `The upward forces balance the weights: \\(R_{A} = ${tidy((M + m) * g)} - ${s3(RD)} = ${s3(RA)}\\) N.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const X = tidy(((M + m) * (c + k * d) / (k + 1) - (M * L) / 2) / m), T = ((M + m) * g) / (k + 1), times = ["", "", "twice", "three times", "four times"][k];
      return {
        stem: `A uniform ${beam} \\(AB\\) has length ${L} m and mass ${M} kg. Two vertical ropes hold it at rest in a horizontal position. They are fixed to the ${beam} at \\(C\\) and \\(D\\), where \\(AC = ${c}\\) m and \\(AD = ${d}\\) m. A ${load} of mass ${m} kg is on the ${beam} at a distance of \\(x\\) m from \\(A\\). The tension in the rope at \\(D\\) is ${times} the tension in the rope at \\(C\\). ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the tension in the rope at \\(C\\).", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(T + ${k}T = ${M + m}g\\)`, `A1 (2 marks) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `The tensions are \\(T\\) and \\(${k}T\\). Vertically: \\(${k + 1}T = ${M + m} \\times 9.8\\), so \\(T = ${s3(T)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the value of \\(x\\).", boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: X, accuracy: { kind: "range", min: tidy(X - 0.02), max: tidy(X + 0.02) } } }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 A1 (on the paper) for moments about a point, such as \\(A\\): \\(${c}T + ${d} \\times ${k}T = ${M}g \\times ${L / 2} + ${m}g x\\)`, `A1 (4 marks) for \\(x = ${X}\\)`], explanation: `Moments about \\(A\\): \\(${c}T + ${d} \\times ${k}T = ${M}g \\times ${L / 2} + ${m}gx\\). With \\(T = \\frac{${M + m}g}{${k + 1}}\\), \\(g\\) cancels and \\(x = ${X}\\).` }
        ]
      };
    }
    const mmax = tidy((M * (d - L / 2)) / (L - d)), P = m + 40, w = tidy((M * (d - L / 2)) / P);
    return {
      stem: `A uniform ${beam} \\(AB\\) has length ${L} m and mass ${M} kg. It rests horizontally on two supports at \\(C\\) and \\(D\\), where \\(AC = ${c}\\) m and \\(AD = ${d}\\) m. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: `A ${load} is put on the ${beam} at \\(B\\), and the ${beam} is on the point of tilting. Find the mass of the ${load}.`, boxes: [{ id: "m", label: "Mass (kg):", answer: plain(mmax), commonErrors: [{ match: plain((M * d) / (L - d)), feedback: `The weight of the ${beam} acts at its middle, not at \\(A\\).` }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for a reaction of \\(0\\) at \\(C\\)`, `M1 A1 (3 marks) for moments about \\(D\\): \\(${M}g \\times ${tidy(d - L / 2)} = mg \\times ${tidy(L - d)}\\), \\(m = ${mmax}\\)`], explanation: `When it is about to tilt about \\(D\\), the reaction at \\(C\\) is \\(0\\). The middle of the ${beam} is \\(${d} - ${L / 2} = ${tidy(d - L / 2)}\\) m from \\(D\\), and \\(B\\) is \\(${tidy(L - d)}\\) m from \\(D\\). So \\(${M}g \\times ${tidy(d - L / 2)} = mg \\times ${tidy(L - d)}\\), and \\(m = ${mmax}\\).` },
        { id: "b", label: "(b)", stem: "Find the reaction at \\(D\\) at this moment.", boxes: [{ id: "r", label: "Reaction (N):", answer: byG((M + mmax) * g) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${tidy(M + mmax)}g = ${s3((M + mmax) * g)}\\) or \\(${two((M + mmax) * g)}\\)`], explanation: `The support at \\(D\\) carries everything: \\(${tidy(M + mmax)} \\times 9.8 = ${s3((M + mmax) * g)}\\) N.` },
        { id: "c", label: "(c)", stem: `The ${load} is taken away. A person of mass ${P} kg walks along the ${beam} from \\(D\\) towards \\(B\\). How far past \\(D\\) can they go before the ${beam} starts to tilt?`, boxes: [{ id: "w", label: "Distance (m):", answer: { type: "number", value: w, accuracy: { kind: "range", min: tidy(w - 0.006), max: tidy(w + 0.006) } } }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${M}g \\times ${tidy(d - L / 2)} = ${P}g \\times y\\)`, `A1 (2 marks) for \\(${w}\\)`], explanation: `At the limit the reaction at \\(C\\) is \\(0\\) again. Moments about \\(D\\): \\(${M}g \\times ${tidy(d - L / 2)} = ${P}g \\times y\\), so \\(y = ${w}\\) m.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-moments-rods",
  subject: "ial-maths", paper: 6, topic: "moments", specRefs: ["6J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "MO1: rod on two supports or ropes",
  ...neatly(pattern)
});
