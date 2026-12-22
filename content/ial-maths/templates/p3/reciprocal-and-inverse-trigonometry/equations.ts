// RT2: equations in sec, cosec and cot (pattern catalogue: reciprocal-and-inverse-trigonometry.md).
// Spec: 3E Secant, cosecant and cotangent; sec² = 1 + tan², cosec² = 1 + cot².
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, gcd, polyLatex, type Pattern } from "../../../lib/common";
import { listL, safe1dp, setDp, solveDeg } from "../../../lib/trig";

/**
 * easy: sec x, cosec x or cot x = k (with a shift for variety).
 * medium: sec² θ = m tan θ + c: a quadratic in tan θ with two whole-number roots, four solutions.
 * hard: a cot² x + b cosec x + c = 0: a quadratic in cosec x with one root between -1 and 1.
 */
type Params = { fn: number; k: number; s: number; t1: number; t2: number; p: number; q: number; r: number };

const sg = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);
const co = (k: number, f: string) => `${k === 1 ? "" : k === -1 ? "-" : k}${f}`;
const sgCo = (k: number, f: string) => `${k < 0 ? "-" : "+"} ${co(Math.abs(k), f)}`;
const FNS = [
  { L: "\\sec", base: "cos" as const, pair: "\\cos" },
  { L: "\\operatorname{cosec}", base: "sin" as const, pair: "\\sin" },
  { L: "\\cot", base: "tan" as const, pair: "\\tan" }
];

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { fn: rng.int(0, 2), k: rng.pick([-1, 1]) * rng.int(11, 60), s: rng.pick([0, 0, 10, 20, 30, 40, 50, -10, -20, -30, -40, -50]), t1: rng.int(-6, 6), t2: rng.int(-6, 6), p: nz(4), q: rng.int(2, 5), r: rng.pick([-1, 1]) * rng.int(2, 6) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.k % 10 !== 0 && safe1dp(solveDeg(FNS[v.fn].base, 10 / v.k, 1, v.s));
    if (difficulty === "medium") return v.t1 < v.t2 && v.t1 * v.t2 !== 0 && v.t1 + v.t2 !== 0 && v.t1 * v.t2 !== 1 && safe1dp([...solveDeg("tan", v.t1), ...solveDeg("tan", v.t2)]);
    return Math.abs(v.p) < v.q && gcd(v.p, v.q) === 1 && v.p * v.r + v.q !== 0 && v.q * v.r + v.p !== 0 && safe1dp(solveDeg("sin", 1 / v.r));
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    if (difficulty === "easy") {
      const f = FNS[v.fn], k = v.k / 10;
      const xs = solveDeg(f.base, 1 / k, 1, v.s);
      const inner = v.s === 0 ? "x" : `(x ${sg(v.s)}${deg})`;
      const val = Q(10, v.k);
      return {
        stem: `Solve \\(${f.L} ${inner} = ${k}\\) for \\(0 \\le x < 360${deg}\\). Give your answers in degrees to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "c", label: `Exact value of \\(${f.pair} ${inner}\\):`, answer: exactQ(val) },
            { id: "x", label: "\\(x =\\)", answer: setDp(xs) }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "c", marks: 1 }] },
          markScheme: [`M1 (1 mark) for \\(${f.pair} ${inner} = ${fracLatex(val[0], val[1])}\\)`, `A1 A1 (3 in all) for \\(x = ${listL(xs)}\\) and no others`],
          explanation: `\\(${f.L}\\) is \\(1\\) over \\(${f.pair}\\), so \\(${f.pair} ${inner} = \\frac{1}{${k}} = ${fracLatex(val[0], val[1])}\\). In the interval this gives \\(x = ${listL(xs)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const S = v.t1 + v.t2, P = v.t1 * v.t2;
      const xs = [...solveDeg("tan", v.t1), ...solveDeg("tan", v.t2)].sort((a, b) => a - b);
      return {
        stem: `Solve \\(\\sec^{2}\\theta = ${co(S, "\\tan\\theta")} ${sg(1 - P)}\\) for \\(0 \\le \\theta < 360${deg}\\). Give your answers to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "q", label: "A quadratic equation in \\(t\\), where \\(t = \\tan\\theta\\):", answer: { type: "equation", value: `t^2 - (${S})*t + (${P}) = 0`, variables: ["t"] } },
            { id: "x", label: "\\(\\theta =\\)", answer: setDp(xs) }
          ],
          rule: { kind: "final", final: "x", marks: 6, method: [{ box: "q", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for using \\(\\sec^{2}\\theta = 1 + \\tan^{2}\\theta\\): \\(${polyLatex([1, -S, P], "t")} = 0\\)`, `M1 A1 (on the paper) for \\(\\tan\\theta = ${v.t1}\\) and \\(\\tan\\theta = ${v.t2}\\)`, `A1 A1 (6 in all) for \\(\\theta = ${listL(xs)}\\) and no others`],
          explanation: `Replace \\(\\sec^{2}\\theta\\) by \\(1 + t^{2}\\), where \\(t = \\tan\\theta\\): \\(${polyLatex([1, -S, P], "t")} = 0\\), so \\((${polyLatex([1, -v.t1], "t")})(${polyLatex([1, -v.t2], "t")}) = 0\\). \\(\\tan\\theta = ${v.t1}\\) or \\(\\tan\\theta = ${v.t2}\\), and \\(\\tan\\) repeats every \\(180${deg}\\): \\(\\theta = ${listL(xs)}\\).`
        }]
      };
    }
    // (q u - p)(u - r) = q u² - (q r + p) u + p r, u = cosec x, u² = 1 + cot² x
    const [A, B, C] = [v.q, -(v.q * v.r + v.p), v.p * v.r];
    const xs = solveDeg("sin", 1 / v.r);
    return {
      stem: `Solve \\(${co(A, "\\cot^{2} x")} ${sgCo(B, "\\operatorname{cosec} x")} ${sg(A + C)} = 0\\) for \\(0 \\le x < 360${deg}\\). Give your answers to 1 decimal place.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "q", label: "A quadratic equation in \\(u\\), where \\(u = \\operatorname{cosec} x\\):", answer: { type: "equation", value: `${A}*u^2 + (${B})*u + (${C}) = 0`, variables: ["u"] } },
          { id: "u", label: "The value of \\(\\operatorname{cosec} x\\) that gives solutions:", answer: exactQ(Q(v.r)) },
          { id: "x", label: "\\(x =\\)", answer: setDp(xs) }
        ],
        rule: { kind: "final", final: "x", marks: 6, method: [{ box: "q", marks: 2 }, { box: "u", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for using \\(\\cot^{2} x = \\operatorname{cosec}^{2} x - 1\\): \\(${polyLatex([A, B, C], "u")} = 0\\)`, `M1 A1 (2 marks) for solving and keeping only \\(\\operatorname{cosec} x = ${v.r}\\)`, `M1 A1 (6 in all) for \\(x = ${listL(xs)}\\)`],
        explanation: `Replace \\(\\cot^{2} x\\) by \\(u^{2} - 1\\), where \\(u = \\operatorname{cosec} x\\): \\(${polyLatex([A, B, C], "u")} = 0\\), so \\((${polyLatex([v.q, -v.p], "u")})(${polyLatex([1, -v.r], "u")}) = 0\\). \\(\\operatorname{cosec} x = ${fracLatex(v.p, v.q)}\\) is impossible, because \\(\\operatorname{cosec} x\\) is never between \\(-1\\) and \\(1\\). So \\(\\sin x = ${fracLatex(...Q(1, v.r))}\\) and \\(x = ${listL(xs)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-reciprocal-trig-equations",
  subject: "ial-maths", paper: 3, topic: "reciprocal-and-inverse-trigonometry", specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "RT2: equations in sec, cosec and cot",
  ...pattern
});
