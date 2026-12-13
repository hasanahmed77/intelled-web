// G3 on Paper 1: gradients of a drawn curve by drawing tangents (pattern catalogue:
// graphs-of-functions.md). The curve is drawn; nothing needs a calculator.
// (a) an estimate of the gradient at x = a by drawing a tangent (M1 A1, the true gradient
// ± max(0.5, 20%), as on Paper 2); (b) where the tangent would be horizontal (gradient 0), read from
// the graph (B1 each, ±0.15).
// Easy: y = x² + bx + c (one turning point). Medium: y = x³ + bx + c (two turning points).
// Hard: y = cx + 2b/x for 0.5 ≤ x ≤ 5 (the minimum point), with a second tangent in (c).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { drawCurve, roundTo, xValues, type Fn } from "../../../lib/curves";

type Params = { b: number; c: number; a: number; a2: number };

const TOL = 0.15;
const est = (v: number) => ({ type: "number" as const, value: roundTo(v, 1), accuracy: { kind: "range" as const, min: roundTo(v - TOL, 2), max: roundTo(v + TOL, 2) } });

function setup({ b, c }: Params, difficulty: string): { f: Fn; df: Fn; latex: string; xs: number[]; h: number; flat: number[] } {
  if (difficulty === "easy") return { f: (x) => x * x + b * x + c, df: (x) => 2 * x + b, latex: polyLatex([1, b, c]), xs: xValues(-4, 4, 1), h: 1, flat: [-b / 2] };
  if (difficulty === "medium") {
    const t = Math.sqrt(-b / 3);
    return { f: (x) => x ** 3 + b * x + c, df: (x) => 3 * x * x + b, latex: polyLatex([1, 0, b, c]), xs: xValues(-3, 3, 1), h: 1, flat: [-t, t] };
  }
  return { f: (x) => c * x + (2 * b) / x, df: (x) => c - (2 * b) / (x * x), latex: `${c === 1 ? "" : c}x + \\frac{${2 * b}}{x}`, xs: xValues(0.5, 5, 0.5), h: 0.5, flat: [Math.sqrt((2 * b) / c)] };
}

const gradSpec = (g: number) => {
  const tol = Math.max(0.5, 0.2 * Math.abs(g));
  return { spec: { type: "number" as const, value: roundTo(g, 1), accuracy: { kind: "range" as const, min: roundTo(g - tol, 2), max: roundTo(g + tol, 2) } }, lo: roundTo(g - tol, 2), hi: roundTo(g + tol, 2) };
};

export default defineTemplate<Params>({
  id: "mb1-graphs-of-functions-tangent",
  subject: "maths-b",
  paper: 1,
  topic: "graphs-of-functions",
  specRefs: ["4J", "4K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G3: estimate a gradient by drawing a tangent; where the gradient is zero",
  pick: (rng, difficulty) =>
    difficulty === "hard"
      ? { b: rng.int(1, 8), c: rng.int(1, 3), a: rng.pick([0.5, 1, 1.5, 2.5, 3, 3.5, 4, 4.5]), a2: rng.pick([1, 1.5, 3, 3.5, 4, 4.5]) }
      : difficulty === "medium"
        ? { b: rng.int(-9, -2), c: rng.int(-5, 5), a: rng.pick([-2, -1, 1, 2]), a2: 0 }
        : { b: rng.int(-5, 5), c: rng.int(-6, 6), a: rng.pick([-3, -2, -1, 1, 2, 3]), a2: 0 },
  accept: (p, difficulty) => {
    const { f, df, xs, flat } = setup(p, difficulty);
    if (Math.abs(df(p.a)) < 1) return false;
    // the y-value there must not look like a right gradient (it's a common error)
    if (Math.abs(f(p.a) - df(p.a)) <= Math.max(0.5, 0.2 * Math.abs(df(p.a))) + 0.2) return false;
    if (flat.some((x) => x <= xs[0] + 0.3 || x >= xs[xs.length - 1] - 0.3)) return false;
    const ys = xs.map(f);
    if (Math.max(...ys) - Math.min(...ys) > 40) return false;
    if (difficulty === "hard") return p.a !== p.a2 && Math.sign(df(p.a)) !== Math.sign(df(p.a2)) && Math.abs(df(p.a2)) >= 1;
    return true;
  },
  build: (p, difficulty) => {
    const { f, df, latex, xs, h, flat } = setup(p, difficulty);
    const graph = drawCurve(f, xs[0], xs[xs.length - 1], h);
    const g = gradSpec(df(p.a));
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Draw a tangent to the curve where \\(x = ${p.a}\\). Use it to estimate how steep the curve is there (its gradient).`,
        boxes: [{ id: "grad", label: "", answer: g.spec, commonErrors: [{ match: { type: "number", value: roundTo(f(p.a), 1), accuracy: { kind: "range", min: roundTo(f(p.a) - 0.05, 2), max: roundTo(f(p.a) + 0.05, 2) } }, feedback: "That's the y-value of the curve at that point. The gradient is how steep the tangent is: rise ÷ run." }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for a tangent drawn at \\(x = ${p.a}\\) and its rise ÷ run`, `A1 for a value from ${g.lo} to ${g.hi}`],
        explanation: `Draw a straight line that just touches the curve at \\(x = ${p.a}\\). Pick two points on it far apart and work out rise ÷ run.\nThe exact gradient there is ${roundTo(df(p.a), 2)}, so an estimate close to that is expected.`
      }
    ];
    const names = flat.length === 2 ? ["Smaller", "Larger"] : [""];
    parts.push({
      id: "b",
      label: "(b)",
      stem: flat.length === 2 ? "Use the graph to estimate the two values of \\(x\\) where the gradient of the curve is zero." : "Use the graph to estimate the value of \\(x\\) where the gradient of the curve is zero.",
      boxes: flat.map((x, k) => ({ id: `t${k + 1}`, label: `${names[k] ? `${names[k]} value: ` : ""}\\(x =\\)`, answer: est(x) })),
      rule: flat.length === 2 ? { kind: "each", marks: { t1: 1, t2: 1 } } : { kind: "all", marks: 1 },
      markScheme: [`B1 for ${flat.length === 2 ? "each of " : ""}${flat.map((x) => roundTo(x, 1)).join(" and ")} (\\(\\pm ${TOL}\\))`],
      explanation: `The gradient is zero where the tangent is horizontal: at the ${flat.length === 2 ? "turning points" : difficulty === "hard" ? "lowest point of the curve" : "turning point"}.\nRead the \\(x\\)-coordinate${flat.length === 2 ? "s" : ""}: \\(x \\approx ${flat.map((x) => roundTo(x, 1)).join("\\) and \\(x \\approx ")}\\)`
    });
    if (difficulty === "hard") {
      const g2 = gradSpec(df(p.a2));
      parts.push({
        id: "c",
        label: "(c)",
        stem: `Now draw a tangent where \\(x = ${p.a2}\\) and use it to estimate the gradient of the curve there.`,
        boxes: [{ id: "grad2", label: "", answer: g2.spec }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for a tangent drawn at \\(x = ${p.a2}\\) and its rise ÷ run`, `A1 for a value from ${g2.lo} to ${g2.hi}`],
        explanation: `Draw the tangent at \\(x = ${p.a2}\\) and work out rise ÷ run. ${df(p.a2) < 0 ? "The curve is going down there, so the gradient is negative." : "The curve is going up there, so the gradient is positive."}\nThe exact gradient is ${roundTo(df(p.a2), 2)}.`
      });
    }
    return {
      stem: `The graph of \\(y = ${latex}\\) is drawn for \\(${xs[0]} \\leq x \\leq ${xs[xs.length - 1]}\\)`,
      diagram: { svg: graph, alt: `The graph of y = ${latex.replace(/\\frac\{(\d+)\}\{x\}/, "$1/x").replace(/[{}^\\]/g, "")} for x from ${xs[0]} to ${xs[xs.length - 1]}.` },
      parts
    };
  }
});
