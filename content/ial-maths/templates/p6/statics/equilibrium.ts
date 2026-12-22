// ST1: equilibrium of forces at a point (pattern catalogue: statics.md).
// Spec: 6I Statics: resolving forces, equilibrium and limiting friction.
import { defineTemplate } from "@/features/content/template";
import { dp, type Pattern } from "../../../lib/common";
import { about, byG, deg, g, G_NOTE, rad, s3, SLOPES } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";
import { safe1dp } from "../../../lib/trig";

/**
 * easy: a particle on a string, held to one side by a horizontal force.
 * medium: a particle held by two strings at different angles.
 * hard: the size and direction of a third force that balances two others.
 */
type Params = { m: number; k: number; al: number; be: number; P: number; Q: number; phi: number; ctx: number };
const HANG = ["lamp", "plant pot", "sign", "bird feeder", "small speaker"], two = (x: number) => Number(x.toPrecision(2));

const third = ({ P, Q, phi }: Params) => ({ X: Math.sqrt(P * P + Q * Q + 2 * P * Q * Math.cos(rad(phi))), psi: deg(Math.atan2(Q * Math.sin(rad(phi)), P + Q * Math.cos(rad(phi)))) });
const pattern: Pattern<Params> = {
  pick: (rng) => ({ m: rng.int(2, 40) / 4, k: rng.int(0, 3), al: 5 * rng.int(4, 14), be: 5 * rng.int(4, 14), P: rng.int(4, 30), Q: rng.int(4, 30), phi: 5 * rng.int(6, 30), ctx: rng.int(0, 4) }),
  accept(v, difficulty) {
    if (difficulty === "easy") return true;
    if (difficulty === "medium") return v.al !== v.be && v.al + v.be >= 50 && v.al + v.be <= 130;
    const { X, psi } = third(v);
    return v.P !== v.Q && v.phi !== 90 && X > 3 && safe1dp([psi]) && Math.abs(psi - 90) > 2 && Math.abs(180 - 2 * psi) > 2;
  },
  build(v, difficulty) {
    const { m, k, al, be, P, Q, phi, ctx } = v, W = tidy(m * g);
    if (difficulty === "easy") {
      const s = SLOPES[k], T = W / s.cos, H = (W * s.sin) / s.cos;
      return {
        stem: `A particle of mass ${m} kg hangs from a fixed point by a light string. A horizontal force of size \\(P\\) N holds it at rest, with the string at an angle \\(\\alpha\\) to the vertical, where \\(\\tan\\alpha = ${s.tan}\\). ${G_NOTE}`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the tension in the string.", boxes: [{ id: "t", label: "Tension (N):", answer: byG(T), commonErrors: [{ match: byG(W * s.cos), feedback: "The vertical part of the tension balances the weight, so \\(T\\cos\\alpha = mg\\)." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(T \\times ${s.cosL} = ${m} \\times 9.8\\)`, `A1 (3 marks) for \\(${s3(T)}\\) or \\(${two(T)}\\)`], explanation: `Vertically: \\(T\\cos\\alpha = mg\\), with \\(\\cos\\alpha = ${s.cosL}\\). So \\(T = ${W} \\div ${s.cosL} = ${s3(T)}\\) N.` },
          { id: "b", label: "(b)", stem: "Find the value of \\(P\\).", boxes: [{ id: "p", label: "\\(P =\\)", answer: byG(H) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(P = T \\times ${s.sinL}\\)`, `A1 (2 marks) for \\(${s3(H)}\\) or \\(${two(H)}\\)`], explanation: `Horizontally: \\(P = T\\sin\\alpha = ${s3(T)} \\times ${s.sinL} = ${s3(H)}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const D = Math.sin(rad(al + be)), T1 = (W * Math.cos(rad(be))) / D, T2 = (W * Math.cos(rad(al))) / D;
      return {
        stem: `A ${HANG[ctx]} of mass ${m} kg hangs at rest from two light strings, which are fixed to a horizontal ceiling. The ${HANG[ctx]} is modelled as a particle. The first string is at ${al}° to the horizontal and the second string, on the other side, is at ${be}° to the horizontal. ${G_NOTE}`,
        parts: [{
          id: "a", label: "", stem: "Find the tension in each string.", boxes: [{ id: "p", label: "First string (N):", answer: byG(T1) }, { id: "q", label: "Second string (N):", answer: byG(T2) }], rule: { kind: "each", marks: { p: 5, q: 2 } }, markScheme: [`M1 A1 (on the paper) for \\(T_{1}\\cos ${al}° = T_{2}\\cos ${be}°\\)`, `M1 A1 (on the paper) for \\(T_{1}\\sin ${al}° + T_{2}\\sin ${be}° = ${W}\\)`, `A1 (5 marks) for \\(T_{1} = ${s3(T1)}\\) or \\(${two(T1)}\\)`, `M1 A1 (2 marks) for \\(T_{2} = ${s3(T2)}\\) or \\(${two(T2)}\\)`],
          explanation: `Horizontally: \\(T_{1}\\cos ${al}° = T_{2}\\cos ${be}°\\). Vertically: \\(T_{1}\\sin ${al}° + T_{2}\\sin ${be}° = ${W}\\). From the first, \\(T_{2} = \\frac{T_{1}\\cos ${al}°}{\\cos ${be}°}\\). Put this in the second: \\(T_{1} = ${s3(T1)}\\) N, and then \\(T_{2} = ${s3(T2)}\\) N.`
        }]
      };
    }
    const { X, psi } = third(v), c = tidy(Number((Q * Math.cos(rad(phi))).toPrecision(4))), s = Number((Q * Math.sin(rad(phi))).toPrecision(4)), along = Number((P + Q * Math.cos(rad(phi))).toPrecision(4));
    return {
      stem: `Three horizontal forces act on a particle, and it is at rest on a smooth horizontal table. The first force is ${P} N. The second force is ${Q} N, and the angle between the first two forces is ${phi}°. The third force is \\(\\mathbf{X}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the magnitude of \\(\\mathbf{X}\\), to 3 significant figures.", boxes: [{ id: "x", label: "Magnitude (N):", answer: about(X) }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 (on the paper) for the parts \\(${P} + ${Q}\\cos ${phi}° = ${along}\\) and \\(${Q}\\sin ${phi}° = ${s}\\)`, `M1 A1 (4 marks) for the magnitude, \\(${s3(X)}\\)`], explanation: `\\(\\mathbf{X}\\) balances the resultant of the other two. Along the first force the resultant has the part \\(${P} + ${Q}\\cos ${phi}° = ${P} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${along}\\), and at right angles \\(${Q}\\sin ${phi}° = ${s}\\). So \\(X = \\sqrt{${Math.abs(along)}^{2} + ${s}^{2}} = ${s3(X)}\\).` },
        { id: "b", label: "(b)", stem: "Find the angle between \\(\\mathbf{X}\\) and the first force, in degrees to 1 decimal place. Give the angle that is less than 180°.", boxes: [{ id: "r", label: "Angle between the first force and the resultant of the first two (degrees):", answer: dp(psi, 1) }, { id: "t", label: "Angle between \\(\\mathbf{X}\\) and the first force (degrees):", answer: dp(180 - psi, 1), commonErrors: [{ match: dp(psi, 1), feedback: "\\(\\mathbf{X}\\) is opposite to the resultant of the other two, so subtract from \\(180°\\)." }] }], rule: { kind: "final", final: "t", marks: 3, method: [{ box: "r", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for \\(${psi.toFixed(1)}°\\)`, `A1 (3 in all) for \\(180° - ${psi.toFixed(1)}° = ${(180 - psi).toFixed(1)}°\\)`], explanation: `The resultant of the first two forces is at \\(${psi.toFixed(1)}°\\) to the first force${along < 0 ? " (more than 90°, because its part along the first force is negative)" : `, because \\(\\tan^{-1}\\frac{${s}}{${along}} = ${psi.toFixed(1)}°\\)`}. \\(\\mathbf{X}\\) acts in the opposite direction, so the angle is \\(180° - ${psi.toFixed(1)}° = ${(180 - psi).toFixed(1)}°\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-statics-equilibrium",
  subject: "ial-maths", paper: 6, topic: "statics", specRefs: ["6I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "ST1: equilibrium of concurrent forces",
  ...neatly(pattern)
});
