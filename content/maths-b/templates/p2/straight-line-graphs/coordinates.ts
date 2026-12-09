// L4, L2, L3 on Paper 2: coordinates (pattern catalogue: straight-line-graphs.md).
// A and B are given. (a) the midpoint M of AB (B1 each coordinate), (b) the length AB to 3 s.f.
// (M1 A1). Medium adds (c) the line through C parallel to AB (M1 M1 A1). Hard adds (d) the area of
// the triangle that line makes with the axes (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { ax: number; ay: number; bx: number; by: number; cx: number; cy: number };

type Rat = [number, number];
const text = ([p, q]: Rat) => (q === 1 ? `${p}` : `(${p}/${q})`);
const half = (n: number) => solutionSpec(n, 2);
const sig3 = (v: number) => Number(v.toPrecision(3));

export default defineTemplate<Params>({
  id: "mb2-straight-line-graphs-coordinates",
  subject: "maths-b",
  paper: 2,
  topic: "straight-line-graphs",
  specRefs: ["4H", "4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "L4, L2, L3: midpoint and length of a segment; the parallel line through a point; area with the axes",
  pick: (rng) => ({ ax: rng.int(-8, 8), ay: rng.int(-8, 8), bx: rng.int(-8, 8), by: rng.int(-8, 8), cx: rng.int(-6, 6), cy: rng.int(-6, 6) }),
  accept: ({ ax, ay, bx, by, cx, cy }, difficulty) => {
    const [dx, dy] = [bx - ax, by - ay];
    if (dx === 0 || dy === 0) return false;
    const len = Math.hypot(dx, dy);
    if (Number.isInteger(len)) return false;
    if (difficulty === "easy") return true;
    // C off the axes and not on AB; the parallel line through C has a non-zero intercept
    if (cx === 0 || cy === 0 || (cx - ax) * dy === (cy - ay) * dx) return false;
    const m = reduced(dy, dx);
    const k = reduced(cy * m[1] - m[0] * cx, m[1]);
    if (k[0] === 0 || m[1] > 4) return false;
    return difficulty === "medium" || Math.abs(k[0] / k[1]) <= 12;
  },
  build: ({ ax, ay, bx, by, cx, cy }, difficulty) => {
    const [dx, dy] = [bx - ax, by - ay];
    const len = Math.hypot(dx, dy);
    const m = reduced(dy, dx);
    const k = reduced(cy * m[1] - m[0] * cx, m[1]);
    const pt = (x: number, y: number) => `(${x}, ${y})`;
    const sq = (v: number) => (v < 0 ? `(${v})^{2}` : `${v}^{2}`);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Find the coordinates of the midpoint of \\(AB\\)",
        boxes: [{ id: "mid", label: "", answer: { type: "tuple", items: [half(ax + bx), half(ay + by)] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(\\left(${solutionLatex(ax + bx, 2)}, ${solutionLatex(ay + by, 2)}\\right)\\)`],
        explanation: `Midpoint \\(= \\left(\\frac{${ax} + ${bx < 0 ? `(${bx})` : bx}}{2}, \\frac{${ay} + ${by < 0 ? `(${by})` : by}}{2}\\right) = \\left(${solutionLatex(ax + bx, 2)}, ${solutionLatex(ay + by, 2)}\\right)\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Find the length of \\(AB\\). Give your answer correct to 3 significant figures.",
        boxes: [{ id: "len", label: "", answer: { type: "number", value: sig3(len), accuracy: { kind: "sf", sf: 3 } } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\sqrt{${sq(dx)} + ${sq(dy)}}\\)`, `A1 for ${sig3(len)}`],
        explanation: `\\(AB = \\sqrt{${sq(dx)} + ${sq(dy)}} = \\sqrt{${dx * dx + dy * dy}} = ${len.toFixed(4)}\\ldots \\approx ${sig3(len)}\\)`
      }
    ];
    if (difficulty !== "easy") {
      const eq = `y = ${m[1] === 1 && Math.abs(m[0]) === 1 ? (m[0] < 0 ? "-x" : "x") : `${solutionLatex(...m)}x`}${k[0] < 0 ? ` - ${solutionLatex(-k[0], k[1])}` : ` + ${solutionLatex(...k)}`}`;
      parts.push({
        id: "c",
        label: "(c)",
        stem: `The line \\(L\\) passes through \\(C${pt(cx, cy)}\\) and is parallel to \\(AB\\).\nWrite the equation of \\(L\\) as \\(y = mx + c\\)`,
        boxes: [
          { id: "m", label: "Working: the gradient of \\(AB\\)", answer: solutionSpec(...m) },
          { id: "eq", label: "\\(y =\\)", answer: { type: "expression", value: `${text(m)}*x + ${text(k)}`, variables: ["x"] } }
        ],
        rule: { kind: "final", final: "eq", marks: 3, method: [{ box: "m", marks: 1 }] },
        markScheme: [`M1 for the gradient of \\(AB\\): \\(${solutionLatex(...m)}\\)`, `M1 for substituting \\(${pt(cx, cy)}\\)`, `A1 for \\(${eq}\\) (oe)`],
        explanation: `Gradient of \\(AB = \\frac{${dy}}{${dx}} = ${solutionLatex(...m)}\\); \\(L\\) has the same gradient.\n\\(${cy} = ${solutionLatex(...m)} \\times ${cx < 0 ? `(${cx})` : cx} + c\\), so \\(c = ${solutionLatex(...k)}\\)\n\\(${eq}\\)`
      });
      if (difficulty === "hard") {
        // L meets the axes at (0, k) and (−k/m, 0): area = ½ |k| |k/m|
        const xInt = reduced(-k[0] * m[1], k[1] * m[0]);
        const area = reduced(Math.abs(k[0] * xInt[0]), 2 * k[1] * xInt[1]);
        parts.push({
          id: "d",
          label: "(d)",
          stem: "\\(L\\) crosses the \\(x\\)-axis at \\(P\\) and the \\(y\\)-axis at \\(Q\\).\nFind the area of triangle \\(OPQ\\), where \\(O\\) is the origin.",
          boxes: [{ id: "area", label: "", answer: solutionSpec(...area) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(P\\left(${solutionLatex(...xInt)}, 0\\right)\\) and \\(Q\\left(0, ${solutionLatex(...k)}\\right)\\)`, `A1 for \\(${solutionLatex(...area)}\\) (oe)`],
          explanation: `\\(Q = \\left(0, ${solutionLatex(...k)}\\right)\\); put \\(y = 0\\): \\(P = \\left(${solutionLatex(...xInt)}, 0\\right)\\)\nArea \\(= \\frac{1}{2} \\times ${solutionLatex(Math.abs(xInt[0]), xInt[1])} \\times ${solutionLatex(Math.abs(k[0]), k[1])} = ${solutionLatex(...area)}\\)`
        });
      }
    }
    return { stem: `\\(A\\) is the point \\(${pt(ax, ay)}\\) and \\(B\\) is the point \\(${pt(bx, by)}\\)`, parts };
  }
});
