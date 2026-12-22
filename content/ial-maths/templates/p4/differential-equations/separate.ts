// DE1: separating variables with a condition (pattern catalogue: differential-equations.md).
// Spec: 4I Differential equations.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { co } from "../../../lib/models";
import { lead } from "../../../lib/piform";

/**
 * easy: dy/dx = ky (or k(y - a)), y = b at x = 0.
 * medium: dy/dx = a x y or a xⁿ/y or y² cos-type: y (or y²) in terms of x.
 * hard: x(x + m) dy/dx = m y (partial fractions), or dy/dx = (y² - 1).. with exponentials: y in terms of x.
 */
type Params = { a: number; b: number; k: number; n: number; kind: number; neg: boolean };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 9), b: rng.int(2, 9), k: rng.int(2, 6), n: rng.int(1, 3), kind: rng.int(0, 2), neg: rng.bool() }),
  build(v, difficulty) {
    const { a, b, n } = v, k = v.neg ? -v.k : v.k;
    const X = (value: string) => expr(value);
    let eq: string, cond: string, ask = "\\(y\\) in terms of \\(x\\)", sepL: string, intL: string, conL: string, ans: string, ansL: string, slip: { v: string; why: string }, label = "\\(y =\\)";
    if (difficulty === "easy") {
      const shift = v.kind === 0 ? 0 : a, B = b + shift;
      eq = `\\frac{dy}{dx} = ${co(k)}${shift ? `(y - ${shift})` : "y"}`; cond = `\\(y = ${B}\\) when \\(x = 0\\)`;
      sepL = `\\int \\frac{1}{${shift ? `y - ${shift}` : "y"}}\\,dy = \\int ${k}\\,dx`; intL = `\\ln ${shift ? `(y - ${shift})` : "y"} = ${co(k)}x + c`; conL = `c = \\ln ${b}`;
      ans = `${shift} + ${b}*e^(${k}*x)`; ansL = `${shift ? `${shift} + ` : ""}${b}e^{${co(k)}x}`;
      slip = { v: `${shift} + e^(${k}*x) + ${b - 1}`, why: "When you remove the logarithm, the constant becomes a multiplier, not an added number." };
    } else if (difficulty === "medium") {
      if (v.kind === 0) {
        // dy/dx = k xⁿ y → y = b e^{k x^{n+1}/(n+1)}
        const p = n + 1, pw = n === 1 ? "x" : `x^{${n}}`;
        eq = `\\frac{dy}{dx} = ${co(k)}${pw}y`; cond = `\\(y = ${b}\\) when \\(x = 0\\)`;
        sepL = `\\int \\frac{1}{y}\\,dy = \\int ${co(k)}${pw}\\,dx`; intL = `\\ln y = ${lead(k, p)}x^{${p}} + c`; conL = `c = \\ln ${b}`;
        ans = `${b}*e^(${k}*x^${p}/${p})`; ansL = `${b}e^{${lead(k, p)}x^{${p}}}`;
        slip = { v: `e^(${k}*x^${p}/${p}) + ${b - 1}`, why: "When you remove the logarithm, the constant becomes a multiplier, not an added number." };
      } else if (v.kind === 1) {
        // dy/dx = a xⁿ / y → y² = 2a x^{n+1}/(n+1) + b²
        const p = n + 1, pw = n === 1 ? "x" : `x^{${n}}`;
        eq = `\\frac{dy}{dx} = \\frac{${co(a)}${pw}}{y}`; cond = `\\(y = ${b}\\) when \\(x = 0\\)`; ask = "\\(y^{2}\\) in terms of \\(x\\)"; label = "\\(y^{2} =\\)";
        sepL = `\\int y\\,dy = \\int ${co(a)}${pw}\\,dx`; intL = `\\frac{1}{2}y^{2} = ${lead(a, p)}x^{${p}} + c`; conL = `c = ${fracLatex(...Q(b * b, 2))}`;
        ans = `${2 * a}*x^${p}/${p} + ${b * b}`; ansL = `${lead(2 * a, p)}x^{${p}} + ${b * b}`;
        slip = { v: `${2 * a}*x^${p}/${p}`, why: "Don't leave out the constant: use the given values to find it." };
      } else {
        // dy/dx = k y cos x (or sin) → b e^{k sin x}
        eq = `\\frac{dy}{dx} = ${co(k)}y\\cos ${co(n)}x`; cond = `\\(y = ${b}\\) when \\(x = 0\\)`;
        sepL = `\\int \\frac{1}{y}\\,dy = \\int ${co(k)}\\cos ${co(n)}x\\,dx`; intL = `\\ln y = ${lead(k, n)}\\sin ${co(n)}x + c`; conL = `c = \\ln ${b}`;
        ans = `${b}*e^(${k}*sin(${n}*x)/${n})`; ansL = `${b}e^{${lead(k, n)}\\sin ${co(n)}x}`;
        slip = { v: `e^(${k}*sin(${n}*x)/${n}) + ${b - 1}`, why: "When you remove the logarithm, the constant becomes a multiplier, not an added number." };
      }
    } else if (v.kind === 0) {
      // x(x + m) y' = m y, y = B at x = m → y = 2B x/(x + m)
      const m = v.k, B = b;
      eq = `x(x + ${m})\\frac{dy}{dx} = ${m}y`; cond = `\\(x > 0\\), and \\(y = ${B}\\) when \\(x = ${m}\\)`;
      sepL = `\\int \\frac{1}{y}\\,dy = \\int \\left(\\frac{1}{x} - \\frac{1}{x + ${m}}\\right)dx`; intL = `\\ln y = \\ln x - \\ln(x + ${m}) + c`; conL = `c = \\ln ${2 * B}`;
      ans = `${2 * B}*x/(x + ${m})`; ansL = `\\frac{${2 * B}x}{x + ${m}}`; slip = { v: `x/(x + ${m}) + ${2 * B - 1}/2`, why: "When you remove the logarithms, the constant becomes a multiplier, not an added number." };
    } else if (v.kind === 1) {
      // (x + p)(x + q) y' = (q - p) y ... y = B at x = 0: y = B q (x + p)/(p (x + q))
      const p = n, q = n + v.k, r = Q(b * q, p);
      eq = `(x + ${p})(x + ${q})\\frac{dy}{dx} = ${co(q - p)}y`; cond = `\\(x \\ge 0\\), and \\(y = ${b}\\) when \\(x = 0\\)`;
      sepL = `\\int \\frac{1}{y}\\,dy = \\int \\left(\\frac{1}{x + ${p}} - \\frac{1}{x + ${q}}\\right)dx`; intL = `\\ln y = \\ln(x + ${p}) - \\ln(x + ${q}) + c`; conL = `c = ${r[1] === 1 ? `\\ln ${r[0]}` : `\\ln\\left(${fracLatex(r[0], r[1])}\\right)`}`;
      ans = `${r[0]}*(x + ${p})/(${r[1]}*(x + ${q}))`; ansL = `\\frac{${co(r[0])}(x + ${p})}{${co(r[1])}(x + ${q})}`; slip = { v: `(x + ${p})/(x + ${q})`, why: "Don't leave out the constant: use the given values to find it." };
    } else {
      // y' = a e^{kx - y}: e^y = (a/k)e^{kx} + c, y = ln b at x = 0, b > a/k: choose y(0) = ln(b)
      const kk = v.k, r = Q(b * kk - a, kk);
      eq = `\\frac{dy}{dx} = ${co(a)}e^{${kk}x - y}`; cond = `\\(y = \\ln ${b}\\) when \\(x = 0\\)`;
      ask = "\\(e^{y}\\) in terms of \\(x\\)"; label = "\\(e^{y} =\\)";
      sepL = `\\int e^{y}\\,dy = \\int ${co(a)}e^{${kk}x}\\,dx`; intL = `e^{y} = ${lead(a, kk)}e^{${kk}x} + c`; conL = `c = ${fracLatex(r[0], r[1])}`;
      ans = `${a}*e^(${kk}*x)/${kk} + (${r[0]}/${r[1]})`; ansL = `${lead(a, kk)}e^{${kk}x}${r[0] === 0 ? "" : ` ${r[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(r[0]), r[1])}`}`;
      slip = { v: `${a}*e^(${kk}*x)/${kk} + ${b}`, why: `The constant isn't \\(${b}\\): at \\(x = 0\\) the exponential term is \\(${fracLatex(...Q(a, kk))}\\), not \\(0\\).` };
    }
    const marks = difficulty === "easy" ? 4 : difficulty === "medium" ? 5 : 6;
    return {
      stem: `\\(${eq}\\), where ${cond}.`,
      parts: [{
        id: "a", label: "", stem: `Solve the differential equation to find ${ask}.`,
        boxes: [{ id: "y", label, answer: X(ans), commonErrors: [{ match: X(slip.v), feedback: slip.why }] }],
        rule: { kind: "all", marks },
        markScheme: [`M1 (on the paper) for separating the variables: \\(${sepL}\\)`, `${difficulty === "hard" ? "M1 A1 A1" : difficulty === "medium" ? "A1 A1" : "A1"} (on the paper) for \\(${intL}\\)`, `M1 (on the paper) for using the condition to find \\(c\\)`, `A1 (${marks} marks) for \\(${label.slice(2, -4)} = ${ansL}\\) (any equal form)`],
        explanation: `Separate the variables: \\(${sepL}\\). Integrate: \\(${intL}\\). The given values give \\(${conL}\\). So \\(${label.slice(2, -4)} = ${ansL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-differential-equations-separate",
  subject: "ial-maths", paper: 4, topic: "differential-equations", specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DE1: separable equations with a condition",
  ...pattern
});
