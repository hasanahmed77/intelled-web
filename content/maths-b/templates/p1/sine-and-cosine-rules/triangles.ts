// SR1, SR2, SR3: the sine rule, the cosine rule and ½ab sin C (pattern catalogue: sine-and-cosine-rules.md).
// Easy: two sides and the included angle: the third side by the cosine rule (M1 A1); or two angles
// and a side: another side by the sine rule (M1 A1).
// Medium: three sides: an angle by the cosine rule (M1 A1, 1 d.p.), then the area (M1 A1).
// Hard: the area, one side and the included angle: the other side (M1 A1), then the third side by
// the cosine rule (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; C: number; B: number; v: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const oneDp = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 1 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Triangle PQR drawn from its three side lengths: p = QR, q = PR, r = PQ (Q at the origin, R along the base). */
function drawn(p: number, q: number, r: number): Record<string, Vec> {
  const x = (p * p + r * r - q * q) / (2 * p);
  return { Q: [0, 0], R: [p, 0], P: [x, Math.sqrt(Math.max(r * r - x * x, 0.01))] };
}

export default defineTemplate<Params>({
  id: "mb1-sine-and-cosine-rules-triangles",
  subject: "maths-b",
  paper: 1,
  topic: "sine-and-cosine-rules",
  specRefs: ["9B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SR1, SR2, SR3: a side by the cosine or sine rule, an angle from three sides, the area ½ab sin C and a side from the area",
  pick: (rng) => ({ a: rng.int(40, 180) / 10, b: rng.int(40, 180) / 10, C: rng.int(25, 140), B: rng.int(25, 100), v: rng.int(0, 1) }),
  accept: ({ a, b, C, B, v }, difficulty) => {
    if (difficulty === "easy" && v === 1) return C + B < 160;
    if (difficulty === "medium") {
      // the three sides a, b and c (from the cosine rule with angle C) must look like a proper triangle
      const c = Math.round(Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C))) * 10) / 10;
      return c > 2 && Math.abs(a - b) > 0.5;
    }
    return a !== b;
  },
  build: ({ a, b, C, B, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      if (v === 0) {
        // PQR: PR = a, QR = b, angle PRQ = C; find PQ
        const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C)));
        const pts = drawn(b, a, c);
        const svg = renderFigure({ points: pts, polygons: [["P", "Q", "R"]], angles: [{ at: "R", from: "Q", to: "P", text: `${C}°` }], sideLabels: [{ from: "R", to: "P", text: `${a} cm` }, { from: "Q", to: "R", text: `${b} cm` }] });
        const wrong = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(rad(C)));
        parts.push({
          id: "a",
          label: "",
          stem: "Calculate the length of \\(PQ\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "pq", label: "", answer: three(c), commonErrors: s3(wrong) === s3(c) ? [] : [{ match: three(wrong), feedback: "The cosine rule subtracts: \\(c^{2} = a^{2} + b^{2} - 2ab\\cos C\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times \\cos ${C}^{\\circ}\\)`, `A1 for awrt ${s3(c)}`],
          explanation: `Two sides and the angle between them: the cosine rule.\n\\(PQ^{2} = ${a}^{2} + ${b}^{2} - 2 \\times ${a} \\times ${b} \\times \\cos ${C}^{\\circ} = ${s3(c * c)}\\)\n\\(PQ = ${s3(c)}\\) cm`
        });
        return { stem: `\\(PQR\\) is a triangle with \\(PR = ${a}\\) cm, \\(QR = ${b}\\) cm and angle \\(PRQ = ${C}^{\\circ}\\)`, diagram: { svg, alt: `Triangle PQR with PR = ${a} cm, QR = ${b} cm and angle PRQ = ${C} degrees.` }, parts };
      }
      // angles at Q (B) and R (C), PQ = a: find PR (opposite Q)
      const P = 180 - B - C;
      const pr = (a * Math.sin(rad(B))) / Math.sin(rad(C));
      const qr = (a * Math.sin(rad(P))) / Math.sin(rad(C));
      const pts = drawn(qr, pr, a);
      const svg = renderFigure({ points: pts, polygons: [["P", "Q", "R"]], angles: [{ at: "Q", from: "R", to: "P", text: `${B}°` }, { at: "R", from: "Q", to: "P", text: `${C}°` }], sideLabels: [{ from: "P", to: "Q", text: `${a} cm` }] });
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the length of \\(PR\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "pr", label: "", answer: three(pr) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{PR}{\\sin ${B}^{\\circ}} = \\frac{${a}}{\\sin ${C}^{\\circ}}\\)`, `A1 for awrt ${s3(pr)}`],
        explanation: `Each side over the sine of the opposite angle: \\(PR\\) is opposite \\(Q\\), and \\(PQ\\) is opposite \\(R\\)\n\\(PR = \\frac{${a} \\sin ${B}^{\\circ}}{\\sin ${C}^{\\circ}} = ${s3(pr)}\\) cm`
      });
      return { stem: `\\(PQR\\) is a triangle with \\(PQ = ${a}\\) cm, angle \\(PQR = ${B}^{\\circ}\\) and angle \\(PRQ = ${C}^{\\circ}\\)`, diagram: { svg, alt: `Triangle PQR with PQ = ${a} cm, angle Q = ${B} degrees and angle R = ${C} degrees.` }, parts };
    }
    if (difficulty === "medium") {
      // sides PR = a, QR = b, PQ = c (one decimal place); angle PRQ from the cosine rule
      const c = Math.round(Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C))) * 10) / 10;
      const cosR = (a * a + b * b - c * c) / (2 * a * b);
      const angle = deg(Math.acos(cosR));
      const area = 0.5 * a * b * Math.sin(Math.acos(cosR));
      const pts = drawn(b, a, c);
      const svg = renderFigure({ points: pts, polygons: [["P", "Q", "R"]], sideLabels: [{ from: "R", to: "P", text: `${a} cm` }, { from: "Q", to: "R", text: `${b} cm` }, { from: "P", to: "Q", text: `${c} cm` }] });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the size of angle \\(PRQ\\), giving your answer to 1 decimal place.",
          boxes: [{ id: "x", label: "", answer: oneDp(angle) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\cos PRQ = \\frac{${a}^{2} + ${b}^{2} - ${c}^{2}}{2 \\times ${a} \\times ${b}}\\)`, `A1 for awrt ${angle.toFixed(1)}`],
          explanation: `Angle \\(PRQ\\) is opposite \\(PQ\\):\n\\(\\cos PRQ = \\frac{${a}^{2} + ${b}^{2} - ${c}^{2}}{2 \\times ${a} \\times ${b}} = ${cosR.toFixed(4)}\\)\nAngle \\(PRQ = ${angle.toFixed(1)}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the area of triangle \\(PQR\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "area", label: "", answer: three(area) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{2} \\times ${a} \\times ${b} \\times \\sin\\) their angle`, `A1 for awrt ${s3(area)}`],
          explanation: `Area \\(= \\frac{1}{2} \\times ${a} \\times ${b} \\times \\sin ${angle.toFixed(1)}^{\\circ} = ${s3(area)}\\) cm\\(^{2}\\)`
        }
      );
      return { stem: `\\(PQR\\) is a triangle with \\(PR = ${a}\\) cm, \\(QR = ${b}\\) cm and \\(PQ = ${c}\\) cm.`, diagram: { svg, alt: `Triangle PQR with sides PR = ${a} cm, QR = ${b} cm and PQ = ${c} cm.` }, parts };
    }
    // area A (3 s.f. shown), PR = a, angle PRQ = C: QR = 2A / (a sin C), then PQ
    const areaShown = Number(s3(0.5 * a * b * Math.sin(rad(C))));
    const qr = (2 * areaShown) / (a * Math.sin(rad(C)));
    const pq = Math.sqrt(a * a + qr * qr - 2 * a * qr * Math.cos(rad(C)));
    const pts = drawn(qr, a, pq);
    const svg = renderFigure({ points: pts, polygons: [["P", "Q", "R"]], angles: [{ at: "R", from: "Q", to: "P", text: `${C}°` }], sideLabels: [{ from: "R", to: "P", text: `${a} cm` }] });
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Calculate the length of \\(QR\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "qr", label: "", answer: three(qr) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{1}{2} \\times ${a} \\times QR \\times \\sin ${C}^{\\circ} = ${areaShown}\\)`, `A1 for awrt ${s3(qr)}`],
        explanation: `\\(\\frac{1}{2} \\times ${a} \\times QR \\times \\sin ${C}^{\\circ} = ${areaShown}\\)\n\\(QR = \\frac{2 \\times ${areaShown}}{${a} \\sin ${C}^{\\circ}} = ${s3(qr)}\\) cm`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Calculate the length of \\(PQ\\), giving your answer to 3 significant figures.",
        boxes: [{ id: "pq", label: "", answer: three(pq) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${a}^{2} + QR^{2} - 2 \\times ${a} \\times QR \\times \\cos ${C}^{\\circ}\\) with their \\(QR\\)`, `A1 for awrt ${s3(pq)}`],
        explanation: `\\(PQ^{2} = ${a}^{2} + ${s3(qr)}^{2} - 2 \\times ${a} \\times ${s3(qr)} \\times \\cos ${C}^{\\circ}\\)\n\\(PQ = ${s3(pq)}\\) cm`
      }
    );
    return { stem: `\\(PQR\\) is a triangle with \\(PR = ${a}\\) cm and angle \\(PRQ = ${C}^{\\circ}\\)\nThe area of the triangle is ${areaShown} cm\\(^{2}\\)`, diagram: { svg, alt: `Triangle PQR with PR = ${a} cm and angle PRQ = ${C} degrees; the area is ${areaShown} square centimetres.` }, parts };
  }
});
