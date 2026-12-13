// PR1, PR2, PR3: probability scale, complements, tables and expected frequency (pattern catalogue: probability.md).
// Easy: P(event) given: P(not the event) (B1), then the expected number in n trials (M1 A1).
// Medium: a probability table with one gap: the gap (M1 A1), P(A or B) (B1 ft), the expected number
// in n trials (M1 A1).
// Hard: the table has 2x and x (or 3x and x) in it: x (M1 A1), then P(A or B) (B1 ft) and an expected
// frequency (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { p: number[]; n: number; c: number; a: number; b: number; k: number };

const CONTEXTS = [
  { thing: "a biased spinner", labels: ["red", "blue", "green", "yellow"], header: "Colour", act: "spun", verb: "lands on", not: "does not land on" },
  { thing: "a biased four-sided dice", labels: ["1", "2", "3", "4"], header: "Score", act: "thrown", verb: "lands on", not: "does not land on" },
  { thing: "a bag of counters, from which one counter is taken at random and then put back,", labels: ["red", "blue", "white", "black"], header: "Colour", act: "used", verb: "gives", not: "does not give" }
];

const tidy = (v: number) => Math.round(v * 1e6) / 1e6;
const num = (value: number) => ({ type: "number" as const, value: tidy(value) });

export default defineTemplate<Params>({
  id: "mb1-probability-tables",
  subject: "maths-b",
  paper: 1,
  topic: "probability",
  specRefs: ["10E", "10F", "10K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PR1, PR2, PR3: complements, a probability table with a gap or with x, mutually exclusive events and expected frequency",
  // p: probabilities in hundredths
  pick: (rng) => ({ p: [rng.int(1, 9) * 5, rng.int(1, 9) * 5, rng.int(1, 6) * 5], n: rng.pick([40, 60, 80, 120, 150, 200, 300, 400, 500]), c: rng.int(0, CONTEXTS.length - 1), a: rng.int(0, 3), b: rng.int(0, 3), k: rng.int(2, 3) }),
  accept: ({ p, n, a, b, k }, difficulty) => {
    if (difficulty === "easy") return (p[0] * n) % 100 === 0 && p[0] !== 50;
    const rest = 100 - p[0] - p[1];
    if (a === b) return false;
    if (difficulty === "medium") {
      const last = rest - p[2];
      const all = [p[0], p[1], p[2], last];
      return last >= 5 && (all[a] * n) % 100 === 0 && new Set(all).size >= 3;
    }
    // hard: the last two are k·x and x: (k + 1)x = rest
    if (rest <= 0 || rest % (k + 1) !== 0) return false;
    const x = rest / (k + 1);
    const all = [p[0], p[1], k * x, x];
    return x >= 5 && (all[a] * n) % 100 === 0;
  },
  build: ({ p, n, c, a, b, k }, difficulty) => {
    const ctx = CONTEXTS[c];
    const ev = (l: string) => `${ctx.verb} ${ctx.verb === "gives" ? `a ${l} counter` : l}`;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const q = p[0] / 100;
      const label = ctx.labels[a];
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Write down the probability that it ${ctx.not} ${ctx.verb === "gives" ? `a ${label} counter` : label}.`,
          boxes: [{ id: "q", label: "", answer: num(1 - q) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${tidy(1 - q)} oe`],
          explanation: `The probabilities of it happening and not happening add up to 1: \\(1 - ${q} = ${tidy(1 - q)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `It is ${ctx.act} ${n} times. Work out an estimate for the number of times it ${ev(label)}.`,
          boxes: [{ id: "e", label: "", answer: num(q * n) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${q} \\times ${n}\\)`, `A1 for ${tidy(q * n)}`],
          explanation: `Expected frequency = probability × number of trials: \\(${q} \\times ${n} = ${tidy(q * n)}\\)`
        }
      );
      return { stem: `The probability that ${ctx.thing} ${ev(label)} is ${q}`.replace(/, gives/, " gives"), parts };
    }
    const rest = 100 - p[0] - p[1];
    const x = rest / (k + 1);
    const all = difficulty === "medium" ? [p[0], p[1], p[2], rest - p[2]] : [p[0], p[1], k * x, x];
    const cells: Array<string | number | null> =
      difficulty === "medium" ? all.map((v, i) => (i === 3 ? null : v / 100)) : [p[0] / 100, p[1] / 100, `${k}x`, "x"];
    const svg = renderValueTable({ rows: [{ label: ctx.header, values: ctx.labels }, { label: "Probability", values: cells }] });
    const alt = `A probability table: ${ctx.labels.map((l, i) => `${l} ${cells[i] ?? "blank"}`).join(", ")}.`;
    const pa = all[a] / 100;
    const pb = all[b] / 100;
    if (difficulty === "medium") {
      const gap = all[3] / 100;
      parts.push({
        id: "a",
        label: "(a)",
        stem: `Work out the probability that it ${ev(ctx.labels[3])}.`,
        boxes: [{ id: "g", label: "", answer: num(gap) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(1 - (${all.slice(0, 3).map((v) => v / 100).join(" + ")})\\)`, `A1 for ${gap}`],
        explanation: `The probabilities add up to 1: \\(1 - (${all.slice(0, 3).map((v) => v / 100).join(" + ")}) = ${gap}\\)`
      });
    } else {
      parts.push({
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: num(x / 100) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${p[0] / 100} + ${p[1] / 100} + ${k}x + x = 1\\)`, `A1 for ${x / 100}`],
        explanation: `The probabilities add up to 1: \\(${p[0] / 100} + ${p[1] / 100} + ${k + 1}x = 1\\)\n\\(${k + 1}x = ${rest / 100}\\), so \\(x = ${x / 100}\\)`
      });
    }
    parts.push(
      {
        id: "b",
        label: "(b)",
        stem: `Work out the probability that it ${ctx.verb} ${ctx.verb === "gives" ? `a ${ctx.labels[a]} or a ${ctx.labels[b]} counter` : `${ctx.labels[a]} or ${ctx.labels[b]}`}.`,
        boxes: [{ id: "or", label: "", answer: num(pa + pb) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${tidy(pa + pb)} (ft)`],
        explanation: `The outcomes can't happen together, so add: \\(${pa} + ${pb} = ${tidy(pa + pb)}\\)`
      },
      {
        id: "c",
        label: "(c)",
        stem: `It is ${ctx.act} ${n} times. Work out an estimate for the number of times it ${ev(ctx.labels[a])}.`,
        boxes: [{ id: "e", label: "", answer: num(pa * n) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${pa} \\times ${n}\\)`, `A1 for ${tidy(pa * n)}`],
        explanation: `\\(${pa} \\times ${n} = ${tidy(pa * n)}\\)`
      }
    );
    return { stem: `The table shows the probabilities of the outcomes when ${ctx.thing} is ${ctx.act} once.`, diagram: { svg, alt }, parts };
  }
});
