// PF1: proof by exhaustion over cases, asked as structured steps (pattern catalogue: proof.md).
// A free-form proof can't be marked: each case's value is written as d × (bracket in k), then a conclusion is chosen.
// Spec: 2A Proof by exhaustion.
import { defineTemplate } from "@/features/content/template";
import { expr, polyLatex, polyValue, type Pattern } from "../../../lib/common";

/**
 * easy: n² + bn + 2c (b odd) is even: n = 2k, 2k + 1.
 * medium: if m is not a multiple of 3, m² + 3pm + 3q + 2 is a multiple of 3: m = 3k + 1, 3k + 2.
 * hard: n³ + (3t − 1)n + 3c is a multiple of 3 for every integer n: n = 3k, 3k + 1, 3k + 2.
 */
type Params = { b: number; c: number; p: number; q: number; t: number };

/** E(αk + β) as a polynomial in k (highest first). */
function compose(E: number[], al: number, be: number): number[] {
  let out = [0];
  for (const c of E) {
    // out = out·(αk + β) + c
    const prod = new Array(out.length + 1).fill(0);
    out.forEach((x, i) => { prod[i] += x * al; prod[i + 1] += x * be; });
    prod[prod.length - 1] += c;
    out = prod;
  }
  while (out.length > 1 && out[0] === 0) out.shift();
  return out;
}

const pattern: Pattern<Params> = {
  pick(rng) {
    return { b: rng.pick([-7, -5, -3, -1, 1, 3, 5, 7, 9]), c: rng.int(-4, 4), p: rng.int(-3, 3), q: rng.int(-3, 3), t: rng.pick([-2, -1, 1, 2, 3]) };
  },
  accept: () => true,
  build(v, difficulty) {
    const [E, d, cases, claim, hyp]: [number[], number, [number, number][], string, string] =
      difficulty === "easy"
        ? [[1, v.b, 2 * v.c], 2, [[2, 0], [2, 1]], "is even", "for every integer \\(n\\)"]
        : difficulty === "medium"
          ? [[1, 3 * v.p, 3 * v.q + 2], 3, [[3, 1], [3, 2]], "is a multiple of 3", "for every integer \\(n\\) that is not a multiple of 3"]
          : [[1, 0, 3 * v.t - 1, 3 * v.c], 3, [[3, 0], [3, 1], [3, 2]], "is a multiple of 3", "for every integer \\(n\\)"];
    const EL = polyLatex(E, "n");
    const caseL = ([a, b]: [number, number]) => `n = ${a}k${b ? ` + ${b}` : ""}`;
    const brackets = cases.map(([a, b]) => compose(E, a, b).map((c) => c / d));
    const boxes = cases.map((c, i) => ({
      id: `c${i + 1}`,
      label: `When \\(${caseL(c)}\\), \\(${EL} = ${d}\\times\\)`,
      answer: expr(polyValue(brackets[i], "k"), ["k"])
    }));
    const options = [
      { id: "every-case", text: `Every integer in the claim falls into one of these cases, and in each case the value is ${d} times an integer, so the claim is true.` },
      { id: "checked-values", text: "The claim is true because it works for the values of \\(n\\) that were checked." },
      { id: "one-case", text: `The claim is true because one case gives ${d} times an integer.` }
    ];
    return {
      stem: `Prove by exhaustion that \\(${EL}\\) ${claim} ${hyp}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write \\(${EL}\\) as \\(${d} \\times (\\ldots)\\) in each case, with the bracket in terms of \\(k\\).`,
          boxes,
          rule: { kind: "each", marks: Object.fromEntries(boxes.map((b) => [b.id, 1])) },
          markScheme: [`M1 (on the paper) for the cases \\(${cases.map(caseL).join("\\), \\(")}\\)`, ...cases.map((c, i) => `A1 (1 mark) for \\(${caseL(c)}\\): \\(${d}(${polyLatex(brackets[i], "k")})\\)`)],
          explanation: cases.map((c, i) => `When \\(${caseL(c)}\\): \\(${EL} = ${polyLatex(compose(E, c[0], c[1]), "k")} = ${d}(${polyLatex(brackets[i], "k")})\\).`).join(" ")
        },
        {
          id: "b",
          label: "(b)",
          stem: "Which statement completes the proof?",
          boxes: [{ id: "c", label: "Conclusion:", answer: { type: "choice", options, answer: "every-case" } }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["A1 (1 mark) for a conclusion that covers every case"],
          explanation: `The cases cover ${difficulty === "medium" ? "every integer that isn't a multiple of 3" : "every integer"}, and each gives ${d} times an integer (\\(k\\) is an integer, so each bracket is too). Checking some values is not a proof.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-proof-exhaustion",
  subject: "ial-maths",
  paper: 2,
  topic: "proof",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PF1: proof by exhaustion over cases",
  ...pattern
});
