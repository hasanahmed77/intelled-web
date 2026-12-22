// MI2: impulse with a surface (pattern catalogue: momentum-and-impulse.md).
// Spec: 6G Momentum, impulse and conservation of momentum.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { byG, g, G_NOTE, neatTo, plain, s3 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a ball rebounds from a wall: the impulse and the average force.
 * medium: a ball is dropped and bounces to a known height: speeds, then the impulse.
 * hard: the impulse from the ground is given: speed after the bounce, and the height reached.
 */
type Params = { m: number; u: number; v: number; h: number; r: number; J: number; t: number; ctx: number };
const BALL = ["ball", "rubber ball", "small ball", "toy ball"], two = (x: number) => Number(x.toPrecision(2));

const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(1, 16) / 20, u: rng.int(4, 24), v: rng.int(2, 20), h: rng.int(8, 50) / 10, r: rng.int(4, 36) / 10, J: rng.int(4, 80) / 10, t: rng.pick([0.02, 0.04, 0.05, 0.1]), ctx: rng.int(0, 3) }),
  accept({ m, u, v, h, r, J, t }, difficulty) {
    if (difficulty === "easy") return v < u && neatTo((m * (u + v)) / t, 1);
    if (difficulty === "medium") return r < 0.85 * h && r > 0.3 * h;
    const s = Math.sqrt(2 * g * h), w = J / m - s;
    return w > 0.35 * s && w < 0.92 * s;
  },
  build({ m, u, v, h, r, J, t, ctx }, difficulty) {
    const b = BALL[ctx];
    if (difficulty === "easy") {
      const I = tidy(m * (u + v));
      return {
        stem: `A ${b} of mass ${m} kg moves horizontally and hits a vertical wall at right angles with speed ${u} m s\\(^{-1}\\). It bounces straight back with speed ${v} m s\\(^{-1}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the size of the impulse of the wall on it.", boxes: [{ id: "i", label: "Impulse (N s):", answer: plain(I), commonErrors: [{ match: plain(m * (u - v)), feedback: "It comes back in the opposite direction, so its velocity changes sign. Add the two speeds." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${m}(${v} - (-${u}))\\)`, `A1 (2 marks) for \\(${I}\\)`], explanation: `Take the direction away from the wall as positive. The velocity changes from \\(-${u}\\) to \\(${v}\\), so the impulse is \\(${m}(${v} + ${u}) = ${I}\\) N s.` },
          { id: "b", label: "(b)", stem: `It touches the wall for ${t} seconds. The force of the wall is modelled as constant. Find this force.`, boxes: [{ id: "f", label: "Force (N):", answer: plain(I / t) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(\\frac{${I}}{${t}} = ${tidy(I / t)}\\)`], explanation: `Impulse \\(= Ft\\), so \\(F = \\frac{${I}}{${t}} = ${tidy(I / t)}\\) N.` }
        ]
      };
    }
    const s = Math.sqrt(2 * g * h);
    if (difficulty === "medium") {
      const w = Math.sqrt(2 * g * r), I = m * (s + w);
      return {
        stem: `A ${b} of mass ${m} kg falls from rest at a height of ${h} m above horizontal ground. After it bounces, it rises to a greatest height of ${r} m. Ignore air resistance. ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find its speed just before it hits the ground and just after it leaves the ground.", boxes: [{ id: "u", label: "Speed before (m s\\(^{-1}\\)):", answer: byG(s) }, { id: "v", label: "Speed after (m s\\(^{-1}\\)):", answer: byG(w) }], rule: { kind: "each", marks: { u: 2, v: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(\\sqrt{2 \\times 9.8 \\times ${h}} = ${s3(s)}\\) or \\(${two(s)}\\)`, `M1 A1 (2 marks) for \\(\\sqrt{2 \\times 9.8 \\times ${r}} = ${s3(w)}\\) or \\(${two(w)}\\)`], explanation: `Going down: \\(v^{2} = 0 + 2 \\times 9.8 \\times ${h}\\), so \\(v = ${s3(s)}\\). Going up: \\(0 = u^{2} - 2 \\times 9.8 \\times ${r}\\), so \\(u = ${s3(w)}\\).` },
          { id: "b", label: "(b)", stem: "Find the size of the impulse of the ground on it.", boxes: [{ id: "i", label: "Impulse (N s):", answer: byG(I), commonErrors: [{ match: byG(m * (s - w)), feedback: "The velocity changes direction, so add the two speeds." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${m}(${s3(w)} + ${s3(s)})\\)`, `A1 (2 marks) for \\(${s3(I)}\\) or \\(${two(I)}\\)`], explanation: `Take up as positive. The velocity changes from \\(-${s3(s)}\\) to \\(${s3(w)}\\), so the impulse is \\(${m}(${s3(w)} + ${s3(s)}) = ${s3(I)}\\) N s.` }
        ]
      };
    }
    const w = J / m - s, H = (w * w) / (2 * g), T = s / g + (2 * w) / g, wide = (x: number, e: number) => ({ type: "number" as const, value: Number(x.toPrecision(3)), accuracy: { kind: "range" as const, min: tidy(Math.min(x, two(x)) - e), max: tidy(Math.max(x, two(x)) + e) } });
    return {
      stem: `A ${b} of mass ${m} kg falls from rest at a height of ${h} m above horizontal ground. When it hits the ground, the ground gives it an upward impulse of ${J} N s. Ignore air resistance. ${G_NOTE}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find its speed just before it hits the ground.", boxes: [{ id: "u", label: "Speed (m s\\(^{-1}\\)):", answer: byG(s) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\sqrt{2 \\times 9.8 \\times ${h}}\\)`, `A1 (2 marks) for \\(${s3(s)}\\) or \\(${two(s)}\\)`], explanation: `\\(v^{2} = 0 + 2 \\times 9.8 \\times ${h}\\), so \\(v = ${s3(s)}\\) m s\\(^{-1}\\).` },
        { id: "b", label: "(b)", stem: "Find the greatest height that it reaches after this bounce.", boxes: [{ id: "v", label: "Speed after the bounce (m s\\(^{-1}\\)):", answer: wide(w, 0.06) }, { id: "h", label: "Height (m):", answer: wide(H, 0.02 * H + (0.12 * w) / g) }], rule: { kind: "final", final: "h", marks: 5, method: [{ box: "v", marks: 3 }] }, markScheme: [`M1 A1 A1 (3 marks) for \\(${J} = ${m}(v + ${s3(s)})\\), \\(v = ${s3(w)}\\)`, `M1 A1 (5 in all) for \\(\\frac{v^{2}}{2 \\times 9.8} = ${s3(H)}\\) or \\(${two(H)}\\)`], explanation: `Take up as positive: \\(${J} = ${m}(v - (-${s3(s)}))\\), so \\(v = ${s3(w)}\\). Then \\(0 = v^{2} - 2 \\times 9.8h\\) gives \\(h = ${s3(H)}\\) m.` },
        { id: "c", label: "(c)", stem: "Find the time from when it starts to fall until it hits the ground for the second time. Ignore the time it touches the ground.", boxes: [{ id: "t", label: "Time (s):", answer: wide(T, 0.03) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for the time to fall, \\(\\frac{${s3(s)}}{9.8} = ${s3(s / g)}\\)`, `M1 A1 (3 marks) for adding \\(\\frac{2 \\times ${s3(w)}}{9.8}\\) to get \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `The fall takes \\(\\frac{${s3(s)}}{9.8} = ${s3(s / g)}\\) s. Going up and coming back takes \\(\\frac{2 \\times ${s3(w)}}{9.8} = ${s3((2 * w) / g)}\\) s. The total is \\(${s3(T)}\\) s.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-momentum-rebound",
  subject: "ial-maths", paper: 6, topic: "momentum-and-impulse", specRefs: ["6G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "MI2: impulse with a surface",
  ...neatly(pattern)
});
