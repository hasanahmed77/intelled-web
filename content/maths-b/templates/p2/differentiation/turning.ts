// D3 on Paper 2: turning points to 2 decimal places (pattern catalogue: differentiation.md).
// y = x³ + bx² + cx + d (Easy, Medium) or y = −x³ + … (Hard), where dy/dx = 0 has two irrational roots.
// (a) dy/dx (B2). (b) the x-coordinates of the turning points to 2 d.p. (M1 dy/dx = 0 and the formula,
// A1 both). (c) the coordinates of the maximum point to 2 d.p. (B1, awrt).
// (d) Hard only: whether the point with the smaller x is a maximum or a minimum (B1).
// Easy: b = 0 (dy/dx = 3x² + c, roots ±√(−c/3)). Medium and Hard: b ≠ 0.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";

type Params = { b: number; c: number; d: number };

const dp2 = (v: number) => Math.round(v * 100) / 100;
const fmt = (v: number) => dp2(v).toFixed(2);
/** awrt to 2 d.p.: anything that rounds to the 2 d.p. value, with a little slack for rounded working. */
const awrt = (v: number, slack = 0.005) => ({ type: "number" as const, value: dp2(v), accuracy: { kind: "range" as const, min: dp2(v) - slack, max: dp2(v) + slack } });

export default defineTemplate<Params>({
  id: "mb2-differentiation-turning",
  subject: "maths-b",
  paper: 2,
  topic: "differentiation",
  specRefs: ["4L", "4M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "D3: turning points of a cubic to 2 decimal places, by differentiating and using the quadratic formula",
  pick: (rng, difficulty) => ({ b: difficulty === "easy" ? 0 : rng.int(-6, 6), c: rng.int(-15, 6), d: rng.int(-9, 9) }),
  accept: ({ b, c }, difficulty) => {
    if (difficulty !== "easy" && b === 0) return false;
    const sign = difficulty === "hard" ? -1 : 1;
    // dy/dx = 3·sign·x² + 2bx + c: two irrational roots
    const disc = 4 * b * b - 12 * sign * c;
    if (disc <= 0 || Number.isInteger(Math.sqrt(disc))) return false;
    // turning points not too close together, so the 2 d.p. answers are clearly different
    return Math.sqrt(disc) / 6 > 0.3 && c !== 0;
  },
  build: ({ b, c, d }, difficulty) => {
    const sign = difficulty === "hard" ? -1 : 1;
    const A = 3 * sign;
    const y = (x: number) => sign * x ** 3 + b * x * x + c * x + d;
    const disc = 4 * b * b - 4 * A * c;
    const roots = [(-2 * b - Math.sqrt(disc)) / (2 * A), (-2 * b + Math.sqrt(disc)) / (2 * A)].sort((p, q) => p - q);
    // for x³ (sign 1) the smaller x is the maximum; for −x³ the larger x is
    const maxX = sign === 1 ? roots[0] : roots[1];
    const dyText = `${A}*x^2 + ${2 * b}*x + ${c}`;
    const dyLatex = polyLatex([A, 2 * b, c]);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Find \\(\\frac{dy}{dx}\\)",
        boxes: [{ id: "dy", label: "\\(\\frac{dy}{dx} =\\)", answer: { type: "expression", value: dyText, variables: ["x"] } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`B2 for \\(${dyLatex}\\) (B1 for two terms correct)`],
        explanation: `\\(\\frac{dy}{dx} = ${dyLatex}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Find the \\(x\\)-coordinates of the turning points of \\(C\\). Give your answers correct to 2 decimal places.",
        boxes: [{ id: "xs", label: "", answer: { type: "set", items: roots.map((r) => awrt(r)) } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${dyLatex} = 0\\) and a correct method to solve it (e.g. the quadratic formula)`, `A1 for \\(x = ${fmt(roots[0])}\\) and \\(x = ${fmt(roots[1])}\\) (awrt)`],
        explanation: `\\(${dyLatex} = 0\\)\n\\(x = \\frac{${-2 * b} \\pm \\sqrt{${disc}}}{${2 * A}}\\)\n\\(x = ${fmt(roots[0])}\\) or \\(x = ${fmt(roots[1])}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: "Find the coordinates of the maximum point of \\(C\\). Give each coordinate correct to 2 decimal places.",
        boxes: [{ id: "max", label: "\\((x, y) =\\)", answer: { type: "tuple", items: [awrt(maxX), awrt(y(maxX), 0.01)] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\((${fmt(maxX)}, ${fmt(y(maxX))})\\) (awrt)`],
        explanation: `${sign === 1 ? "The coefficient of \\(x^{3}\\) is positive, so the curve rises, falls, then rises: the turning point with the smaller \\(x\\) is the maximum." : "The coefficient of \\(x^{3}\\) is negative, so the curve falls, rises, then falls: the turning point with the larger \\(x\\) is the maximum."}\n\\(y = ${fmt(y(maxX))}\\) when \\(x = ${fmt(maxX)}\\)`
      }
    ];
    if (difficulty === "hard") {
      parts.push({
        id: "d",
        label: "(d)",
        stem: "State whether the turning point with the smaller \\(x\\)-coordinate is a maximum or a minimum.",
        boxes: [{ id: "nature", label: "", answer: { type: "text", accept: ["minimum", "min", "a minimum"] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 for minimum"],
        explanation: "The coefficient of \\(x^{3}\\) is negative, so the curve falls to the turning point with the smaller \\(x\\) and then rises: it is a minimum."
      });
    }
    return { stem: `The curve \\(C\\) has equation \\(y = ${polyLatex([sign, b, c, d])}\\)`, parts };
  }
});
