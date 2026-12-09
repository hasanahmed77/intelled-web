// F5, F3 on Paper 2 (pattern catalogue: functions.md): composite expressions and equations.
// Easy: f(x) = ax + b, g(x) = x² + c: (a) fg(x) (M1 A1), (b) solve gf(x) = k (M1 A1 A1).
// Medium: g has domain x > 0: (a) the range of g (B1), (b) solve gf(x) = f(x), rejecting the
// solution that puts f(x) outside g's domain (M1 M1 A1 A1).
// Hard: h(x) = (x + p)/(x + q): (a) hh(x) as a single fraction (M1 M1 A1), (b) solve hh(x) = k (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; m: number; k: number };

export default defineTemplate<Params>({
  id: "mb2-functions-composite",
  subject: "maths-b",
  paper: 2,
  topic: "functions",
  specRefs: ["4C", "4D", "4E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "F5, F3: composite functions as expressions; equations with composites; range",
  pick: (rng) => ({ a: rng.int(2, 5), b: rng.int(-7, 7), c: rng.int(-9, 9), m: rng.int(2, 6), k: rng.int(-5, 6) }),
  accept: ({ a, b, c, m, k }, difficulty) => {
    if (b === 0) return false;
    if (difficulty === "easy") return c !== 0;
    if (difficulty === "medium") return true;
    // h(x) = (x + b)/(x + c) with b ≠ c; hh(x) = ((1 + b)x + b + bc)/((1 + c)x + b + c²)
    if (c === 0 || b === c || 1 + c === 0 || 1 + b === 0) return false;
    const [A, B, C, D] = [1 + b, b + b * c, 1 + c, b + c * c];
    // hh(x) = k: A x + B = k(C x + D) → x = (k D − B)/(A − k C)
    if (A - k * C === 0 || k === 0) return false;
    const [, den] = reduced(k * D - B, A - k * C);
    if (den > 6) return false;
    // the solution must not be an excluded value (x = −c, or h(x) = −c)
    const x = (k * D - B) / (A - k * C);
    return Math.abs(x + c) > 1e-9 && Math.abs(C * x + D) > 1e-9;
  },
  build: ({ a, b, c, m, k }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      // f(x) = a x + b, g(x) = x² + c; gf(x) = (a x + b)² + c = m² + c
      const K = m * m + c;
      stem = `\\(f(x) = ${polyLatex([a, b])}\\) and \\(g(x) = ${polyLatex([1, 0, c])}\\)`;
      const roots = [reduced(m - b, a), reduced(-m - b, a)];
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(fg(x)\\), simplifying your answer.",
          boxes: [
            {
              id: "fg",
              label: "\\(fg(x) =\\)",
              answer: { type: "expression", value: `${a}*x^2 + ${a * c + b}`, variables: ["x"] },
              commonErrors: [{ match: { type: "expression", value: `(${a}*x + ${b})^2 + ${c}`, variables: ["x"] }, feedback: "That is \\(gf(x)\\). \\(fg(x)\\) means put \\(g(x)\\) into \\(f\\)." }]
            }
          ],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${a}(${polyLatex([1, 0, c])})${signed(b)}\\)`, `A1 for \\(${polyLatex([a, 0, a * c + b])}\\)`],
          explanation: `\\(fg(x) = f(${polyLatex([1, 0, c])}) = ${a}(${polyLatex([1, 0, c])})${signed(b)} = ${polyLatex([a, 0, a * c + b])}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Solve \\(gf(x) = ${K}\\)`,
          boxes: [{ id: "xs", label: "", answer: { type: "set", items: roots.map((r) => solutionSpec(...r)) } }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for \\((${polyLatex([a, b])})^{2}${signed(c)} = ${K}\\)`, `M1 for \\(${polyLatex([a, b])} = \\pm ${m}\\) (or a correct 3-term quadratic)`, `A1 for \\(x = ${solutionLatex(...roots[0])}\\) and \\(x = ${solutionLatex(...roots[1])}\\)`],
          explanation: `\\(gf(x) = (${polyLatex([a, b])})^{2}${signed(c)} = ${K}\\)\n\\((${polyLatex([a, b])})^{2} = ${m * m}\\), so \\(${polyLatex([a, b])} = ${m}\\) or \\(${polyLatex([a, b])} = -${m}\\)\n\\(x = ${solutionLatex(...roots[0])}\\) or \\(x = ${solutionLatex(...roots[1])}\\)`
        }
      );
    } else if (difficulty === "medium") {
      // g(x) = x² − C for x > 0, C = m(m − 1); gf(x) = f(x): u² − u − C = 0 with u = f(x): u = m or 1 − m
      const C = m * (m - 1);
      stem = `\\(f(x) = ${polyLatex([a, b])}\\) and \\(g(x) = x^{2} - ${C}\\), \\(x > 0\\)`;
      const [xn, xd] = reduced(m - b, a);
      const [rn, rd] = reduced(1 - m - b, a);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the range of \\(g\\)",
          boxes: [{ id: "range", label: "Range (use \\(y\\) for \\(g(x)\\)):", answer: { type: "inequality", variable: "y", value: `y > ${-C}` } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(g(x) > ${-C}\\) (oe)`],
          explanation: `For \\(x > 0\\), \\(x^{2} > 0\\), so \\(g(x) > ${-C}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Solve \\(gf(x) = f(x)\\)\nShow clear algebraic working.",
          boxes: [
            { id: "quad", label: "Working: a quadratic equation in \\(f(x)\\) or in \\(x\\)", answer: { type: "equation", value: `(${a}*x + ${b})^2 - ${C} = ${a}*x + ${b}`, variables: ["x"] } },
            { id: "x", label: "\\(x =\\)", answer: solutionSpec(xn, xd) }
          ],
          rule: { kind: "final", final: "x", marks: 4, method: [{ box: "quad", marks: 2 }] },
          markScheme: [
            `M1 for \\((${polyLatex([a, b])})^{2} - ${C} = ${polyLatex([a, b])}\\)`,
            `M1 for solving: \\(f(x) = ${m}\\) or \\(f(x) = ${1 - m}\\) (oe)`,
            `A1 for \\(x = ${solutionLatex(xn, xd)}\\)`,
            `A1 for rejecting \\(x = ${solutionLatex(rn, rd)}\\) because \\(f(x) = ${1 - m}\\) is not in the domain of \\(g\\)`
          ],
          explanation: `Let \\(u = f(x)\\): \\(u^{2} - ${C} = u\\), so \\(u^{2} - u - ${C} = 0\\), \\((u - ${m})(u + ${m - 1}) = 0\\)\n\\(u = ${m}\\) or \\(u = ${1 - m}\\); \\(g\\) needs \\(u > 0\\), so \\(f(x) = ${m}\\)\n\\(${polyLatex([a, b])} = ${m}\\), \\(x = ${solutionLatex(xn, xd)}\\)`
        }
      );
    } else {
      const [A, B, C, D] = [1 + b, b + b * c, 1 + c, b + c * c];
      const hLatex = `\\frac{x${signed(b)}}{x${signed(c)}}`;
      const hhLatex = `\\frac{${polyLatex([A, B])}}{${polyLatex([C, D])}}`;
      const [xn, xd] = reduced(k * D - B, A - k * C);
      stem = `\\(h(x) = ${hLatex}\\), \\(x \\neq ${-c}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Express \\(hh(x)\\) as a single fraction in the form \\(\\frac{ax + b}{cx + d}\\), where \\(a\\), \\(b\\), \\(c\\) and \\(d\\) are integers.",
          boxes: [{ id: "hh", label: "\\(hh(x) =\\)", answer: { type: "expression", value: `(${A}*x + ${B})/(${C}*x + ${D})`, variables: ["x"] } }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for \\(\\frac{${hLatex}${signed(b)}}{${hLatex}${signed(c)}}\\)`, `M1 for multiplying the top and bottom by \\(x${signed(c)}\\)`, `A1 for \\(${hhLatex}\\) (oe)`],
          explanation: `\\(hh(x) = \\frac{h(x)${signed(b)}}{h(x)${signed(c)}}\\). Multiply the top and bottom by \\(x${signed(c)}\\):\nTop: \\(x${signed(b)}${signed(b)}(x${signed(c)}) = ${polyLatex([A, B])}\\)\nBottom: \\(x${signed(b)}${signed(c)}(x${signed(c)}) = ${polyLatex([C, D])}\\)\n\\(hh(x) = ${hhLatex}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Solve \\(hh(x) = ${k}\\)`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: solutionSpec(xn, xd) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${polyLatex([A, B])} = ${k}(${polyLatex([C, D])})\\)`, `A1 for \\(x = ${solutionLatex(xn, xd)}\\)`],
          explanation: `\\(${polyLatex([A, B])} = ${polyLatex([k * C, k * D])}\\)\n\\(${A - k * C}x = ${k * D - B}\\), so \\(x = ${solutionLatex(xn, xd)}\\)`
        }
      );
    }
    return { stem: `The functions are defined by\n${stem}`, parts };
  }
});
