// G1, G3, G4 on Paper 2 (pattern catalogue: graphs-of-functions.md).
// The table (two y values blank) and the curve are shown.
// (a) the missing values (B1 each), (b) an estimate of the gradient at x = a by drawing a tangent
// (B2 within the range; we accept the true gradient ± max(0.5, 20%)), (c) by drawing a straight
// line on the graph, estimates of the solutions of an equation that rearranges to f(x) = mx + n
// (B1 the line, B1 each solution within ±0.15).
// Easy: y = x² + bx + c. Medium: y = x³ + bx + c. Hard: y = x² + k/x for 0.5 ≤ x ≤ 5 (1 d.p. values).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable, stackDiagrams } from "@/features/content/diagrams/table";
import { polyLatex } from "../../../lib/algebra";
import { drawCurve, rootsOf, roundTo, xValues, type Fn } from "../../../lib/curves";

type Params = { b: number; c: number; m: number; n: number; a: number; i1: number; i2: number };

const TOL = 0.15;
const est = (v: number) => ({ type: "number" as const, value: roundTo(v, 1), accuracy: { kind: "range" as const, min: roundTo(v - TOL, 2), max: roundTo(v + TOL, 2) } });
const lineLatex = (m: number, n: number) => polyLatex([m, n]);

function setup({ b, c }: Params, difficulty: string): { f: Fn; df: Fn; latex: string; xs: number[]; h: number; dp: number } {
  if (difficulty === "easy") return { f: (x) => x * x + b * x + c, df: (x) => 2 * x + b, latex: polyLatex([1, b, c]), xs: xValues(-3, 3, 1), h: 1, dp: 0 };
  if (difficulty === "medium") return { f: (x) => x ** 3 + b * x + c, df: (x) => 3 * x * x + b, latex: polyLatex([1, 0, b, c]), xs: xValues(-3, 3, 1), h: 1, dp: 0 };
  // hard: y = x² + 2c/x, c ≥ 1
  return { f: (x) => x * x + (2 * c) / x, df: (x) => 2 * x - (2 * c) / (x * x), latex: `x^{2} + \\frac{${2 * c}}{x}`, xs: xValues(0.5, 4, 0.5), h: 0.5, dp: 1 };
}

/** The equation f(x) − (mx + n) = 0, written out. */
function equationLatex({ b, c, m, n }: Params, difficulty: string): string {
  if (difficulty === "easy") return `${polyLatex([1, b - m, c - n])} = 0`;
  if (difficulty === "medium") return `${polyLatex([1, 0, b - m, c - n])} = 0`;
  const rest = polyLatex([1, -m, -n]);
  return `${rest} + \\frac{${2 * c}}{x} = 0`;
}

export default defineTemplate<Params>({
  id: "mb2-graphs-of-functions-line",
  subject: "maths-b",
  paper: 2,
  topic: "graphs-of-functions",
  specRefs: ["4J", "4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G1, G3, G4: complete a table, estimate a gradient with a tangent, solve an equation by drawing a straight line",
  pick: (rng, difficulty) =>
    difficulty === "hard"
      ? { b: 0, c: rng.int(1, 6), m: rng.int(-2, 3), n: rng.int(1, 8), a: rng.pick([1, 1.5, 2, 2.5, 3, 3.5]), i1: rng.int(0, 7), i2: rng.int(0, 7) }
      : difficulty === "medium"
        ? { b: rng.int(-8, -3), c: rng.int(-4, 4), m: rng.int(-3, 3), n: rng.int(-4, 4), a: rng.pick([-2, -1, 1, 2]), i1: rng.int(0, 6), i2: rng.int(0, 6) }
        : { b: rng.int(-4, 4), c: rng.int(-6, 4), m: rng.int(-3, 3), n: rng.int(-4, 6), a: rng.pick([-2, -1, 1, 2]), i1: rng.int(0, 6), i2: rng.int(0, 6) },
  accept: (p, difficulty) => {
    const { f, df, xs } = setup(p, difficulty);
    if (p.i1 >= p.i2 || p.i2 >= xs.length) return false;
    if (p.m === 0 && p.n === 0) return false;
    if (Math.abs(df(p.a)) < 0.5) return false;
    const ys = xs.map(f);
    if (Math.max(...ys) - Math.min(...ys) > 60) return false;
    // the line must cross the curve in the drawn range at least twice, solutions apart, not on grid halves
    const roots = rootsOf((x) => f(x) - (p.m * x + p.n), xs[0], xs[xs.length - 1]);
    if (roots.length < 2) return false;
    if (roots.some((r, i) => i > 0 && r - roots[i - 1] < 0.6)) return false;
    if (roots.some((r) => Math.abs(r * 2 - Math.round(r * 2)) < 0.1)) return false;
    // the line stays inside the drawn y range at the solutions
    return roots.every((r) => f(r) >= Math.min(0, ...ys) && f(r) <= Math.max(0, ...ys));
  },
  build: (p, difficulty) => {
    const { f, df, latex, xs, h, dp } = setup(p, difficulty);
    const ys = xs.map((x) => roundTo(f(x), dp));
    const missing = [p.i1, p.i2];
    const table = renderValueTable({ rows: [{ label: "x", values: xs }, { label: "y", values: ys.map((y, i) => (missing.includes(i) ? null : y)) }] });
    const graph = drawCurve(f, xs[0], xs[xs.length - 1], h);
    const g = df(p.a);
    const tol = Math.max(0.5, 0.2 * Math.abs(g));
    const roots = rootsOf((x) => f(x) - (p.m * x + p.n), xs[0], xs[xs.length - 1]);
    const eq = equationLatex(p, difficulty);
    const names = roots.length === 2 ? ["Smaller", "Larger"] : ["Smallest", "Middle", "Largest"];
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Complete the table of values for \\(y = ${latex}\\)${dp ? ", giving each value correct to 1 decimal place" : ""}.`,
        boxes: missing.map((i, k) => ({
          id: `y${k + 1}`,
          label: `\\(y\\) when \\(x = ${xs[i]}\\)`,
          answer: { type: "number" as const, value: ys[i], ...(dp ? { accuracy: { kind: "dp" as const, dp: 1 } } : {}) }
        })),
        rule: { kind: "each", marks: { y1: 1, y2: 1 } },
        markScheme: [`B1 for each of ${missing.map((i) => ys[i]).join(" and ")}`],
        explanation: missing.map((i) => `\\(x = ${xs[i]}\\): \\(y = ${ys[i]}\\)`).join("\n")
      },
      {
        id: "b",
        label: "(b)",
        stem: `The graph of \\(y = ${latex}\\) is drawn. By drawing a tangent, estimate how steep the curve is (its gradient) when \\(x = ${p.a}\\)`,
        boxes: [{ id: "grad", label: "", answer: { type: "number", value: roundTo(g, 1), accuracy: { kind: "range", min: roundTo(g - tol, 2), max: roundTo(g + tol, 2) } } }],
        rule: { kind: "all", marks: 2 },
        markScheme: ["M1 for a tangent drawn at the point", `A1 for a value from ${roundTo(g - tol, 2)} to ${roundTo(g + tol, 2)}`],
        explanation: `Draw the tangent at \\(x = ${p.a}\\) and find its gradient (rise ÷ run) from two points on it far apart.\nThe exact gradient there is ${roundTo(g, 2)}, so an estimate close to that is expected.`
      },
      {
        id: "c",
        label: "(c)",
        stem: `By drawing a suitable straight line on the graph, estimate the solutions of \\(${eq}\\)`,
        boxes: [
          { id: "line", label: "The line to draw: ", answer: { type: "equation", value: `y = ${p.m}*x + ${p.n}`, variables: ["x", "y"] } },
          ...roots.map((r, k) => ({ id: `x${k + 1}`, label: `${names[k]} solution: \\(x =\\)`, answer: est(r) }))
        ],
        rule: { kind: "each", marks: Object.fromEntries([["line", 1], ...roots.map((_, k) => [`x${k + 1}`, 1])]) },
        markScheme: [`B1 for the line \\(y = ${lineLatex(p.m, p.n)}\\)`, `B1 for each of ${roots.map((r) => roundTo(r, 1)).join(", ")} (each \\(\\pm ${TOL}\\))`],
        explanation: `\\(${eq}\\) is the same as \\(${latex} = ${lineLatex(p.m, p.n)}\\)\nDraw \\(y = ${lineLatex(p.m, p.n)}\\) and read the \\(x\\)-coordinates where it crosses the curve: \\(x \\approx ${roots.map((r) => roundTo(r, 1)).join("\\), \\(x \\approx ")}\\)`
      }
    ];
    return {
      stem: `Here is a table of values for \\(y = ${latex}\\)`,
      diagram: { svg: stackDiagrams([table, graph]), alt: `A table of values of x and y for y = ${latex.replace(/\\frac\{(\d+)\}\{x\}/, "$1/x").replace(/[{}^\\]/g, "")}, with two y values blank, and the graph of the curve.` },
      parts
    };
  }
});
