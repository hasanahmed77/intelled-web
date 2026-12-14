// Inequalities in two variables and linear programming (pattern catalogue:
// content/further-pure/analysis/patterns/linear-programming.md). Until drawing answers (M-9) exist,
// LP1/LP2 are asked from a shaded diagram (write the inequalities) and LP3 asks for the vertices and
// the greatest and least values of the objective, which carry the method marks.
import type { QuestionContent } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import type { ExactSpec, TupleSpec } from "@/features/marking/types";
import { lineInequality, sideOf, type Line } from "../../maths-b/lib/inequalities";
import { joinTerms, num, type Pattern } from "./logs";
import { add, latex, mul, Q, text, type Q as Rat } from "./rational";

type Pt = [Rat, Rat];

const exact = (a: Rat): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));
const value = (p: Rat) => p[0] / p[1];

/** Where two lines meet, exactly. */
function meet([a1, b1, c1]: Line, [a2, b2, c2]: Line): Pt | null {
  const det = a1 * b2 - a2 * b1;
  if (det === 0) return null;
  return [Q(c1 * b2 - c2 * b1, det), Q(a1 * c2 - a2 * c1, det)];
}

/** ax + by = c through two integer points, b ≥ 0, no common factor. */
function through([x1, y1]: [number, number], [x2, y2]: [number, number]): Line {
  let a = y2 - y1;
  let b = x1 - x2;
  let c = a * x1 + b * y1;
  const g = hcf(hcf(a, b), c) || 1;
  [a, b, c] = [a / g, b / g, c / g];
  if (b < 0 || (b === 0 && a < 0)) [a, b, c] = [-a, -b, -c];
  return [a, b, c];
}

/** "y = 2x + 3", "x = 4", "2x + 3y = 12" */
function lineL([a, b, c]: Line): string {
  if (b === 0) return `x = ${latex(Q(c, a))}`;
  if (a === 0) return `y = ${latex(Q(c, b))}`;
  if (a % b === 0 && c % b === 0) return `y = ${joinTerms([[-a / b, "x"], [c / b, ""]])}`;
  return `${joinTerms([[a, "x"], [b, "y"]])} = ${c}`;
}

const vertices = (lines: Line[]): Pt[] | null => {
  const out: Pt[] = [];
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 0]
  ]) {
    const p = meet(lines[i], lines[j]);
    if (!p) return null;
    out.push(p);
  }
  return out;
};

const centroid = (vs: Pt[]): [number, number] => [vs.reduce((s, v) => s + value(v[0]), 0) / 3, vs.reduce((s, v) => s + value(v[1]), 0) / 3];
const area = (vs: Pt[]) => {
  const [[x1, y1], [x2, y2], [x3, y3]] = vs.map((v) => [value(v[0]), value(v[1])]);
  return Math.abs((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1)) / 2;
};
const ptL = (p: Pt) => `\\left(${latex(p[0])}, ${latex(p[1])}\\right)`;
const tuple = (p: Pt): TupleSpec => ({ type: "tuple", items: [exact(p[0]), exact(p[1])] });

function graphFor(lines: Line[], vs: Pt[], opts: { shade: boolean; labels: string[] }) {
  const xs = vs.map((v) => value(v[0]));
  const ys = vs.map((v) => value(v[1]));
  const x: [number, number] = [Math.min(0, Math.floor(Math.min(...xs)) - 1), Math.ceil(Math.max(...xs)) + 1];
  const y: [number, number] = [Math.min(0, Math.floor(Math.min(...ys)) - 1), Math.ceil(Math.max(...ys)) + 1];
  return renderGraph({
    x,
    y,
    lines: lines.map((l, i) => ({ a: l[0], b: l[1], c: l[2], label: opts.labels[i] })),
    ...(opts.shade ? { region: { polygon: vs.map((v) => [value(v[0]), value(v[1])] as [number, number]) } } : {})
  });
}

// ---------------------------------------------------------------------------
// LP1/LP2 · The inequalities that define a shaded region (then integer points, hard)
// ---------------------------------------------------------------------------

/**
 * A triangle with integer vertices; its sides drawn and the region shaded.
 * easy:   sides horizontal, vertical or y = x + c type lines
 * medium: any sides through integer points
 * hard:   as medium, and the greatest value of P = px + qy at points with integer coordinates in R
 */
type LP12 = { A: [number, number]; B: [number, number]; C: [number, number]; p: number; q: number };

export const lp12: Pattern<LP12> = {
  pick(rng, difficulty) {
    const pt = (): [number, number] => [rng.int(0, 8), rng.int(0, 8)];
    if (difficulty === "easy") {
      // a right angle at A: one horizontal and one vertical side
      const A: [number, number] = [rng.int(0, 3), rng.int(0, 3)];
      return { A, B: [A[0] + rng.int(3, 6), A[1]], C: [A[0], A[1] + rng.int(3, 6)], p: 0, q: 0 };
    }
    return { A: pt(), B: pt(), C: pt(), p: rng.int(1, 5), q: rng.int(1, 5) * (difficulty === "hard" ? sign(rng) : 1) };
  },
  accept(v, difficulty) {
    const lines = [through(v.A, v.B), through(v.B, v.C), through(v.C, v.A)];
    const vs = vertices(lines);
    if (!vs || area(vs) < 6 || area(vs) > 30) return false;
    if (lines.some(([a, b]) => Math.abs(a) > 6 || Math.abs(b) > 6)) return false;
    if (difficulty === "medium") return lines.filter(([a, b]) => a !== 0 && b !== 0).length >= 2;
    if (difficulty === "hard") {
      if (lines.filter(([a, b]) => a !== 0 && b !== 0).length < 2) return false;
      const best = integerPoints(lines, centroid(vs)).map(([x, y]) => v.p * x + v.q * y);
      const max = Math.max(...best);
      return best.filter((b) => b === max).length === 1;
    }
    return true;
  },
  build(v, difficulty): QuestionContent {
    const lines = [through(v.A, v.B), through(v.B, v.C), through(v.C, v.A)];
    const vs = vertices(lines) as Pt[];
    const inside = centroid(vs);
    const ineqs = lines.map((l) => lineInequality(l, inside));
    const labels = ["L₁", "L₂", "L₃"];
    const svg = graphFor(lines, vs, { shade: true, labels });
    const parts: QuestionContent["parts"] = [
      {
        id: "a",
        label: difficulty === "hard" ? "(a)" : "",
        stem: "Write down the three inequalities that define \\(R\\), one for each line.",
        boxes: lines.map((l, i) => ({ id: `l${i + 1}`, label: `\\(L_{${i + 1}}\\) (\\(${lineL(l)}\\)):`, answer: ineqs[i].spec })),
        rule: { kind: "each", marks: { l1: 1, l2: 1, l3: 1 } },
        markScheme: ineqs.map((q) => `B1 for \\(${q.latex}\\) (or \\(<\\) / \\(>\\))`),
        explanation: `For each line, test a point inside \\(R\\) (for example \\(\\left(${inside.map((c) => Number(c.toFixed(1))).join(", ")}\\right)\\)) to see which side is wanted: \\(${ineqs.map((q) => q.latex).join("\\), \\(")}\\).`
      }
    ];
    if (difficulty === "hard") {
      const pts = integerPoints(lines, inside);
      const scored = pts.map(([x, y]) => ({ at: [x, y], P: v.p * x + v.q * y }));
      const best = scored.reduce((m, s) => (s.P > m.P ? s : m));
      const PL = `${joinTerms([[v.p, "x"], [v.q, "y"]])}`;
      parts.push({
        id: "b",
        label: "(b)",
        stem: `The point \\((x, y)\\) has integer coordinates and lies in \\(R\\). Find the greatest possible value of \\(P = ${PL}\\).`,
        boxes: [{ id: "pmax", label: "Greatest \\(P\\):", answer: num(best.P) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for testing integer points near the vertex where \\(P\\) is greatest`, `A1 for \\(${best.P}\\) at \\((${best.at.join(", ")})\\)`],
        explanation: `Slide the line \\(${PL} = k\\) across \\(R\\) in the direction that increases \\(P\\); the last point with integer coordinates it meets is \\((${best.at.join(", ")})\\), where \\(P = ${best.P}\\).`
      });
    }
    return {
      stem: "The shaded region \\(R\\) is bounded by the lines \\(L_{1}\\), \\(L_{2}\\) and \\(L_{3}\\). Points on the lines are included in \\(R\\).",
      diagram: { svg, alt: "A coordinate grid with three straight lines L1, L2 and L3 and a shaded triangular region R between them." },
      parts
    };
  }
};

/** Points with integer coordinates in the closed region. */
function integerPoints(lines: Line[], inside: [number, number]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let x = -2; x <= 14; x++)
    for (let y = -2; y <= 14; y++) if (lines.every((l) => sideOf(l, [x, y]) === 0 || Math.sign(sideOf(l, [x, y])) === Math.sign(sideOf(l, inside)))) out.push([x, y]);
  return out;
}

// ---------------------------------------------------------------------------
// LP3 · Vertices of R, then the greatest and least values of P
// ---------------------------------------------------------------------------

/**
 * R is given by three inequalities; the lines are drawn.
 * easy:   integer vertices, P with positive coefficients
 * medium: at least one fractional vertex
 * hard:   at least two fractional vertices, P with a negative coefficient
 */
type LP3 = { lines: Line[]; p: number; q: number };

export const lp3: Pattern<LP3> = {
  pick(rng, difficulty) {
    const pt = (): [number, number] => [rng.int(0, 8), rng.int(0, 8)];
    const dir = (): [number, number] => [rng.int(-3, 3), rng.int(-3, 3)];
    const plus = (a: [number, number], d: [number, number]): [number, number] => [a[0] + d[0], a[1] + d[1]];
    const P = { p: rng.int(1, 6), q: rng.int(1, 6) * (difficulty === "hard" ? -1 : 1) };
    if (difficulty === "easy") {
      const [A, B, C] = [pt(), pt(), pt()];
      return { lines: [through(A, B), through(B, C), through(C, A)], ...P };
    }
    if (difficulty === "medium") {
      // A and B whole; the third vertex where a line from A meets a line from B
      const [A, B] = [pt(), pt()];
      return { lines: [through(A, B), through(B, plus(B, dir())), through(A, plus(A, dir()))], ...P };
    }
    // one whole vertex A; the third line cuts the two lines from A at fractional points
    const A: [number, number] = [rng.int(0, 4), rng.int(0, 4)];
    const [a, b] = [rng.int(1, 5), rng.int(1, 5)];
    // the third line lies beyond A, so it cuts both lines from A on the far side
    const third: Line = [a, b, a * A[0] + b * A[1] + rng.int(3, 20)];
    return { lines: [through(A, plus(A, [rng.int(1, 3), rng.int(-3, 3)])), third, through(A, plus(A, [rng.int(-3, 3), rng.int(1, 3)]))], ...P };
  },
  accept(v, difficulty) {
    const vs = vertices(v.lines);
    if (!vs) return false;
    if (v.lines.some(([a, b]) => (a === 0 && b === 0) || Math.abs(a) > 6 || Math.abs(b) > 6)) return false;
    const g = v.lines.map(([a, b, c]) => hcf(hcf(a, b), c));
    if (g.some((x) => x !== 1)) return false;
    if (vs.some(([x, y]) => value(x) < 0 || value(y) < 0 || value(x) > 12 || value(y) > 12)) return false;
    if (vs.some((p) => p[0][1] > 9 || p[1][1] > 9)) return false;
    const a = area(vs);
    if (a < 3 || a > 45) return false;
    const xs = vs.map((p) => value(p[0]));
    if (new Set(xs).size < 3) return false;
    const fractional = vs.filter((p) => p[0][1] > 1 || p[1][1] > 1).length;
    if (difficulty === "easy" ? fractional > 0 : difficulty === "medium" ? fractional !== 1 : fractional < 2) return false;
    const Ps = vs.map((p) => value(add(mul(Q(v.p), p[0]), mul(Q(v.q), p[1]))));
    const max = Math.max(...Ps);
    const min = Math.min(...Ps);
    return Ps.filter((x) => x === max).length === 1 && Ps.filter((x) => x === min).length === 1;
  },
  build(v): QuestionContent {
    const vs = vertices(v.lines) as Pt[];
    const inside = centroid(vs);
    const ineqs = v.lines.map((l) => lineInequality(l, inside));
    const order = [...vs].sort((a, b) => value(a[0]) - value(b[0]));
    const PL = joinTerms([[v.p, "x"], [v.q, "y"]]);
    const Ps = order.map((p) => add(mul(Q(v.p), p[0]), mul(Q(v.q), p[1])));
    const maxI = Ps.reduce((m, P, i) => (value(P) > value(Ps[m]) ? i : m), 0);
    const minI = Ps.reduce((m, P, i) => (value(P) < value(Ps[m]) ? i : m), 0);
    const svg = graphFor(v.lines, vs, { shade: false, labels: v.lines.map((l) => lineL(l).replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "$1/$2")) });
    const names = ["smallest", "middle", "largest"];
    return {
      stem: `The region \\(R\\) is the set of points that satisfy \\(${ineqs.map((q) => q.latex).join("\\), \\(")}\\). The three boundary lines are drawn on the grid.`,
      diagram: { svg, alt: "A coordinate grid with the three boundary lines of the region R drawn and labelled with their equations." },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the exact coordinates of the three vertices of \\(R\\).",
          boxes: order.map((p, i) => ({ id: `v${i + 1}`, label: `Vertex with the ${names[i]} \\(x\\)-coordinate:`, answer: tuple(p) })),
          rule: { kind: "each", marks: { v1: 1, v2: 1, v3: 1 } },
          markScheme: [`M1 for solving pairs of boundary equations simultaneously (not reading from the graph)`, `A1 for two vertices`, `A1 for all three: \\(${order.map(ptL).join("\\), \\(")}\\)`],
          explanation: `Each vertex is where two boundary lines meet; solve each pair of equations: \\(${order.map(ptL).join("\\), \\(")}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `For points in \\(R\\), \\(P = ${PL}\\). Find the greatest value and the least value of \\(P\\).`,
          boxes: [
            { id: "pmax", label: "Greatest value:", answer: exact(Ps[maxI]), commonErrors: [{ match: exact(Ps[minI]), feedback: "That is the least value: compare \\(P\\) at all three vertices." }] },
            { id: "pmin", label: "Least value:", answer: exact(Ps[minI]) }
          ],
          rule: { kind: "each", marks: { pmax: 2, pmin: 1 } },
          markScheme: [`M1 for evaluating \\(P\\) at the vertices (or a sliding line)`, `A1 for the greatest value \\(${latex(Ps[maxI])}\\)`, `A1 for the least value \\(${latex(Ps[minI])}\\)`],
          explanation: `A linear expression takes its greatest and least values on \\(R\\) at vertices. \\(P\\) at the vertices: ${order.map((p, i) => `\\(${ptL(p)}\\): \\(${latex(Ps[i])}\\)`).join("; ")}. Greatest \\(${latex(Ps[maxI])}\\), least \\(${latex(Ps[minI])}\\).`
        }
      ]
    };
  }
};
