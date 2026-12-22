// SF3: integrating by recognition: f′/f and f′fⁿ (pattern catalogue: integration-of-standard-functions.md).
// Spec: 3K Integrating standard functions and by recognition.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { co, konst, sg } from "../../../lib/models";

/**
 * easy: a xⁿ⁻¹/(xⁿ + c).
 * medium: a x(x² + c)ⁿ, or a sin x cosⁿ x, or a x e^{x² + c}.
 * hard: definite: ∫₀^q a x/(x² + c) dx as k ln r, or ∫ a cos x/(b + sin x) from 0 to π/2.
 */
type Params = { a: number; c: number; n: number; q: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 9), c: rng.int(1, 9), n: rng.int(2, 6), q: rng.int(1, 6), kind: rng.int(0, 2) }),
  build(v, difficulty) {
    const { a, c, n, q } = v;
    const L = (x: number, d: number) => { const r = Q(x, d); return fracLatex(r[0], r[1]); };
    const lead = (x: number, d: number) => { const s = L(x, d); return s === "1" ? "" : s === "-1" ? "-" : s; };
    const C = { plusConstant: true };
    if (difficulty === "easy") {
      const m = Math.min(n, 5), top = m === 2 ? "x" : `x^{${m - 1}}`, bot = `x^{${m}} + ${c}`;
      const FL = `${lead(a, m)}\\ln(${bot}) + c`;
      return {
        stem: `Find \\(\\int \\frac{${co(a)}${top}}{${bot}}\\,dx\\), where \\(x > 0\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral:", answer: expr(`${a}*ln(x^${m} + ${c})/${m}`, ["x"], C), commonErrors: a === m ? [] : [{ match: expr(`${a}*ln(x^${m} + ${c})`, ["x"], C), feedback: `Differentiate your answer to check: the bottom differentiates to \\(${m}${top}\\), so you need to divide by \\(${m}\\).` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for a multiple of \\(\\ln(${bot})\\)`, `A1 (2 marks) for \\(${FL}\\)`],
          explanation: `The derivative of \\(${bot}\\) is \\(${m}${top}\\), so the top is a multiple of the derivative of the bottom. \\(\\ln(${bot})\\) differentiates to \\(\\frac{${m}${top}}{${bot}}\\). ${a === m ? "That is exactly what we need" : `Multiply by \\(${L(a, m)}\\)`}: \\(${FL}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const s = v.a % 2 ? c : -c, inner = `x^{2} ${sg(s)}`;
      const q3 = [
        { f: `${co(a)}x(${inner})^{${n}}`, F: `${a}*(x^2 + (${s}))^${n + 1}/${2 * (n + 1)}`, w: `${a}*(x^2 + (${s}))^${n + 1}/${n + 1}`, FL: `${lead(a, 2 * (n + 1))}(${inner})^{${n + 1}} + c`, form: `(${inner})^{${n + 1}}`, d: `${2 * (n + 1)}x(${inner})^{${n}}`, r: Q(a, 2 * (n + 1)), why: `Differentiating \\((${inner})^{${n + 1}}\\) also brings down \\(2x\\), so divide by \\(2\\) as well.` },
        { f: `${co(a)}\\sin x\\cos^{${n}} x`, F: `-${a}*cos(x)^${n + 1}/${n + 1}`, w: `${a}*cos(x)^${n + 1}/${n + 1}`, FL: `${lead(-a, n + 1)}\\cos^{${n + 1}} x + c`, form: `\\cos^{${n + 1}} x`, d: `-${n + 1}\\cos^{${n}} x\\sin x`, r: Q(-a, n + 1), why: "The derivative of \\(\\cos x\\) is \\(-\\sin x\\), so the answer needs a minus sign." },
        { f: `${co(a)}xe^{${inner}}`, F: `${a}*e^(x^2 + (${s}))/2`, w: `${a}*e^(x^2 + (${s}))`, FL: `${lead(a, 2)}e^{${inner}} + c`, form: `e^{${inner}}`, d: `2xe^{${inner}}`, r: Q(a, 2), why: `Differentiating \\(e^{${inner}}\\) brings down \\(2x\\), so divide by \\(2\\).` }
      ][v.kind];
      return {
        stem: `Find \\(\\int ${q3.f}\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral:", answer: expr(q3.F, ["x"], C), commonErrors: [{ match: expr(q3.w, ["x"], C), feedback: q3.why }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for a multiple of \\(${q3.form}\\)`, `A1 A1 (3 marks) for \\(${q3.FL}\\)`],
          explanation: `Try \\(${q3.form}\\). It differentiates to \\(${q3.d}\\).${q3.r[0] === 1 && q3.r[1] === 1 ? " That is exactly what we need" : ` Multiply by \\(${fracLatex(q3.r[0], q3.r[1])}\\) to match`}: \\(${q3.FL}\\).`
        }]
      };
    }
    // hard
    const log = (r: [number, number]) => (r[1] === 1 ? `\\ln ${r[0]}` : `\\ln\\left(${fracLatex(r[0], r[1])}\\right)`);
    const h = v.kind === 2
      ? { up: "\\frac{\\pi}{2}", f: `\\frac{${co(a)}\\cos x}{${c} + \\sin x}`, F: `${a}*ln(${c} + sin(x))`, FL: `${co(a)}\\ln(${c} + \\sin x)`, k: Q(a), r: Q(c + 1, c), hi: c + 1, lo: c }
      : { up: `${q}`, f: `\\frac{${co(a)}x}{x^{2} + ${c}}`, F: `${a}*ln(x^2 + ${c})/2`, FL: `${lead(a, 2)}\\ln(x^{2} + ${c})`, k: Q(a, 2), r: Q(q * q + c, c), hi: q * q + c, lo: c };
    const kL = lead(h.k[0], h.k[1]);
    return {
      stem: `Find the exact value of \\(\\int_{0}^{${h.up}} ${h.f}\\,dx\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(h.F) },
          { id: "v", label: "Value:", answer: konst(`(${h.k[0]}/${h.k[1]})*ln(${h.r[0]}/${h.r[1]})`), commonErrors: h.lo === 1 ? [] : [{ match: konst(`(${h.k[0]}/${h.k[1]})*ln(${h.hi})`), feedback: `Don't forget the lower limit, which gives \\(\\ln ${h.lo}\\), not \\(0\\).` }] }
        ],
        rule: { kind: "final", final: "v", marks: 4, method: [{ box: "f", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(${h.FL}\\)`, `M1 (on the paper) for using both limits: \\(${kL}\\ln ${h.hi} - ${kL}\\ln ${h.lo}\\)`, `A1 (4 in all) for \\(${kL}${log(h.r)}\\) or an equal exact value`],
        explanation: `The top is a multiple of the derivative of the bottom, so the integral is \\(\\left[${h.FL}\\right]_{0}^{${h.up}}\\). This is \\(${kL}\\ln ${h.hi} - ${kL}\\ln ${h.lo} = ${kL}${log(h.r)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-integration-recognition",
  subject: "ial-maths", paper: 3, topic: "integration-of-standard-functions", specRefs: ["3K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "SF3: recognition of f′/f and f′fⁿ",
  ...pattern
});
