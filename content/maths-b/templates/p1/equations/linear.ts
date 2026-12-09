// EQ1: linear equations with brackets or unknowns on both sides (pattern catalogue: equations.md).
// M1 A1 (both marks for the correct solution: the method mark is for a correct "px = q", which a
// correct answer implies).
// Easy: a(x + b) = c, whole-number answer. Medium: c − a(x + b) = dx + e, a negative bracket,
// answer may be a fraction. Hard: brackets on both sides, a(x + b) − c = d(x + e).
import { defineTemplate } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; d: number; e: number };

const bracket = (k: number, b: number) => `${k === 1 ? "" : k}(x${signed(b)})`;

export default defineTemplate<Params>({
  id: "mb1-equations-linear",
  subject: "maths-b",
  paper: 1,
  topic: "equations",
  specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EQ1: solve a linear equation with brackets or unknowns on both sides",
  pick: (rng) => ({ a: rng.int(2, 7), b: rng.int(-9, 9), c: rng.int(-12, 30), d: rng.int(1, 6), e: rng.int(-9, 9) }),
  accept: ({ a, b, c, d, e }, difficulty) => {
    if (b === 0 || e === 0) return false;
    if (difficulty === "easy") return c !== 0 && c % a === 0 && c / a - b !== 0 && c / a !== b;
    if (difficulty === "medium") {
      // c − a x − a b = d x + e  →  (a + d) x = c − a b − e
      const num = c - a * b - e;
      const [, den] = reduced(num, a + d);
      return num !== 0 && den <= 9 && c !== 0;
    }
    // a x + a b − c = d x + d e  →  (a − d) x = d e − a b + c
    if (a === d) return false;
    const num = d * e - a * b + c;
    const [, den] = reduced(num, a - d);
    return num !== 0 && den <= 6 && c > 0 && d !== 1;
  },
  build: ({ a, b, c, d, e }, difficulty) => {
    let eq: string;
    let steps: string[];
    let p: number;
    let q: number;
    let errors: { p: number; q: number; why: string }[] = [];
    if (difficulty === "easy") {
      eq = `${bracket(a, b)} = ${c}`;
      p = c - a * b;
      q = a;
      steps = [`Expand: \\(${polyLatex([a, a * b])} = ${c}\\)`, `\\(${a}x = ${c}${signed(-a * b)} = ${p}\\)`];
      errors = [{ p: c - b, q: a, why: `Multiply both terms in the bracket by ${a}: \\(${a}(x${signed(b)}) = ${polyLatex([a, a * b])}\\).` }];
    } else if (difficulty === "medium") {
      eq = `${c} - ${bracket(a, b)} = ${polyLatex([d, e])}`;
      p = c - a * b - e;
      q = a + d;
      steps = [
        `Expand: \\(${c} - ${a}x${signed(-a * b)} = ${polyLatex([d, e])}\\) (the minus sign multiplies both terms in the bracket)`,
        `Collect: \\(${c}${signed(-a * b)}${signed(-e)} = ${polyLatex([d, 0])} + ${a}x\\), so \\(${q}x = ${p}\\)`
      ];
      errors = [{ p: c + a * b - e, q: a + d, why: `\\(-${a}(x${signed(b)}) = -${a}x${signed(-a * b)}\\): the minus sign changes the sign of both terms.` }];
    } else {
      eq = `${bracket(a, b)} - ${c} = ${bracket(d, e)}`;
      p = d * e - a * b + c;
      q = a - d;
      steps = [
        `Expand: \\(${polyLatex([a, a * b - c])} = ${polyLatex([d, d * e])}\\)`,
        `Collect: \\(${a}x - ${d}x = ${d * e}${signed(-(a * b - c))}\\), so \\(${q}x = ${p}\\)`
      ];
    }
    const [n, m] = reduced(p, q);
    const commonErrors = errors
      .map(({ p: ep, q: eq2, why }) => ({ r: reduced(ep, eq2), why }))
      .filter(({ r }) => r[0] !== n || r[1] !== m)
      .map(({ r, why }) => ({ match: solutionSpec(r[0], r[1]), feedback: why }));
    // dividing the wrong way round
    if (Math.abs(n) !== 1 || m !== 1) {
      const [wn, wm] = reduced(q, p);
      if (wn !== n || wm !== m) commonErrors.push({ match: solutionSpec(wn, wm), feedback: `From \\(${q}x = ${p}\\), divide by ${q}: \\(x = \\frac{${p}}{${q}}\\), not the other way round.` });
    }
    return {
      stem: `Solve \\(${eq}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [{ id: "ans", label: "\\(x =\\)", answer: solutionSpec(p, q), commonErrors: commonErrors.length ? commonErrors : undefined }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 for \\(x = ${solutionLatex(p, q)}\\) (both marks for the correct solution)`],
          explanation: `${steps.join("\n")}\n\\(x = ${solutionLatex(p, q)}\\)`
        }
      ]
    };
  }
});
