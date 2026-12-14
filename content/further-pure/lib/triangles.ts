// Sine and cosine rules, areas of triangles, lengths and angles in 3D
// (pattern catalogue: content/further-pure/analysis/patterns/triangles-and-3d.md).
import { project, renderFigure, type Vec3 } from "@/features/content/diagrams/geometry";
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec, NumberSpec } from "@/features/marking/types";
import type { Pattern } from "./logs";
import { fmt3, sf3 } from "./radians";
import { surd } from "./trig-identities";

const RAD = Math.PI / 180;
/** Angle correct to 1 dp (awrt): within 0.05° either side. */
export const dp1 = (n: number): NumberSpec => ({ type: "number", value: n, accuracy: { kind: "range", min: n - 0.05 - 1e-9, max: n + 0.05 + 1e-9 } });
/** A length or area allowing for a rounded angle used on the way (±0.3%). */
const near = (n: number): NumberSpec => ({ type: "number", value: n, accuracy: { kind: "range", min: n * 0.997, max: n * 1.003 } });
export const f1 = (n: number) => (Math.round(n * 10 + 1e-9) / 10).toFixed(1);
const sinD = (d: number) => Math.sin(d * RAD);
const cosD = (d: number) => Math.cos(d * RAD);
const asinD = (x: number) => Math.asin(x) / RAD;
const acosD = (x: number) => Math.acos(x) / RAD;
const atanD = (x: number) => Math.atan(x) / RAD;

/** Triangle ABC with BC = a, AB = c and angle B: B at the origin, C along the x-axis. */
function triangleFigure(a: number, c: number, B: number, sides: Partial<Record<"a" | "b" | "c", string>>, angles: Partial<Record<"A" | "B" | "C", string>>): string {
  const A: [number, number] = [c * cosD(B), c * sinD(B)];
  const side = { a: ["B", "C"], b: ["C", "A"], c: ["A", "B"] } as const;
  const at = { A: ["A", "B", "C"], B: ["B", "C", "A"], C: ["C", "A", "B"] } as const;
  return renderFigure({
    points: { A, B: [0, 0], C: [a, 0] },
    polygons: [["A", "B", "C"]],
    sideLabels: (Object.keys(sides) as Array<"a" | "b" | "c">).map((k) => ({ from: side[k][0], to: side[k][1], text: sides[k]! })),
    angles: (Object.keys(angles) as Array<"A" | "B" | "C">).map((k) => ({ at: at[k][0], from: at[k][1], to: at[k][2], text: angles[k]! }))
  });
}

// ---------------------------------------------------------------------------
// TD1 · Sine and cosine rules
// ---------------------------------------------------------------------------

/**
 * easy:   cosine rule for a side, or sine rule for a side
 * medium: the ambiguous case: both possible angles
 * hard:   cosine rule as a quadratic in x (angle 60° or 120°): exact surd
 */
type TD1 = { form: number; a: number; b: number; C: number; A: number; B: number };

export const td1: Pattern<TD1> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { form: rng.int(0, 1), a: rng.int(4, 15), b: rng.int(2, 12), C: 0, A: 0, B: 0 };
    return { form: rng.int(0, 1), a: rng.int(4, 18), b: rng.int(4, 18), C: rng.int(25, 140), A: rng.int(25, 75), B: rng.int(25, 95) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.form === 0 ? v.a !== v.b && Math.abs(v.C - 90) > 6 : v.A + v.B < 160 && v.A !== v.B;
    if (difficulty === "medium") {
      // AB = b, BC = a, angle A acute: two triangles when b sin A < a < b
      const h = v.b * sinD(v.A);
      return v.a < v.b && v.a > h + 0.5 && v.A < 70;
    }
    const D = 4 * v.a * v.a - 3 * v.b * v.b;
    return v.a > v.b && !Number.isInteger(Math.sqrt(D));
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      if (v.form === 0) {
        // CB = a, CA = b, angle C → AB
        const c = Math.sqrt(v.a * v.a + v.b * v.b - 2 * v.a * v.b * cosD(v.C));
        const B = acosD((v.a * v.a + c * c - v.b * v.b) / (2 * v.a * c));
        return {
          stem: `In triangle \\(ABC\\), \\(BC = ${v.a}\\) cm, \\(AC = ${v.b}\\) cm and angle \\(ACB = ${v.C}^{\\circ}\\).`,
          diagram: { svg: triangleFigure(v.a, c, B, { a: `${v.a} cm`, b: `${v.b} cm` }, { C: `${v.C}°` }), alt: `Triangle ABC with BC = ${v.a} cm, AC = ${v.b} cm and angle C = ${v.C} degrees.` },
          parts: [
            {
              id: "a",
              label: "",
              stem: "Calculate the length of \\(AB\\), giving your answer to 3 significant figures.",
              boxes: [{ id: "ab", label: "\\(AB\\) (cm):", answer: sf3(c), commonErrors: [{ match: sf3(Math.sqrt(v.a * v.a + v.b * v.b + 2 * v.a * v.b * cosD(v.C))), feedback: "The cosine rule subtracts \\(2ab\\cos C\\): \\(c^{2} = a^{2} + b^{2} - 2ab\\cos C\\)." }] }],
              rule: { kind: "all", marks: 3 },
              markScheme: [`M1 for \\(AB^{2} = ${v.a}^{2} + ${v.b}^{2} - 2 \\times ${v.a} \\times ${v.b}\\cos ${v.C}^{\\circ}\\)`, "M1 for the square root", `A1 for \\(${fmt3(c)}\\)`],
              explanation: `Cosine rule: \\(AB^{2} = ${v.a * v.a} + ${v.b * v.b} - ${2 * v.a * v.b}\\cos ${v.C}^{\\circ} = ${(c * c).toFixed(2)}\\), so \\(AB = ${fmt3(c)}\\) cm.`
            }
          ]
        };
      }
      // angles A, B and side BC = a → AC = a sin B / sin A
      const b = (v.a * sinD(v.B)) / sinD(v.A);
      const C = 180 - v.A - v.B;
      const c = (v.a * sinD(C)) / sinD(v.A);
      return {
        stem: `In triangle \\(ABC\\), \\(BC = ${v.a}\\) cm, angle \\(BAC = ${v.A}^{\\circ}\\) and angle \\(ABC = ${v.B}^{\\circ}\\).`,
        diagram: { svg: triangleFigure(v.a, c, v.B, { a: `${v.a} cm` }, { A: `${v.A}°`, B: `${v.B}°` }), alt: `Triangle ABC with BC = ${v.a} cm, angle A = ${v.A} degrees and angle B = ${v.B} degrees.` },
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the length of \\(AC\\), giving your answer to 3 significant figures.",
            boxes: [{ id: "ac", label: "\\(AC\\) (cm):", answer: sf3(b), commonErrors: [{ match: sf3((v.a * sinD(v.A)) / sinD(v.B)), feedback: "Pair each side with the angle opposite it: \\(\\frac{AC}{\\sin B} = \\frac{BC}{\\sin A}\\)." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{AC}{\\sin ${v.B}^{\\circ}} = \\frac{${v.a}}{\\sin ${v.A}^{\\circ}}\\)`, `A1 for \\(${fmt3(b)}\\)`],
            explanation: `Sine rule: \\(AC = \\frac{${v.a}\\sin ${v.B}^{\\circ}}{\\sin ${v.A}^{\\circ}} = ${fmt3(b)}\\) cm.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // AB = b, BC = a, angle BAC = A: sin C = b sin A / a
      const C1 = asinD((v.b * sinD(v.A)) / v.a);
      const C2 = 180 - C1;
      return {
        stem: `In triangle \\(ABC\\), \\(AB = ${v.b}\\) cm, \\(BC = ${v.a}\\) cm and angle \\(BAC = ${v.A}^{\\circ}\\). There are two possible triangles.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the two possible sizes of angle \\(ACB\\), giving your answers to 1 decimal place.",
            boxes: [
              { id: "acute", label: "Acute angle \\(ACB\\):", answer: dp1(C1) },
              { id: "obtuse", label: "Obtuse angle \\(ACB\\):", answer: dp1(C2) }
            ],
            rule: { kind: "each", marks: { acute: 2, obtuse: 1 } },
            markScheme: [`M1 for \\(\\sin C = \\frac{${v.b}\\sin ${v.A}^{\\circ}}{${v.a}}\\)`, `A1 for \\(${f1(C1)}^{\\circ}\\)`, `B1ft for \\(180^{\\circ} - ${f1(C1)}^{\\circ} = ${f1(C2)}^{\\circ}\\)`],
            explanation: `Sine rule: \\(\\sin C = \\frac{${v.b}\\sin ${v.A}^{\\circ}}{${v.a}} = ${((v.b * sinD(v.A)) / v.a).toFixed(4)}\\), so \\(C = ${f1(C1)}^{\\circ}\\) or \\(C = 180^{\\circ} - ${f1(C1)}^{\\circ} = ${f1(C2)}^{\\circ}\\). Both fit, since \\(${v.A}^{\\circ} + ${f1(C2)}^{\\circ} < 180^{\\circ}\\).`
          }
        ]
      };
    }
    // hard: AB = x, AC = b, BC = a, angle A = 60° or 120°: x² ∓ b x + (b² − a²) = 0
    const A = v.form === 0 ? 60 : 120;
    const sgn = v.form === 0 ? -1 : 1; // coefficient sign of b x
    const D = 4 * v.a * v.a - 3 * v.b * v.b;
    const x = (-sgn * v.b + Math.sqrt(D)) / 2;
    const k = v.b * v.b - v.a * v.a;
    const quad: EquationSpec = { type: "equation", value: `x^2 ${sgn < 0 ? "-" : "+"} ${v.b}*x - ${-k} = 0`, variables: ["x"] };
    const xT = `(${sgn < 0 ? "" : "-"}${v.b} + sqrt(${D}))/2`;
    const sq = surd(D);
    const rootL = sq.m === 1 ? `${sq.k}` : `${sq.k === 1 ? "" : sq.k}\\sqrt{${sq.m}}`;
    const halfRootL = sq.k % 2 === 0 ? `${sq.k / 2 === 1 ? "" : sq.k / 2}\\sqrt{${sq.m}}` : "";
    const xL =
      sq.k % 2 === 0 && v.b % 2 === 0
        ? `${sgn < 0 ? "" : "-"}${v.b / 2} + ${halfRootL}`
        : `\\frac{${sgn < 0 ? "" : "-"}${v.b} + ${rootL}}{2}`;
    const B = acosD((v.a * v.a + x * x - v.b * v.b) / (2 * v.a * x));
    return {
      stem: `In triangle \\(ABC\\), \\(AB = x\\) cm, \\(AC = ${v.b}\\) cm, \\(BC = ${v.a}\\) cm and angle \\(BAC = ${A}^{\\circ}\\).`,
      diagram: { svg: triangleFigure(v.a, x, B, { a: `${v.a} cm`, b: `${v.b} cm`, c: "x cm" }, { A: `${A}°` }), alt: `Triangle ABC with AB = x cm, AC = ${v.b} cm, BC = ${v.a} cm and angle A = ${A} degrees.` },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Use the cosine rule to form a quadratic equation in \\(x\\).",
          boxes: [{ id: "quad", label: "Equation:", answer: quad }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${v.a}^{2} = x^{2} + ${v.b}^{2} - 2 \\times ${v.b}x\\cos ${A}^{\\circ}\\)`, `A1 for \\(x^{2} ${sgn < 0 ? "-" : "+"} ${v.b}x - ${-k} = 0\\) (oe)`],
          explanation: `\\(\\cos ${A}^{\\circ} = ${sgn < 0 ? "" : "-"}\\frac{1}{2}\\), so \\(${v.a * v.a} = x^{2} + ${v.b * v.b} ${sgn < 0 ? "-" : "+"} ${v.b}x\\), which gives \\(x^{2} ${sgn < 0 ? "-" : "+"} ${v.b}x - ${-k} = 0\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the exact value of \\(x\\).",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "exact", value: xT } as ExactSpec, commonErrors: [{ match: { type: "exact", value: `(${sgn < 0 ? "" : "-"}${v.b} - sqrt(${D}))/2` }, feedback: "That root is negative, and \\(x\\) is a length." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: ["M1 for the quadratic formula", `A1 for \\(${xL}\\) only`],
          explanation: `\\(x = \\frac{${sgn < 0 ? "" : "-"}${v.b} \\pm \\sqrt{${v.b * v.b} + ${-4 * k}}}{2}\\). Only the positive root is a length: \\(x = ${xL}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TD2 · Area of a triangle
// ---------------------------------------------------------------------------

/**
 * easy:   two sides and the included angle
 * medium: three sides: an angle by the cosine rule, then the area
 * hard:   the ambiguous case: both possible areas
 */
type TD2 = { a: number; b: number; c: number; C: number; A: number };

export const td2: Pattern<TD2> = {
  pick(rng) {
    return { a: rng.int(4, 16), b: rng.int(4, 16), c: rng.int(4, 16), C: rng.int(25, 150), A: rng.int(25, 65) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.a + v.b > v.c + 1 && v.a + v.c > v.b + 1 && v.b + v.c > v.a + 1 && v.a !== v.b && v.b !== v.c;
    if (difficulty === "hard") return v.a < v.c && v.a > v.c * sinD(v.A) + 0.5;
    return v.a !== v.b && v.C !== 90;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const area = 0.5 * v.a * v.b * sinD(v.C);
      const c = Math.sqrt(v.a * v.a + v.b * v.b - 2 * v.a * v.b * cosD(v.C));
      const B = acosD((v.a * v.a + c * c - v.b * v.b) / (2 * v.a * c));
      return {
        stem: `In triangle \\(ABC\\), \\(BC = ${v.a}\\) cm, \\(AC = ${v.b}\\) cm and angle \\(ACB = ${v.C}^{\\circ}\\).`,
        diagram: { svg: triangleFigure(v.a, c, B, { a: `${v.a} cm`, b: `${v.b} cm` }, { C: `${v.C}°` }), alt: `Triangle ABC with BC = ${v.a} cm, AC = ${v.b} cm and angle C = ${v.C} degrees.` },
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the area of the triangle, giving your answer to 3 significant figures.",
            boxes: [{ id: "area", label: "Area (cm²):", answer: sf3(area), commonErrors: [{ match: sf3(2 * area), feedback: "The area is \\(\\frac{1}{2}ab\\sin C\\): don't forget the half." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{1}{2} \\times ${v.a} \\times ${v.b}\\sin ${v.C}^{\\circ}\\)`, `A1 for \\(${fmt3(area)}\\)`],
            explanation: `\\(\\text{Area} = \\frac{1}{2}ab\\sin C = \\frac{1}{2} \\times ${v.a} \\times ${v.b} \\times \\sin ${v.C}^{\\circ} = ${fmt3(area)}\\) cm².`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const C = acosD((v.a * v.a + v.b * v.b - v.c * v.c) / (2 * v.a * v.b));
      const area = 0.5 * v.a * v.b * sinD(C);
      const B = acosD((v.a * v.a + v.c * v.c - v.b * v.b) / (2 * v.a * v.c));
      return {
        stem: `Triangle \\(ABC\\) has \\(BC = ${v.a}\\) cm, \\(AC = ${v.b}\\) cm and \\(AB = ${v.c}\\) cm.`,
        diagram: { svg: triangleFigure(v.a, v.c, B, { a: `${v.a} cm`, b: `${v.b} cm`, c: `${v.c} cm` }, {}), alt: `Triangle ABC with sides ${v.a}, ${v.b} and ${v.c} cm.` },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the size of angle \\(ACB\\), giving your answer to 1 decimal place.",
            boxes: [{ id: "angle", label: "Angle \\(ACB\\):", answer: dp1(C) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(\\cos C = \\frac{${v.a}^{2} + ${v.b}^{2} - ${v.c}^{2}}{2 \\times ${v.a} \\times ${v.b}}\\)`, "M1 for inverse cosine", `A1 for \\(${f1(C)}^{\\circ}\\)`],
            explanation: `\\(\\cos C = \\frac{${v.a * v.a} + ${v.b * v.b} - ${v.c * v.c}}{${2 * v.a * v.b}} = ${((v.a * v.a + v.b * v.b - v.c * v.c) / (2 * v.a * v.b)).toFixed(4)}\\), so \\(C = ${f1(C)}^{\\circ}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the area of the triangle, giving your answer to 3 significant figures.",
            boxes: [{ id: "area", label: "Area (cm²):", answer: near(area) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{1}{2} \\times ${v.a} \\times ${v.b}\\sin C\\) with their \\(C\\)`, `A1 for \\(${fmt3(area)}\\)`],
            explanation: `\\(\\text{Area} = \\frac{1}{2} \\times ${v.a} \\times ${v.b} \\times \\sin ${f1(C)}^{\\circ} = ${fmt3(area)}\\) cm².`
          }
        ]
      };
    }
    // hard: AB = c, BC = a, angle A acute: two triangles; areas ½ c a sin B
    const C1 = asinD((v.c * sinD(v.A)) / v.a);
    const areas = [C1, 180 - C1].map((C) => 0.5 * v.c * v.a * sinD(180 - v.A - C));
    const [big, small] = areas[0] > areas[1] ? areas : [areas[1], areas[0]];
    return {
      stem: `In triangle \\(ABC\\), \\(AB = ${v.c}\\) cm, \\(BC = ${v.a}\\) cm and angle \\(BAC = ${v.A}^{\\circ}\\). There are two possible triangles.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the area of each possible triangle, giving your answers to 3 significant figures.",
          boxes: [
            { id: "big", label: "Larger area (cm²):", answer: near(big) },
            { id: "small", label: "Smaller area (cm²):", answer: near(small) }
          ],
          rule: { kind: "each", marks: { big: 3, small: 3 } },
          markScheme: [`M1 for \\(\\sin C = \\frac{${v.c}\\sin ${v.A}^{\\circ}}{${v.a}}\\): \\(C = ${f1(C1)}^{\\circ}\\) or \\(${f1(180 - C1)}^{\\circ}\\)`, "M1 for angle \\(B = 180^{\\circ} - A - C\\) in each case", `M1 for \\(\\frac{1}{2} \\times ${v.c} \\times ${v.a}\\sin B\\)`, `A1 A1 for \\(${fmt3(big)}\\) and \\(${fmt3(small)}\\)`],
          explanation: `\\(\\sin C = \\frac{${v.c}\\sin ${v.A}^{\\circ}}{${v.a}}\\), so \\(C = ${f1(C1)}^{\\circ}\\) or \\(${f1(180 - C1)}^{\\circ}\\). Then \\(B = ${f1(180 - v.A - C1)}^{\\circ}\\) or \\(${f1(C1 - v.A)}^{\\circ}\\). Areas \\(\\frac{1}{2} \\times ${v.c} \\times ${v.a}\\sin B\\): \\(${fmt3(areas[0])}\\) cm² and \\(${fmt3(areas[1])}\\) cm².`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TD3 · Lengths and angles in 3D
// ---------------------------------------------------------------------------

/**
 * easy:   cuboid: the space diagonal and its angle with the base
 * medium: square-based right pyramid: angle of a slant edge, and of a face, with the base
 * hard:   square-based right pyramid: the angle between two adjacent sloping faces
 */
type TD3 = { l: number; w: number; h: number };

const CUBOID_EDGES: Array<[string, string, boolean?]> = [
  ["A", "B"],
  ["B", "C"],
  ["C", "D", true],
  ["D", "A", true],
  ["E", "F"],
  ["F", "G"],
  ["G", "H"],
  ["H", "E"],
  ["A", "E"],
  ["B", "F"],
  ["C", "G"],
  ["D", "H", true]
];

function cuboidFigure(l: number, w: number, h: number): string {
  const p: Record<string, Vec3> = { A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0], E: [0, 0, h], F: [l, 0, h], G: [l, w, h], H: [0, w, h] };
  return renderFigure({
    points: project(p),
    segments: [...CUBOID_EDGES.map(([from, to, dashed]) => ({ from, to, dashed })), { from: "A", to: "G" }, { from: "A", to: "C", dashed: true }],
    sideLabels: [
      { from: "A", to: "B", text: `${l} cm` },
      { from: "B", to: "C", text: `${w} cm` },
      { from: "B", to: "F", text: `${h} cm` }
    ]
  });
}

function pyramidFigure(s: number, h: number, extra: Array<{ from: string; to: string; dashed?: boolean }>, more: Record<string, Vec3> = {}): string {
  const p: Record<string, Vec3> = { A: [0, 0, 0], B: [s, 0, 0], C: [s, s, 0], D: [0, s, 0], E: [s / 2, s / 2, h], ...more };
  return renderFigure({
    points: project(p),
    segments: [
      { from: "A", to: "B" },
      { from: "B", to: "C" },
      { from: "C", to: "D", dashed: true },
      { from: "D", to: "A", dashed: true },
      { from: "E", to: "A" },
      { from: "E", to: "B" },
      { from: "E", to: "C" },
      { from: "E", to: "D", dashed: true },
      ...extra
    ],
    sideLabels: [{ from: "A", to: "B", text: `${s} cm` }],
    showPointNames: ["A", "B", "C", "D", "E", ...Object.keys(more)]
  });
}

export const td3: Pattern<TD3> = {
  pick(rng) {
    return { l: rng.int(3, 15), w: rng.int(2, 12), h: rng.int(3, 14) };
  },
  accept: (v, difficulty) => difficulty !== "easy" || v.l !== v.w,
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const base = Math.sqrt(v.l * v.l + v.w * v.w);
      const diag = Math.sqrt(base * base + v.h * v.h);
      const ang = atanD(v.h / base);
      return {
        stem: `The diagram shows a cuboid \\(ABCDEFGH\\) with \\(AB = ${v.l}\\) cm, \\(BC = ${v.w}\\) cm and \\(BF = ${v.h}\\) cm.`,
        diagram: { svg: cuboidFigure(v.l, v.w, v.h), alt: `A cuboid ABCDEFGH, ${v.l} cm by ${v.w} cm by ${v.h} cm, with the diagonal AG drawn.` },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the length of \\(AG\\), giving your answer to 3 significant figures.",
            boxes: [{ id: "ag", label: "\\(AG\\) (cm):", answer: sf3(diag) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(AG^{2} = ${v.l}^{2} + ${v.w}^{2} + ${v.h}^{2}\\)`, `A1 for \\(${fmt3(diag)}\\)`],
            explanation: `\\(AC^{2} = ${v.l}^{2} + ${v.w}^{2} = ${v.l * v.l + v.w * v.w}\\) and \\(AG^{2} = AC^{2} + ${v.h}^{2} = ${v.l * v.l + v.w * v.w + v.h * v.h}\\), so \\(AG = ${fmt3(diag)}\\) cm.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the size of the angle between \\(AG\\) and the base \\(ABCD\\), giving your answer to 1 decimal place.",
            boxes: [{ id: "angle", label: "Angle:", answer: dp1(ang), commonErrors: [{ match: dp1(atanD(v.h / v.l)), feedback: "The angle with the base is angle \\(GAC\\): use \\(AC\\), the diagonal of the base, not an edge." }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: ["M1 for identifying angle \\(GAC\\)", `M1 for \\(\\tan GAC = \\frac{${v.h}}{AC}\\) (or \\(\\sin GAC = \\frac{${v.h}}{AG}\\))`, `A1 for \\(${f1(ang)}^{\\circ}\\)`],
            explanation: `The angle is \\(GAC\\), in the right-angled triangle \\(ACG\\): \\(\\tan GAC = \\frac{${v.h}}{\\sqrt{${v.l * v.l + v.w * v.w}}}\\), so the angle is \\(${f1(ang)}^{\\circ}\\).`
          }
        ]
      };
    }
    const s = v.l;
    const half = s / 2;
    const edgeAng = atanD(v.h / (half * Math.SQRT2));
    const faceAng = atanD(v.h / half);
    if (difficulty === "medium") {
      return {
        stem: `The diagram shows a right pyramid with a square base \\(ABCD\\) of side \\(${s}\\) cm. The vertex \\(E\\) is \\(${v.h}\\) cm vertically above the centre \\(O\\) of the base. \\(M\\) is the midpoint of \\(BC\\).`,
        diagram: {
          svg: pyramidFigure(s, v.h, [{ from: "E", to: "O", dashed: true }, { from: "O", to: "M", dashed: true }, { from: "E", to: "M" }, { from: "A", to: "O", dashed: true }], { O: [half, half, 0], M: [s, half, 0] }),
          alt: `A square-based pyramid ABCDE with base side ${s} cm, vertex E above the centre O, and M the midpoint of BC.`
        },
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the angle between the edge \\(EA\\) and the base, giving your answer to 1 decimal place.",
            boxes: [{ id: "edge", label: "Angle:", answer: dp1(edgeAng) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(AO = \\frac{1}{2}\\sqrt{${s}^{2} + ${s}^{2}}\\)`, `M1 for \\(\\tan EAO = \\frac{${v.h}}{AO}\\)`, `A1 for \\(${f1(edgeAng)}^{\\circ}\\)`],
            explanation: `\\(AO\\) is half the diagonal: \\(\\frac{1}{2}\\sqrt{${2 * s * s}} = ${fmt3(half * Math.SQRT2)}\\). \\(\\tan EAO = \\frac{${v.h}}{${fmt3(half * Math.SQRT2)}}\\), so the angle is \\(${f1(edgeAng)}^{\\circ}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the angle between the face \\(EBC\\) and the base, giving your answer to 1 decimal place.",
            boxes: [{ id: "face", label: "Angle:", answer: dp1(faceAng), commonErrors: [{ match: dp1(edgeAng), feedback: "That is the angle of an edge. For the face, use \\(EM\\), which is perpendicular to \\(BC\\): angle \\(EMO\\)." }] }],
            rule: { kind: "all", marks: 3 },
            markScheme: ["M1 for identifying angle \\(EMO\\)", `M1 for \\(\\tan EMO = \\frac{${v.h}}{${half}}\\)`, `A1 for \\(${f1(faceAng)}^{\\circ}\\)`],
            explanation: `\\(EM\\) and \\(OM\\) are both perpendicular to \\(BC\\), so the angle is \\(EMO\\), with \\(OM = ${half}\\): \\(\\tan EMO = \\frac{${v.h}}{${half}}\\), giving \\(${f1(faceAng)}^{\\circ}\\).`
          }
        ]
      };
    }
    // hard: faces EAB and EBC meet along EB. X is the foot of the perpendicular from A to EB (and from C, by symmetry).
    const A: Vec3 = [0, 0, 0];
    const B: Vec3 = [s, 0, 0];
    const E: Vec3 = [half, half, v.h];
    const d = [E[0] - B[0], E[1] - B[1], E[2] - B[2]];
    const ab = [A[0] - B[0], A[1] - B[1], A[2] - B[2]];
    const t = (ab[0] * d[0] + ab[1] * d[1] + ab[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
    const X: Vec3 = [B[0] + t * d[0], B[1] + t * d[1], B[2] + t * d[2]];
    const AX = Math.hypot(A[0] - X[0], A[1] - X[1], A[2] - X[2]);
    const AC = s * Math.SQRT2;
    const ang = acosD((2 * AX * AX - AC * AC) / (2 * AX * AX));
    const EB = Math.hypot(d[0], d[1], d[2]);
    return {
      stem: `A right pyramid has a square base \\(ABCD\\) of side \\(${s}\\) cm and vertex \\(E\\), which is \\(${v.h}\\) cm vertically above the centre of the base. \\(X\\) is the point on \\(EB\\) such that \\(AX\\) is perpendicular to \\(EB\\).`,
      diagram: { svg: pyramidFigure(s, v.h, [{ from: "A", to: "X" }, { from: "C", to: "X" }, { from: "A", to: "C", dashed: true }], { X }), alt: `A square-based pyramid ABCDE with base side ${s} cm; X on EB with AX and CX drawn.` },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the length of \\(AX\\), giving your answer to 3 significant figures.",
          boxes: [{ id: "ax", label: "\\(AX\\) (cm):", answer: near(AX) }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 for \\(EB = \\sqrt{${v.h}^{2} + \\left(\\frac{${s}\\sqrt{2}}{2}\\right)^{2}} = ${fmt3(EB)}\\)`, `M1 for angle \\(EBA\\) from \\(\\cos EBA = \\frac{${half}}{EB}\\)`, `M1 for \\(AX = ${s}\\sin EBA\\)`, `A1 for \\(${fmt3(AX)}\\)`],
          explanation: `\\(EB = \\sqrt{${v.h * v.h} + ${(s * s) / 2}} = ${fmt3(EB)}\\). In the isosceles triangle \\(EAB\\), \\(\\cos EBA = \\frac{${half}}{${fmt3(EB)}}\\), so \\(EBA = ${f1(acosD(half / EB))}^{\\circ}\\). Then \\(AX = ${s}\\sin EBA = ${fmt3(AX)}\\) cm.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Hence find the angle between the faces \\(EAB\\) and \\(EBC\\), giving your answer to 1 decimal place.",
          boxes: [{ id: "angle", label: "Angle \\(AXC\\):", answer: { ...dp1(ang), accuracy: { kind: "range", min: ang - 0.15, max: ang + 0.15 } } }],
          rule: { kind: "all", marks: 3 },
          markScheme: ["M1 for identifying angle \\(AXC\\) (\\(CX = AX\\) by symmetry)", `M1 for \\(\\cos AXC = \\frac{2AX^{2} - AC^{2}}{2AX^{2}}\\) with \\(AC = ${s}\\sqrt{2}\\)`, `A1 for \\(${f1(ang)}^{\\circ}\\)`],
          explanation: `By symmetry \\(CX\\) is also perpendicular to \\(EB\\), so the angle between the faces is \\(AXC\\). \\(AC = ${s}\\sqrt{2}\\). Cosine rule: \\(\\cos AXC = \\frac{2(${fmt3(AX)})^{2} - ${2 * s * s}}{2(${fmt3(AX)})^{2}}\\), so \\(AXC = ${f1(ang)}^{\\circ}\\).`
        }
      ]
    };
  }
};
