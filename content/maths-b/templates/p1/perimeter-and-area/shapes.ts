// PA1, PA2, PA3: areas and perimeters of straight-sided shapes (pattern catalogue: perimeter-and-area.md).
// Easy: the area of a trapezium, triangle or parallelogram (M1 A1).
// Medium: a trapezium with an unknown parallel side and a given area (M1 equation, A1); or an
// L-shape: its area (M1 A1) and perimeter (B1).
// Hard: a rectangle x by (x + d) with a given area (M1 quadratic, M1 solve, A1), then its perimeter (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure } from "@/features/content/diagrams/geometry";

type Params = { a: number; b: number; h: number; v: number };

const fmt = (v: number) => String(Number(v.toPrecision(10)));

export default defineTemplate<Params>({
  id: "mb1-perimeter-and-area-shapes",
  subject: "maths-b",
  paper: 1,
  topic: "perimeter-and-area",
  specRefs: ["7A", "7B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PA1, PA2, PA3: areas of trapeziums, triangles and compound shapes, unknown lengths from an area, and a quadratic area problem",
  pick: (rng) => ({ a: rng.int(3, 20), b: rng.int(3, 20), h: rng.int(2, 15), v: rng.int(0, 2) }),
  accept: ({ a, b, h, v }, difficulty) => {
    if (difficulty === "easy") return v !== 0 || a !== b;
    if (difficulty === "medium") return v === 2 ? a > b + 2 && h > 3 && h < a : a !== b && ((a + b) * h) % 2 === 0;
    return h <= 12 && a >= 2 && a <= 12;
  },
  build: ({ a, b, h, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    let figure: Figure;
    let alt: string;
    if (difficulty === "easy") {
      if (v === 0) {
        // trapezium: parallel sides a (top), b (bottom), height h
        const area = ((a + b) * h) / 2;
        // the longer parallel side at the bottom, so the height line falls inside the shape
        const [top, bottom] = a < b ? [a, b] : [b, a];
        const off = (bottom - top) / 2;
        figure = {
          points: { A: [off, h], B: [off + top, h], C: [bottom, 0], D: [0, 0], H: [off, 0] },
          polygons: [["A", "B", "C", "D"]],
          segments: [{ from: "A", to: "H", dashed: true }],
          angles: [{ at: "H", from: "C", to: "A", right: true }],
          sideLabels: [{ from: "A", to: "B", text: `${top} cm` }, { from: "C", to: "D", text: `${bottom} cm` }, { from: "H", to: "A", text: `${h} cm` }],
          showPointNames: false
        };
        alt = `A trapezium with parallel sides ${a} cm and ${b} cm and perpendicular height ${h} cm.`;
        stem = `The diagram shows a trapezium. Its parallel sides are ${a} cm and ${b} cm long, and the perpendicular distance between them is ${h} cm.`;
        parts.push({
          id: "a",
          label: "",
          stem: "Work out the area of the trapezium.",
          boxes: [{ id: "area", label: "", answer: { type: "number", value: area }, commonErrors: [{ match: { type: "number", value: (a + b) * h }, feedback: "Halve it: the area is \\(\\frac{1}{2}(a + b)h\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{2}(${a} + ${b}) \\times ${h}\\)`, `A1 for ${fmt(area)}`],
          explanation: `Area \\(= \\frac{1}{2}(${a} + ${b}) \\times ${h} = ${fmt(area)}\\) cm\\(^{2}\\)`
        });
      } else {
        const tri = v === 1;
        const area = tri ? (a * h) / 2 : a * h;
        const off = Math.min(b, a) / 3;
        figure = tri
          ? { points: { A: [0, 0], B: [a, 0], C: [off, h], H: [off, 0] }, polygons: [["A", "B", "C"]], segments: [{ from: "C", to: "H", dashed: true }], angles: [{ at: "H", from: "B", to: "C", right: true }], sideLabels: [{ from: "B", to: "A", text: `${a} cm` }, { from: "H", to: "C", text: `${h} cm` }], showPointNames: false }
          : { points: { A: [0, 0], B: [a, 0], C: [a + off, h], D: [off, h], H: [off, 0] }, polygons: [["A", "B", "C", "D"]], segments: [{ from: "D", to: "H", dashed: true }], angles: [{ at: "H", from: "B", to: "D", right: true }], sideLabels: [{ from: "B", to: "A", text: `${a} cm` }, { from: "H", to: "D", text: `${h} cm` }], showPointNames: false };
        alt = tri ? `A triangle with base ${a} cm and perpendicular height ${h} cm.` : `A parallelogram with base ${a} cm and perpendicular height ${h} cm.`;
        stem = tri ? `The diagram shows a triangle with base ${a} cm and perpendicular height ${h} cm.` : `The diagram shows a parallelogram with base ${a} cm and perpendicular height ${h} cm.`;
        parts.push({
          id: "a",
          label: "",
          stem: `Work out the area of the ${tri ? "triangle" : "parallelogram"}.`,
          boxes: [{ id: "area", label: "", answer: { type: "number", value: area }, commonErrors: [{ match: { type: "number", value: tri ? a * h : (a * h) / 2 }, feedback: tri ? "A triangle is half of a rectangle: \\(\\frac{1}{2} \\times\\) base \\(\\times\\) height." : "A parallelogram's area is base \\(\\times\\) perpendicular height (no half)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [tri ? `M1 for \\(\\frac{1}{2} \\times ${a} \\times ${h}\\)` : `M1 for \\(${a} \\times ${h}\\)`, `A1 for ${fmt(area)}`],
          explanation: tri ? `Area \\(= \\frac{1}{2} \\times ${a} \\times ${h} = ${fmt(area)}\\) cm\\(^{2}\\)` : `Area \\(= ${a} \\times ${h} = ${fmt(area)}\\) cm\\(^{2}\\)`
        });
      }
    } else if (difficulty === "medium") {
      if (v !== 2) {
        // trapezium: parallel sides a and x (= b), height h, area given → x
        const area = ((a + b) * h) / 2;
        const off = Math.abs(b - a) / 2;
        const [top, bottom] = b < a ? [b, a] : [a, b];
        figure = {
          points: { A: [off, h], B: [off + top, h], C: [bottom, 0], D: [0, 0], H: [off, 0] },
          polygons: [["A", "B", "C", "D"]],
          segments: [{ from: "A", to: "H", dashed: true }],
          angles: [{ at: "H", from: "C", to: "A", right: true }],
          sideLabels: [{ from: "A", to: "B", text: b < a ? "x cm" : `${a} cm` }, { from: "C", to: "D", text: b < a ? `${a} cm` : "x cm" }, { from: "H", to: "A", text: `${h} cm` }],
          showPointNames: false
        };
        alt = `A trapezium with parallel sides ${a} cm and x cm and perpendicular height ${h} cm.`;
        stem = `The diagram shows a trapezium with parallel sides of ${a} cm and \\(x\\) cm.\nThe perpendicular height is ${h} cm and the area is ${fmt(area)} cm\\(^{2}\\)`;
        parts.push({
          id: "a",
          label: "",
          stem: "Find the value of \\(x\\)",
          boxes: [
            { id: "eq", label: "Working: an equation in \\(x\\)", answer: { type: "equation", value: `(${a} + x) * ${h} / 2 = ${area}`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: b } }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "eq", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{1}{2}(${a} + x) \\times ${h} = ${fmt(area)}\\)`, `M1 for \\(${a} + x = ${fmt((2 * area) / h)}\\)`, `A1 for ${b}`],
          explanation: `\\(\\frac{1}{2}(${a} + x) \\times ${h} = ${fmt(area)}\\)\n\\(${a} + x = ${fmt(area)} \\times 2 \\div ${h} = ${fmt((2 * area) / h)}\\), so \\(x = ${b}\\)`
        });
      } else {
        // L-shape: a × (h + 3) with an (a − b) × 3 corner cut from the top right
        const H = h + 3;
        const area = a * H - (a - b) * 3;
        const per = 2 * (a + H);
        figure = {
          points: { A: [0, 0], B: [a, 0], C: [a, h], D: [b, h], E: [b, H], F: [0, H] },
          polygons: [["A", "B", "C", "D", "E", "F"]],
          sideLabels: [{ from: "B", to: "A", text: `${a} cm` }, { from: "A", to: "F", text: `${H} cm` }, { from: "F", to: "E", text: `${b} cm` }, { from: "C", to: "B", text: `${h} cm` }],
          showPointNames: false
        };
        alt = `An L-shaped figure: the bottom is ${a} cm, the left side ${H} cm, the top ${b} cm and the right side ${h} cm; all corners are right angles.`;
        stem = `The diagram shows a shape made from rectangles. All its corners are right angles.\nThe bottom is ${a} cm, the left side is ${H} cm, the top is ${b} cm and the right side is ${h} cm.`;
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: "Work out the area of the shape.",
            boxes: [{ id: "area", label: "", answer: { type: "number", value: area } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for splitting into rectangles, e.g. \\(${a} \\times ${h} + ${b} \\times 3\\)`, `A1 for ${area}`],
            explanation: `The step is \\(${H} - ${h} = 3\\) cm high. Split into a ${a} by ${h} rectangle and a ${b} by 3 rectangle:\n\\(${a} \\times ${h} + ${b} \\times 3 = ${a * h} + ${b * 3} = ${area}\\) cm\\(^{2}\\)`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Work out the perimeter of the shape.",
            boxes: [{ id: "per", label: "", answer: { type: "number", value: per } }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${per}`],
            explanation: `The missing sides are \\(${a} - ${b} = ${a - b}\\) cm and \\(3\\) cm.\nPerimeter \\(= ${a} + ${H} + ${b} + 3 + ${a - b} + ${h} = ${per}\\) cm`
          }
        );
      }
    } else {
      // width x, length x + a; area x(x + a) = A with x = h
      const x = h;
      const A = x * (x + a);
      figure = {
        points: { A: [0, 0], B: [x + a, 0], C: [x + a, x], D: [0, x] },
        polygons: [["A", "B", "C", "D"]],
        sideLabels: [{ from: "B", to: "A", text: `(x + ${a}) cm` }, { from: "A", to: "D", text: "x cm" }],
        showPointNames: false
      };
      alt = `A rectangle with width x cm and length (x + ${a}) cm.`;
      stem = `A rectangle has width \\(x\\) cm and length \\((x + ${a})\\) cm.\nIts area is ${A} cm\\(^{2}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(x\\)",
          boxes: [
            { id: "q", label: "Working: a quadratic equation in \\(x\\)", answer: { type: "equation", value: `x^2 + ${a}*x - ${A} = 0`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x }, commonErrors: [{ match: { type: "number", value: -(x + a) }, feedback: "A length can't be negative: use the positive solution." }] }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "q", marks: 1 }] },
          markScheme: [`M1 for \\(x(x + ${a}) = ${A}\\), i.e. \\(x^{2} + ${a}x - ${A} = 0\\)`, `M1 for \\((x - ${x})(x + ${x + a}) = 0\\) (or the formula)`, `A1 for ${x} (the positive solution)`],
          explanation: `\\(x(x + ${a}) = ${A}\\), so \\(x^{2} + ${a}x - ${A} = 0\\)\n\\((x - ${x})(x + ${x + a}) = 0\\), so \\(x = ${x}\\) or \\(x = -${x + a}\\)\nA length is positive: \\(x = ${x}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the perimeter of the rectangle.",
          boxes: [{ id: "p", label: "", answer: { type: "number", value: 2 * (2 * x + a) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${2 * (2 * x + a)} (ft their \\(x\\))`],
          explanation: `\\(2(${x} + ${x + a}) = ${2 * (2 * x + a)}\\) cm`
        }
      );
    }
    return { stem, diagram: { svg: renderFigure(figure), alt }, parts };
  }
});
