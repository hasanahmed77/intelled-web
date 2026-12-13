// PR4, PR1 on Paper 1 (no calculator): independent events, product rule (pattern catalogue:
// probability.md). A fair spinner numbered 1 to n and a bag of red and blue counters.
// Easy: P(spinner on k and red) (M1 A1), P(spinner not on k and blue) (M1 A1).
// Medium: P(spinner more than m) (B1), P(more than m and blue) (M1 A1 ft), P(even and red) (M1 A1).
// Hard: P(spinner on k and red) is given: the number of red counters (M1 A1), then P(odd or red but
// not both) (M1 one product, M1 the sum, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { fractionValueSpec, gcd } from "../../../lib/fractions";

type Params = { n: number; r: number; b: number; k: number; m: number; who: number };

const WHO = ["Aisha", "Ben", "Chen", "Dina"];
const frac = (p: number, q: number) => {
  const g = gcd(p, q);
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`;
};
const ans = (p: number, q: number) => fractionValueSpec(p, q);
/** "\\frac{p}{q} = simplest", or just the fraction when it is already simplest. */
const simplify = (p: number, q: number) => (gcd(p, q) === 1 ? `\\frac{${p}}{${q}}` : `\\frac{${p}}{${q}} = ${frac(p, q)}`);
const counters = (n: number, colour: string) => `${n} ${colour} counter${n === 1 ? "" : "s"}`;

export default defineTemplate<Params>({
  id: "mb1-probability-independent",
  subject: "maths-b",
  paper: 1,
  topic: "probability",
  specRefs: ["10E", "10G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PR4, PR1: the product rule for two independent events (a spinner and a bag of counters)",
  pick: (rng) => ({ n: rng.int(4, 8), r: rng.int(1, 9), b: rng.int(1, 9), k: rng.int(1, 8), m: rng.int(1, 6), who: rng.int(0, WHO.length - 1) }),
  accept: ({ n, r, b, k, m }) => k <= n && m <= n - 2 && r !== b && r + b >= 5,
  build: ({ n, r, b, k, m, who }, difficulty) => {
    const t = r + b;
    const name = WHO[who];
    const setup = `${name} spins a fair spinner with ${n} equal sections numbered 1 to ${n}, and takes a counter at random from a bag.`;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the probability that the spinner lands on ${k} and the counter is red.`,
          boxes: [{ id: "both", label: "", answer: ans(r, n * t), commonErrors: [{ match: ans(t + r * n, n * t), feedback: "Both things happen: multiply the probabilities, don't add them." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{${n}} \\times \\frac{${r}}{${t}}\\)`, `A1 for \\(${frac(r, n * t)}\\) oe`],
          explanation: `\\(P(${k}) = \\frac{1}{${n}}\\) and \\(P(\\text{red}) = \\frac{${r}}{${t}}\\)\nThe spinner and the counter are independent, so multiply: \\(\\frac{1}{${n}} \\times \\frac{${r}}{${t}} = ${frac(r, n * t)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the probability that the spinner does not land on ${k} and the counter is blue.`,
          boxes: [{ id: "nb", label: "", answer: ans((n - 1) * b, n * t) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${n - 1}}{${n}} \\times \\frac{${b}}{${t}}\\)`, `A1 for \\(${frac((n - 1) * b, n * t)}\\) oe`],
          explanation: `\\(P(\\text{not } ${k}) = \\frac{${n - 1}}{${n}}\\) and \\(P(\\text{blue}) = \\frac{${b}}{${t}}\\)\n\\(\\frac{${n - 1}}{${n}} \\times \\frac{${b}}{${t}} = ${frac((n - 1) * b, n * t)}\\)`
        }
      );
      return { stem: `${setup}\nThe bag has ${counters(r, "red")} and ${counters(b, "blue")}.`, parts };
    }
    if (difficulty === "medium") {
      const more = n - m;
      const evens = Math.floor(n / 2);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Write down the probability that the spinner lands on a number greater than ${m}.`,
          boxes: [{ id: "more", label: "", answer: ans(more, n) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${frac(more, n)}\\) oe`],
          explanation: `The numbers greater than ${m} are ${Array.from({ length: more }, (_, i) => m + 1 + i).join(", ")}: ${more} out of ${n}, so \\(${frac(more, n)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the probability that the spinner lands on a number greater than ${m} and the counter is blue.`,
          boxes: [{ id: "mb", label: "", answer: ans(more * b, n * t) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${more}}{${n}} \\times \\frac{${b}}{${t}}\\) (ft their (a))`, `A1 for \\(${frac(more * b, n * t)}\\) oe`],
          explanation: `\\(\\frac{${more}}{${n}} \\times \\frac{${b}}{${t}} = ${frac(more * b, n * t)}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Work out the probability that the spinner lands on an even number and the counter is red.",
          boxes: [{ id: "er", label: "", answer: ans(evens * r, n * t) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${evens}}{${n}} \\times \\frac{${r}}{${t}}\\)`, `A1 for \\(${frac(evens * r, n * t)}\\) oe`],
          explanation: `The even numbers are ${Array.from({ length: evens }, (_, i) => 2 * (i + 1)).join(", ")}, so \\(P(\\text{even}) = \\frac{${evens}}{${n}}\\)\n\\(\\frac{${evens}}{${n}} \\times \\frac{${r}}{${t}} = ${frac(evens * r, n * t)}\\)`
        }
      );
      return { stem: `${setup}\nThe bag has ${counters(r, "red")} and ${counters(b, "blue")}.`, parts };
    }
    const odds = Math.ceil(n / 2);
    // P(odd and not red) + P(not odd and red)
    const oneTop = odds * b + (n - odds) * r;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "How many red counters are in the bag?",
        boxes: [{ id: "r", label: "", answer: { type: "number", value: r } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(P(\\text{red}) = ${frac(r, n * t)} \\div \\frac{1}{${n}}\\) \\((= ${frac(r, t)})\\) oe`, `A1 for ${r}`],
        explanation: `\\(\\frac{1}{${n}} \\times P(\\text{red}) = ${frac(r, n * t)}\\), so \\(P(\\text{red}) = ${frac(r, n * t)} \\times ${n} = ${frac(r, t)}\\)\n\\(${frac(r, t)}\\) of ${t} counters is ${r}`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Work out the probability that the spinner lands on an odd number or the counter is red, but not both.",
        boxes: [
          { id: "ob", label: "Working: P(odd and blue)", answer: ans(odds * b, n * t) },
          { id: "one", label: "Probability:", answer: ans(oneTop, n * t) }
        ],
        rule: { kind: "final", final: "one", marks: 3, method: [{ box: "ob", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{${odds}}{${n}} \\times \\frac{${b}}{${t}}\\) or \\(\\frac{${n - odds}}{${n}} \\times \\frac{${r}}{${t}}\\) (ft their (a))`, "M1 for the sum of the two products", `A1 for \\(${frac(oneTop, n * t)}\\) oe`],
        explanation: `\\(P(\\text{odd}) = \\frac{${odds}}{${n}}\\), \\(P(\\text{red}) = \\frac{${r}}{${t}}\\)\nOdd and blue: \\(\\frac{${odds}}{${n}} \\times \\frac{${b}}{${t}} = \\frac{${odds * b}}{${n * t}}\\)\nEven and red: \\(\\frac{${n - odds}}{${n}} \\times \\frac{${r}}{${t}} = \\frac{${(n - odds) * r}}{${n * t}}\\)\nTotal: \\(${simplify(oneTop, n * t)}\\)`
      }
    );
    return {
      stem: `${setup}\nThe bag has ${t} counters. Each counter is red or blue.\nThe probability that the spinner lands on ${k} and the counter is red is \\(${frac(r, n * t)}\\)`,
      parts
    };
  }
});
