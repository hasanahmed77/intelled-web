// MT2, MT4, MT5: describe a transformation from its matrix; images of a shape; areas (pattern
// catalogue: matrix-transformations.md).
// Easy: describe the transformation with a standard matrix: the type (B1) and its detail (B1: the
// mirror line, the angle and direction, or the scale factor); the image of a point (B1).
// Medium: a triangle's vertices and a general matrix: the image vertices (M1 A1), the area of the
// image (M1 |det| × area, A1).
// Hard: the image of a point is given; find the point (M1 the inverse, A1); the area of the object
// from the area of the image (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { REFLECTIONS, ROTATIONS, det, enlargement, inverse, matLatex, mul, type M } from "../../../lib/matrices";

type Params = { t: number; k: number; e: number[]; v: number[]; area: number };

const TYPE_ACCEPT: Record<string, string[]> = {
  reflection: ["reflection", "a reflection", "reflect", "reflected"],
  rotation: ["rotation", "a rotation", "rotate", "rotated"],
  enlargement: ["enlargement", "an enlargement", "enlarge", "enlarged"]
};
const sq = (e: number[]): M => [[e[0], e[1]], [e[2], e[3]]];

export default defineTemplate<Params>({
  id: "mb1-matrix-transformations-describe",
  subject: "maths-b",
  paper: 1,
  topic: "matrix-transformations",
  specRefs: ["5F", "8L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT2, MT4, MT5: describe a transformation from its matrix; images of vertices; the area of an image",
  pick: (rng) => ({
    t: rng.int(0, 7),
    k: rng.pick([-3, -2, 2, 3, 4, 5]),
    e: [rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4), rng.int(-3, 4)],
    v: [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)],
    area: rng.int(3, 12)
  }),
  accept: ({ e, v }, difficulty) => {
    if (difficulty === "easy") return v[0] !== 0 && v[1] !== 0 && Math.abs(v[0]) !== Math.abs(v[1]);
    const d = det(sq(e));
    if (d === 0 || e.filter((x) => x === 0).length > 1) return false;
    if (difficulty === "hard") return [1, -1].includes(d) && Math.abs(d) <= 3;
    // a proper triangle
    const twice = (v[2] - v[0]) * (v[5] - v[1]) - (v[4] - v[0]) * (v[3] - v[1]);
    return twice !== 0 && Math.abs(d) <= 6;
  },
  build: ({ t, k, e, v, area }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const tr = [...REFLECTIONS, ...ROTATIONS, enlargement(k)][t];
      stem = `The transformation \\(T\\) is represented by the matrix \\(${matLatex(tr.matrix)}\\)`;
      const detail: QuestionPart["boxes"] =
        tr.kind === "reflection"
          ? [{ id: "line", label: "The equation of the mirror line:", answer: { type: "equation", value: tr.line!.replace(/(\d)x/g, "$1*x"), variables: ["x", "y"] } }]
          : tr.kind === "rotation"
            ? tr.angle === 180
              ? [{ id: "angle", label: "The angle of rotation, in degrees:", answer: { type: "number", value: 180 } }]
              : [
                  { id: "angle", label: "The angle of rotation, in degrees:", answer: { type: "number", value: 90 } },
                  { id: "dir", label: "The direction (clockwise or anticlockwise):", answer: { type: "text", accept: tr.angle === 90 ? ["anticlockwise", "anti-clockwise", "counterclockwise", "counter-clockwise"] : ["clockwise"] } }
                ]
            : [{ id: "sf", label: "The scale factor:", answer: { type: "number", value: tr.scale! } }];
      const detailText = tr.kind === "reflection" ? `the mirror line \\(${tr.line}\\)` : tr.kind === "rotation" ? (tr.angle === 180 ? "\\(180^{\\circ}\\) (either direction) about \\((0, 0)\\)" : `\\(90^{\\circ}\\) ${tr.angle === 90 ? "anticlockwise" : "clockwise"} about \\((0, 0)\\)`) : `scale factor ${tr.scale}, centre \\((0, 0)\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Describe fully the single transformation \\(T\\). Give the type of transformation and its details.",
        boxes: [{ id: "type", label: "Type of transformation:", answer: { type: "text", accept: TYPE_ACCEPT[tr.kind] } }, ...detail],
        rule: { kind: "each", marks: Object.fromEntries([["type", 1], ...detail.map((b) => [b.id, 1])]) },
        markScheme: [`B1 for ${tr.kind}`, `B1 for ${detail.length === 2 ? "the angle \\(90^{\\circ}\\) and B1 for the direction" : detailText}`],
        explanation: `The matrix sends \\((1, 0)\\) to \\((${tr.matrix[0][0]}, ${tr.matrix[1][0]})\\) and \\((0, 1)\\) to \\((${tr.matrix[0][1]}, ${tr.matrix[1][1]})\\).\nThis is ${tr.words}.`
      });
      const [ix, iy] = mul(tr.matrix, [[v[0]], [v[1]]]).map((r) => r[0] + 0);
      parts[0].label = "(a)";
      parts.push({
        id: "b",
        label: "(b)",
        stem: `The point \\(P\\) has coordinates \\((${v[0]}, ${v[1]})\\)\nFind the coordinates of the image of \\(P\\) under \\(T\\)`,
        boxes: [{ id: "img", label: "", answer: { type: "tuple", items: [{ type: "number", value: ix }, { type: "number", value: iy }] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\((${ix}, ${iy})\\)`],
        explanation: `\\(${matLatex(tr.matrix)}${matLatex([[v[0]], [v[1]]])} = ${matLatex([[ix], [iy]])}\\), so the image is \\((${ix}, ${iy})\\)`
      });
    } else if (difficulty === "medium") {
      const A = sq(e);
      const d = det(A);
      const pts: Array<[number, number]> = [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]];
      const imgs = pts.map(([x, y]) => mul(A, [[x], [y]]).map((r) => r[0]));
      const objArea = Math.abs((v[2] - v[0]) * (v[5] - v[1]) - (v[4] - v[0]) * (v[3] - v[1])) / 2;
      const imgArea = Math.abs(d) * objArea;
      const L = ["P", "Q", "R"];
      stem = `Triangle \\(PQR\\) has vertices \\(P(${v[0]}, ${v[1]})\\), \\(Q(${v[2]}, ${v[3]})\\) and \\(R(${v[4]}, ${v[5]})\\).\nIt is transformed to triangle \\(P'Q'R'\\) by the matrix \\(\\mathbf{T} = ${matLatex(A)}\\)\nThe area of triangle \\(PQR\\) is ${objArea} square units.`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of \\(P'\\), \\(Q'\\) and \\(R'\\)",
          boxes: imgs.map((im, i) => ({ id: `i${i + 1}`, label: `\\(${L[i]}' =\\)`, answer: { type: "tuple" as const, items: im.map((c) => ({ type: "number" as const, value: c })) } })),
          rule: { kind: "each", marks: { i1: 1, i2: 1, i3: 1 } },
          markScheme: [`B1 for each of \\((${imgs[0].join(", ")})\\), \\((${imgs[1].join(", ")})\\), \\((${imgs[2].join(", ")})\\)`],
          explanation: `\\(${matLatex(A)}${matLatex([[v[0], v[2], v[4]], [v[1], v[3], v[5]]])} = ${matLatex([[imgs[0][0], imgs[1][0], imgs[2][0]], [imgs[0][1], imgs[1][1], imgs[2][1]]])}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the area of triangle \\(P'Q'R'\\)",
          boxes: [{ id: "area", label: "", answer: { type: "number", value: imgArea } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the determinant ${d} (or its size)`, `A1 for ${imgArea}`],
          explanation: `The determinant of \\(\\mathbf{T}\\) is ${d}, so areas are multiplied by ${Math.abs(d)}.\n\\(${objArea} \\times ${Math.abs(d)} = ${imgArea}\\) square units`
        }
      );
    } else {
      const A = sq(e);
      const inv = inverse(A).map((r) => r.map(([p, q]) => p / q));
      const p = [v[0], v[1]];
      const img = mul(A, [[p[0]], [p[1]]]).map((r) => r[0]);
      // B scales the first column of T by s, so its determinant is ±s
      const sc = (area % 4) + 2;
      const B = sq([e[0] * sc, e[1], e[2] * sc, e[3]]);
      const k2 = Math.abs(det(B));
      stem = `The matrix \\(\\mathbf{T} = ${matLatex(A)}\\) maps the point \\(P\\) to the point \\(P'(${img[0]}, ${img[1]})\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of \\(P\\)",
          boxes: [{ id: "p", label: "", answer: { type: "tuple", items: p.map((c) => ({ type: "number" as const, value: c })) } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\mathbf{T}^{-1} = ${matLatex(inv)}\\) (or two equations from \\(\\mathbf{T}${matLatex([["x"], ["y"]])} = ${matLatex([[img[0]], [img[1]]])}\\))`, `A1 for \\((${p.join(", ")})\\)`],
          explanation: `\\(\\mathbf{T}^{-1} = ${matLatex(inv)}\\)\n\\(\\mathbf{T}^{-1}${matLatex([[img[0]], [img[1]]])} = ${matLatex([[p[0]], [p[1]]])}\\), so \\(P\\) is \\((${p.join(", ")})\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `A shape \\(S\\) is transformed by the matrix \\(${matLatex(B)}\\). The area of the image is ${area * k2} square units. Find the area of \\(S\\)`,
          boxes: [{ id: "area", label: "", answer: { type: "number", value: area } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for the determinant ${det(B)}`, `A1 for ${area}`],
          explanation: `The determinant is ${det(B)}, so the image's area is ${k2} times the area of \\(S\\).\n\\(${area * k2} \\div ${k2} = ${area}\\) square units`
        }
      );
    }
    return { stem, parts };
  }
});
