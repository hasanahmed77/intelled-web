// EQ4: solve a quadratic equation by factorising (pattern catalogue: equations.md; May 2026 P1R
// Q24(c), Nov 2024 P2 Q8(b)).
// Easy: x² + bx + c = 0: M1 the quadratic factorised (working box), A1 both solutions.
// Medium: x² = px + q or x(x + k) = q, so rearrange first: M1 the 3-term quadratic, M1 factorised, A1.
// Hard: ax² + bx = c with a > 1: M1 the 3-term quadratic, M1 factorised, A1.
// (A correct pair of solutions gets every mark.)
import { defineTemplate } from "@/features/content/template";
import { gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; p: number; r: number; form: number };

const brackets = (fs: [number, number][]) => fs.map(([a, b]) => `(${polyLatex([a, b])})`).join("");
const bracketsV = (fs: [number, number][]) => fs.map(([a, b]) => `(${polyValue([a, b])})`).join("*");

export default defineTemplate<Params>({
  id: "mb1-equations-quadratic-factorise",
  subject: "maths-b",
  paper: 1,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ4: solve a quadratic equation by factorising, rearranging first where needed",
  pick: (rng, difficulty) => ({ a: difficulty === "hard" ? rng.pick([2, 3, 4, 5, 6]) : 1, p: rng.int(-10, 10), r: rng.int(-10, 10), form: rng.int(0, 1) }),
  accept: ({ a, p, r }, difficulty) => {
    if (p === 0 || r === 0 || gcd(a, Math.abs(p)) !== 1) return false;
    if (a === 1 && (p === r || p === -r)) return false; // distinct roots, a middle term
    const q = mul([a, p], [1, r]);
    if (q[1] === 0) return false;
    if (difficulty === "easy") return Math.abs(q[2]) <= 60;
    return Math.abs(q[2]) <= 90 && Math.abs(q[1]) <= 40;
  },
  build: ({ a, p, r, form }, difficulty) => {
    const fs: [number, number][] = [[a, p], [1, r]];
    const q: Poly = mul([a, p], [1, r]);
    const roots: [number, number][] = [[-p, a], [-r, 1]];
    const list = roots.map(([n, d]) => solutionLatex(n, d)).join(", \\ ");
    const answer = { type: "set" as const, items: roots.map(([n, d]) => solutionSpec(n, d)) };
    const flipped = { type: "set" as const, items: roots.map(([n, d]) => solutionSpec(-n, d)) };
    const signError = { match: flipped, feedback: `\\(${brackets(fs)} = 0\\) when a bracket is zero: \\(${polyLatex([a, p])} = 0\\) gives \\(x = ${solutionLatex(-p, a)}\\), so the signs are the opposite of the numbers in the brackets.` };
    const factBox = { id: "fact", label: `Working: \\(${polyLatex(q)}\\) factorised`, answer: { type: "expression" as const, value: bracketsV(fs), variables: ["x"], form: "factorised" as const } };
    const ansBox = { id: "ans", label: "\\(x =\\)", answer, commonErrors: [signError] };

    if (difficulty === "easy") {
      return {
        stem: `Solve \\(${polyLatex(q)} = 0\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes: [factBox, ansBox],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "fact", marks: 1 }] },
            markScheme: [`M1 for \\(${brackets(fs)}\\)`, `A1 for \\(x = ${list}\\)`],
            explanation: `Two numbers that multiply to \\(${q[2]}\\) and add to \\(${q[1]}\\) are \\(${p}\\) and \\(${r}\\).\n\\(${brackets(fs)} = 0\\), so \\(x = ${list}\\)`
          }
        ]
      };
    }

    // the equation as printed: move terms to the right
    let eq: string;
    if (difficulty === "medium" && form === 1 && q[1] !== 0) {
      // x(x + b) = -c
      eq = `x(${polyLatex([1, q[1]])}) = ${-q[2]}`;
    } else if (difficulty === "medium") {
      eq = `x^{2} = ${polyLatex([-q[1], -q[2]])}`;
    } else {
      eq = `${polyLatex([q[0], q[1], 0])} = ${-q[2]}`;
    }
    return {
      stem: `Solve \\(${eq}\\)\nShow clear algebraic working.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "quad", label: `Working: the equation rearranged to \\(${a === 1 ? "" : a}x^{2} + bx + c = 0\\). The left-hand side is`, answer: { type: "expression", value: polyValue(q), variables: ["x"], form: "expanded" } },
            { ...factBox, label: "Working: that left-hand side factorised" },
            ansBox
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "quad", marks: 1 }, { box: "fact", marks: 1 }] },
          markScheme: [`M1 for \\(${polyLatex(q)} = 0\\)`, `M1 for \\(${brackets(fs)}\\)`, `A1 for \\(x = ${list}\\)`],
          explanation: `Rearrange so one side is zero: \\(${polyLatex(q)} = 0\\)\nFactorise: \\(${brackets(fs)} = 0\\)\nSo \\(x = ${list}\\)`
        }
      ]
    };
  }
});
