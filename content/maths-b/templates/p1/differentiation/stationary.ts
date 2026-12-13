// D3, D4: stationary points; a constant from a stationary point (pattern catalogue: differentiation.md).
// Easy: y = x² + bx + c: the turning point (M1 dy/dx, M1 = 0, A1; all 3 for the point).
// Medium: a cubic with two whole-number stationary points: M1 dy/dx, M1 M1 solving dy/dx = 0
// (the x values), A1 A1 the points (smaller x first).
// Hard: y = ax² + b/x + d with a stationary point at x = s: find b (M1 dy/dx, M1 = 0 at s, A1) and the
// y-coordinate there (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { r1: number; r2: number; d: number; a: number; s: number };

const tuple = (x: [number, number], y: [number, number]) => ({ type: "tuple" as const, items: [solutionSpec(...x), solutionSpec(...y)] });

export default defineTemplate<Params>({
  id: "mb1-differentiation-stationary",
  subject: "maths-b",
  paper: 1,
  topic: "differentiation",
  specRefs: ["4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "D3, D4: coordinates of stationary points; an unknown constant from a stationary point",
  pick: (rng) => ({ r1: rng.int(-5, 3), r2: rng.int(-2, 6), d: rng.int(-10, 10), a: rng.int(1, 5), s: rng.pick([-3, -2, -1, 1, 2, 3]) }),
  accept: ({ r1, r2, d }, difficulty) => {
    if (difficulty === "easy") return r1 !== 0 && d !== 0;
    if (difficulty === "medium") return r1 < r2 && (r1 + r2) % 2 === 0 && r1 + r2 !== 0 && r1 * r2 !== 0;
    return true;
  },
  build: ({ r1, r2, d, a, s }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      // y = x² + b x + c with b = −2 r1: turning point at x = r1
      const b = -2 * r1;
      const c = d;
      const ty = r1 * r1 + b * r1 + c;
      stem = `The curve \\(C\\) has equation \\(y = ${polyLatex([1, b, c])}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the coordinates of the turning point of \\(C\\). Show your working.",
        boxes: [
          { id: "dy", label: "Working: \\(\\frac{dy}{dx} =\\)", answer: { type: "expression", value: `2*x + ${b}`, variables: ["x"] } },
          { id: "tp", label: "Turning point: \\((x, y) =\\)", answer: tuple([r1, 1], [ty, 1]) }
        ],
        rule: { kind: "final", final: "tp", marks: 3, method: [{ box: "dy", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{dy}{dx} = ${polyLatex([2, b])}\\)`, `M1 for \\(${polyLatex([2, b])} = 0\\), \\(x = ${r1}\\)`, `A1 for \\((${r1}, ${ty})\\)`],
        explanation: `\\(\\frac{dy}{dx} = ${polyLatex([2, b])} = 0\\), so \\(x = ${r1}\\)\n\\(y = ${r1 < 0 ? `(${r1})` : r1}^{2}${b * r1 < 0 ? ` - ${-b * r1}` : ` + ${b * r1}`}${c < 0 ? ` - ${-c}` : ` + ${c}`} = ${ty}\\)\nTurning point \\((${r1}, ${ty})\\)`
      });
    } else if (difficulty === "medium") {
      // dy/dx = 3(x − r1)(x − r2) = 3x² − 3(r1 + r2)x + 3 r1 r2  →  y = x³ − (3/2)(r1 + r2)x² + 3 r1 r2 x + d
      const B = (-3 * (r1 + r2)) / 2;
      const C = 3 * r1 * r2;
      const Y = (x: number) => x ** 3 + B * x * x + C * x + d;
      stem = `The curve \\(C\\) has equation \\(y = ${polyLatex([1, B, C, d])}\\)`;
      parts.push({
        id: "a",
        label: "",
        stem: "Find the coordinates of the two stationary points of \\(C\\). Show clear algebraic working.",
        boxes: [
          { id: "dy", label: "Working: \\(\\frac{dy}{dx} =\\)", answer: { type: "expression", value: `3*x^2 + ${2 * B}*x + ${C}`, variables: ["x"] } },
          { id: "xs", label: "Working: the \\(x\\) values", answer: { type: "set", items: [r1, r2].map((v) => ({ type: "number" as const, value: v })) } },
          { id: "s1", label: "Stationary point with the smaller \\(x\\): \\((x, y) =\\)", answer: tuple([r1, 1], [Y(r1), 1]) },
          { id: "s2", label: "Stationary point with the larger \\(x\\): \\((x, y) =\\)", answer: tuple([r2, 1], [Y(r2), 1]) }
        ],
        rule: { kind: "final", final: ["s1", "s2"], marks: 5, method: [{ box: "dy", marks: 1 }, { box: "xs", marks: 2 }] },
        markScheme: [
          `M1 for \\(\\frac{dy}{dx} = ${polyLatex([3, 2 * B, C])}\\)`,
          `M1 for \\(${polyLatex([3, 2 * B, C])} = 0\\) and M1 for solving: \\(x = ${r1}\\), \\(x = ${r2}\\)`,
          `A1 for \\((${r1}, ${Y(r1)})\\), A1 for \\((${r2}, ${Y(r2)})\\)`
        ],
        explanation: `\\(\\frac{dy}{dx} = ${polyLatex([3, 2 * B, C])} = 3(${polyLatex([1, -(r1 + r2), r1 * r2])}) = 0\\)\nSo \\(x = ${r1}\\) or \\(x = ${r2}\\)\n\\(y(${r1}) = ${Y(r1)}\\), \\(y(${r2}) = ${Y(r2)}\\)\nStationary points \\((${r1}, ${Y(r1)})\\) and \\((${r2}, ${Y(r2)})\\)`
      });
    } else {
      // y = a x² + b/x + d, dy/dx = 2 a x − b/x² = 0 at x = s → b = 2 a s³
      const b = 2 * a * s ** 3;
      const yv = reduced(a * s ** 3 + b + d * s, s);
      const dTex = d === 0 ? "" : d > 0 ? ` + ${d}` : ` - ${-d}`;
      stem = `The curve \\(C\\) has equation \\(y = ${a === 1 ? "" : a}x^{2} + \\frac{b}{x}${dTex}\\), where \\(b\\) is a constant.\n\\(C\\) has a stationary point where \\(x = ${s}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(b\\)",
          boxes: [
            { id: "dy", label: "Working: \\(\\frac{dy}{dx}\\) in terms of \\(x\\) and \\(b\\)", answer: { type: "expression", value: `${2 * a}*x - b/x^2`, variables: ["x", "b"] } },
            { id: "b", label: "\\(b =\\)", answer: { type: "number", value: b } }
          ],
          rule: { kind: "final", final: "b", marks: 3, method: [{ box: "dy", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{dy}{dx} = ${2 * a}x - \\frac{b}{x^{2}}\\)`, `M1 for \\(${2 * a} \\times ${s < 0 ? `(${s})` : s} - \\frac{b}{${s < 0 ? `(${s})` : s}^{2}} = 0\\)`, `A1 for \\(b = ${b}\\)`],
          explanation: `\\(y = ${a === 1 ? "" : a}x^{2} + bx^{-1}${dTex}\\), so \\(\\frac{dy}{dx} = ${2 * a}x - bx^{-2}\\)\nAt \\(x = ${s}\\): \\(${2 * a * s} - \\frac{b}{${s * s}} = 0\\), so \\(b = ${b}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the \\(y\\)-coordinate of the stationary point.",
          boxes: [{ id: "y", label: "\\(y =\\)", answer: solutionSpec(...yv) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(...yv)}\\)`],
          explanation: `\\(y = ${a === 1 ? "" : `${a} \\times `}${s < 0 ? `(${s})` : s}^{2} + \\frac{${b}}{${s}}${dTex} = ${solutionLatex(...yv)}\\)`
        }
      );
    }
    return { stem, parts };
  }
});
