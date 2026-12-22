// CP1: two particles over a pulley (pattern catalogue: connected-particles.md).
// Spec: 6F Connected particles, pulleys and inclined planes.
import { defineTemplate } from "@/features/content/template";
import { expr, Q, fracLatex, type Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";

/**
 * easy: acceleration and tension with two known masses.
 * medium: an unknown multiple k from the acceleration, and the tension in terms of m and g.
 * hard: the heavier one hits the floor: speed then, and the time for which the string is slack.
 */
type Params = { m: number; n: number; h: number; k: number; c: number; ctx: number };
const two = (x: number) => Number(x.toPrecision(2));
const NAMES = [["P", "Q"], ["A", "B"], ["R", "S"]];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(2, 18) / 2, n: rng.int(2, 18) / 2, h: rng.int(5, 30) / 10, k: rng.int(2, 9), c: rng.int(1, 5), ctx: rng.int(0, 2) }),
  accept({ m, n, k, c }, difficulty) {
    if (difficulty === "medium") return k > c && Q(k - c, k + c)[1] <= 13;
    return m > n && (m - n) / (m + n) > 0.08 && (m - n) / (m + n) < 0.75;
  },
  build({ m, n, h, k, c, ctx }, difficulty) {
    const [A, B] = NAMES[ctx], a = ((m - n) / (m + n)) * g, T = n * (g + a);
    const setup = `The ends of a light inextensible string are tied to two particles, \\(${A}\\) and \\(${B}\\). The string passes over a small smooth pulley, and the particles hang on each side of it.`;
    if (difficulty === "medium") {
      const f = Q(k - c, k + c), t = Q(2 * k * c, k + c), one = (x: number) => (x === 1 ? "m" : `${x}m`), fL = fracLatex(f[0], f[1]);
      return {
        stem: `${setup} The mass of \\(${A}\\) is \\(km\\) and the mass of \\(${B}\\) is \\(${one(c)}\\), where \\(k > ${c}\\). They are released from rest, and \\(${A}\\) moves down with acceleration \\(${fL}g\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the tension in the string, in terms of \\(m\\) and \\(g\\).", boxes: [{ id: "t", label: "Tension:", answer: expr(`${t[0]}*m*g/${t[1]}`, ["m", "g"]) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T - ${one(c)}g = ${one(c)} \\times ${fL}g\\)`, `A1 (3 marks) for \\(${fracLatex(t[0], t[1])}mg\\)`], explanation: `\\(${B}\\) moves up with the same acceleration: \\(T - ${one(c)}g = ${one(c)} \\times ${fL}g\\). So \\(T = ${fracLatex(t[0], t[1])}mg\\).` },
          { id: "b", label: "(b)", stem: "Find the value of \\(k\\).", boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: k } }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(kmg - T = km \\times ${fL}g\\)`, `A1 (3 marks) for \\(k = ${k}\\)`], explanation: `For \\(${A}\\), moving down: \\(kmg - T = km \\times ${fL}g\\). Put in \\(T\\) and divide by \\(mg\\): \\(k - ${fracLatex(t[0], t[1])} = ${fL}k\\), so \\(k = ${k}\\).` },
          { id: "c", label: "(c)", stem: "Find the force of the string on the pulley, in terms of \\(m\\) and \\(g\\).", boxes: [{ id: "f", label: "Force:", answer: expr(`${2 * t[0]}*m*g/${t[1]}`, ["m", "g"]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(2T = ${fracLatex(...Q(2 * t[0], t[1]))}mg\\)`], explanation: `Both parts of the string pull the pulley down, so the force is \\(2T = ${fracLatex(...Q(2 * t[0], t[1]))}mg\\).` }
        ]
      };
    }
    const base = `${setup} \\(${A}\\) has mass ${m} kg and \\(${B}\\) has mass ${n} kg.`;
    const eqs = `\\(${A}\\) moves down and \\(${B}\\) moves up, with the same acceleration: \\(${m}g - T = ${m}a\\) and \\(T - ${n}g = ${n}a\\). Add: \\(${Number((m - n).toFixed(1))}g = ${m + n}a\\), so \\(a = ${s3(a)}\\) m s\\(^{-2}\\).`;
    if (difficulty === "easy") {
      return {
        stem: `${base} They are released from rest. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the acceleration of the particles.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: byG(a) }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 (on the paper) for \\(${m}g - T = ${m}a\\)`, `M1 (on the paper) for \\(T - ${n}g = ${n}a\\) and adding`, `A1 (4 marks) for \\(${s3(a)}\\) or \\(${two(a)}\\)`], explanation: eqs },
          { id: "b", label: "(b)", stem: "Find the tension in the string.", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T), commonErrors: [{ match: byG(n * g), feedback: `\\(${B}\\) accelerates upwards, so the tension is greater than its weight.` }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(T = ${n}(9.8 + ${s3(a)})\\)`, `A1 (2 marks) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `\\(T = ${n}g + ${n}a = ${n}(9.8 + ${s3(a)}) = ${s3(T)}\\) N.` }
        ]
      };
    }
    const v = Math.sqrt(2 * a * h), t = (2 * v) / g;
    return {
      stem: `${base} They are released from rest with \\(${A}\\) at a height of ${h} m above a horizontal floor. \\(${A}\\) hits the floor and doesn't bounce. \\(${B}\\) doesn't reach the pulley. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: `Find the acceleration of the particles before \\(${A}\\) hits the floor.`, boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: byG(a) }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 (on the paper) for \\(${m}g - T = ${m}a\\)`, `M1 (on the paper) for \\(T - ${n}g = ${n}a\\) and adding`, `A1 (4 marks) for \\(${s3(a)}\\) or \\(${two(a)}\\)`], explanation: eqs },
        { id: "b", label: "(b)", stem: `Find the speed of \\(${A}\\) just before it hits the floor.`, boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: byG(v) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(v^{2} = 2 \\times ${s3(a)} \\times ${h}\\)`, `A1 (2 marks) for \\(${s3(v)}\\) or \\(${two(v)}\\)`], explanation: `\\(v^{2} = u^{2} + 2as = 0 + 2 \\times ${s3(a)} \\times ${h}\\), so \\(v = ${s3(v)}\\) m s\\(^{-1}\\).` },
        { id: "c", label: "(c)", stem: `For how long is the string slack after \\(${A}\\) hits the floor?`, boxes: [{ id: "t", label: "Time (s):", answer: byG(t), commonErrors: [{ match: byG(t / 2), feedback: `That is the time for \\(${B}\\) to reach its highest point. The string is slack until \\(${B}\\) falls back again.` }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${B}\\) moving under gravity from \\(${s3(v)}\\) upwards to \\(${s3(v)}\\) downwards`, `A1 (3 marks) for \\(${s3(t)}\\) or \\(${two(t)}\\)`], explanation: `When \\(${A}\\) stops, the string goes slack and \\(${B}\\) moves freely upwards at \\(${s3(v)}\\) m s\\(^{-1}\\). The string is tight again when \\(${B}\\) is back at the same point, moving down at the same speed: \\(-${s3(v)} = ${s3(v)} - 9.8t\\), so \\(t = ${s3(t)}\\) s.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-connected-pulley",
  subject: "ial-maths", paper: 6, topic: "connected-particles", specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CP1: two particles over a pulley",
  ...neatly(pattern)
});
