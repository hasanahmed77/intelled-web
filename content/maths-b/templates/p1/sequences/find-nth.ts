// SQ2, SQ3: the nth term of an arithmetic sequence from its first terms; then a later term or
// whether a number is a term (pattern catalogue: sequences.md).
// (a) B2 for dn + c (B1 for dn + k with the right d: the common difference box).
// Easy: increasing, then the 20th–50th term (B1). Medium: decreasing, then the 20th–50th term.
// Hard: increasing or decreasing; is N a term? (M1 solving dn + c = N, A1 yes/no with n.)
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { d: number; c: number; far: number; N: number; isTerm: boolean; down: boolean };

const nthLatex = (d: number, c: number) => (d < 0 ? `${c} - ${-d === 1 ? "" : -d}n` : polyLatex([d, c]).replace(/x/g, "n"));

export default defineTemplate<Params>({
  id: "mb1-sequences-find-nth",
  subject: "maths-b",
  paper: 1,
  topic: "sequences",
  specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ2, SQ3: nth term of an arithmetic sequence; a later term; is a number a term",
  pick: (rng) => ({ d: rng.int(2, 9), c: rng.int(-10, 12), far: rng.pick([20, 25, 30, 40, 50, 100]), N: rng.int(40, 300), isTerm: rng.bool(), down: rng.bool() }),
  accept: ({ c, d }) => c !== 0 && c !== d && c !== -d,
  build: ({ d: size, c: c0, far, N: n0, isTerm, down }, difficulty) => {
    const dec = difficulty === "medium" || (difficulty === "hard" && down);
    const d = dec ? -size : size;
    // decreasing sequences start high so the first terms are positive
    const c = dec ? Math.abs(c0) + 5 * size : c0;
    const terms = [1, 2, 3, 4, 5].map((n) => d * n + c);
    const nth = nthLatex(d, c);
    const value = d < 0 ? `${c} - ${-d}*n` : `${d}*n + ${c}`;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Find an expression, in terms of \\(n\\), for the \\(n\\)th term of this sequence.",
        boxes: [
          { id: "diff", label: "Working: the common difference", answer: { type: "number", value: d } },
          {
            id: "nth",
            label: "\\(n\\)th term \\(=\\)",
            answer: { type: "expression", value, variables: ["n"] },
            commonErrors: [
              { match: { type: "expression", value: `n + ${d}`, variables: ["n"] }, feedback: `The difference ${d} goes in front of \\(n\\): \\(${d}n\\), then adjust so the first term is ${terms[0]}.` },
              { match: { type: "expression", value: `${d}*n + ${terms[0]}`, variables: ["n"] }, feedback: `Check \\(n = 1\\): it must give the first term, ${terms[0]}. The number added is the term before the first one, ${c}.` }
            ]
          }
        ],
        rule: { kind: "final", final: "nth", marks: 2, method: [{ box: "diff", marks: 1 }] },
        markScheme: [`B2 for \\(${nth}\\) (oe)`, `(B1 for \\(${d}n + k\\), i.e. the common difference ${d} right)`],
        explanation: `The terms go ${d > 0 ? "up" : "down"} by ${Math.abs(d)} each time, so the \\(n\\)th term starts \\(${d}n\\).\nWhen \\(n = 1\\), \\(${d}n = ${d}\\); the first term is ${terms[0]}, so add ${c}.\n\\(n\\)th term \\(= ${nth}\\)`
      }
    ];
    if (difficulty !== "hard") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the ${far}th term of this sequence.`,
        boxes: [{ id: "far", label: "", answer: { type: "number", value: d * far + c } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${d * far + c}`],
        explanation: `\\(${d} \\times ${far}${c < 0 ? ` - ${-c}` : ` + ${c}`} = ${d * far + c}\\)`
      });
    } else {
      // N near n0 in size, on the right side of zero for the direction, a term or not
      const k = Math.max(8, Math.round(Math.abs(n0 - c) / size));
      const N = d * k + c + (isTerm ? 0 : d > 0 ? 1 + (n0 % (size - 1 || 1)) : -1 - (n0 % (size - 1 || 1)));
      const [p, q] = reduced(N - c, d);
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Is ${N} a term of this sequence? If it is, which term is it?`,
        boxes: [
          { id: "n", label: `Working: the solution of \\(${nth} = ${N}\\), \\(n =\\)`, answer: solutionSpec(p, q) },
          { id: "yn", label: "Is it a term? (yes or no)", answer: { type: "text", accept: [isTerm ? "yes" : "no"] } }
        ],
        rule: { kind: "each", marks: { n: 1, yn: 1 } },
        markScheme: [`M1 for solving \\(${nth} = ${N}\\): \\(n = ${solutionLatex(p, q)}\\)`, `A1 for ${isTerm ? `yes, it is the ${k}th term` : "no, because \\(n\\) is not a whole number"}`],
        explanation: `\\(${nth} = ${N}\\)\n\\(${d}n = ${N - c}\\), so \\(n = ${solutionLatex(p, q)}\\)\n${isTerm ? `\\(n\\) is a whole number, so ${N} is the ${k}th term.` : `\\(n\\) is not a whole number, so ${N} is not a term.`}`
      });
    }
    return {
      stem: `Here are the first five terms of an arithmetic sequence.\n\\(${terms.join(",\\quad ")}\\)`,
      parts
    };
  }
});
