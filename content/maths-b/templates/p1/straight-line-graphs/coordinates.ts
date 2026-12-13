// L4 on Paper 1 (no calculator): Cartesian coordinates, midpoints, lengths and areas (pattern
// catalogue: straight-line-graphs.md).
// Easy: A and B: the midpoint of AB (B1), the length AB, a whole number from a Pythagorean triple (M1 A1).
// Medium: A and the midpoint M of AB: B (B1 each coordinate), then AB as a surd in simplest form (M1 A1).
// Hard: A and B on a horizontal line and C above or below it: the area of triangle ABC (M1 A1), AC as a
// surd in simplest form (M1 A1) and the midpoint of BC (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { solutionLatex } from "../../../lib/equations";
import { simplifyRoot, surdSpec } from "../../../lib/surds";

type Params = { ax: number; ay: number; dx: number; dy: number; t: number; cx: number; cy: number };

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 6, 10],
  [4, 3, 5],
  [12, 5, 13]
];

const pt = (x: number, y: number) => `(${x}, ${y})`;
const sq = (v: number) => (v < 0 ? `(${v})^{2}` : `${v}^{2}`);
// halves as numbers, so 1.5 and 3/2 both count (Pearson accepts either)
const half = (n: number) => ({ type: "number" as const, value: n / 2 });
const midLatex = (a: number, b: number) => solutionLatex(a + b, 2);
const wrap = (t: string) => (t.startsWith("-") ? `\\left(${t}\\right)` : t);
const rootLatex = (n: number) => {
  const { k, m } = simplifyRoot(n);
  return m === 1 ? `${k}` : `${k === 1 ? "" : k}\\sqrt{${m}}`;
};
const rootSpec = (n: number) => {
  const { k, m } = simplifyRoot(n);
  return m === 1 ? { type: "number" as const, value: k } : surdSpec(0, k, m);
};

export default defineTemplate<Params>({
  id: "mb1-straight-line-graphs-coordinates",
  subject: "maths-b",
  paper: 1,
  topic: "straight-line-graphs",
  specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "L4: midpoints, lengths of segments and areas from coordinates, without a calculator",
  pick: (rng) => ({ ax: rng.int(-7, 7), ay: rng.int(-7, 7), dx: rng.int(-9, 9), dy: rng.int(-9, 9), t: rng.int(0, TRIPLES.length - 1), cx: rng.int(-7, 7), cy: rng.int(-7, 7) }),
  accept: ({ ax, ay, dx, dy, cx, cy }, difficulty) => {
    if (difficulty === "easy") return true;
    if (difficulty === "medium") {
      // AB is a surd that simplifies (k√m with k > 1), not a whole number
      const { k, m } = simplifyRoot(dx * dx + dy * dy);
      return dx !== 0 && dy !== 0 && k > 1 && m > 1;
    }
    // hard: B = A + (dx, 0); C off the line AB; AC simplifies to k√m with m > 1
    const { k, m } = simplifyRoot((cx - ax) ** 2 + (cy - ay) ** 2);
    return Math.abs(dx) >= 3 && cy !== ay && cx !== ax && k > 1 && m > 1 && Math.abs(cy - ay) >= 2;
  },
  build: ({ ax, ay, dx, dy, t, cx, cy }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const [p, q, r] = TRIPLES[t];
      const sx = dx < 0 ? -1 : 1;
      const sy = dy < 0 ? -1 : 1;
      const [bx, by] = [ax + sx * p, ay + sy * q];
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of the midpoint of \\(AB\\)",
          boxes: [{ id: "mid", label: "", answer: { type: "tuple", items: [half(ax + bx), half(ay + by)] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(\\left(${midLatex(ax, bx)}, ${midLatex(ay, by)}\\right)\\)`],
          explanation: `Add the coordinates and halve: \\(\\left(\\frac{${ax} + ${bx < 0 ? `(${bx})` : bx}}{2}, \\frac{${ay} + ${by < 0 ? `(${by})` : by}}{2}\\right) = \\left(${midLatex(ax, bx)}, ${midLatex(ay, by)}\\right)\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the length of \\(AB\\)",
          boxes: [{ id: "len", label: "", answer: { type: "number", value: r } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{${sq(bx - ax)} + ${sq(by - ay)}}\\)`, `A1 for ${r}`],
          explanation: `\\(AB = \\sqrt{${sq(bx - ax)} + ${sq(by - ay)}} = \\sqrt{${r * r}} = ${r}\\)`
        }
      );
      return { stem: `\\(A\\) is the point \\(${pt(ax, ay)}\\) and \\(B\\) is the point \\(${pt(bx, by)}\\)`, parts };
    }
    if (difficulty === "medium") {
      const [bx, by] = [ax + dx, ay + dy];
      const n = dx * dx + dy * dy;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the coordinates of \\(B\\)",
          boxes: [
            { id: "bx", label: "\\(x\\)-coordinate:", answer: { type: "number", value: bx } },
            { id: "by", label: "\\(y\\)-coordinate:", answer: { type: "number", value: by } }
          ],
          rule: { kind: "each", marks: { bx: 1, by: 1 } },
          markScheme: [`B1 for \\(x = ${bx}\\)`, `B1 for \\(y = ${by}\\)`],
          explanation: `\\(M\\) is halfway, so \\(B\\) is as far beyond \\(M\\) as \\(M\\) is from \\(A\\).\n\\(x\\): \\(2 \\times ${wrap(midLatex(ax, bx))} - ${ax < 0 ? `(${ax})` : ax} = ${bx}\\); \\(y\\): \\(2 \\times ${wrap(midLatex(ay, by))} - ${ay < 0 ? `(${ay})` : ay} = ${by}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the length of \\(AB\\). Give your answer as a surd in its simplest form.",
          boxes: [{ id: "len", label: "", answer: rootSpec(n) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\sqrt{${sq(dx)} + ${sq(dy)}}\\) (ft their \\(B\\))`, `A1 for \\(${rootLatex(n)}\\)`],
          explanation: `\\(AB = \\sqrt{${sq(dx)} + ${sq(dy)}} = \\sqrt{${n}} = ${rootLatex(n)}\\)`
        }
      );
      return { stem: `\\(A\\) is the point \\(${pt(ax, ay)}\\). The midpoint of \\(AB\\) is \\(M\\left(${midLatex(ax, bx)}, ${midLatex(ay, by)}\\right)\\)`, parts };
    }
    const bx = ax + dx;
    const base = Math.abs(dx);
    const height = Math.abs(cy - ay);
    const n = (cx - ax) ** 2 + (cy - ay) ** 2;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Work out the area of triangle \\(ABC\\)",
        boxes: [{ id: "area", label: "", answer: { type: "number", value: (base * height) / 2 } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for base ${base} and height ${height}`, `A1 for \\(${solutionLatex(base * height, 2)}\\)`],
        explanation: `\\(A\\) and \\(B\\) have the same \\(y\\)-coordinate, so \\(AB\\) is horizontal: \\(AB = ${base}\\).\nThe height is the vertical distance from \\(C\\) to \\(AB\\): \\(|${cy} - ${ay < 0 ? `(${ay})` : ay}| = ${height}\\).\nArea \\(= \\frac{1}{2} \\times ${base} \\times ${height} = ${solutionLatex(base * height, 2)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Find the length of \\(AC\\). Give your answer as a surd in its simplest form.",
        boxes: [{ id: "len", label: "", answer: rootSpec(n) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\sqrt{${sq(cx - ax)} + ${sq(cy - ay)}}\\)`, `A1 for \\(${rootLatex(n)}\\)`],
        explanation: `\\(AC = \\sqrt{${sq(cx - ax)} + ${sq(cy - ay)}} = \\sqrt{${n}} = ${rootLatex(n)}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Find the coordinates of the midpoint of \\(BC\\)",
        boxes: [{ id: "mid", label: "", answer: { type: "tuple", items: [half(bx + cx), half(ay + cy)] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(\\left(${midLatex(bx, cx)}, ${midLatex(ay, cy)}\\right)\\)`],
        explanation: `\\(\\left(\\frac{${bx} + ${cx < 0 ? `(${cx})` : cx}}{2}, \\frac{${ay} + ${cy < 0 ? `(${cy})` : cy}}{2}\\right) = \\left(${midLatex(bx, cx)}, ${midLatex(ay, cy)}\\right)\\)`
      }
    );
    return { stem: `The points \\(A${pt(ax, ay)}\\), \\(B${pt(bx, ay)}\\) and \\(C${pt(cx, cy)}\\) are the vertices of a triangle.`, parts };
  }
});
