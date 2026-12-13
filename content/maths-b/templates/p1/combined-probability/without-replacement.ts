// CP3 on Paper 1 (no calculator): two items taken without replacement, and simple conditional
// probability (pattern catalogue: combined-probability.md). Answers are fractions (oe).
// Easy: both of the first kind (M1 A1), then given the first is of that kind, the second is too (B1).
// Medium: both the same kind (M1 working P(both A), M1 the sum, A1), then given the first is of the
// second kind, the second is of the first kind (B1).
// Hard: three kinds: both the same (M1 working, M1, A1), then given that both are the same kind, the
// probability that both are of the first kind (M1 A1 ft).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { fractionValueSpec, gcd } from "../../../lib/fractions";

type Params = { a: number; b: number; c: number; ctx: number };

const CONTEXTS = [
  { bag: "a bag", items: "sweets", kinds: ["lemon", "orange", "lime"], take: "Rosa takes two sweets at random from the bag, one after the other, and eats them." },
  { bag: "a box", items: "pens", kinds: ["black", "blue", "green"], take: "Omar takes two pens at random from the box, one after the other, and keeps them." },
  { bag: "a drawer", items: "socks", kinds: ["grey", "white", "striped"], take: "Priya takes two socks at random from the drawer, one after the other, without putting the first one back." }
];

const frac = (p: number, q: number) => {
  const g = gcd(p, q);
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`;
};
const ans = (p: number, q: number) => fractionValueSpec(p, q);
/** "\\frac{p}{q} = simplest", or just the fraction when it is already simplest. */
const simplify = (p: number, q: number) => (gcd(p, q) === 1 ? `\\frac{${p}}{${q}}` : `\\frac{${p}}{${q}} = ${frac(p, q)}`);

export default defineTemplate<Params>({
  id: "mb1-combined-probability-without-replacement",
  subject: "maths-b",
  paper: 1,
  topic: "combined-probability",
  specRefs: ["10H", "10I", "10J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CP3: two items without replacement, the same kind, and simple conditional probability",
  pick: (rng) => ({ a: rng.int(2, 8), b: rng.int(2, 8), c: rng.int(2, 6), ctx: rng.int(0, CONTEXTS.length - 1) }),
  accept: ({ a, b, c }, difficulty) => a !== b && (difficulty !== "hard" || (a + b + c <= 15 && c !== a && c !== b)),
  build: ({ a, b, c, ctx: ci }, difficulty) => {
    const ctx = CONTEXTS[ci];
    const [A, B, C] = ctx.kinds;
    const parts: QuestionPart[] = [];
    if (difficulty !== "hard") {
      const n = a + b;
      const den = n * (n - 1);
      const stem = `There are ${n} ${ctx.items} in ${ctx.bag}: ${a} are ${A} and ${b} are ${B}.\n${ctx.take}`;
      if (difficulty === "easy") {
        parts.push(
          {
            id: "a",
            label: "(a)",
            stem: `Work out the probability that both ${ctx.items} are ${A}.`,
            boxes: [{ id: "aa", label: "", answer: ans(a * (a - 1), den), commonErrors: [{ match: ans(a * a, n * n), feedback: "The first one isn't put back, so there is one fewer for the second pick." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}}\\)`, `A1 for \\(${frac(a * (a - 1), den)}\\) oe`],
            explanation: `\\(\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}} = ${simplify(a * (a - 1), den)}\\)`
          },
          {
            id: "b",
            label: "(b)",
            stem: `The first one is ${A}. Write down the probability that the second one is also ${A}.`,
            boxes: [{ id: "cond", label: "", answer: ans(a - 1, n - 1) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(${frac(a - 1, n - 1)}\\) oe`],
            explanation: `After one ${A} is taken there are ${n - 1} left, and ${a - 1} of them are ${A}: \\(${frac(a - 1, n - 1)}\\)`
          }
        );
        return { stem, parts };
      }
      const same = a * (a - 1) + b * (b - 1);
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the probability that both ${ctx.items} are the same colour.`.replace("colour", ci === 0 ? "flavour" : "colour"),
          boxes: [
            { id: "aa", label: `Working: P(both ${A})`, answer: ans(a * (a - 1), den) },
            { id: "same", label: "Probability:", answer: ans(same, den), commonErrors: [{ match: ans(a * a + b * b, n * n), feedback: "Without replacement, the second pick has one fewer of that kind and one fewer in total." }] }
          ],
          rule: { kind: "final", final: "same", marks: 3, method: [{ box: "aa", marks: 1 }] },
          markScheme: [`M1 for \\(\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}}\\) or \\(\\frac{${b}}{${n}} \\times \\frac{${b - 1}}{${n - 1}}\\)`, "M1 for adding the two products", `A1 for \\(${frac(same, den)}\\) oe`],
          explanation: `Both ${A}: \\(\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}} = \\frac{${a * (a - 1)}}{${den}}\\)\nBoth ${B}: \\(\\frac{${b}}{${n}} \\times \\frac{${b - 1}}{${n - 1}} = \\frac{${b * (b - 1)}}{${den}}\\)\nSame: \\(${simplify(same, den)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The first one is ${B}. Write down the probability that the second one is ${A}.`,
          boxes: [{ id: "cond", label: "", answer: ans(a, n - 1) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${frac(a, n - 1)}\\) oe`],
          explanation: `After one ${B} is taken there are ${n - 1} left, and all ${a} ${A} ones are still there: \\(${frac(a, n - 1)}\\)`
        }
      );
      return { stem, parts };
    }
    const n = a + b + c;
    const den = n * (n - 1);
    const aa = a * (a - 1);
    const same = aa + b * (b - 1) + c * (c - 1);
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: `Work out the probability that both ${ctx.items} are the same colour.`.replace("colour", ci === 0 ? "flavour" : "colour"),
        boxes: [
          { id: "aa", label: `Working: P(both ${A})`, answer: ans(aa, den) },
          { id: "same", label: "Probability:", answer: ans(same, den) }
        ],
        rule: { kind: "final", final: "same", marks: 3, method: [{ box: "aa", marks: 1 }] },
        markScheme: [`M1 for one of \\(\\frac{${a}}{${n}} \\times \\frac{${a - 1}}{${n - 1}}\\), \\(\\frac{${b}}{${n}} \\times \\frac{${b - 1}}{${n - 1}}\\), \\(\\frac{${c}}{${n}} \\times \\frac{${c - 1}}{${n - 1}}\\)`, "M1 for adding all three products", `A1 for \\(${frac(same, den)}\\) oe`],
        explanation: `\\(\\frac{${a} \\times ${a - 1} + ${b} \\times ${b - 1} + ${c} \\times ${c - 1}}{${n} \\times ${n - 1}} = ${simplify(same, den)}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `The two ${ctx.items} are the same colour. Work out the probability that they are both ${A}.`.replace("same colour", ci === 0 ? "same flavour" : "same colour"),
        boxes: [{ id: "cond", label: "", answer: ans(aa, same) }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{${aa}}{${den}} \\div \\frac{${same}}{${den}}\\) (ft their (a))`, `A1 for \\(${frac(aa, same)}\\) oe`],
        explanation: `Of the ways to get two the same, the share that are both ${A}:\n\\(\\frac{${aa}}{${den}} \\div \\frac{${same}}{${den}} = ${simplify(aa, same)}\\)`
      }
    );
    return { stem: `There are ${n} ${ctx.items} in ${ctx.bag}: ${a} are ${A}, ${b} are ${B} and ${c} are ${C}.\n${ctx.take}`, parts };
  }
});
