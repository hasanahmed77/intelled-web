// DR2: the quotient rule and a given form (pattern catalogue: differentiation-rules.md).
// Spec: 3I Quotient rule.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, polyLatex, polyValue, type Pattern } from "../../../lib/common";
import { co, sg } from "../../../lib/models";

/**
 * easy: (ax + b)/(cx + d): f′(x) = k/(cx + d)²: find k.
 * medium: e^{kx}/xⁿ or ln x / xⁿ: f′(x) with one bracket on top.
 * hard: (x + a)/(x² + b): f′(x), then both turning points' x-coordinates and the greatest value.
 */
type Params = { a: number; b: number; c: number; d: number; n: number; k: number; ln: boolean };

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(7), b: nz(9), c: rng.int(1, 5), d: nz(9), n: rng.int(1, 6), k: rng.int(1, 7), ln: rng.bool() };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.a * v.d - v.b * v.c !== 0;
    // hard: turning points at x = -a ± s, where s² = a² + b, s = |a| + k
    return true;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const top = polyLatex([v.a, v.b]), bot = polyLatex([v.c, v.d]), k = v.a * v.d - v.b * v.c;
      return {
        stem: `\\(f(x) = \\frac{${top}}{${bot}}\\), \\(x \\ne ${(() => { const r = Q(-v.d, v.c); return r[1] === 1 ? r[0] : `${r[0] < 0 ? "-" : ""}\\frac{${Math.abs(r[0])}}{${r[1]}}`; })()}\\). Its derivative can be written as \\(f'(x) = \\frac{k}{(${bot})^{2}}\\), where \\(k\\) is a constant.`,
        parts: [{
          id: "a", label: "", stem: "Find the value of \\(k\\).",
          boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: k }, commonErrors: [{ match: { type: "number", value: -k }, feedback: "Check the order on top: \\(vu' - uv'\\), not \\(uv' - vu'\\)." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for the quotient rule: \\(\\frac{${v.a}(${bot}) - ${v.c}(${top})}{(${bot})^{2}}\\)`, "A1 (on the paper) for a correct unsimplified numerator", `A1 (3 marks) for \\(k = ${k}\\)`],
          explanation: `Quotient rule: \\(f'(x) = \\frac{${v.a}(${bot}) - ${v.c}(${top})}{(${bot})^{2}}\\). The \\(x\\) terms on top cancel, which leaves \\(${v.a * v.d} ${sg(-v.b * v.c)} = ${k}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const { n, k } = v;
      const xn = (m: number) => (m === 1 ? "x" : `x^{${m}}`);
      const f = v.ln
        ? { y: `\\frac{${co(k)}\\ln x}{${xn(n)}}`, form: `\\frac{A + B\\ln x}{${xn(n + 1)}}`, A: k, B: -k * n, num: `${co(k)}${n === 1 ? "" : `x^{${n - 1}}`} - ${co(k * n)}${n === 1 ? "" : `x^{${n - 1}}`}\\ln x`, u: `u = ${co(k)}\\ln x`, du: `u' = \\frac{${k}}{x}` }
        : { y: `\\frac{e^{${co(k)}x}}{${xn(n)}}`, form: `\\frac{e^{${co(k)}x}(Ax + B)}{${xn(n + 1)}}`, A: k, B: -n, num: "", u: `u = e^{${co(k)}x}`, du: `u' = ${co(k)}e^{${co(k)}x}` };
      const cancel = n === 1 ? "" : ` Cancel \\(${xn(n - 1)}\\) from the top and bottom.`;
      return {
        stem: `\\(f(x) = ${f.y}\\), \\(x > 0\\). Its derivative can be written as \\(f'(x) = ${f.form}\\), where \\(A\\) and \\(B\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(A\\) and \\(B\\).",
          boxes: [
            { id: "a", label: "\\(A =\\)", answer: { type: "number", value: f.A } },
            { id: "b", label: "\\(B =\\)", answer: { type: "number", value: f.B }, commonErrors: [{ match: { type: "number", value: -f.B }, feedback: "The quotient rule has a minus sign on top: \\(vu' - uv'\\)." }] }
          ],
          rule: { kind: "each", marks: { a: 2, b: 2 } },
          markScheme: [`M1 A1 (2 marks) for the quotient rule with \\(${f.du}\\), giving \\(A = ${f.A}\\)`, `M1 A1 (2 marks) for \\(B = ${f.B}\\)`],
          explanation: `Take \\(${f.u}\\), \\(${f.du}\\), \\(v = ${xn(n)}\\) and \\(v' = ${n === 1 ? "1" : `${n}${xn(n - 1)}`}\\). Then \\(f'(x) = \\frac{vu' - uv'}{v^{2}}\\) with \\(v^{2} = ${xn(2 * n)}\\).${cancel} This gives \\(A = ${f.A}\\) and \\(B = ${f.B}\\).`
        }]
      };
    }
    const a = v.a, s = Math.abs(a) + v.k, b = s * s - a * a;
    const top = polyLatex([1, a]), bot = polyLatex([1, 0, b]), num = [-1, -2 * a, b];
    const roots = [-a - s, -a + s];
    const best = Q(roots[1] + a, roots[1] ** 2 + b);
    return {
      stem: `\\(f(x) = \\frac{${top}}{${bot}}\\)`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Find \\(f'(x)\\).`,
          boxes: [{ id: "d", label: "\\(f'(x) =\\)", answer: expr(`(${polyValue(num)})/(${polyValue([1, 0, b])})^2`), commonErrors: [{ match: expr(`(${polyValue(num.map((c) => -c))})/(${polyValue([1, 0, b])})^2`), feedback: "Check the order on top: \\(vu' - uv'\\), not \\(uv' - vu'\\)." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 A1 (on the paper) for \\(\\frac{(${bot}) - 2x(${top})}{(${bot})^{2}}\\)`, `A1 (3 marks) for \\(\\frac{${polyLatex(num)}}{(${bot})^{2}}\\) (any equal form)`],
          explanation: `Quotient rule: \\(f'(x) = \\frac{1 \\times (${bot}) - (${top}) \\times 2x}{(${bot})^{2}} = \\frac{${polyLatex(num)}}{(${bot})^{2}}\\).`
        },
        {
          id: "b", label: "(b)", stem: "Find the \\(x\\)-coordinates of the stationary points, and the greatest value of \\(f(x)\\).",
          boxes: [
            { id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map((r) => exactQ(Q(r))) } },
            { id: "g", label: "Greatest value:", answer: exactQ(best) }
          ],
          rule: { kind: "each", marks: { x: 2, g: 1 } },
          markScheme: [`M1 A1 (2 marks) for \\(${polyLatex(num)} = 0\\), \\(x = ${roots[0]}\\) and \\(x = ${roots[1]}\\)`, `A1 (1 mark) for the greatest value \\(\\frac{${best[0]}}{${best[1]}}\\)`],
          explanation: `\\(f'(x) = 0\\) when \\(${polyLatex(num)} = 0\\), so \\(x = ${roots[0]}\\) or \\(x = ${roots[1]}\\). \\(f\\) is negative at \\(x = ${roots[0]}\\) and positive at \\(x = ${roots[1]}\\), so the greatest value is \\(f(${roots[1]}) = \\frac{${roots[1] + a}}{${roots[1] ** 2 + b}}${roots[1] + a === best[0] ? "" : ` = \\frac{${best[0]}}{${best[1]}}`}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-differentiation-quotient",
  subject: "ial-maths", paper: 3, topic: "differentiation-rules", specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR2: quotient rule and a stated form",
  ...pattern
});
