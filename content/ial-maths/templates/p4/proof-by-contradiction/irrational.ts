// PC2: irrational numbers and inequalities by contradiction, in marked steps (pattern catalogue: proof-by-contradiction.md).
// Free-form proofs wait for a proof answer type (backlog M-20).
// Spec: 4A Proof by contradiction.
import { defineTemplate } from "@/features/content/template";
import { expr, gcd, type Pattern } from "../../../lib/common";
import { choiceOf, gapsOf } from "../../../lib/choice";
import { co } from "../../../lib/models";

/**
 * easy: a + b√p is irrational, given that √p is: rearrange, then the contradiction.
 * medium: log_p q is irrational: turn it into powers, then the contradiction.
 * hard: m²x + n²/x ≥ 2mn for x > 0: the assumption turned into a square less than 0.
 */
type Params = { a: number; b: number; p: number; q: number; m: number; n: number };

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 12), b: rng.int(2, 9), p: rng.pick(PRIMES), q: rng.pick(PRIMES), m: rng.int(1, 6), n: rng.int(1, 9) }),
  accept: (v, difficulty) => (difficulty === "medium" ? v.p !== v.q : difficulty === "hard" ? gcd(v.m, v.n) === 1 : true),
  build(v, difficulty) {
    const { a, b, p, q, m, n } = v;
    if (difficulty === "easy") {
      return {
        stem: `Prove by contradiction that \\(${a} + ${b}\\sqrt{${p}}\\) is irrational. You may use the fact that \\(\\sqrt{${p}}\\) is irrational.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Assume that \\(${a} + ${b}\\sqrt{${p}} = r\\), where \\(r\\) is rational. Make \\(\\sqrt{${p}}\\) the subject.`,
            boxes: [{ id: "s", label: `\\(\\sqrt{${p}} =\\)`, answer: expr(`(r - ${a})/${b}`, ["r"]), commonErrors: [{ match: expr(`r/${b} - ${a}`, ["r"]), feedback: `Divide the whole of \\(r - ${a}\\) by \\(${b}\\).` }] }],
            rule: { kind: "all", marks: 2 }, markScheme: ["B1 (on the paper) for the assumption", `M1 A1 (2 marks) for \\(\\frac{r - ${a}}{${b}}\\)`],
            explanation: `\\(${b}\\sqrt{${p}} = r - ${a}\\), so \\(\\sqrt{${p}} = \\frac{r - ${a}}{${b}}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Complete the proof.",
            boxes: [{ id: "g", label: "", answer: gapsOf(`Since \\(r\\), \\(${a}\\) and \\(${b}\\) are all [[g1]], the right-hand side is [[g2]]. But \\(\\sqrt{${p}}\\) is [[g3]]. This is a contradiction, so the assumption is [[g4]].`, ["rational", "irrational", "true", "false"], ["rational", "rational", "irrational", "false"]) }],
            rule: { kind: "all", marks: 2 }, markScheme: ["A1 (on the paper) for: a rational number equals an irrational number", "A1 (2 marks, all gaps right) for the contradiction and conclusion"],
            explanation: `Subtracting and dividing rational numbers gives a rational number, so \\(\\frac{r - ${a}}{${b}}\\) is rational. \\(\\sqrt{${p}}\\) can't be both rational and irrational, so \\(${a} + ${b}\\sqrt{${p}}\\) is irrational.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const right = `\\(${q}^{b} = ${p}^{a}\\)`;
      const parity = p === 2 ? "The left-hand side is odd and the right-hand side is even" : q === 2 ? "The left-hand side is even and the right-hand side is odd" : `The left-hand side is a multiple of ${q} and the right-hand side is not`;
      const others = p === 2 || q === 2 ? ["Both sides are even", "Both sides are odd", "One side is negative"] : [`Both sides are multiples of ${q}`, "Both sides are even", "One side is negative"];
      return {
        stem: `Prove by contradiction that \\(\\log_{${p}} ${q}\\) is irrational.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Assume that \\(\\log_{${p}} ${q} = \\frac{a}{b}\\), where \\(a\\) and \\(b\\) are positive integers. Which equation follows?`,
            boxes: [{ id: "e", label: "", answer: choiceOf([right, `\\(${q}^{a} = ${p}^{b}\\)`, `\\(${q}b = ${p}a\\)`, `\\(${q}^{b} = a^{${p}}\\)`]) }],
            rule: { kind: "all", marks: 2 }, markScheme: ["B1 (on the paper) for the assumption", `M1 (2 marks) for ${right}`],
            explanation: `\\(\\log_{${p}} ${q} = \\frac{a}{b}\\) means \\(${p}^{\\frac{a}{b}} = ${q}\\). Raise both sides to the power \\(b\\): \\(${p}^{a} = ${q}^{b}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Why is this equation impossible?",
            boxes: [{ id: "w", label: "", answer: choiceOf([parity, ...others]) }],
            rule: { kind: "all", marks: 2 }, markScheme: [`A1 (on the paper) for: ${parity.toLowerCase()}`, "A1 (2 marks) for the contradiction, so the logarithm is irrational"],
            explanation: `The only prime factor of \\(${q}^{b}\\) is \\(${q}\\), and the only prime factor of \\(${p}^{a}\\) is \\(${p}\\). ${parity}. They can't be equal, so the assumption is false and \\(\\log_{${p}} ${q}\\) is irrational.`
          }
        ]
      };
    }
    const lhs = `${co(m * m)}x + \\frac{${n * n}}{x}`;
    const sq = `(${co(m)}x - ${n})^{2}`;
    return {
      stem: `Prove by contradiction that \\(${lhs} \\ge ${2 * m * n}\\) for all \\(x > 0\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Which assumption starts the proof?",
          boxes: [{ id: "a", label: "", answer: choiceOf([`There is a positive \\(x\\) with \\(${lhs} < ${2 * m * n}\\)`, `There is a positive \\(x\\) with \\(${lhs} \\le ${2 * m * n}\\)`, `\\(${lhs} < ${2 * m * n}\\) for all positive \\(x\\)`]) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: there is an \\(x > 0\\) with \\(${lhs} < ${2 * m * n}\\)`],
          explanation: "To deny \"for all\", you need just one exception, and the opposite of \\(\\ge\\) is \\(<\\)."
        },
        {
          id: "b", label: "(b)", stem: "Multiply the inequality in the assumption by \\(x\\) and move every term to the left. Write the left-hand side, which is then less than \\(0\\), in factorised form.",
          boxes: [{ id: "f", label: "Left-hand side:", answer: expr(`(${m}*x - ${n})^2`, ["x"], { form: "factorised" }) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(${co(m * m)}x^{2} - ${2 * m * n}x + ${n * n} < 0\\)`, `A1 (2 marks) for \\(${sq}\\)`],
          explanation: `\\(x\\) is positive, so the inequality sign stays the same: \\(${co(m * m)}x^{2} + ${n * n} < ${2 * m * n}x\\). So \\(${co(m * m)}x^{2} - ${2 * m * n}x + ${n * n} < 0\\), which is \\(${sq} < 0\\).`
        },
        {
          id: "c", label: "(c)", stem: "Complete the proof.",
          boxes: [{ id: "g", label: "", answer: gapsOf("The square of a real number is never [[g1]], so this is a [[g2]]. The assumption is [[g3]], and the statement is [[g4]].", ["negative", "positive", "contradiction", "converse", "true", "false"], ["negative", "contradiction", "false", "true"]) }],
          rule: { kind: "all", marks: 1 }, markScheme: ["A1 (1 mark, all gaps right) for the contradiction and conclusion"],
          explanation: "A square is always at least \\(0\\), so it can't be less than \\(0\\). The assumption must be false, so the statement is true."
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-contradiction-irrational",
  subject: "ial-maths", paper: 4, topic: "proof-by-contradiction", specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PC2: irrational numbers and inequalities",
  ...pattern
});
