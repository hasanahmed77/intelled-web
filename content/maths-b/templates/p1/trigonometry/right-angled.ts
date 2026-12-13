// TG1, TG2, TG3: right-angled triangles and angles of elevation (pattern catalogue: trigonometry.md).
// Easy: a right-angled triangle: a side from a side and an angle (M1 A1, 3 s.f.), or an angle from
// two sides (M1 A1, 1 d.p.).
// Medium: an observer of height h stands d from a building; the angle of elevation of its top: the
// building's height (M1 tan, M1 add h, A1); or the angle of depression from a tower top to a point.
// Hard: the angles of elevation of a tower's top from two points in line with it, d apart: the height
// (M1 M1 working, M1, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { s: number; t: number; u: number; v: number; w: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const oneDp = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 1 } });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export default defineTemplate<Params>({
  id: "mb1-trigonometry-right-angled",
  subject: "maths-b",
  paper: 1,
  topic: "trigonometry",
  specRefs: ["9A", "9C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TG1, TG2, TG3: sides and angles in right-angled triangles, an angle of elevation over level ground, two angles of elevation",
  pick: (rng) => ({ s: rng.int(30, 250) / 10, t: rng.int(15, 75), u: rng.int(0, 5), v: rng.int(0, 1), w: rng.int(20, 120) / 10 }),
  accept: ({ s, t, u, w }, difficulty) => {
    if (difficulty === "easy") return u < 3 || (w < s && w / s > 0.15);
    if (difficulty === "hard") return t >= 30 && t <= 70 && u <= 4;
    return true;
  },
  build: ({ s, t, u, v, w }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      // triangle ABC, right angle at B; angle BAC = t
      const A: Vec = [0, 0];
      const B: Vec = [4, 0];
      if (u < 3) {
        // a known side and the angle at A; u: 0 = find BC from AB, 1 = find BC from AC, 2 = find AC from AB
        const [given, find] = (
          [
            ["AB", "BC"],
            ["AC", "BC"],
            ["AB", "AC"]
          ] as const
        )[u];
        const value = u === 0 ? s * Math.tan(rad(t)) : u === 1 ? s * Math.sin(rad(t)) : s / Math.cos(rad(t));
        const ratio = u === 0 ? "\\tan" : u === 1 ? "\\sin" : "\\cos";
        const work = u === 0 ? `${s} \\times \\tan ${t}^{\\circ}` : u === 1 ? `${s} \\times \\sin ${t}^{\\circ}` : `\\frac{${s}}{\\cos ${t}^{\\circ}}`;
        const C: Vec = [4, 4 * Math.tan(rad(Math.min(Math.max(t, 25), 65)))];
        const svg = renderFigure({
          points: { A, B, C },
          polygons: [["A", "B", "C"]],
          angles: [{ at: "B", from: "A", to: "C", right: true }, { at: "A", from: "B", to: "C", text: `${t}°` }],
          sideLabels: [given === "AB" ? { from: "A", to: "B", text: `${s} cm` } : { from: "C", to: "A", text: `${s} cm` }]
        });
        const wrongRatio = u === 0 ? s * Math.sin(rad(t)) : u === 1 ? s * Math.tan(rad(t)) : s * Math.cos(rad(t));
        parts.push({
          id: "a",
          label: "",
          stem: `Calculate the length of \\(${find}\\), giving your answer to 3 significant figures.`,
          boxes: [{ id: "l", label: "", answer: three(value), commonErrors: s3(wrongRatio) === s3(value) ? [] : [{ match: three(wrongRatio), feedback: "Label the sides from the angle: opposite, adjacent and hypotenuse, then choose sin, cos or tan." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${find} = ${work}\\)`, `A1 for awrt ${s3(value)}`],
          explanation: `From angle \\(A\\): \\(${given}\\) is the ${given === "AC" ? "hypotenuse" : "adjacent side"} and \\(${find}\\) is the ${find === "AC" ? "hypotenuse" : "opposite side"}, so use \\(${ratio}\\)\n\\(${find} = ${work} = ${s3(value)}\\) cm`
        });
        return {
          stem: `\\(ABC\\) is a right-angled triangle with angle \\(ABC = 90^{\\circ}\\)\nAngle \\(BAC = ${t}^{\\circ}\\) and \\(${given} = ${s}\\) cm.`,
          diagram: { svg, alt: `Right-angled triangle ABC with the right angle at B, angle A = ${t} degrees and ${given} = ${s} cm.` },
          parts
        };
      }
      // two sides: u 3 = opposite and adjacent (tan), 4 = opposite and hypotenuse (sin), 5 = adjacent and hypotenuse (cos)
      const big = s;
      const small = w;
      const [p, q, ratio] = u === 3 ? (["BC", "AB", "\\tan"] as const) : u === 4 ? (["BC", "AC", "\\sin"] as const) : (["AB", "AC", "\\cos"] as const);
      const angle = deg(u === 3 ? Math.atan(small / big) : u === 4 ? Math.asin(small / big) : Math.acos(small / big));
      const C: Vec = [4, 4 * Math.tan(rad(Math.min(Math.max(angle, 25), 65)))];
      const svg = renderFigure({
        points: { A, B, C },
        polygons: [["A", "B", "C"]],
        angles: [{ at: "B", from: "A", to: "C", right: true }],
        sideLabels: [
          { ...(p === "BC" ? { from: "B", to: "C" } : { from: "A", to: "B" }), text: `${small} cm` },
          { ...(q === "AB" ? { from: "A", to: "B" } : { from: "C", to: "A" }), text: `${big} cm` }
        ]
      });
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the size of angle \\(BAC\\), giving your answer to 1 decimal place.",
        boxes: [{ id: "x", label: "", answer: oneDp(angle) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${ratio} BAC = \\frac{${small}}{${big}}\\)`, `A1 for awrt ${angle.toFixed(1)}`],
        explanation: `\\(${ratio} BAC = \\frac{${p}}{${q}} = \\frac{${small}}{${big}}\\)\nAngle \\(BAC = ${ratio}^{-1}\\left(\\frac{${small}}{${big}}\\right) = ${angle.toFixed(1)}^{\\circ}\\)`
      });
      return {
        stem: `\\(ABC\\) is a right-angled triangle with angle \\(ABC = 90^{\\circ}\\)\n\\(${p} = ${small}\\) cm and \\(${q} = ${big}\\) cm.`,
        diagram: { svg, alt: `Right-angled triangle ABC with the right angle at B, ${p} = ${small} cm and ${q} = ${big} cm.` },
        parts
      };
    }
    if (difficulty === "medium") {
      const d = Math.round(s * 4) / 2 + 5; // horizontal distance, m
      if (v === 0) {
        // observer: eye A at height h = 1.x m above B; building CD; angle of elevation of D from A = t
        const h = 1.4 + (u % 5) / 10;
        const rise = d * Math.tan(rad(t));
        const total = h + rise;
        const svg = renderFigure({
          points: { B: [0, 0], A: [0, 1], C: [6, 0], E: [6, 1], D: [6, 1 + 6 * Math.tan(rad(Math.min(t, 55)))] },
          segments: [{ from: "B", to: "C" }, { from: "B", to: "A" }, { from: "C", to: "D" }, { from: "A", to: "D" }, { from: "A", to: "E", dashed: true }],
          angles: [{ at: "A", from: "E", to: "D", text: `${t}°` }],
          sideLabels: [{ from: "B", to: "C", text: `${d} m` }, { from: "A", to: "B", text: `${h.toFixed(1)} m` }],
          showPointNames: ["A", "B", "C", "D"]
        });
        parts.push({
          id: "a",
          label: "",
          stem: "Calculate the height \\(CD\\) of the building, giving your answer to 3 significant figures.",
          boxes: [
            { id: "r", label: "Working: the height of \\(D\\) above \\(A\\)", answer: three(rise) },
            { id: "h", label: "\\(CD =\\)", answer: three(total), commonErrors: s3(rise) === s3(total) ? [] : [{ match: three(rise), feedback: `Add the ${h.toFixed(1)} m: the angle is measured from \\(A\\), not from the ground.` }] }
          ],
          rule: { kind: "final", final: "h", marks: 3, method: [{ box: "r", marks: 1 }] },
          markScheme: [`M1 for \\(${d} \\times \\tan ${t}^{\\circ}\\)`, `M1 for adding ${h.toFixed(1)}`, `A1 for awrt ${s3(total)}`],
          explanation: `The dashed line from \\(A\\) is horizontal, ${d} m long.\nHeight of \\(D\\) above \\(A\\) \\(= ${d} \\times \\tan ${t}^{\\circ} = ${s3(rise)}\\) m\n\\(CD = ${s3(rise)} + ${h.toFixed(1)} = ${s3(total)}\\) m`
        });
        return {
          stem: `A person stands at \\(B\\) on level ground, ${d} m from the foot \\(C\\) of a building \\(CD\\)\nTheir eye, \\(A\\), is ${h.toFixed(1)} m vertically above \\(B\\)\nFrom \\(A\\), the top \\(D\\) of the building is at an angle of elevation of \\(${t}^{\\circ}\\)`,
          diagram: { svg, alt: `A person's eye A is ${h.toFixed(1)} m above B on level ground; a building CD stands ${d} m away. The angle of elevation of D from A is ${t} degrees.` },
          parts
        };
      }
      // tower PQ of height H; angle of depression of R from P = t; find QR, then the line of sight PR
      const H = Math.round(s * 2);
      const qr = H / Math.tan(rad(t));
      const pr = H / Math.sin(rad(t));
      const svg = renderFigure({
        points: { Q: [0, 0], P: [0, 3], R: [3 / Math.tan(rad(Math.min(Math.max(t, 25), 65))), 0], S: [3, 3] },
        segments: [{ from: "Q", to: "R" }, { from: "Q", to: "P" }, { from: "P", to: "R" }, { from: "P", to: "S", dashed: true }],
        angles: [{ at: "P", from: "S", to: "R", text: `${t}°` }, { at: "Q", from: "R", to: "P", right: true }],
        sideLabels: [{ from: "Q", to: "P", text: `${H} m` }],
        showPointNames: ["P", "Q", "R"]
      });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the distance \\(QR\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "qr", label: "", answer: three(qr), commonErrors: s3(qr) === s3(H * Math.tan(rad(t))) ? [] : [{ match: three(H * Math.tan(rad(t))), feedback: `Angle \\(PRQ\\) is \\(${t}^{\\circ}\\) (alternate angles), and \\(PQ\\) is opposite it: \\(QR = \\frac{${H}}{\\tan ${t}^{\\circ}}\\).` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${H}}{\\tan ${t}^{\\circ}}\\)`, `A1 for awrt ${s3(qr)}`],
          explanation: `The angle of depression equals angle \\(PRQ\\) (alternate angles), so \\(\\tan ${t}^{\\circ} = \\frac{${H}}{QR}\\)\n\\(QR = \\frac{${H}}{\\tan ${t}^{\\circ}} = ${s3(qr)}\\) m`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the distance \\(PR\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "pr", label: "", answer: three(pr) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for awrt ${s3(pr)} (ft their \\(QR\\))`],
          explanation: `\\(PR = \\frac{${H}}{\\sin ${t}^{\\circ}} = ${s3(pr)}\\) m (or Pythagoras with \\(QR\\))`
        }
      );
      return {
        stem: `\\(PQ\\) is a vertical tower of height ${H} m standing on horizontal ground at \\(Q\\)\n\\(R\\) is a point on the ground. The angle of depression of \\(R\\) from \\(P\\) is \\(${t}^{\\circ}\\)`,
        diagram: { svg, alt: `A vertical tower PQ, ${H} m tall, with R on the ground. The angle of depression of R from P is ${t} degrees.` },
        parts
      };
    }
    // two points X (farther) and Y (nearer) in line with the foot F of a tower FT; XY = d
    const d = Math.round(s * 2);
    const alpha = t - 10 - 3 * u; // at X, the smaller angle
    const beta = t;
    const yf = d / (Math.tan(rad(beta)) / Math.tan(rad(alpha)) - 1);
    const height = yf * Math.tan(rad(beta));
    const X: Vec = [0, 0];
    const F: Vec = [8, 0];
    const Y: Vec = [4.5, 0];
    const T: Vec = [8, 3.5];
    const svg = renderFigure({
      points: { X, Y, F, T },
      segments: [{ from: "X", to: "F" }, { from: "F", to: "T" }, { from: "X", to: "T" }, { from: "Y", to: "T" }],
      angles: [{ at: "X", from: "F", to: "T", text: `${alpha}°` }, { at: "Y", from: "F", to: "T", text: `${beta}°` }, { at: "F", from: "T", to: "X", right: true }],
      sideLabels: [{ from: "X", to: "Y", text: `${d} m` }]
    });
    parts.push({
      id: "a",
      label: "",
      stem: "Calculate the height \\(FT\\) of the tower, giving your answer to 3 significant figures.",
      boxes: [
        { id: "yf", label: "Working: the distance \\(YF\\)", answer: three(yf) },
        { id: "h", label: "\\(FT =\\)", answer: three(height) }
      ],
      rule: { kind: "final", final: "h", marks: 4, method: [{ box: "yf", marks: 2 }] },
      markScheme: [
        `M1 for \\(FT = YF \\tan ${beta}^{\\circ}\\) and \\(FT = (YF + ${d}) \\tan ${alpha}^{\\circ}\\)`,
        `M1 for \\(YF(\\tan ${beta}^{\\circ} - \\tan ${alpha}^{\\circ}) = ${d}\\tan ${alpha}^{\\circ}\\) (or another complete method, e.g. the sine rule in triangle \\(XYT\\))`,
        `M1 for \\(YF = ${s3(yf)}\\) used`,
        `A1 for awrt ${s3(height)}`
      ],
      explanation: `Let \\(YF = y\\). Then \\(FT = y\\tan ${beta}^{\\circ}\\) and \\(FT = (y + ${d})\\tan ${alpha}^{\\circ}\\)\n\\(y(\\tan ${beta}^{\\circ} - \\tan ${alpha}^{\\circ}) = ${d}\\tan ${alpha}^{\\circ}\\), so \\(y = ${s3(yf)}\\) m\n\\(FT = ${s3(yf)} \\times \\tan ${beta}^{\\circ} = ${s3(height)}\\) m`
    });
    return {
      stem: `\\(FT\\) is a vertical tower on horizontal ground. \\(X\\), \\(Y\\) and \\(F\\) lie in a straight line on the ground, with \\(XY = ${d}\\) m.\nThe angle of elevation of \\(T\\) is \\(${alpha}^{\\circ}\\) from \\(X\\) and \\(${beta}^{\\circ}\\) from \\(Y\\)`,
      diagram: { svg, alt: `A tower FT with X and Y on the ground in line with F, XY = ${d} m. Angles of elevation of T: ${alpha} degrees from X and ${beta} degrees from Y.` },
      parts
    };
  }
});
