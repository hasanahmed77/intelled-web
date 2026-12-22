// AF2: algebraic division into a polynomial plus a proper fraction (pattern catalogue: algebraic-fractions.md).
// Spec: 3A Algebraic division; improper fractions.
import { defineTemplate } from "@/features/content/template";
import { polyAdd, polyLatex, polyMul, type Pattern } from "../../../lib/common";

/**
 * easy: (quadratic)/(x + d) = Ax + B + C/(x + d).
 * medium: (cubic)/(x + d) = Ax² + Bx + C + D/(x + d).
 * hard: (cubic)/(x² + px + q) = Ax + B + (Cx + D)/(x² + px + q).
 */
type Params = { A: number; B: number; C: number; D: number; d: number; p: number; q: number };

const num = (value: number) => ({ type: "number" as const, value });

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { A: rng.int(1, 4), B: nz(7), C: nz(9), D: nz(9), d: nz(6), p: nz(5), q: nz(6) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.p * v.p - 4 * v.q < 0 || !Number.isInteger(Math.sqrt(v.p * v.p - 4 * v.q)); // denominator doesn't factorise
    return true;
  },
  build(v, difficulty) {
    if (difficulty !== "hard") {
      const quot = difficulty === "easy" ? [v.A, v.B] : [v.A, v.B, v.C];
      const rem = difficulty === "easy" ? v.C : v.D;
      const N = polyAdd(polyMul(quot, [1, v.d]), [rem]);
      const den = polyLatex([1, v.d]);
      const names = difficulty === "easy" ? ["A", "B", "C"] : ["A", "B", "C", "D"];
      const form = difficulty === "easy" ? `Ax + B + \\frac{C}{${den}}` : `Ax^{2} + Bx + C + \\frac{D}{${den}}`;
      const vals = [...quot, rem];
      return {
        stem: `Write \\(\\frac{${polyLatex(N)}}{${den}}\\) in the form \\(${form}\\), where ${names.slice(0, -1).map((n) => `\\(${n}\\)`).join(", ")} and \\(${names[names.length - 1]}\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: names.map((n, i) => ({ id: n.toLowerCase(), label: `\\(${n} =\\)`, answer: num(vals[i]) })),
          rule: { kind: "each", marks: Object.fromEntries(names.map((n, i) => [n.toLowerCase(), i === names.length - 1 ? 2 : 1])) },
          markScheme: [`M1 (on the paper) for dividing (long division or comparing coefficients)`, ...names.map((n, i) => `${i === names.length - 1 ? "M1 A1 (2 marks)" : "A1 (1 mark)"} for \\(${n} = ${vals[i]}\\)`)],
          explanation: `Divide \\(${polyLatex(N)}\\) by \\(${den}\\): the quotient is \\(${polyLatex(quot)}\\) and the remainder is \\(${rem}\\), since \\((${polyLatex(quot)})(${den}) ${rem < 0 ? "-" : "+"} ${Math.abs(rem)} = ${polyLatex(N)}\\). So ${names.map((n, i) => `\\(${n} = ${vals[i]}\\)`).join(", ")}.`
        }]
      };
    }
    const den = [1, v.p, v.q];
    const N = polyAdd(polyMul([v.A, v.B], den), [v.C, v.D]);
    const names = ["A", "B", "C", "D"], vals = [v.A, v.B, v.C, v.D];
    return {
      stem: `Write \\(\\frac{${polyLatex(N)}}{${polyLatex(den)}}\\) in the form \\(Ax + B + \\frac{Cx + D}{${polyLatex(den)}}\\), where \\(A\\), \\(B\\), \\(C\\) and \\(D\\) are constants.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: names.map((n, i) => ({ id: n.toLowerCase(), label: `\\(${n} =\\)`, answer: num(vals[i]) })),
        rule: { kind: "each", marks: { a: 1, b: 1, c: 1, d: 1 } },
        markScheme: ["M1 (on the paper) for dividing by the quadratic or comparing coefficients", ...names.map((n, i) => `A1 (1 mark) for \\(${n} = ${vals[i]}\\)`)],
        explanation: `\\(${polyLatex(N)} = (${polyLatex([v.A, v.B])})(${polyLatex(den)}) + (${polyLatex([v.C, v.D])})\\): the quotient is \\(${polyLatex([v.A, v.B])}\\) and the remainder \\(${polyLatex([v.C, v.D])}\\). So \\(A = ${v.A}\\), \\(B = ${v.B}\\), \\(C = ${v.C}\\), \\(D = ${v.D}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-algebraic-fractions-division",
  subject: "ial-maths",
  paper: 3,
  topic: "algebraic-fractions",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF2: algebraic division",
  ...pattern
});
