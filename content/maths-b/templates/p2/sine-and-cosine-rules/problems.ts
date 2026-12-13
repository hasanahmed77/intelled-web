// SR1, SR2, SR3, SR4 on Paper 2 (pattern catalogue: sine-and-cosine-rules.md); formulas quoted as on the paper.
// Easy: two sides and a non-included angle: an angle by the sine rule (M1 A1, 1 d.p.); the side
// opposite the given angle is the longer one, so the answer is acute and unique.
// Medium: a cuboid: the face diagonals AC and AF (M1 A1 each), then angle CAF by the cosine rule in
// triangle ACF (M1 working CF, M1, A1).
// Hard: a quadrilateral ABCD split by AC: AC by the cosine rule (M1 A1), AD by the sine rule
// (M1 A1), the area of ABCD (M1 M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; c: number; x: number; y: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const oneDp = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 1 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const SINE = "[Sine rule: \\(\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}\\)]";
const COSINE = "[Cosine rule: \\(a^{2} = b^{2} + c^{2} - 2bc\\cos A\\)]";
/** Hard: angle ACD from c, 20° to 69°. */
const acd = (c: number) => 20 + (Math.round(c * 10) % 50);
const AREA = "[Area of a triangle \\(= \\frac{1}{2}ab\\sin C\\)]";

export default defineTemplate<Params>({
  id: "mb2-sine-and-cosine-rules-problems",
  subject: "maths-b",
  paper: 2,
  topic: "sine-and-cosine-rules",
  specRefs: ["9B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR1–SR4: an angle by the sine rule, the angle between two face diagonals of a cuboid, a quadrilateral split into two triangles",
  pick: (rng) => ({ a: rng.int(30, 150) / 10, b: rng.int(30, 150) / 10, c: rng.int(20, 120) / 10, x: rng.int(30, 130), y: rng.int(25, 80) }),
  accept: ({ a, b, c, x, y }, difficulty) => {
    if (difficulty === "easy") return a > b * 1.1 && x <= 110;
    if (difficulty === "hard") return y + acd(c) <= 150 && a !== b;
    return true;
  },
  build: ({ a, b, c, x, y }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      // triangle XYZ: YZ = a opposite angle X = x; XZ = b; find angle Y (opposite XZ)
      const Y = deg(Math.asin((b * Math.sin(rad(x))) / a));
      const Z = 180 - x - Y;
      const xy = (a * Math.sin(rad(Z))) / Math.sin(rad(x));
      const X0: Vec = [0, 0];
      const Yp: Vec = [xy, 0];
      const Zp: Vec = [b * Math.cos(rad(x)), b * Math.sin(rad(x))];
      const svg = renderFigure({ points: { X: X0, Y: Yp, Z: Zp }, polygons: [["X", "Y", "Z"]], angles: [{ at: "X", from: "Y", to: "Z", text: `${x}°` }], sideLabels: [{ from: "Y", to: "Z", text: `${a} cm` }, { from: "Z", to: "X", text: `${b} cm` }] });
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the size of angle \\(XYZ\\), giving your answer to 1 decimal place.",
        boxes: [{ id: "y", label: "", answer: oneDp(Y) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{\\sin XYZ}{${b}} = \\frac{\\sin ${x}^{\\circ}}{${a}}\\)`, `A1 for awrt ${Y.toFixed(1)}`],
        explanation: `\\(XZ\\) is opposite angle \\(Y\\), and \\(YZ\\) is opposite angle \\(X\\)\n\\(\\sin XYZ = \\frac{${b} \\sin ${x}^{\\circ}}{${a}} = ${Math.sin(rad(Y)).toFixed(4)}\\), so angle \\(XYZ = ${Y.toFixed(1)}^{\\circ}\\)\n(\\(YZ\\) is the longer side, so angle \\(Y\\) is smaller than angle \\(X\\) and the acute value is the one.)`
      });
      return { stem: `\\(XYZ\\) is a triangle with \\(YZ = ${a}\\) cm, \\(XZ = ${b}\\) cm and angle \\(YXZ = ${x}^{\\circ}\\)\n${SINE}`, diagram: { svg, alt: `Triangle XYZ with YZ = ${a} cm, XZ = ${b} cm and angle X = ${x} degrees.` }, parts };
    }
    if (difficulty === "medium") {
      // cuboid ABCDEFGH: AB = a, BC = b, AE = c (E above A, F above B, G above C, H above D)
      const ac = Math.hypot(a, b);
      const af = Math.hypot(a, c);
      const cf = Math.hypot(b, c);
      const cosA = (ac * ac + af * af - cf * cf) / (2 * ac * af);
      const angle = deg(Math.acos(cosA));
      const o: Vec = [1.6, 1];
      const base: Record<string, Vec> = { A: [0, 0], B: [4, 0], C: [4 + o[0], o[1]], D: o };
      const up = 2.4;
      const pts: Record<string, Vec> = { ...base, E: [0, up], F: [4, up], G: [4 + o[0], o[1] + up], H: [o[0], o[1] + up] };
      const edge = (f: string, t: string, dashed = false) => ({ from: f, to: t, dashed });
      const svg = renderFigure({
        points: pts,
        segments: [
          edge("A", "B"), edge("B", "C"), edge("C", "D", true), edge("D", "A", true), edge("E", "F"), edge("F", "G"), edge("G", "H"), edge("H", "E"),
          edge("A", "E"), edge("B", "F"), edge("C", "G"), edge("D", "H", true), edge("A", "C", true), edge("A", "F"), edge("C", "F")
        ],
        sideLabels: [{ from: "A", to: "B", text: `${a} cm` }, { from: "B", to: "C", text: `${b} cm` }, { from: "A", to: "E", text: `${c} cm` }]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the length of \\(AC\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "ac", label: "", answer: three(ac) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{${a}^{2} + ${b}^{2}}\\)`, `A1 for awrt ${s3(ac)}`],
          explanation: `\\(AC = \\sqrt{${a}^{2} + ${b}^{2}} = ${s3(ac)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the size of angle \\(CAF\\), giving your answer to 1 decimal place.",
          boxes: [
            { id: "af", label: "Working: the length of \\(AF\\)", answer: three(af) },
            { id: "cf", label: "Working: the length of \\(CF\\)", answer: three(cf) },
            { id: "x", label: "Angle \\(CAF =\\)", answer: oneDp(angle) }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "af", marks: 1 }, { box: "cf", marks: 1 }] },
          markScheme: [`M1 for \\(AF = \\sqrt{${a}^{2} + ${c}^{2}}\\)`, `M1 for \\(CF = \\sqrt{${b}^{2} + ${c}^{2}}\\) and the cosine rule in triangle \\(ACF\\)`, `A1 for awrt ${angle.toFixed(1)}`],
          explanation: `\\(BF = AE = ${c}\\), so \\(AF = \\sqrt{${a}^{2} + ${c}^{2}} = ${s3(af)}\\) and \\(CF = \\sqrt{${b}^{2} + ${c}^{2}} = ${s3(cf)}\\)\n\\(\\cos CAF = \\frac{AC^{2} + AF^{2} - CF^{2}}{2 \\times AC \\times AF} = \\frac{${s3(ac * ac)} + ${s3(af * af)} - ${s3(cf * cf)}}{2 \\times ${s3(ac)} \\times ${s3(af)}} = ${cosA.toFixed(4)}\\)\nAngle \\(CAF = ${angle.toFixed(1)}^{\\circ}\\)`
        }
      );
      return {
        stem: `\\(ABCDEFGH\\) is a cuboid with \\(AB = ${a}\\) cm, \\(BC = ${b}\\) cm and \\(AE = ${c}\\) cm.\nThe base \\(ABCD\\) is horizontal and \\(E\\), \\(F\\), \\(G\\) and \\(H\\) are vertically above \\(A\\), \\(B\\), \\(C\\) and \\(D\\)\n${COSINE}`,
        diagram: { svg, alt: `Cuboid ABCDEFGH with AB = ${a} cm, BC = ${b} cm and height AE = ${c} cm; the diagonals AC, AF and CF are drawn.` },
        parts
      };
    }
    // ABCD: AB = a, BC = b, angle ABC = x; angle CAD = y and angle ACD = z
    const z = acd(c);
    const ac = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(x)));
    const d = 180 - y - z; // angle ADC
    const ad = (ac * Math.sin(rad(z))) / Math.sin(rad(d));
    const area1 = 0.5 * a * b * Math.sin(rad(x));
    const area2 = 0.5 * ac * ad * Math.sin(rad(y));
    // drawing: B at the origin, C along the base, A from the angle at B; D beyond AC
    const B: Vec = [0, 0];
    const C: Vec = [b, 0];
    const A: Vec = [a * Math.cos(rad(x)), a * Math.sin(rad(x))];
    const u: Vec = [(C[0] - A[0]) / ac, (C[1] - A[1]) / ac];
    // turn AC by y towards the side away from B
    const side = (C[0] - A[0]) * (B[1] - A[1]) - (C[1] - A[1]) * (B[0] - A[0]) > 0 ? -1 : 1;
    const t = side * rad(y);
    const D: Vec = [A[0] + ad * (u[0] * Math.cos(t) - u[1] * Math.sin(t)), A[1] + ad * (u[0] * Math.sin(t) + u[1] * Math.cos(t))];
    const svg = renderFigure({
      points: { A, B, C, D },
      polygons: [["A", "B", "C", "D"]],
      segments: [{ from: "A", to: "C" }],
      angles: [{ at: "B", from: "C", to: "A", text: `${x}°` }, { at: "A", from: "C", to: "D", text: `${y}°` }, { at: "C", from: "D", to: "A", text: `${z}°` }],
      sideLabels: [{ from: "A", to: "B", text: `${a} cm` }, { from: "B", to: "C", text: `${b} cm` }]
    });
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Calculate the length of \\(AC\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "ac", label: "", answer: three(ac) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times \\cos ${x}^{\\circ}\\)`, `A1 for awrt ${s3(ac)}`],
        explanation: `\\(AC^{2} = ${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times \\cos ${x}^{\\circ}\\), so \\(AC = ${s3(ac)}\\) cm`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Calculate the length of \\(AD\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "ad", label: "", answer: three(ad) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for angle \\(ADC = ${d}^{\\circ}\\) and \\(\\frac{AD}{\\sin ${z}^{\\circ}} = \\frac{AC}{\\sin ${d}^{\\circ}}\\) (ft their \\(AC\\))`, `A1 for awrt ${s3(ad)}`],
        explanation: `Angle \\(ADC = 180 - ${y} - ${z} = ${d}^{\\circ}\\)\n\\(AD = \\frac{${s3(ac)} \\sin ${z}^{\\circ}}{\\sin ${d}^{\\circ}} = ${s3(ad)}\\) cm`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Calculate the area of the quadrilateral \\(ABCD\\), giving your answer to 3 significant figures.",
        boxes: [
          { id: "t1", label: "Working: the area of triangle \\(ABC\\)", answer: three(area1) },
          { id: "area", label: "Area of \\(ABCD\\):", answer: three(area1 + area2) }
        ],
        rule: { kind: "final", final: "area", marks: 3, method: [{ box: "t1", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{1}{2} \\times ${a} \\times ${b} \\times \\sin ${x}^{\\circ}\\)`, `M1 for \\(\\frac{1}{2} \\times AC \\times AD \\times \\sin ${y}^{\\circ}\\) (ft)`, `A1 for awrt ${s3(area1 + area2)}`],
        explanation: `Triangle \\(ABC\\): \\(\\frac{1}{2} \\times ${a} \\times ${b} \\times \\sin ${x}^{\\circ} = ${s3(area1)}\\)\nTriangle \\(ACD\\): \\(\\frac{1}{2} \\times ${s3(ac)} \\times ${s3(ad)} \\times \\sin ${y}^{\\circ} = ${s3(area2)}\\)\nTotal \\(= ${s3(area1 + area2)}\\) cm\\(^{2}\\)`
      }
    );
    return {
      stem: `\\(ABCD\\) is a quadrilateral with \\(AB = ${a}\\) cm, \\(BC = ${b}\\) cm and angle \\(ABC = ${x}^{\\circ}\\)\nAngle \\(CAD = ${y}^{\\circ}\\) and angle \\(ACD = ${z}^{\\circ}\\)\n${SINE}\n${COSINE}\n${AREA}`,
      diagram: { svg, alt: `Quadrilateral ABCD with the diagonal AC; AB = ${a} cm, BC = ${b} cm, angle ABC = ${x} degrees, angle CAD = ${y} degrees and angle ACD = ${z} degrees.` },
      parts
    };
  }
});
