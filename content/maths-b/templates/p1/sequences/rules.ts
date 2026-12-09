// SQ4, SQ5: term-to-term rules and common integer sequences (pattern catalogue: sequences.md).
// Easy: a rule "multiply by d then add k" and a first term; the next three terms (B2).
// Medium: a sequence built on square or cube numbers; the next two terms (B2) and the nth term (B1).
// Hard: three terms of a sequence with the rule "multiply by d then add k", d and k unknown:
// M1 two equations, A1 d, A1 k, B1 the next term.
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { d: number; k: number; t1: number; kind: number; c: number };

const ruleText = (d: number, k: number) => `multiply the term before by ${d}, then ${k < 0 ? `subtract ${-k}` : `add ${k}`}`;
const nums = (vs: number[]) => ({ type: "tuple" as const, items: vs.map((v) => ({ type: "number" as const, value: v })) });

export default defineTemplate<Params>({
  id: "mb1-sequences-rules",
  subject: "maths-b",
  paper: 1,
  topic: "sequences",
  specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ4, SQ5: continue a sequence from a term-to-term rule; square and cube number sequences; find the rule",
  pick: (rng) => ({ d: rng.pick([2, 3, -2, 4]), k: rng.int(-6, 6), t1: rng.int(-4, 6), kind: rng.int(0, 2), c: rng.int(-6, 9) }),
  accept: ({ d, k, t1, c }, difficulty) => {
    if (k === 0) return false;
    if (difficulty === "medium") return c !== 0;
    // terms stay a sensible size and don't repeat
    const t2 = d * t1 + k;
    const t3 = d * t2 + k;
    const t4 = d * t3 + k;
    if (t2 === t1 || Math.abs(t4) > 500) return false;
    return difficulty === "easy" || Math.abs(d * t4 + k) <= 2000;
  },
  build: ({ d, k, t1, kind, c }, difficulty) => {
    const next = (t: number) => d * t + k;
    if (difficulty === "easy") {
      const ts = [next(t1)];
      ts.push(next(ts[0]));
      ts.push(next(ts[1]));
      return {
        stem: `The first term of a sequence is ${t1}.\nEach term after the first is found using the rule: ${ruleText(d, k)}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write down the 2nd, 3rd and 4th terms of the sequence.",
            boxes: [{ id: "terms", label: "", answer: nums(ts) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B2 for ${ts.join(", ")} (B1 on the paper for two correct; here both marks or none)`],
            explanation: [t1, ...ts.slice(0, 2)].map((t, i) => `\\(${d} \\times ${t < 0 ? `(${t})` : t}${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${ts[i]}\\)`).join("\n")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // n² + c, n³ + c or 2n² + c
      const [coef, power, name] = [[1, 2, "square"], [1, 3, "cube"], [2, 2, "square"]][kind] as [number, number, string];
      const T = (n: number) => coef * n ** power + c;
      const shown = [1, 2, 3, 4, 5].map(T);
      const nthLatex = `${coef === 1 ? "" : coef}n^{${power}}${c < 0 ? ` - ${-c}` : ` + ${c}`}`;
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: "(a)",
          stem: "Write down the next two terms of the sequence.",
          boxes: [{ id: "next", label: "", answer: nums([T(6), T(7)]) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for ${T(6)}, ${T(7)} (B1 for one correct)`],
          explanation: `The terms are ${coef === 1 ? "" : `${coef} times `}the ${name} numbers ${[1, 2, 3, 4, 5].map((n) => n ** power).join(", ")}${c < 0 ? `, minus ${-c}` : `, plus ${c}`}.\nNext: \\(${T(6)}\\) and \\(${T(7)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Write down an expression, in terms of \\(n\\), for the \\(n\\)th term of the sequence.",
          boxes: [{ id: "nth", label: "\\(n\\)th term \\(=\\)", answer: { type: "expression", value: `${coef}*n^${power} + ${c}`, variables: ["n"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${nthLatex}\\) (oe)`],
          explanation: `\\(${nthLatex}\\)`
        }
      ];
      return { stem: `Here are the first five terms of a sequence.\n\\(${shown.join(",\\quad ")}\\)`, parts };
    }
    // hard: find d and k from three terms
    const t2 = next(t1);
    const t3 = next(t2);
    const t4 = next(t3);
    return {
      stem: `The first three terms of a sequence are \\(${t1},\\quad ${t2},\\quad ${t3}\\)\nTo get each new term, the term before it is multiplied by \\(d\\) and then increased by \\(k\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(d\\) and the value of \\(k\\).",
          boxes: [
            { id: "d", label: "\\(d =\\)", answer: { type: "number", value: d } },
            { id: "k", label: "\\(k =\\)", answer: { type: "number", value: k } }
          ],
          rule: { kind: "each", marks: { d: 2, k: 1 } },
          markScheme: [`M1 for two equations: \\(${t1}d + k = ${t2}\\) and \\(${t2}d + k = ${t3}\\)`, `A1 for \\(d = ${d}\\)`, `A1 for \\(k = ${k}\\)`],
          explanation: `\\(${t1}d + k = ${t2}\\) and \\(${t2}d + k = ${t3}\\)\nSubtract: \\(${t2 - t1}d = ${t3 - t2}\\), so \\(d = ${d}\\)\nThen \\(k = ${t2} - ${t1 * d < 0 ? `(${t1 * d})` : t1 * d} = ${k}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the 4th term of the sequence.",
          boxes: [{ id: "t4", label: "", answer: { type: "number", value: t4 } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${t4}`],
          explanation: `\\(${d} \\times ${t3 < 0 ? `(${t3})` : t3}${k < 0 ? ` - ${-k}` : ` + ${k}`} = ${t4}\\)`
        }
      ]
    };
  }
});
