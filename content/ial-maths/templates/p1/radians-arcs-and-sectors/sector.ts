// RA1: a sector's arc, area, radius or angle, in radians (pattern catalogue: radians-arcs-and-sectors.md).
// RA4 (equations from area and perimeter) is in simultaneous-equations/sector.ts.
// Spec: 1K Radian measure, arc length and sector area.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, sf, type Pattern } from "../../../lib/common";

/** easy: arc length and area from r and θ. medium: the radius from the area and θ. hard: θ from the perimeter and r (exact), then the area. */
type Params = { r: number; t: number; area: number; P: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { r: rng.int(3, 15), t: rng.int(4, 28) / 10, area: 0, P: 0 };
    if (difficulty === "medium") return { r: 0, t: rng.int(4, 25) / 10, area: rng.int(10, 120), P: 0 };
    const r = rng.int(3, 12);
    return { r, t: 0, area: 0, P: 2 * r + rng.int(2, 5 * r) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const t = (v.P - 2 * v.r) / v.r;
      return t > 0.3 && t < 2 * Math.PI - 0.3 && Math.abs(t - 1) > 0.01 && (v.P - 2 * v.r) % v.r !== 0;
    }
    return true;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const s = v.r * v.t, A = 0.5 * v.r * v.r * v.t;
      const degArc = (v.r * v.t * 180) / Math.PI;
      return {
        stem: `A sector \\(OAB\\) of a circle with centre \\(O\\) has radius \\(${v.r}\\) cm. Angle \\(AOB = ${v.t}\\) radians.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the length of the arc \\(AB\\) and the area of the sector, each to 3 significant figures.",
            boxes: [
              { id: "s", label: "Arc \\(AB\\) (cm):", answer: sf(s, 3), commonErrors: [{ match: sf(degArc, 3), feedback: "The angle is already in radians: arc \\(= r\\theta\\) needs no conversion." }] },
              { id: "area", label: "Area (cm\\(^{2}\\)):", answer: sf(A, 3), commonErrors: [{ match: sf(v.r * v.r * v.t, 3), feedback: "Sector area is \\(\\frac{1}{2}r^{2}\\theta\\)." }] }
            ],
            rule: { kind: "each", marks: { s: 2, area: 2 } },
            markScheme: [`M1 A1 (2 marks) for arc \\(= ${v.r} \\times ${v.t} = ${sf(s, 3).value}\\) cm`, `M1 A1 (2 marks) for area \\(= \\frac{1}{2} \\times ${v.r}^{2} \\times ${v.t} = ${sf(A, 3).value}\\) cm\\(^{2}\\)`],
            explanation: `With \\(\\theta\\) in radians, arc \\(= r\\theta = ${v.r} \\times ${v.t} = ${Number(s.toFixed(4))}\\) and area \\(= \\frac{1}{2}r^{2}\\theta = \\frac{1}{2} \\times ${v.r * v.r} \\times ${v.t} = ${Number(A.toFixed(4))}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const r2 = (2 * v.area) / v.t, r = Math.sqrt(r2);
      return {
        stem: `A sector of a circle has angle \\(${v.t}\\) radians and area \\(${v.area}\\) cm\\(^{2}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the radius of the circle, to 3 significant figures, and then the perimeter of the sector.",
            boxes: [
              { id: "r", label: "Radius (cm):", answer: sf(r, 3), commonErrors: [{ match: sf(r2, 3), feedback: "That is \\(r^{2}\\): take the square root." }] },
              { id: "p", label: "Perimeter (cm):", answer: sf(r * (2 + v.t), 3), commonErrors: [{ match: sf(r * v.t, 3), feedback: "The perimeter includes the two radii as well as the arc." }] }
            ],
            rule: { kind: "each", marks: { r: 2, p: 2 } },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{1}{2}r^{2} \\times ${v.t} = ${v.area}\\), \\(r = ${sf(r, 3).value}\\)`, `M1 A1 (2 marks) for \\(2r + r\\theta = ${sf(r * (2 + v.t), 3).value}\\) cm`],
            explanation: `\\(\\frac{1}{2}r^{2} \\times ${v.t} = ${v.area}\\), so \\(r^{2} = ${Number(r2.toFixed(4))}\\) and \\(r = ${r.toFixed(4)}\\ldots = ${sf(r, 3).value}\\). Perimeter \\(= 2r + r\\theta = r(2 + ${v.t}) = ${sf(r * (2 + v.t), 3).value}\\) cm.`
          }
        ]
      };
    }
    const t = Q(v.P - 2 * v.r, v.r);
    const A = Q(v.r * (v.P - 2 * v.r), 2);
    return {
      stem: `A sector of a circle has radius \\(${v.r}\\) cm and angle \\(\\theta\\) radians. Its perimeter is \\(${v.P}\\) cm.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the exact value of \\(\\theta\\).",
          boxes: [{ id: "t", label: "\\(\\theta =\\)", answer: exactQ(t), commonErrors: [{ match: exactQ(Q(v.P, v.r)), feedback: "The perimeter is the arc plus two radii: \\(2r + r\\theta\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(2 \\times ${v.r} + ${v.r}\\theta = ${v.P}\\)`, `A1 (2 marks) for \\(\\theta = ${fracLatex(t[0], t[1])}\\)`],
          explanation: `Perimeter \\(= 2r + r\\theta\\): \\(${2 * v.r} + ${v.r}\\theta = ${v.P}\\), so \\(\\theta = ${t[1] === v.r ? "" : `\\frac{${v.P - 2 * v.r}}{${v.r}} = `}${fracLatex(t[0], t[1])}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact area of the sector.",
          boxes: [{ id: "area", label: "Area (cm\\(^{2}\\)):", answer: exactQ(A), ft: { kind: "expression", value: `${v.r * v.r}*t/2`, inputs: { t: "a/t" } } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 ft (2 marks) for \\(\\frac{1}{2} \\times ${v.r}^{2} \\times ${fracLatex(t[0], t[1])} = ${fracLatex(A[0], A[1])}\\)`],
          explanation: `Area \\(= \\frac{1}{2}r^{2}\\theta = \\frac{1}{2} \\times ${v.r * v.r} \\times ${fracLatex(t[0], t[1])} = ${fracLatex(A[0], A[1])}\\) cm\\(^{2}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-radians-sector",
  subject: "ial-maths",
  paper: 1,
  topic: "radians-arcs-and-sectors",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RA1: a sector's arc, area, radius or angle",
  ...pattern
});
