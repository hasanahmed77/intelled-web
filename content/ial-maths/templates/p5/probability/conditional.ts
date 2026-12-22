// PB2: conditional probability and independence (pattern catalogue: probability.md).
// Spec: 5G Independence, tree diagrams and conditional probability.
import { defineTemplate } from "@/features/content/template";
import { Q, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { clearSf, prob, probL, tidy } from "../../../lib/stats";

/**
 * easy: P(A ∩ B) from the addition formula, then P(A | B).
 * medium: P(A ∩ B) from P(B | A), then a test for independence.
 * hard: independent events with an unknown probability: a quadratic, then a conditional probability.
 */
type Params = { a: number; b: number; i: number; k: number; ind: boolean };
const pc = (x: number) => tidy(x / 100);

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: 5 * rng.int(4, 14), b: 5 * rng.int(4, 14), i: rng.int(5, 40), k: rng.int(1, 5), ind: rng.bool() }),
  accept({ a, b, i, k, ind }, difficulty) {
    if (difficulty === "easy") return i < Math.min(a, b) - 3 && a + b - i < 97 && a !== b && i * 100 !== a * b && clearSf(i / b, 3) && clearSf(i / a, 3);
    if (difficulty === "medium") { const X = ind ? (a * b) / 100 : i; return Number.isInteger(X) && X < Math.min(a, b) - 3 && a + b - X < 97 && a !== b && (ind || Math.abs(i - (a * b) / 100) > 1.5) && Number.isInteger((X * 1000) / a); }
    // P(A) = p, P(B) = p + 0.1k, union = 2p + 0.1k - p(p + 0.1k)
    const q = a + 10 * k;
    return a <= 50 && q < 90;
  },
  build({ a, b, i, k, ind }, difficulty) {
    if (difficulty === "easy") {
      const u = a + b - i;
      return {
        stem: `The events \\(A\\) and \\(B\\) are such that \\(P(A) = ${pc(a)}\\), \\(P(B) = ${pc(b)}\\) and \\(P(A \\cup B) = ${pc(u)}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(P(A \\cap B)\\).", boxes: [{ id: "i", label: "\\(P(A \\cap B) =\\)", answer: prob(Q(i, 100)), commonErrors: [{ match: prob(Q(a * b, 10000)), feedback: "You can only multiply the probabilities if the events are independent. Use the addition formula." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${pc(u)} = ${pc(a)} + ${pc(b)} - P(A \\cap B)\\)`, `A1 (2 marks) for \\(${pc(i)}\\)`], explanation: `\\(P(A \\cup B) = P(A) + P(B) - P(A \\cap B)\\), so \\(P(A \\cap B) = ${pc(a)} + ${pc(b)} - ${pc(u)} = ${pc(i)}\\).` },
          { id: "b", label: "(b)", stem: "Find \\(P(A \\mid B)\\). Give a fraction, or a decimal to 3 significant figures.", boxes: [{ id: "c", label: "\\(P(A \\mid B) =\\)", answer: prob(Q(i, b)), commonErrors: [{ match: prob(Q(i, a)), feedback: "That is \\(P(B \\mid A)\\). For \\(P(A \\mid B)\\), divide by \\(P(B)\\)." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${pc(i)}}{${pc(b)}}\\)`, `A1 (2 marks) for \\(${probL(Q(i, b))}\\)`], explanation: `\\(P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{${pc(i)}}{${pc(b)}} = ${probL(Q(i, b))}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const X = ind ? (a * b) / 100 : i, given = tidy(X / a), prod = tidy((a * b) / 10000), u = a + b - X;
      const yes = "They are independent, because the two are equal", no = "They are not independent, because the two are different";
      return {
        stem: `The events \\(A\\) and \\(B\\) are such that \\(P(A) = ${pc(a)}\\), \\(P(B) = ${pc(b)}\\) and \\(P(B \\mid A) = ${given}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(P(A \\cap B)\\) and \\(P(A \\cup B)\\).", boxes: [{ id: "i", label: "\\(P(A \\cap B) =\\)", answer: prob(Q(X, 100)) }, { id: "u", label: "\\(P(A \\cup B) =\\)", answer: prob(Q(u, 100)) }], rule: { kind: "each", marks: { i: 2, u: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(${given} \\times ${pc(a)} = ${pc(X)}\\)`, `M1 A1 (2 marks) for \\(${pc(a)} + ${pc(b)} - ${pc(X)} = ${pc(u)}\\)`], explanation: `\\(P(A \\cap B) = P(B \\mid A) \\times P(A) = ${given} \\times ${pc(a)} = ${pc(X)}\\). Then \\(P(A \\cup B) = ${pc(a)} + ${pc(b)} - ${pc(X)} = ${pc(u)}\\).` },
          { id: "b", label: "(b)", stem: "Work out \\(P(A) \\times P(B)\\), and compare it with \\(P(A \\cap B)\\). Are \\(A\\) and \\(B\\) independent?", boxes: [{ id: "m", label: "\\(P(A) \\times P(B) =\\)", answer: prob(Q(a * b, 10000)) }, { id: "w", label: "", answer: choiceOf([ind ? yes : no, ind ? no : yes, "They are independent, because both events can happen", "They are not independent, because both events can happen"]) }], rule: { kind: "each", marks: { m: 1, w: 1 } as Record<string, number> }, markScheme: [`M1 (1 mark) for \\(${pc(a)} \\times ${pc(b)} = ${prod}\\)`, `A1 (1 mark) for: ${(ind ? yes : no).toLowerCase()}`], explanation: `\\(P(A) \\times P(B) = ${pc(a)} \\times ${pc(b)} = ${prod}\\), and \\(P(A \\cap B) = ${pc(X)}\\). These are ${ind ? "equal, so the events are independent" : "different, so the events aren't independent"}.` }
        ]
      };
    }
    const d = 10 * k, q = a + d, inter = tidy((a * q) / 10000), u = tidy(pc(a) + pc(q) - inter);
    // p² - (2 - 0.1k)p + (u - 0.1k) = 0
    const B = tidy(2 - pc(d)), C = tidy(u - pc(d)), other = tidy(B - pc(a));
    const num = (v: number) => ({ type: "number" as const, value: v });
    return {
      stem: `\\(A\\) and \\(B\\) are independent events with \\(P(A) = p\\), \\(P(B) = p + ${pc(d)}\\) and \\(P(A \\cup B) = ${u}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Write down a quadratic equation in \\(p\\).", boxes: [{ id: "e", label: "Equation:", answer: { type: "equation", value: `p^2 - ${B}*p + ${C} = 0`, variables: ["p"] } }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 M1 (on the paper) for \\(${u} = p + (p + ${pc(d)}) - p(p + ${pc(d)})\\)`, `A1 (3 marks) for \\(p^{2} - ${B}p + ${C} = 0\\) or equivalent`], explanation: `The events are independent, so \\(P(A \\cap B) = p(p + ${pc(d)})\\). The addition formula gives \\(${u} = p + p + ${pc(d)} - p(p + ${pc(d)})\\), which is \\(p^{2} - ${B}p + ${C} = 0\\).` },
        { id: "b", label: "(b)", stem: "Find the value of \\(p\\).", boxes: [{ id: "p", label: "\\(p =\\)", answer: num(pc(a)), commonErrors: [{ match: num(other), feedback: "A probability can't be greater than \\(1\\), so reject this solution." }] }], rule: { kind: "all", marks: 2 }, markScheme: ["M1 (on the paper) for solving the quadratic", `A1 (2 marks) for \\(p = ${pc(a)}\\) only`], explanation: `The solutions are \\(p = ${pc(a)}\\) and \\(p = ${other}\\). A probability is at most \\(1\\), so \\(p = ${pc(a)}\\).` },
        { id: "c", label: "(c)", stem: "Find \\(P(A \\cap B')\\).", boxes: [{ id: "c", label: "\\(P(A \\cap B') =\\)", answer: prob(Q(a * (100 - q), 10000)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${pc(a)} \\times ${pc(100 - q)} = ${tidy((a * (100 - q)) / 10000)}\\)`], explanation: `\\(A\\) and \\(B'\\) are also independent, so \\(P(A \\cap B') = ${pc(a)} \\times ${pc(100 - q)} = ${tidy((a * (100 - q)) / 10000)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-probability-conditional",
  subject: "ial-maths", paper: 5, topic: "probability", specRefs: ["5F", "5G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PB2: conditional probability and independence",
  ...pattern
});
