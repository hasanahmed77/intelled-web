// AP3: angles with parallel lines and isosceles triangles (pattern catalogue: angles-and-polygons.md).
// The figure is built from coordinates, so the drawing matches the numbers.
// Easy: a transversal crosses two parallel lines; one angle is given, find x (B2: corresponding,
// alternate or co-interior).
// Medium: P on one line, Q and R on the other, PQ = PR; an angle between the top line and PQ is
// given: find angle QPR (M1 alternate angle, A1).
// Hard: ABC ∥ DEF, triangle BGE with EG = BG, EGH straight; angles DEB and BGH given: find angle CBG
// (M1 angle CBE, M1 angle GBE, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; pick: number; flip: number };

const rad = (d: number) => (d * Math.PI) / 180;
const dirPt = (from: Vec, deg: number, len: number): Vec => [from[0] + len * Math.cos(rad(deg)), from[1] + len * Math.sin(rad(deg))];
/** Where the ray from `from` at `deg` degrees meets the horizontal line y = h. */
const toY = (from: Vec, deg: number, h: number): Vec => {
  const t = (h - from[1]) / Math.sin(rad(deg));
  return [from[0] + t * Math.cos(rad(deg)), h];
};

const RELATIONS = [
  { name: "corresponding", equal: true, reason: "Corresponding angles are equal." },
  { name: "alternate", equal: true, reason: "Alternate angles are equal." },
  { name: "co-interior", equal: false, reason: "Co-interior angles add up to \\(180^{\\circ}\\)." }
] as const;

export default defineTemplate<Params>({
  id: "mb1-angles-and-polygons-parallel",
  subject: "maths-b",
  paper: 1,
  topic: "angles-and-polygons",
  specRefs: ["6A", "6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP3: angles on parallel lines and in isosceles triangles, worked out in steps",
  pick: (rng) => ({ a: rng.int(35, 145), b: rng.int(30, 140), pick: rng.int(0, 2), flip: rng.int(0, 1) }),
  accept: ({ a, b }, difficulty) => {
    if (difficulty === "easy") return a !== 90 && Math.abs(a - 90) >= 12;
    if (difficulty === "medium") return a >= 40 && a <= 80;
    // hard: a = angle DEB (obtuse), b = angle BGH (even, so b/2 is whole); G above DEF needs 180 − a > b/2
    return a >= 100 && a <= 135 && b % 2 === 0 && b >= 50 && 180 - a > b / 2 + 8;
  },
  build: ({ a, b, pick, flip }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Parameters<typeof renderFigure>[0];
    let alt: string;
    if (difficulty === "easy") {
      // transversal through P (top, y = 4) and Q (bottom, y = 0) leaning at a° to the bottom line
      const Q: Vec = [4, 0];
      const P = toY(Q, a, 4);
      const rel = RELATIONS[pick];
      // given angle at P: between PB (right) and PQ (down); asked angle at Q depends on the relation
      const asked = rel.name === "corresponding" ? { at: "Q", from: "D", to: "S" } : rel.name === "alternate" ? { at: "Q", from: "C", to: "P" } : { at: "Q", from: "D", to: "P" };
      // the given angle: angle BPQ = 180 − a (P's right ray and the ray down to Q)
      const given = 180 - a;
      const x = rel.equal ? given : 180 - given;
      figure = {
        points: { A: [-1, 4], B: [10, 4], C: [-1, 0], D: [10, 0], P, Q, R: dirPt(P, a, 2), S: dirPt(Q, a + 180, 2) },
        segments: [{ from: "A", to: "B" }, { from: "C", to: "D" }, { from: "R", to: "S" }],
        angles: [{ at: "P", from: "B", to: "Q", text: `${given}°` }, { ...asked, text: "x" }]
      };
      alt = `Parallel horizontal lines AB (top) and CD (bottom) crossed by the line RS at P and Q. Angle BPQ is marked ${given} degrees; an angle at Q is marked x.`;
      stem = `\\(AB\\) is parallel to \\(CD\\). The straight line \\(RS\\) crosses \\(AB\\) at \\(P\\) and \\(CD\\) at \\(Q\\).\nAngle \\(BPQ = ${given}^{\\circ}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the size of the angle marked \\(x\\)",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: x }, commonErrors: rel.equal ? [{ match: { type: "number", value: 180 - x }, feedback: rel.reason }] : [{ match: { type: "number", value: given }, feedback: rel.reason }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`B2 for ${x} (B1 for a correct reason: ${rel.name} angles)`],
        explanation: `${rel.reason}\n\\(x = ${rel.equal ? given : `180 - ${given}`}${rel.equal ? "" : ` = ${x}`}^{\\circ}\\)`
      });
    } else if (difficulty === "medium") {
      // P on the top line (y = 4); Q, R on the bottom line with PQ = PR; angle APQ = a = angle PQR
      const P: Vec = [5, 4];
      const half = 4 / Math.tan(rad(a));
      const Q: Vec = [5 - half, 0];
      const R: Vec = [5 + half, 0];
      const apex = 180 - 2 * a;
      figure = {
        points: { A: [-1, 4], B: [11, 4], C: [-1, 0], D: [11, 0], P, Q, R },
        segments: [{ from: "A", to: "B" }, { from: "C", to: "D" }],
        polygons: [["P", "Q", "R"]],
        angles: flip ? [{ at: "P", from: "A", to: "Q", text: `${a}°` }, { at: "P", from: "Q", to: "R", text: "y" }] : [{ at: "P", from: "B", to: "R", text: `${a}°` }, { at: "P", from: "Q", to: "R", text: "y" }]
      };
      const [given, side] = flip ? ["APQ", "PQR"] : ["BPR", "PRQ"];
      if (pick === 2) {
        const out = flip ? "APQ" : "BPR";
        figure.angles = [{ at: "P", from: "Q", to: "R", text: `${apex}°` }, flip ? { at: "P", from: "A", to: "Q", text: "z" } : { at: "P", from: "B", to: "R", text: "z" }];
        alt = `Parallel horizontal lines AB (top) and CD (bottom). Triangle PQR has P on AB and Q, R on CD. Angle QPR is marked ${apex} degrees and angle ${out} is marked z.`;
        stem = `\\(AB\\) is parallel to \\(CD\\). \\(P\\) is a point on \\(AB\\), and \\(Q\\) and \\(R\\) are points on \\(CD\\).\n\\(PQ = PR\\) and angle \\(QPR = ${apex}^{\\circ}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: `Find the size of angle \\(${out}\\), marked \\(z\\). Show your working.`,
          boxes: [
            { id: "base", label: `Working: angle \\(${side}\\)`, answer: { type: "number", value: a } },
            { id: "z", label: "\\(z =\\)", answer: { type: "number", value: a } }
          ],
          rule: { kind: "final", final: "z", marks: 3, method: [{ box: "base", marks: 2 }] },
          markScheme: [`M1 for \\(180 - ${apex}\\) shared between the two equal base angles (isosceles triangle)`, `M1 for angle \\(${side} = ${a}^{\\circ}\\)`, `A1 for ${a} (alternate angles)`],
          explanation: `Triangle \\(PQR\\) is isosceles, so angle \\(${side} = \\frac{180 - ${apex}}{2} = ${a}^{\\circ}\\)\n\\(z = ${a}^{\\circ}\\) (alternate angles)`
        });
        return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
      }
      alt = `Parallel horizontal lines AB (top) and CD (bottom). Triangle PQR has P on AB and Q, R on CD. Angle ${given} is marked ${a} degrees and angle QPR is marked y.`;
      stem = `\\(AB\\) is parallel to \\(CD\\). \\(P\\) is a point on \\(AB\\), and \\(Q\\) and \\(R\\) are points on \\(CD\\).\n\\(PQ = PR\\) and angle \\(${given} = ${a}^{\\circ}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the size of angle \\(QPR\\), marked \\(y\\). Show your working.",
        boxes: [
          { id: "base", label: `Working: angle \\(${side}\\)`, answer: { type: "number", value: a } },
          { id: "y", label: "\\(y =\\)", answer: { type: "number", value: apex } }
        ],
        rule: { kind: "final", final: "y", marks: 3, method: [{ box: "base", marks: 1 }] },
        markScheme: [`M1 for angle \\(${side} = ${a}^{\\circ}\\) (alternate angles)`, `M1 for both base angles ${a}° (isosceles triangle)`, `A1 for ${apex}`],
        explanation: `Angle \\(${side} = ${a}^{\\circ}\\) (alternate angles).\nTriangle \\(PQR\\) is isosceles, so both base angles are \\(${a}^{\\circ}\\).\n\\(y = 180 - 2 \\times ${a} = ${apex}^{\\circ}\\) (angles in a triangle)`
      });
    } else {
      // E = (0, 0) on DEF (y = 0); B on ABC (y = h). Angle DEB = a, so EB leans at 180 − a.
      const h = 5;
      const E: Vec = [0, 0];
      const B = toY(E, 180 - a, h);
      const half = b / 2; // angle GEB = angle GBE = b/2 (BGH is the exterior angle of the isosceles triangle)
      // G on the perpendicular bisector of EB, at angle b/2 below EB from E
      const eb = Math.hypot(B[0], B[1]);
      const eg = eb / 2 / Math.cos(rad(half));
      const G = dirPt(E, 180 - a - half, eg);
      const H = dirPt(E, 180 - a - half, eg * 1.7);
      const ans = a - half;
      figure = {
        points: { A: [B[0] - 4, h], B, C: [B[0] + 6, h], D: [-4, 0], E, F: [Math.max(H[0], B[0]) + 3, 0], G, H },
        segments: [{ from: "A", to: "C" }, { from: "D", to: "F" }, { from: "E", to: "B" }, { from: "E", to: "H" }, { from: "B", to: "G" }],
        angles: [{ at: "E", from: "D", to: "B", text: `${a}°` }, { at: "G", from: "B", to: "H", text: `${b}°` }]
      };
      alt = `Parallel horizontal lines ABC (top) and DEF (bottom). E on DEF is joined to B on ABC. The line EGH goes up to the right, and G is joined to B. Angle DEB is marked ${a} degrees and angle BGH is marked ${b} degrees.`;
      stem = `\\(ABC\\) and \\(DEF\\) are parallel straight lines, and \\(EGH\\) is a straight line.\n\\(BGE\\) is an isosceles triangle with \\(EG = BG\\).\nAngle \\(DEB = ${a}^{\\circ}\\) and angle \\(BGH = ${b}^{\\circ}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the size of angle \\(CBG\\). Show your working.",
        boxes: [
          { id: "cbe", label: "Working: angle \\(CBE\\)", answer: { type: "number", value: a } },
          { id: "gbe", label: "Working: angle \\(GBE\\)", answer: { type: "number", value: half } },
          { id: "ans", label: "Angle \\(CBG =\\)", answer: { type: "number", value: ans } }
        ],
        rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "cbe", marks: 1 }, { box: "gbe", marks: 1 }] },
        markScheme: [`M1 for angle \\(CBE = ${a}^{\\circ}\\) (alternate angles)`, `M1 for angle \\(GBE = ${half}^{\\circ}\\) (exterior angle ${b}° shared equally by the base angles of the isosceles triangle)`, `A1 for ${ans}`],
        explanation: `Angle \\(CBE = ${a}^{\\circ}\\) (alternate angles, \\(ABC\\) parallel to \\(DEF\\)).\nAngle \\(BGE = 180 - ${b} = ${180 - b}^{\\circ}\\) (angles on a straight line), so angles \\(GEB\\) and \\(GBE\\) are each \\(\\frac{180 - ${180 - b}}{2} = ${half}^{\\circ}\\) (isosceles triangle).\nAngle \\(CBG = ${a} - ${half} = ${ans}^{\\circ}\\)`
      });
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
