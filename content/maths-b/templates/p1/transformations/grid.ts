// TR1, TR2, TR3: transformations on a grid (pattern catalogue: transformations.md).
// Easy: triangle A and a stated reflection, rotation about the origin or translation: the images of
// its three vertices (B1 each).
// Medium: triangles A and B on a grid: describe fully the single transformation that maps A onto B
// (B1 type, B1 each detail).
// Hard: A is mapped onto B by one transformation and B onto C by another: the image of P on C
// (M1 its image on B, A1), then the single transformation that maps A onto C.
// A drawing can't be marked, so "draw the image" is asked as the coordinates of its vertices.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import {
  apply,
  compose,
  describe,
  describeBoxes,
  enlargement,
  lineText,
  pointSpec,
  reflection,
  rotation,
  scalene,
  translation,
  words,
  type Affine,
  type Description,
  type Mirror,
  type Pt
} from "../../../lib/transformations";

type Params = { x: number; y: number; d: number[]; t1: number; t2: number; a: number; b: number; e: number };

const LIMIT = 9;
const inside = (ps: Pt[]) => ps.every(([x, y]) => Math.abs(x) <= LIMIT && Math.abs(y) <= LIMIT && Number.isInteger(x) && Number.isInteger(y));
const pt = (p: Pt) => `(${p[0]}, ${p[1]})`;
/** A clear triangle: twice its area at least 5 and every side at least 2 long. */
function clear(t: Pt[]): boolean {
  const area2 = Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]));
  const sides = [0, 1, 2].map((i) => Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1]));
  return scalene(t) && area2 >= 5 && sides.every((l) => l >= 2);
}
/** Shapes that don't overlap, with a gap: bounding boxes at least 1 apart. */
function apart(s: Pt[], t: Pt[]): boolean {
  const box = (u: Pt[]) => [Math.min(...u.map((q) => q[0])), Math.max(...u.map((q) => q[0])), Math.min(...u.map((q) => q[1])), Math.max(...u.map((q) => q[1]))];
  const [a, b] = [box(s), box(t)];
  return a[1] + 1 <= b[0] || b[1] + 1 <= a[0] || a[3] + 1 <= b[2] || b[3] + 1 <= a[2];
}

/** Triangle A: (x, y) and two offsets. */
const triangle = ({ x, y, d }: Params): Pt[] => [[x, y], [x + d[0], y + d[1]], [x + d[2], y + d[3]]];

/** A transformation from a menu: 0–3 reflections, 4–6 rotations, 7 translation, 8 enlargement. */
function make(kind: number, a: number, b: number, e: number, simple: boolean): Affine {
  const mirrors: Mirror[] = [{ kind: "x", k: a }, { kind: "y", k: b }, { kind: "y=x", c: simple ? 0 : a }, { kind: "y=-x", c: simple ? 0 : b }];
  if (kind <= 3) return reflection(mirrors[kind]);
  if (kind <= 6) return rotation(([90, 180, 270] as const)[kind - 4], simple ? [0, 0] : [a, b]);
  if (kind === 7) return translation([a + (a >= 0 ? 1 : -1), e]);
  return enlargement(e >= 0 ? 2 : 3, [a, b]);
}

/** The transformation in words for a stem, e.g. "a reflection in the line \(y = x\)". */
function stated(f: Affine): string {
  const d = describe(f)!;
  if (d.kind === "reflection") return `a reflection in the line \\(${lineText(d.line)}\\)`;
  if (d.kind === "translation") return `the translation \\(\\begin{pmatrix} ${d.vector[0]} \\\\ ${d.vector[1]} \\end{pmatrix}\\)`;
  return words(d).replace(/\((-?[\d.]+), (-?[\d.]+)\)$/, "\\(($1, $2)\\)");
}

function explain(d: Description): string {
  switch (d.kind) {
    case "reflection":
      return `Each vertex and its image are the same distance from the mirror line, on opposite sides: the line is \\(${lineText(d.line)}\\).`;
    case "rotation":
      return `The shape has turned ${d.angle === 180 ? "through \\(180^{\\circ}\\)" : `\\(90^{\\circ}\\) ${d.angle === 90 ? "anticlockwise" : "clockwise"}`}; the centre \\((${d.centre[0]}, ${d.centre[1]})\\) is the point that stays the same distance from each vertex and its image.`;
    case "translation":
      return `Every vertex moves ${d.vector[0]} across and ${d.vector[1]} up: the vector is \\(\\begin{pmatrix} ${d.vector[0]} \\\\ ${d.vector[1]} \\end{pmatrix}\\).`;
    case "enlargement":
      return `The sides are ${d.scale} times as long; lines through each vertex and its image meet at the centre \\((${d.centre[0]}, ${d.centre[1]})\\).`;
  }
}

/** The grid with labelled triangles. */
function grid(shapes: Array<{ polygon: Pt[]; label: string }>, points: Array<{ at: Pt; label?: string }> = []) {
  return renderGraph({ x: [-10, 10], y: [-10, 10], shapes, points });
}

export default defineTemplate<Params>({
  id: "mb1-transformations-grid",
  subject: "maths-b",
  paper: 1,
  topic: "transformations",
  specRefs: ["8J", "8K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR1, TR2, TR3: images of a triangle, describing a single transformation, and a combination of two",
  pick: (rng, difficulty) => ({
    x: rng.int(-6, 6),
    y: rng.int(-6, 6),
    d: [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)],
    // most enlargements (8) leave the grid and are rejected, so Medium proposes them far more often
    t1: difficulty === "medium" ? Math.min(rng.int(0, 27), 8) : rng.int(0, 8),
    t2: rng.int(0, 8),
    a: rng.int(-4, 4),
    b: rng.int(-4, 4),
    e: rng.int(-4, 4)
  }),
  accept: (p, difficulty) => {
    const A = triangle(p);
    if (!clear(A)) return false;
    if (difficulty === "easy") {
      if (p.t1 === 8) return false;
      const f = make(p.t1, p.a, p.b, p.e, true);
      return inside(A.map((q) => apply(f, q))) && apart(A, A.map((q) => apply(f, q)));
    }
    if (difficulty === "medium") {
      const f = make(p.t1, p.a, p.b, p.e, false);
      const d = describe(f);
      const B = A.map((q) => apply(f, q));
      // no half turns: they are also enlargements with scale factor −1, which these boxes can't take
      return d !== null && !(d.kind === "rotation" && d.angle === 180) && inside(B) && apart(A, B);
    }
    if (p.t1 === 8 || p.t2 === 8 || p.t1 === p.t2) return false;
    const f = make(p.t1, p.a, p.b, p.e, true);
    const g = make(p.t2, p.b, p.a, -p.e, true);
    const h = compose(g, f);
    const d = describe(h);
    const B = A.map((q) => apply(f, q));
    const C = A.map((q) => apply(h, q));
    return d !== null && !(d.kind === "rotation" && d.angle === 180) && inside(B) && inside(C) && apart(A, C);
  },
  build: (p, difficulty) => {
    const A = triangle(p);
    const parts: QuestionPart[] = [];
    const names = ["P", "Q", "R"];
    if (difficulty === "easy") {
      const f = make(p.t1, p.a, p.b, p.e, true);
      const B = A.map((q) => apply(f, q));
      const stem = `Triangle \\(A\\) has vertices \\(P${pt(A[0])}\\), \\(Q${pt(A[1])}\\) and \\(R${pt(A[2])}\\)\nTriangle \\(A\\) is mapped onto triangle \\(B\\) by ${stated(f)}.`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the coordinates of the vertices of triangle \\(B\\), the images of \\(P\\), \\(Q\\) and \\(R\\)",
        boxes: names.map((n, i) => ({ id: n.toLowerCase(), label: `Image of \\(${n}\\):`, answer: pointSpec(B[i]) })),
        rule: { kind: "each", marks: { p: 1, q: 1, r: 1 } },
        markScheme: names.map((n, i) => `B1 for \\(${pt(B[i])}\\)`),
        explanation: names.map((n, i) => `\\(${n}${pt(A[i])} \\to ${pt(B[i])}\\)`).join("\n")
      });
      return { stem, diagram: { svg: grid([{ polygon: A, label: "A" }], A.map((q, i) => ({ at: q, label: names[i] }))), alt: `A grid from -10 to 10 on both axes with triangle A: P${pt(A[0])}, Q${pt(A[1])}, R${pt(A[2])}.` }, parts };
    }
    if (difficulty === "medium") {
      const f = make(p.t1, p.a, p.b, p.e, false);
      const d = describe(f)!;
      const B = A.map((q) => apply(f, q));
      const box = describeBoxes(d);
      parts.push({
        id: "a",
        label: "",
        stem: "Give a full description of the one transformation that takes triangle \\(A\\) to triangle \\(B\\)",
        boxes: box.boxes,
        rule: { kind: "each", marks: box.marks },
        markScheme: box.markScheme,
        explanation: `${explain(d)}\nSo it is ${words(d)}.`
      });
      return {
        stem: "Triangles \\(A\\) and \\(B\\) are drawn on the grid.",
        diagram: { svg: grid([{ polygon: A, label: "A" }, { polygon: B, label: "B" }]), alt: `A grid from -10 to 10 on both axes. Triangle A has vertices ${A.map(pt).join(", ")}; triangle B has vertices ${B.map(pt).join(", ")} (in the same order).` },
        parts
      };
    }
    const f = make(p.t1, p.a, p.b, p.e, true);
    const g = make(p.t2, p.b, p.a, -p.e, true);
    const h = compose(g, f);
    const d = describe(h)!;
    const onB = apply(f, A[0]);
    const onC = apply(h, A[0]);
    const box = describeBoxes(d);
    const stem = `Triangle \\(A\\) has vertices \\(P${pt(A[0])}\\), \\(Q${pt(A[1])}\\) and \\(R${pt(A[2])}\\)\nTriangle \\(A\\) is mapped onto triangle \\(B\\) by ${stated(f)}.\nTriangle \\(B\\) is mapped onto triangle \\(C\\) by ${stated(g)}.`;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the coordinates of the image of \\(P\\) on triangle \\(C\\)",
        boxes: [
          { id: "b", label: "Working: the image of \\(P\\) on triangle \\(B\\)", answer: pointSpec(onB) },
          { id: "c", label: "Image of \\(P\\) on triangle \\(C\\):", answer: pointSpec(onC) }
        ],
        rule: { kind: "final", final: "c", marks: 2, method: [{ box: "b", marks: 1 }] },
        markScheme: [`M1 for \\(${pt(onB)}\\) on triangle \\(B\\)`, `A1 for \\(${pt(onC)}\\)`],
        explanation: `\\(P${pt(A[0])} \\to ${pt(onB)}\\) on \\(B\\), then \\(\\to ${pt(onC)}\\) on \\(C\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Give a full description of the one transformation that takes triangle \\(A\\) to triangle \\(C\\)",
        boxes: box.boxes,
        rule: { kind: "each", marks: box.marks },
        markScheme: box.markScheme,
        explanation: `Triangle \\(C\\) has vertices ${A.map((q) => `\\(${pt(apply(h, q))}\\)`).join(", ")}.\n${explain(d)}\nSo it is ${words(d)}.`
      }
    );
    return { stem, diagram: { svg: grid([{ polygon: A, label: "A" }], A.map((q, i) => ({ at: q, label: names[i] }))), alt: `A grid from -10 to 10 on both axes with triangle A: P${pt(A[0])}, Q${pt(A[1])}, R${pt(A[2])}.` }, parts };
  }
});
