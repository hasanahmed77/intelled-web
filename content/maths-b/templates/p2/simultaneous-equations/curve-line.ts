// SE3 on Paper 2: a line meets a curve at A and B; find A and B, then the length AB (pattern
// catalogue: simultaneous-equations.md; Nov 2025 P2 Q5, May 2025 P1R Q23).
// (a) M1 substituting, M1 the 3-term quadratic (one working box, M2), M1 the x values, M1 the y values,
// A1 A1 the two points (a correct pair of points gets all 6). (b) M1 A1 the length AB to 3 s.f.
// Easy: a parabola y = x² + px + q. Medium: xy = k. Hard: Ax² − y² = K.
import { defineTemplate } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { curveLatex, lineCurvePart, lineLatex, lineThrough, onCurve, rat, substituted, type Curve, type Rat } from "../../../lib/simultaneous";

type Params = { x1: number; x2: number; p: number; q: number; k: number; A: number; i: number; j: number };

/** Lattice points (|x|, |y| ≤ 12) on the curve. */
function points(curve: Curve): [number, number][] {
  const out: [number, number][] = [];
  for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (onCurve(curve, [x, y])) out.push([x, y]);
  return out;
}

function curveFor({ x1, p, q, k, A }: Params, difficulty: string): Curve {
  if (difficulty === "easy") return { kind: "parabola", p, q };
  if (difficulty === "medium") return { kind: "hyperbola", k };
  // through the point (x1, q), so there are lattice points to choose from
  return { kind: "difference", A, K: A * x1 * x1 - q * q };
}

function chosen(params: Params, difficulty: string): [[number, number], [number, number]] | null {
  const curve = curveFor(params, difficulty);
  if (difficulty === "easy") {
    const f = (x: number) => x * x + params.p * x + params.q;
    return [[params.x1, f(params.x1)], [params.x2, f(params.x2)]];
  }
  const pts = points(curve);
  if (params.i >= pts.length || params.j >= pts.length || params.i === params.j) return null;
  return [pts[params.i], pts[params.j]];
}

export default defineTemplate<Params>({
  id: "mb2-simultaneous-equations-curve-line",
  subject: "maths-b",
  paper: 2,
  topic: "simultaneous-equations",
  specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE3: find where a line meets a curve, then the distance between the points",
  pick: (rng) => ({
    x1: rng.int(-6, 6),
    x2: rng.int(-6, 6),
    p: rng.int(-6, 6),
    q: rng.int(-9, 9),
    k: rng.pick([6, 8, 10, 12, -6, -8, -10, -12, 18, 20, 24, -24]),
    A: rng.pick([2, 3, 4, 5]),
    i: rng.int(0, 15),
    j: rng.int(0, 15)
  }),
  accept: (params, difficulty) => {
    const pair = chosen(params, difficulty);
    if (!pair) return false;
    const [[x1, y1], [x2, y2]] = pair;
    if (x1 >= x2 || y1 === y2) return false;
    const line = lineThrough([x1, y1], [x2, y2]);
    if (line[1] === 0 || line[0] === 0) return false;
    // a second-degree equation after substituting, whose only roots are x1 and x2
    const quad = substituted(curveFor(params, difficulty), line);
    if (quad[0] === 0) return false;
    if (Math.abs(line[0]) > 6 || Math.abs(line[1]) > 6 || Math.abs(line[2]) > 40) return false;
    // the distance isn't a whole number (so 3 s.f. matters)
    const d2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (Number.isInteger(Math.sqrt(d2))) return false;
    if (difficulty === "easy") return params.p !== 0 && params.q !== 0 && Math.abs(y1) <= 40 && Math.abs(y2) <= 40;
    if (difficulty === "hard") return params.A * params.x1 * params.x1 - params.q * params.q !== 0;
    return true;
  },
  build: (params, difficulty) => {
    const curve = curveFor(params, difficulty);
    const [[x1, y1], [x2, y2]] = chosen(params, difficulty)!;
    const line = lineThrough([x1, y1], [x2, y2]);
    const quad = substituted(curve, line);
    const sols: [Rat, Rat][] = [[rat(x1), rat(y1)], [rat(x2), rat(y2)]];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.sqrt(dx * dx + dy * dy);
    const lineL = lineLatex(line);
    return {
      stem: `The line L has equation \\(${lineL}\\)\nThe curve C has equation \\(${curveLatex(curve)}\\)\nL meets C at the points A and B.`,
      parts: [
        lineCurvePart({
          id: "a",
          label: "(a)",
          stem: "Use algebra to find the coordinates of A and B.\nShow clear algebraic working.",
          quadLatex: polyLatex(quad),
          sols,
          marks: 6,
          findY: `Make \\(y\\) the subject of \\(${lineL}\\) and substitute it into \\(${curveLatex(curve)}\\), then clear any fractions.`
        }),
        {
          id: "b",
          label: "(b)",
          stem: "Find the length of AB.\nGive your answer correct to 3 significant figures.",
          boxes: [{ id: "ans", label: "", answer: { type: "number", value: d, accuracy: { kind: "sf", sf: 3 } } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 for \\(\\sqrt{${dx}^{2} + ${Math.abs(dy) === dy ? dy : `(${dy})`}^{2}} = ${Number(d.toPrecision(3))}\\) (both marks for the correct length)`],
          explanation: `\\(AB = \\sqrt{(${x2} - (${x1}))^{2} + (${y2} - (${y1}))^{2}} = \\sqrt{${dx * dx + dy * dy}} = ${Number(d.toPrecision(3))}\\) (3 s.f.)`
        }
      ]
    };
  }
});
