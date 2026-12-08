// FP2 + FP5 + FP4 on the calculator paper: a small business (pattern catalogue: fractions-percentages-ratio.md).
// (a) share the profit in a ratio (M1 one part, A1; hard: from a difference, M1 M1 A1).
// (b) the cost before a profit is added (M1 ÷ multiplier, A1; hard: tax on top, M1 M1 A1).
// (c) percentage change in the profit (M1, A1); hard: percentage profit on a batch (M1 M1 A1).
import { defineTemplate } from "@/features/content/template";
import { DOLLAR, EURO, NAMES, POUND, fmt, money, moneySpec, roundTo } from "../../../lib/measures";
import { gcd, multiplier, percentSpec, ratioText } from "../../../lib/fractions";

type Params = {
  names: string[];
  currency: number;
  ratio: number[];
  unit: number;
  ask: number;
  shop: number;
  cost: number;
  markup: number;
  newProfit: number;
  batch: number;
  sold: number;
  off: number;
  bcost: number;
  bmark: number;
};

const CURRENCY = [POUND, DOLLAR, EURO];
const SHOPS = [
  { shop: "a bakery", item: "wedding cake", batchItem: "birthday cakes" },
  { shop: "a bicycle shop", item: "mountain bike", batchItem: "bicycle lights" },
  { shop: "a furniture shop", item: "dining table", batchItem: "cushions" },
  { shop: "a phone shop", item: "phone", batchItem: "phone cases" }
];
const TAX = 20;
/** Money inside LaTeX: whole amounts as they are, else 2 dp (21.5 → 21.50). */
const cash = (v: number) => (Number.isInteger(roundTo(v, 2)) ? String(roundTo(v, 2)) : roundTo(v, 2).toFixed(2));

export default defineTemplate<Params>({
  id: "mb2-fractions-percentages-ratio-business",
  subject: "maths-b",
  paper: 2,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP2 + FP5 + FP4: sharing a profit, the cost before a mark-up, percentage change or profit",
  pick: (rng, difficulty) => {
    const count = difficulty === "easy" ? 2 : 3;
    return {
      names: rng.shuffle([...NAMES]).slice(0, count),
      currency: rng.int(0, 2),
      ratio: Array.from({ length: count }, () => rng.int(1, 9)),
      unit: rng.int(200, 3000) * 5,
      ask: rng.int(0, count - 1),
      shop: rng.int(0, SHOPS.length - 1),
      cost: difficulty === "medium" ? rng.int(4000, 90000) / 100 : rng.int(8, 160) * 5,
      markup: difficulty === "easy" ? rng.pick([20, 25, 30, 40, 50, 60]) : rng.int(12, 65),
      newProfit: rng.int(-25, 40),
      batch: rng.pick([40, 50, 60, 80, 100, 120, 150]),
      sold: rng.int(20, 90),
      off: rng.pick([20, 25, 30, 40, 50]),
      bcost: rng.int(150, 2500) / 100,
      bmark: rng.int(30, 120)
    };
  },
  accept: ({ ratio, ask, unit, cost, markup, newProfit, batch, sold, off, bcost, bmark }, difficulty) => {
    if (ratio.reduce((a, x) => gcd(a, x), 0) !== 1 || new Set(ratio).size !== ratio.length || ratio[ask] === 1) return false;
    if (unit * ratio.reduce((a, b) => a + b, 0) > 200_000) return false;
    const price = cost * multiplier(markup) * (difficulty === "hard" ? multiplier(TAX) : 1);
    // the selling price is a whole number of cents (it's what the customer sees)
    if (Math.abs(price * 100 - Math.round(price * 100)) > 1e-6) return false;
    if (Math.abs(newProfit) < 3) return false;
    if (difficulty === "hard") {
      const [hi, lo] = [Math.max(...ratio), Math.min(...ratio)];
      // the sale price is a whole number of cents too
      const fullCents = Math.round(roundTo(bcost * multiplier(bmark), 2) * 100);
      return hi - lo >= 2 && sold < batch && sold >= batch / 2 && (fullCents * (100 - off)) % 100 === 0;
    }
    return true;
  },
  build: ({ names, currency, ratio, unit, ask, shop, cost, markup, newProfit, batch, sold, off, bcost, bmark }, difficulty) => {
    const c = CURRENCY[currency];
    const s = SHOPS[shop];
    const sum = ratio.reduce((a, b) => a + b, 0);
    const profit = unit * sum;
    const who = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]}, ${names[1]} and ${names[2]}`;

    // (a)
    let partA;
    if (difficulty !== "hard") {
      const share = unit * ratio[ask];
      partA = {
        id: "a",
        label: "(a)",
        stem: `In 2025 the profit of the shop was ${money(c, profit)}.\n${who} share the profit in the ratio ${ratioText(ratio)}.\nWork out how much ${names[ask]} gets.`,
        boxes: [
          { id: "part", label: `One part (${c.symbol})`, answer: moneySpec(unit, c) },
          {
            id: "share",
            label: `${names[ask]}'s share (${c.symbol})`,
            answer: moneySpec(share, c),
            commonErrors: [{ match: moneySpec(roundTo(profit / ratio[ask], 2), c), feedback: `Divide by the total number of parts, ${sum}, not by ${ratio[ask]}.` }].filter((e) => e.match.value !== share)
          }
        ],
        rule: { kind: "final" as const, final: "share", marks: 2, method: [{ box: "part", marks: 1 }] },
        markScheme: [`M1 for \\(${profit} \\div ${sum} = ${unit}\\)`, `A1 for ${money(c, share)} cao`],
        explanation: `There are \\(${ratio.join(" + ")} = ${sum}\\) parts. One part is \\(${profit} \\div ${sum} = ${unit}\\).\n${names[ask]} gets \\(${ratio[ask]} \\times ${unit} = ${share}\\), so ${money(c, share)}.`
      };
    } else {
      const hi = ratio.indexOf(Math.max(...ratio));
      const lo = ratio.indexOf(Math.min(...ratio));
      const diff = unit * (ratio[hi] - ratio[lo]);
      partA = {
        id: "a",
        label: "(a)",
        stem: `${who} share the profit for 2025 in the ratio ${ratioText(ratio)}.\n${names[hi]} gets ${money(c, diff)} more than ${names[lo]}.\nWork out the total profit for 2025.`,
        boxes: [
          { id: "part", label: `One part (${c.symbol})`, answer: moneySpec(unit, c) },
          {
            id: "share",
            label: `Total profit (${c.symbol})`,
            answer: moneySpec(profit, c),
            commonErrors: [{ match: moneySpec(diff * sum, c), feedback: `${money(c, diff)} is worth \\(${ratio[hi]} - ${ratio[lo]} = ${ratio[hi] - ratio[lo]}\\) parts, not one.` }].filter((e) => e.match.value !== profit)
          }
        ],
        rule: { kind: "final" as const, final: "share", marks: 3, method: [{ box: "part", marks: 2 }] },
        markScheme: [`M1 for \\(${ratio[hi]} - ${ratio[lo]} = ${ratio[hi] - ratio[lo]}\\) parts`, `M1 for one part \\(${diff} \\div ${ratio[hi] - ratio[lo]} = ${unit}\\)`, `A1 for ${money(c, profit)} cao`],
        explanation: `${names[hi]} has \\(${ratio[hi]} - ${ratio[lo]} = ${ratio[hi] - ratio[lo]}\\) more parts than ${names[lo]}, worth ${money(c, diff)}, so one part is \\(${diff} \\div ${ratio[hi] - ratio[lo]} = ${unit}\\).\nTotal: \\(${sum} \\times ${unit} = ${profit}\\), so ${money(c, profit)}.`
      };
    }

    // (b)
    const m = multiplier(markup);
    const before = roundTo(cost * m, 2);
    const price = difficulty === "hard" ? roundTo(before * multiplier(TAX), 2) : before;
    const wrongB = roundTo(price * (1 - markup / 100), 2);
    const partB =
      difficulty !== "hard"
        ? {
            id: "b",
            label: "(b)",
            stem: `The shop sells a ${s.item} for ${money(c, price)}. This price is the cost to the shop plus a profit of ${markup}% of that cost.\nWork out the cost of the ${s.item} to the shop.`,
            boxes: [
              { id: "pct", label: "The selling price as a percentage of the cost (%)", answer: percentSpec(100 + markup) },
              {
                id: "cost",
                label: `Cost to the shop (${c.symbol})`,
                answer: moneySpec(cost, c),
                commonErrors: [{ match: moneySpec(wrongB, c), feedback: `The ${markup}% is of the cost, not of the selling price. ${money(c, price)} is ${100 + markup}% of the cost: divide by ${m}.` }].filter((e) => Math.abs((e.match.value as number) - cost) > 0.005)
              }
            ],
            rule: { kind: "final" as const, final: "cost", marks: 2, method: [{ box: "pct", marks: 1 }] },
            markScheme: [`M1 for \\(${cash(price)} \\div ${m}\\) oe`, `A1 for ${money(c, cost)} cao`],
            explanation: `${money(c, price)} is \\(100\\% + ${markup}\\% = ${100 + markup}\\%\\) of the cost.\nCost \\(= ${cash(price)} \\div ${m} = ${cash(cost)}\\), so ${money(c, cost)}.`
          }
        : {
            id: "b",
            label: "(b)",
            stem:
              `The shop adds a profit of ${markup}% to the cost of a ${s.item}. Tax of ${TAX}% is then added to this price.\n` +
              `A customer pays ${money(c, price)} for the ${s.item}, including tax.\nWork out the cost of the ${s.item} to the shop.`,
            boxes: [
              { id: "pct", label: `Price before tax (${c.symbol})`, answer: moneySpec(before, c) },
              {
                id: "cost",
                label: `Cost to the shop (${c.symbol})`,
                answer: moneySpec(cost, c),
                commonErrors: [
                  { match: moneySpec(roundTo(price / multiplier(markup + TAX), 2), c), feedback: `The two percentages don't add: divide by ${multiplier(TAX)} for the tax, then by ${m} for the profit.` }
                ].filter((e) => Math.abs((e.match.value as number) - cost) > 0.005)
              }
            ],
            rule: { kind: "final" as const, final: "cost", marks: 3, method: [{ box: "pct", marks: 1 }] },
            markScheme: [`M1 for \\(${cash(price)} \\div ${multiplier(TAX)} = ${cash(before)}\\)`, `M1 for \\(\\frac{${cash(price)}}{${multiplier(TAX)} \\times ${m}}\\) oe`, `A1 for ${money(c, cost)} cao`],
            explanation: `Take the tax off first: \\(${cash(price)} \\div ${multiplier(TAX)} = ${cash(before)}\\).\nThat is ${100 + markup}% of the cost, so the cost is \\(${cash(before)} \\div ${m} = ${cash(cost)}\\): ${money(c, cost)}.`
          };

    // (c)
    let partC;
    if (difficulty !== "hard") {
      const p2 = roundTo(profit * multiplier(newProfit) + (unit % 7) * 3, 0);
      const change = ((p2 - profit) / profit) * 100;
      const up = change > 0;
      const dp = difficulty === "easy";
      const acc = dp ? ({ kind: "dp", dp: 1 } as const) : ({ kind: "sf", sf: 3 } as const);
      const shown = dp ? Math.abs(change).toFixed(1) : Math.abs(change).toPrecision(3);
      const wrong = (Math.abs(p2 - profit) / p2) * 100;
      partC = {
        id: "c",
        label: "(c)",
        stem: `In 2026 the profit was ${money(c, p2)}.\nWork out the percentage ${up ? "increase" : "decrease"} in the profit from 2025 to 2026. Give your answer ${dp ? "to 1 decimal place" : "to 3 significant figures"}.`,
        boxes: [
          { id: "change", label: `${up ? "Increase" : "Decrease"} in profit (${c.symbol})`, answer: moneySpec(Math.abs(p2 - profit), c) },
          {
            id: "percent",
            label: `Percentage ${up ? "increase" : "decrease"} (%)`,
            answer: percentSpec(Math.abs(change), acc),
            commonErrors: Math.abs(wrong - Math.abs(change)) > 0.2 ? [{ match: percentSpec(wrong, acc), feedback: `Divide by the 2025 profit (${money(c, profit)}), the value you are changing from.` }] : []
          }
        ],
        rule: { kind: "final" as const, final: "percent", marks: 2, method: [{ box: "change", marks: 1 }] },
        markScheme: [`M1 for \\(\\frac{${up ? `${p2} - ${profit}` : `${profit} - ${p2}`}}{${profit}} \\times 100\\) or \\(\\frac{${p2}}{${profit}} \\times 100\\)`, `A1 for ${shown}% (awrt)`],
        explanation: `The ${up ? "increase" : "decrease"} is \\(${Math.abs(p2 - profit)}\\).\n\\(\\frac{${Math.abs(p2 - profit)}}{${profit}} \\times 100 = ${fmt(Number(Math.abs(change).toPrecision(6)))}\\ldots\\), so ${shown}%.`
      };
    } else {
      const each = bcost;
      const full = roundTo(bcost * multiplier(bmark), 2);
      const sale = roundTo(full * (1 - off / 100), 2);
      const total = batch * each;
      const takings = roundTo(sold * full + (batch - sold) * sale, 2);
      const pp = ((takings - total) / total) * 100;
      const shown = Math.abs(pp).toPrecision(3);
      partC = {
        id: "c",
        label: "(c)",
        stem:
          `The shop buys ${batch} ${s.batchItem} for ${money(c, each)} each.\n` +
          `It sells ${sold} of them for ${money(c, full)} each and the rest in a sale at ${off}% off that price.\n` +
          `Work out the shop's percentage ${pp >= 0 ? "profit" : "loss"} on the ${s.batchItem}. Give your answer to 3 significant figures.`,
        boxes: [
          { id: "total", label: `Total cost (${c.symbol})`, answer: moneySpec(total, c) },
          { id: "takings", label: `Total money from sales (${c.symbol})`, answer: moneySpec(takings, c) },
          {
            id: "percent",
            label: `Percentage ${pp >= 0 ? "profit" : "loss"} (%)`,
            answer: percentSpec(Math.abs(pp), { kind: "sf", sf: 3 }),
            commonErrors:
              Math.abs(Math.abs(takings - total) / takings - Math.abs(pp) / 100) > 0.005
                ? [{ match: percentSpec((Math.abs(takings - total) / takings) * 100, { kind: "sf", sf: 3 }), feedback: `Percentage ${pp >= 0 ? "profit" : "loss"} is out of the cost (${money(c, total)}), not the money from sales.` }]
                : []
          }
        ],
        rule: { kind: "final" as const, final: "percent", marks: 3, method: [{ box: "total", marks: 1 }, { box: "takings", marks: 1 }] },
        markScheme: [
          `M1 for the total cost \\(${batch} \\times ${cash(each)} = ${cash(total)}\\)`,
          `M1 for the money from sales \\(${sold} \\times ${cash(full)} + ${batch - sold} \\times ${cash(sale)} = ${cash(takings)}\\)`,
          `A1 for ${shown}% (awrt)`
        ],
        explanation:
          `Cost: \\(${batch} \\times ${cash(each)} = ${cash(total)}\\). Sale price: \\(${cash(full)} \\times ${multiplier(-off)} = ${cash(sale)}\\).\n` +
          `Money from sales: \\(${sold} \\times ${cash(full)} + ${batch - sold} \\times ${cash(sale)} = ${cash(takings)}\\).\n` +
          `\\(\\frac{${cash(roundTo(Math.abs(takings - total), 2))}}{${cash(total)}} \\times 100 = ${fmt(Number(Math.abs(pp).toPrecision(6)))}\\ldots\\), so ${shown}%.`
      };
    }

    return {
      stem: `${who} own ${s.shop}.`,
      parts: [partA, partB, partC]
    };
  }
});
