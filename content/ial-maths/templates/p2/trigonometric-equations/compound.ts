// TE1: equations with a compound or multiple angle (pattern catalogue: trigonometric-equations.md).
// Spec: 2I Solving trigonometric equations in a given interval.
import { defineTemplate } from "@/features/content/template";
import { Q, fracLatex, type Pattern } from "../../../lib/common";
import { listL, safe1dp, setDp, solveDeg, type Fn } from "../../../lib/trig";

/**
 * easy: sin(x + a) = c or cos(x − a) = c for 0 ≤ x < 360°.
 * medium: tan 2θ = c (or tan(2θ − a)) for 0 ≤ θ < 360°: four solutions.
 * hard: p cos²(x − a) = q or p sin²(x + a) = q: ± values, four solutions.
 */
type Params = { fn: Fn; a: number; c: number; p: number; q: number };

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const fn: Fn = difficulty === "medium" ? "tan" : rng.pick(["sin", "cos"] as const);
    const c = difficulty === "medium" ? rng.pick([-1, 1]) * rng.int(3, 40) / 10 : rng.pick([-1, 1]) * rng.int(1, 9) / 10;
    return { fn, a: rng.pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 70, 80]), c, p: rng.int(2, 9), q: rng.int(1, 8) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      if (!(v.q < v.p && Math.abs(Math.sqrt(v.q / v.p) - 0.5) > 0.02 && Math.abs(Math.sqrt(v.q / v.p) - Math.SQRT1_2) > 0.02)) return false;
      const r = Math.sqrt(v.q / v.p), s = v.fn === "sin" ? v.a : -v.a;
      return safe1dp([...solveDeg(v.fn, r, 1, s), ...solveDeg(v.fn, -r, 1, s)]);
    }
    if (difficulty === "medium") return safe1dp(solveDeg("tan", v.c, 2, v.a <= 30 ? -v.a : 0));
    return safe1dp(solveDeg(v.fn, v.c, 1, v.fn === "sin" ? v.a : -v.a));
  },
  build(v, difficulty) {
    const deg = "^{\\circ}";
    const range = "0 \\le x < 360^{\\circ}";
    if (difficulty === "easy") {
      const s = v.fn === "sin" ? v.a : -v.a;
      const xs = solveDeg(v.fn, v.c, 1, s);
      const inner = `x ${s > 0 ? "+" : "-"} ${v.a}${deg}`;
      const p = (v.fn === "sin" ? Math.asin(v.c) : Math.acos(v.c)) * (180 / Math.PI);
      return {
        stem: `Solve \\(\\${v.fn}(${inner}) = ${v.c}\\) for \\(${range}\\), giving your answers to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: setDp(xs) }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 (on the paper) for \\(${inner} = ${p.toFixed(1)}${deg}\\)`, "M1 (on the paper) for the second angle in the right quadrant", "M1 (on the paper) for adjusting for the shift and the interval", `A1 (4 marks) for \\(x = ${listL(xs)}\\) and no others`],
          explanation: `Let \\(u = ${inner}\\); \\(u\\) runs from \\(${s > 0 ? v.a : -v.a}${deg}\\) to \\(${360 + s}${deg}\\). \\(\\${v.fn} u = ${v.c}\\) gives \\(u = ${p.toFixed(2)}${deg}\\) and \\(${(v.fn === "sin" ? 180 - p : 360 - p).toFixed(2)}${deg}\\) (and these \\(\\pm 360${deg}\\)). Keep the ones in range and ${s > 0 ? "subtract" : "add"} \\(${v.a}${deg}\\): \\(x = ${listL(xs)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const shift = v.a <= 30 ? -v.a : 0;
      const xs = solveDeg("tan", v.c, 2, shift);
      const inner = shift ? `2x - ${v.a}${deg}` : "2x";
      const p = Math.atan(v.c) * (180 / Math.PI);
      return {
        stem: `Solve \\(\\tan(${inner}) = ${v.c}\\) for \\(${range}\\), giving your answers to 1 decimal place.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: setDp(xs), commonErrors: [{ match: setDp(solveDeg("tan", v.c, 2, shift, 0, 180)), feedback: `\\(${inner}\\) runs over \\(720${deg}\\), so there are four solutions.` }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 (on the paper) for \\(${inner} = ${p.toFixed(1)}${deg}\\)`, `M1 (on the paper) for adding multiples of \\(180${deg}\\) over the doubled interval`, `A1 A1 (4 marks) for \\(x = ${listL(xs)}\\) and no others`],
          explanation: `\\(u = ${inner}\\) runs from \\(${shift}${deg}\\) to \\(${720 + shift}${deg}\\). \\(\\tan u = ${v.c}\\) gives \\(u = ${p.toFixed(2)}${deg} + 180${deg}k\\). Keeping those in range and solving for \\(x\\): \\(x = ${listL(xs)}\\).`
        }]
      };
    }
    const r = Math.sqrt(v.q / v.p);
    const s = v.fn === "sin" ? v.a : -v.a;
    const xs = [...solveDeg(v.fn, r, 1, s), ...solveDeg(v.fn, -r, 1, s)].sort((a, b) => a - b);
    const inner = `x ${s > 0 ? "+" : "-"} ${v.a}${deg}`;
    return {
      stem: `Solve \\(${v.p}\\${v.fn}^{2}(${inner}) = ${v.q}\\) for \\(${range}\\), giving your answers to 1 decimal place.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: setDp(xs), commonErrors: [{ match: setDp(solveDeg(v.fn, r, 1, s)), feedback: `\\(\\${v.fn}^{2} u = \\frac{${v.q}}{${v.p}}\\) gives \\(\\${v.fn} u = \\pm\\sqrt{\\frac{${v.q}}{${v.p}}}\\): the negative root gives solutions too.` }] }],
        rule: { kind: "all", marks: 5 },
        markScheme: [`M1 (on the paper) for \\(\\${v.fn}(${inner}) = \\pm ${r.toFixed(4)}\\)`, "M1 (on the paper) for a principal value and adjusting for the shift", "M1 (on the paper) for solutions from both signs", `A1 A1 (5 marks) for \\(x = ${listL(xs)}\\) and no others`],
        explanation: `\\(\\${v.fn}^{2}(${inner}) = ${fracLatex(...Q(v.q, v.p))}\\), so \\(\\${v.fn}(${inner}) = \\pm ${r.toFixed(4)}\\ldots\\). Solve each with \\(u = ${inner}\\) over \\(${s}${deg} \\le u < ${360 + s}${deg}\\), then ${s > 0 ? "subtract" : "add"} \\(${v.a}${deg}\\): \\(x = ${listL(xs)}\\).`.replace("- -", "+ ")
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-trig-equations-compound",
  subject: "ial-maths",
  paper: 2,
  topic: "trigonometric-equations",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE1: compound and multiple angles",
  ...pattern
});
