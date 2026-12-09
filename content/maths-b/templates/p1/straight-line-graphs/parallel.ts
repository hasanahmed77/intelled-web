// L3, L5: gradient and intercept from an equation; the parallel line through a point (pattern
// catalogue: straight-line-graphs.md).
// Easy: L1 given as y = mx + c: (a) the gradient and y-intercept (B1 B1), (b) the parallel line
// through P (M1 A1). Medium: L1 given as ax + by = c (rearrange first). Hard: L1 drawn on a grid
// (read the gradient), then the parallel line through P (M1 M1 A1) and where it crosses the x-axis (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import { polyLatex } from "../../../lib/algebra";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";
import { lineLatex } from "../../../lib/simultaneous";

type Params = { a: number; b: number; c: number; px: number; py: number };

type Rat = [number, number];
const text = ([p, q]: Rat) => (q === 1 ? `${p}` : `(${p}/${q})`);
const yForm = (m: Rat, k: Rat) => {
  const mPart = m[1] === 1 && Math.abs(m[0]) === 1 ? (m[0] < 0 ? "-x" : "x") : `${solutionLatex(...m)}x`;
  return `y = ${mPart}${k[0] === 0 ? "" : k[0] < 0 ? ` - ${solutionLatex(-k[0], k[1])}` : ` + ${solutionLatex(...k)}`}`;
};

export default defineTemplate<Params>({
  id: "mb1-straight-line-graphs-parallel",
  subject: "maths-b",
  paper: 1,
  topic: "straight-line-graphs",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "L3, L5: gradient and intercept from an equation or a grid; the parallel line through a point",
  pick: (rng) => ({ a: rng.int(-5, 5), b: rng.int(1, 4), c: rng.int(-12, 12), px: rng.int(-9, 9), py: rng.int(-12, 12) }),
  accept: ({ a, b, c, px, py }, difficulty) => {
    if (a === 0 || c === 0 || px === 0) return false;
    // L1: a x + b y = c  →  m = −a/b, intercept c/b
    const m = reduced(-a, b);
    const k2 = reduced(py * b + a * px, b); // new intercept py − m px
    if (k2[0] === 0) return false;
    // P not on L1
    if (a * px + b * py === c) return false;
    if (difficulty === "easy") return b === 1;
    if (difficulty === "medium") return b > 1;
    // hard: L1 drawn: crosses the grid at two lattice points; x-axis crossing of L2 = −k2/m
    return Math.abs(m[0]) <= 4 && m[1] <= 3 && c % b === 0 && c / b + m[0] >= -6 && c / b + m[0] <= 8 && Math.abs(c / b) <= 6 && reduced(-k2[0] * m[1], k2[1] * m[0])[1] <= 6;
  },
  build: ({ a, b, c, px, py }, difficulty) => {
    const m = reduced(-a, b);
    const k1 = reduced(c, b);
    const k2 = reduced(py * b + a * px, b);
    const xCross = reduced(-k2[0] * m[1], k2[1] * m[0]);
    const parts: QuestionPart[] = [];
    let stem: string;
    let diagram: { svg: string; alt: string } | undefined;
    const eqL2 = yForm(m, k2);
    if (difficulty === "hard") {
      const ci = c / b;
      diagram = {
        svg: renderGraph({ x: [-6, 6], y: [-6, 8], lines: [{ a, b, c, label: "L1" }], points: [{ at: [0, ci] }, { at: [m[1], ci + m[0]] }] }),
        alt: "A coordinate grid with a straight line L1 drawn on it, passing through two marked grid points."
      };
      stem = `The straight line \\(L_1\\) is drawn on the grid.\nThe straight line \\(L_2\\) is parallel to \\(L_1\\) and passes through the point \\((${px}, ${py})\\)`;
    } else if (difficulty === "easy") {
      stem = `The straight line \\(L_1\\) has equation \\(${yForm(m, k1)}\\)\nThe straight line \\(L_2\\) is parallel to \\(L_1\\) and passes through the point \\((${px}, ${py})\\)`;
    } else {
      stem = `The straight line \\(L_1\\) has equation \\(${lineLatex([a, b, c])}\\)\nThe straight line \\(L_2\\) is parallel to \\(L_1\\) and passes through the point \\((${px}, ${py})\\)`;
    }
    if (difficulty !== "hard") {
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Write down the gradient and the \\(y\\)-intercept of \\(L_1\\)",
        boxes: [
          { id: "m", label: "Gradient:", answer: solutionSpec(...m), commonErrors: difficulty === "medium" ? [{ match: solutionSpec(-a, 1), feedback: `Rearrange to \\(y = \\ldots\\) first: divide everything by ${b}.` }] : undefined },
          { id: "k", label: "\\(y\\)-intercept:", answer: solutionSpec(...k1) }
        ],
        rule: { kind: "each", marks: { m: 1, k: 1 } },
        markScheme: [`B1 for gradient \\(${solutionLatex(...m)}\\)`, `B1 for \\(y\\)-intercept \\(${solutionLatex(...k1)}\\)`],
        explanation: `${difficulty === "medium" ? `Rearrange: \\(${b}y = ${polyLatex([-a, c])}\\), so ` : ""}\\(${yForm(m, k1)}\\)\nGradient \\(${solutionLatex(...m)}\\), \\(y\\)-intercept \\(${solutionLatex(...k1)}\\)`
      });
    }
    parts.push({
      id: difficulty === "hard" ? "a" : "b",
      label: difficulty === "hard" ? "(a)" : "(b)",
      stem: "Write the equation of \\(L_2\\) as \\(y = mx + c\\)",
      boxes: [
        ...(difficulty === "hard" ? [{ id: "m", label: "Working: the gradient of \\(L_1\\)", answer: solutionSpec(...m) }] : []),
        {
          id: "eq",
          label: "\\(y =\\)",
          answer: { type: "expression" as const, value: `${text(m)}*x + ${text(k2)}`, variables: ["x"] },
          commonErrors: [{ match: { type: "expression" as const, value: `${text(m)}*x + ${text(k1)}`, variables: ["x"] }, feedback: `That is \\(L_1\\). \\(L_2\\) has the same gradient but passes through \\((${px}, ${py})\\).` }]
        }
      ],
      rule: difficulty === "hard" ? { kind: "final", final: "eq", marks: 3, method: [{ box: "m", marks: 1 }] } : { kind: "all", marks: 2 },
      markScheme: [
        ...(difficulty === "hard" ? [`M1 for the gradient of \\(L_1\\): \\(${solutionLatex(...m)}\\) (from two points on the grid)`] : []),
        `M1 for substituting \\((${px}, ${py})\\): \\(${py} = ${solutionLatex(...m)} \\times ${px < 0 ? `(${px})` : px} + c\\)`,
        `A1 for \\(${eqL2}\\) (oe)`
      ],
      explanation: `${difficulty === "hard" ? `From the grid, \\(L_1\\) goes ${m[0] > 0 ? "up" : "down"} ${Math.abs(m[0])} for every ${m[1]} across: gradient \\(${solutionLatex(...m)}\\)\n` : ""}Parallel lines have the same gradient, \\(${solutionLatex(...m)}\\).\n\\(${py} = ${solutionLatex(...m)} \\times ${px < 0 ? `(${px})` : px} + c\\), so \\(c = ${solutionLatex(...k2)}\\)\n\\(${eqL2}\\)`
    });
    if (difficulty === "hard") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the coordinates of the point where \\(L_2\\) crosses the \\(x\\)-axis.",
        boxes: [{ id: "cross", label: "", answer: { type: "tuple", items: [solutionSpec(...xCross), { type: "number", value: 0 }] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(\\left(${solutionLatex(...xCross)}, 0\\right)\\)`],
        explanation: `Put \\(y = 0\\): \\(0 = ${eqL2.slice(4)}\\), so \\(x = ${solutionLatex(...xCross)}\\)`
      });
    }
    return { stem, diagram, parts };
  }
});
