// G1, G2, G5: complete a table of values; read solutions from the drawn curve (pattern catalogue:
// graphs-of-functions.md).
// The table (some y values blank) and the curve through all the points are shown.
// (a) the missing y values (B1 each), (b) estimates of the solutions of f(x) = k from the graph
// (B1 each, within ±0.15, one box per solution from smallest to largest).
// Easy: y = x² + bx + c, x from −3 to 3 (or shifted), solutions of f(x) = 0.
// Medium: y = x³ + bx + c, x from −3 to 3, solutions of f(x) = k (three of them).
// Hard: y = ax + b/x for 0.5 ≤ x ≤ 5 in steps of 0.5, values to 1 d.p.; solutions of f(x) = k (two).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable, stackDiagrams } from "@/features/content/diagrams/table";
import { polyLatex } from "../../../lib/algebra";
import { drawCurve, rootsOf, roundTo, xValues, type Fn } from "../../../lib/curves";

type Params = { b: number; c: number; k: number; s: number; m1: number; m2: number; m3: number };

const TOL = 0.15;
const est = (v: number) => ({ type: "number" as const, value: roundTo(v, 1), accuracy: { kind: "range" as const, min: roundTo(v - TOL, 2), max: roundTo(v + TOL, 2) } });

/** The function, its x range and step, and the equation's right-hand side for each difficulty. */
function setup({ b, c, k, s }: Params, difficulty: string): { f: Fn; latex: string; xs: number[]; h: number; rhs: number; dp: number } {
  if (difficulty === "easy") {
    const xs = xValues(-3 + s, 3 + s, 1);
    return { f: (x) => x * x + b * x + c, latex: polyLatex([1, b, c]), xs, h: 1, rhs: 0, dp: 0 };
  }
  if (difficulty === "medium") return { f: (x) => x ** 3 + b * x + c, latex: polyLatex([1, 0, b, c]), xs: xValues(-3, 3, 1), h: 1, rhs: k, dp: 0 };
  // hard: y = c x + 2b/x with c ∈ 1..3, 2b ∈ 2..12 (b ≥ 1)
  return { f: (x) => c * x + (2 * b) / x, latex: `${c === 1 ? "" : c}x + \\frac{${2 * b}}{x}`, xs: xValues(0.5, 5, 0.5), h: 0.5, rhs: k, dp: 1 };
}

export default defineTemplate<Params>({
  id: "mb1-graphs-of-functions-table",
  subject: "maths-b",
  paper: 1,
  topic: "graphs-of-functions",
  specRefs: ["4J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G1, G2, G5: complete a table of values, then estimate solutions from the drawn curve",
  pick: (rng, difficulty) =>
    difficulty === "hard"
      ? { b: rng.int(1, 6), c: rng.int(1, 3), k: rng.int(6, 16), s: 0, m1: rng.int(0, 9), m2: rng.int(0, 9), m3: rng.int(0, 9) }
      : difficulty === "medium"
        ? { b: rng.int(-9, -4), c: rng.int(-5, 5), k: rng.int(-4, 4), s: 0, m1: rng.int(0, 6), m2: rng.int(0, 6), m3: rng.int(0, 6) }
        : { b: rng.int(-6, 6), c: rng.int(-8, 8), k: 0, s: rng.int(-1, 1), m1: rng.int(0, 6), m2: rng.int(0, 6), m3: rng.int(0, 6) },
  accept: (p, difficulty) => {
    const { f, xs, rhs } = setup(p, difficulty);
    const missing = new Set([p.m1, p.m2, p.m3]);
    if (missing.size !== 3 || [...missing].some((i) => i >= xs.length)) return false;
    const g = (x: number) => f(x) - rhs;
    const roots = rootsOf(g, xs[0], xs[xs.length - 1]);
    const want = difficulty === "medium" ? 3 : 2;
    if (roots.length !== want) return false;
    // solutions apart, inside the drawn range, and not whole numbers or halves (an estimate is asked)
    if (roots.some((r, i) => i > 0 && r - roots[i - 1] < 0.6)) return false;
    if (roots.some((r) => Math.abs(r * 2 - Math.round(r * 2)) < 0.1)) return false;
    // y values stay drawable
    const ys = xs.map(f);
    return Math.max(...ys) - Math.min(...ys) <= 60;
  },
  build: (p, difficulty) => {
    const { f, latex, xs, h, rhs, dp } = setup(p, difficulty);
    const missing = [p.m1, p.m2, p.m3].sort((a, b) => a - b);
    const ys = xs.map((x) => roundTo(f(x), dp));
    const table = renderValueTable({ rows: [{ label: "x", values: xs }, { label: "y", values: ys.map((y, i) => (missing.includes(i) ? null : y)) }] });
    const graph = drawCurve(f, xs[0], xs[xs.length - 1], h);
    const roots = rootsOf((x) => f(x) - rhs, xs[0], xs[xs.length - 1]);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Complete the table of values for \\(y = ${latex}\\)${dp ? ", giving each value correct to 1 decimal place" : ""}.`,
        boxes: missing.map((i, n) => ({
          id: `y${n + 1}`,
          label: `\\(y\\) when \\(x = ${xs[i]}\\)`,
          answer: { type: "number" as const, value: ys[i], ...(dp ? { accuracy: { kind: "dp" as const, dp: 1 } } : {}) }
        })),
        rule: { kind: "each", marks: { y1: 1, y2: 1, y3: 1 } },
        markScheme: [`B1 for each correct value: ${missing.map((i) => ys[i]).join(", ")}`],
        explanation: missing.map((i) => `\\(x = ${xs[i]}\\): \\(y = ${ys[i]}\\)`).join("\n")
      },
      {
        id: "b",
        label: "(b)",
        stem: `The graph of \\(y = ${latex}\\) is drawn. Use the graph to estimate the solutions of \\(${latex} = ${rhs}\\)`,
        boxes: roots.map((r, n) => ({ id: `x${n + 1}`, label: `${["Smallest", roots.length > 2 ? "Middle" : "Largest", "Largest"][n]} solution: \\(x =\\)`, answer: est(r) })),
        rule: { kind: "each", marks: Object.fromEntries(roots.map((_, n) => [`x${n + 1}`, 1])) },
        markScheme: [`B1 for each of ${roots.map((r) => roundTo(r, 1)).join(", ")} (each \\(\\pm ${TOL}\\))`],
        explanation: `${rhs === 0 ? "Read where the curve crosses the \\(x\\)-axis" : `Draw the line \\(y = ${rhs}\\) and read where it crosses the curve`}: \\(x \\approx ${roots.map((r) => roundTo(r, 1)).join("\\), \\(x \\approx ")}\\)`
      }
    ];
    return {
      stem: `Here is a table of values for \\(y = ${latex}\\)`,
      diagram: { svg: stackDiagrams([table, graph]), alt: `A table of values of x and y for y = ${latex.replace(/\\frac\{(\d+)\}\{x\}/, "$1/x").replace(/[{}^\\]/g, "")}, with some y values blank, and the graph of the curve through all the points.` },
      parts
    };
  }
});
