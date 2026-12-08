// FP7: fractions, percentages and ratios of one total (pattern catalogue: fractions-percentages-ratio.md).
// Pearson gives a method mark per stage (percentage of, fraction of, remainder, share) and A1 cao.
// Easy: a percentage, then the rest shared in a ratio (M1 the rest, M1 the share, A1).
// Medium: a percentage, a fraction of what is left, then a ratio (M1 M1 M1 A1).
// Hard: two groups in a ratio with different percentages; the total as a percentage (M1 M1 M1 A1).
import { defineTemplate } from "@/features/content/template";
import { gcd, percentSpec } from "../../../lib/fractions";

type Params = { variant: "rest" | "stages" | "groups"; total: number; percent: number; percent2: number; k: number; ratio: [number, number]; context: number };

const REST = [
  { whole: "students at a school", first: "walk to school", rest: "come by bus or by car", pair: "students who come by bus to students who come by car", askB: "come by car" },
  { whole: "tickets sold for a concert", first: "were sold online", rest: "were sold at the box office or by phone", pair: "tickets sold at the box office to tickets sold by phone", askB: "were sold by phone" },
  { whole: "trees in a park", first: "are oak trees", rest: "are beech trees or ash trees", pair: "beech trees to ash trees", askB: "are ash trees" }
];

const STAGES = [
  { whole: "animals on a farm", p: "are cows", f: "of the other animals are goats", rest: "The rest are sheep and pigs", a: "sheep", b: "pigs" },
  { whole: "books in a library", p: "are novels", f: "of the other books are textbooks", rest: "The rest are comics and magazines", a: "comics", b: "magazines" },
  { whole: "cars in a car park", p: "are white", f: "of the other cars are black", rest: "The rest are red and blue", a: "red cars", b: "blue cars" }
];

const GROUPS = [
  { whole: "members of a club", all: "members", a: "adults", b: "children", event: "go on a trip" },
  { whole: "people at a festival", all: "people at the festival", a: "men", b: "women", event: "buy a programme" },
  { whole: "students in a year group", all: "students in the year group", a: "boys", b: "girls", event: "play in a sports team" }
];

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-parts-of-a-total",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP7: a total split by a percentage, a fraction and a ratio; or groups in a ratio with their own percentages",
  pick: (rng, difficulty) => {
    const variant = difficulty === "easy" ? "rest" : difficulty === "medium" ? "stages" : "groups";
    return {
      variant,
      total: rng.int(4, 60) * 20,
      percent: rng.pick([10, 15, 20, 25, 30, 35, 40, 45, 60]),
      percent2: rng.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80]),
      k: rng.int(2, 5),
      ratio: [rng.int(1, 7), rng.int(1, 7)],
      context: rng.int(0, 2)
    };
  },
  accept: ({ variant, total, percent, percent2, k, ratio }) => {
    const [a, b] = ratio;
    if (gcd(a, b) !== 1 || a === b) return false;
    const afterP = (total * (100 - percent)) / 100;
    if (!Number.isInteger(afterP)) return false;
    if (variant === "rest") return afterP % (a + b) === 0;
    if (variant === "stages") {
      const left = afterP - afterP / k;
      return afterP % k === 0 && left % (a + b) === 0 && left > 0;
    }
    // groups: whole numbers in each group and in each percentage; percentages differ; answer to 1 dp at most
    if (percent === percent2 || total % (a + b) !== 0) return false;
    const ga = (total / (a + b)) * a;
    const gb = (total / (a + b)) * b;
    const x = (ga * percent) / 100 + (gb * percent2) / 100;
    return Number.isInteger((ga * percent) / 100) && Number.isInteger((gb * percent2) / 100) && Number.isInteger((x * 1000) / total) && total <= 800;
  },
  build: ({ variant, total, percent, percent2, k, ratio, context }) => {
    const [a, b] = ratio;
    const afterP = (total * (100 - percent)) / 100;

    if (variant === "rest") {
      const ctx = REST[context];
      const share = (afterP / (a + b)) * b;
      const wrong = (total / (a + b)) * b;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `There are ${total} ${ctx.whole}.\n${percent}% of them ${ctx.first}. The rest ${ctx.rest}.\nThe ratio of ${ctx.pair} is ${a} : ${b}.\nWork out how many ${ctx.askB}.`,
            boxes: [
              { id: "rest", label: `Number left after the ${percent}%`, answer: { type: "number", value: afterP } },
              { id: "part", label: `One part of the ratio ${a} : ${b}`, answer: { type: "number", value: afterP / (a + b) } },
              {
                id: "answer",
                label: `Number that ${ctx.askB}`,
                answer: { type: "number", value: share },
                commonErrors: Number.isInteger(wrong) && wrong !== share ? [{ match: { type: "number", value: wrong }, feedback: `Share only the rest (${afterP}) in the ratio, not all ${total}.` }] : []
              }
            ],
            rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "rest", marks: 1 }, { box: "part", marks: 1 }] },
            markScheme: [
              `M1 for the rest: \\(${total} - \\frac{${percent}}{100} \\times ${total} = ${afterP}\\)`,
              `M1 for one part: \\(${afterP} \\div ${a + b} = ${afterP / (a + b)}\\)`,
              `A1 for ${share} cao`
            ],
            explanation:
              `${percent}% of ${total} is \\(${(total * percent) / 100}\\), so \\(${total} - ${(total * percent) / 100} = ${afterP}\\) are left.\n` +
              `Share ${afterP} in the ratio \\(${a} : ${b}\\): one part is \\(${afterP} \\div ${a + b} = ${afterP / (a + b)}\\), so \\(${b} \\times ${afterP / (a + b)} = ${share}\\).`
          }
        ]
      };
    }

    if (variant === "stages") {
      const ctx = STAGES[context];
      const fracPart = afterP / k;
      const left = afterP - fracPart;
      const share = (left / (a + b)) * b;
      const wrongLeft = afterP - total / k;
      const wrong = wrongLeft > 0 && wrongLeft % (a + b) === 0 ? (wrongLeft / (a + b)) * b : undefined;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `There are ${total} ${ctx.whole}.\n${percent}% of them ${ctx.p}.\n\\(\\frac{1}{${k}}\\) ${ctx.f}.\n${ctx.rest} in the ratio ${a} : ${b}.\nWork out the number of ${ctx.b}.`,
            boxes: [
              { id: "after", label: `Number left after the first ${percent}%`, answer: { type: "number", value: afterP } },
              { id: "left", label: `Number shared in the ratio ${a} : ${b}`, answer: { type: "number", value: left } },
              { id: "part", label: `One part of the ratio ${a} : ${b}`, answer: { type: "number", value: left / (a + b) } },
              {
                id: "answer",
                label: `Number of ${ctx.b}`,
                answer: { type: "number", value: share },
                commonErrors: wrong !== undefined && wrong !== share ? [{ match: { type: "number", value: wrong }, feedback: `The \\(\\frac{1}{${k}}\\) is of the other ${afterP}, not of all ${total}.` }] : []
              }
            ],
            rule: { kind: "final", final: "answer", marks: 4, method: [{ box: "after", marks: 1 }, { box: "left", marks: 1 }, { box: "part", marks: 1 }] },
            markScheme: [
              `M1 for \\(${total} - \\frac{${percent}}{100} \\times ${total} = ${afterP}\\)`,
              `M1 for \\(${afterP} - \\frac{1}{${k}} \\times ${afterP} = ${left}\\)`,
              `M1 for one part: \\(${left} \\div ${a + b} = ${left / (a + b)}\\)`,
              `A1 for ${share} cao`
            ],
            explanation:
              `${percent}% of ${total} is ${(total * percent) / 100}, leaving \\(${afterP}\\).\n` +
              `\\(\\frac{1}{${k}}\\) of ${afterP} is ${fracPart}, leaving \\(${afterP} - ${fracPart} = ${left}\\).\n` +
              `Share ${left} in the ratio \\(${a} : ${b}\\): one part is \\(${left} \\div ${a + b} = ${left / (a + b)}\\), so \\(${b} \\times ${left / (a + b)} = ${share}\\).`
          }
        ]
      };
    }

    // groups
    const ctx = GROUPS[context];
    const ga = (total / (a + b)) * a;
    const gb = (total / (a + b)) * b;
    const xa = (ga * percent) / 100;
    const xb = (gb * percent2) / 100;
    const x = xa + xb;
    const answer = (x * 100) / total;
    const avg = (percent + percent2) / 2;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem:
            `There are ${total} ${ctx.whole}. The ratio of ${ctx.a} to ${ctx.b} is ${a} : ${b}.\n` +
            `${percent}% of the ${ctx.a} and ${percent2}% of the ${ctx.b} ${ctx.event}.\n` +
            `What percentage of all the ${ctx.all} ${ctx.event}?`,
          boxes: [
            { id: "ga", label: `Number of ${ctx.a}`, answer: { type: "number", value: ga } },
            { id: "xa", label: `Number of ${ctx.a} who ${ctx.event}`, answer: { type: "number", value: xa } },
            { id: "x", label: `Total number who ${ctx.event}`, answer: { type: "number", value: x } },
            {
              id: "answer",
              label: "Percentage (%)",
              answer: percentSpec(answer),
              commonErrors: Math.abs(avg - answer) > 0.05 ? [{ match: percentSpec(avg), feedback: `The groups are different sizes, so you can't average ${percent}% and ${percent2}%. Find how many in each group, add, then divide by ${total}.` }] : []
            }
          ],
          rule: { kind: "final", final: "answer", marks: 4, method: [{ box: "ga", marks: 1 }, { box: "xa", marks: 1 }, { box: "x", marks: 1 }] },
          markScheme: [
            `M1 for the size of a group: \\(${total} \\div ${a + b} \\times ${a} = ${ga}\\) (or ${gb} ${ctx.b})`,
            `M1 for the ${ctx.a} who ${ctx.event}: \\(\\frac{${percent}}{100} \\times ${ga} = ${xa}\\)`,
            `M1 for the total: \\(${xa} + \\frac{${percent2}}{100} \\times ${gb} = ${x}\\)`,
            `A1 for ${answer}% cao`
          ],
          explanation:
            `Number of ${ctx.a}: \\(${total} \\div ${a + b} \\times ${a} = ${ga}\\); ${ctx.b}: \\(${total} - ${ga} = ${gb}\\).\n` +
            `\\(${percent}\\%\\) of ${ga} is ${xa} and \\(${percent2}\\%\\) of ${gb} is ${xb}, so \\(${xa} + ${xb} = ${x}\\) ${ctx.event}.\n` +
            `As a percentage: \\(\\frac{${x}}{${total}} \\times 100 = ${answer}\\), so ${answer}%.`
        }
      ]
    };
  }
});
