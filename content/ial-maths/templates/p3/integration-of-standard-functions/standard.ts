// SF1: integrating eᵏˣ, 1/x, sin kx and cos kx (pattern catalogue: integration-of-standard-functions.md).
// Spec: 3K Integrating standard functions and by recognition.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { co, konst, sg, sgCo } from "../../../lib/models";

/**
 * easy: a e^{kx} plus b sin mx, b cos mx or b/x.
 * medium: (a x² + b x + c)/x² split up, or (eˣ + a)²: indefinite.
 * hard: definite with an exact answer: ∫₁^q (a/x + b/x²) dx or ∫₀^{ln p} (a e^{2x} + b) dx.
 */
type Params = { a: number; b: number; c: number; k: number; m: number; kind: number; q: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: rng.int(1, 9), b: nz(9), c: nz(9), k: rng.pick([-3, -2, 2, 3, 4, 5]), m: rng.int(2, 6), kind: rng.int(0, 2), q: rng.int(2, 7) };
  },
  build(v, difficulty) {
    const { a, b, c, k, m, q } = v;
    const L = (n: number, d: number) => { const r = Q(n, d); return fracLatex(r[0], r[1]); };
    const lead = (n: number, d: number) => { const s = L(n, d); return s === "1" ? "" : s === "-1" ? "-" : s; };
    const plus = (n: number, d: number, body: string) => { const s = lead(Math.abs(n), d); return `${n * d < 0 ? "-" : "+"} ${s}${body}`; };
    if (difficulty === "easy") {
      const second = [
        { f: `\\sin ${m}x`, F: `(-(${b})/${m})*cos(${m}*x)`, FL: plus(-b, m, `\\cos ${m}x`), w: `((${b})/${m})*cos(${m}*x)`, why: "\\(\\int \\sin kx\\,dx = -\\frac{1}{k}\\cos kx\\): the sign changes.", x: "" },
        { f: `\\cos ${m}x`, F: `((${b})/${m})*sin(${m}*x)`, FL: plus(b, m, `\\sin ${m}x`), w: `(-(${b})/${m})*sin(${m}*x)`, why: "\\(\\int \\cos kx\\,dx = \\frac{1}{k}\\sin kx\\): the sign doesn't change.", x: "" },
        { f: "", F: `(${b})*ln(x)`, FL: plus(b, 1, "\\ln x"), w: "", why: "", x: ", where \\(x > 0\\)" }
      ][v.kind];
      const F1 = `(${a}/(${k}))*e^(${k}*x)`;
      const f2 = v.kind === 2 ? `${b < 0 ? "-" : "+"} \\frac{${Math.abs(b)}}{x}` : sgCo(b, second.f);
      const FL = `${lead(a, k)}e^{${k}x} ${second.FL} + c`;
      const slip = { match: expr(`${a * k}*e^(${k}*x) + ${second.F}`, ["x"], { plusConstant: true }), feedback: `That multiplies by \\(${k}\\), which is differentiating. When you integrate \\(e^{${k}x}\\), divide by \\(${k}\\).` };
      return {
        stem: `Find \\(\\int \\left(${co(a)}e^{${k}x} ${f2}\\right) dx\\)${second.x}.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral:", answer: expr(`${F1} + ${second.F}`, ["x"], { plusConstant: true }), commonErrors: [slip, ...(second.w ? [{ match: expr(`${F1} + ${second.w}`, ["x"], { plusConstant: true }), feedback: second.why }] : [])] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for one term integrated correctly`, `A1 A1 (3 marks) for \\(${FL}\\)`],
          explanation: `Integrate each term. \\(\\int e^{${k}x}\\,dx = ${lead(1, k)}e^{${k}x}\\)${v.kind === 2 ? " and \\(\\int \\frac{1}{x}\\,dx = \\ln x\\)" : v.kind === 0 ? ` and \\(\\int \\sin ${m}x\\,dx = -\\frac{1}{${m}}\\cos ${m}x\\)` : ` and \\(\\int \\cos ${m}x\\,dx = \\frac{1}{${m}}\\sin ${m}x\\)`}. So the integral is \\(${FL}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      if (v.kind === 0) {
        const FL = `\\frac{1}{2}e^{2x} ${sgCo(2 * b, "e^{x}")} ${sgCo(b * b, "x")} + c`;
        return {
          stem: `Find \\(\\int (e^{x} ${sg(b)})^{2}\\,dx\\).`,
          parts: [{
            id: "a", label: "", stem: "",
            boxes: [{ id: "e", label: "Integrand with the bracket expanded:", answer: expr(`e^(2*x) + ${2 * b}*e^x + ${b * b}`) }, { id: "f", label: "Integral:", answer: expr(`e^(2*x)/2 + ${2 * b}*e^x + ${b * b}*x`, ["x"], { plusConstant: true }), commonErrors: [{ match: expr(`e^(2*x)/2 + ${b * b}*x`, ["x"], { plusConstant: true }), feedback: `Don't forget the middle term: \\((e^{x} ${sg(b)})^{2}\\) has a term in \\(e^{x}\\).` }] }],
            rule: { kind: "final", final: "f", marks: 4, method: [{ box: "e", marks: 1 }] },
            markScheme: [`B1 (1 mark) for \\(e^{2x} ${sgCo(2 * b, "e^{x}")} + ${b * b}\\)`, "M1 (on the paper) for integrating", `A1 A1 (4 in all) for \\(${FL}\\)`],
            explanation: `Expand first: \\((e^{x} ${sg(b)})^{2} = e^{2x} ${sgCo(2 * b, "e^{x}")} + ${b * b}\\). Then integrate each term: \\(${FL}\\).`
          }]
        };
      }
      const n = v.kind === 1 ? 2 : 3; // (a xⁿ + b xⁿ⁻¹ + c)/xⁿ
      const xp = (e: number) => (e === 1 ? "x" : `x^{${e}}`);
      const tail = n === 2 ? { F: `-(${c})/x`, L: `${c < 0 ? "+" : "-"} \\frac{${Math.abs(c)}}{x}` } : { F: `-(${c})/(2*x^2)`, L: `${c < 0 ? "+" : "-"} \\frac{${Math.abs(c)}}{2x^{2}}` };
      const FL = `${co(a)}x ${sgCo(b, "\\ln x")} ${tail.L} + c`;
      return {
        stem: `Find \\(\\int \\frac{${co(a)}${xp(n)} ${sgCo(b, xp(n - 1))} ${sg(c)}}{${xp(n)}}\\,dx\\), where \\(x > 0\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "e", label: "Integrand as three separate terms:", answer: expr(`${a} + (${b})/x + (${c})/x^${n}`) }, { id: "f", label: "Integral:", answer: expr(`${a}*x + (${b})*ln(x) + ${tail.F}`, ["x"], { plusConstant: true }) }],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "e", marks: 1 }] },
          markScheme: [`M1 (1 mark) for dividing each term by \\(${xp(n)}\\)`, `M1 (on the paper) for a term in \\(\\ln x\\)`, `A1 A1 (4 in all) for \\(${FL}\\)`],
          explanation: `Divide each term by \\(${xp(n)}\\): \\(${a} ${b < 0 ? "-" : "+"} \\frac{${Math.abs(b)}}{x} ${c < 0 ? "-" : "+"} \\frac{${Math.abs(c)}}{${xp(n)}}\\). \\(\\int \\frac{1}{x}\\,dx = \\ln x\\), and the last term uses the power rule: \\(${FL}\\).`
        }]
      };
    }
    if (v.kind === 0) {
      // ∫₀^{ln q} (a e^{2x} + b) dx = a(q² - 1)/2 + b ln q
      const r = Q(a * (q * q - 1), 2);
      const ansL = `${fracLatex(r[0], r[1])} ${sgCo(b, `\\ln ${q}`)}`;
      return {
        stem: `Find the exact value of \\(\\int_{0}^{\\ln ${q}} \\left(${co(a)}e^{2x} ${sg(b)}\\right) dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(`${a}*e^(2*x)/2 + (${b})*x`) }, { id: "v", label: "Value:", answer: konst(`${a}*(${q * q} - 1)/2 + (${b})*ln(${q})`), commonErrors: [{ match: konst(`${a}*${q * q}/2 + (${b})*ln(${q})`), feedback: "Don't forget the lower limit: \\(e^{0} = 1\\), not \\(0\\)." }] }],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "f", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(${lead(a, 2)}e^{2x} ${sgCo(b, "x")}\\)`, `M1 A1 (4 in all) for \\(${ansL}\\)`],
          explanation: `The integral is \\(\\left[${lead(a, 2)}e^{2x} ${sgCo(b, "x")}\\right]_{0}^{\\ln ${q}}\\). At the top, \\(e^{2\\ln ${q}} = ${q}^{2} = ${q * q}\\). At the bottom, \\(e^{0} = 1\\). So the value is \\(${L(a, 2)}(${q * q} - 1) ${sgCo(b, `\\ln ${q}`)} = ${ansL}\\).`
        }]
      };
    }
    // ∫₁^q (a/x + b/x²) dx = a ln q + b(1 - 1/q)
    const r = Q(b * (q - 1), q);
    const ansL = `${co(a)}\\ln ${q} ${r[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(r[0]), r[1])}`;
    return {
      stem: `Find the exact value of \\(\\int_{1}^{${q}} \\left(\\frac{${a}}{x} ${b < 0 ? "-" : "+"} \\frac{${Math.abs(b)}}{x^{2}}\\right) dx\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [{ id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(`${a}*ln(x) - (${b})/x`) }, { id: "v", label: "Value:", answer: konst(`${a}*ln(${q}) + (${b})*(${q} - 1)/${q}`), commonErrors: [{ match: konst(`${a}*ln(${q}) - (${b})/${q}`), feedback: "Subtract the value at the lower limit too: \\(\\ln 1 = 0\\), but the other term isn't \\(0\\) there." }] }],
        rule: { kind: "final", final: "v", marks: 4, method: [{ box: "f", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(${co(a)}\\ln x ${b < 0 ? "+" : "-"} \\frac{${Math.abs(b)}}{x}\\)`, `M1 A1 (4 in all) for \\(${ansL}\\)`],
        explanation: `The integral is \\(\\left[${co(a)}\\ln x ${b < 0 ? "+" : "-"} \\frac{${Math.abs(b)}}{x}\\right]_{1}^{${q}}\\). \\(\\ln 1 = 0\\), so the value is \\(\\left(${co(a)}\\ln ${q} ${b < 0 ? "+" : "-"} ${L(Math.abs(b), q)}\\right) - (${-b}) = ${ansL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-integration-standard-functions",
  subject: "ial-maths", paper: 3, topic: "integration-of-standard-functions", specRefs: ["3K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "SF1: integrating exponentials, 1/x and trigonometric functions",
  ...neatly(pattern)
});
