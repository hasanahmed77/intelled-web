// SE3: one linear and one non-linear equation (pattern catalogue: simultaneous-equations.md;
// Nov 2024 P1 Q25, May 2025 P1 Q22, May 2026 P1 Q26).
// M1 substituting, M1 the 3-term quadratic (one working box, M2), M1 solving (the x values), [M1 the
// matching y values], A1 A1 the two pairs (a correct pair of pairs gets every mark).
// Easy: y = x² + px + q with y = mx + n (5 marks). Medium: x² + y² = R with ax + by = c (6 marks).
// Hard: y = x² + px + q with ax + by = c, b = 2 or 3, so one solution is a fraction (6 marks).
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex } from "../../../lib/algebra";
import { curveLatex, lineCurvePart, lineLatex, onCurve, rat, substituted, type Curve, type Rat } from "../../../lib/simultaneous";

type Params = { x1: number; x2: number; m: number; n: number; p: number; q: number; R: number; i: number; j: number; b: number; u: number };

const RADII = [5, 10, 13, 17, 25, 26, 29, 34, 37, 41, 50, 53, 58, 61, 65, 85];

/** Lattice points on x² + y² = R. */
function latticePoints(R: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) if (x * x + y * y === R) pts.push([x, y]);
  return pts;
}

export default defineTemplate<Params>({
  id: "mb1-simultaneous-equations-line-curve",
  subject: "maths-b",
  paper: 1,
  topic: "simultaneous-equations",
  specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE3: solve one linear and one quadratic equation simultaneously",
  pick: (rng) => ({
    x1: rng.int(-6, 6),
    x2: rng.int(-6, 6),
    m: rng.int(-4, 5),
    n: rng.int(-8, 8),
    p: rng.int(-6, 6),
    q: rng.int(-9, 9),
    R: RADII[rng.int(0, RADII.length - 1)],
    i: rng.int(0, 15),
    j: rng.int(0, 15),
    b: rng.pick([2, 3]),
    u: rng.int(-11, 11)
  }),
  accept: ({ x1, x2, m, n, p, q, R, i, j, b, u }, difficulty) => {
    if (difficulty === "easy") {
      const pp = m - (x1 + x2);
      return x1 < x2 && m !== 0 && n !== 0 && pp !== 0 && n + x1 * x2 !== 0;
    }
    if (difficulty === "medium") {
      const pts = latticePoints(R);
      if (i >= pts.length || j >= pts.length || i === j) return false;
      const [P, Q] = [pts[i], pts[j]];
      if (P[0] === Q[0] || P[1] === Q[1]) return false;
      const [a, bb, c] = [Q[1] - P[1], P[0] - Q[0], 0];
      void c;
      return a !== 0 && bb !== 0 && !(P[0] === -Q[0] && P[1] === -Q[1]);
    }
    if (gcd(u, b) !== 1 || x1 === 0) return false;
    const a = -(u + b * x1) - b * p;
    const c = b * q - u * x1;
    return a !== 0 && c !== 0 && gcd(gcd(a, b), c) === 1 && Math.abs(a) <= 12 && Math.abs(c) <= 40;
  },
  build: ({ x1, x2, m, n, p, q, R, i, j, b, u }, difficulty) => {
    let curve: Curve;
    let line: [number, number, number];
    let lineL: string;
    let sols: [Rat, Rat][];
    let findY: string;
    let marks = 6;
    if (difficulty === "easy") {
      curve = { kind: "parabola", p: m - (x1 + x2), q: n + x1 * x2 };
      line = [m, -1, -n];
      lineL = `y = ${polyLatex([m, n])}`;
      sols = [x1, x2].map((x): [Rat, Rat] => [rat(x), rat(m * x + n)]);
      findY = `Substitute \\(y = ${polyLatex([m, n])}\\) into \\(${curveLatex(curve)}\\): \\(${polyLatex([m, n])} = ${curveLatex(curve).slice(4)}\\).`;
      marks = 5;
    } else if (difficulty === "medium") {
      const pts = latticePoints(R);
      const [P, Q] = [pts[i], pts[j]];
      curve = { kind: "circle", R };
      const [a, bb] = [Q[1] - P[1], P[0] - Q[0]];
      const g = gcd(a, bb) || 1;
      let A = a / g;
      let B = bb / g;
      if (A < 0) [A, B] = [-A, -B];
      line = [A, B, A * P[0] + B * P[1]];
      lineL = lineLatex(line);
      sols = [P, Q].map(([x, y]): [Rat, Rat] => [rat(x), rat(y)]);
      findY = `Make \\(y\\) the subject of \\(${lineL}\\): \\(y = ${line[1] === 1 ? polyLatex([-line[0], line[2]]) : line[1] === -1 ? polyLatex([line[0], -line[2]]) : `\\frac{${polyLatex([-line[0], line[2]])}}{${line[1]}}`}\\), and substitute it into \\(${curveLatex(curve)}\\).`;
    } else {
      const a = -(u + b * x1) - b * p;
      const c = b * q - u * x1;
      curve = { kind: "parabola", p, q };
      line = [a, b, c];
      lineL = lineLatex(line);
      sols = [rat(x1), rat(u, b)].map((x): [Rat, Rat] => [x, rat(c * x[1] - a * x[0], b * x[1])]);
      findY = `Make \\(y\\) the subject of \\(${lineL}\\) and substitute it into \\(${curveLatex(curve)}\\), then multiply through by ${b}.`;
    }
    const quad = substituted(curve, line);
    for (const [x, y] of sols) if (x[1] === 1 && y[1] === 1 && !onCurve(curve, [x[0], y[0]])) throw new Error("solution not on the curve");
    return {
      stem: `Solve the simultaneous equations\n\\(${lineL}\\)\n\\(${curveLatex(curve)}\\)\nShow clear algebraic working.`,
      parts: [lineCurvePart({ stem: "", quadLatex: polyLatex(quad), sols, marks, findY })]
    };
  }
});
