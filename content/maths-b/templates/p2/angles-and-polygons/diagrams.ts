// AP4, AP5 on Paper 2: angles in diagrams of regular polygons (pattern catalogue: angles-and-polygons.md).
// Easy: part of a regular n-gon ABCD: angle ABC (B1) and angle BAC, ACD or ABD (M1 isosceles, A1).
// Medium: part of a regular n-gon: angle ABC (B1) and the angle between two diagonals, angle at a
// vertex V between two other vertices (M1 A1: each side of the polygon subtends 180/n at a vertex).
// Hard: a regular 3- to 6-sided polygon (Q next to A) outside a regular n-gon on side AB; X is the vertex next to A: angle
// QAX (M1 A1) and angle AQX (M1 isosceles, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { n: number; k: number; m: number };

const NAMES = "ABCDEFGHIJ".split("");
/** Sides for which 360/n has at most two decimal places and half of it at most two. */
const NICE = [5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60];
const fmt = (v: number) => String(Number(v.toFixed(2)));

/** Vertex i of a regular n-gon on the unit circle, numbered anticlockwise from the bottom. */
const vertex = (n: number, i: number): Vec => {
  const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
  return [Math.cos(t) * 5, Math.sin(t) * 5];
};

export default defineTemplate<Params>({
  id: "mb2-angles-and-polygons-diagrams",
  subject: "maths-b",
  paper: 2,
  topic: "angles-and-polygons",
  specRefs: ["6A", "6B", "6D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AP4, AP5: angles in parts of regular polygons, between diagonals, and with a square on one side",
  pick: (rng, difficulty) => ({ n: difficulty === "hard" ? rng.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]) : rng.pick(NICE), k: rng.int(2, 6), m: rng.int(1, 6) }),
  accept: ({ n, k, m }, difficulty) => {
    if (difficulty === "easy") return n <= 36;
    if (difficulty === "medium") return n >= 8 && n <= 24 && k + m <= 7 && Number.isInteger((180 * k) / n);
    // a regular (k + 1)-gon outside on AB: the angle QAX must leave a proper triangle AQX
    const corner = 180 - 360 / (k + 1);
    const qax = 360 - corner - (180 - 360 / n);
    return k <= 5 && qax > 0 && qax < 180;
  },
  build: ({ n, k, m }, difficulty) => {
    const ext = 360 / n;
    const int = 180 - ext;
    const parts: QuestionPart[] = [];
    let stem: string;
    let points: Record<string, Vec>;
    let segments: Array<{ from: string; to: string; dashed?: boolean }>;
    let alt: string;
    if (difficulty !== "hard") {
      // draw `count` consecutive vertices A, B, C, … of the n-gon
      const count = difficulty === "easy" ? 4 : Math.max(k + m + 1, 4);
      points = Object.fromEntries(NAMES.slice(0, count).map((nm, i) => [nm, vertex(n, i)]));
      segments = NAMES.slice(0, count - 1).map((nm, i) => ({ from: nm, to: NAMES[i + 1] }));
      const sides = NAMES.slice(0, count - 1).map((nm, i) => `${nm}${NAMES[i + 1]}`);
      stem = `The diagram shows part of a regular polygon with ${n} sides.\n${sides.slice(0, -1).join(", ")} and ${sides[sides.length - 1]} are ${count - 1} of its sides.`;
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Find the size of angle \\(ABC\\)",
        boxes: [{ id: "abc", label: "", answer: { type: "number", value: Number(fmt(int)) } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${fmt(int)}`],
        explanation: `Exterior angle \\(= 360 \\div ${n} = ${fmt(ext)}^{\\circ}\\), so angle \\(ABC = 180 - ${fmt(ext)} = ${fmt(int)}^{\\circ}\\)`
      });
      if (difficulty === "easy") {
        // (b) one of: angle BAC (isosceles triangle ABC), angle ACD or angle ABD (interior angle minus that)
        const v = m % 3;
        const [p1, p2, asked] = v === 0 ? ["A", "C", "BAC"] : v === 1 ? ["A", "C", "ACD"] : ["B", "D", "ABD"];
        segments.push({ from: p1, to: p2, dashed: true });
        const base = ext / 2;
        const val = v === 0 ? base : int - base;
        const tri = v === 2 ? "BCD" : "ABC";
        const triAngle = v === 2 ? "CBD" : v === 0 ? "BAC" : "BCA";
        alt = `Part of a regular ${n}-sided polygon: vertices A, B, C, D joined in order, with ${p1} joined to ${p2} by a dashed line.`;
        parts.push({
          id: "b",
          label: "(b)",
          stem: `Find the size of angle \\(${asked}\\)`,
          boxes: [{ id: "ang", label: "", answer: { type: "number", value: Number(fmt(val)) } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for angle \\(${triAngle} = ${fmt(base)}^{\\circ}\\) (triangle \\(${tri}\\) is isosceles)`, `A1 for ${fmt(val)}`],
          explanation: `Triangle \\(${tri}\\) is isosceles (two sides of the polygon), so its base angles are \\(\\frac{180 - ${fmt(int)}}{2} = ${fmt(base)}^{\\circ}\\)` + (v === 0 ? `\nAngle \\(BAC = ${fmt(val)}^{\\circ}\\)` : `\nAngle \\(${asked} = ${fmt(int)} - ${fmt(base)} = ${fmt(val)}^{\\circ}\\)`)
        });
      } else {
        // angle at V = vertex k + m between vertices A (index 0) and the vertex k steps from A
        const P1 = NAMES[0];
        const P2 = NAMES[k];
        const V = NAMES[k + m];
        segments.push({ from: V, to: P1, dashed: true }, { from: V, to: P2, dashed: true });
        const ang = (180 * k) / n;
        alt = `Part of a regular ${n}-sided polygon: vertices ${NAMES.slice(0, Math.max(k + m + 1, 4)).join(", ")} joined in order, with ${V} joined to ${P1} and to ${P2} by dashed lines.`;
        parts.push({
          id: "b",
          label: "(b)",
          stem: `Find the size of angle \\(${P1}${V}${P2}\\)`,
          boxes: [{ id: "ang", label: "", answer: { type: "number", value: ang } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for a method using isosceles triangles or the circle through the vertices (each side subtends \\(\\frac{180}{${n}}^{\\circ}\\) at a vertex)`, `A1 for ${ang}`],
          explanation: `The vertices of a regular polygon lie on a circle. Each side subtends \\(\\frac{360}{${n}} = ${fmt(ext)}^{\\circ}\\) at the centre, so \\(${fmt(ext / 2)}^{\\circ}\\) at a vertex on the circle.\n\\(${P1}${P2}\\) is cut off by ${k} sides, so angle \\(${P1}${V}${P2} = ${k} \\times ${fmt(ext / 2)} = ${ang}^{\\circ}\\)`
        });
      }
    } else {
      // n-gon vertices X (next to A), A, B, C; square ABPQ outside the polygon
      const A = vertex(n, 1);
      const B = vertex(n, 2);
      const X = vertex(n, 0);
      const C = vertex(n, 3);
      // outward normal of AB points away from the centre (0, 0)
      const mid: Vec = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const nrm: Vec = [mid[0] / Math.hypot(...mid), mid[1] / Math.hypot(...mid)];
      // a regular s-gon on AB outside the polygon: A, B, then P, R, S ... and Q next to A
      const sides = k + 1;
      const centre: Vec = [mid[0] + (nrm[0] * len) / 2 / Math.tan(Math.PI / sides), mid[1] + (nrm[1] * len) / 2 / Math.tan(Math.PI / sides)];
      const turn = (v: Vec, t: number): Vec => [centre[0] + (v[0] - centre[0]) * Math.cos(t) - (v[1] - centre[1]) * Math.sin(t), centre[1] + (v[0] - centre[0]) * Math.sin(t) + (v[1] - centre[1]) * Math.cos(t)];
      const step = (2 * Math.PI) / sides;
      // turning B by +step lands on A or on the next vertex; walk from B away from A
      const dir = Math.hypot(turn(B, step)[0] - A[0], turn(B, step)[1] - A[1]) < 1e-6 ? -1 : 1;
      const names = ["B", ...["P", "R", "S", "T"].slice(0, sides - 3), "Q"];
      const outer: Record<string, Vec> = { B };
      for (let i = 1; i < names.length; i++) outer[names[i]] = turn(B, dir * step * i);
      const Q = outer.Q;
      points = { X, A, C, ...outer };
      segments = [{ from: "X", to: "A" }, { from: "B", to: "C" }, { from: "Q", to: "X", dashed: true }];
      const square = sides === 4;
      const corner = 180 - 360 / sides;
      const outerName = `A${names.join("")}`;
      const qax = 360 - corner - int;
      const aqx = (180 - qax) / 2;
      const kind = sides === 3 ? "equilateral triangle" : square ? "square" : sides === 5 ? "regular pentagon" : "regular hexagon";
      const shapeName = `${kind} \\(${outerName}\\)`;
      alt = `Part of a regular ${n}-sided polygon with vertices X, A, B, C in order, and a ${kind} ${outerName} drawn outside the polygon on side AB. Q is joined to X by a dashed line.`;
      stem = `The diagram shows part of a regular polygon with ${n} sides; \\(XA\\), \\(AB\\) and \\(BC\\) are three of its sides.\nThe ${shapeName} is drawn outside the polygon.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the size of angle \\(QAX\\)",
          boxes: [{ id: "qax", label: "", answer: { type: "number", value: Number(fmt(qax)) } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the interior angle ${fmt(int)}`, `A1 for ${fmt(qax)}`],
          explanation: `Interior angle \\(XAB = 180 - \\frac{360}{${n}} = ${fmt(int)}^{\\circ}\\); angle \\(QAB = ${corner}^{\\circ}\\)\nAngles around \\(A\\): \\(360 - ${corner} - ${fmt(int)} = ${fmt(qax)}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the size of angle \\(AQX\\)",
          boxes: [{ id: "aqx", label: "", answer: { type: "number", value: Number(fmt(aqx)) } }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for \\(AQ = AX\\) (triangle \\(AQX\\) is isosceles)", `A1 for ${fmt(aqx)}`],
          explanation: `\\(AQ = AB = AX\\), so triangle \\(AQX\\) is isosceles.\nAngle \\(AQX = \\frac{180 - ${fmt(qax)}}{2} = ${fmt(aqx)}^{\\circ}\\)`
        }
      );
      return { stem, diagram: { svg: renderFigure({ points, polygons: [["A", ...names]], segments }), alt }, parts };
    }
    return { stem, diagram: { svg: renderFigure({ points, segments }), alt }, parts };
  }
});
