// TG1, TG3, TG4 on Paper 2 (pattern catalogue: trigonometry.md).
// Easy: a ladder of length L against a vertical wall, its foot d from the wall: the angle with the
// ground (M1 A1, 1 d.p.) and the height it reaches (M1 A1, 3 s.f.).
// Medium: an isosceles triangle with equal sides a and base b: a base angle (M1 A1) and its area
// (M1 height, A1); or both angles between 0° and 180° with a given sine (B1 each).
// Hard: a cliff; the angle of depression of one boat and the angle of elevation from another, in line: the distance between
// them (M1 M1 working, A1), then the angle of elevation of the cliff top from the midpoint (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; t: number; v: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const oneDp = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 1 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export default defineTemplate<Params>({
  id: "mb2-trigonometry-problems",
  subject: "maths-b",
  paper: 2,
  topic: "trigonometry",
  specRefs: ["9A", "9C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TG1, TG3, TG4: a ladder against a wall, isosceles triangles, angles up to 180° from a sine, angles of depression from a cliff",
  pick: (rng) => ({ a: rng.int(30, 140) / 10, b: rng.int(10, 120) / 10, t: rng.int(12, 70), v: rng.int(0, 1) }),
  accept: ({ a, b, t, v }, difficulty) => {
    if (difficulty === "easy") return b < a * 0.6 && b > a * 0.15;
    if (difficulty === "medium") return v === 1 ? b <= 9.9 && b >= 1.5 : b < 2 * a * 0.95 && b > a * 0.3;
    return t >= 20 && t <= 60 && b >= 3 && t + Math.round(b * 2) < 80;
  },
  build: ({ a, b, t, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      // ladder AB: foot A on the ground, top B on the wall; C the bottom of the wall
      const angle = deg(Math.acos(b / a));
      const height = Math.sqrt(a * a - b * b);
      const svg = renderFigure({
        points: { A: [0, 0], C: [2, 0], B: [2, 2 * Math.tan(Math.acos(b / a))] },
        polygons: [["A", "C", "B"]],
        angles: [{ at: "C", from: "A", to: "B", right: true }],
        sideLabels: [{ from: "A", to: "C", text: `${b} m` }, { from: "B", to: "A", text: `${a} m` }]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the size of the angle between the ladder and the ground, giving your answer to 1 decimal place.",
          boxes: [{ id: "x", label: "", answer: oneDp(angle), commonErrors: [{ match: oneDp(90 - angle), feedback: "That is the angle between the ladder and the wall." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\cos x = \\frac{${b}}{${a}}\\)`, `A1 for awrt ${angle.toFixed(1)}`],
          explanation: `The ground is adjacent to the angle and the ladder is the hypotenuse: \\(\\cos x = \\frac{${b}}{${a}}\\)\n\\(x = ${angle.toFixed(1)}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate how far up the wall the ladder reaches, giving your answer to 3 significant figures.",
          boxes: [{ id: "h", label: "", answer: three(height) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{${a}^{2} - ${b}^{2}}\\) or \\(${a} \\sin\\) their angle`, `A1 for awrt ${s3(height)}`],
          explanation: `\\(BC = \\sqrt{${a}^{2} - ${b}^{2}} = ${s3(height)}\\) m`
        }
      );
      return {
        stem: `A ladder \\(AB\\) of length ${a} m leans against a vertical wall \\(BC\\). The ground \\(AC\\) is horizontal.\nThe foot of the ladder, \\(A\\), is ${b} m from the bottom of the wall.`,
        diagram: { svg, alt: `A ladder AB, ${a} m long, leaning against a vertical wall BC; A is ${b} m from C on level ground.` },
        parts
      };
    }
    if (difficulty === "medium") {
      if (v === 1) {
        // sin x = k with k = b/10: x and 180 − x
        const k = b / 10;
        const x = deg(Math.asin(k));
        parts.push({
          id: "a",
          label: "",
          stem: "Find the two values of \\(x\\), giving each to 1 decimal place.",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: [oneDp(x), oneDp(180 - x)] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B1 for ${x.toFixed(1)}`, `B1 for ${(180 - x).toFixed(1)} (\\(180 -\\) their angle); both needed here`],
          explanation: `\\(\\sin^{-1} ${k} = ${x.toFixed(1)}^{\\circ}\\)\n\\(\\sin(180^{\\circ} - x) = \\sin x\\), so the other value is \\(180 - ${x.toFixed(1)} = ${(180 - x).toFixed(1)}^{\\circ}\\)`
        });
        return { stem: `\\(\\sin x = ${k}\\), where \\(0^{\\circ} < x < 180^{\\circ}\\)`, parts };
      }
      // isosceles PQR with PQ = PR = a, QR = b; M the midpoint of QR
      const base = deg(Math.acos(b / 2 / a));
      const h = Math.sqrt(a * a - (b / 2) ** 2);
      const area = 0.5 * b * h;
      const svg = renderFigure({
        points: { Q: [0, 0], R: [4, 0], M: [2, 0], P: [2, 2 * Math.tan(rad(base))] },
        polygons: [["P", "Q", "R"]],
        segments: [{ from: "P", to: "M", dashed: true }],
        angles: [{ at: "M", from: "R", to: "P", right: true }],
        sideLabels: [{ from: "P", to: "Q", text: `${a} cm` }, { from: "R", to: "P", text: `${a} cm` }, { from: "Q", to: "R", text: `${b} cm` }]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the size of angle \\(PQR\\), giving your answer to 1 decimal place.",
          boxes: [{ id: "x", label: "", answer: oneDp(base) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\cos PQR = \\frac{${b / 2}}{${a}}\\)`, `A1 for awrt ${base.toFixed(1)}`],
          explanation: `\\(M\\) is the midpoint of \\(QR\\), so \\(QM = ${b / 2}\\) and angle \\(PMQ = 90^{\\circ}\\)\n\\(\\cos PQR = \\frac{${b / 2}}{${a}}\\), so angle \\(PQR = ${base.toFixed(1)}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the area of triangle \\(PQR\\), giving your answer to 3 significant figures.",
          boxes: [
            { id: "h", label: "Working: the height \\(PM\\)", answer: three(h) },
            { id: "area", label: "Area:", answer: three(area) }
          ],
          rule: { kind: "final", final: "area", marks: 2, method: [{ box: "h", marks: 1 }] },
          markScheme: [`M1 for \\(PM = \\sqrt{${a}^{2} - ${b / 2}^{2}}\\) or \\(${a}\\sin\\) their angle`, `A1 for awrt ${s3(area)}`],
          explanation: `\\(PM = \\sqrt{${a}^{2} - ${b / 2}^{2}} = ${s3(h)}\\) cm\nArea \\(= \\frac{1}{2} \\times ${b} \\times ${s3(h)} = ${s3(area)}\\) cm\\(^{2}\\)`
        }
      );
      return {
        stem: `\\(PQR\\) is an isosceles triangle with \\(PQ = PR = ${a}\\) cm and \\(QR = ${b}\\) cm.\n\\(M\\) is the midpoint of \\(QR\\)`,
        diagram: { svg, alt: `Isosceles triangle PQR with PQ = PR = ${a} cm and base QR = ${b} cm; M is the midpoint of QR and PM is drawn dashed.` },
        parts
      };
    }
    // cliff CT (T top) of height H; boats A (farther) and B (nearer) in line with the foot C
    const H = Math.round(a * 10);
    const alpha = t; // depression of A, the smaller
    const beta = t + Math.round(b * 2);
    const ca = H / Math.tan(rad(alpha));
    const cb = H / Math.tan(rad(beta));
    const ab = ca - cb;
    const cm = (ca + cb) / 2;
    const elev = deg(Math.atan(H / cm));
    const svg = renderFigure({
      points: { A: [0, 0], B: [5, 0], C: [8, 0], T: [8, 3.5], S: [3.5, 3.5] },
      segments: [{ from: "A", to: "C" }, { from: "C", to: "T" }, { from: "T", to: "A" }, { from: "T", to: "B" }, { from: "T", to: "S", dashed: true }],
      angles: [{ at: "T", from: "S", to: "A", text: `${alpha}°` }, { at: "B", from: "C", to: "T", text: `${beta}°` }, { at: "C", from: "T", to: "A", right: true }],
      sideLabels: [{ from: "C", to: "T", text: `${H} m` }],
      showPointNames: ["A", "B", "C", "T"]
    });
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Calculate the distance between the two boats, giving your answer to 3 significant figures.",
        boxes: [
          { id: "ca", label: "Working: the distance \\(CA\\)", answer: three(ca) },
          { id: "cb", label: "Working: the distance \\(CB\\)", answer: three(cb) },
          { id: "ab", label: "\\(AB =\\)", answer: three(ab) }
        ],
        rule: { kind: "final", final: "ab", marks: 3, method: [{ box: "ca", marks: 1 }, { box: "cb", marks: 1 }] },
        markScheme: [`M1 for \\(CA = \\frac{${H}}{\\tan ${alpha}^{\\circ}}\\)`, `M1 for \\(CB = \\frac{${H}}{\\tan ${beta}^{\\circ}}\\)`, `A1 for awrt ${s3(ab)}`],
        explanation: `The angle of depression of \\(A\\) equals angle \\(TAC\\) (alternate angles).\n\\(CA = \\frac{${H}}{\\tan ${alpha}^{\\circ}} = ${s3(ca)}\\) m and \\(CB = \\frac{${H}}{\\tan ${beta}^{\\circ}} = ${s3(cb)}\\) m\n\\(AB = ${s3(ca)} - ${s3(cb)} = ${s3(ab)}\\) m`
      },
      {
        id: "b",
        label: "(b)",
        stem: "\\(N\\) is the point halfway between the boats. Calculate the angle of elevation of \\(T\\) from \\(N\\), giving your answer to 1 decimal place.",
        boxes: [{ id: "e", label: "", answer: oneDp(elev) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(CN = ${s3(cm)}\\) and \\(\\tan^{-1}\\left(\\frac{${H}}{CN}\\right)\\)`, `A1 for awrt ${elev.toFixed(1)}`],
        explanation: `\\(CN = \\frac{${s3(ca)} + ${s3(cb)}}{2} = ${s3(cm)}\\) m\nAngle of elevation \\(= \\tan^{-1}\\left(\\frac{${H}}{${s3(cm)}}\\right) = ${elev.toFixed(1)}^{\\circ}\\)`
      }
    );
    return {
      stem: `\\(CT\\) is a vertical cliff of height ${H} m. Two boats, \\(A\\) and \\(B\\), are on the sea in a straight line with \\(C\\), the foot of the cliff.\nThe angle of depression of \\(A\\) from \\(T\\) is \\(${alpha}^{\\circ}\\), and the angle of elevation of \\(T\\) from \\(B\\) is \\(${beta}^{\\circ}\\)`,
      diagram: { svg, alt: `A vertical cliff CT, ${H} m high, with boats A and B on the sea in line with C. The angle of depression of A from T is ${alpha} degrees; the angle of elevation of T from B is ${beta} degrees.` },
      parts
    };
  }
});
