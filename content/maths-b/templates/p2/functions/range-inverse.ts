// F3, F4, F6 on Paper 2 (pattern catalogue: functions.md): range on a domain, inverse, domain of
// the inverse.
// Easy: f(x) = ax + b on p ≤ x ≤ q: range (B2), f⁻¹ (M1 A1), domain of f⁻¹ (B1).
// Medium: f(x) = kx² − q for x ≥ 0 (k = 1, 2, 3): range (B1), f⁻¹ (M1 A1), domain of f⁻¹ (B1).
// Hard: f(x) = x² + 2px + r for x ≥ −p: completed square (B2), range (B1), f⁻¹ (M1 M1 A1),
// domain of f⁻¹ (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { signed } from "../../../lib/equations";

type Params = { a: number; b: number; p: number; q: number; lo: number; hi: number };

const ineq = (variable: string, value: string) => ({ type: "inequality" as const, variable, value });

export default defineTemplate<Params>({
  id: "mb2-functions-range-inverse",
  subject: "maths-b",
  paper: 2,
  topic: "functions",
  specRefs: ["4D", "4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "F3, F4, F6: range of a function on a domain; its inverse and the inverse's domain",
  // q ≥ 4 keeps √(x + q) defined where the marking engine samples x (about −3.3 to 3.2)
  pick: (rng) => ({ a: rng.int(2, 6), b: rng.int(-9, 9), p: rng.int(1, 5), q: rng.int(4, 12), lo: rng.int(-3, 1), hi: rng.int(3, 6) }),
  accept: ({ b }) => b !== 0,
  build: ({ a, b, p, q, lo, hi }, difficulty) => {
    const parts: QuestionPart[] = [];
    let stem: string;
    if (difficulty === "easy") {
      const [ylo, yhi] = [a * lo + b, a * hi + b];
      stem = `\\(f(x) = ${polyLatex([a, b])}\\), \\(${lo} \\leqslant x \\leqslant ${hi}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the range of \\(f\\)",
          boxes: [{ id: "range", label: "Range (use \\(y\\) for \\(f(x)\\)):", answer: ineq("y", `${ylo} <= y <= ${yhi}`), commonErrors: [{ match: ineq("y", `${lo} <= y <= ${hi}`), feedback: "That is the domain. The range is the set of values of \\(f(x)\\)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(${ylo} \\leqslant f(x) \\leqslant ${yhi}\\) (B1 for one end)`],
          explanation: `\\(f\\) is increasing, so the range runs from \\(f(${lo}) = ${ylo}\\) to \\(f(${hi}) = ${yhi}\\): \\(${ylo} \\leqslant f(x) \\leqslant ${yhi}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(f^{-1}(x)\\)",
          boxes: [{ id: "inv", label: "\\(f^{-1}(x) =\\)", answer: { type: "expression", value: `(x - ${b})/${a}`, variables: ["x"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(y = ${polyLatex([a, b])}\\) rearranged to \\(x = \\frac{y${signed(-b)}}{${a}}\\)`, `A1 for \\(f^{-1}(x) = \\frac{x${signed(-b)}}{${a}}\\)`],
          explanation: `\\(y = ${polyLatex([a, b])}\\), so \\(x = \\frac{y${signed(-b)}}{${a}}\\)\n\\(f^{-1}(x) = \\frac{x${signed(-b)}}{${a}}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Write down the domain of \\(f^{-1}\\)",
          boxes: [{ id: "dom", label: "", answer: ineq("x", `${ylo} <= x <= ${yhi}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${ylo} \\leqslant x \\leqslant ${yhi}\\)`],
          explanation: `The domain of \\(f^{-1}\\) is the range of \\(f\\): \\(${ylo} \\leqslant x \\leqslant ${yhi}\\)`
        }
      );
    } else if (difficulty === "medium") {
      // f(x) = k x² − q with k = 1, 2 or 3 (from p), x ≥ 0
      const k = 1 + (p % 3);
      const kx = k === 1 ? "x^{2}" : `${k}x^{2}`;
      const root = k === 1 ? `\\sqrt{x + ${q}}` : `\\sqrt{\\frac{x + ${q}}{${k}}}`;
      const rootY = root.replace("x +", "y +");
      stem = `\\(f(x) = ${kx} - ${q}\\), \\(x \\geqslant 0\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the range of \\(f\\)",
          boxes: [{ id: "range", label: "Range (use \\(y\\) for \\(f(x)\\)):", answer: ineq("y", `y >= ${-q}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(f(x) \\geqslant ${-q}\\)`],
          explanation: `\\(${kx} \\geqslant 0\\), so \\(f(x) \\geqslant ${-q}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find \\(f^{-1}(x)\\)",
          boxes: [{ id: "inv", label: "\\(f^{-1}(x) =\\)", answer: { type: "expression", value: `sqrt((x + ${q})/${k})`, variables: ["x"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(x = ${rootY}\\) (oe)`, `A1 for \\(f^{-1}(x) = ${root}\\) (positive root only, since \\(x \\geqslant 0\\))`],
          explanation: `\\(y = ${kx} - ${q}\\), so \\(${kx} = y + ${q}\\) and \\(x = ${rootY}\\) (positive, since \\(x \\geqslant 0\\))\n\\(f^{-1}(x) = ${root}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Write down the domain of \\(f^{-1}\\)",
          boxes: [{ id: "dom", label: "", answer: ineq("x", `x >= ${-q}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(x \\geqslant ${-q}\\)`],
          explanation: `The domain of \\(f^{-1}\\) is the range of \\(f\\): \\(x \\geqslant ${-q}\\)`
        }
      );
    } else {
      // f(x) = (x + p)² − q = x² + 2p x + p² − q, x ≥ −p
      const r = p * p - q;
      stem = `\\(f(x) = ${polyLatex([1, 2 * p, r])}\\), \\(x \\geqslant ${-p}\\)`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write \\(f(x)\\) in the form \\((x + m)^{2} + n\\), where \\(m\\) and \\(n\\) are integers.",
          boxes: [
            { id: "m", label: "\\(m =\\)", answer: { type: "number", value: p } },
            { id: "n", label: "\\(n =\\)", answer: { type: "number", value: -q } }
          ],
          rule: { kind: "each", marks: { m: 1, n: 1 } },
          markScheme: [`B1 for \\(m = ${p}\\)`, `B1 for \\(n = ${-q}\\)`],
          explanation: `Half of ${2 * p} is ${p}: \\((x + ${p})^{2} = ${polyLatex([1, 2 * p, p * p])}\\)\n\\(f(x) = (x + ${p})^{2} - ${p * p}${signed(r)} = (x + ${p})^{2} - ${q}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Write down the range of \\(f\\)",
          boxes: [{ id: "range", label: "Range (use \\(y\\) for \\(f(x)\\)):", answer: ineq("y", `y >= ${-q}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(f(x) \\geqslant ${-q}\\)`],
          explanation: `\\((x + ${p})^{2} \\geqslant 0\\), and it is 0 at \\(x = ${-p}\\), so \\(f(x) \\geqslant ${-q}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Find \\(f^{-1}(x)\\)",
          boxes: [
            { id: "xy", label: "Working: \\(x\\) in terms of \\(y\\), where \\(y = f(x)\\)", answer: { type: "expression", value: `sqrt(y + ${q}) - ${p}`, variables: ["y"] } },
            {
              id: "inv",
              label: "\\(f^{-1}(x) =\\)",
              answer: { type: "expression", value: `sqrt(x + ${q}) - ${p}`, variables: ["x"] },
              commonErrors: [{ match: { type: "expression", value: `sqrt(x - ${q}) - ${p}`, variables: ["x"] }, feedback: `From \\(y = (x + ${p})^{2} - ${q}\\), add ${q}: \\((x + ${p})^{2} = y + ${q}\\).` }]
            }
          ],
          rule: { kind: "final", final: "inv", marks: 3, method: [{ box: "xy", marks: 2 }] },
          markScheme: [`M1 for \\((x + ${p})^{2} = y + ${q}\\)`, `M1 for \\(x = \\sqrt{y + ${q}} - ${p}\\)`, `A1 for \\(f^{-1}(x) = \\sqrt{x + ${q}} - ${p}\\)`],
          explanation: `\\(y = (x + ${p})^{2} - ${q}\\)\n\\((x + ${p})^{2} = y + ${q}\\), so \\(x + ${p} = \\sqrt{y + ${q}}\\) (positive, since \\(x \\geqslant ${-p}\\))\n\\(f^{-1}(x) = \\sqrt{x + ${q}} - ${p}\\)`
        },
        {
          id: "d",
          label: "(d)",
          stem: "Write down the domain of \\(f^{-1}\\)",
          boxes: [{ id: "dom", label: "", answer: ineq("x", `x >= ${-q}`) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(x \\geqslant ${-q}\\)`],
          explanation: `The domain of \\(f^{-1}\\) is the range of \\(f\\): \\(x \\geqslant ${-q}\\)`
        }
      );
    }
    return { stem: `The function \\(f\\) is defined by\n${stem}`, parts };
  }
});
