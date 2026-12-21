// SC3: the area ½ab sin C, forwards and backwards, then the cosine rule (pattern catalogue: sine-and-cosine-rules.md).
// Spec: 1J Area of a triangle.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, sf, type Pattern } from "../../../lib/common";

/**
 * easy: area from two sides and the angle between them (degrees, 3 sf).
 * medium: given the area, sin of the angle (exact) and the obtuse angle in radians.
 * hard: given the area and that the angle is obtuse, the third side (cosine rule).
 */
type Params = { p: number; q: number; C: number; area: number };

const RAD = Math.PI / 180;

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const [p, q] = [rng.int(3, 14), rng.int(3, 14)];
    if (difficulty === "easy") return { p, q, C: rng.int(20, 160), area: 0 };
    return { p, q, C: 0, area: rng.int(4, Math.floor((p * q) / 2)) };
  },
  accept(v, difficulty) {
    if (v.p === v.q) return false;
    if (difficulty === "easy") return v.C !== 90;
    const s = (2 * v.area) / (v.p * v.q);
    return s > 0.2 && s < 0.93;
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    if (difficulty === "easy") {
      const area = 0.5 * v.p * v.q * Math.sin(v.C * RAD);
      return {
        stem: `In triangle \\(PQR\\), \\(PQ = ${v.p}\\) cm, \\(PR = ${v.q}\\) cm and angle \\(QPR = ${v.C}${deg}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the area of the triangle, in cm\\(^{2}\\) to 3 significant figures.",
            boxes: [{ id: "area", label: "Area \\(=\\)", answer: sf(area, 3), commonErrors: [{ match: sf(2 * area, 3), feedback: "Area \\(= \\frac{1}{2}ab \\sin C\\): don't forget the \\(\\frac{1}{2}\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(\\frac{1}{2} \\times ${v.p} \\times ${v.q} \\sin ${v.C}${deg}\\)`, `A1 (2 marks) for \\(${sf(area, 3).value}\\) cm\\(^{2}\\)`],
            explanation: `Area \\(= \\frac{1}{2} \\times ${v.p} \\times ${v.q} \\times \\sin ${v.C}${deg} = ${area.toFixed(4)}\\ldots = ${sf(area, 3).value}\\) cm\\(^{2}\\).`
          }
        ]
      };
    }
    const sin = Q(2 * v.area, v.p * v.q);
    const s = sin[0] / sin[1];
    const theta = Math.PI - Math.asin(s);
    const hard = difficulty === "hard";
    const sinBox = { id: "sin", label: "\\(\\sin \\theta =\\) (exact)", answer: exactQ(sin) };
    const stem = `In triangle \\(PQR\\), \\(PQ = ${v.p}\\) cm, \\(PR = ${v.q}\\) cm and angle \\(QPR = \\theta\\), where \\(\\theta\\) is obtuse. The area of the triangle is \\(${v.area}\\) cm\\(^{2}\\).`;
    const sinMs = `M1 A1 (2 marks) for \\(\\frac{1}{2} \\times ${v.p} \\times ${v.q} \\sin \\theta = ${v.area}\\), so \\(\\sin \\theta = ${fracLatex(sin[0], sin[1])}\\)`;
    const sinEx = `\\(\\frac{1}{2} \\times ${v.p} \\times ${v.q} \\sin \\theta = ${v.area}\\), so \\(\\sin \\theta = ${fracLatex(sin[0], sin[1])}\\).`;
    if (!hard) {
      const ans = sf(theta, 3);
      return {
        stem,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find \\(\\theta\\) in radians, to 3 significant figures.",
            boxes: [sinBox, { id: "t", label: "\\(\\theta =\\)", answer: ans, commonErrors: [{ match: sf(Math.asin(s), 3), feedback: "\\(\\theta\\) is obtuse: use \\(\\pi - \\sin^{-1}\\), not the calculator's acute angle." }] }],
            rule: { kind: "final", final: "t", marks: 4, method: [{ box: "sin", marks: 2 }] },
            markScheme: [sinMs, `M1 A1 (4 in all) for \\(\\theta = \\pi - ${Math.asin(s).toFixed(3)} = ${ans.value}\\)`],
            explanation: `${sinEx} The calculator gives \\(${Math.asin(s).toFixed(4)}\\ldots\\), which is acute; the obtuse angle with the same sine is \\(\\pi - ${Math.asin(s).toFixed(4)}\\ldots = ${ans.value}\\).`
          }
        ]
      };
    }
    const cos = -Math.sqrt(1 - s * s);
    const r2 = v.p * v.p + v.q * v.q - 2 * v.p * v.q * cos;
    const r = Math.sqrt(r2);
    const wrong = Math.sqrt(v.p * v.p + v.q * v.q + 2 * v.p * v.q * cos);
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the length of \\(QR\\), to 3 significant figures.",
          boxes: [sinBox, { id: "qr", label: "\\(QR =\\)", answer: sf(r, 3), commonErrors: [{ match: sf(wrong, 3), feedback: "\\(\\theta\\) is obtuse, so \\(\\cos \\theta\\) is negative." }] }],
          rule: { kind: "final", final: "qr", marks: 5, method: [{ box: "sin", marks: 2 }] },
          markScheme: [sinMs, `M1 (on the paper) for the obtuse \\(\\theta = ${(theta / RAD).toFixed(1)}${deg}\\) (or \\(\\cos \\theta = ${cos.toFixed(3)}\\))`, `M1 A1 (5 in all) for the cosine rule: \\(QR = ${sf(r, 3).value}\\) cm`],
          explanation: `${sinEx} \\(\\theta\\) is obtuse, so \\(\\theta = 180${deg} - ${(Math.asin(s) / RAD).toFixed(2)}${deg} = ${(theta / RAD).toFixed(2)}${deg}\\) and \\(\\cos \\theta = ${cos.toFixed(4)}\\). Cosine rule: \\(QR^{2} = ${v.p}^{2} + ${v.q}^{2} - 2 \\times ${v.p} \\times ${v.q} \\cos \\theta = ${r2.toFixed(3)}\\), so \\(QR = ${sf(r, 3).value}\\) cm.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-sine-cosine-area",
  subject: "ial-maths",
  paper: 1,
  topic: "sine-and-cosine-rules",
  specRefs: ["1J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SC3: the area of a triangle, forwards and backwards",
  ...pattern
});
