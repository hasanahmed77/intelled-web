// PR1, PR3, PR4 on Paper 2 (pattern catalogue: probability.md).
// Easy: experiment results: the relative frequency of an outcome (B1), then an estimate for the number
// of times in a larger number of trials (M1 A1).
// Medium: a biased six-sided dice with a table: P(even) (M1 A1), then P(a six on both of two throws)
// (M1 A1).
// Hard: the table has x, 2x and x + 0.05 in it: x (M1 A1), then P(the two throws show 2 and 5, in
// either order) (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { p: number[]; h: number[]; n: number; big: number; k: number };

const tidy = (v: number) => Math.round(v * 1e8) / 1e8;
const num = (value: number) => ({ type: "number" as const, value: tidy(value) });
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });

/** Hard: hundredths for faces 1–6, with faces 4, 5, 6 as x, 2x and x + 5 (hundredths); null if x isn't whole. */
function hardTable(p: number[]): number[] | null {
  const known = p[0] + p[1] + p[2];
  const rest = 100 - known - 5;
  if (rest <= 0 || rest % 4 !== 0) return null;
  const x = rest / 4;
  return [p[0], p[1], p[2], x, 2 * x, x + 5];
}

export default defineTemplate<Params>({
  id: "mb2-probability-dice",
  subject: "maths-b",
  paper: 2,
  topic: "probability",
  specRefs: ["10E", "10F", "10G", "10K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PR1, PR3, PR4: relative frequency, a biased dice table with x, mutually exclusive and independent events",
  // p: hundredths for faces 1, 2, 3 (and more for medium)
  pick: (rng) => ({ p: [rng.int(1, 6) * 5, rng.int(1, 6) * 5, rng.int(1, 6) * 5, rng.int(1, 6) * 5, rng.int(1, 6) * 5], h: [rng.int(4, 30), rng.int(4, 30), rng.int(4, 30)], n: rng.pick([20, 25, 40, 50, 80, 100, 200]), big: rng.pick([300, 400, 500, 600, 1000, 1500]), k: rng.int(3, 60) }),
  accept: ({ p, h, n, big, k }, difficulty) => {
    if (difficulty === "easy") return k < n && (k * big) % n === 0;
    if (difficulty === "medium") {
      const six = 100 - p.reduce((s, v) => s + v, 0);
      return six >= 5;
    }
    const t = hardTable(h);
    return t !== null && t[3] >= 5;
  },
  build: ({ p, h, n, big, k }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const rf = k / n;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the relative frequency of the drawing pin landing point up.",
          boxes: [{ id: "rf", label: "", answer: num(rf) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(\\frac{${k}}{${n}}\\) oe`],
          explanation: `Relative frequency = number of times ÷ number of trials = \\(\\frac{${k}}{${n}} = ${tidy(rf)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The drawing pin is dropped ${big} times. Work out an estimate for the number of times it lands point up.`,
          boxes: [{ id: "e", label: "", answer: num(rf * big) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${k}}{${n}} \\times ${big}\\)`, `A1 for ${tidy(rf * big)}`],
          explanation: `\\(\\frac{${k}}{${n}} \\times ${big} = ${tidy(rf * big)}\\)`
        }
      );
      return { stem: `Sam drops a drawing pin ${n} times. It lands point up ${k} times.`, parts };
    }
    const table = difficulty === "medium" ? [...p, 100 - p.reduce((s, v) => s + v, 0)] : (hardTable(h) as number[]);
    const cells: Array<number | string | null> = difficulty === "medium" ? table.map((v, i) => (i === 5 ? null : v / 100)) : [h[0] / 100, h[1] / 100, h[2] / 100, "x", "2x", "x + 0.05"];
    const svg = renderValueTable({ rows: [{ label: "Number", values: [1, 2, 3, 4, 5, 6] }, { label: "Probability", values: cells }] });
    const alt = `A probability table for a biased dice: ${cells.map((v, i) => `${i + 1}: ${v ?? "blank"}`).join(", ")}.`;
    const pr = table.map((v) => v / 100);
    if (difficulty === "medium") {
      const even = pr[1] + pr[3] + pr[5];
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the probability that the dice lands on an even number.",
          boxes: [{ id: "even", label: "", answer: num(even) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(P(6) = ${tidy(pr[5])}\\) or \\(${pr[1]} + ${pr[3]} + \\) their \\(P(6)\\)`, `A1 for ${tidy(even)}`],
          explanation: `\\(P(6) = 1 - (${pr.slice(0, 5).join(" + ")}) = ${tidy(pr[5])}\\)\n\\(P(\\text{even}) = ${pr[1]} + ${pr[3]} + ${tidy(pr[5])} = ${tidy(even)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "The dice is thrown twice. Work out the probability that it lands on 6 both times.",
          boxes: [{ id: "both", label: "", answer: num(pr[5] * pr[5]) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${tidy(pr[5])} \\times ${tidy(pr[5])}\\) (ft their \\(P(6)\\))`, `A1 for ${tidy(pr[5] * pr[5])}`],
          explanation: `The throws are independent, so multiply: \\(${tidy(pr[5])} \\times ${tidy(pr[5])} = ${tidy(pr[5] * pr[5])}\\)`
        }
      );
      return { stem: "The table shows the probabilities of the scores on a biased six-sided dice.", diagram: { svg, alt }, parts };
    }
    const x = pr[3];
    const both = 2 * pr[1] * pr[4];
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: num(x) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${h[0] / 100} + ${h[1] / 100} + ${h[2] / 100} + x + 2x + x + 0.05 = 1\\)`, `A1 for ${tidy(x)}`],
        explanation: `The probabilities add up to 1: \\(${tidy((h[0] + h[1] + h[2]) / 100 + 0.05)} + 4x = 1\\)\n\\(4x = ${tidy(1 - (h[0] + h[1] + h[2]) / 100 - 0.05)}\\), so \\(x = ${tidy(x)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "The dice is thrown twice. Work out the probability that it lands on 2 one time and on 5 the other time.",
        boxes: [{ id: "p", label: "", answer: three(both), commonErrors: [{ match: three(pr[1] * pr[4]), feedback: "That's 2 then 5 only. It could also be 5 then 2." }] }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(2 \\times ${pr[1]} \\times ${tidy(pr[4])}\\) (ft their \\(x\\))`, `A1 for ${tidy(both)}`],
        explanation: `\\(P(5) = 2x = ${tidy(pr[4])}\\)\n2 then 5, or 5 then 2: \\(2 \\times ${pr[1]} \\times ${tidy(pr[4])} = ${tidy(both)}\\)`
      }
    );
    return { stem: "The table shows the probabilities of the scores on a biased six-sided dice.", diagram: { svg, alt }, parts };
  }
});
