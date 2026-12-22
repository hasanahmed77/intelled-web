// MO2: non-uniform rods and tilting (pattern catalogue: moments.md).
// Spec: 6J Moments and equilibrium of rods.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { neatTo, plain } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: a non-uniform rod on supports at its ends: the other reaction and the centre of mass.
 * medium: a load at one end makes it tilt: the centre of mass, then the greatest load at the other end.
 * hard: two tilting conditions: the weight and the centre of mass.
 */
type Params = { L: number; W: number; G: number; c: number; d: number; ctx: number };
const ROD = ["rod", "pole", "log", "beam"];

const pattern: Pattern<Params> = {
  pick: (rng) => { const L = rng.int(4, 12); return { L, W: 10 * rng.int(4, 40), G: rng.int(4, 44) / 4, c: rng.pick([0.5, 1, 1, 1.5, 2, 2.5, 3]), d: L - rng.pick([0.5, 1, 1, 1.5, 2, 2.5, 3, 4]), ctx: rng.int(0, 3) }; },
  accept({ L, W, G, c, d }, difficulty) {
    if (G >= L - 0.9 || G < 0.9 || G === L / 2) return false;
    if (difficulty === "easy") return neatTo((W * G) / L, 1);
    if (!(c + 0.4 < G && G + 0.4 < d && d < L)) return false;
    const P = (W * (G - c)) / c, Q = (W * (d - G)) / (L - d);
    return neatTo(P, 0) && neatTo(Q, difficulty === "medium" ? 1 : 0) && P < 900 && Q < 900;
  },
  build({ L, W, G, c, d, ctx }, difficulty) {
    const rod = ROD[ctx];
    if (difficulty === "easy") {
      const RB = tidy((W * G) / L), RA = tidy(W - RB);
      return {
        stem: `A non-uniform ${rod} \\(AB\\) has length ${L} m and weight ${W} N. It rests horizontally on supports at \\(A\\) and \\(B\\). The reaction of the support at \\(A\\) is ${RA} N.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the reaction of the support at \\(B\\).", boxes: [{ id: "r", label: "Reaction (N):", answer: plain(RB) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${W} - ${RA} = ${RB}\\)`], explanation: `The two reactions together balance the weight: \\(${W} - ${RA} = ${RB}\\) N.` },
          { id: "b", label: "(b)", stem: `How far from \\(A\\) is the centre of mass of the ${rod}?`, boxes: [{ id: "g", label: "Distance (m):", answer: plain(G), commonErrors: [{ match: plain(L - G), feedback: "That is the distance from \\(B\\). Take moments about \\(A\\)." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for moments about \\(A\\): \\(${W}d = ${RB} \\times ${L}\\)`, `A1 (3 marks) for \\(${G}\\)`], explanation: `Moments about \\(A\\): \\(${W}d = ${RB} \\times ${L}\\), so \\(d = ${G}\\). It isn't at the middle, because the ${rod} isn't uniform.` }
        ]
      };
    }
    const P = tidy((W * (G - c)) / c), Q = tidy((W * (d - G)) / (L - d));
    if (difficulty === "medium") {
      return {
        stem: `A non-uniform ${rod} \\(AB\\) has length ${L} m and weight ${W} N. It rests horizontally on supports at \\(C\\) and \\(D\\), where \\(AC = ${c}\\) m and \\(AD = ${d}\\) m. When a load of ${P} N hangs from \\(A\\), the ${rod} is on the verge of turning about \\(C\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `How far from \\(A\\) is the centre of mass of the ${rod}?`, boxes: [{ id: "g", label: "Distance (m):", answer: plain(G), commonErrors: [{ match: plain(G - c), feedback: `That is the distance from \\(C\\). Add the ${c} m from \\(A\\) to \\(C\\).` }] }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 (on the paper) for a reaction of \\(0\\) at \\(D\\)`, `M1 A1 (on the paper) for moments about \\(C\\): \\(${P} \\times ${c} = ${W}(d - ${c})\\)`, `A1 (4 marks) for \\(${G}\\)`], explanation: `When it is about to tilt about \\(C\\), the reaction at \\(D\\) is \\(0\\). Moments about \\(C\\): \\(${P} \\times ${c} = ${W}(d - ${c})\\), so \\(d - ${c} = ${tidy(G - c)}\\) and \\(d = ${G}\\).` },
          { id: "b", label: "(b)", stem: `The load at \\(A\\) is taken away. Find the greatest load that can hang from \\(B\\) before the ${rod} tilts.`, boxes: [{ id: "q", label: "Load (N):", answer: plain(Q) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for moments about \\(D\\): \\(${W} \\times ${tidy(d - G)} = Q \\times ${tidy(L - d)}\\)`, `A1 (3 marks) for \\(${Q}\\)`], explanation: `Now it would tilt about \\(D\\), so the reaction at \\(C\\) is \\(0\\). The centre of mass is \\(${d} - ${G} = ${tidy(d - G)}\\) m from \\(D\\), and \\(B\\) is \\(${tidy(L - d)}\\) m from \\(D\\): \\(${W} \\times ${tidy(d - G)} = ${tidy(L - d)}Q\\), so \\(Q = ${Q}\\) N.` }
        ]
      };
    }
    return {
      stem: `A non-uniform ${rod} \\(AB\\) has length ${L} m and weight \\(W\\) N. Its centre of mass is \\(d\\) m from \\(A\\). It rests horizontally on supports at \\(C\\) and \\(D\\), where \\(AC = ${c}\\) m and \\(AD = ${d}\\) m. A load of ${P} N at \\(A\\) puts it on the verge of turning about \\(C\\). Instead, a load of ${Q} N at \\(B\\) puts it on the verge of turning about \\(D\\).`,
      parts: [{
        id: "a", label: "", stem: "Find the values of \\(W\\) and \\(d\\).", boxes: [{ id: "p", label: `Moment of the load at \\(A\\) about \\(C\\) (N m):`, answer: plain(P * c) }, { id: "q", label: `Moment of the load at \\(B\\) about \\(D\\) (N m):`, answer: plain(Q * (L - d)) }, { id: "w", label: "\\(W =\\)", answer: plain(W) }, { id: "d", label: "\\(d =\\)", answer: plain(G) }], rule: { kind: "each", marks: { p: 1, q: 1, w: 3, d: 2 } }, markScheme: [`M1 (1 mark) for \\(${P} \\times ${c} = ${tidy(P * c)}\\)`, `M1 (1 mark) for \\(${Q} \\times ${tidy(L - d)} = ${tidy(Q * (L - d))}\\)`, `A1 M1 A1 (3 marks) for \\(W(d - ${c}) = ${tidy(P * c)}\\) and \\(W(${d} - d) = ${tidy(Q * (L - d))}\\), giving \\(W = ${W}\\)`, `M1 A1 (2 marks) for \\(d = ${G}\\)`],
        explanation: `About \\(C\\), with no reaction at \\(D\\): \\(W(d - ${c}) = ${P} \\times ${c} = ${tidy(P * c)}\\). About \\(D\\), with no reaction at \\(C\\): \\(W(${d} - d) = ${Q} \\times ${tidy(L - d)} = ${tidy(Q * (L - d))}\\). Add the equations: \\(${tidy(d - c)}W = ${tidy(P * c + Q * (L - d))}\\), so \\(W = ${W}\\). Then \\(d - ${c} = ${tidy(G - c)}\\), so \\(d = ${G}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-moments-tilting",
  subject: "ial-maths", paper: 6, topic: "moments", specRefs: ["6J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "MO2: non-uniform rods and tilting",
  ...neatly(pattern)
});
