// PC1: the assumption that starts a proof by contradiction, and false converses (pattern catalogue: proof-by-contradiction.md).
// Spec: 4A Proof by contradiction.
import { defineTemplate } from "@/features/content/template";
import { gcd, polyLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { choiceOf } from "../../../lib/choice";

/**
 * easy: negate a "for all" or "there is no" statement.
 * medium: negate an implication.
 * hard: negate an implication, then the smallest counter-example to its converse.
 */
type Params = { kind: number; a: number; b: number; k: number; e: number };

const PRIMES = [2, 3, 5, 7, 11, 13];
/** The smallest positive n with n^e divisible by k but n itself not divisible by k. */
function counter(k: number, e: number): number | null {
  for (let n = 1; n < k; n++) if (n ** e % k === 0) return n;
  return null;
}
const FALSE = [2, 3].flatMap((e) => Array.from({ length: 95 }, (_, i) => i + 4).filter((k) => counter(k, e) !== null).map((k) => ({ k, e })));

const pattern: Pattern<Params> = {
  pick(rng) {
    const f = rng.pick(FALSE);
    return { kind: rng.int(0, 3), a: rng.int(1, 12), b: rng.int(2, 9), k: f.k, e: f.e };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.kind !== 0 || v.b * v.b < 4 * v.a;
    if (difficulty === "medium") return v.kind !== 2 || gcd(v.a, 2) === 1;
    return true;
  },
  build(v, difficulty) {
    const { a, b, k, e } = v;
    if (difficulty === "easy") {
      const p = PRIMES[a % PRIMES.length];
      const q = [
        { s: `\\(x^{2} + ${a} > ${b}x\\) for all real numbers \\(x\\)`, o: [`There is a real number \\(x\\) with \\(x^{2} + ${a} \\le ${b}x\\)`, `\\(x^{2} + ${a} \\le ${b}x\\) for all real numbers \\(x\\)`, `There is a real number \\(x\\) with \\(x^{2} + ${a} > ${b}x\\)`, `There is a real number \\(x\\) with \\(x^{2} + ${a} < ${b}x\\)`], why: "To deny \"for all\", you need just one exception, and the opposite of \\(>\\) is \\(\\le\\)." },
        { s: `there is no greatest multiple of \\(${a + 1}\\)`, o: [`There is a greatest multiple of \\(${a + 1}\\)`, `There is a smallest multiple of \\(${a + 1}\\)`, `There are no multiples of \\(${a + 1}\\)`, `Every number is a multiple of \\(${a + 1}\\)`], why: "The opposite of \"there is no greatest\" is \"there is a greatest\"." },
        { s: `\\(${b} + \\sqrt{${p}}\\) is irrational`, o: [`\\(${b} + \\sqrt{${p}}\\) is rational`, `\\(${b} + \\sqrt{${p}}\\) is an integer`, `\\(\\sqrt{${p}}\\) is irrational`, `\\(${b} + \\sqrt{${p}}\\) is negative`], why: "A real number that is not irrational is rational. It doesn't have to be an integer." },
        { s: `there are no integers \\(m\\) and \\(n\\) with \\(${b * 2}m + ${b * 4}n = ${2 * b * a + 1}\\)`, o: [`There are integers \\(m\\) and \\(n\\) with \\(${b * 2}m + ${b * 4}n = ${2 * b * a + 1}\\)`, `There are integers \\(m\\) and \\(n\\) with \\(${b * 2}m + ${b * 4}n \\ne ${2 * b * a + 1}\\)`, `\\(${b * 2}m + ${b * 4}n = ${2 * b * a + 1}\\) for all integers \\(m\\) and \\(n\\)`, `\\(m\\) and \\(n\\) are not integers`], why: "The opposite of \"there are no such integers\" is \"there are such integers\"." }
      ][v.kind];
      return {
        stem: `A student wants to prove by contradiction that ${q.s}.`,
        parts: [{
          id: "a", label: "", stem: "Which assumption should start the proof?",
          boxes: [{ id: "a", label: "", answer: choiceOf(q.o) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${q.o[0]}`],
          explanation: `Start by assuming the opposite of the statement. ${q.why}`
        }]
      };
    }
    if (difficulty === "medium") {
      const p = PRIMES[a % PRIMES.length], pw = b % 2 ? 2 : 3;
      const q = [
        { s: `if \\(n^{${pw}}\\) is a multiple of \\(${p}\\), then \\(n\\) is a multiple of \\(${p}\\)`, yes: `\\(n^{${pw}}\\) is a multiple of \\(${p}\\)`, no: `\\(n^{${pw}}\\) is not a multiple of \\(${p}\\)`, T: `\\(n\\) is a multiple of \\(${p}\\)`, F: `\\(n\\) is not a multiple of \\(${p}\\)`, v: "an integer \\(n\\)" },
        { s: `if \\(n^{2} + ${2 * b}n\\) is odd, then \\(n\\) is odd`, yes: `\\(n^{2} + ${2 * b}n\\) is odd`, no: `\\(n^{2} + ${2 * b}n\\) is even`, T: "\\(n\\) is odd", F: "\\(n\\) is even", v: "an integer \\(n\\)" },
        { s: `if \\(${a}n + ${b}\\) is ${b % 2 ? "even" : "odd"}, then \\(n\\) is odd`, yes: `\\(${a}n + ${b}\\) is ${b % 2 ? "even" : "odd"}`, no: `\\(${a}n + ${b}\\) is ${b % 2 ? "odd" : "even"}`, T: "\\(n\\) is odd", F: "\\(n\\) is even", v: "an integer \\(n\\)" },
        { s: `if \\(x\\) is irrational, then \\(${polyLatex([b, a])}\\) is irrational`, yes: "\\(x\\) is irrational", no: "\\(x\\) is rational", T: `\\(${polyLatex([b, a])}\\) is irrational`, F: `\\(${polyLatex([b, a])}\\) is rational`, v: "a real number \\(x\\)" }
      ][v.kind];
      const o = [`There is ${q.v} for which ${q.yes} and ${q.F}`, `There is ${q.v} for which ${q.no} and ${q.F}`, `There is ${q.v} for which ${q.no} and ${q.T}`, `For every such number, if ${q.yes} then ${q.F}`];
      return {
        stem: `A student wants to prove by contradiction that ${q.s}.`,
        parts: [{
          id: "a", label: "", stem: "Which assumption should start the proof?",
          boxes: [{ id: "a", label: "", answer: choiceOf(o) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${o[0]}`],
          explanation: "\"If P then Q\" fails only when P is true and Q is false. So keep the first part, deny the second part, and assume that one such number exists."
        }]
      };
    }
    const c = counter(k, e) as number;
    const o = [`There is an integer \\(n\\) for which \\(n\\) is a multiple of \\(${k}\\) and \\(n^{${e}}\\) is not`, `There is an integer \\(n\\) for which \\(n^{${e}}\\) is a multiple of \\(${k}\\) and \\(n\\) is not`, `There is an integer \\(n\\) for which neither \\(n\\) nor \\(n^{${e}}\\) is a multiple of \\(${k}\\)`];
    return {
      stem: `Statement: if \\(n\\) is a multiple of \\(${k}\\), then \\(n^{${e}}\\) is a multiple of \\(${k}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Which assumption would start a proof of this statement by contradiction?",
          boxes: [{ id: "a", label: "", answer: choiceOf(o) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${o[0]}`],
          explanation: "\"If P then Q\" fails only when P is true and Q is false."
        },
        {
          id: "b", label: "(b)", stem: "The converse of the statement is false. Find the smallest positive integer \\(n\\) that shows this.",
          boxes: [{ id: "n", label: "\\(n =\\)", answer: { type: "number", value: c }, commonErrors: [{ match: { type: "number", value: k }, feedback: `\\(n\\) must not be a multiple of \\(${k}\\), but \\(n^{${e}}\\) must be.` }] }],
          rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for the converse: if \\(n^{${e}}\\) is a multiple of \\(${k}\\), then so is \\(n\\)`, `A1 (2 marks) for \\(n = ${c}\\)`],
          explanation: `The converse says: if \\(n^{${e}}\\) is a multiple of \\(${k}\\), then \\(n\\) is a multiple of \\(${k}\\). But \\(${c}^{${e}} = ${c ** e} = ${k} \\times ${c ** e / k}\\), and \\(${c}\\) is not a multiple of \\(${k}\\). No smaller positive integer works.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-contradiction-assumption",
  subject: "ial-maths", paper: 4, topic: "proof-by-contradiction", specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PC1: the starting assumption; converse",
  ...neatly(pattern)
});
