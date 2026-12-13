// Matrix helpers for templates: products, determinants, exact inverses of 2 × 2 matrices, LaTeX
// and answer specs. Entries are numbers (whole) or fractions [p, q].
import type { ItemSpec, MatrixSpec } from "@/features/marking/types";
import { reduced, solutionLatex, solutionSpec } from "./equations";

export type M = number[][];
export type Frac = [number, number];

export function mul(a: M, b: M): M {
  if (a[0].length !== b.length) throw new Error("orders don't match");
  return a.map((row) => b[0].map((_, j) => row.reduce((s, v, k) => s + v * b[k][j], 0) + 0));
}

export const add = (a: M, b: M, ka = 1, kb = 1): M => a.map((row, i) => row.map((v, j) => ka * v + kb * b[i][j] + 0));

export const det = (a: M) => a[0][0] * a[1][1] - a[0][1] * a[1][0] + 0;

/** The inverse of a non-singular 2 × 2 matrix, entries as reduced fractions. */
export function inverse(a: M): Frac[][] {
  const d = det(a);
  if (d === 0) throw new Error("singular");
  const adj = [[a[1][1], -a[0][1]], [-a[1][0], a[0][0]]];
  return adj.map((row) => row.map((v) => reduced(v, d)));
}

/** pmatrix LaTeX (inside \( \)); entries are numbers, fractions or LaTeX strings. */
export function matLatex(a: Array<Array<number | Frac | string>>): string {
  const cell = (v: number | Frac | string) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : solutionLatex(...v));
  return `\\begin{pmatrix} ${a.map((row) => row.map(cell).join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
}

/** A matrix answer spec from numbers, fractions or ready-made item specs. */
export function matSpec(a: Array<Array<number | Frac | ItemSpec>>): MatrixSpec {
  return {
    type: "matrix",
    rows: a.map((row) => row.map((v) => (typeof v === "number" ? { type: "number" as const, value: v } : Array.isArray(v) ? solutionSpec(...v) : v)))
  };
}

/** A transformation of the plane with a 2 × 2 matrix, described in words and by its details. */
export type Transformation = {
  matrix: M;
  /** e.g. "a reflection in the line y = x". */
  words: string;
  kind: "reflection" | "rotation" | "enlargement";
  /** reflection: the mirror line as "y = x", "x = 0"…; rotation: angle (anticlockwise, degrees); enlargement: scale factor. */
  line?: string;
  angle?: number;
  scale?: number;
};

export const REFLECTIONS: Transformation[] = [
  { matrix: [[1, 0], [0, -1]], words: "a reflection in the \\(x\\)-axis", kind: "reflection", line: "y = 0" },
  { matrix: [[-1, 0], [0, 1]], words: "a reflection in the \\(y\\)-axis", kind: "reflection", line: "x = 0" },
  { matrix: [[0, 1], [1, 0]], words: "a reflection in the line \\(y = x\\)", kind: "reflection", line: "y = x" },
  { matrix: [[0, -1], [-1, 0]], words: "a reflection in the line \\(y = -x\\)", kind: "reflection", line: "y = -x" }
];

export const ROTATIONS: Transformation[] = [
  { matrix: [[0, -1], [1, 0]], words: "a rotation of \\(90^{\\circ}\\) anticlockwise about \\((0, 0)\\)", kind: "rotation", angle: 90 },
  { matrix: [[-1, 0], [0, -1]], words: "a rotation of \\(180^{\\circ}\\) about \\((0, 0)\\)", kind: "rotation", angle: 180 },
  { matrix: [[0, 1], [-1, 0]], words: "a rotation of \\(90^{\\circ}\\) clockwise about \\((0, 0)\\)", kind: "rotation", angle: 270 }
];

export const enlargement = (k: number): Transformation => ({
  matrix: [[k, 0], [0, k]],
  words: `an enlargement, scale factor ${k < 0 ? `\\(${k}\\)` : k}, centre \\((0, 0)\\)`,
  kind: "enlargement",
  scale: k
});
