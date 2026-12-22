// BP1: integration by parts (pattern catalogue: integration-by-substitution-and-parts.md).
// Spec: 4H Integration by substitution and by parts.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { co, konst } from "../../../lib/models";
import { lead, plusL } from "../../../lib/piform";

/**
 * easy: ∫ (ax + b)e^{kx}, (ax + b) sin kx or (ax + b) cos kx dx, once.
 * medium: ∫ a xⁿ ln x dx, or a x² e^{kx} (twice).
 * hard: definite: ∫₁^q a xⁿ ln x dx or ∫₀^{π/2k} (ax + b) cos kx (or sin kx) dx, exactly.
 */
type Params = { a: number; b: number; k: number; n: number; q: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 6), b: rng.pick([-1, 1]) * rng.int(1, 7), k: rng.int(2, 5), n: rng.int(1, 5), q: rng.int(2, 5), kind: rng.int(0, 2) }),
  build(v, difficulty) {
    const { a, b, k, n } = v;
    const C = { plusConstant: true };
    const mono = (m: number) => (m === 1 ? "x" : `x^{${m}}`);
    const steps = "\\(\\int u\\frac{dv}{dx}\\,dx = uv - \\int v\\frac{du}{dx}\\,dx\\)";
    if (difficulty === "easy") {
      const lin = `(${co(a)}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})`, l = `(${a}*x + (${b}))`;
      const f = [
        { f: `e^{${k}x}`, F: `${l}*e^(${k}*x)/${k} - ${a}*e^(${k}*x)/${k * k}`, w: `${l}*e^(${k}*x)/${k} + ${a}*e^(${k}*x)/${k * k}`, first: `\\frac{1}{${k}}${lin}e^{${k}x}`, second: `- ${lead(a, k * k)}e^{${k}x}`, v: `\\frac{1}{${k}}e^{${k}x}`, why: "The formula has a minus sign: \\(uv - \\int v\\frac{du}{dx}\\,dx\\)." },
        { f: `\\sin ${k}x`, F: `-${l}*cos(${k}*x)/${k} + ${a}*sin(${k}*x)/${k * k}`, w: `${l}*cos(${k}*x)/${k} - ${a}*sin(${k}*x)/${k * k}`, first: `-\\frac{1}{${k}}${lin}\\cos ${k}x`, second: `+ ${lead(a, k * k)}\\sin ${k}x`, v: `-\\frac{1}{${k}}\\cos ${k}x`, why: `The integral of \\(\\sin ${k}x\\) is \\(-\\frac{1}{${k}}\\cos ${k}x\\).` },
        { f: `\\cos ${k}x`, F: `${l}*sin(${k}*x)/${k} + ${a}*cos(${k}*x)/${k * k}`, w: `${l}*sin(${k}*x)/${k} - ${a}*cos(${k}*x)/${k * k}`, first: `\\frac{1}{${k}}${lin}\\sin ${k}x`, second: `+ ${lead(a, k * k)}\\cos ${k}x`, v: `\\frac{1}{${k}}\\sin ${k}x`, why: `The integral of \\(\\sin ${k}x\\) is \\(-\\frac{1}{${k}}\\cos ${k}x\\), so the second term is positive.` }
      ][v.kind];
      const FL = `${f.first} ${f.second} + c`;
      return {
        stem: `Use integration by parts to find \\(\\int ${lin}${f.f}\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral:", answer: expr(f.F, ["x"], C), commonErrors: [{ match: expr(f.w, ["x"], C), feedback: f.why }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 A1 (on the paper) for \\(${f.first}\\) and the integral that is left`, `M1 A1 (4 marks) for \\(${FL}\\)`],
          explanation: `Take \\(u = ${co(a)}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}\\) and \\(\\frac{dv}{dx} = ${f.f}\\), so \\(\\frac{du}{dx} = ${a}\\) and \\(v = ${f.v}\\). Use ${steps}: \\(${FL}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      if (v.kind < 2) {
        const m = n + 1;
        const FL = `${lead(a, m)}${mono(m)}\\ln x - ${lead(a, m * m)}${mono(m)} + c`;
        return {
          stem: `Find \\(\\int ${co(a)}${mono(n)}\\ln x\\,dx\\).`,
          parts: [{
            id: "a", label: "", stem: "",
            boxes: [{ id: "f", label: "Integral:", answer: expr(`${a}*x^${m}*ln(x)/${m} - ${a}*x^${m}/${m * m}`, ["x"], C), commonErrors: [{ match: expr(`${a}*x^${m}*ln(x)/${m} - ${a}*x^${m}/${m}`, ["x"], C), feedback: `The integral that is left is \\(\\int ${lead(a, m)}${mono(n)}\\,dx\\). Divide by \\(${m}\\) again when you integrate it.` }] }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 A1 (on the paper) for \\(${lead(a, m)}${mono(m)}\\ln x - \\int ${lead(a, m)}${mono(n)}\\,dx\\)`, `M1 A1 (4 marks) for \\(${FL}\\)`],
            explanation: `You can't integrate \\(\\ln x\\) directly, so take \\(u = \\ln x\\) and \\(\\frac{dv}{dx} = ${co(a)}${mono(n)}\\). Then \\(\\frac{du}{dx} = \\frac{1}{x}\\) and \\(v = ${lead(a, m)}${mono(m)}\\). The integral is \\(${lead(a, m)}${mono(m)}\\ln x - \\int ${lead(a, m)}${mono(n)}\\,dx = ${FL}\\).`
          }]
        };
      }
      const FL = `e^{${k}x}\\left(${lead(a, k)}x^{2} - ${lead(2 * a, k * k)}x + ${fracLatex(...Q(2 * a, k ** 3))}\\right) + c`;
      return {
        stem: `Find \\(\\int ${co(a)}x^{2}e^{${k}x}\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral:", answer: expr(`e^(${k}*x)*(${a}*x^2/${k} - ${2 * a}*x/${k * k} + ${2 * a}/${k ** 3})`, ["x"], C), commonErrors: [{ match: expr(`e^(${k}*x)*(${a}*x^2/${k} - ${2 * a}*x/${k * k} - ${2 * a}/${k ** 3})`, ["x"], C), feedback: "Check the sign of the last term: two minus signs make a plus." }] }],
          rule: { kind: "all", marks: 5 },
          markScheme: [`M1 A1 (on the paper) for \\(${lead(a, k)}x^{2}e^{${k}x} - \\int ${lead(2 * a, k)}xe^{${k}x}\\,dx\\)`, "M1 (on the paper) for using parts again", `A1 A1 (5 marks) for \\(${FL}\\)`],
          explanation: `Use parts twice. First, \\(${lead(a, k)}x^{2}e^{${k}x} - \\int ${lead(2 * a, k)}xe^{${k}x}\\,dx\\). Then \\(\\int ${lead(2 * a, k)}xe^{${k}x}\\,dx = ${lead(2 * a, k * k)}xe^{${k}x} - ${lead(2 * a, k ** 3)}e^{${k}x}\\). So the integral is \\(${FL}\\).`
        }]
      };
    }
    // hard
    if (v.kind === 0) {
      const m = Math.min(n, 3) + 1, q = v.q <= 3 ? v.q : 0; // q = 0 means the upper limit is e
      const top = q === 0 ? "e" : `${q}`;
      const FL = `${lead(a, m)}${mono(m)}\\ln x - ${lead(a, m * m)}${mono(m)}`;
      const ln = Q(a * q ** m, m), con = Q(a * (q ** m - 1), m * m);
      const e1 = Q(a * (m - 1), m * m), e0 = Q(a, m * m);
      const val = q === 0 ? `(${e1[0]}/${e1[1]})*e^${m} + ${e0[0]}/${e0[1]}` : `(${ln[0]}/${ln[1]})*ln(${q}) - ${con[0]}/${con[1]}`;
      const valL = q === 0 ? `${lead(e1[0], e1[1])}e^{${m}} + ${fracLatex(e0[0], e0[1])}` : `${lead(ln[0], ln[1])}\\ln ${q} - ${fracLatex(con[0], con[1])}`;
      return {
        stem: `Find the exact value of \\(\\int_{1}^{${top}} ${co(a)}${mono(m - 1)}\\ln x\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(`${a}*x^${m}*ln(x)/${m} - ${a}*x^${m}/${m * m}`) }, { id: "v", label: "Value:", answer: konst(val) }],
          rule: { kind: "final", final: "v", marks: 6, method: [{ box: "f", marks: 4 }] },
          markScheme: [`M1 A1 M1 A1 (4 marks) for \\(${FL}\\)`, `M1 A1 (6 in all) for \\(${valL}\\)`],
          explanation: `Take \\(u = \\ln x\\) and \\(\\frac{dv}{dx} = ${co(a)}${mono(m - 1)}\\). The integral is \\(\\left[${FL}\\right]_{1}^{${top}}\\). \\(\\ln 1 = 0\\)${q === 0 ? " and \\(\\ln e = 1\\)" : ""}, so the value is \\(${valL}\\).`
        }]
      };
    }
    // ∫₀^{π/2k} (a x + |b|) cos kx or sin kx dx
    const B = Math.abs(b), up = `\\frac{\\pi}{${2 * k}}`;
    const cos = v.kind === 1;
    // cos: [(ax+B) sin kx/k + a cos kx/k²] = (aπ/(2k) + B)/k - a/k²
    // sin: [-(ax+B) cos kx/k + a sin kx/k²] = a/k² + B/k
    const r = cos ? Q(B * k - a, k * k) : Q(a + B * k, k * k), p = cos ? Q(a, 2 * k * k) : Q(0);
    const piT = `\\frac{${p[0] === 1 ? "" : p[0]}\\pi}{${p[1]}}`;
    const val = cos ? `${p[0]}*pi/${p[1]} + (${r[0]}/${r[1]})` : `${r[0]}/${r[1]}`;
    const valL = cos ? `${piT}${r[0] === 0 ? "" : ` ${plusL(r[0], r[1], "")}`}` : fracLatex(r[0], r[1]);
    const lin = `(${co(a)}x + ${B})`;
    const FL = cos ? `\\frac{1}{${k}}${lin}\\sin ${k}x + ${lead(a, k * k)}\\cos ${k}x` : `-\\frac{1}{${k}}${lin}\\cos ${k}x + ${lead(a, k * k)}\\sin ${k}x`;
    return {
      stem: `Find the exact value of \\(\\int_{0}^{${up}} ${lin}${cos ? "\\cos" : "\\sin"} ${k}x\\,dx\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [{ id: "f", label: "Integral before using the limits (no \\(+ c\\)):", answer: expr(cos ? `(${a}*x + ${B})*sin(${k}*x)/${k} + ${a}*cos(${k}*x)/${k * k}` : `-(${a}*x + ${B})*cos(${k}*x)/${k} + ${a}*sin(${k}*x)/${k * k}`) }, { id: "v", label: "Value:", answer: konst(val) }],
        rule: { kind: "final", final: "v", marks: 6, method: [{ box: "f", marks: 4 }] },
        markScheme: [`M1 A1 M1 A1 (4 marks) for \\(${FL}\\)`, `M1 A1 (6 in all) for \\(${valL}\\)`],
        explanation: `Take \\(u = ${co(a)}x + ${B}\\) and \\(\\frac{dv}{dx} = ${cos ? "\\cos" : "\\sin"} ${k}x\\). The integral is \\(\\left[${FL}\\right]_{0}^{${up}}\\). At the top, \\(${k}x = \\frac{\\pi}{2}\\), so the sine is \\(1\\) and the cosine is \\(0\\). At \\(0\\), the sine is \\(0\\) and the cosine is \\(1\\). The value is \\(${valL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-integration-parts",
  subject: "ial-maths", paper: 4, topic: "integration-by-substitution-and-parts", specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "BP1: integration by parts, once and twice",
  ...pattern
});
