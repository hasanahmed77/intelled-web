// FP4: percentage change, percentage of, percentage profit (pattern catalogue: fractions-percentages-ratio.md).
// Friendly numbers: Paper 1 questions on this pattern are short (calculators are allowed on both papers).
// Easy: increase or decrease by a percentage (M1 the change or the multiplier, A1).
// Medium: percentage change from one value to another (M1 change ÷ original, A1).
// Hard: percentage profit with the cost and takings built from parts (M1 cost, M1 takings, A1).
import { defineTemplate } from "@/features/content/template";
import { NAMES, money, moneySpec, POUND, DOLLAR, EURO } from "../../../lib/measures";
import { percentSpec } from "../../../lib/fractions";

type Params = {
  variant: "by-percent" | "change" | "profit";
  name: string;
  currency: number;
  base: number;
  percent: number;
  up: boolean;
  context: number;
  // profit
  count: number;
  costEach: number;
  soldFirst: number;
  priceFirst: number;
  priceRest: number;
};

const CURRENCY = [POUND, DOLLAR, EURO];

const CHANGE_CONTEXTS = [
  { thing: "the price of a bicycle", up: "rises", down: "falls", money: true },
  { thing: "the number of members of a sports club", up: "goes up", down: "goes down", money: false },
  { thing: "the rent for a flat", up: "goes up", down: "goes down", money: true },
  { thing: "the number of visitors to a museum in a week", up: "rises", down: "falls", money: false }
];

const ITEMS = [
  { plural: "boxes of mangoes", one: "box" },
  { plural: "T-shirts", one: "T-shirt" },
  { plural: "plants", one: "plant" },
  { plural: "books", one: "book" }
];

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-percent-change",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP4: increase or decrease by a percentage, percentage change, percentage profit from parts",
  pick: (rng, difficulty) => {
    const variant = difficulty === "easy" ? "by-percent" : difficulty === "medium" ? "change" : "profit";
    const percent = variant === "by-percent" ? rng.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75]) : rng.pick([4, 5, 8, 12, 15, 16, 20, 24, 25, 30, 35, 40, 45, 60, 75]);
    return {
      variant,
      name: rng.pick(NAMES),
      currency: rng.int(0, 2),
      base: variant === "by-percent" ? rng.int(2, 40) * 20 : rng.int(1, 40) * 25,
      percent,
      up: rng.bool(),
      context: rng.int(0, CHANGE_CONTEXTS.length - 1),
      count: rng.pick([20, 25, 30, 40, 50, 60]),
      costEach: rng.int(2, 12),
      soldFirst: rng.int(5, 40),
      priceFirst: rng.int(3, 20),
      priceRest: rng.int(1, 10)
    };
  },
  accept: ({ variant, base, percent, up, count, costEach, soldFirst, priceFirst, priceRest }) => {
    if (variant === "by-percent") return (base * percent) % 100 === 0 && (up || percent < 100);
    if (variant === "change") return (base * percent) % 100 === 0 && (up || percent < 100) && base >= 50;
    if (soldFirst >= count || priceRest >= priceFirst || priceFirst <= costEach) return false;
    const cost = count * costEach;
    const takings = soldFirst * priceFirst + (count - soldFirst) * priceRest;
    const profit = takings - cost;
    // a whole-number percentage profit, between 5% and 100%
    return profit > 0 && (profit * 100) % cost === 0 && profit * 100 >= 5 * cost && profit <= cost;
  },
  build: (p) => {
    const c = CURRENCY[p.currency];

    if (p.variant === "by-percent") {
      const change = (p.base * p.percent) / 100;
      const result = p.up ? p.base + change : p.base - change;
      const m = p.up ? 100 + p.percent : 100 - p.percent;
      const wrong = p.up ? p.base - change : p.base + change;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: p.up
              ? `${p.name} earns ${money(c, p.base)} a month.\n${p.name} gets a pay rise of ${p.percent}%.\nWork out how much ${p.name} earns each month after the pay rise.`
              : `${p.name} spends ${money(c, p.base)} a month on food.\n${p.name} cuts this spending by ${p.percent}%.\nWork out how much ${p.name} spends on food each month after the cut.`,
            boxes: [
              { id: "change", label: `${p.percent}% of ${money(c, p.base)} (${c.symbol})`, answer: moneySpec(change, c) },
              {
                id: "answer",
                label: `${p.up ? "New monthly pay" : "New monthly spending"} (${c.symbol})`,
                answer: moneySpec(result, c),
                commonErrors: [
                  { match: moneySpec(change, c), feedback: `That is the ${p.up ? "rise" : "cut"} itself. ${p.up ? "Add it to" : "Take it away from"} ${money(c, p.base)}.` },
                  { match: moneySpec(wrong, c), feedback: `This is a${p.up ? "n increase" : " decrease"}, so ${p.up ? "add" : "subtract"} the ${p.percent}%.` }
                ].filter((e) => e.match.value !== result)
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "change", marks: 1 }] },
            markScheme: [
              `M1 for \\(\\frac{${p.percent}}{100} \\times ${p.base}\\) (\\(= ${change}\\)) or \\(\\frac{${m}}{100} \\times ${p.base}\\)`,
              `A1 for ${money(c, result)} cao`
            ],
            explanation:
              `${p.percent}% of ${money(c, p.base)} is \\(\\frac{${p.percent}}{100} \\times ${p.base} = ${change}\\).\n` +
              `${p.up ? `\\(${p.base} + ${change} = ${result}\\)` : `\\(${p.base} - ${change} = ${result}\\)`}, so ${money(c, result)}. (Or in one step: \\(${p.base} \\times ${m / 100} = ${result}\\).)`
          }
        ]
      };
    }

    if (p.variant === "change") {
      const ctx = CHANGE_CONTEXTS[p.context];
      const change = (p.base * p.percent) / 100;
      const after = p.up ? p.base + change : p.base - change;
      const show = (v: number) => (ctx.money ? money(c, v) : `${v}`);
      const ratioPercent = (after / p.base) * 100;
      const diffText = p.up ? `${after} - ${p.base}` : `${p.base} - ${after}`;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Last year ${ctx.thing} was ${show(p.base)}. This year it ${p.up ? ctx.up : ctx.down} to ${show(after)}.\nWork out the percentage ${p.up ? "increase" : "decrease"}.`,
            boxes: [
              { id: "change", label: `The ${p.up ? "increase" : "decrease"}${ctx.money ? ` (${c.symbol})` : ""}`, answer: { type: "number", value: change } },
              {
                id: "answer",
                label: `Percentage ${p.up ? "increase" : "decrease"} (%)`,
                answer: percentSpec(p.percent),
                commonErrors: [
                  { match: percentSpec(Number(((change / after) * 100).toFixed(1))), feedback: `Divide the change by the original value (${show(p.base)}), not the new one.` },
                  { match: percentSpec(ratioPercent), feedback: `${ratioPercent}% is the new value as a percentage of the old. The ${p.up ? "increase" : "decrease"} is the difference from 100%.` }
                ].filter((e, i, all) => Math.abs(e.match.value - p.percent) > 0.05 && all.findIndex((o) => o.match.value === e.match.value) === i)
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "change", marks: 1 }] },
            markScheme: [`M1 for \\(\\frac{${diffText}}{${p.base}} \\times 100\\) or \\(\\frac{${after}}{${p.base}} \\times 100\\) (\\(= ${ratioPercent}\\))`, `A1 for ${p.percent}% cao`],
            explanation:
              `The ${p.up ? "increase" : "decrease"} is \\(${diffText} = ${change}\\).\n` +
              `As a percentage of the original: \\(\\frac{${change}}{${p.base}} \\times 100 = ${p.percent}\\), so ${p.percent}%.`
          }
        ]
      };
    }

    // profit
    const item = ITEMS[p.context];
    const cost = p.count * p.costEach;
    const rest = p.count - p.soldFirst;
    const takings = p.soldFirst * p.priceFirst + rest * p.priceRest;
    const profit = takings - cost;
    const percent = (profit * 100) / cost;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem:
            `${p.name} buys ${p.count} ${item.plural} for ${money(c, p.costEach)} each.\n` +
            `${p.name} sells ${p.soldFirst} of them for ${money(c, p.priceFirst)} each and the rest for ${money(c, p.priceRest)} each.\n` +
            `Work out ${p.name}'s percentage profit.`,
          boxes: [
            { id: "cost", label: `Total cost (${c.symbol})`, answer: moneySpec(cost, c) },
            { id: "takings", label: `Total money from sales (${c.symbol})`, answer: moneySpec(takings, c) },
            {
              id: "answer",
              label: "Percentage profit (%)",
              answer: percentSpec(percent),
              commonErrors: [
                { match: percentSpec(Number(((profit / takings) * 100).toFixed(1))), feedback: `Percentage profit is the profit as a percentage of the cost (${money(c, cost)}), not of the money from sales.` },
                { match: percentSpec((takings * 100) / cost), feedback: `That is the money from sales as a percentage of the cost. Take away 100% to get the profit.` }
              ].filter((e, i, all) => Math.abs(e.match.value - percent) > 0.05 && all.findIndex((o) => o.match.value === e.match.value) === i)
            }
          ],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "cost", marks: 1 }, { box: "takings", marks: 1 }] },
          markScheme: [
            `M1 for the cost: \\(${p.count} \\times ${p.costEach} = ${cost}\\)`,
            `M1 for the money from sales: \\(${p.soldFirst} \\times ${p.priceFirst} + ${rest} \\times ${p.priceRest} = ${takings}\\)`,
            `A1 for ${percent}% cao`
          ],
          explanation:
            `Cost: \\(${p.count} \\times ${p.costEach} = ${cost}\\). ${p.name} sells ${p.soldFirst} and the other \\(${p.count} - ${p.soldFirst} = ${rest}\\).\n` +
            `Money from sales: \\(${p.soldFirst} \\times ${p.priceFirst} + ${rest} \\times ${p.priceRest} = ${p.soldFirst * p.priceFirst} + ${rest * p.priceRest} = ${takings}\\).\n` +
            `Profit: \\(${takings} - ${cost} = ${profit}\\). Percentage profit: \\(\\frac{${profit}}{${cost}} \\times 100 = ${percent}\\), so ${percent}%.`
        }
      ]
    };
  }
});
