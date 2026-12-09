// Helpers for the simultaneous equations templates (pattern catalogue: simultaneous-equations.md).
import type { QuestionPart } from "@/features/content/template";
import { gcd } from "./algebra";
import { reduced, solutionLatex, solutionSpec } from "./equations";

/** A rational number p/q. */
export type Rat = [number, number];

export const rat = (p: number, q = 1): Rat => reduced(p, q);
export const ratNum = ([p, q]: Rat) => p / q;
export const ratL = ([p, q]: Rat) => solutionLatex(p, q);
export const ratSpec = ([p, q]: Rat) => solutionSpec(p, q);
/** For the marking engine: "-3/2", "4". */
export const ratV = ([p, q]: Rat) => {
  const [n, d] = reduced(p, q);
  return d === 1 ? `${n}` : `${n}/${d}`;
};

/** The line ax + by = c through two lattice points, reduced, with a > 0 (or a = 0, b > 0). */
export function lineThrough([x1, y1]: [number, number], [x2, y2]: [number, number]): [number, number, number] {
  let a = y2 - y1;
  let b = x1 - x2;
  let c = a * x1 + b * y1;
  const g = gcd(gcd(a, b), c) || 1;
  [a, b, c] = [a / g, b / g, c / g];
  if (a < 0 || (a === 0 && b < 0)) [a, b, c] = [-a, -b, -c];
  return [a, b, c];
}

/** "3x - 2y = 7", "x + y = 4", "y = 5". */
export function lineLatex([a, b, c]: [number, number, number]): string {
  const t = (k: number, v: string, first: boolean) => {
    if (k === 0) return "";
    const sign = k < 0 ? (first ? "-" : " - ") : first ? "" : " + ";
    const m = Math.abs(k);
    return `${sign}${m === 1 ? "" : m}${v}`;
  };
  const left = t(a, "x", true) + t(b, "y", a === 0);
  return `${left} = ${c}`;
}

export const pairLatex = ([x, y]: [Rat, Rat]) => `\\left(${ratL(x)}, ${ratL(y)}\\right)`;

/**
 * SE3 working and answers: M2 a 3-term quadratic in x (any non-zero multiple of the one whose roots are
 * the two x values; its own box), M1 the two x values, then both (x, y) pairs (ordered by x).
 */
export function lineCurvePart(opts: {
  id?: string;
  label?: string;
  stem: string;
  quadLatex: string;
  sols: [Rat, Rat][];
  marks: number;
  findY: string;
}): QuestionPart {
  const sols = [...opts.sols].sort((s, t) => ratNum(s[0]) - ratNum(t[0]));
  const [x1, x2] = sols.map((s) => s[0]);
  const quadValue = `(x - (${ratV(x1)}))*(x - (${ratV(x2)})) = 0`;
  const swapped = { type: "tuple" as const, items: [ratSpec(sols[0][0]), ratSpec(sols[1][1])] };
  return {
    id: opts.id ?? "a",
    label: opts.label ?? "",
    stem: opts.stem,
    boxes: [
      { id: "quad", label: "Working: a quadratic equation in \\(x\\)", answer: { type: "equation", value: quadValue, variables: ["x"] } },
      { id: "xs", label: "Working: the values of \\(x\\)", answer: { type: "set", items: [ratSpec(x1), ratSpec(x2)] } },
      {
        id: "s1",
        label: "Solution with the smaller \\(x\\): \\((x, y) =\\)",
        answer: { type: "tuple", items: [ratSpec(sols[0][0]), ratSpec(sols[0][1])] },
        commonErrors: ratV(sols[0][1]) !== ratV(sols[1][1]) ? [{ match: swapped, feedback: "Each \\(x\\) has its own \\(y\\): substitute this \\(x\\) into the linear equation to find its \\(y\\)." }] : undefined
      },
      { id: "s2", label: "Solution with the larger \\(x\\): \\((x, y) =\\)", answer: { type: "tuple", items: [ratSpec(sols[1][0]), ratSpec(sols[1][1])] } }
    ],
    rule: { kind: "final", final: ["s1", "s2"], marks: opts.marks, method: [{ box: "quad", marks: 2 }, { box: "xs", marks: 1 }] },
    markScheme: [
      `M1 for substituting the linear equation into the other, M1 for the 3-term quadratic \\(${opts.quadLatex} = 0\\)`,
      `M1 for solving it: \\(x = ${ratL(x1)}\\) or \\(x = ${ratL(x2)}\\)`,
      ...(opts.marks >= 6 ? [`M1 for finding the matching values of \\(y\\)`] : []),
      `A1 for \\(${pairLatex(sols[0])}\\), A1 for \\(${pairLatex(sols[1])}\\) (all the marks for both pairs)`
    ],
    explanation:
      `${opts.findY}\n` +
      `This gives \\(${opts.quadLatex} = 0\\), so \\(x = ${ratL(x1)}\\) or \\(x = ${ratL(x2)}\\).\n` +
      `Substitute each value of \\(x\\) into the linear equation: \\(${pairLatex(sols[0])}\\) and \\(${pairLatex(sols[1])}\\).`
  };
}

/** The quadratic in x from substituting the line ax + by = c (b ≠ 0) into a curve, primitive, x² coefficient positive. */
export function substituted(curve: Curve, [a, b, c]: [number, number, number]): number[] {
  let q: number[];
  switch (curve.kind) {
    case "parabola": // y = x² + px + q
      q = [b, b * curve.p + a, b * curve.q - c];
      break;
    case "circle": // x² + y² = R
      q = [b * b + a * a, -2 * a * c, c * c - b * b * curve.R];
      break;
    case "hyperbola": // xy = k
      q = [a, -c, b * curve.k];
      break;
    case "difference": // A x² − y² = K
      q = [curve.A * b * b - a * a, 2 * a * c, -c * c - curve.K * b * b];
      break;
  }
  const g = q.reduce((acc, v) => gcd(acc, v), 0) || 1;
  const s = q[0] < 0 ? -1 : 1;
  return q.map((v) => (s * v) / g + 0); // + 0 turns −0 into 0
}

export type Curve =
  | { kind: "parabola"; p: number; q: number }
  | { kind: "circle"; R: number }
  | { kind: "hyperbola"; k: number }
  | { kind: "difference"; A: number; K: number };

export function curveLatex(curve: Curve): string {
  const sgn = (k: number, v = "") => (k === 0 ? "" : k < 0 ? ` - ${Math.abs(k) === 1 && v ? "" : Math.abs(k)}${v}` : ` + ${k === 1 && v ? "" : k}${v}`);
  switch (curve.kind) {
    case "parabola":
      return `y = x^{2}${sgn(curve.p, "x")}${sgn(curve.q)}`;
    case "circle":
      return `x^{2} + y^{2} = ${curve.R}`;
    case "hyperbola":
      return `xy = ${curve.k}`;
    case "difference":
      return `${curve.A === 1 ? "" : curve.A}x^{2} - y^{2} = ${curve.K}`;
  }
}

/** Whether the lattice point lies on the curve. */
export function onCurve(curve: Curve, [x, y]: [number, number]): boolean {
  switch (curve.kind) {
    case "parabola":
      return y === x * x + curve.p * x + curve.q;
    case "circle":
      return x * x + y * y === curve.R;
    case "hyperbola":
      return x * y === curve.k;
    case "difference":
      return curve.A * x * x - y * y === curve.K;
  }
}
