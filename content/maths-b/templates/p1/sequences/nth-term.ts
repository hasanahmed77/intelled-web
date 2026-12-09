// SQ1: terms from the nth term (pattern catalogue: sequences.md).
// Easy: three terms of a linear nth term (B2). Medium: a linear nth term with a negative n
// coefficient; the sum of two terms (M1 A1). Hard: a quadratic nth term; one term minus another
// (M1 A1). The working box holds the two terms used (a correct answer gets both marks).
import { defineTemplate } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";

type Params = { a: number; b: number; c: number; i: number; j: number; start: number };

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`;

export default defineTemplate<Params>({
  id: "mb1-sequences-nth-term",
  subject: "maths-b",
  paper: 1,
  topic: "sequences",
  specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ1: terms, and the sum or difference of two terms, from the nth term",
  pick: (rng, difficulty) => ({
    a: difficulty === "medium" ? -rng.int(2, 9) : rng.int(2, 9),
    b: rng.int(-12, 15),
    c: rng.int(-9, 9),
    i: rng.int(2, 5),
    j: rng.int(6, 10),
    start: rng.int(1, 4)
  }),
  accept: ({ a, b, c }, difficulty) => b !== 0 && (difficulty !== "hard" || (c !== 0 && Math.abs(a) <= 5)),
  build: ({ a, b, c, i, j, start }, difficulty) => {
    const nth = difficulty === "hard" ? polyLatex([a, c, b]).replace(/x/g, "n") : difficulty === "medium" ? `${b} - ${-a}n` : polyLatex([a, b]).replace(/x/g, "n");
    const T = (n: number) => (difficulty === "hard" ? a * n * n + c * n + b : a * n + b);
    const sub = (n: number) => (difficulty === "hard" ? `${a} \\times ${n}^{2}${c < 0 ? ` - ${-c}` : ` + ${c}`} \\times ${n}${b < 0 ? ` - ${-b}` : ` + ${b}`}` : difficulty === "medium" ? `${b} - ${-a} \\times ${n}` : `${a} \\times ${n}${b < 0 ? ` - ${-b}` : ` + ${b}`}`);
    const stem = `The \\(n\\)th term of a sequence is given by \\(${nth}\\)`;
    if (difficulty === "easy") {
      const ns = [start, start + 1, start + 2];
      const terms = ns.map(T);
      return {
        stem,
        parts: [
          {
            id: "a",
            label: "",
            stem: start === 1 ? "Write down the first 3 terms of this sequence." : `Write down the ${ns.map(ordinal).join(", ").replace(/, ([^,]*)$/, " and $1")} terms of this sequence.`,
            boxes: [
              {
                id: "terms",
                label: "",
                answer: { type: "tuple", items: terms.map((v) => ({ type: "number" as const, value: v })) },
                commonErrors: [{ match: { type: "tuple", items: ns.map((n) => ({ type: "number" as const, value: T(n - 1) })) }, feedback: `Substitute \\(n = ${start}\\) for the ${ordinal(start)} term.` }]
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [`B2 for ${terms.join(", ")} (B1 on the paper for two correct; here both marks or none)`],
            explanation: ns.map((n) => `\\(n = ${n}\\): \\(${sub(n)} = ${T(n)}\\)`).join("\n")
          }
        ]
      };
    }
    const [ti, tj] = [T(i), T(j)];
    const value = difficulty === "medium" ? ti + tj : tj - ti;
    const asked = difficulty === "medium" ? `the ${ordinal(i)} term plus the ${ordinal(j)} term` : `the ${ordinal(j)} term minus the ${ordinal(i)} term`;
    const errors =
      difficulty === "hard"
        ? [
            { match: { type: "number" as const, value: ti - tj }, feedback: `The ${ordinal(j)} term minus the ${ordinal(i)} term: \\(${tj} - ${ti}\\), not the other way round.` },
            { match: { type: "number" as const, value: a * a * (j * j - i * i) + c * (j - i) }, feedback: `\\(${a}n^{2}\\) means \\(${a} \\times n^{2}\\): square \\(n\\) first, then multiply by ${a}.` }
          ]
        : [];
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find ${asked} of this sequence.`,
          boxes: [
            { id: "both", label: `Working: the ${ordinal(i)} term and the ${ordinal(j)} term`, answer: { type: "tuple", items: [ti, tj].map((v) => ({ type: "number" as const, value: v })) } },
            { id: "ans", label: "", answer: { type: "number", value }, commonErrors: errors.filter((e) => e.match.value !== value).length ? errors.filter((e) => e.match.value !== value) : undefined }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "both", marks: 1 }] },
          markScheme: [`M1 for finding the ${ordinal(i)} term (${ti}) and the ${ordinal(j)} term (${tj})`, `A1 for ${value}`],
          explanation: `\\(n = ${i}\\): \\(${sub(i)} = ${ti}\\)\n\\(n = ${j}\\): \\(${sub(j)} = ${tj}\\)\n${difficulty === "medium" ? `\\(${ti} + ${tj < 0 ? `(${tj})` : tj} = ${value}\\)` : `\\(${tj} - ${ti < 0 ? `(${ti})` : ti} = ${value}\\)`}`
        }
      ]
    };
  }
});
