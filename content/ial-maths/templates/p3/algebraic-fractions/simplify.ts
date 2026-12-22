// AF1: write a combination of algebraic fractions as a single fraction in simplest form (pattern catalogue: algebraic-fractions.md).
// Spec: 3A Simplifying rational expressions.
import { defineTemplate } from "@/features/content/template";
import { expr, gcd, polyLatex, polyMul, polyValue, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

/**
 * easy: a/(x + p) + b/(x + q) as one fraction.
 * medium: (ax + b)/((x + p)(x + q)) + c/(x + p), where the sum simplifies to k/(x + q): a factor cancels.
 * hard: ff(x) for f(x) = (ax + b)/(x + c), as one fraction in simplest form.
 */
type Params = { a: number; b: number; p: number; q: number; k: number; c: number };

const frac = (n: string, d: string) => `(${n})/(${d})`;
const signed = (n: number) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(6), b: nz(6), p: nz(6), q: nz(6), k: nz(5), c: nz(5) };
  },
  accept(v, difficulty) {
    if (v.p === v.q) return false;
    if (difficulty === "easy") {
      const A = v.a + v.b, B = v.a * v.q + v.b * v.p;
      if (A === 0 && B === 0) return false;
      // no common factor with the denominator: the numerator's root isn't −p or −q
      return A === 0 || (A * -v.p + B !== 0 && A * -v.q + B !== 0);
    }
    if (difficulty === "medium") {
      const a = v.k - v.c, b = v.k * v.p - v.c * v.q;
      return a !== 0 && b !== 0;
    }
    // ff: num (a² + b)x + b(a + c), den (a + c)x + b + c²; not proportional, a + c ≠ 0, b ≠ 0
    const [n1, n0, d1, d0] = [v.a * v.a + v.b, v.b * (v.a + v.c), v.a + v.c, v.b + v.c * v.c];
    return v.b !== 0 && d1 !== 0 && n1 * d0 - n0 * d1 !== 0 && v.a * v.c - v.b !== 0;
  },
  build(v, difficulty) {
    const lin = (p: number) => polyLatex([1, p]);
    if (difficulty === "easy") {
      const A = v.a + v.b, B = v.a * v.q + v.b * v.p;
      const num = polyValue([A, B]), den = polyValue(polyMul([1, v.p], [1, v.q]));
      return {
        stem: `Write \\(\\frac{${v.a}}{${lin(v.p)}} ${v.b < 0 ? "-" : "+"} \\frac{${Math.abs(v.b)}}{${lin(v.q)}}\\) as a single fraction in its simplest form.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "f", label: "", answer: expr(frac(num, `(${polyValue([1, v.p])})*(${polyValue([1, v.q])})`), ["x"], { form: "fraction" }) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for the common denominator \\((${lin(v.p)})(${lin(v.q)})\\)`, `M1 (on the paper) for \\(${v.a}(${lin(v.q)}) ${signed(v.b)}(${lin(v.p)})\\)`, `A1 (3 marks) for \\(\\frac{${polyLatex([A, B])}}{(${lin(v.p)})(${lin(v.q)})}\\) (the denominator may be expanded: \\(${polyLatex(polyMul([1, v.p], [1, v.q]))}\\))`],
          explanation: `Over the common denominator \\((${lin(v.p)})(${lin(v.q)})\\) the numerator is \\(${v.a}(${lin(v.q)}) ${signed(v.b)}(${lin(v.p)}) = ${polyLatex([A, B])}\\). So the fraction is \\(\\frac{${polyLatex([A, B])}}{(${lin(v.p)})(${lin(v.q)})}\\).`.replace(/\+ -/g, "- ").replace(/([\s(=+-])1\(/g, "$1(")
        }]
      };
    }
    if (difficulty === "medium") {
      const a = v.k - v.c, b = v.k * v.p - v.c * v.q;
      const quad = polyMul([1, v.p], [1, v.q]);
      return {
        stem: `Show that \\(\\frac{${polyLatex([a, b])}}{${polyLatex(quad)}} ${v.c < 0 ? "-" : "+"} \\frac{${Math.abs(v.c)}}{${lin(v.p)}}\\) can be written as a single fraction \\(\\frac{A}{x + B}\\), and find it.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "n", label: "The numerator over \\((" + lin(v.p) + ")(" + lin(v.q) + ")\\), simplified:", answer: expr(polyValue([v.k, v.k * v.p]), ["x"]) },
            { id: "f", label: "Single fraction:", answer: expr(`${v.k}/(${polyValue([1, v.q])})`, ["x"], { form: "fraction" }) }
          ],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "n", marks: 2 }] },
          markScheme: [`M1 (on the paper) for factorising \\(${polyLatex(quad)} = (${lin(v.p)})(${lin(v.q)})\\)`, `M1 A1 (2 marks) for the numerator \\(${polyLatex([a, b])} ${signed(v.c)}(${lin(v.q)}) = ${polyLatex([v.k, v.k * v.p])}\\)`, `A1 (4 in all) for \\(\\frac{${v.k}}{${lin(v.q)}}\\), cancelling \\((${lin(v.p)})\\)`],
          explanation: `\\(${polyLatex(quad)} = (${lin(v.p)})(${lin(v.q)})\\). Over that denominator the numerator is \\(${polyLatex([a, b])} ${signed(v.c)}(${lin(v.q)}) = ${polyLatex([v.k, v.k * v.p])} = ${v.k}(${lin(v.p)})\\). Cancel \\((${lin(v.p)})\\): \\(\\frac{${v.k}}{${lin(v.q)}}\\).`.replace(/\+ -/g, "- ").replace(/([\s(=+-])1\(/g, "$1(")
        }]
      };
    }
    const [n1, n0, d1, d0] = [v.a * v.a + v.b, v.b * (v.a + v.c), v.a + v.c, v.b + v.c * v.c];
    const g = gcd(gcd(Math.abs(n1), Math.abs(n0)), gcd(Math.abs(d1), Math.abs(d0))) * (d1 < 0 ? -1 : 1);
    const N = [n1 / g, n0 / g], D = [d1 / g, d0 / g];
    const fL = `\\frac{${polyLatex([v.a, v.b])}}{${lin(v.c)}}`;
    return {
      stem: `\\(f(x) = ${fL}\\), \\(x \\ne ${-v.c}\\).`,
      parts: [{
        id: "a", label: "", stem: "Work out \\(ff(x)\\). Write it as one fraction, fully simplified.",
        boxes: [{ id: "f", label: "\\(ff(x) =\\)", answer: expr(frac(polyValue(N), polyValue(D)), ["x"], { form: "fraction" }) }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`M1 (on the paper) for \\(\\frac{${v.a}\\left(${fL}\\right) ${signed(v.b)}}{${fL} ${signed(v.c)}}\\)`, `M1 (on the paper) for multiplying through by \\(${lin(v.c)}\\)`, `A1 (3 marks) for \\(\\frac{${polyLatex(N)}}{${polyLatex(D)}}\\)`],
        explanation: `\\(ff(x) = \\frac{${v.a}f(x) ${signed(v.b)}}{f(x) ${signed(v.c)}}\\). Multiply top and bottom by \\(${lin(v.c)}\\): \\(\\frac{${v.a}(${polyLatex([v.a, v.b])}) ${signed(v.b)}(${lin(v.c)})}{${polyLatex([v.a, v.b])} ${signed(v.c)}(${lin(v.c)})} = \\frac{${polyLatex([n1, n0])}}{${polyLatex([d1, d0])}}\\)${g !== 1 ? ` \\(= \\frac{${polyLatex(N)}}{${polyLatex(D)}}\\)` : ""}.`.replace(/\+ -/g, "- ").replace(/([\s(=+-])1\(/g, "$1(").replace(/1f\(x\)/g, "f(x)")
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-algebraic-fractions-simplify",
  subject: "ial-maths",
  paper: 3,
  topic: "algebraic-fractions",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF1: single fractions, cancelling, ff(x)",
  ...neatly(pattern)
});
