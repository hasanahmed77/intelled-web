// IN4 (and IN3 asked this way until shaded-region answers exist): define a region with inequalities
// (pattern catalogue: inequalities.md). Spec: 1E (1.7), regions on graphs.
import { defineTemplate } from "@/features/content/template";
import type { InequalitySpec } from "@/features/marking/types";
import { joinTerms, polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy: R between the line y = c − m x and the axes.
 * medium: R between the curve y = ±(x − a)(x − b) and the x-axis.
 * hard: the part of the region between a line and a curve with x ≥ 0 (they meet at x1 < 0 < x2).
 */
type Params =
  | { kind: "line"; m: number; c: number }
  | { kind: "curve"; a: number; b: number; up: boolean }
  | { kind: "between"; x1: number; x2: number; s: number; e: number };

const ineq = (variable: string, value: string): InequalitySpec => ({ type: "inequality", variable, value, variables: ["x", "y"], condoneStrict: true });

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { kind: "line", m: rng.int(1, 6), c: rng.int(2, 12) };
    if (difficulty === "medium") {
      const a = rng.int(-6, 4);
      return { kind: "curve", a, b: a + rng.int(2, 7), up: rng.bool() };
    }
    return { kind: "between", x1: -rng.int(1, 5), x2: rng.int(1, 6), s: rng.int(-3, 3), e: rng.int(-4, 6) };
  },
  accept(v) {
    if (v.kind === "curve") return v.a !== 0 && v.b !== 0;
    return true;
  },
  build(v) {
    type Box = { id: string; label: string; answer: InequalitySpec; tex: string };
    let stem: string, boxes: Box[], why: string;
    if (v.kind === "line") {
      const line = joinTerms([[v.c, ""], [-v.m, "x"]]);
      stem = `The finite region \\(R\\) is bounded by the line with equation \\(y = ${line}\\) and the coordinate axes.`;
      boxes = [
        { id: "line", label: "Inequality from the line:", answer: ineq("y", `y <= ${v.c} - ${v.m}*x`), tex: `y \\le ${line}` },
        { id: "xaxis", label: "Inequality from the \\(x\\)-axis:", answer: ineq("y", "y >= 0"), tex: "y \\ge 0" },
        { id: "yaxis", label: "Inequality from the \\(y\\)-axis:", answer: ineq("x", "x >= 0"), tex: "x \\ge 0" }
      ];
      why = `\\(R\\) is the triangle under the line (\\(y \\le ${line}\\)), above the \\(x\\)-axis (\\(y \\ge 0\\)) and to the right of the \\(y\\)-axis (\\(x \\ge 0\\)).`;
    } else if (v.kind === "curve") {
      const poly = v.up ? [1, -(v.a + v.b), v.a * v.b] : [-1, v.a + v.b, -v.a * v.b];
      const curve = polyLatex(poly);
      const cv = `${poly[0]}*x^2 + ${poly[1]}*x + ${poly[2]}`;
      stem = `The finite region \\(R\\) is enclosed by the curve with equation \\(y = ${curve}\\) and the \\(x\\)-axis.`;
      boxes = [
        { id: "curve", label: "Inequality from the curve:", answer: ineq("y", v.up ? `y >= ${cv}` : `y <= ${cv}`), tex: `y ${v.up ? "\\ge" : "\\le"} ${curve}` },
        { id: "xaxis", label: "Inequality from the \\(x\\)-axis:", answer: ineq("y", v.up ? "y <= 0" : "y >= 0"), tex: `y ${v.up ? "\\le" : "\\ge"} 0` }
      ];
      why = `The curve crosses the \\(x\\)-axis at \\(x = ${v.a}\\) and \\(x = ${v.b}\\), and between them it is ${v.up ? "below" : "above"} the axis (a ${v.up ? "∪" : "∩"}-shaped curve). So \\(R\\) is ${v.up ? "above the curve and below the axis" : "below the curve and above the axis"}: \\(${v.up ? `${curve} \\le y \\le 0` : `0 \\le y \\le ${curve}`}\\).`;
    } else {
      // curve y = (x − x1)(x − x2) + line, line y = s x + e: the line is above the curve between x1 and x2
      const B = -(v.x1 + v.x2) + v.s;
      const C = v.x1 * v.x2 + v.e;
      const curve = polyLatex([1, B, C]);
      const line = joinTerms([[v.s, "x"], [v.e, ""]]);
      stem = `The curve \\(C\\) has equation \\(y = ${curve}\\) and the line \\(l\\) has equation \\(y = ${line}\\).\n\\(C\\) and \\(l\\) meet at the points where \\(x = ${v.x1}\\) and \\(x = ${v.x2}\\).\nThe region \\(R\\) is the part of the finite region enclosed by \\(C\\) and \\(l\\) that lies to the right of the \\(y\\)-axis.`;
      boxes = [
        { id: "curve", label: "Inequality from \\(C\\):", answer: ineq("y", `y >= x^2 + ${B}*x + ${C}`), tex: `y \\ge ${curve}` },
        { id: "line", label: "Inequality from \\(l\\):", answer: ineq("y", `y <= ${v.s}*x + ${v.e}`), tex: `y \\le ${line}` },
        { id: "yaxis", label: "Inequality from the \\(y\\)-axis:", answer: ineq("x", "x >= 0"), tex: "x \\ge 0" }
      ];
      why = `Between \\(x = ${v.x1}\\) and \\(x = ${v.x2}\\) the ∪-shaped curve is below the line, so the enclosed region is above \\(C\\) (\\(y \\ge ${curve}\\)) and below \\(l\\) (\\(y \\le ${line}\\)). To the right of the \\(y\\)-axis adds \\(x \\ge 0\\).`;
    }
    const n = boxes.length;
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Write down the inequalities that define \\(R\\), including its boundaries. Give one inequality for each boundary.",
          boxes: boxes.map(({ tex, ...b }) => (void tex, b)),
          rule: { kind: "count", marks: n, partial: Array.from({ length: n - 1 }, (_, i) => ({ minCorrect: n - 1 - i, marks: n - 1 - i })) },
          markScheme: [`1 mark for each correct inequality (${n} marks): ${boxes.map((b) => `\\(${b.tex}\\)`).join(", ")}; strict inequalities condoned`],
          explanation: why
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-inequalities-region",
  subject: "ial-maths",
  paper: 1,
  topic: "inequalities",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IN4 (IN3 asked as IN4): inequalities that define a region",
  ...pattern
});
