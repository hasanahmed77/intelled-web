// SF2: integrating with trigonometric identities (pattern catalogue: integration-of-standard-functions.md).
// Spec: 3K Integrating standard functions and by recognition.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { co, konst } from "../../../lib/models";

/**
 * easy: a sin² kx or a cos² kx: rewrite with cos 2kx, then integrate.
 * medium: a tan² kx + b: rewrite with sec², then integrate.
 * hard: ∫ from 0 to π/(4k) of (a sin kx + b cos kx)², exactly.
 */
type Params = { a: number; b: number; k: number; sine: boolean };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 9), b: rng.int(1, 9), k: rng.int(1, 6), sine: rng.bool() }),
  accept: (v, difficulty) => (difficulty === "medium" ? v.a !== v.b : difficulty === "hard" ? v.k <= 4 && v.a !== v.b : true),
  build(v, difficulty) {
    const { a, b, k } = v;
    const X = `${co(k)}x`, X2 = `${2 * k}x`;
    const L = (n: number, d: number) => { const r = Q(n, d); return fracLatex(r[0], r[1]); };
    const lead = (n: number, d: number) => { const s = L(n, d); return s === "1" ? "" : s; };
    if (difficulty === "easy") {
      const s = v.sine ? -1 : 1, op = v.sine ? "-" : "+", f = v.sine ? "\\sin" : "\\cos";
      const FL = `${lead(a, 2)}x ${op} ${lead(a, 4 * k)}\\sin ${X2} + c`;
      const F = (sgn: number) => expr(`${a}*x/2 + (${sgn * a})*sin(${2 * k}*x)/${4 * k}`, ["x"], { plusConstant: true });
      return {
        stem: `Find \\(\\int ${co(a)}${f}^{2} ${X}\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "c", label: `\\(${f}^{2} ${X}\\) in terms of \\(\\cos ${X2}\\):`, answer: expr(`(1 + (${s})*cos(${2 * k}*x))/2`) },
            { id: "f", label: "Integral:", answer: F(s), commonErrors: [{ match: F(-s), feedback: `Check the sign: \\(${f}^{2} ${X} = \\frac{1}{2}(1 ${op} \\cos ${X2})\\).` }] }
          ],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "c", marks: 1 }] },
          markScheme: [`B1 (1 mark) for \\(\\frac{1}{2}(1 ${op} \\cos ${X2})\\)`, `M1 (on the paper) for integrating \\(\\cos ${X2}\\) to a multiple of \\(\\sin ${X2}\\)`, `A1 A1 (4 in all) for \\(${FL}\\)`],
          explanation: `From the double angle formula, \\(${f}^{2} ${X} = \\frac{1}{2}(1 ${op} \\cos ${X2})\\). So the integral is \\(\\int ${lead(a, 2)}\\left(1 ${op} \\cos ${X2}\\right)dx = ${FL}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const d = b - a;
      const FL = `${lead(a, k)}\\tan ${X} ${d < 0 ? "-" : "+"} ${co(Math.abs(d))}x + c`;
      return {
        stem: `Find \\(\\int \\left(${co(a)}\\tan^{2} ${X} + ${b}\\right) dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "c", label: `The integrand in terms of \\(\\sec ${X}\\):`, answer: expr(`${a}/cos(${k}*x)^2 + (${d})`) },
            { id: "f", label: "Integral:", answer: expr(`${a}*tan(${k}*x)/${k} + (${d})*x`, ["x"], { plusConstant: true }), commonErrors: [{ match: expr(`${a}*tan(${k}*x)/${k} + ${b}*x`, ["x"], { plusConstant: true }), feedback: `\\(\\tan^{2} ${X} = \\sec^{2} ${X} - 1\\). Don't lose the \\(-1\\).` }] }
          ],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "c", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(${co(a)}\\sec^{2} ${X} ${d < 0 ? "-" : "+"} ${Math.abs(d)}\\)`, `M1 A1 (4 in all) for \\(${FL}\\)`],
          explanation: `\\(\\tan^{2} ${X} = \\sec^{2} ${X} - 1\\), so the integrand is \\(${co(a)}\\sec^{2} ${X} ${d < 0 ? "-" : "+"} ${Math.abs(d)}\\). \\(\\sec^{2} ${X}\\) integrates to \\(${k === 1 ? "" : `\\frac{1}{${k}}`}\\tan ${X}\\), so the answer is \\(${FL}\\).`
        }]
      };
    }
    // (a s + b c)² = (a² + b²)/2 + (b² - a²)/2 cos 2kx + ab sin 2kx; ∫₀^{π/4k} = [ (a²+b²)π/8 + (b²-a²)/4 + ab/2 ]/k
    const S = a * a + b * b, D = b * b - a * a;
    const rat = Q(D + 2 * a * b, 4 * k), pi = Q(S, 8 * k);
    const piL = `\\frac{${pi[0] === 1 ? "" : pi[0]}\\pi}{${pi[1]}}`;
    const ansL = `${pi[1] === 1 ? `${pi[0]}\\pi` : piL}${rat[0] === 0 ? "" : ` ${rat[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(rat[0]), rat[1])}`}`;
    const up = k === 1 ? "\\frac{\\pi}{4}" : `\\frac{\\pi}{${4 * k}}`;
    const Dl = `${D < 0 ? "-" : "+"} ${lead(Math.abs(D), 2)}\\cos ${X2}`;
    return {
      stem: `\\(f(x) = (${co(a)}\\sin ${X} + ${co(b)}\\cos ${X})^{2}\\)`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Write \\(f(x)\\) in the form \\(P + Q\\cos ${X2} + R\\sin ${X2}\\).`,
          boxes: [
            { id: "p", label: "\\(P =\\)", answer: { type: "exact", value: `${S}/2`, decimalOk: true } },
            { id: "q", label: "\\(Q =\\)", answer: { type: "exact", value: `${D}/2`, decimalOk: true }, commonErrors: [{ match: { type: "exact", value: `${-D}/2` }, feedback: `\\(\\cos^{2} ${X}\\) gives \\(+\\cos ${X2}\\) and \\(\\sin^{2} ${X}\\) gives \\(-\\cos ${X2}\\).` }] },
            { id: "r", label: "\\(R =\\)", answer: { type: "number", value: a * b } }
          ],
          rule: { kind: "each", marks: { p: 1, q: 1, r: 1 } },
          markScheme: [`B1 (1 mark) for \\(R = ${a * b}\\)`, `M1 A1 (1 mark each) for \\(P = ${L(S, 2)}\\) and \\(Q = ${L(D, 2)}\\)`],
          explanation: `Expand: \\(${co(a * a)}\\sin^{2} ${X} + ${2 * a * b}\\sin ${X}\\cos ${X} + ${co(b * b)}\\cos^{2} ${X}\\). Use \\(\\sin^{2} ${X} = \\frac{1}{2}(1 - \\cos ${X2})\\), \\(\\cos^{2} ${X} = \\frac{1}{2}(1 + \\cos ${X2})\\) and \\(2\\sin ${X}\\cos ${X} = \\sin ${X2}\\). So \\(f(x) = ${L(S, 2)} ${Dl} + ${co(a * b)}\\sin ${X2}\\).`
        },
        {
          id: "b", label: "(b)", stem: `Hence find the exact value of \\(\\int_{0}^{${up}} f(x)\\,dx\\).`,
          boxes: [{ id: "v", label: "", answer: konst(`${S}*pi/${8 * k} + (${D + 2 * a * b})/${4 * k}`) }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 A1 (on the paper) for \\(${lead(S, 2)}x ${D < 0 ? "-" : "+"} ${lead(Math.abs(D), 4 * k)}\\sin ${X2} - ${lead(a * b, 2 * k)}\\cos ${X2}\\)`, "M1 (on the paper) for using both limits", `A1 (4 marks) for \\(${ansL}\\)`],
          explanation: `The integral is \\(\\left[${lead(S, 2)}x ${D < 0 ? "-" : "+"} ${lead(Math.abs(D), 4 * k)}\\sin ${X2} - ${lead(a * b, 2 * k)}\\cos ${X2}\\right]_{0}^{${up}}\\). At the top, \\(${X2} = \\frac{\\pi}{2}\\), so the sine is \\(1\\) and the cosine is \\(0\\). At \\(0\\), the sine is \\(0\\) and the cosine is \\(1\\). The value is \\(${ansL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-integration-trig-identities",
  subject: "ial-maths", paper: 3, topic: "integration-of-standard-functions", specRefs: ["3K"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "SF2: integrating squares of trigonometric functions",
  ...pattern
});
