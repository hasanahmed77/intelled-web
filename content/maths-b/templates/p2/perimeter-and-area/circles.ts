// PA4 on Paper 2: circles and shapes made with semicircles (pattern catalogue: perimeter-and-area.md).
// Easy: a circle from its diameter: circumference (M1 A1) and area (M1 A1), 3 s.f.
// Medium: a rectangle with a semicircle on one side: perimeter (M1 A1) and area (M1 A1), 3 s.f.
// Hard: a track (a rectangle with a semicircle on each end) with a given perimeter: the diameter
// (M1 equation, A1) and the area enclosed (M1 A1), 3 s.f.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { d: number; l: number; p: number };

const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const arc = (c: Vec, r: number, from: number, to: number, n = 12): Vec[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });

export default defineTemplate<Params>({
  id: "mb2-perimeter-and-area-circles",
  subject: "maths-b",
  paper: 2,
  topic: "perimeter-and-area",
  specRefs: ["7A", "7B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PA4: circumference and area of circles, shapes with semicircles, and a track with a given perimeter",
  pick: (rng) => ({ d: rng.int(30, 250) / 10, l: rng.int(40, 300) / 10, p: rng.int(150, 900) / 10 }),
  accept: ({ d, l, p }, difficulty) => {
    if (difficulty === "hard") {
      const dd = (p - 2 * l) / Math.PI;
      return dd > 2 && dd < l;
    }
    return l > d * 0.8;
  },
  build: ({ d, l, p }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const C = Math.PI * d;
      const A = Math.PI * (d / 2) ** 2;
      stem = `A circle has a diameter of ${d} cm.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the circumference of the circle, giving your answer to 3 significant figures.",
          boxes: [{ id: "c", label: "", answer: three(C), commonErrors: [{ match: three(2 * Math.PI * d), feedback: "\\(2\\pi r\\) uses the radius; with the diameter it's \\(\\pi d\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\pi \\times ${d}\\)`, `A1 for awrt ${s3(C)}`],
          explanation: `Circumference \\(= \\pi d = \\pi \\times ${d} = ${s3(C)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the area of the circle, giving your answer to 3 significant figures.",
          boxes: [{ id: "a", label: "", answer: three(A), commonErrors: [{ match: three(Math.PI * d * d), feedback: "Use the radius, half the diameter: \\(\\pi r^{2}\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\pi \\times ${d / 2}^{2}\\)`, `A1 for awrt ${s3(A)}`],
          explanation: `Radius \\(= ${d / 2}\\) cm. Area \\(= \\pi r^{2} = \\pi \\times ${d / 2}^{2} = ${s3(A)}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "medium") {
      // rectangle l × d with a semicircle (diameter d) on the right-hand side
      const r = d / 2;
      const per = 2 * l + d + Math.PI * r;
      const area = l * d + (Math.PI * r * r) / 2;
      const k = 6 / Math.max(l, d);
      const pts = arc([l * k, (d * k) / 2], (d * k) / 2, -90, 90);
      const points: Record<string, Vec> = { A: [0, 0], B: [l * k, 0], C: [l * k, d * k], D: [0, d * k] };
      pts.forEach((q, i) => (points[`P${i}`] = q));
      const fig: Figure = {
        points,
        segments: [{ from: "D", to: "A" }, { from: "A", to: "B" }, { from: "C", to: "D" }, { from: "B", to: "C", dashed: true }, ...pts.slice(1).map((_, i) => ({ from: `P${i}`, to: `P${i + 1}` }))],
        sideLabels: [{ from: "B", to: "A", text: `${l} cm` }, { from: "A", to: "D", text: `${d} cm` }],
        showPointNames: false
      };
      stem = `The shape is made from a rectangle ${l} cm by ${d} cm and a semicircle.\nThe diameter of the semicircle is the ${d} cm side of the rectangle.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the perimeter of the shape, giving your answer to 3 significant figures.",
          boxes: [{ id: "p", label: "", answer: three(per), commonErrors: [{ match: three(2 * l + 2 * d + Math.PI * r), feedback: "The side the semicircle sits on is inside the shape, so it isn't part of the perimeter." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the arc \\(\\frac{1}{2} \\times \\pi \\times ${d}\\)`, `A1 for awrt ${s3(per)}`],
          explanation: `Arc \\(= \\frac{1}{2}\\pi \\times ${d} = ${s3(Math.PI * r)}\\) cm\nPerimeter \\(= ${l} + ${d} + ${l} + ${s3(Math.PI * r)} = ${s3(per)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the area of the shape, giving your answer to 3 significant figures.",
          boxes: [{ id: "a", label: "", answer: three(area), commonErrors: [{ match: three(l * d + Math.PI * r * r), feedback: "It's a semicircle: half of \\(\\pi r^{2}\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${l} \\times ${d} + \\frac{1}{2}\\pi \\times ${r}^{2}\\)`, `A1 for awrt ${s3(area)}`],
          explanation: `Rectangle: \\(${l} \\times ${d} = ${s3(l * d)}\\); semicircle: \\(\\frac{1}{2}\\pi \\times ${r}^{2} = ${s3((Math.PI * r * r) / 2)}\\)\nArea \\(= ${s3(area)}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, diagram: { svg: renderFigure(fig), alt: `A rectangle ${l} cm long and ${d} cm high with a semicircle on its right-hand side.` }, parts };
    }
    // a track: straight sides l, semicircular ends of diameter dd, perimeter p
    const dd = (p - 2 * l) / Math.PI;
    const area = l * dd + Math.PI * (dd / 2) ** 2;
    const k = 7 / (l + dd);
    const right = arc([l * k, (dd * k) / 2], (dd * k) / 2, -90, 90);
    const left = arc([0, (dd * k) / 2], (dd * k) / 2, 90, 270);
    const points: Record<string, Vec> = {};
    right.forEach((q, i) => (points[`R${i}`] = q));
    left.forEach((q, i) => (points[`L${i}`] = q));
    const fig: Figure = {
      points,
      segments: [
        { from: "L12", to: "R0" },
        { from: "R12", to: "L0" },
        ...right.slice(1).map((_, i) => ({ from: `R${i}`, to: `R${i + 1}` })),
        ...left.slice(1).map((_, i) => ({ from: `L${i}`, to: `L${i + 1}` }))
      ],
      sideLabels: [{ from: "R0", to: "L12", text: `${l} m` }],
      showPointNames: false
    };
    stem = `A running track is made of two straight sides, each ${l} m long, and two semicircular ends.\nThe perimeter of the track is ${p} m.`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Calculate the diameter of each semicircular end, giving your answer to 3 significant figures.",
        boxes: [
          { id: "eq", label: "Working: an equation in the diameter \\(d\\)", answer: { type: "equation", value: `2*${l} + pi*d = ${p}`, variables: ["d"] } },
          { id: "d", label: "\\(d =\\)", answer: three(dd) }
        ],
        rule: { kind: "final", final: "d", marks: 3, method: [{ box: "eq", marks: 2 }] },
        markScheme: [`M1 for the two ends making a full circle, \\(\\pi d\\)`, `M1 for \\(2 \\times ${l} + \\pi d = ${p}\\)`, `A1 for awrt ${s3(dd)}`],
        explanation: `The two semicircles make one circle, so the curved part is \\(\\pi d\\)\n\\(2 \\times ${l} + \\pi d = ${p}\\), so \\(\\pi d = ${+(p - 2 * l).toFixed(1)}\\) and \\(d = ${s3(dd)}\\) m`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Calculate the area enclosed by the track, giving your answer to 3 significant figures.",
        boxes: [{ id: "a", label: "", answer: three(area) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${l} \\times d + \\pi \\left(\\frac{d}{2}\\right)^{2}\\) with their \\(d\\)`, `A1 for awrt ${s3(area)}`],
        explanation: `Rectangle \\(${l} \\times ${s3(dd)}\\) plus a whole circle of radius \\(${s3(dd / 2)}\\):\n\\(${l} \\times ${s3(dd)} + \\pi \\times ${s3(dd / 2)}^{2} = ${s3(area)}\\) m\\(^{2}\\)`
      }
    );
    return { stem, diagram: { svg: renderFigure(fig), alt: `A running track: two parallel straight sides ${l} m long joined by a semicircle at each end.` }, parts };
  }
});
