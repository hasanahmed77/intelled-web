// CT2, CT4, CT1 on Paper 2: circle facts with calculator lengths and angles (pattern catalogue: circle-theorems.md).
// Easy: a tangent from P: its length (M1 tangent ⟂ radius, A1) and angle OPT (M1 trig, A1), 3 s.f.
// Medium: a cyclic quadrilateral with opposite angles in terms of x: x (M1 sum 180, A1) and an angle
// (B1); then the angle between the tangent at A and AB (alternate segment, B1).
// Hard: a chord of a given length: the angle it subtends at the centre (M1 A1), the angle at a point
// on the major arc (B1 ft) and the distance from the centre to the chord (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { r: number; d: number; x: number; p: number; q: number };

const on = (deg: number, r = 5): Vec => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const DEG = 180 / Math.PI;
const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const term = (k: number, b: number) => `${k === 1 ? "" : k}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;

export default defineTemplate<Params>({
  id: "mb2-circle-theorems-calculations",
  subject: "maths-b",
  paper: 2,
  topic: "circle-theorems",
  specRefs: ["6K", "6L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CT1, CT2, CT4: tangent lengths and angles, cyclic quadrilaterals in x, and chords with trigonometry",
  pick: (rng) => ({ r: rng.int(30, 150) / 10, d: rng.int(40, 300) / 10, x: rng.int(15, 45), p: rng.int(1, 4), q: rng.int(-30, 30) }),
  accept: ({ r, d, x, p, q }, difficulty) => {
    if (difficulty === "easy") return d > r * 1.3;
    if (difficulty === "medium") {
      // angle A = p·x + q and angle C = (p + 1)·x + c2, with c2 chosen so A + C = 180
      const A = p * x + q;
      const c2 = 180 - A - (p + 1) * x;
      return A >= 50 && A <= 130 && A !== 90 && q % 5 === 0 && Math.abs(c2) <= 90;
    }
    return d < 1.7 * r && d > 0.5 * r; // d is the chord length here
  },
  build: ({ r, d, x, p, q }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    if (difficulty === "easy") {
      const pt = Math.sqrt(d * d - r * r);
      const ang = Math.asin(r / d) * DEG;
      const half = Math.acos(r / d) * DEG;
      figure = {
        points: { O: [0, 0], T: on(half), P: [5 / Math.cos(half / DEG), 0] },
        circles: [{ centre: "O", radius: 5 }],
        polygons: [["O", "T", "P"]],
        angles: [{ at: "T", from: "O", to: "P", right: true }]
      };
      alt = `A circle with centre O. P is outside the circle and PT is a tangent touching the circle at T. Triangle OTP is drawn.`;
      stem = `\\(PT\\) is a tangent to a circle with centre \\(O\\), touching the circle at \\(T\\)\nThe radius of the circle is ${r} cm and \\(OP = ${d}\\) cm.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the length of \\(PT\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "pt", label: "", answer: three(pt), commonErrors: [{ match: three(Math.hypot(d, r)), feedback: "\\(OP\\) is the hypotenuse (opposite the right angle at \\(T\\)), so subtract the squares." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${d}^{2} - ${r}^{2}\\) (angle \\(OTP = 90^{\\circ}\\))`, `A1 for awrt ${s3(pt)}`],
          explanation: `A tangent is perpendicular to the radius, so angle \\(OTP = 90^{\\circ}\\)\n\\(PT = \\sqrt{${d}^{2} - ${r}^{2}} = ${s3(pt)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the size of angle \\(OPT\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "ang", label: "", answer: three(ang), commonErrors: s3(ang) === s3(half) ? [] : [{ match: three(half), feedback: "That is angle \\(TOP\\). For angle \\(OPT\\), \\(OT\\) is the opposite side." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sin OPT = \\frac{${r}}{${d}}\\) (oe)`, `A1 for awrt ${s3(ang)}`],
          explanation: `\\(\\sin OPT = \\frac{OT}{OP} = \\frac{${r}}{${d}}\\)\nAngle \\(OPT = ${s3(ang)}^{\\circ}\\)`
        }
      );
    } else if (difficulty === "medium") {
      const A = p * x + q;
      const k2 = p + 1;
      const c2 = 180 - A - k2 * x;
      const C = 180 - A;
      // (c): angle ADB is given (half of angle C, so it fits in triangle ABD); the tangent-chord angle equals it
      const adb = Math.round(C / 2);
      figure = {
        points: { O: [0, 0], A: on(200), B: on(110), C: on(20), D: on(-80) },
        circles: [{ centre: "O", radius: 5 }],
        polygons: [["A", "B", "C", "D"]],
        segments: [{ from: "D", to: "B", dashed: true }]
      };
      alt = `A cyclic quadrilateral ABCD with the diagonal DB drawn dashed.`;
      stem = `\\(ABCD\\) is a cyclic quadrilateral.\nAngle \\(DAB = (${term(p, q)})^{\\circ}\\) and angle \\(BCD = (${term(k2, c2)})^{\\circ}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(x\\)",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: `(${p}*x + ${q}) + (${k2}*x + ${c2}) = 180`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } }
          ],
          rule: { kind: "final", final: "x", marks: 2, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(${term(p, q)} + ${term(k2, c2)} = 180\\) (opposite angles of a cyclic quadrilateral)`, `A1 for ${x}`],
          explanation: `Opposite angles of a cyclic quadrilateral add up to \\(180^{\\circ}\\):\n\\(${term(p, q)} + ${term(k2, c2)} = 180\\), so \\(${p + k2}x ${q + c2 >= 0 ? "+" : "-"} ${Math.abs(q + c2)} = 180\\) and \\(x = ${x}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the size of angle \\(BCD\\)",
          boxes: [{ id: "c", label: "", answer: { type: "number", value: C } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${C} (ft their \\(x\\))`],
          explanation: `\\(${k2} \\times ${x} ${c2 >= 0 ? "+" : "-"} ${Math.abs(c2)} = ${C}^{\\circ}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `The line \\(EAF\\) is the tangent to the circle at \\(A\\), and angle \\(ADB = ${adb}^{\\circ}\\)\nFind the angle between the tangent and the chord \\(AB\\), on the side away from \\(D\\)`,
          boxes: [{ id: "t", label: "", answer: { type: "number", value: adb } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${adb} (alternate segment theorem)`],
          explanation: `The angle between a tangent and a chord equals the angle in the alternate segment: \\(${adb}^{\\circ}\\)`
        }
      );
    } else {
      // chord AB of length d in a circle of radius r
      const centre = 2 * Math.asin(d / (2 * r)) * DEG;
      const dist = Math.sqrt(r * r - (d / 2) ** 2);
      const half = centre / 2;
      figure = {
        points: { O: [0, 0], A: on(-90 - half), B: on(-90 + half), C: on(90), M: [0, on(-90 + half)[1]] },
        circles: [{ centre: "O", radius: 5 }],
        segments: [{ from: "A", to: "B" }, { from: "O", to: "A" }, { from: "O", to: "B" }, { from: "C", to: "A" }, { from: "C", to: "B" }, { from: "O", to: "M", dashed: true }],
        angles: [{ at: "M", from: "B", to: "O", right: true }]
      };
      alt = `A circle with centre O and a chord AB. C is on the major arc and is joined to A and B. O is joined to A and B, and M is the foot of the perpendicular from O to AB.`;
      stem = `\\(A\\), \\(B\\) and \\(C\\) are points on a circle with centre \\(O\\) and radius ${r} cm. \\(C\\) is on the major arc \\(AB\\)\nThe chord \\(AB = ${d}\\) cm, and \\(M\\) is the midpoint of \\(AB\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the size of angle \\(AOB\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "aob", label: "", answer: three(centre) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sin AOM = \\frac{${d / 2}}{${r}}\\) (oe, e.g. the cosine rule)`, `A1 for awrt ${s3(centre)}`],
          explanation: `Triangle \\(OMB\\) has a right angle at \\(M\\), with \\(MB = ${d / 2}\\) cm.\n\\(\\sin BOM = \\frac{${d / 2}}{${r}}\\), so angle \\(BOM = ${s3(half)}^{\\circ}\\) and angle \\(AOB = ${s3(centre)}^{\\circ}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Write down the size of angle \\(ACB\\), to 3 significant figures.",
          boxes: [{ id: "acb", label: "", answer: three(half) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for awrt ${s3(half)} (ft their (a) ÷ 2)`],
          explanation: `The angle at the centre is twice the angle at the circumference: \\(${s3(centre)} \\div 2 = ${s3(half)}^{\\circ}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Calculate the length of \\(OM\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "om", label: "", answer: three(dist) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${r}^{2} - ${d / 2}^{2}\\)`, `A1 for awrt ${s3(dist)}`],
          explanation: `\\(OM = \\sqrt{${r}^{2} - ${d / 2}^{2}} = ${s3(dist)}\\) cm`
        }
      );
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
