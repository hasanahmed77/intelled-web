// F4: inverse functions (pattern catalogue: functions.md).
// M1 swap x and y / make x the subject, M1 rearrange, A1 the inverse in terms of x; one working
// box (x in terms of y, worth 2) and the answer (all 3 for the correct inverse).
// Easy: (a x + b)/c, then f⁻¹(k) (B1). Medium: a/(x + b) + c, then f⁻¹(k) (B1).
// Hard: (a x + b)/(x + c): the x terms must be collected and factorised.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, signed, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { a: number; b: number; c: number; k: number };

/** Hard: the constant in the denominator, positive or negative. */
const hardC = (c: number, k: number) => (k % 2 === 0 ? c : -c);

export default defineTemplate<Params>({
  id: "mb1-functions-inverse",
  subject: "maths-b",
  paper: 1,
  topic: "functions",
  specRefs: ["4B", "4F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "F4: find the inverse of a linear or rational function",
  pick: (rng) => ({ a: rng.int(2, 9), b: rng.int(-9, 9), c: rng.int(2, 6), k: rng.int(-6, 12) }),
  accept: ({ a, b, c, k }, difficulty) => {
    if (b === 0) return false;
    if (difficulty === "easy") return a % c !== 0 && (c * k - b) % a === 0 && k !== 0;
    // b ≠ −c, or f is its own inverse
    if (difficulty === "medium") return k !== c && b !== -c && a % (k - c) === 0 && a / (k - c) - b !== 0;
    // (a x + b)/(x + c) with a c ≠ b so it isn't constant; c can be negative here
    return a * hardC(c, k) !== b;
  },
  build: ({ a, b, c: c0, k }, difficulty) => {
    let fLatex: string;
    let xOfY: string; // working: x in terms of y (mathjs)
    let xOfYLatex: string;
    let inv: string; // mathjs
    let invLatex: string;
    let steps: string[];
    let wrong: Array<{ value: string; why: string }> = [];
    let value: [number, number] | null = null;
    if (difficulty === "easy") {
      const c = c0;
      fLatex = `\\frac{${polyLatex([a, b])}}{${c}}`;
      xOfY = `(${c}*y - ${b})/${a}`;
      xOfYLatex = `\\frac{${c}y${signed(-b)}}{${a}}`;
      inv = `(${c}*x - ${b})/${a}`;
      invLatex = `\\frac{${c}x${signed(-b)}}{${a}}`;
      steps = [`\\(y = ${fLatex}\\)`, `\\(${c}y = ${polyLatex([a, b])}\\)`, `\\(${c}y${signed(-b)} = ${a}x\\), so \\(x = ${xOfYLatex}\\)`];
      wrong = [{ value: `${c}/(${a}*x + ${b})`, why: "\\(f^{-1}\\) is the inverse function, not the reciprocal \\(\\frac{1}{f(x)}\\)." }];
      value = reduced(c * k - b, a);
    } else if (difficulty === "medium") {
      // f(x) = a/(x + b) + c  →  x = a/(y − c) − b
      const c = c0;
      fLatex = `\\frac{${a}}{x${signed(b)}}${signed(c)}`;
      xOfY = `${a}/(y - ${c}) - ${b}`;
      xOfYLatex = `\\frac{${a}}{y - ${c}}${signed(-b)}`;
      inv = `${a}/(x - ${c}) - ${b}`;
      invLatex = `\\frac{${a}}{x - ${c}}${signed(-b)}`;
      steps = [`\\(y = ${fLatex}\\)`, `\\(y - ${c} = \\frac{${a}}{x${signed(b)}}\\)`, `\\(x${signed(b)} = \\frac{${a}}{y - ${c}}\\), so \\(x = ${xOfYLatex}\\)`];
      wrong = [{ value: `${a}/(x + ${c}) - ${b}`, why: `Subtract ${c} from both sides first: \\(y - ${c} = \\frac{${a}}{x${signed(b)}}\\).` }];
      value = reduced(a - b * (k - c), k - c);
    } else {
      // y = (a x + b)/(x + c)  →  x y + c y = a x + b  →  x (y − a) = b − c y  →  x = (b − c y)/(y − a)
      const c = hardC(c0, k);
      fLatex = `\\frac{${polyLatex([a, b])}}{x${signed(c)}}`;
      xOfY = `(${b} - ${c}*y)/(y - ${a})`;
      xOfYLatex = `\\frac{${b}${signed(-c)}y}{y - ${a}}`;
      inv = `(${b} - ${c}*x)/(x - ${a})`;
      invLatex = `\\frac{${b}${signed(-c)}x}{x - ${a}}`;
      steps = [
        `\\(y = ${fLatex}\\)`,
        `\\(y(x${signed(c)}) = ${polyLatex([a, b])}\\), so \\(xy${signed(c)}y = ${polyLatex([a, b])}\\)`,
        `Collect the \\(x\\) terms: \\(xy - ${a}x = ${b}${signed(-c)}y\\)`,
        `\\(x(y - ${a}) = ${b}${signed(-c)}y\\), so \\(x = ${xOfYLatex}\\)`
      ];
      wrong = [{ value: `(x + ${c})/(${a}*x + ${b})`, why: "\\(f^{-1}\\) is the inverse function, not the reciprocal \\(\\frac{1}{f(x)}\\)." }];
    }
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: value ? "(a)" : "",
        stem: value ? "Find \\(f^{-1}(x)\\)" : "",
        boxes: [
          { id: "xy", label: "Working: \\(x\\) in terms of \\(y\\), where \\(y = f(x)\\)", answer: { type: "expression", value: xOfY, variables: ["y"] } },
          {
            id: "inv",
            label: "\\(f^{-1}(x) =\\)",
            answer: { type: "expression", value: inv, variables: ["x"] },
            commonErrors: wrong.map((w) => ({ match: { type: "expression" as const, value: w.value, variables: ["x"] }, feedback: w.why }))
          }
        ],
        rule: { kind: "final", final: "inv", marks: 3, method: [{ box: "xy", marks: 2 }] },
        markScheme: ["M1 for \\(y = f(x)\\) and starting to make \\(x\\) the subject (or swapping \\(x\\) and \\(y\\))", `M1 for \\(x = ${xOfYLatex}\\) (oe)`, `A1 for \\(f^{-1}(x) = ${invLatex}\\) (oe, in terms of \\(x\\))`],
        explanation: `${steps.join("\n")}\nWrite it in terms of \\(x\\): \\(f^{-1}(x) = ${invLatex}\\)`
      }
    ];
    if (value) {
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find \\(f^{-1}(${k})\\)`,
        boxes: [{ id: "val", label: "", answer: solutionSpec(...value) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${solutionLatex(...value)}\\)`],
        explanation: `Substitute \\(x = ${k}\\) into \\(f^{-1}(x)\\): \\(${solutionLatex(...value)}\\) (check: \\(f(${solutionLatex(...value)}) = ${k}\\))`
      });
    }
    return {
      stem: `The function \\(f\\) is defined by \\(f(x) = ${fLatex}\\)${difficulty === "hard" ? `, \\(x \\neq ${-hardC(c0, k)}\\)` : difficulty === "medium" ? `, \\(x \\neq ${-b}\\)` : ""}${value ? "" : "\nFind \\(f^{-1}(x)\\)"}`,
      parts
    };
  }
});
