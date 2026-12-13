// PY3 on Paper 2: Pythagoras' theorem in 3D (pattern catalogue: pythagoras.md).
// Easy: a cuboid: the diagonal of its base (M1 A1) and the diagonal of a side face (B1).
// Medium: the space diagonal AG of a cuboid (M1 base diagonal, M1 AG², A1); or the vertical
// height of a square-based pyramid from its slant edge (M1 half-diagonal, M1 height², A1).
// Hard: a missing edge from the surface area (M1 equation, A1), then the space diagonal (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Figure, type Vec } from "@/features/content/diagrams/geometry";

type Params = { l: number; w: number; h: number; v: number };

const fmt1 = (v: number) => v.toFixed(1);
const one = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "dp" as const, dp: 1 } });

/** A cuboid in oblique projection: base ABCD (D at the back left, hidden), top EFGH above it. */
function cuboid(l: number, w: number, h: number): Figure {
  const s = 6 / Math.max(l, w, h);
  const [L, W, H] = [l * s, Math.max(w * s * 0.5, 1.6), Math.max(h * s, 1.5)];
  const off: Vec = [W * 0.8, W * 0.6];
  const P = (x: number, y: number): Vec => [x, y];
  const A = P(0, 0), B = P(L, 0), C = P(L + off[0], off[1]), D = P(off[0], off[1]);
  const up = (p: Vec): Vec => [p[0], p[1] + H];
  return {
    points: { A, B, C, D, E: up(A), F: up(B), G: up(C), H: up(D) },
    segments: [
      { from: "A", to: "B" }, { from: "B", to: "C" }, { from: "C", to: "D", dashed: true }, { from: "D", to: "A", dashed: true },
      { from: "E", to: "F" }, { from: "F", to: "G" }, { from: "G", to: "H" }, { from: "H", to: "E" },
      { from: "A", to: "E" }, { from: "B", to: "F" }, { from: "C", to: "G" }, { from: "D", to: "H", dashed: true }
    ],
    sideLabels: [{ from: "A", to: "B", text: `${l} cm` }, { from: "B", to: "C", text: `${w} cm` }, { from: "B", to: "F", text: `${h} cm` }]
  };
}

export default defineTemplate<Params>({
  id: "mb2-pythagoras-three-d",
  subject: "maths-b",
  paper: 2,
  topic: "pythagoras",
  specRefs: ["6F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PY3: diagonals of cuboids, the height of a pyramid, and an edge from the surface area",
  pick: (rng) => ({ l: rng.int(4, 20), w: rng.int(3, 15), h: rng.int(2, 14), v: rng.int(0, 1) }),
  accept: ({ l, w, h }) => l !== w && w !== h && l !== h,
  build: ({ l, w, h, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    const base = Math.hypot(l, w);
    const space = Math.hypot(l, w, h);
    const edges = `\\(AB = ${l}\\) cm, \\(BC = ${w}\\) cm and \\(BF = ${h}\\) cm`;
    if (difficulty === "easy") {
      const face = Math.hypot(l, h);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the length of \\(AC\\), giving your answer to 1 decimal place.",
          boxes: [{ id: "ac", label: "", answer: one(base) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${l}^{2} + ${w}^{2}\\)`, `A1 for ${fmt1(base)}`],
          explanation: `Triangle \\(ABC\\) has a right angle at \\(B\\): \\(AC^{2} = ${l}^{2} + ${w}^{2} = ${l * l + w * w}\\)\n\\(AC = ${fmt1(base)}\\) cm`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the length of \\(AF\\), giving your answer to 1 decimal place.",
          boxes: [{ id: "af", label: "", answer: one(face) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${fmt1(face)}`],
          explanation: `Triangle \\(ABF\\) has a right angle at \\(B\\): \\(AF = \\sqrt{${l}^{2} + ${h}^{2}} = \\sqrt{${l * l + h * h}} = ${fmt1(face)}\\) cm`
        }
      );
      return { stem: `The diagram shows a cuboid \\(ABCDEFGH\\)\n${edges}`, diagram: { svg: renderFigure(cuboid(l, w, h)), alt: `A cuboid ABCDEFGH with base ABCD and top EFGH; AB = ${l} cm, BC = ${w} cm, BF = ${h} cm.` }, parts };
    }
    if (difficulty === "medium" && v === 1) {
      // square-based pyramid VPQRS, base side 2l... side s = l, slant edge e
      const s = l;
      const e = Math.max(h + Math.ceil(s * 0.75), Math.ceil(s * 0.8) + 2) + (w % 4);
      const half = (s * Math.SQRT2) / 2;
      const height = Math.sqrt(e * e - half * half);
      const fig: Figure = {
        points: { P: [0, 0], Q: [5, 0], R: [7, 1.5], S: [2, 1.5], M: [3.5, 0.75], V: [3.5, 5] },
        segments: [
          { from: "P", to: "Q" }, { from: "Q", to: "R" }, { from: "R", to: "S", dashed: true }, { from: "S", to: "P", dashed: true },
          { from: "V", to: "P" }, { from: "V", to: "Q" }, { from: "V", to: "R" }, { from: "V", to: "S", dashed: true },
          { from: "V", to: "M", dashed: true }, { from: "P", to: "R", dashed: true }
        ],
        sideLabels: [{ from: "P", to: "Q", text: `${s} cm` }, { from: "Q", to: "V", text: `${e} cm` }]
      };
      parts.push({
        id: "a",
        label: "",
        stem: "Calculate the height \\(VM\\) of the pyramid, giving your answer to 1 decimal place.",
        boxes: [
          { id: "pm", label: "Working: the length of \\(PM\\)", answer: { type: "number", value: half, accuracy: { kind: "sf", sf: 3 } } },
          { id: "vm", label: "\\(VM =\\)", answer: one(height) }
        ],
        rule: { kind: "final", final: "vm", marks: 3, method: [{ box: "pm", marks: 1 }] },
        markScheme: [`M1 for \\(PM = \\frac{1}{2}\\sqrt{${s}^{2} + ${s}^{2}}\\) (\\(= ${Number(half.toPrecision(4))}\\))`, `M1 for \\(${e}^{2} - PM^{2}\\)`, `A1 for ${fmt1(height)}`],
        explanation: `\\(PR = \\sqrt{${s}^{2} + ${s}^{2}} = ${Number((2 * half).toPrecision(4))}\\), so \\(PM = ${Number(half.toPrecision(4))}\\) cm\n\\(VM^{2} = ${e}^{2} - PM^{2} = ${e * e} - ${(s * s) / 2} = ${e * e - (s * s) / 2}\\)\n\\(VM = ${fmt1(height)}\\) cm`
      });
      return {
        stem: `The diagram shows a pyramid with a square base \\(PQRS\\) and vertex \\(V\\)\n\\(M\\) is the centre of the base and \\(V\\) is vertically above \\(M\\)\nEach side of the base is ${s} cm, and each sloping edge is ${e} cm.`,
        diagram: { svg: renderFigure(fig), alt: `A square-based pyramid PQRS with vertex V above the centre M of the base; PQ = ${s} cm and VQ = ${e} cm.` },
        parts
      };
    }
    let stem = `The diagram shows a cuboid \\(ABCDEFGH\\)\n${edges}`;
    if (difficulty === "hard") {
      const area = 2 * (l * w + l * h + w * h);
      stem = `The diagram shows a cuboid \\(ABCDEFGH\\)\n\\(AB = ${l}\\) cm and \\(BF = ${h}\\) cm\nThe total surface area of the cuboid is ${area} cm\\(^{2}\\)`;
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Find the length of \\(BC\\)",
        boxes: [
          { id: "eq", label: "Working: an equation in \\(x\\), where \\(BC = x\\) cm", answer: { type: "equation", value: `2*(${l}*x + ${l * h} + ${h}*x) = ${area}`, variables: ["x"] } },
          { id: "bc", label: "\\(BC =\\)", answer: { type: "number", value: w } }
        ],
        rule: { kind: "final", final: "bc", marks: 2, method: [{ box: "eq", marks: 1 }] },
        markScheme: [`M1 for \\(2(${l}x + ${l * h} + ${h}x) = ${area}\\)`, `A1 for ${w}`],
        explanation: `\\(2(${l}x + ${l} \\times ${h} + ${h}x) = ${area}\\)\n\\(${l + h}x + ${l * h} = ${area / 2}\\), so \\(${l + h}x = ${area / 2 - l * h}\\) and \\(x = ${w}\\)`
      });
    }
    const lab = difficulty === "hard" ? "(b)" : "";
    parts.push({
      id: difficulty === "hard" ? "b" : "a",
      label: lab,
      stem: "Calculate the length of \\(AG\\), giving your answer to 1 decimal place.",
      boxes: [
        { id: "ac", label: "Working: the length of \\(AC\\)", answer: { type: "number", value: base, accuracy: { kind: "sf", sf: 3 } } },
        { id: "ag", label: "\\(AG =\\)", answer: one(space) }
      ],
      rule: { kind: "final", final: "ag", marks: 3, method: [{ box: "ac", marks: 1 }] },
      markScheme: [`M1 for \\(AC^{2} = ${l}^{2} + ${w}^{2}\\)`, `M1 for \\(AG^{2} = AC^{2} + ${h}^{2}\\)`, `A1 for ${fmt1(space)}`],
      explanation: `\\(AC^{2} = ${l}^{2} + ${w}^{2} = ${l * l + w * w}\\)\nTriangle \\(ACG\\) has a right angle at \\(C\\): \\(AG^{2} = ${l * l + w * w} + ${h}^{2} = ${l * l + w * w + h * h}\\)\n\\(AG = ${fmt1(space)}\\) cm`
    });
    return { stem, diagram: { svg: renderFigure({ ...cuboid(l, w, h), ...(difficulty === "hard" ? { sideLabels: cuboid(l, w, h).sideLabels!.filter((sl) => !(sl.from === "B" && sl.to === "C")) } : {}), segments: [...cuboid(l, w, h).segments!, { from: "A", to: "G", dashed: true }, { from: "A", to: "C", dashed: true }] }), alt: `A cuboid ABCDEFGH with base ABCD and top EFGH, with the diagonals AC and AG drawn dashed.` }, parts };
  }
});
