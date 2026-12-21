// RA2 + RA3: area and perimeter of a sector joined to a triangle (pattern catalogue: radians-arcs-and-sectors.md).
// Spec: 1K Radian measure, arc length and sector area; 1J area of a triangle, cosine rule.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";

/**
 * easy: sector OAB (angle t) and triangle OBC with a right angle at O (OC = c).
 * medium: the major sector OAB (angle 2π − t) and triangle OAB: a circle with a segment cut off.
 * hard: sector OAB and triangle OBC where AOC is a straight line, so angle BOC = π − t.
 */
type Params = { r: number; t: number; c: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    return { r: rng.int(4, 12), t: rng.int(5, difficulty === "medium" ? 25 : 20) / 10, c: difficulty === "medium" ? 0 : rng.int(3, 14) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.c !== v.r && Math.abs(v.t - Math.PI / 2) > 0.2;
    return difficulty !== "easy" || v.c !== v.r;
  },
  build(v, difficulty) {
    const { r, t, c } = v;
    const n = (x: number) => Number(x.toFixed(4));
    if (difficulty === "medium") {
      const big = 2 * Math.PI - t;
      const sector = 0.5 * r * r * big, tri = 0.5 * r * r * Math.sin(t);
      const ab = 2 * r * Math.sin(t / 2), arc = r * big;
      return {
        stem: `The points \\(A\\) and \\(B\\) lie on a circle with centre \\(O\\) and radius \\(${r}\\) cm, with angle \\(AOB = ${t}\\) radians. The shape \\(S\\) is the circle with the minor segment cut off along the chord \\(AB\\): it is made of the major sector \\(OAB\\) and the triangle \\(OAB\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the area of \\(S\\), to 3 significant figures.",
            boxes: [
              { id: "sector", label: "Area of the major sector:", answer: sf(sector, 3), commonErrors: [{ match: sf(0.5 * r * r * t, 3), feedback: "The major sector's angle is \\(2\\pi - " + t + "\\), not \\(" + t + "\\)." }] },
              { id: "tri", label: "Area of triangle \\(OAB\\):", answer: sf(tri, 3) },
              { id: "area", label: "Area of \\(S\\) (cm\\(^{2}\\)):", answer: sf(sector + tri, 3) }
            ],
            rule: { kind: "final", final: "area", marks: 4, method: [{ box: "sector", marks: 1 }, { box: "tri", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the major sector \\(\\frac{1}{2} \\times ${r}^{2} \\times (2\\pi - ${t}) = ${sf(sector, 3).value}\\)`, `M1 (1 mark) for the triangle \\(\\frac{1}{2} \\times ${r}^{2} \\sin ${t} = ${sf(tri, 3).value}\\)`, `dM1 A1 (4 in all) for the total \\(${sf(sector + tri, 3).value}\\) cm\\(^{2}\\)`],
            explanation: `The major sector has angle \\(2\\pi - ${t} = ${n(big)}\\), so its area is \\(\\frac{1}{2} \\times ${r * r} \\times ${n(big)} = ${n(sector)}\\). Triangle \\(OAB\\): \\(\\frac{1}{2} \\times ${r} \\times ${r} \\sin ${t} = ${n(tri)}\\). Total \\(= ${sf(sector + tri, 3).value}\\) cm\\(^{2}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the perimeter of \\(S\\), to 3 significant figures.",
            boxes: [
              { id: "arc", label: "Length of the major arc:", answer: sf(arc, 3) },
              { id: "ab", label: "\\(AB =\\)", answer: sf(ab, 3) },
              { id: "p", label: "Perimeter (cm):", answer: sf(arc + ab, 3), commonErrors: [{ match: sf(arc + ab + 2 * r, 3), feedback: "The radii \\(OA\\) and \\(OB\\) are inside \\(S\\), not on its edge." }] }
            ],
            rule: { kind: "final", final: "p", marks: 4, method: [{ box: "arc", marks: 1 }, { box: "ab", marks: 1 }] },
            markScheme: [`M1 (1 mark) for the major arc \\(${r}(2\\pi - ${t}) = ${sf(arc, 3).value}\\)`, `M1 (1 mark) for \\(AB\\) by the cosine rule: \\(AB^{2} = 2 \\times ${r}^{2} - 2 \\times ${r}^{2} \\cos ${t}\\), \\(AB = ${sf(ab, 3).value}\\)`, `dM1 A1 (4 in all) for \\(${sf(arc + ab, 3).value}\\) cm`],
            explanation: `Major arc \\(= ${r} \\times ${n(big)} = ${n(arc)}\\). Cosine rule: \\(AB^{2} = ${r}^{2} + ${r}^{2} - 2 \\times ${r} \\times ${r} \\cos ${t}\\), so \\(AB = ${n(ab)}\\). The edge of \\(S\\) is the major arc and the chord: \\(${sf(arc + ab, 3).value}\\) cm.`
          }
        ]
      };
    }
    const hard = difficulty === "hard";
    const phi = hard ? Math.PI - t : Math.PI / 2;
    const phiL = hard ? `\\pi - ${t}` : "\\frac{\\pi}{2}";
    const sector = 0.5 * r * r * t, tri = 0.5 * r * c * Math.sin(phi);
    const bc = Math.sqrt(r * r + c * c - 2 * r * c * Math.cos(phi));
    const arc = r * t;
    const per = arc + bc + c + (hard ? r : 0);
    // edge: arc AB, BC, then C back to A: via O along a straight line (hard: CO + OA) or CO then OA (easy: two sides).
    const edge = hard ? `the arc \\(AB\\), \\(BC\\) and the straight line \\(CA\\) (through \\(O\\))` : `the arc \\(AB\\), \\(BC\\), \\(CO\\) and \\(OA\\)`;
    const perE = arc + bc + c + r;
    const wrongBc = Math.sqrt(r * r + c * c - 2 * r * c * Math.cos(t));
    return {
      stem: hard
        ? `\\(OAB\\) is a sector of a circle with centre \\(O\\), radius \\(${r}\\) cm and angle \\(AOB = ${t}\\) radians. The point \\(C\\) is on the line \\(AO\\) extended beyond \\(O\\), with \\(OC = ${c}\\) cm. The shape \\(R\\) is made of the sector \\(OAB\\) and the triangle \\(OBC\\).`
        : `\\(OAB\\) is a sector of a circle with centre \\(O\\), radius \\(${r}\\) cm and angle \\(AOB = ${t}\\) radians. The triangle \\(OBC\\) has a right angle at \\(O\\) and \\(OC = ${c}\\) cm; it lies outside the sector. The shape \\(R\\) is made of the sector and the triangle.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the area of \\(R\\), to 3 significant figures.",
          boxes: [
            { id: "sector", label: "Area of the sector:", answer: sf(sector, 3) },
            { id: "tri", label: "Area of triangle \\(OBC\\):", answer: sf(tri, 3) },
            { id: "area", label: "Area of \\(R\\) (cm\\(^{2}\\)):", answer: sf(sector + tri, 3) }
          ],
          rule: { kind: "final", final: "area", marks: 4, method: [{ box: "sector", marks: 1 }, { box: "tri", marks: 1 }] },
          markScheme: [`M1 (1 mark) for the sector \\(\\frac{1}{2} \\times ${r}^{2} \\times ${t} = ${sf(sector, 3).value}\\)`, `M1 (1 mark) for the triangle \\(\\frac{1}{2} \\times ${r} \\times ${c}${hard ? ` \\sin(${phiL})` : ""} = ${sf(tri, 3).value}\\)`, `dM1 A1 (4 in all) for \\(${sf(sector + tri, 3).value}\\) cm\\(^{2}\\)`],
          explanation: `Sector: \\(\\frac{1}{2} \\times ${r * r} \\times ${t} = ${n(sector)}\\). ${hard ? `\\(AOC\\) is a straight line, so angle \\(BOC = \\pi - ${t}\\) and the triangle's area is \\(\\frac{1}{2} \\times ${r} \\times ${c} \\sin(\\pi - ${t}) = ${n(tri)}\\)` : `The triangle is right-angled at \\(O\\): \\(\\frac{1}{2} \\times ${r} \\times ${c} = ${n(tri)}\\)`}. Total \\(= ${sf(sector + tri, 3).value}\\) cm\\(^{2}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the perimeter of \\(R\\), to 3 significant figures.",
          boxes: [
            { id: "arc", label: "Length of the arc \\(AB\\):", answer: sf(arc, 3) },
            { id: "bc", label: "\\(BC =\\)", answer: sf(bc, 3), commonErrors: hard && Math.abs(wrongBc - bc) > 0.1 ? [{ match: sf(wrongBc, 3), feedback: "Angle \\(BOC\\) is \\(\\pi - " + t + "\\), not \\(" + t + "\\)." }] : [] },
            { id: "p", label: "Perimeter (cm):", answer: sf(hard ? per : perE, 3), commonErrors: hard ? [] : [{ match: sf(arc + bc + c, 3), feedback: "Go all the way round: arc, \\(BC\\), \\(CO\\) and \\(OA\\)." }] }
          ],
          rule: { kind: "final", final: "p", marks: 4, method: [{ box: "arc", marks: 1 }, { box: "bc", marks: 1 }] },
          markScheme: [`M1 (1 mark) for the arc \\(${r} \\times ${t} = ${sf(arc, 3).value}\\)`, `M1 (1 mark) for \\(BC = ${sf(bc, 3).value}\\) (${hard ? "cosine rule" : "Pythagoras"})`, `dM1 A1 (4 in all) for \\(${sf(hard ? per : perE, 3).value}\\) cm`],
          explanation: `Arc \\(AB = ${r} \\times ${t} = ${n(arc)}\\). ${hard ? `Cosine rule: \\(BC^{2} = ${r}^{2} + ${c}^{2} - 2 \\times ${r} \\times ${c} \\cos(\\pi - ${t})\\)` : `Pythagoras: \\(BC^{2} = ${r}^{2} + ${c}^{2}\\)`}, so \\(BC = ${n(bc)}\\). The edge of \\(R\\) is ${edge}: \\(${n(arc)} + ${n(bc)} + ${c} + ${r} = ${sf(hard ? per : perE, 3).value}\\) cm.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-radians-compound",
  subject: "ial-maths",
  paper: 1,
  topic: "radians-arcs-and-sectors",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RA2 + RA3: area and perimeter of a sector joined to a triangle",
  ...pattern
});
