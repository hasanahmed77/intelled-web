// MI1: direct collision of two particles (pattern catalogue: momentum-and-impulse.md).
// Spec: 6G Momentum, impulse and conservation of momentum.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, valueQ, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { neatTo, plain } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: two particles that join together.
 * medium: one speed after the collision, its direction, and the impulse.
 * hard: two possible values of k, and the impulse in terms of m and u.
 */
type Params = { m: number; n: number; u: number; v: number; w: number; c: number; p: number; q: number; opp: boolean };

const kOf = (c: number, u: number, p: number, q: number, s: 1 | -1) => Q(c * (u - s * p), 1 + q);
const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(1, 12) / 2, n: rng.int(1, 12) / 2, u: rng.int(2, 9), v: rng.int(1, 8), w: rng.int(1, 6), c: rng.int(1, 4), p: rng.int(1, 3), q: rng.int(1, 4), opp: rng.bool() }),
  accept({ m, n, u, v, w, c, p, q, opp }, difficulty) {
    if (difficulty === "easy") { const V = (m * u + (opp ? -1 : 1) * n * v) / (m + n); return V !== 0 && neatTo(V, 2) && u > v; }
    if (difficulty === "medium") { const x = (m * u - n * v - n * w) / m; return x !== 0 && neatTo(x, 2) && x < w && w - x <= u + v && Math.abs(x) < u && Math.abs(Math.abs(x) - w) > 1e-6 && m * x * x + n * w * w < m * u * u + n * v * v; }
    if (!(u > p && q >= p && p + q <= u + 1 && kOf(c, u, p, q, 1)[0] > 0)) return false;
    // neither collision may gain kinetic energy
    return [1, -1].every((sg) => { const [a, d] = kOf(c, u, p, q, sg as 1 | -1), k = a / d; return c * p * p + k * q * q <= c * u * u + k; });
  },
  build({ m, n, u, v, w, c, p, q, opp }, difficulty) {
    if (difficulty === "easy") {
      const S = tidy((m * u + (opp ? -1 : 1) * n * v) / (m + n)), J = tidy(m * Math.abs(u - S));
      return {
        stem: `A particle \\(A\\) of mass ${m} kg and a particle \\(B\\) of mass ${n} kg move along one straight line across a smooth horizontal floor. ${opp ? "They move towards each other" : `They move in the same direction, with \\(A\\) behind \\(B\\)`}. The speed of \\(A\\) is ${u} m s\\(^{-1}\\) and the speed of \\(B\\) is ${v} m s\\(^{-1}\\). They collide and join together.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find their speed just after the collision.", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: plain(Math.abs(S)), commonErrors: opp ? [{ match: plain((m * u + n * v) / (m + n)), feedback: "They move in opposite directions, so one momentum is negative." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${m} \\times ${u} ${opp ? "-" : "+"} ${n} \\times ${v} = ${tidy(m + n)}v\\)`, `A1 (3 marks) for \\(${Math.abs(S)}\\)`], explanation: `Momentum is conserved. Take the direction of \\(A\\) as positive: \\(${m} \\times ${u} ${opp ? "-" : "+"} ${n} \\times ${v} = ${tidy(m + n)}v\\), so \\(v = ${S}\\)${S < 0 ? `. The speed is \\(${-S}\\), in the direction of \\(B\\)` : ""}.` },
          { id: "b", label: "(b)", stem: "Find the size of the impulse on \\(A\\) in the collision.", boxes: [{ id: "j", label: "Impulse (N s):", answer: plain(J) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${m} \\times (${u} - ${S < 0 ? `(${S})` : S})\\)`, `A1 (2 marks) for \\(${J}\\)`], explanation: `Impulse is the change in momentum: \\(${m} \\times ${S < 0 ? `(${S})` : S} - ${m} \\times ${u} = ${tidy(-m * (u - S))}\\), so its size is \\(${J}\\) N s.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const x = tidy((m * u - n * v - n * w) / m), J = tidy(n * (v + w)), back = x < 0;
      const same = "The same direction as before", opp2 = "The opposite direction";
      return {
        stem: `Two particles, \\(P\\) of mass ${m} kg and \\(Q\\) of mass ${n} kg, move towards each other along a straight line across a smooth horizontal floor. Just before they collide, the speed of \\(P\\) is ${u} m s\\(^{-1}\\) and the speed of \\(Q\\) is ${v} m s\\(^{-1}\\). The collision reverses the direction of \\(Q\\), and its speed is then ${w} m s\\(^{-1}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the size of the impulse of \\(P\\) on \\(Q\\).", boxes: [{ id: "j", label: "Impulse (N s):", answer: plain(J), commonErrors: w !== v ? [{ match: plain(n * Math.abs(v - w)), feedback: "\\(Q\\) reverses, so its velocity changes sign. Add the two speeds." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${n}(${w} - (-${v}))\\)`, `A1 (3 marks) for \\(${J}\\)`], explanation: `Take the new direction of \\(Q\\) as positive. Its velocity changes from \\(-${v}\\) to \\(${w}\\), so the impulse is \\(${n}(${w} + ${v}) = ${J}\\) N s.` },
          { id: "b", label: "(b)", stem: "Find the speed of \\(P\\) just after the collision, and the direction in which it moves.", boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: plain(Math.abs(x)) }, { id: "d", label: "Direction:", answer: choiceOf(back ? [opp2, same] : [same, opp2]) }], rule: { kind: "each", marks: { v: 3, d: 1 } }, markScheme: [`M1 A1 A1 (3 marks) for \\(${m} \\times ${u} - ${n} \\times ${v} = ${m}v + ${n} \\times ${w}\\), so the speed is \\(${Math.abs(x)}\\)`, `A1 (1 mark) for: ${(back ? opp2 : same).toLowerCase()}`], explanation: `Take the direction of \\(P\\) before the collision as positive: \\(${m} \\times ${u} - ${n} \\times ${v} = ${m}v + ${n} \\times ${w}\\), so \\(v = ${x}\\). This is ${back ? "negative, so \\(P\\) now moves in the opposite direction" : "positive, so \\(P\\) still moves in the same direction"}, with speed \\(${Math.abs(x)}\\) m s\\(^{-1}\\).` }
        ]
      };
    }
    const k1 = kOf(c, u, p, q, 1), k2 = kOf(c, u, p, q, -1), M = `${c === 1 ? "" : c}m`, U = (x: number) => `${x === 1 ? "" : x}u`, L = (r: [number, number]) => fracLatex(r[0], r[1]), J = c * (u + p);
    return {
      stem: `A particle \\(P\\) of mass \\(${M}\\) moves with speed \\(${U(u)}\\) along a straight line on a smooth horizontal table. A particle \\(Q\\) of mass \\(km\\) moves towards it along the same line with speed \\(u\\). They collide. Just after they collide, \\(P\\) has speed \\(${U(p)}\\), and \\(Q\\) moves in the opposite direction to before with speed \\(${U(q)}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the two possible values of \\(k\\).", boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "set", items: [valueQ(k1), valueQ(k2)] } }], rule: { kind: "all", marks: 6 }, markScheme: [`M1 A1 (on the paper) for \\(${c * u}mu - kmu = ${c * p}mu + ${q}kmu\\)`, `A1 (on the paper) for \\(k = ${L(k1)}\\)`, `M1 A1 (on the paper) for \\(${c * u}mu - kmu = -${c * p}mu + ${q}kmu\\)`, `A1 (6 marks) for \\(k = ${L(k1)}\\) and \\(k = ${L(k2)}\\)`], explanation: `We don't know the direction of \\(P\\) afterwards. If it keeps going: \\(${c * u}mu - kmu = ${c * p}mu + ${q}kmu\\), so \\(${q + 1}k = ${c * (u - p)}\\) and \\(k = ${L(k1)}\\). If it reverses: \\(${c * u}mu - kmu = -${c * p}mu + ${q}kmu\\), so \\(${q + 1}k = ${c * (u + p)}\\) and \\(k = ${L(k2)}\\).` },
        { id: "b", label: "(b)", stem: "\\(P\\) reverses its direction. Find the size of the impulse on \\(P\\), in terms of \\(m\\) and \\(u\\).", boxes: [{ id: "j", label: "Impulse:", answer: expr(`${J}*m*u`, ["m", "u"]), commonErrors: [{ match: expr(`${c * (u - p)}*m*u`, ["m", "u"]), feedback: "\\(P\\) reverses, so the change in its velocity is the sum of the speeds." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${M}(${U(u)} + ${U(p)})\\)`, `A1 (2 marks) for \\(${J}mu\\)`], explanation: `The velocity of \\(P\\) changes from \\(${U(u)}\\) to \\(-${U(p)}\\), so the size of the impulse is \\(${M}(${U(u)} + ${U(p)}) = ${J}mu\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-momentum-collisions",
  subject: "ial-maths", paper: 6, topic: "momentum-and-impulse", specRefs: ["6G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "MI1: direct collision of two particles",
  ...neatly(pattern)
});
