// DR1: the chain rule and the product rule with eˣ, ln x and trigonometric functions (pattern catalogue: differentiation-rules.md).
// Spec: 3I Differentiating standard functions; chain and product rules.
import { defineTemplate } from "@/features/content/template";
import { expr, polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy: chain rule: (ax + b)ⁿ, ln(ax² + b), a e^{bx²}, a sin/cos(bx + c).
 * medium: product rule: xⁿ times e^{kx}, ln x, sin kx or cos kx; then the value at a point for eˣ.
 * hard: a product with a chain rule inside: e^{ax} sin bx, xⁿ ln(ax + b), (ax + b)ⁿ e^{cx}, xⁿ cos²(kx).
 */
type Params = { kind: number; a: number; b: number; n: number; k: number };
type Built = { y: string; d: string; dL: string; wrong: string; wrongWhy: string; how: string };

const pattern: Pattern<Params> = {
  pick(rng) {
    return { kind: rng.int(0, 3), a: rng.int(2, 6), b: rng.pick([-1, 1]) * rng.int(1, 7), n: rng.int(2, 6), k: rng.int(2, 6) };
  },
  build(v, difficulty) {
    const { a, b, n, k } = v, B = Math.abs(b);
    const pow = (m: number) => (m === 0 ? "" : m === 1 ? "x" : `x^{${m}}`);
    let q: Built;
    if (difficulty === "easy") {
      const inner = polyLatex([a, b]), quad = `${a}x^{2} + ${B}`;
      q = [
        { y: `(${inner})^{${n + 1}}`, d: `${a * (n + 1)}*(${a}*x + (${b}))^${n}`, dL: `${a * (n + 1)}(${inner})^{${n}}`, wrong: `${n + 1}*(${a}*x + (${b}))^${n}`, wrongWhy: `Multiply by the derivative of the bracket, \\(${a}\\).`, how: `\\(${n + 1}(${inner})^{${n}} \\times ${a}\\)` },
        { y: `\\ln(${quad})`, d: `${2 * a}*x/(${a}*x^2 + ${B})`, dL: `\\frac{${2 * a}x}{${quad}}`, wrong: `1/(${a}*x^2 + ${B})`, wrongWhy: `Multiply by the derivative of \\(${quad}\\), which is \\(${2 * a}x\\).`, how: `\\(\\frac{1}{${quad}} \\times ${2 * a}x\\)` },
        { y: `${k}e^{${a}x^{2}}`, d: `${2 * a * k}*x*e^(${a}*x^2)`, dL: `${2 * a * k}xe^{${a}x^{2}}`, wrong: `${k}*e^(${a}*x^2)`, wrongWhy: `Multiply by the derivative of the power \\(${a}x^{2}\\), which is \\(${2 * a}x\\).`, how: `\\(${k}e^{${a}x^{2}} \\times ${2 * a}x\\)` },
        { y: `${k}\\cos(${inner})`, d: `-${k * a}*sin(${a}*x + (${b}))`, dL: `-${k * a}\\sin(${inner})`, wrong: `${k * a}*sin(${a}*x + (${b}))`, wrongWhy: "The derivative of \\(\\cos u\\) is \\(-\\sin u\\).", how: `\\(${k} \\times (-\\sin(${inner})) \\times ${a}\\)` }
      ][v.kind];
    } else if (difficulty === "medium") {
      const N = pow(n), N1 = pow(n - 1), dN = `${n}${N1}`;
      q = [
        { y: `${N}e^{${k}x}`, d: `${n}*x^${n - 1}*e^(${k}*x) + ${k}*x^${n}*e^(${k}*x)`, dL: `${dN}e^{${k}x} + ${k}${N}e^{${k}x}`, wrong: `${n * k}*x^${n - 1}*e^(${k}*x)`, wrongWhy: "Don't just multiply the two derivatives. The product rule is \\(uv' + vu'\\).", how: `\\(u = ${N}\\), \\(u' = ${dN}\\), \\(v = e^{${k}x}\\), \\(v' = ${k}e^{${k}x}\\)` },
        { y: `${k}${N}\\ln x`, d: `${k * n}*x^${n - 1}*ln(x) + ${k}*x^${n - 1}`, dL: `${k * n}${N1}\\ln x + ${k}${N1}`, wrong: `${k * n}*x^${n - 2}`, wrongWhy: "Don't just multiply the two derivatives. The product rule is \\(uv' + vu'\\).", how: `\\(u = ${k}${N}\\), \\(u' = ${k * n}${N1}\\), \\(v = \\ln x\\), \\(v' = \\frac{1}{x}\\)` },
        { y: `${N}\\sin ${k}x`, d: `${n}*x^${n - 1}*sin(${k}*x) + ${k}*x^${n}*cos(${k}*x)`, dL: `${dN}\\sin ${k}x + ${k}${N}\\cos ${k}x`, wrong: `${n * k}*x^${n - 1}*cos(${k}*x)`, wrongWhy: "Don't just multiply the two derivatives. The product rule is \\(uv' + vu'\\).", how: `\\(u = ${N}\\), \\(u' = ${dN}\\), \\(v = \\sin ${k}x\\), \\(v' = ${k}\\cos ${k}x\\)` },
        { y: `${N}\\cos ${k}x`, d: `${n}*x^${n - 1}*cos(${k}*x) - ${k}*x^${n}*sin(${k}*x)`, dL: `${dN}\\cos ${k}x - ${k}${N}\\sin ${k}x`, wrong: `${n}*x^${n - 1}*cos(${k}*x) + ${k}*x^${n}*sin(${k}*x)`, wrongWhy: `The derivative of \\(\\cos ${k}x\\) is \\(-${k}\\sin ${k}x\\).`, how: `\\(u = ${N}\\), \\(u' = ${dN}\\), \\(v = \\cos ${k}x\\), \\(v' = -${k}\\sin ${k}x\\)` }
      ][v.kind];
    } else {
      const inner = polyLatex([a, b]), innerP = `${a}x + ${B}`, N = pow(n), N1 = pow(n - 1);
      q = [
        { y: `e^{${a}x}\\sin ${k}x`, d: `${a}*e^(${a}*x)*sin(${k}*x) + ${k}*e^(${a}*x)*cos(${k}*x)`, dL: `e^{${a}x}(${a}\\sin ${k}x + ${k}\\cos ${k}x)`, wrong: `e^(${a}*x)*(sin(${k}*x) + cos(${k}*x))`, wrongWhy: "Both parts need the chain rule: multiply by the coefficient of \\(x\\) each time.", how: `\\(u = e^{${a}x}\\), \\(u' = ${a}e^{${a}x}\\), \\(v = \\sin ${k}x\\), \\(v' = ${k}\\cos ${k}x\\)` },
        { y: `${N}\\ln(${innerP})`, d: `${n}*x^${n - 1}*ln(${a}*x + ${B}) + ${a}*x^${n}/(${a}*x + ${B})`, dL: `${n}${N1}\\ln(${innerP}) + \\frac{${a}${N}}{${innerP}}`, wrong: `${n}*x^${n - 1}*ln(${a}*x + ${B}) + x^${n}/(${a}*x + ${B})`, wrongWhy: `The derivative of \\(\\ln(${innerP})\\) is \\(\\frac{${a}}{${innerP}}\\).`, how: `\\(u = ${N}\\), \\(u' = ${n}${N1}\\), \\(v = \\ln(${innerP})\\), \\(v' = \\frac{${a}}{${innerP}}\\)` },
        { y: `(${inner})^{${n + 1}}e^{${k}x}`, d: `${a * (n + 1)}*(${a}*x + (${b}))^${n}*e^(${k}*x) + ${k}*(${a}*x + (${b}))^${n + 1}*e^(${k}*x)`, dL: `(${inner})^{${n}}e^{${k}x}(${polyLatex([k * a, k * b + a * (n + 1)])})`, wrong: `${n + 1}*(${a}*x + (${b}))^${n}*e^(${k}*x) + ${k}*(${a}*x + (${b}))^${n + 1}*e^(${k}*x)`, wrongWhy: `The derivative of \\((${inner})^{${n + 1}}\\) needs the chain rule: multiply by \\(${a}\\).`, how: `\\(u = (${inner})^{${n + 1}}\\), \\(u' = ${a * (n + 1)}(${inner})^{${n}}\\), \\(v = e^{${k}x}\\), \\(v' = ${k}e^{${k}x}\\)` },
        { y: `${N}\\cos^{2} ${k}x`, d: `${n}*x^${n - 1}*cos(${k}*x)^2 - ${2 * k}*x^${n}*sin(${k}*x)*cos(${k}*x)`, dL: `${n}${N1}\\cos^{2} ${k}x - ${2 * k}${N}\\sin ${k}x\\cos ${k}x`, wrong: `${n}*x^${n - 1}*cos(${k}*x)^2 + ${2 * k}*x^${n}*cos(${k}*x)`, wrongWhy: `Differentiate \\((\\cos ${k}x)^{2}\\) with the chain rule: \\(2\\cos ${k}x \\times (-${k}\\sin ${k}x)\\).`, how: `\\(u = ${N}\\), \\(u' = ${n}${N1}\\), \\(v = \\cos^{2} ${k}x\\), \\(v' = -${2 * k}\\sin ${k}x\\cos ${k}x\\)` }
      ][v.kind];
    }
    const marks = difficulty === "easy" ? 2 : difficulty === "medium" ? 3 : 4;
    const ln = q.y.includes("\\ln x") ? ", \\(x > 0\\)" : "";
    return {
      stem: `Differentiate \\(y = ${q.y}\\)${ln} with respect to \\(x\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [{ id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(q.d), commonErrors: [{ match: expr(q.wrong), feedback: q.wrongWhy }] }],
        rule: { kind: "all", marks },
        markScheme: difficulty === "easy"
          ? [`M1 (on the paper) for the chain rule: ${q.how}`, `A1 (2 marks) for \\(${q.dL}\\) (any equal form)`]
          : [`M1 (on the paper) for the product rule with the right structure`, `${difficulty === "medium" ? "A1" : "M1 A1"} (on the paper) for both derivatives: ${q.how}`, `A1 (${marks} marks) for \\(${q.dL}\\) (any equal form)`],
        explanation: difficulty === "easy"
          ? `Differentiate the outside, then multiply by the derivative of the inside: ${q.how}. So \\(\\frac{dy}{dx} = ${q.dL}\\).`
          : `Use the product rule, \\(\\frac{dy}{dx} = uv' + vu'\\), with ${q.how}. So \\(\\frac{dy}{dx} = ${q.dL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-differentiation-chain-product",
  subject: "ial-maths", paper: 3, topic: "differentiation-rules", specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR1: chain and product rules",
  ...pattern
});
