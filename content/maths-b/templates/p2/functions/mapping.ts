// F1, F2 on Paper 2: functions written as mappings, evaluated with a calculator (pattern catalogue:
// functions.md; spec 4A, 4B).
// Easy: f : x ↦ ax² − b and g : x ↦ √(x + c): f(p) (B1), gf(q) to 3 s.f. (M1 A1), and x > 0 with
// f(x) = k to 3 s.f. (M1 A1).
// Medium: f : x ↦ (ax + b)/(x − c): the value that must be excluded (B1), f(p) as a fraction (B1), and
// x with f(x) = k (M1 A1).
// Hard: f : x ↦ x² + bx and g : x ↦ ax + c: fg(p) (M1 A1), then the solutions of f(x) = g(x) to
// 3 s.f. (M1 working the quadratic, M1, A1 both).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; p: number; q: number; k: number };

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
/** A value written to 3 s.f., keeping zeros at the end (2.10). */
const s3 = (v: number) => (Math.abs(v) >= 1000 ? String(Number(v.toPrecision(3))) : v.toPrecision(3));
const br = (v: number) => (v < 0 ? `(${v})` : `${v}`);

export default defineTemplate<Params>({
  id: "mb2-functions-mapping",
  subject: "maths-b",
  paper: 2,
  topic: "functions",
  specRefs: ["4A", "4B", "4C", "4D", "4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "F1, F2: functions as mappings; values, a composite value, an excluded value and solving f(x) = k with a calculator",
  pick: (rng) => ({ a: rng.int(2, 6), b: rng.int(1, 9), c: rng.int(1, 9), p: rng.int(-5, 5), q: rng.int(-4, 4), k: rng.int(-8, 30) }),
  accept: ({ a, b, c, p, q, k }, difficulty) => {
    if (difficulty === "easy") {
      const fq = a * q * q - b;
      // gf(q) needs fq + c ≥ 0 and not a perfect square; f(x) = k needs (k + b)/a > 0, not a square
      const r = (k + b) / a;
      return fq + c > 0 && !Number.isInteger(Math.sqrt(fq + c)) && r > 0 && !Number.isInteger(Math.sqrt(r)) && p !== 0;
    }
    if (difficulty === "medium") {
      // f(x) = (a x + b)/(x − c); f(p) defined, not whole; f(x) = k has x = (b + c k)/(k − a), k ≠ a
      return p !== c && reduced(a * p + b, p - c)[1] !== 1 && k !== a && k !== 0 && (b + c * k) % (k - a) !== 0;
    }
    // hard: f(x) = x² + b x, g(x) = a x − c (c given as a subtraction), x² + (b − a)x + c = 0 has 2 irrational roots
    const disc = (b - a) ** 2 - 4 * c;
    const gp = a * p - c;
    return b !== a && disc > 0 && !Number.isInteger(Math.sqrt(disc)) && p !== 0 && gp * gp + b * gp !== a * (p * p + b * p) - c;
  },
  build: ({ a, b, c, p, q, k }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const f = (x: number) => a * x * x - b;
      const fq = f(q);
      const gf = Math.sqrt(fq + c);
      const x = Math.sqrt((k + b) / a);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(f(${p})\\)`,
          boxes: [{ id: "fp", label: "", answer: { type: "number", value: f(p) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${f(p)}`],
          explanation: `\\(f\\) maps ${p} to \\(${a} \\times ${br(p)}^{2} - ${b} = ${f(p)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(gf(${q})\\). Give your answer correct to 3 significant figures.`,
          boxes: [
            { id: "fq", label: `Working: \\(f(${q})\\)`, answer: { type: "number", value: fq } },
            { id: "gf", label: "", answer: three(gf), commonErrors: q + c >= 0 && Math.abs(a * (q + c) - b - gf) > 0.01 ? [{ match: three(a * (q + c) - b), feedback: "\\(gf(x)\\) means do \\(f\\) first, then \\(g\\)." }] : [] }
          ],
          rule: { kind: "final", final: "gf", marks: 2, method: [{ box: "fq", marks: 1 }] },
          markScheme: [`M1 for \\(f(${q}) = ${fq}\\)`, `A1 for ${s3(gf)}`],
          explanation: `Do \\(f\\) first: \\(f(${q}) = ${a} \\times ${br(q)}^{2} - ${b} = ${fq}\\)\nThen \\(g\\): \\(\\sqrt{${fq} + ${c}} = \\sqrt{${fq + c}} = ${gf.toFixed(4)}\\ldots \\approx ${s3(gf)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Given that \\(x > 0\\), solve \\(f(x) = ${k}\\). Give your answer correct to 3 significant figures.`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: three(x) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(x^{2} = \\frac{${k} + ${b}}{${a}}\\) oe`, `A1 for ${s3(x)}`],
          explanation: `\\(${a}x^{2} - ${b} = ${k}\\), so \\(x^{2} = \\frac{${k + b}}{${a}}\\)\n\\(x = \\sqrt{\\frac{${k + b}}{${a}}} = ${x.toFixed(4)}\\ldots \\approx ${s3(x)}\\) (the positive root)`
        }
      );
      return { stem: `The functions \\(f\\) and \\(g\\) are such that\n\\(f : x \\mapsto ${a}x^{2} - ${b}\\)\n\\(g : x \\mapsto \\sqrt{x + ${c}}\\)`, parts };
    }
    if (difficulty === "medium") {
      const top = a * p + b;
      const fp = reduced(top, p - c);
      const xk = reduced(b + c * k, k - a);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "State which value of \\(x\\) must be excluded from the domain of \\(f\\)",
          boxes: [{ id: "ex", label: "\\(x =\\)", answer: { type: "number", value: c } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${c}`],
          explanation: `You can't divide by zero: \\(x - ${c} = 0\\) when \\(x = ${c}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(f(${p})\\)`,
          boxes: [{ id: "fp", label: "", answer: solutionSpec(...fp) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${solutionLatex(...fp)}\\) oe`],
          explanation: `\\(\\frac{${a} \\times ${br(p)} + ${b}}{${br(p)} - ${c}} = \\frac{${top}}{${p - c}} = ${solutionLatex(...fp)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Solve \\(f(x) = ${k}\\)`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: solutionSpec(...xk) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${a}x + ${b} = ${k}(x - ${c})\\)`, `A1 for \\(${solutionLatex(...xk)}\\) oe`],
          explanation: `\\(${a}x + ${b} = ${k}(x - ${c})\\)\n\\(${a}x + ${b} = ${k}x ${-k * c < 0 ? "-" : "+"} ${Math.abs(k * c)}\\)\n\\(${polyLatex([a - k, 0])} = ${-k * c - b}\\), so \\(x = ${solutionLatex(...xk)}\\)`
        }
      );
      return { stem: `The function \\(f\\) is such that \\(f : x \\mapsto \\frac{${a}x + ${b}}{x - ${c}}\\)`, parts };
    }
    const f = (x: number) => x * x + b * x;
    const g = (x: number) => a * x - c;
    const gp = g(p);
    const disc = (b - a) ** 2 - 4 * c;
    const roots = [(-(b - a) - Math.sqrt(disc)) / 2, (-(b - a) + Math.sqrt(disc)) / 2];
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Find \\(fg(${p})\\)`,
        boxes: [
          { id: "gp", label: `Working: \\(g(${p})\\)`, answer: { type: "number", value: gp } },
          { id: "fg", label: "", answer: { type: "number", value: f(gp) }, commonErrors: [{ match: { type: "number", value: g(f(p)) }, feedback: "\\(fg(x)\\) means do \\(g\\) first, then \\(f\\)." }] }
        ],
        rule: { kind: "final", final: "fg", marks: 2, method: [{ box: "gp", marks: 1 }] },
        markScheme: [`M1 for \\(g(${p}) = ${gp}\\)`, `A1 for ${f(gp)}`],
        explanation: `Do \\(g\\) first: \\(g(${p}) = ${a} \\times ${br(p)} - ${c} = ${gp}\\)\nThen \\(f\\): \\(${br(gp)}^{2} + ${b} \\times ${br(gp)} = ${f(gp)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Solve \\(f(x) = g(x)\\). Give your solutions correct to 3 significant figures.",
        boxes: [
          { id: "quad", label: "Working: \\(f(x) - g(x)\\), simplified", answer: { type: "expression", value: `x^2 + ${b - a}*x + ${c}`, variables: ["x"] } },
          { id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map(three) } }
        ],
        rule: { kind: "final", final: "x", marks: 3, method: [{ box: "quad", marks: 1 }] },
        markScheme: [`M1 for \\(${polyLatex([1, b - a, c])} = 0\\)`, "M1 for a correct method to solve their quadratic (formula with values substituted)", `A1 for ${roots.map(s3).join(" and ")}`],
        explanation: `\\(x^{2} + ${b}x = ${a}x - ${c}\\), so \\(${polyLatex([1, b - a, c])} = 0\\)\n\\(x = \\frac{${-(b - a)} \\pm \\sqrt{${disc}}}{2}\\)\n\\(x = ${s3(roots[0])}\\) or \\(x = ${s3(roots[1])}\\)`
      }
    );
    return { stem: `The functions \\(f\\) and \\(g\\) are such that\n\\(f : x \\mapsto x^{2} + ${b}x\\)\n\\(g : x \\mapsto ${a}x - ${c}\\)`, parts };
  }
});
