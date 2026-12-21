// EL1 + EL3: exponential equations: take logs, or a hidden quadratic in aˣ (pattern catalogue: exponentials-and-logarithms.md).
// Spec: 2H Exponentials and logarithms; solving aˣ = b.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { sf, type Pattern } from "../../../lib/common";

/**
 * easy: k·aˣ = d, x to 3 s.f.
 * medium: a^{bx + c} = d, x to 3 s.f.
 * hard: a^{2x} − (p + q)aˣ + pq = 0 with p a power of a and q not: exact x (one a whole number, one a log).
 */
type Params = { a: number; k: number; d: number; b: number; c: number; e: number; q: number };

const konst = (value: string): ExpressionSpec => ({ type: "expression", value, variables: [] });

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.pick([2, 3, 5, 7]), k: rng.int(2, 9), d: rng.int(20, 900), b: rng.pick([-1, 1]) * rng.int(2, 4), c: rng.int(-5, 5), e: rng.int(1, 3), q: rng.int(2, 12) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.d % v.k !== 0 || Math.log(v.d / v.k) / Math.log(v.a) % 1 !== 0;
    if (difficulty === "medium") return v.c !== 0;
    // q must not be a power of a; p = a^e ≠ q
    const lq = Math.log(v.q) / Math.log(v.a);
    return Math.abs(lq - Math.round(lq)) > 1e-9;
  },
  build(v, difficulty) {
    const a = v.a;
    if (difficulty === "easy") {
      const x = Math.log(v.d / v.k) / Math.log(a);
      const wrong = Math.log(v.d) / Math.log(v.k * a);
      return {
        stem: `Solve \\(${v.k} \\times ${a}^{x} = ${v.d}\\), giving \\(x\\) to 3 significant figures.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: sf(x, 3), commonErrors: [{ match: sf(wrong, 3), feedback: `\\(${v.k} \\times ${a}^{x}\\) is not \\(${v.k * a}^{x}\\): divide by \\(${v.k}\\) first.` }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(${a}^{x} = \\frac{${v.d}}{${v.k}}\\)`, "M1 (on the paper) for taking logs", `A1 (3 marks) for \\(x = ${sf(x, 3).value}\\)`],
          explanation: `Divide by \\(${v.k}\\): \\(${a}^{x} = \\frac{${v.d}}{${v.k}}\\). Take logs: \\(x = \\frac{\\log(${v.d}/${v.k})}{\\log ${a}} = ${x.toFixed(4)}\\ldots = ${sf(x, 3).value}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const x = (Math.log(v.d) / Math.log(a) - v.c) / v.b;
      const expL = `${v.b}x ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}`;
      return {
        stem: `Solve \\(${a}^{${expL}} = ${v.d}\\), giving \\(x\\) to 3 significant figures.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: sf(x, 3) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\((${expL})\\log ${a} = \\log ${v.d}\\)`, "M1 (on the paper) for making \\(x\\) the subject", `A1 (3 marks) for \\(x = ${sf(x, 3).value}\\)`],
          explanation: `Take logs: \\(${expL} = \\log_{${a}} ${v.d} = ${(Math.log(v.d) / Math.log(a)).toFixed(4)}\\ldots\\), so \\(x = \\frac{${(Math.log(v.d) / Math.log(a)).toFixed(4)}\\ldots ${v.c < 0 ? "+" : "-"} ${Math.abs(v.c)}}{${v.b}} = ${sf(x, 3).value}\\).`
        }]
      };
    }
    const p = a ** v.e, q = v.q;
    return {
      stem: `Solve \\(${a}^{2x} - ${p + q} \\times ${a}^{x} + ${p * q} = 0\\), giving each answer exactly.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "y", label: `Values of \\(${a}^{x}\\):`, answer: { type: "set", items: [{ type: "number", value: p }, { type: "number", value: q }] } },
          { id: "x1", label: "\\(x =\\) (whole number)", answer: { type: "number", value: v.e } },
          { id: "x2", label: "\\(x =\\) (exact, using a logarithm)", answer: konst(`log(${q}, ${a})`) }
        ],
        rule: { kind: "final", final: ["x1", "x2"], marks: 5, method: [{ box: "y", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(y = ${a}^{x}\\): \\(y^{2} - ${p + q}y + ${p * q} = 0\\), \\(y = ${p}\\) or \\(y = ${q}\\)`, `M1 A1 A1 (5 in all) for \\(x = ${v.e}\\) and \\(x = \\log_{${a}} ${q}\\) (or \\(\\frac{\\log ${q}}{\\log ${a}}\\))`],
        explanation: `Let \\(y = ${a}^{x}\\), so \\(${a}^{2x} = y^{2}\\): \\(y^{2} - ${p + q}y + ${p * q} = 0\\), which is \\((y - ${p})(y - ${q}) = 0\\). \\(${a}^{x} = ${p}\\) gives \\(x = ${v.e}\\); \\(${a}^{x} = ${q}\\) gives \\(x = \\log_{${a}} ${q}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-exp-log-exp-equations",
  subject: "ial-maths",
  paper: 2,
  topic: "exponentials-and-logarithms",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EL1 + EL3: exponential equations",
  ...pattern
});
