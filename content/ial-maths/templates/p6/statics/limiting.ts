// ST2: limiting friction (pattern catalogue: statics.md).
// Spec: 6I Statics: resolving forces, equilibrium and limiting friction.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, s3, SLOPES } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a rough horizontal floor: the reaction and μ when it is about to move.
 * medium: a force along a slope: the least and the greatest value for equilibrium.
 * hard: a horizontal force on a slope, about to move up.
 */
type Params = { m: number; k: number; mu: number; P: number; ctx: number };
const THING = ["box", "crate", "parcel", "block"], two = (x: number) => Number(x.toPrecision(2));

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(2, 40) / 2, k: rng.int(0, 3), mu: rng.int(3, 14) / 20, P: rng.int(5, 90), ctx: rng.int(0, 3) }),
  accept({ m, k, mu, P }, difficulty) {
    const s = SLOPES[k], t = s.sin / s.cos;
    if (difficulty === "easy") { const R = m * g - P * s.sin, u = (P * s.cos) / R; return k !== 1 && R > 0.3 * m * g && u > 0.12 && u < 0.8; }
    if (difficulty === "medium") return t - mu > 0.08;
    return mu * t < 0.75 && k !== 1;
  },
  build({ m, k, mu, P, ctx }, difficulty) {
    const s = SLOPES[k], what = THING[ctx], W = tidy(m * g);
    if (difficulty === "easy") {
      const R = W - P * s.sin, F = P * s.cos, u = F / R;
      return {
        stem: `A ${what} of mass ${m} kg is at rest on a rough horizontal floor. A rope pulls it with a force of ${P} N at an angle \\(\\alpha\\) above the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). The ${what} is on the point of moving. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the normal reaction of the floor.", boxes: [{ id: "r", label: "Reaction (N):", answer: byG(R), commonErrors: P * s.sin > 0.12 * W ? [{ match: byG(W), feedback: "The rope also pulls upwards, so the reaction is less than the weight." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R + ${P} \\times ${s.sinL} = ${W}\\)`, `A1 (3 marks) for \\(${s3(R)}\\) or \\(${two(R)}\\)`], explanation: `Vertically: \\(R + ${P} \\times ${s.sinL} = ${m} \\times 9.8\\), so \\(R = ${s3(R)}\\) N.` },
          { id: "b", label: "(b)", stem: `Find the coefficient of friction between the ${what} and the floor, to 2 significant figures.`, boxes: [{ id: "f", label: "Friction (N):", answer: { type: "number", value: Number(F.toPrecision(3)), accuracy: { kind: "range", min: tidy(F * 0.994), max: tidy(F * 1.006) } } }, { id: "u", label: "Coefficient of friction:", answer: { type: "number", value: Number(u.toPrecision(3)), accuracy: { kind: "range", min: tidy(Math.min(u, two(u)) - 0.006), max: tidy(Math.max(u, two(u)) + 0.006) } } }], rule: { kind: "final", final: "u", marks: 4, method: [{ box: "f", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for \\(F = ${P} \\times ${s.cosL} = ${s3(F)}\\)`, `M1 A1 (4 in all) for \\(\\mu = \\frac{${s3(F)}}{${s3(R)}} = ${two(u)}\\)`], explanation: `Horizontally: \\(F = ${P} \\times ${s.cosL} = ${s3(F)}\\) N. It is about to move, so the friction has its greatest value: \\(F = \\mu R\\), and \\(\\mu = \\frac{${s3(F)}}{${s3(R)}} = ${two(u)}\\).` }
        ]
      };
    }
    const slope = `on a rough plane at an angle \\(\\alpha\\) to the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). The coefficient of friction between the ${what} and the plane is ${mu}.`;
    if (difficulty === "medium") {
      const R = W * s.cos, lo = W * (s.sin - mu * s.cos), hi = W * (s.sin + mu * s.cos);
      return {
        stem: `A ${what} of mass ${m} kg is ${slope} A force of size \\(P\\) N, acting up the plane along a line of greatest slope, keeps it at rest. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the greatest possible value of the friction force.", boxes: [{ id: "f", label: "Greatest friction (N):", answer: byG(mu * R) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R = ${m} \\times 9.8 \\times ${s.cosL} = ${s3(R)}\\)`, `A1 (3 marks) for \\(${mu}R = ${s3(mu * R)}\\) or \\(${two(mu * R)}\\)`], explanation: `At right angles to the plane: \\(R = mg\\cos\\alpha = ${s3(R)}\\) N. The greatest friction is \\(\\mu R = ${mu} \\times ${s3(R)} = ${s3(mu * R)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the least value of \\(P\\) and the greatest value of \\(P\\).", boxes: [{ id: "l", label: "Least \\(P\\):", answer: { ...byG(lo), accuracy: { kind: "range", min: tidy(Math.min(lo, two(lo)) - 0.006 * W), max: tidy(Math.max(lo, two(lo)) + 0.006 * W) } } }, { id: "g", label: "Greatest \\(P\\):", answer: byG(hi) }], rule: { kind: "each", marks: { l: 3, g: 2 } as Record<string, number> }, markScheme: [`M1 A1 A1 (3 marks) for friction up the plane: \\(P = ${s3(W * s.sin)} - ${s3(mu * R)} = ${s3(lo)}\\) or \\(${two(lo)}\\)`, `M1 A1 (2 marks) for friction down the plane: \\(P = ${s3(W * s.sin)} + ${s3(mu * R)} = ${s3(hi)}\\) or \\(${two(hi)}\\)`], explanation: `The weight has the part \\(mg\\sin\\alpha = ${s3(W * s.sin)}\\) N down the plane. When \\(P\\) is least, the ${what} is about to slide down, so friction acts up the plane and helps: \\(P = ${s3(W * s.sin)} - ${s3(mu * R)} = ${s3(lo)}\\). When \\(P\\) is greatest, it is about to move up, so friction acts down the plane: \\(P = ${s3(W * s.sin)} + ${s3(mu * R)} = ${s3(hi)}\\).` }
        ]
      };
    }
    const X = (W * (s.sin + mu * s.cos)) / (s.cos - mu * s.sin), R = W * s.cos + X * s.sin;
    return {
      stem: `A ${what} of mass ${m} kg is ${slope} A horizontal force of size \\(X\\) N pushes the ${what} towards the plane, in the vertical plane of a line of greatest slope. The ${what} is at rest and on the point of moving up the plane. ${G_NOTE}`,
      parts: [{
        id: "a", label: "", stem: "Find the value of \\(X\\), and the normal reaction of the plane.", boxes: [{ id: "x", label: "\\(X =\\)", answer: byG(X), commonErrors: Math.abs((W * (s.sin + mu * s.cos)) / s.cos / X - 1) > 0.1 ? [{ match: byG((W * (s.sin + mu * s.cos)) / s.cos), feedback: "The reaction isn't \\(mg\\cos\\alpha\\) here: \\(X\\) also pushes into the plane." }] : [] }, { id: "r", label: "Reaction (N):", answer: byG(R) }], rule: { kind: "each", marks: { x: 7, r: 2 } }, markScheme: [`M1 A1 (on the paper) for \\(R = ${m}g \\times ${s.cosL} + X \\times ${s.sinL}\\)`, `M1 A1 (on the paper) for \\(X \\times ${s.cosL} = ${m}g \\times ${s.sinL} + F\\)`, `B1 M1 (on the paper) for \\(F = ${mu}R\\) and putting \\(R\\) in`, `A1 (7 marks) for \\(X = ${s3(X)}\\) or \\(${two(X)}\\)`, `M1 A1 (2 marks) for \\(R = ${s3(R)}\\) or \\(${two(R)}\\)`],
        explanation: `At right angles to the plane: \\(R = ${s3(W * s.cos)} + ${tidy(Number(s.sin.toFixed(4)))}X\\). Along the plane, with friction acting down it: \\(${tidy(Number(s.cos.toFixed(4)))}X = ${s3(W * s.sin)} + ${mu}R\\). Put the first into the second: \\(${tidy(Number((s.cos - mu * s.sin).toFixed(4)))}X = ${s3(W * (s.sin + mu * s.cos))}\\), so \\(X = ${s3(X)}\\). Then \\(R = ${s3(R)}\\) N.`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-statics-limiting",
  subject: "ial-maths", paper: 6, topic: "statics", specRefs: ["6I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "ST2: limiting friction on a plane",
  ...neatly(pattern)
});
