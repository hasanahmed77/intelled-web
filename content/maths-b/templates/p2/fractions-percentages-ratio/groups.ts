// FP7 on the calculator paper: fractions, percentages and ratios of one total (pattern catalogue:
// fractions-percentages-ratio.md). Pearson: a method mark for each stage, A1 cao.
// Easy: (a) a percentage, then the rest in a ratio (M1 M1 A1); (b) that group as a percentage (M1 A1, ft).
// Medium: (a) a percentage, a fraction of the rest, what is left (M1 M1 A1); (b) as a percentage (ft).
// Hard: (a) as medium; (b) two groups in a ratio with their own percentages, the whole as a
// percentage with no total given (M1 a group's fraction, M1 one group's share, A1).
import { defineTemplate } from "@/features/content/template";
import { fmt } from "../../../lib/measures";
import { fractionValueSpec, gcd, improperLatex, percentSpec } from "../../../lib/fractions";

type Params = { total: number; percent: number; num: number; den: number; ratio: [number, number]; context: number; p1: number; p2: number };

const CONTEXTS = [
  {
    whole: "people visited a cinema on Saturday",
    noun: "visitors",
    first: "watched a comedy",
    rest: "of the other visitors watched an action film",
    restAll: "The rest watched a cartoon",
    last: "watched a cartoon",
    bWhole: "On Sunday, the ratio of adults to children at the cinema was",
    a: "adults",
    b: "children",
    event: "bought popcorn"
  },
  {
    whole: "students sat a maths exam",
    noun: "students",
    first: "got a grade 7 or above",
    rest: "of the other students got a grade 4, 5 or 6",
    restAll: "The rest got a grade below 4",
    last: "got a grade below 4",
    bWhole: "At a second school, the ratio of boys to girls who sat the exam was",
    a: "boys",
    b: "girls",
    event: "got a grade 7 or above"
  },
  {
    whole: "runners started a charity race",
    noun: "runners",
    first: "ran the 5 km course",
    rest: "of the other runners ran the 10 km course",
    restAll: "The rest ran the half marathon",
    last: "ran the half marathon",
    bWhole: "In a second race, the ratio of men to women was",
    a: "men",
    b: "women",
    event: "finished in under an hour"
  }
];

const EASY = [
  { whole: "people visited a cinema on Saturday", first: "watched a comedy", split: "watched an action film or a cartoon", pair: "people who watched an action film to people who watched a cartoon", ask: "watched a cartoon" },
  { whole: "students took part in a sports day", first: "ran a race", split: "did the long jump or the high jump", pair: "long jumpers to high jumpers", ask: "did the high jump" },
  { whole: "seeds were planted in a garden centre", first: "did not grow", split: "grew into red flowers or yellow flowers", pair: "red flowers to yellow flowers", ask: "grew into yellow flowers" }
];

export default defineTemplate<Params>({
  id: "mb2-fractions-percentages-ratio-groups",
  subject: "maths-b",
  paper: 2,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP7: a total split by a percentage, a fraction and a ratio; groups in a ratio with their own percentages",
  pick: (rng) => ({
    total: rng.int(8, 80) * 50,
    percent: rng.int(3, 24) * 2,
    num: rng.int(1, 6),
    den: rng.int(3, 9),
    ratio: [rng.int(1, 9), rng.int(1, 9)],
    context: rng.int(0, 2),
    p1: rng.int(12, 85),
    p2: rng.int(12, 85)
  }),
  accept: ({ total, percent, num, den, ratio, p1, p2 }, difficulty) => {
    const afterP = (total * (100 - percent)) / 100;
    if (!Number.isInteger(afterP) || percent % 5 === 0) return false;
    const [a, b] = ratio;
    if (difficulty === "easy") return gcd(a, b) === 1 && a !== b && b > 1 && afterP % (a + b) === 0;
    if (num >= den || gcd(num, den) !== 1 || afterP % den !== 0) return false;
    if (difficulty === "medium") return true;
    return gcd(a, b) === 1 && a !== b && Math.abs(p1 - p2) >= 10;
  },
  build: ({ total, percent, num, den, ratio, context, p1, p2 }, difficulty) => {
    const [a, b] = ratio;
    const pCount = (total * percent) / 100;
    const afterP = total - pCount;

    if (difficulty === "easy") {
      const ctx = EASY[context];
      const part = afterP / (a + b);
      const share = part * b;
      const pct = (share / total) * 100;
      return {
        stem: `${total} ${ctx.whole}.\n${percent}% of them ${ctx.first}. The rest ${ctx.split}.\nThe ratio of ${ctx.pair} is ${a} : ${b}.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Work out how many ${ctx.ask}.`,
            boxes: [
              { id: "rest", label: `Number left after the ${percent}%`, answer: { type: "number", value: afterP } },
              { id: "part", label: `One part of the ratio`, answer: { type: "number", value: part } },
              {
                id: "count",
                label: "Number",
                answer: { type: "number", value: share },
                commonErrors: Number.isInteger((total / (a + b)) * b) && (total / (a + b)) * b !== share ? [{ match: { type: "number", value: (total / (a + b)) * b }, feedback: `Only the other ${afterP} are shared in the ratio, not all ${total}.` }] : []
              }
            ],
            rule: { kind: "final", final: "count", marks: 3, method: [{ box: "rest", marks: 1 }, { box: "part", marks: 1 }] },
            markScheme: [`M1 for \\(${total} \\times ${multiplierText(percent)} = ${afterP}\\) oe`, `M1 for \\(${afterP} \\div ${a + b} = ${part}\\)`, `A1 for ${share} cao`],
            explanation: `${percent}% of ${total} is ${fmt(pCount)}, so \\(${total} - ${fmt(pCount)} = ${afterP}\\) are left.\nOne part is \\(${afterP} \\div ${a + b} = ${part}\\), so \\(${b} \\times ${part} = ${share}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `What percentage of the ${total} ${ctx.ask}?${sf3(pct)}`,
            boxes: [
              {
                id: "percent",
                label: "Percentage (%)",
                answer: percentSpec(pct, { kind: "sf", sf: 3 }),
                ft: { kind: "expression", value: `a / ${total} * 100`, inputs: { a: "a/count" }, accuracy: { kind: "sf", sf: 3 } }
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${share}}{${total}} \\times 100\\) (ft their (a))`, `A1 for ${pct.toPrecision(3)}% (awrt), ft their (a)`],
            explanation: `\\(\\frac{${share}}{${total}} \\times 100 ${dots(pct)}, so ${pct.toPrecision(3)}%.`
          }
        ]
      };
    }

    const ctx = CONTEXTS[context];
    const fracCount = (afterP * num) / den;
    const left = afterP - fracCount;
    const wrongLeft = afterP - (total * num) / den;
    const partA = {
      id: "a",
      label: "(a)",
      stem: `Work out how many ${ctx.last}.`,
      boxes: [
        { id: "rest", label: `Number left after the ${percent}%`, answer: { type: "number" as const, value: afterP } },
        { id: "frac", label: `\\(\\frac{${num}}{${den}}\\) of those`, answer: { type: "number" as const, value: fracCount } },
        {
          id: "count",
          label: "Number",
          answer: { type: "number" as const, value: left },
          commonErrors: Number.isInteger(wrongLeft) && wrongLeft > 0 && wrongLeft !== left ? [{ match: { type: "number" as const, value: wrongLeft }, feedback: `The \\(\\frac{${num}}{${den}}\\) is of the other ${afterP} ${ctx.noun}, not of all ${total}.` }] : []
        }
      ],
      rule: { kind: "final" as const, final: "count", marks: 3, method: [{ box: "rest", marks: 1 }, { box: "frac", marks: 1 }] },
      markScheme: [`M1 for \\(${total} \\times ${multiplierText(percent)} = ${afterP}\\) oe`, `M1 for \\(\\frac{${num}}{${den}} \\times ${afterP} = ${fracCount}\\)`, `A1 for ${left} cao`],
      explanation: `${percent}% of ${total} is ${fmt(pCount)}, leaving \\(${afterP}\\).\n\\(\\frac{${num}}{${den}}\\) of ${afterP} is ${fracCount}, leaving \\(${afterP} - ${fracCount} = ${left}\\).`
    };
    const stem = `${total} ${ctx.whole}.\n${percent}% of them ${ctx.first}. \\(\\frac{${num}}{${den}}\\) ${ctx.rest}. ${ctx.restAll}.`;

    if (difficulty === "medium") {
      const pct = (left / total) * 100;
      return {
        stem,
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: `What percentage of the ${total} ${ctx.noun} ${ctx.last}?${sf3(pct)}`,
            boxes: [
              {
                id: "percent",
                label: "Percentage (%)",
                answer: percentSpec(pct, { kind: "sf", sf: 3 }),
                ft: { kind: "expression", value: `a / ${total} * 100`, inputs: { a: "a/count" }, accuracy: { kind: "sf", sf: 3 } }
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${left}}{${total}} \\times 100\\) (ft their (a))`, `A1 for ${pct.toPrecision(3)}% (awrt), ft their (a)`],
            explanation: `\\(\\frac{${left}}{${total}} \\times 100 ${dots(pct)}, so ${pct.toPrecision(3)}%.`
          }
        ]
      };
    }

    // hard (b): no total, only the ratio
    const fa = a / (a + b);
    const shareA = fa * p1;
    const overall = (a * p1 + b * p2) / (a + b);
    const avg = (p1 + p2) / 2;
    return {
      stem,
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem: `${ctx.bWhole} ${a} : ${b}.\n${p1}% of the ${ctx.a} and ${p2}% of the ${ctx.b} ${ctx.event}.\nWhat percentage of all the ${ctx.a} and ${ctx.b} together ${ctx.event}? Give your answer to 3 significant figures.`,
          boxes: [
            { id: "fa", label: `Fraction of all of them who are ${ctx.a}`, answer: fractionValueSpec(a, a + b) },
            { id: "sa", label: `${cap(ctx.a)} who ${ctx.event}, as a percentage of everyone (%)`, answer: percentSpec(shareA, { kind: "sf", sf: 3 }) },
            {
              id: "percent",
              label: "Percentage (%)",
              answer: percentSpec(overall, { kind: "sf", sf: 3 }),
              commonErrors: Math.abs(avg - overall) > 0.01 * overall ? [{ match: percentSpec(avg, { kind: "sf", sf: 3 }), feedback: `The groups aren't the same size (${a} : ${b}), so the percentages can't simply be averaged. Weight each by its share of everyone.` }] : []
            }
          ],
          rule: { kind: "final", final: "percent", marks: 3, method: [{ box: "fa", marks: 1 }, { box: "sa", marks: 1 }] },
          markScheme: [
            `M1 for a group as a fraction of the whole, e.g. \\(${improperLatex(a, a + b)}\\) (or use \\(${a + b}x\\) people)`,
            `M1 for \\(${improperLatex(a, a + b)} \\times ${p1} + ${improperLatex(b, a + b)} \\times ${p2}\\) oe`,
            `A1 for ${overall.toPrecision(3)}% (awrt)`
          ],
          explanation:
            `The ${ctx.a} are \\(${improperLatex(a, a + b)}\\) of everyone and the ${ctx.b} are \\(${improperLatex(b, a + b)}\\).\n` +
            `\\(${improperLatex(a, a + b)} \\times ${p1} + ${improperLatex(b, a + b)} \\times ${p2} ${dots(overall)}, so ${overall.toPrecision(3)}%.\n` +
            `(Or imagine ${(a + b) * 100} people: ${a * 100} ${ctx.a}, of whom ${a * p1} ${ctx.event}, and ${b * 100} ${ctx.b}, of whom ${b * p2} do: \\(\\frac{${a * p1 + b * p2}}{${(a + b) * 100}} \\times 100\\).)`
        }
      ]
    };
  }
});

/** Ask for 3 s.f. only when the percentage isn't already short (e.g. 66% or 43.5%). */
const sf3 = (v: number) => (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? "" : " Give your answer to 3 significant figures.");

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

/** "= 18.8571\ldots\)" for a long decimal, "= 55\)" when exact. */
function dots(v: number) {
  const short = Number(v.toPrecision(6));
  return Math.abs(short - v) < 1e-9 ? `= ${fmt(short)}\\)` : `= ${fmt(short)}\\ldots\\)`;
}

function multiplierText(percent: number) {
  return fmt((100 - percent) / 100);
}
