// CP2: a particle on a plane joined to a hanging particle (pattern catalogue: connected-particles.md).
// Spec: 6F Connected particles, pulleys and inclined planes.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, deg, g, G_NOTE, s3, SLOPES } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a smooth table: acceleration and tension.
 * medium: a rough slope: acceleration and tension.
 * hard: a rough slope with the acceleration known: tension, μ, and the force on the pulley.
 */
type Params = { m: number; n: number; k: number; mu: number; a: number };
const two = (x: number) => Number(x.toPrecision(2));
const acc = (m: number, n: number, sin: number, cos: number, mu: number) => (g * (n - m * sin - mu * m * cos)) / (m + n);
/** The coefficient needed for acceleration a. */
const need = ({ m, n, k, a }: Params) => (n * g - (m + n) * a - m * g * SLOPES[k].sin) / (m * g * SLOPES[k].cos);

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(2, 16) / 2, n: rng.int(2, 16) / 2, k: rng.int(0, 3), mu: rng.int(2, 12) / 20, a: rng.int(4, 30) / 10 }),
  accept(v, difficulty) {
    const { m, n, k, mu } = v, s = SLOPES[k];
    if (difficulty === "easy") return m !== n && (n * g) / (m + n) < 7.5;
    if (difficulty === "medium") { const a = acc(m, n, s.sin, s.cos, mu); return a > 0.8 && a < 5; }
    const u = need(v); return u > 0.12 && u < 0.85;
  },
  build(v, difficulty) {
    const { m, n, k, mu } = v, s = SLOPES[k];
    if (difficulty === "easy") {
      const a = (n * g) / (m + n), T = m * a;
      return {
        stem: `A particle \\(A\\) of mass ${m} kg is on a smooth horizontal table. A light inextensible string joins \\(A\\) to a particle \\(B\\) of mass ${n} kg. The string passes over a small smooth pulley at the edge of the table, and \\(B\\) hangs freely below the pulley. The system is released from rest with the string tight. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the acceleration of the particles.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: byG(a), commonErrors: [{ match: { type: "number", value: g }, feedback: "\\(B\\) doesn't fall freely: the string holds it back." }] }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 (on the paper) for \\(${n}g - T = ${n}a\\)`, `B1 (on the paper) for \\(T = ${m}a\\)`, `A1 (4 marks) for \\(${s3(a)}\\) or \\(${two(a)}\\)`], explanation: `For \\(B\\): \\(${n}g - T = ${n}a\\). For \\(A\\): \\(T = ${m}a\\). Add: \\(${n}g = ${tidy(m + n)}a\\), so \\(a = ${s3(a)}\\) m s\\(^{-2}\\).` },
          { id: "b", label: "(b)", stem: "Find the tension in the string.", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T), commonErrors: [{ match: byG(n * g), feedback: "\\(B\\) accelerates downwards, so the tension is less than its weight." }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `\\(T = ${m}a = ${m} \\times ${s3(a)} = ${s3(T)}\\) N.` }
        ]
      };
    }
    const setup = `A particle \\(P\\) of mass ${m} kg is on a rough plane at an angle \\(\\alpha\\) to the horizontal, where \\(\\tan\\alpha = ${s.tan}\\). A light inextensible string joins \\(P\\) to a particle \\(Q\\) of mass ${n} kg. The string is parallel to a line of greatest slope from \\(P\\) up to a small smooth pulley at the top of the plane, and \\(Q\\) hangs freely below the pulley.`;
    if (difficulty === "medium") {
      const a = acc(m, n, s.sin, s.cos, mu), F = mu * m * g * s.cos, T = n * (g - a);
      return {
        stem: `${setup} The coefficient of friction between \\(P\\) and the plane is ${mu}. The system is released from rest with the string tight, and \\(Q\\) moves down. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the friction force on \\(P\\).", boxes: [{ id: "f", label: "Friction (N):", answer: byG(F) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(R = ${m}g \\times ${s.cosL}\\)`, `A1 (3 marks) for \\(F = ${mu}R = ${s3(F)}\\) or \\(${two(F)}\\)`], explanation: `\\(R = ${m} \\times 9.8 \\times ${s.cosL} = ${s3(m * g * s.cos)}\\) N, so \\(F = ${mu}R = ${s3(F)}\\) N. \\(P\\) moves up the plane, so the friction acts down the plane.` },
          { id: "b", label: "(b)", stem: "Find the acceleration of the particles, and the tension in the string.", boxes: [{ id: "a", label: "Acceleration (m s\\(^{-2}\\)):", answer: { ...byG(a), accuracy: { kind: "range", min: tidy(Math.min(a, two(a)) - 0.025), max: tidy(Math.max(a, two(a)) + 0.025) } } }, { id: "t", label: "Tension (N):", answer: byG(T) }], rule: { kind: "each", marks: { a: 5, t: 1 } }, markScheme: [`M1 A1 (on the paper) for \\(${n}g - T = ${n}a\\)`, `M1 A1 (on the paper) for \\(T - ${m}g \\times ${s.sinL} - F = ${m}a\\)`, `A1 (5 marks) for \\(a = ${s3(a)}\\) or \\(${two(a)}\\)`, `A1 (1 mark) for \\(T = ${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `For \\(Q\\): \\(${n}g - T = ${n}a\\). For \\(P\\), up the plane: \\(T - ${m}g \\times ${s.sinL} - ${s3(F)} = ${m}a\\). Add: \\(${s3(n * g)} - ${s3(m * g * s.sin)} - ${s3(F)} = ${tidy(m + n)}a\\), so \\(a = ${s3(a)}\\). Then \\(T = ${n}(9.8 - ${s3(a)}) = ${s3(T)}\\) N.` }
        ]
      };
    }
    const a = v.a, T = n * (g - a), u = need(v), half = (90 - deg(Math.asin(s.sin))) / 2, P = 2 * T * Math.cos((half * Math.PI) / 180);
    return {
      stem: `${setup} The system is released from rest with the string tight, and \\(Q\\) moves down with acceleration ${a} m s\\(^{-2}\\). ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the tension in the string.", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(${n}g - T = ${n} \\times ${a}\\)`, `A1 (3 marks) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `For \\(Q\\), moving down: \\(${n} \\times 9.8 - T = ${n} \\times ${a}\\), so \\(T = ${s3(T)}\\) N.` },
        { id: "b", label: "(b)", stem: "Find the coefficient of friction between \\(P\\) and the plane, to 2 significant figures.", boxes: [{ id: "f", label: "Friction (N):", answer: { ...byG(u * m * g * s.cos), accuracy: { kind: "range", min: tidy(u * m * g * s.cos - 0.012 * T - 0.02), max: tidy(u * m * g * s.cos + 0.012 * T + 0.02) } } }, { id: "u", label: "Coefficient of friction:", answer: { type: "number", value: Number(u.toPrecision(3)), accuracy: { kind: "range", min: tidy(Math.min(u, two(u)) - 0.012), max: tidy(Math.max(u, two(u)) + 0.012) } } }], rule: { kind: "final", final: "u", marks: 6, method: [{ box: "f", marks: 3 }] }, markScheme: [`M1 A1 A1 (3 marks) for \\(T - ${m}g \\times ${s.sinL} - F = ${m} \\times ${a}\\), \\(F = ${s3(u * m * g * s.cos)}\\)`, `M1 (on the paper) for \\(R = ${m}g \\times ${s.cosL} = ${s3(m * g * s.cos)}\\)`, `M1 A1 (6 in all) for \\(\\mu = \\frac{F}{R} = ${two(u)}\\)`], explanation: `For \\(P\\), up the plane: \\(${s3(T)} - ${m} \\times 9.8 \\times ${s.sinL} - F = ${m} \\times ${a}\\), so \\(F = ${s3(u * m * g * s.cos)}\\) N. \\(R = ${m} \\times 9.8 \\times ${s.cosL} = ${s3(m * g * s.cos)}\\) N. So \\(\\mu = \\frac{F}{R} = ${two(u)}\\).` },
        { id: "c", label: "(c)", stem: "Find the magnitude of the force that the string exerts on the pulley.", boxes: [{ id: "p", label: "Force (N):", answer: byG(P), commonErrors: [{ match: byG(2 * T), feedback: "The two parts of the string aren't parallel, so you can't just add the tensions." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(2T\\cos\\left(\\frac{90° - \\alpha}{2}\\right)\\)`, `A1 (3 marks) for \\(${s3(P)}\\) or \\(${two(P)}\\)`], explanation: `One part of the string pulls the pulley down the slope and the other pulls it straight down. The angle between them is \\(90° - \\alpha = ${(2 * half).toFixed(1)}°\\). The resultant is along the line half way between them: \\(2T\\cos ${half.toFixed(1)}° = ${s3(P)}\\) N.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-connected-plane",
  subject: "ial-maths", paper: 6, topic: "connected-particles", specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"], status: "draft",
  modelledOn: "CP2: particle on a plane connected to a hanging particle",
  ...neatly(pattern)
});
