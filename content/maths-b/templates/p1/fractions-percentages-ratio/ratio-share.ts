// FP2: share in a ratio (pattern catalogue: fractions-percentages-ratio.md).
// Pearson: M1 total ÷ sum of the parts (or a share ÷ its part), A1 cao. Hard (from a given
// difference): M1 one part = difference ÷ difference of parts, M1 the share, A1.
import { defineTemplate } from "@/features/content/template";
import { NAMES, money, moneySpec, POUND, DOLLAR } from "../../../lib/measures";
import { gcd, ratioText } from "../../../lib/fractions";

type Variant = "total" | "from-share" | "difference";
type Params = { names: string[]; ratio: number[]; unit: number; variant: Variant; ask: number; known: number; dollars: boolean };

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-ratio-share",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP2: share an amount in a ratio; from the total, from one share, or from a difference",
  pick: (rng, difficulty) => {
    const count = difficulty === "easy" ? 2 : rng.pick([2, 3, 3]);
    const names = rng.shuffle([...NAMES]).slice(0, count);
    const ratio = Array.from({ length: count }, () => rng.int(1, 9));
    const variant: Variant = difficulty === "easy" ? "total" : difficulty === "medium" ? rng.pick(["total", "from-share"] as const) : "difference";
    return { names, ratio, unit: rng.int(2, 40) * rng.pick([1, 5, 10]), variant, ask: rng.int(0, count - 1), known: rng.int(0, count - 1), dollars: rng.bool() };
  },
  accept: ({ ratio, variant, ask, known, unit }, difficulty) => {
    const g = ratio.reduce((a, x) => gcd(a, x), 0);
    const distinct = new Set(ratio).size === ratio.length;
    const three = difficulty !== "medium" || variant !== "total" || ratio.length === 3;
    // the given share is more than one part (else it's just "one part" handed over)
    const knownOk = variant === "total" || (known !== ask && ratio[known] > 1);
    // a difference of at least 2 parts; the share asked for isn't a single part
    const diffOk = variant !== "difference" || Math.abs(ratio[known] - ratio[ask]) >= 2;
    const notOne = variant === "difference" || ratio[ask] > 1;
    return g === 1 && distinct && three && knownOk && diffOk && notOne && unit * ratio.reduce((a, b) => a + b, 0) <= 5000;
  },
  build: ({ names, ratio, unit, variant, ask, known, dollars }) => {
    const c = dollars ? DOLLAR : POUND;
    const sum = ratio.reduce((a, b) => a + b, 0);
    const total = unit * sum;
    const share = (i: number) => unit * ratio[i];
    const who = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;
    const ratioLine = `${who} share some money in the ratio ${ratioText(ratio)}.`;

    if (variant === "total") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `${who} share ${money(c, total)} in the ratio ${ratioText(ratio)}.\nWork out how much ${names[ask]} gets.`,
            boxes: [
              { id: "part", label: `One part (${c.symbol})`, answer: moneySpec(unit, c) },
              {
                id: "answer",
                label: `${names[ask]} gets (${c.symbol})`,
                answer: moneySpec(share(ask), c),
                commonErrors: [
                  { match: moneySpec(total / ratio[ask], c), feedback: `Divide by the total number of parts, ${ratio.join(" + ")} = ${sum}, not by ${names[ask]}'s ${ratio[ask]}.` },
                  ...ratio.map((r, i) => ({ i, r })).filter(({ i, r }) => i !== ask && r !== ratio[ask]).map(({ i }) => ({ match: moneySpec(share(i), c), feedback: `That's ${names[i]}'s share. ${names[ask]} gets ${ratio[ask]} parts.` }))
                ].filter((e, i, all) => e.match.value !== share(ask) && all.findIndex((o) => o.match.value === e.match.value) === i)
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "part", marks: 1 }] },
            markScheme: [`M1 for \\(${total} \\div ${sum} = ${unit}\\)`, `A1 for ${money(c, share(ask))} cao`],
            explanation: `There are \\(${ratio.join(" + ")} = ${sum}\\) parts. One part is \\(${total} \\div ${sum} = ${unit}\\).\n${names[ask]} gets ${ratio[ask]} parts: \\(${ratio[ask]} \\times ${unit} = ${share(ask)}\\), so ${money(c, share(ask))}.`
          }
        ]
      };
    }

    if (variant === "from-share") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `${ratioLine}\n${names[known]} gets ${money(c, share(known))}.\nWork out how much ${names[ask]} gets.`,
            boxes: [
              { id: "part", label: `One part (${c.symbol})`, answer: moneySpec(unit, c) },
              {
                id: "answer",
                label: `${names[ask]} gets (${c.symbol})`,
                answer: moneySpec(share(ask), c),
                commonErrors: [{ match: moneySpec((share(known) / sum) * ratio[ask], c), feedback: `${money(c, share(known))} is ${names[known]}'s ${ratio[known]} parts, not the total. One part is \\(${share(known)} \\div ${ratio[known]}\\).` }].filter(
                  (e) => Math.abs((e.match.value as number) - share(ask)) > 0.005
                )
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "part", marks: 1 }] },
            markScheme: [`M1 for \\(${share(known)} \\div ${ratio[known]} = ${unit}\\)`, `A1 for ${money(c, share(ask))} cao`],
            explanation: `${names[known]}'s ${ratio[known]} parts are ${money(c, share(known))}, so one part is \\(${share(known)} \\div ${ratio[known]} = ${unit}\\).\n${names[ask]} gets \\(${ratio[ask]} \\times ${unit} = ${share(ask)}\\), so ${money(c, share(ask))}.`
          }
        ]
      };
    }

    // difference: known gets more (or less) than ask; find the total
    const [more, less] = ratio[known] > ratio[ask] ? [known, ask] : [ask, known];
    const diff = share(more) - share(less);
    const partsDiff = ratio[more] - ratio[less];
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `${ratioLine}\n${names[more]} gets ${money(c, diff)} more than ${names[less]}.\nWork out the total amount of money they share.`,
          boxes: [
            { id: "part", label: `One part (${c.symbol})`, answer: moneySpec(unit, c) },
            {
              id: "answer",
              label: `Total (${c.symbol})`,
              answer: moneySpec(total, c),
              commonErrors: [{ match: moneySpec(diff * sum, c), feedback: `${money(c, diff)} is the difference of ${ratio[more]} − ${ratio[less]} = ${partsDiff} parts, so one part is \\(${diff} \\div ${partsDiff}\\).` }].filter(
                (e) => Math.abs((e.match.value as number) - total) > 0.005
              )
            }
          ],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "part", marks: 2 }] },
          markScheme: [
            `M1 for the difference in parts: \\(${ratio[more]} - ${ratio[less]} = ${partsDiff}\\)`,
            `M1 for one part: \\(${diff} \\div ${partsDiff} = ${unit}\\)`,
            `A1 for ${money(c, total)} cao`
          ],
          explanation: `${names[more]} has \\(${ratio[more]} - ${ratio[less]} = ${partsDiff}\\) more parts than ${names[less]}, worth ${money(c, diff)}. One part is \\(${diff} \\div ${partsDiff} = ${unit}\\).\nThere are ${sum} parts in total: \\(${sum} \\times ${unit} = ${total}\\), so ${money(c, total)}.`
        }
      ]
    };
  }
});
