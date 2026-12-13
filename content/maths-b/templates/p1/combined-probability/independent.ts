// CP1, CP2: two or more independent events (pattern catalogue: combined-probability.md).
// Easy: two independent events with given probabilities: both happen (M1 A1), neither happens (M1 A1).
// Medium: a game played twice: exactly one win (M1 working P(W then L), M1, A1), at least one win (M1 A1).
// Hard: a game played three times: exactly two wins (M1 working P(W, W, L), M1 ×3, A1), and at least
// one win (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";

type Params = { p: number; q: number; c: number };

const tidy = (v: number) => Math.round(v * 1e8) / 1e8;
const exact = (value: number) => ({ type: "number" as const, value: tidy(value) });
const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });

const PAIRS = [
  { a: "it rains in Town A tomorrow", b: "it rains in Town B tomorrow", both: "it rains in both towns", neither: "it rains in neither town" },
  { a: "Mia's bus is late on Monday", b: "Mia's train is late on Monday", both: "both the bus and the train are late", neither: "neither the bus nor the train is late" },
  { a: "a red light is showing at the first crossing", b: "a red light is showing at the second crossing", both: "red lights are showing at both crossings", neither: "red lights are showing at neither crossing" }
];
const GAMES = [
  { who: "Ravi", act: "wins a game of chess", win: "wins", two: "plays two games", three: "plays three games" },
  { who: "Lena", act: "scores from a penalty", win: "scores", two: "takes two penalties", three: "takes three penalties" },
  { who: "Tom", act: "hits the target with an arrow", win: "hits the target", two: "shoots two arrows", three: "shoots three arrows" }
];

export default defineTemplate<Params>({
  id: "mb1-combined-probability-independent",
  subject: "maths-b",
  paper: 1,
  topic: "combined-probability",
  specRefs: ["10H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CP1, CP2: both, neither, exactly one and at least one of independent events",
  // p, q in hundredths
  pick: (rng) => ({ p: rng.int(5, 95), q: rng.int(5, 95), c: rng.int(0, 2) }),
  accept: ({ p, q }, difficulty) => {
    if (difficulty === "easy") return p % 5 === 0 && q % 5 === 0 && p !== q;
    return p !== 50 && p >= 15 && p <= 85;
  },
  build: ({ p, q, c }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const ctx = PAIRS[c];
      const pa = p / 100;
      const pb = q / 100;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the probability that ${ctx.both}.`,
          boxes: [{ id: "both", label: "", answer: exact(pa * pb), commonErrors: [{ match: exact(pa + pb), feedback: "Both events happen: multiply the probabilities (adding is for 'or' with events that can't happen together)." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${pa} \\times ${pb}\\)`, `A1 for ${tidy(pa * pb)}`],
          explanation: `The events are independent, so multiply: \\(${pa} \\times ${pb} = ${tidy(pa * pb)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the probability that ${ctx.neither}.`,
          boxes: [{ id: "neither", label: "", answer: exact((1 - pa) * (1 - pb)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\((1 - ${pa}) \\times (1 - ${pb})\\)`, `A1 for ${tidy((1 - pa) * (1 - pb))}`],
          explanation: `\\(P(\\text{not}) = ${tidy(1 - pa)}\\) and \\(${tidy(1 - pb)}\\)\n\\(${tidy(1 - pa)} \\times ${tidy(1 - pb)} = ${tidy((1 - pa) * (1 - pb))}\\)`
        }
      );
      return { stem: `The probability that ${ctx.a} is ${pa}\nThe probability that ${ctx.b} is ${pb}\nThese events are independent.`, parts };
    }
    const g = GAMES[c];
    const w = p / 100;
    const l = tidy(1 - w);
    if (difficulty === "medium") {
      const one = 2 * w * l;
      const atLeast = 1 - l * l;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the probability that ${g.who} ${g.win} exactly once.`,
          boxes: [
            { id: "wl", label: `Working: the probability that ${g.who} ${g.win} the first time and not the second`, answer: exact(w * l) },
            { id: "one", label: "Probability:", answer: exact(one), commonErrors: [{ match: exact(w * l), feedback: "That's one order only. It could also be the second time and not the first." }] }
          ],
          rule: { kind: "final", final: "one", marks: 3, method: [{ box: "wl", marks: 1 }] },
          markScheme: [`M1 for \\(${w} \\times ${l}\\)`, `M1 for \\(2 \\times ${w} \\times ${l}\\) or \\(${w} \\times ${l} + ${l} \\times ${w}\\)`, `A1 for ${tidy(one)}`],
          explanation: `Once, then not: \\(${w} \\times ${l} = ${tidy(w * l)}\\); not, then once: the same.\n\\(2 \\times ${tidy(w * l)} = ${tidy(one)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the probability that ${g.who} ${g.win} at least once.`,
          boxes: [{ id: "atl", label: "", answer: exact(atLeast) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(1 - ${l} \\times ${l}\\) or \\(${w} \\times ${w} + 2 \\times ${w} \\times ${l}\\)`, `A1 for ${tidy(atLeast)}`],
          explanation: `At least once is everything except "not at all": \\(1 - ${l}^{2} = ${tidy(atLeast)}\\)`
        }
      );
      return { stem: `The probability that ${g.who} ${g.act} is ${w}\n${g.who} ${g.two}. The results are independent.`, parts };
    }
    const two = 3 * w * w * l;
    const atLeast = 1 - l * l * l;
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Work out the probability that ${g.who} ${g.win} exactly twice. Give your answer to 3 significant figures if it is not exact.`,
        boxes: [
          { id: "wwl", label: `Working: the probability that ${g.who} ${g.win} the first two times and not the third`, answer: three(w * w * l) },
          { id: "two", label: "Probability:", answer: three(two), commonErrors: [{ match: three(w * w * l), feedback: "That's one order only. The miss could be first, second or third." }] }
        ],
        rule: { kind: "final", final: "two", marks: 3, method: [{ box: "wwl", marks: 1 }] },
        markScheme: [`M1 for \\(${w} \\times ${w} \\times ${l}\\)`, `M1 for \\(3 \\times ${w}^{2} \\times ${l}\\)`, `A1 for ${tidy(two)}`],
        explanation: `One order: \\(${w} \\times ${w} \\times ${l} = ${tidy(w * w * l)}\\)\nThe time without a success can be the first, second or third: \\(3 \\times ${tidy(w * w * l)} = ${tidy(two)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `Work out the probability that ${g.who} ${g.win} at least once. Give your answer to 3 significant figures if it is not exact.`,
        boxes: [{ id: "atl", label: "", answer: three(atLeast) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(1 - ${l}^{3}\\)`, `A1 for ${tidy(atLeast)}`],
        explanation: `\\(1 - ${l}^{3} = 1 - ${tidy(l * l * l)} = ${tidy(atLeast)}\\)`
      }
    );
    return { stem: `The probability that ${g.who} ${g.act} is ${w}\n${g.who} ${g.three}. The results are independent.`, parts };
  }
});
