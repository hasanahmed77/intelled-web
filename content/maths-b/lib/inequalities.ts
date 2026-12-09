// Helpers for the inequalities templates (pattern catalogue: inequalities.md).
import type { InequalitySpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { reduced, solutionLatex } from "./equations";
import { lineThrough } from "./simultaneous";

export type Op = "<" | "<=" | ">" | ">=";
export const OPS: Op[] = ["<", "<=", ">", ">="];

/** The sign after multiplying or dividing by a negative number. */
export const flip = (op: Op): Op => ({ "<": ">", "<=": ">=", ">": "<", ">=": "<=" } as const)[op];

/** The sign written the other way round ("a < x" is "x > a"). */
export const mirror = flip;

export const opLatex = (op: Op) => ({ "<": "<", "<=": "\\leqslant", ">": ">", ">=": "\\geqslant" })[op];

/** p/q as text the marking engine reads: "5/2", "-3". */
export function ratText(p: number, q: number): string {
  const [n, d] = reduced(p, q);
  return d === 1 ? `${n}` : `${n}/${d}`;
}

/** "x op p/q" as an answer spec. */
export function oneSided(variable: string, op: Op, p: number, q = 1): InequalitySpec {
  return { type: "inequality", variable, value: `${variable} ${op} ${ratText(p, q)}` };
}

/** "x op p/q" as LaTeX. */
export const oneSidedLatex = (variable: string, op: Op, p: number, q = 1) => `${variable} ${opLatex(op)} ${solutionLatex(p, q)}`;

/** lo (<|<=) x (<|<=) hi as a spec and LaTeX. */
export function between(variable: string, lo: number, loIn: boolean, hi: number, hiIn: boolean): { spec: InequalitySpec; latex: string } {
  const l: Op = loIn ? "<=" : "<";
  const h: Op = hiIn ? "<=" : "<";
  return {
    spec: { type: "inequality", variable, value: `${lo} ${l} ${variable} ${h} ${hi}` },
    latex: `${lo} ${opLatex(l)} ${variable} ${opLatex(h)} ${hi}`
  };
}

/** Whole numbers n with lo (<|<=) n (<|<=) hi. */
export function integersBetween(lo: number, loIn: boolean, hi: number, hiIn: boolean): number[] {
  const out: number[] = [];
  for (let n = Math.ceil(lo); n <= Math.floor(hi); n++) {
    if ((n > lo || (loIn && n === lo)) && (n < hi || (hiIn && n === hi))) out.push(n);
  }
  return out;
}

export type Line = [number, number, number]; // ax + by = c

/** a x + b y − c at a point: the sign says which side of the line the point is on. */
export const sideOf = ([a, b, c]: Line, [x, y]: [number, number]) => a * x + b * y - c;

/**
 * The inequality for the side of the line that contains `inside` (boundary included):
 * written as "y ≤ mx + k" or "x ≥ k" when the coefficients allow, else "ax + by ≤ c".
 */
export function lineInequality(line: Line, inside: [number, number], condoneStrict = true): { spec: InequalitySpec; latex: string; value: string } {
  const [a, b, c] = line;
  const s = sideOf(line, inside);
  if (s === 0) throw new Error("the inside point is on the line");
  const below = s < 0; // a x + b y < c on the inside
  let value: string;
  let latex: string;
  let first: string;
  const term = (k: number, v: string, lead: boolean) => {
    if (k === 0) return "";
    const sign = k < 0 ? (lead ? "-" : " - ") : lead ? "" : " + ";
    const m = Math.abs(k);
    return `${sign}${m === 1 ? "" : m}${v}`;
  };
  const num = (k: number, lead: boolean) => (k === 0 ? (lead ? "0" : "") : `${k < 0 ? (lead ? "-" : " - ") : lead ? "" : " + "}${Math.abs(k)}`);
  if (b === 0) {
    // a x op c with a > 0
    const op: Op = below ? "<=" : ">=";
    const [p, q] = reduced(c, a);
    first = "x";
    value = `x ${op} ${ratText(p, q)}`;
    latex = `x ${opLatex(op)} ${solutionLatex(p, q)}`;
  } else if (a % b === 0 && c % b === 0) {
    // y op m x + k: dividing by b reverses the sign when b < 0
    const m = -a / b;
    const k = c / b;
    const op: Op = below === b > 0 ? "<=" : ">=";
    const rhs = m === 0 ? `${k}` : `${term(m, "x", true)}${num(k, false)}`;
    first = "y";
    value = `y ${op} ${rhs}`;
    latex = `y ${opLatex(op)} ${rhs}`;
  } else {
    const op: Op = below ? "<=" : ">=";
    const lhs = `${term(a, "x", true)}${term(b, "y", false)}`;
    first = a !== 0 ? "x" : "y";
    value = `${lhs} ${op} ${c}`;
    latex = `${lhs} ${opLatex(op)} ${c}`;
  }
  return { spec: { type: "inequality", variable: first, value, variables: ["x", "y"], condoneStrict }, latex, value };
}

/** Where two lines meet, or null if parallel. */
export function meet([a1, b1, c1]: Line, [a2, b2, c2]: Line): [number, number] | null {
  const det = a1 * b2 - a2 * b1;
  if (det === 0) return null;
  return [(c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det];
}

// --- Triangular regions on a grid (I4) ---

export type Pt = [number, number];
export type Triangle = { A: Pt; B: Pt; C: Pt };

/** The grid the region diagrams use. */
export const REGION_GRID = { x: [-1, 8] as [number, number], y: [-1, 8] as [number, number] };

/** A triangle's three side lines (AB, BC, CA) and a point inside it. */
export function triangleRegion({ A, B, C }: Triangle): { lines: Line[]; centre: Pt } {
  const centre: Pt = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  return { lines: [lineThrough(A, B), lineThrough(B, C), lineThrough(C, A)], centre };
}

/** In the region (boundary included). */
export const inRegion = (lines: Line[], centre: Pt, p: Pt) =>
  lines.every((l) => sideOf(l, p) === 0 || Math.sign(sideOf(l, p)) === Math.sign(sideOf(l, centre)));

/** On one of the lines. */
export const onALine = (lines: Line[], p: Pt) => lines.some((l) => sideOf(l, p) === 0);

/** The point's mirror image in the line: on the other side. */
export function mirrorIn(l: Line, p: Pt): Pt {
  const t = (2 * sideOf(l, p)) / (l[0] * l[0] + l[1] * l[1]);
  return [p[0] - t * l[0], p[1] - t * l[1]];
}

/** Whole-number columns through the region with at least two integer y values in it. */
export function regionColumns(lines: Line[], centre: Pt): Array<{ x: number; ys: number[] }> {
  const out: Array<{ x: number; ys: number[] }> = [];
  for (let x = REGION_GRID.x[0]; x <= REGION_GRID.x[1]; x++) {
    const ys: number[] = [];
    for (let y = REGION_GRID.y[0]; y <= REGION_GRID.y[1]; y++) if (inRegion(lines, centre, [x, y])) ys.push(y);
    if (ys.length >= 2) out.push({ x, ys });
  }
  return out;
}

const isAxisLine = ([a, b]: Line) => a === 0 || b === 0;

/**
 * A triangle for a region question. Easy: sides along x = a and y = b plus one line with a
 * whole-number gradient. Medium: one horizontal or vertical side. Hard: three sloping sides.
 */
export function pickTriangle(rng: Rng, difficulty: string): Triangle {
  const pt = (): Pt => [rng.int(0, 7), rng.int(0, 7)];
  if (difficulty === "easy") {
    const A = pt();
    return { A, B: [A[0], rng.int(0, 7)], C: [rng.int(0, 7), A[1]] };
  }
  if (difficulty === "medium") {
    const A = pt();
    return { A, B: rng.bool() ? [rng.int(0, 7), A[1]] : [A[0], rng.int(0, 7)], C: pt() };
  }
  // sides along small steps so the coefficients stay small; retry until it fits the grid
  const step = (): Pt => [rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]), rng.pick([-4, -3, -2, -1, 1, 2, 3, 4])];
  let tri: Triangle = { A: [0, 0], B: [0, 0], C: [0, 0] };
  for (let i = 0; i < 400; i++) {
    const A: Pt = [rng.int(1, 6), rng.int(1, 6)];
    const [u, v] = [step(), step()];
    tri = { A, B: [A[0] + u[0], A[1] + u[1]], C: [A[0] + v[0], A[1] + v[1]] };
    const onGrid = [tri.B, tri.C].every(([x, y]) => x >= 0 && x <= 7 && y >= 0 && y <= 7);
    if (onGrid && Math.abs(u[0] * v[1] - u[1] * v[0]) >= 12) break;
  }
  return tri;
}

/** The triangle suits the difficulty: big enough, no line along an axis, small coefficients. */
export function acceptTriangle(tri: Triangle, difficulty: string): boolean {
  const { A, B, C } = tri;
  if ([A, B, C].some(([x, y]) => x < 0 || x > 7 || y < 0 || y > 7)) return false;
  const area2 = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]));
  if (area2 < 12) return false;
  const { lines, centre } = triangleRegion(tri);
  // a line along an axis would be hidden by it
  if (lines.some(([a, b, c]) => c === 0 && (a === 0 || b === 0))) return false;
  if (regionColumns(lines, centre).length === 0) return false;
  const axis = lines.filter(isAxisLine).length;
  if (difficulty === "easy") {
    const sloping = lines.find((l) => !isAxisLine(l));
    return axis === 2 && !!sloping && Math.abs(sloping[1]) === 1;
  }
  const small = lines.every((l) => Math.abs(l[0]) <= 4 && Math.abs(l[1]) <= 4);
  return small && axis === (difficulty === "medium" ? 1 : 0);
}
