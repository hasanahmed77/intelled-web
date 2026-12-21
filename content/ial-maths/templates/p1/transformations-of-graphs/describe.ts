// TG2: describe fully the single transformation between two curves (pattern catalogue: transformations-of-graphs.md).
// Spec: 1H Transformations of graphs.
import { defineTemplate } from "@/features/content/template";
import type { AnswerSpec, ChoiceSpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/**
 * The map from curve 1 to curve 2. Explicit pairs (easy/medium translations) or function notation.
 * kind: "up" (f(x) + a), "across" (f(x + a)), "sy" (a f(x)), "sx" (f(ax)), "rx" (−f(x)), "ry" (f(−x)).
 */
type Kind = "up" | "across" | "sy" | "sx" | "rx" | "ry";
type Params = { kind: Kind; a: Rat; base: number };

/** Base curves in explicit form: LaTeX with a slot for x (and the function name when shown). */
const BASES: Array<{ f: (x: string) => string }> = [
  { f: (x) => `\\frac{1}{${x}}` },
  { f: (x) => `\\sqrt{${x}}` },
  { f: (x) => `${x}^{3}` },
  { f: (x) => `\\frac{3}{${x}}` }
];
const rl = (r: Rat) => fracLatex(r[0], r[1]);
const TYPES = [
  { id: "translation", text: "A translation" },
  { id: "stretch", text: "A stretch" },
  { id: "reflection", text: "A reflection" }
];
const choose = (answer: string, options: Array<{ id: string; text: string }>, fixedOrder = true): ChoiceSpec => ({ type: "choice", options, answer, fixedOrder });

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const a = Q(rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]));
    const base = rng.int(0, BASES.length - 1);
    if (difficulty === "easy") return { kind: "up", a, base };
    if (difficulty === "medium") return { kind: rng.pick(["across", "sy", "rx", "ry"] as const), a: rng.pick([a, Q(rng.pick([2, 3, 4, 5]))]), base };
    if (rng.bool(0.3)) return { kind: "sy", a: rng.pick([Q(1, 2), Q(1, 3), Q(1, 4), Q(2, 3), Q(3, 2), Q(5, 2)]), base };
    return { kind: "sx", a: rng.pick([Q(2), Q(3), Q(4), Q(5), Q(1, 2), Q(1, 3), Q(1, 4), Q(1, 5), Q(2, 3), Q(3, 2), Q(3, 4)]), base };
  },
  accept(v) {
    if ((v.kind === "sy" || v.kind === "sx") && v.a[0] <= 0) return false;
    if (v.kind === "sy" && v.a[0] === v.a[1]) return false;
    return true;
  },
  build(v) {
    const explicit = v.kind === "up" || v.kind === "across";
    const B = BASES[v.base].f;
    const sgn = (r: Rat) => (r[0] < 0 ? ` - ${rl([-r[0], r[1]])}` : ` + ${rl(r)}`);
    const from = explicit ? `y = ${B("x")}` : "y = f(x)";
    const to = {
      up: `y = ${B("x")}${sgn(v.a)}`,
      across: `y = ${B(`x${sgn(v.a)}`)}`,
      sy: `y = ${rl(v.a)}f(x)`.replace(/\\frac\{(\d+)\}\{(\d+)\}f/, "\\frac{$1}{$2}f"),
      sx: `y = f(${v.a[1] === 1 ? `${v.a[0]}x` : `\\frac{${v.a[0] === 1 ? "" : v.a[0]}x}{${v.a[1]}}`})`,
      rx: "y = -f(x)",
      ry: "y = f(-x)"
    }[v.kind];
    const type = v.kind === "up" || v.kind === "across" ? "translation" : v.kind === "sy" || v.kind === "sx" ? "stretch" : "reflection";
    type Box = { id: string; label: string; answer: AnswerSpec };
    const boxes: Box[] = [{ id: "type", label: "Type of transformation:", answer: choose(type, TYPES) }];
    let detailL: string;
    if (type === "translation") {
      const vec: Rat[] = v.kind === "up" ? [Q(0), v.a] : [[-v.a[0], v.a[1]], Q(0)];
      boxes.push({ id: "vector", label: "Translation vector \\((p, q)\\) for \\(\\begin{pmatrix} p \\\\ q \\end{pmatrix}\\):", answer: { type: "tuple", items: vec.map(exactQ) } });
      detailL = `by the vector \\(\\begin{pmatrix} ${rl(vec[0])} \\\\ ${rl(vec[1])} \\end{pmatrix}\\)`;
    } else if (type === "stretch") {
      const parallel = v.kind === "sy" ? "y" : "x";
      const factor: Rat = v.kind === "sy" ? v.a : [v.a[1], v.a[0]];
      boxes.push({ id: "axis", label: "Direction:", answer: choose(parallel, [{ id: "x", text: "parallel to the \\(x\\)-axis" }, { id: "y", text: "parallel to the \\(y\\)-axis" }]) });
      boxes.push({ id: "factor", label: "Scale factor:", answer: exactQ(factor) });
      detailL = `parallel to the \\(${parallel}\\)-axis, scale factor \\(${rl(factor)}\\)`;
    } else {
      const axis = v.kind === "rx" ? "x" : "y";
      boxes.push({ id: "axis", label: "Mirror line:", answer: choose(axis, [{ id: "x", text: "the \\(x\\)-axis" }, { id: "y", text: "the \\(y\\)-axis" }]) });
      detailL = `in the \\(${axis}\\)-axis`;
    }
    const why = {
      up: `Adding \\(${rl(v.a)}\\) to every \\(y\\) value moves the curve ${v.a[0] < 0 ? "down" : "up"}.`,
      across: `Replacing \\(x\\) by \\(x${sgn(v.a)}\\) moves the curve ${v.a[0] < 0 ? "right" : "left"} by \\(${rl([Math.abs(v.a[0]), v.a[1]])}\\) (the opposite way to the sign).`,
      sy: `Multiplying every \\(y\\) value by \\(${rl(v.a)}\\) stretches the curve vertically.`,
      sx: `Replacing \\(x\\) by \\(${rl(v.a)}x\\) divides every \\(x\\) coordinate by \\(${rl(v.a)}\\), a horizontal stretch with scale factor \\(${rl([v.a[1], v.a[0]])}\\).`,
      rx: "Every \\(y\\) value changes sign, so the curve is reflected in the \\(x\\)-axis.",
      ry: "The value at \\(x\\) moves to \\(-x\\), so the curve is reflected in the \\(y\\)-axis."
    }[v.kind];
    const marks = Object.fromEntries(boxes.map((b) => [b.id, 1]));
    const vectorError = type === "translation" && v.kind === "across"
      ? [{ match: { type: "tuple" as const, items: [exactQ(v.a), exactQ(Q(0))] }, feedback: "\\(f(x + a)\\) moves the curve by \\(-a\\): the opposite way to the sign." }]
      : [];
    if (vectorError.length) (boxes[1] as Box & { commonErrors?: unknown }).commonErrors = vectorError;
    return {
      stem: `${explicit ? "" : "A curve has equation \\(y = f(x)\\).\n"}Describe fully the single transformation that maps the curve \\(${from}\\) onto the curve \\(${to}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Give the type of transformation and the details that fix it.",
          boxes,
          rule: { kind: "each", marks },
          markScheme: [`1 mark each (${boxes.length} marks): ${type}, ${detailL}`],
          explanation: `${why} So it is a ${type} ${detailL}.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-transformations-of-graphs-describe",
  subject: "ial-maths",
  paper: 1,
  topic: "transformations-of-graphs",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TG2: describe fully a single transformation",
  ...pattern
});
