// FN4: modelling assumptions (pattern catalogue: forces-and-newtons-laws.md).
// Spec: 6A Modelling assumptions in mechanics.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { neatly } from "../../../lib/neat";

/**
 * easy: which word fits a description, and what a particle ignores.
 * medium: what an assumption means.
 * hard: how an assumption is used in the working, and how the answer changes without it.
 */
type Params = { ctx: number; i: number; j: number };

const OBJ = [["A parcel", "a long slope", "parcel"], ["A sledge", "a snowy hill", "sledge"], ["A suitcase", "a moving belt", "suitcase"], ["A crate", "a ramp", "crate"], ["A trolley", "a level floor", "trolley"], ["A stone", "a frozen lake", "stone"]];
const PULL = [["Two boxes", "a rope that passes over a pulley"], ["Two buckets", "a cord that passes over a pulley"], ["A crate and a sack", "a cable that passes over a pulley"], ["A tray and a weight", "a string that passes over a pulley"], ["Two loads", "a chain that passes over a pulley"]];

/** term, what it means, a clear description of the real thing ignored */
const TERMS = [
  { w: "light", m: "Its mass is small enough to ignore", d: "has a mass that we ignore" },
  { w: "inextensible", m: "Its length doesn't change", d: "doesn't stretch" },
  { w: "smooth", m: "There is no friction", d: "has no friction" },
  { w: "rough", m: "There may be friction", d: "may have friction" },
  { w: "uniform", m: "Its weight acts at its middle point", d: "has its weight at its middle point" },
  { w: "rigid", m: "It doesn't bend", d: "doesn't bend" }
];
const ITEM = ["A string", "A string", "A surface", "A surface", "A rod", "A rod"];
/** how it is used, wrong uses, and what changes without it */
const USES = [
  { a: "the string is inextensible", use: "Both objects have the same size of acceleration", no: ["The tension is the same on both sides of the pulley", "The weight of the string is left out", "The tension is equal to the weight of the heavier object"] },
  { a: "the pulley is smooth", use: "The tension is the same on both sides of the pulley", no: ["Both objects have the same size of acceleration", "The weight of the string is left out", "The string doesn't get longer"] },
  { a: "the string is light", use: "The weight of the string is left out of the equations", no: ["Both objects have the same size of acceleration", "The friction at the pulley is left out", "The two objects have equal weights"] }
];
const WITHOUT = [
  { q: "In fact there is air resistance on both objects. How does the true acceleration compare with the calculated one?", r: "It is smaller, because the resultant force is smaller", no: ["It is larger, because there is one more force", "It is the same, because the masses don't change", "It is zero, because the forces balance"] },
  { q: "In fact the pulley isn't smooth. How does the true acceleration compare with the calculated one?", r: "It is smaller, because friction at the pulley acts against the motion", no: ["It is larger, because friction pulls the string along", "It is the same, because friction only acts on slopes", "It is zero, because the tensions are equal"] }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ ctx: rng.int(0, 5), i: rng.int(0, 5), j: rng.int(0, 1) }),
  accept: ({ ctx, i }, difficulty) => difficulty === "easy" || (difficulty === "medium" ? true : ctx < 5 && i < 3),
  build({ ctx, i, j }, difficulty) {
    const t = TERMS[i];
    if (difficulty === "easy") {
      const [A, on, obj] = OBJ[ctx], others = TERMS.filter((x) => x.w !== t.w && !(t.w === "smooth" && x.w === "rough") && !(t.w === "rough" && x.w === "smooth")).slice(0, 3);
      return {
        stem: `${A} slides along ${on}. In a model, the ${obj} is a particle.`,
        parts: [
          { id: "a", label: "(a)", stem: `What does this let us ignore about the ${obj}?`, boxes: [{ id: "p", label: "", answer: choiceOf(["Its size", "Its mass", "Its weight", "Its speed"]) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 (1 mark) for: its size (or shape, or turning)"], explanation: "A particle has mass but no size, so all the forces act at one point and it doesn't turn." },
          { id: "b", label: "(b)", stem: `${ITEM[i]} in a model ${t.d}. Which word describes it?`, boxes: [{ id: "w", label: "", answer: choiceOf([t.w, ...others.map((x) => x.w)]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${t.w}`], explanation: `"${t.w.charAt(0).toUpperCase()}${t.w.slice(1)}" means: ${t.m.charAt(0).toLowerCase()}${t.m.slice(1)}.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const [A, on, obj] = OBJ[ctx], K = [
        { q: `the ${obj} is a particle`, r: `All the forces on the ${obj} act at one point`, no: [`The ${obj} has no mass`, `No friction acts on the ${obj}`, `The ${obj} moves at a constant speed`] },
        { q: "there is no air resistance", r: `The air gives no force on the ${obj}`, no: [`The ${obj} has no weight`, "There is no friction with the surface", `The ${obj} moves at a constant speed`] },
        { q: "\\(g\\) is constant", r: `The weight of the ${obj} doesn't change`, no: [`The speed of the ${obj} doesn't change`, `The ${obj} falls freely`, "The friction force is zero"] }
      ][i % 3], s = TERMS[2 + (i % 2)];
      return {
        stem: `${A} is pulled along ${on} by a string. A model assumes that ${K.q}, and that the surface is ${s.w}.`,
        parts: [
          { id: "a", label: "(a)", stem: `What does it mean that ${K.q}?`, boxes: [{ id: "a", label: "", answer: choiceOf([K.r, ...K.no]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${K.r.charAt(0).toLowerCase()}${K.r.slice(1)}`], explanation: `${K.r}. The model says nothing else about it.` },
          { id: "b", label: "(b)", stem: `What does "${s.w}" mean here?`, boxes: [{ id: "b", label: "", answer: choiceOf(s.w === "smooth" ? [s.m, "The surface is flat", "The surface has no reaction force", "The surface is light"] : [s.m, "The surface isn't flat", "The surface has no reaction force", "The surface is at an angle"]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${s.m.charAt(0).toLowerCase()}${s.m.slice(1)}`], explanation: s.w === "smooth" ? "A smooth surface gives only a normal reaction, so there is no friction." : "A rough surface can give a friction force along the surface, as well as a normal reaction." }
        ]
      };
    }
    const [A, by] = PULL[ctx], u = USES[i], w = WITHOUT[j];
    return {
      stem: `${A} hang from the ends of ${by}. One is heavier, and they are released from rest. In the model, each object is a particle, the string is light and inextensible, and the pulley is smooth. There is no air resistance.`,
      parts: [
        { id: "a", label: "(a)", stem: `How is the fact that ${u.a} used in the working?`, boxes: [{ id: "u", label: "", answer: choiceOf([u.use, ...u.no]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${u.use.charAt(0).toLowerCase()}${u.use.slice(1)}`], explanation: `Because ${u.a}: ${u.use.charAt(0).toLowerCase()}${u.use.slice(1)}. Each word in the model is used in its own way, so read the question carefully.` },
        { id: "b", label: "(b)", stem: w.q, boxes: [{ id: "w", label: "", answer: choiceOf([w.r, ...w.no]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${w.r.charAt(0).toLowerCase()}${w.r.slice(1)}`], explanation: `${w.r}. The model leaves this force out, so it gives an acceleration that is too large.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-forces-modelling",
  subject: "ial-maths", paper: 6, topic: "forces-and-newtons-laws", specRefs: ["6A"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "FN4: modelling assumptions",
  ...neatly(pattern)
});
