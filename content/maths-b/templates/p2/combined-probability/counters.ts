// CP2, CP3, CP4: two counters from a bag (pattern catalogue: combined-probability.md).
// Easy: with replacement: both red (M1 A1), then one of each colour (M1 working P(R then B), M1, A1).
// Medium: without replacement: both the same colour (M1 working P(R, R), M1, A1), and the very simple
// conditional: given that the first is red, the second is red (B1).
// Hard: n counters, r of them red, without replacement; P(both red) is given: n (M1 equation, M1
// quadratic, A1), then P(at least one is not red) (B1 ft).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { r: number; b: number; n: number; c: number };

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const frac = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return `\\frac{${top / g}}{${bottom / g}}`;
};

const COLOURS = [
  ["red", "blue"],
  ["green", "yellow"],
  ["black", "white"]
];

export default defineTemplate<Params>({
  id: "mb2-combined-probability-counters",
  subject: "maths-b",
  paper: 2,
  topic: "combined-probability",
  specRefs: ["10H", "10I", "10J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CP2, CP3, CP4: two counters with and without replacement, a simple conditional probability, and the number of counters from a probability",
  pick: (rng) => ({ r: rng.int(2, 9), b: rng.int(2, 9), n: rng.int(5, 20), c: rng.int(0, 2) }),
  accept: ({ r, b, n }, difficulty) => {
    if (difficulty !== "hard") return r !== b;
    // P(both red) = r(r − 1) / (n(n − 1)) must be a unit fraction 1/k, with r < n
    const top = r * (r - 1);
    const bottom = n * (n - 1);
    return r < n - 1 && bottom % top === 0 && r <= 6;
  },
  build: ({ r, b, n, c }, difficulty) => {
    const [R, B] = COLOURS[c];
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const t = r + b;
      const rr = (r * r) / (t * t);
      const rb = (r * b) / (t * t);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the probability that both counters are ${R}.`,
          boxes: [{ id: "rr", label: "", answer: three(rr) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${r}}{${t}} \\times \\frac{${r}}{${t}}\\)`, `A1 for \\(${frac(r * r, t * t)}\\) oe`],
          explanation: `The first counter is put back, so the second draw is the same: \\(\\frac{${r}}{${t}} \\times \\frac{${r}}{${t}} = ${frac(r * r, t * t)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the probability that the two counters are different colours.",
          boxes: [
            { id: "rb", label: `Working: the probability of ${R} then ${B}`, answer: three(rb) },
            { id: "diff", label: "Probability:", answer: three(2 * rb), commonErrors: [{ match: three(rb), feedback: `That's ${R} then ${B} only. ${B[0].toUpperCase() + B.slice(1)} then ${R} is different colours too.` }] }
          ],
          rule: { kind: "final", final: "diff", marks: 3, method: [{ box: "rb", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{${r}}{${t}} \\times \\frac{${b}}{${t}}\\)`, `M1 for \\(2 \\times \\frac{${r}}{${t}} \\times \\frac{${b}}{${t}}\\)`, `A1 for \\(${frac(2 * r * b, t * t)}\\) oe`],
          explanation: `${R} then ${B}: \\(\\frac{${r}}{${t}} \\times \\frac{${b}}{${t}} = ${frac(r * b, t * t)}\\); ${B} then ${R} is the same.\n\\(2 \\times ${frac(r * b, t * t)} = ${frac(2 * r * b, t * t)}\\)`
        }
      );
      return { stem: `There are ${r} ${R} counters and ${b} ${B} counters in a box.\nAsha picks a counter at random, notes its colour and returns it to the box. Then she picks again at random.`, parts };
    }
    if (difficulty === "medium") {
      const t = r + b;
      const rr = (r * (r - 1)) / (t * (t - 1));
      const bb = (b * (b - 1)) / (t * (t - 1));
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the probability that both counters are the same colour.",
          boxes: [
            { id: "rr", label: `Working: the probability that both are ${R}`, answer: three(rr) },
            { id: "same", label: "Probability:", answer: three(rr + bb), commonErrors: [{ match: three((r * r + b * b) / (t * t)), feedback: "The first counter isn't put back, so there is one counter fewer for the second draw." }] }
          ],
          rule: { kind: "final", final: "same", marks: 3, method: [{ box: "rr", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{${r}}{${t}} \\times \\frac{${r - 1}}{${t - 1}}\\) or \\(\\frac{${b}}{${t}} \\times \\frac{${b - 1}}{${t - 1}}\\)`, "M1 for adding the two products", `A1 for \\(${frac(r * (r - 1) + b * (b - 1), t * (t - 1))}\\) oe`],
          explanation: `Both ${R}: \\(\\frac{${r}}{${t}} \\times \\frac{${r - 1}}{${t - 1}} = ${frac(r * (r - 1), t * (t - 1))}\\)\nBoth ${B}: \\(\\frac{${b}}{${t}} \\times \\frac{${b - 1}}{${t - 1}} = ${frac(b * (b - 1), t * (t - 1))}\\)\nSame colour: \\(${frac(r * (r - 1) + b * (b - 1), t * (t - 1))}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The first counter taken is ${R}. Write down the probability that the second counter is also ${R}.`,
          boxes: [{ id: "cond", label: "", answer: three((r - 1) / (t - 1)) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${frac(r - 1, t - 1)}\\) oe`],
          explanation: `After one ${R} counter is taken, ${t - 1} counters are left and ${r - 1} of them are ${R}: \\(${frac(r - 1, t - 1)}\\)`
        }
      );
      return { stem: `There are ${r} ${R} counters and ${b} ${B} counters in a box.\nAsha picks a counter at random and keeps it. Then she picks a second counter at random from the ones left.`, parts };
    }
    const k = (n * (n - 1)) / (r * (r - 1));
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Work out the value of \\(n\\)",
        boxes: [{ id: "n", label: "\\(n =\\)", answer: { type: "number", value: n } }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`M1 for \\(\\frac{${r}}{n} \\times \\frac{${r - 1}}{n - 1} = \\frac{1}{${k}}\\)`, `M1 for \\(n^{2} - n - ${r * (r - 1) * k} = 0\\) oe`, `A1 for ${n} (reject the negative root)`],
        explanation: `\\(\\frac{${r}}{n} \\times \\frac{${r - 1}}{n - 1} = \\frac{1}{${k}}\\), so \\(n(n - 1) = ${r * (r - 1) * k}\\)\n\\(n^{2} - n - ${r * (r - 1) * k} = 0\\)\n\\((n - ${n})(n + ${n - 1}) = 0\\), and \\(n\\) is positive, so \\(n = ${n}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Write down the probability that Kai does not pick two ${R} counters.`,
        boxes: [{ id: "p", label: "", answer: three(1 - 1 / k) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${frac(k - 1, k)}\\) oe`],
        explanation: `The complement: \\(1 - \\frac{1}{${k}} = ${frac(k - 1, k)}\\)`
      }
    );
    return {
      stem: `A box holds \\(n\\) counters: ${r} are ${R} and all the others are ${B}.\nKai picks a counter at random and keeps it, then picks a second counter at random from the ones left.\nThe chance that he picks two ${R} counters is \\(\\frac{1}{${k}}\\)`,
      parts
    };
  }
});
