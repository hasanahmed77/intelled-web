// KN2: vertical motion under gravity (pattern catalogue: kinematics.md).
// Spec: 6C Constant acceleration formulae.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: greatest height and time to return to the start.
 * medium: time to the ground and speed there, from a height.
 * hard: greatest height above the ground, the time spent above a level, and the speed at that level.
 */
type Params = { u: number; h: number; k: number; ctx: number };
const THING = ["ball", "stone", "small toy", "marble", "coin"];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ u: rng.int(8, 60) / 2, h: rng.int(2, 40), k: rng.int(2, 30), ctx: rng.int(0, 4) }),
  accept: ({ u, k }, difficulty) => difficulty !== "hard" || (u * u) / (2 * g) - k > 0.8,
  build({ u, h, k, ctx }, difficulty) {
    const what = THING[ctx], H = (u * u) / (2 * g);
    if (difficulty === "easy") {
      const T = (2 * u) / g;
      return {
        stem: `A ${what} is thrown vertically upwards from a point \\(A\\) with speed ${u} m s\\(^{-1}\\). ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the greatest height above \\(A\\).", boxes: [{ id: "h", label: "Height (m):", answer: byG(H), commonErrors: [{ match: byG(2 * H), feedback: "In \\(v^{2} = u^{2} + 2as\\) there is a \\(2\\)." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(0 = ${u}^{2} - 2 \\times 9.8h\\)`, `A1 (2 marks) for \\(${s3(H)}\\) or \\(${Number(H.toPrecision(2))}\\)`], explanation: `The speed is 0 at the top, and the acceleration is \\(-9.8\\) if up is positive. \\(0 = ${u}^{2} - 2 \\times 9.8h\\), so \\(h = ${s3(H)}\\) m.` },
          { id: "b", label: "(b)", stem: `Find the time from the throw until the ${what} is back at \\(A\\).`, boxes: [{ id: "t", label: "Time (s):", answer: byG(T), commonErrors: [{ match: byG(T / 2), feedback: "That is the time to the top. It takes the same time to come down." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(0 = ${u}t - 4.9t^{2}\\), or twice the time to the top`, `A1 (2 marks) for \\(${s3(T)}\\) or \\(${Number(T.toPrecision(2))}\\)`], explanation: `At \\(A\\) the displacement is 0: \\(0 = ${u}t - 4.9t^{2}\\), so \\(t = \\frac{${u}}{4.9} = ${s3(T)}\\) s.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const v = Math.sqrt(u * u + 2 * g * h), T = (u + v) / g;
      return {
        stem: `A ${what} is thrown vertically upwards with speed ${u} m s\\(^{-1}\\) from a point ${h} m above horizontal ground. It moves freely under gravity until it hits the ground. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find its speed when it hits the ground.", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: byG(v) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(v^{2} = ${u}^{2} + 2 \\times 9.8 \\times ${h}\\)`, `A1 (3 marks) for \\(${s3(v)}\\) or \\(${Number(v.toPrecision(2))}\\)`], explanation: `Take up as positive. The ground is ${h} m below the start, so \\(s = -${h}\\) and \\(a = -9.8\\): \\(v^{2} = ${u}^{2} + 2 \\times (-9.8) \\times (-${h}) = ${tidy(v * v)}\\). So \\(v = ${s3(v)}\\).` },
          { id: "b", label: "(b)", stem: "Find the time from the throw until it hits the ground.", boxes: [{ id: "t", label: "Time (s):", answer: byG(T), commonErrors: Math.abs((v - u) / g / T - 1) > 0.15 ? [{ match: byG((v - u) / g), feedback: "It is thrown upwards, so its velocity at the start and at the ground have opposite signs." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(-${h} = ${u}t - 4.9t^{2}\\), or \\(-${s3(v)} = ${u} - 9.8t\\)`, `A1 (3 marks) for \\(${s3(T)}\\) or \\(${Number(T.toPrecision(2))}\\)`], explanation: `The velocity at the ground is \\(-${s3(v)}\\), so \\(-${s3(v)} = ${u} - 9.8t\\) and \\(t = \\frac{${u} + ${s3(v)}}{9.8} = ${s3(T)}\\) s.` }
        ]
      };
    }
    const w = Math.sqrt(u * u - 2 * g * k), T = (2 * w) / g;
    return {
      stem: `A ${what} is thrown vertically upwards with speed ${u} m s\\(^{-1}\\) from a point \\(A\\), which is ${h} m above horizontal ground. The point \\(B\\) is ${k} m vertically above \\(A\\). ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the greatest height above the ground.", boxes: [{ id: "h", label: "Height (m):", answer: byG(H + h), commonErrors: h / (H + h) > 0.15 ? [{ match: byG(H), feedback: `That is the height above \\(A\\). Add the ${h} m from the ground to \\(A\\).` }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for the height above \\(A\\), \\(${s3(H)}\\)`, `A1 (3 marks) for \\(${s3(H + h)}\\) or \\(${Number((H + h).toPrecision(2))}\\)`], explanation: `\\(0 = ${u}^{2} - 2 \\times 9.8s\\) gives \\(s = ${s3(H)}\\) m above \\(A\\). Add ${h}: \\(${s3(H + h)}\\) m above the ground.` },
        { id: "b", label: "(b)", stem: "Find its speed when it passes \\(B\\).", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: byG(w) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${u}^{2} - 2 \\times 9.8 \\times ${k}\\)`, `A1 (2 marks) for \\(${s3(w)}\\) or \\(${Number(w.toPrecision(2))}\\)`], explanation: `\\(v^{2} = ${u}^{2} - 2 \\times 9.8 \\times ${k} = ${tidy(w * w)}\\), so \\(v = ${s3(w)}\\). The speed is the same on the way up and on the way down.` },
        { id: "c", label: "(c)", stem: "For how long is it above \\(B\\)?", boxes: [{ id: "t", label: "Time (s):", answer: byG(T), commonErrors: [{ match: byG(T / 2), feedback: "That is only the time from \\(B\\) up to the top. It also comes back down." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(-${s3(w)} = ${s3(w)} - 9.8t\\)`, `A1 (2 marks) for \\(${s3(T)}\\) or \\(${Number(T.toPrecision(2))}\\)`], explanation: `It leaves \\(B\\) at \\(${s3(w)}\\) upwards and comes back at \\(${s3(w)}\\) downwards: \\(-${s3(w)} = ${s3(w)} - 9.8t\\), so \\(t = ${s3(T)}\\) s.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-kinematics-vertical",
  subject: "ial-maths", paper: 6, topic: "kinematics", specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "KN2: vertical motion under gravity",
  ...neatly(pattern)
});
