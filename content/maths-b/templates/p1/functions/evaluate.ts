// F1, F2: evaluate functions and composites; excluded values (pattern catalogue: functions.md).
// Easy: f(x) = ax + b, g(x) = x² + c: f(p) (B1) and fg(q) (M1 A1; working box g(q)).
// Medium: f(x) = a/(x + b), g(x) = cx + d: the excluded value of f (B1), f(p) as a fraction (B1),
// gf(q) (M1 A1). Hard: f(x) = (ax + b)/(x + c), g(x) = x² + d: excluded value (B1), fg(q) (M1 A1),
// and x with f(x) = k (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; d: number; p: number; q: number; k: number };

const paren = (v: number) => (v < 0 ? `(${v})` : `${v}`);

export default defineTemplate<Params>({
  id: "mb1-functions-evaluate",
  subject: "maths-b",
  paper: 1,
  topic: "functions",
  specRefs: ["4A", "4B", "4C", "4D", "4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "F1, F2: evaluate a function and a composite; the value excluded from the domain",
  pick: (rng) => ({ a: rng.int(2, 9), b: rng.int(-9, 9), c: rng.int(-8, 8), d: rng.int(-9, 9), p: rng.int(-5, 6), q: rng.int(-4, 5), k: rng.int(-6, 6) }),
  accept: ({ a, b, c, d, p, q, k }, difficulty) => {
    if (b === 0 || c === 0 || p === 0 || q === 0) return false;
    if (difficulty === "easy") return q * q + c !== 0;
    if (difficulty === "medium") return p + b !== 0 && q + b !== 0 && d !== 0 && reduced(a, p + b)[1] !== 1 && Math.abs(c) >= 2;
    // hard: f(x) = (a x + b)/(x + c); fg(q): g(q) = q² + d must not be −c; f(x) = k needs k ≠ a
    const gq = q * q + d;
    if (gq + c === 0 || k === a || a * -c + b === 0 || k === 0) return false;
    // x = (b − k c)/(k − a) is a whole number or a simple fraction
    return reduced(b - k * c, k - a)[1] <= 4 && (b - k * c) / (k - a) !== -c;
  },
  build: ({ a, b, c, d, p, q, k }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const f = (x: number) => a * x + b;
      const g = (x: number) => x * x + c;
      stem = `\\(f(x) = ${polyLatex([a, b])}\\) and \\(g(x) = ${polyLatex([1, 0, c])}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(f(${p})\\)`,
          boxes: [{ id: "fp", label: "", answer: { type: "number", value: f(p) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${f(p)}`],
          explanation: `\\(f(${p}) = ${a} \\times ${paren(p)}${signed(b)} = ${f(p)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(fg(${q})\\)`,
          boxes: [
            { id: "gq", label: `Working: \\(g(${q}) =\\)`, answer: { type: "number", value: g(q) } },
            { id: "fgq", label: "", answer: { type: "number", value: f(g(q)) }, commonErrors: [{ match: { type: "number" as const, value: g(f(q)) }, feedback: "\\(fg\\) means do \\(g\\) first, then \\(f\\)." }].filter((e) => e.match.value !== f(g(q))) }
          ],
          rule: { kind: "final", final: "fgq", marks: 2, method: [{ box: "gq", marks: 1 }] },
          markScheme: [`M1 for \\(g(${q}) = ${g(q)}\\)`, `A1 for ${f(g(q))}`],
          explanation: `\\(fg\\) means \\(g\\) first: \\(g(${q}) = ${paren(q)}^{2}${signed(c)} = ${g(q)}\\)\nThen \\(f(${g(q)}) = ${a} \\times ${paren(g(q))}${signed(b)} = ${f(g(q))}\\)`
        }
      );
    } else if (difficulty === "medium") {
      // f(x) = a/(x + b), g(x) = c x + d
      const fLatex = `\\frac{${a}}{x${signed(b)}}`;
      stem = `\\(f(x) = ${fLatex}\\) and \\(g(x) = ${polyLatex([c, d])}\\)`;
      const [fn, fd] = reduced(a, p + b);
      const fq = a / (q + b);
      const [gn, gd] = reduced(c * a + d * (q + b), q + b);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Which value of \\(x\\) can never be in the domain of \\(f\\)?",
          boxes: [{ id: "ex", label: "\\(x =\\)", answer: { type: "number", value: -b }, commonErrors: [{ match: { type: "number", value: b }, feedback: `The denominator \\(x${signed(b)}\\) is zero when \\(x = ${-b}\\).` }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${-b}\\)`],
          explanation: `Division by zero is undefined: \\(x${signed(b)} = 0\\) when \\(x = ${-b}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(f(${p})\\)`,
          boxes: [{ id: "fp", label: "", answer: solutionSpec(fn, fd) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(fn, fd)}\\) (oe)`],
          explanation: `\\(f(${p}) = \\frac{${a}}{${p}${signed(b)}} = ${solutionLatex(fn, fd)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Find \\(gf(${q})\\)`,
          boxes: [
            { id: "fq", label: `Working: \\(f(${q}) =\\)`, answer: solutionSpec(...reduced(a, q + b)) },
            { id: "gfq", label: "", answer: solutionSpec(gn, gd) }
          ],
          rule: { kind: "final", final: "gfq", marks: 2, method: [{ box: "fq", marks: 1 }] },
          markScheme: [`M1 for \\(f(${q}) = ${solutionLatex(...reduced(a, q + b))}\\)`, `A1 for \\(${solutionLatex(gn, gd)}\\) (oe)`],
          explanation: `\\(gf\\) means \\(f\\) first: \\(f(${q}) = ${solutionLatex(...reduced(a, q + b))}\\)\n\\(g\\left(${solutionLatex(...reduced(a, q + b))}\\right) = ${c} \\times ${fq < 0 ? `\\left(${solutionLatex(...reduced(a, q + b))}\\right)` : solutionLatex(...reduced(a, q + b))}${signed(d)} = ${solutionLatex(gn, gd)}\\)`
        }
      );
    } else {
      // f(x) = (a x + b)/(x + c), g(x) = x² + d
      const fLatex = `\\frac{${polyLatex([a, b])}}{x${signed(c)}}`;
      stem = `\\(f(x) = ${fLatex}\\) and \\(g(x) = ${polyLatex([1, 0, d])}\\)`;
      const gq = q * q + d;
      const [vn, vd] = reduced(a * gq + b, gq + c);
      const [xn, xd] = reduced(b - k * c, k - a);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Which value of \\(x\\) can never be in the domain of \\(f\\)?",
          boxes: [{ id: "ex", label: "\\(x =\\)", answer: { type: "number", value: -c } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${-c}\\)`],
          explanation: `The denominator \\(x${signed(c)}\\) is zero when \\(x = ${-c}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(fg(${q})\\)`,
          boxes: [
            { id: "gq", label: `Working: \\(g(${q}) =\\)`, answer: { type: "number", value: gq } },
            { id: "fgq", label: "", answer: solutionSpec(vn, vd) }
          ],
          rule: { kind: "final", final: "fgq", marks: 2, method: [{ box: "gq", marks: 1 }] },
          markScheme: [`M1 for \\(g(${q}) = ${gq}\\)`, `A1 for \\(${solutionLatex(vn, vd)}\\) (oe)`],
          explanation: `\\(g(${q}) = ${gq}\\)\n\\(f(${gq}) = \\frac{${a} \\times ${paren(gq)}${signed(b)}}{${gq}${signed(c)}} = ${solutionLatex(vn, vd)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Solve \\(f(x) = ${k}\\)`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: solutionSpec(xn, xd) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${polyLatex([a, b])} = ${k}(x${signed(c)})\\)`, `A1 for \\(x = ${solutionLatex(xn, xd)}\\) (both marks for the correct value)`],
          explanation: `\\(${polyLatex([a, b])} = ${k}(x${signed(c)}) = ${polyLatex([k, k * c])}\\)\n\\(${a - k}x = ${k * c - b}\\), so \\(x = ${solutionLatex(xn, xd)}\\)`
        }
      );
    }
    return { stem: `The functions \\(f\\) and \\(g\\) are defined by\n${stem}`, parts };
  }
});
