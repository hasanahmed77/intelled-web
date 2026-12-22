// PC3: equations with no integer solutions, in marked steps (pattern catalogue: proof-by-contradiction.md).
// Spec: 4A Proof by contradiction.
import { defineTemplate } from "@/features/content/template";
import { exactQ, expr, gcd, Q, type Pattern } from "../../../lib/common";
import { choiceOf, gapsOf } from "../../../lib/choice";

/**
 * easy: d·p m + d·q n = c, with c not a multiple of d.
 * medium: x² - y² = 2p (p an odd prime): factorise, solve one pair of factors.
 * hard: 4x² - y² or x² - 4y² = k: both pairs, then the conclusion.
 */
type Params = { d: number; p: number; q: number; c: number; r: number; first: boolean };

const ODD = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ d: rng.int(3, 9), p: rng.int(1, 7), q: rng.int(1, 7), c: rng.int(10, 60), r: rng.pick(ODD), first: rng.bool() }),
  accept: (v, difficulty) => (difficulty === "easy" ? v.p !== v.q && gcd(v.p, v.q) === 1 && v.c % v.d !== 0 : true),
  build(v, difficulty) {
    const { d, p, q, c, r } = v;
    const X = (k: number, l: string) => `${k === 1 ? "" : k}${l}`;
    if (difficulty === "easy") {
      return {
        stem: `Prove by contradiction that there are no integers \\(m\\) and \\(n\\) with \\(${d * p}m + ${d * q}n = ${c}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Assume that such integers exist. Find the value that \\(${X(p, "m")} + ${X(q, "n")}\\) must have.`,
            boxes: [{ id: "v", label: `\\(${X(p, "m")} + ${X(q, "n")} =\\)`, answer: exactQ(Q(c, d)) }],
            rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for taking out the factor \\(${d}\\)`, `A1 (2 marks) for \\(\\frac{${c}}{${d}}\\)`],
            explanation: `\\(${d}(${X(p, "m")} + ${X(q, "n")}) = ${c}\\), so \\(${X(p, "m")} + ${X(q, "n")} = \\frac{${c}}{${d}}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Complete the proof.",
            boxes: [{ id: "g", label: "", answer: gapsOf(`Since \\(m\\) and \\(n\\) are integers, \\(${X(p, "m")} + ${X(q, "n")}\\) must be [[g1]]. But \\(\\frac{${c}}{${d}}\\) is [[g2]]. This is a contradiction, so there are [[g3]].`, ["an integer", "not an integer", "no such integers", "some such integers"], ["an integer", "not an integer", "no such integers"]) }],
            rule: { kind: "all", marks: 2 }, markScheme: ["A1 (on the paper) for: an integer equals a number that is not an integer", "A1 (2 marks, all gaps right) for the contradiction and conclusion"],
            explanation: `Multiplying and adding integers always gives an integer. \\(${c}\\) is not a multiple of \\(${d}\\), so \\(\\frac{${c}}{${d}}\\) is not an integer. The two sides can't be equal.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const k = 2 * r, x = Q(k + 1, 2), y = Q(k - 1, 2);
      return {
        stem: `Prove by contradiction that there are no positive integers \\(x\\) and \\(y\\) with \\(x^{2} - y^{2} = ${k}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Assume that such integers exist. Factorise \\(x^{2} - y^{2}\\).",
            boxes: [{ id: "f", label: "", answer: expr("(x - y)*(x + y)", ["x", "y"], { form: "factorised" }) }],
            rule: { kind: "all", marks: 1 }, markScheme: ["M1 (1 mark) for \\((x - y)(x + y)\\)"],
            explanation: "Use the difference of two squares: \\(x^{2} - y^{2} = (x - y)(x + y)\\)."
          },
          {
            id: "b", label: "(b)", stem: `One case is \\(x - y = 1\\) and \\(x + y = ${k}\\). Solve these equations.`,
            boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(x) }, { id: "y", label: "\\(y =\\)", answer: exactQ(y) }],
            rule: { kind: "each", marks: { x: 1, y: 1 } }, markScheme: [`M1 (1 mark) for \\(x = \\frac{${k + 1}}{2}\\)`, `A1 (1 mark) for \\(y = \\frac{${k - 1}}{2}\\)`],
            explanation: `Add the equations: \\(2x = ${k + 1}\\), so \\(x = \\frac{${k + 1}}{2}\\). Then \\(y = x - 1 = \\frac{${k - 1}}{2}\\). These are not integers.`
          },
          {
            id: "c", label: "(c)", stem: `The only other case is \\(x - y = 2\\) and \\(x + y = ${r}\\). Which argument deals with both cases together?`,
            boxes: [{ id: "w", label: "", answer: choiceOf(["The factors add up to 2x, and this sum is odd in each case", "The factors multiply to an even number in each case", "The two factors are different in each case", "The value of x is larger than y in each case"]) }],
            rule: { kind: "all", marks: 2 }, markScheme: ["A1 (on the paper) for: \\(2x\\) would be odd in every case", "A1 (2 marks) for the contradiction and conclusion"],
            explanation: `\\((x - y) + (x + y) = 2x\\), which is even when \\(x\\) is an integer. But \\(1 + ${k}\\) and \\(2 + ${r}\\) are both odd. This is a contradiction, so no such integers exist.`
          }
        ]
      };
    }
    // 4x² - y² = 2r: (2x - y)(2x + y); sums 4x = 1 + 2r or 2 + r (both odd); or x² - 4y² = 2r: sums 2x
    const k = 2 * r, first = v.first;
    const L = first ? "4x^{2} - y^{2}" : "x^{2} - 4y^{2}", f = first ? ["2x - y", "2x + y"] : ["x - 2y", "x + 2y"];
    const S = first ? "4x" : "2x", dv = first ? 4 : 2;
    const [x1, x2] = [Q(k + 1, dv), Q(r + 2, dv)];
    return {
      stem: `Prove by contradiction that there are no positive integers \\(x\\) and \\(y\\) with \\(${L} = ${k}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: `Assume that such integers exist. Factorise \\(${L}\\).`,
          boxes: [{ id: "f", label: "", answer: expr(first ? "(2x - y)*(2x + y)" : "(x - 2y)*(x + 2y)", ["x", "y"], { form: "factorised" }) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`M1 (1 mark) for \\((${f[0]})(${f[1]})\\)`],
          explanation: `Use the difference of two squares: \\(${L} = (${f[0]})(${f[1]})\\).`
        },
        {
          id: "b", label: "(b)", stem: `The second factor is positive, so the first is too, and it is the smaller one. Find the value of \\(x\\) in each possible case.`,
          boxes: [
            { id: "x1", label: `\\(${f[0]} = 1\\) and \\(${f[1]} = ${k}\\): \\(x =\\)`, answer: exactQ(x1) },
            { id: "x2", label: `\\(${f[0]} = 2\\) and \\(${f[1]} = ${r}\\): \\(x =\\)`, answer: exactQ(x2) }
          ],
          rule: { kind: "each", marks: { x1: 1, x2: 1 } }, markScheme: [`M1 A1 (1 mark each) for \\(x = \\frac{${x1[0]}}{${x1[1]}}\\) and \\(x = \\frac{${x2[0]}}{${x2[1]}}\\)`],
          explanation: `Add the two equations each time to get \\(${S}\\). First case: \\(${S} = ${k + 1}\\), so \\(x = \\frac{${x1[0]}}{${x1[1]}}\\). Second case: \\(${S} = ${r + 2}\\), so \\(x = \\frac{${x2[0]}}{${x2[1]}}\\).`
        },
        {
          id: "c", label: "(c)", stem: "Complete the proof.",
          boxes: [{ id: "g", label: "", answer: gapsOf(`The only factor pairs of \\(${k}\\) are the two pairs above. In each case \\(x\\) is [[g1]], which is a [[g2]] because \\(x\\) was assumed to be [[g3]]. So the assumption is [[g4]].`, ["an integer", "not an integer", "contradiction", "converse", "true", "false"], ["not an integer", "contradiction", "an integer", "false"]) }],
          rule: { kind: "all", marks: 2 }, markScheme: ["A1 (on the paper) for the contradiction in every case", "A1 (2 marks, all gaps right) for the conclusion"],
          explanation: `\\(${k} = 1 \\times ${k} = 2 \\times ${r}\\), and \\(${r}\\) is prime, so there are no other cases. \\(x\\) is not an integer in either case. This contradicts the assumption, so there are no such integers.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-contradiction-no-integers",
  subject: "ial-maths", paper: 4, topic: "proof-by-contradiction", specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PC3: no integer solutions",
  ...pattern
});
