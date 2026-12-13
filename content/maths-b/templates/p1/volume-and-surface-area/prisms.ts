// VS1, VS2, VS3: prisms, cylinders and cuboids, exact answers in terms of π (pattern catalogue: volume-and-surface-area.md).
// Easy: a cuboid: volume (B1) and surface area (M1 A1).
// Medium: a cylinder: volume and curved surface area in terms of π (M1 A1 each); or a triangular prism:
// volume (M1 A1) and surface area (M1 A1).
// Hard: a cuboid with sides x, x + a and h has a given volume or surface area: x (M1 equation, M1, A1),
// then the other measure (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { a: number; b: number; c: number; v: number };

/** A multiple of π as an exact answer, e.g. 36π. */
const piSpec = (k: number) => ({ type: "exact" as const, value: `${k}π` });

export default defineTemplate<Params>({
  id: "mb1-volume-and-surface-area-prisms",
  subject: "maths-b",
  paper: 1,
  topic: "volume-and-surface-area",
  specRefs: ["7C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "VS1, VS2, VS3: cuboids, prisms and cylinders, exact answers in terms of π, and an unknown side from a volume",
  pick: (rng) => ({ a: rng.int(2, 15), b: rng.int(2, 15), c: rng.int(2, 15), v: rng.int(0, 1) }),
  accept: ({ a, b, c, v }, difficulty) => {
    if (difficulty === "easy") return a !== b && b !== c && a !== c;
    if (difficulty === "medium") return v === 0 ? a >= 3 && a <= 10 : true;
    return a <= 8 && b <= 10 && c <= 12;
  },
  build: ({ a, b, c, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const vol = a * b * c;
      const sa = 2 * (a * b + b * c + a * c);
      stem = `A cuboid measures ${a} cm by ${b} cm by ${c} cm.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the volume of the cuboid.",
          boxes: [{ id: "v", label: "", answer: { type: "number", value: vol } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${vol}`],
          explanation: `Volume \\(= ${a} \\times ${b} \\times ${c} = ${vol}\\) cm\\(^{3}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the total surface area of the cuboid.",
          boxes: [{ id: "s", label: "", answer: { type: "number", value: sa }, commonErrors: [{ match: { type: "number", value: sa / 2 }, feedback: "A cuboid has six faces: each of the three different faces appears twice." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(2(${a} \\times ${b} + ${b} \\times ${c} + ${a} \\times ${c})\\)`, `A1 for ${sa}`],
          explanation: `Faces: \\(${a} \\times ${b} = ${a * b}\\), \\(${b} \\times ${c} = ${b * c}\\), \\(${a} \\times ${c} = ${a * c}\\), each twice.\nSurface area \\(= 2(${a * b} + ${b * c} + ${a * c}) = ${sa}\\) cm\\(^{2}\\)`
        }
      );
      return { stem, parts };
    }
    if (difficulty === "medium") {
      if (v === 0) {
        // cylinder radius a, height b
        const vol = a * a * b;
        const curved = 2 * a * b;
        stem = `A solid cylinder has radius ${a} cm and height ${b} cm.`;
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: "Work out the volume of the cylinder. Give your answer in terms of \\(\\pi\\)",
            boxes: [{ id: "v", label: "", answer: piSpec(vol), commonErrors: [{ match: piSpec(2 * a * b), feedback: "Volume is \\(\\pi r^{2}h\\): square the radius." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\pi \\times ${a}^{2} \\times ${b}\\)`, `A1 for \\(${vol}\\pi\\)`],
            explanation: `Volume \\(= \\pi r^{2}h = \\pi \\times ${a}^{2} \\times ${b} = ${vol}\\pi\\) cm\\(^{3}\\)`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Work out the total surface area of the cylinder. Give your answer in terms of \\(\\pi\\)",
            boxes: [{ id: "s", label: "", answer: piSpec(curved + 2 * a * a), commonErrors: [{ match: piSpec(curved), feedback: "Add the two circular ends to the curved surface." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(2\\pi \\times ${a} \\times ${b} + 2\\pi \\times ${a}^{2}\\)`, `A1 for \\(${curved + 2 * a * a}\\pi\\)`],
            explanation: `Curved surface \\(= 2\\pi rh = ${curved}\\pi\\); two ends \\(= 2\\pi r^{2} = ${2 * a * a}\\pi\\)\nTotal \\(= ${curved + 2 * a * a}\\pi\\) cm\\(^{2}\\)`
          }
        );
      } else {
        // right-angled triangular prism: legs from a triple, length c
        const T = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]][a % 5];
        const [p, q, r] = T;
        const L = b + 3;
        const area = (p * q) / 2;
        const vol = area * L;
        const sa = 2 * area + (p + q + r) * L;
        stem = `A prism has a cross-section that is a right-angled triangle with sides ${p} cm, ${q} cm and ${r} cm.\nThe prism is ${L} cm long.`;
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: "Work out the volume of the prism.",
            boxes: [{ id: "v", label: "", answer: { type: "number", value: vol }, commonErrors: [{ match: { type: "number", value: p * q * L }, feedback: "The cross-section is a triangle: half of base × height." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{1}{2} \\times ${p} \\times ${q} \\times ${L}\\)`, `A1 for ${vol}`],
            explanation: `The right angle is between the ${p} cm and ${q} cm sides, so the cross-section is \\(\\frac{1}{2} \\times ${p} \\times ${q} = ${area}\\) cm\\(^{2}\\)\nVolume \\(= ${area} \\times ${L} = ${vol}\\) cm\\(^{3}\\)`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Work out the total surface area of the prism.",
            boxes: [{ id: "s", label: "", answer: { type: "number", value: sa } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(2 \\times ${area} + (${p} + ${q} + ${r}) \\times ${L}\\)`, `A1 for ${sa}`],
            explanation: `Two triangles: \\(2 \\times ${area} = ${2 * area}\\); three rectangles: \\((${p} + ${q} + ${r}) \\times ${L} = ${(p + q + r) * L}\\)\nTotal \\(= ${sa}\\) cm\\(^{2}\\)`
          }
        );
      }
      return { stem, parts };
    }
    // hard: cuboid x by (x + a) by c with a given volume → x² + ax − V/c = 0, x = b
    const x = b;
    const vol = x * (x + a) * c;
    const sa = 2 * (x * (x + a) + x * c + (x + a) * c);
    stem = `A cuboid has length \\((x + ${a})\\) cm, width \\(x\\) cm and height ${c} cm.\nIts volume is ${vol} cm\\(^{3}\\)`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [
          { id: "q", label: "Working: a quadratic equation in \\(x\\)", answer: { type: "equation", value: `${c}*x*(x + ${a}) = ${vol}`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x }, commonErrors: [{ match: { type: "number", value: -(x + a) }, feedback: "A length can't be negative." }] }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "q", marks: 1 }] },
        markScheme: [`M1 for \\(${c}x(x + ${a}) = ${vol}\\)`, `M1 for \\(x^{2} + ${a}x - ${vol / c} = 0\\) solved, e.g. \\((x - ${x})(x + ${x + a}) = 0\\)`, `A1 for ${x}`],
        explanation: `\\(${c}x(x + ${a}) = ${vol}\\), so \\(x^{2} + ${a}x - ${vol / c} = 0\\)\n\\((x - ${x})(x + ${x + a}) = 0\\); a length is positive, so \\(x = ${x}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Work out the total surface area of the cuboid.",
        boxes: [{ id: "s", label: "", answer: { type: "number", value: sa } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${sa} (ft their \\(x\\))`],
        explanation: `Sides ${x}, ${x + a} and ${c} cm: \\(2(${x * (x + a)} + ${x * c} + ${(x + a) * c}) = ${sa}\\) cm\\(^{2}\\)`
      }
    );
    return { stem, parts };
  }
});
