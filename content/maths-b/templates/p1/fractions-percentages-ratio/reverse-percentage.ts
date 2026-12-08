// FP5: reverse percentages (pattern catalogue: fractions-percentages-ratio.md).
// Pearson: M1 value ÷ multiplier (e.g. ÷ 0.8, or value ÷ 80 × 100), A1 cao; 3 marks when the
// after-value is built first (M1 the after-value, M1 ÷ multiplier, A1). Paper 1, no calculator:
// the method box is 1% of the original, the usual non-calculator route.
import { defineTemplate } from "@/features/content/template";
import { NAMES, money, moneySpec, POUND, DOLLAR, EURO } from "../../../lib/measures";

type Params = { variant: "sale" | "any" | "payments"; name: string; currency: number; original: number; percent: number; up: boolean; context: number; payments: number; deposit: number };

const CURRENCY = [POUND, DOLLAR, EURO];

const ITEMS = ["a laptop", "a sofa", "a bicycle", "a television", "a washing machine", "a guitar"];
const the = (item: string) => item.replace(/^an? /, "the ");

const ANY_CONTEXTS = [
  { up: "After a {p}% pay rise, {name} earns {v} a month.", down: "After a {p}% pay cut, {name} earns {v} a month.", ask: "{name}'s monthly pay before the change", label: "Pay before" },
  { up: "The price of a train season ticket goes up by {p}% to {v}.", down: "The price of a train season ticket goes down by {p}% to {v}.", ask: "the price of the ticket before the change", label: "Price before" },
  { up: "The value of a painting rises by {p}% to {v}.", down: "The value of a car falls by {p}% to {v}.", ask: "the value before the change", label: "Value before" }
];

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-reverse-percentage",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP5: the original value from a value after a percentage change; the after-value may be built from payments",
  pick: (rng, difficulty) => {
    const variant = difficulty === "easy" ? "sale" : difficulty === "medium" ? "any" : "payments";
    const percent = variant === "sale" ? rng.pick([10, 20, 25, 30, 40, 50]) : variant === "any" ? rng.pick([4, 5, 6, 8, 12, 15, 16, 24, 35, 45]) : rng.pick([10, 15, 20, 25, 30, 35, 40]);
    return {
      variant,
      name: rng.pick(NAMES),
      currency: rng.int(0, 2),
      original: rng.int(4, 120) * 5,
      percent,
      up: variant === "any" ? rng.bool() : false,
      context: rng.int(0, 5),
      payments: rng.pick([3, 4, 5, 6, 8, 10, 12]),
      deposit: rng.int(1, 20) * 10
    };
  },
  accept: ({ variant, original, percent, up, payments, deposit }) => {
    const after = (original * (up ? 100 + percent : 100 - percent)) / 100;
    // the after-value in whole money units
    if (!Number.isInteger(after)) return false;
    if (variant !== "payments") return true;
    const rest = after - deposit;
    return rest > 0 && rest % payments === 0 && deposit < after / 2 && rest / payments >= 10;
  },
  build: ({ variant, name, currency, original, percent, up, context, payments, deposit }) => {
    const c = CURRENCY[currency];
    const m = up ? 100 + percent : 100 - percent;
    const after = (original * m) / 100;
    const onePercent = after / m;
    const wrong = (after * (up ? 100 - percent : 100 + percent)) / 100;
    const answerBox = (label: string) => ({
      id: "answer",
      label: `${label} (${c.symbol})`,
      answer: moneySpec(original, c),
      commonErrors: [
        {
          match: moneySpec(wrong, c),
          feedback: `${percent}% of ${money(c, after)} isn't the ${up ? "increase" : "reduction"}: the ${percent}% is of the original value. ${money(c, after)} is ${m}% of the original, so divide by ${m / 100}.`
        }
      ].filter((e) => Math.abs((e.match.value as number) - original) > 0.005)
    });
    const oneBox = { id: "one", label: `1% of the original (${c.symbol})`, answer: moneySpec(onePercent, c) };
    const steps = `${money(c, after)} is \\(100\\% ${up ? "+" : "-"} ${percent}\\% = ${m}\\%\\) of the original.\n1% is \\(${after} \\div ${m} = ${Number(onePercent.toFixed(4))}\\), so 100% is \\(${Number(onePercent.toFixed(4))} \\times 100 = ${original}\\): ${money(c, original)}.\n(Or \\(${after} \\div ${m / 100} = ${original}\\).)`;

    if (variant === "sale" || variant === "any") {
      const item = ITEMS[context];
      const ctx = ANY_CONTEXTS[context % ANY_CONTEXTS.length];
      const fill = (t: string) => t.replace("{p}", `${percent}`).replace("{v}", money(c, after)).replace(/\{name\}/g, name);
      const stem =
        variant === "sale"
          ? `In a sale, all prices are reduced by ${percent}%.\nThe sale price of ${item} is ${money(c, after)}.\nWork out the price of ${the(item)} before the sale.`
          : `${fill(up ? ctx.up : ctx.down)}\nWork out ${fill(ctx.ask)}.`;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem,
            boxes: [oneBox, answerBox(variant === "sale" ? "Price before the sale" : ctx.label)],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "one", marks: 1 }] },
            markScheme: [`M1 for \\(${after} \\div ${m / 100}\\) or \\(\\frac{${after}}{${m}} \\times 100\\)`, `A1 for ${money(c, original)} cao`],
            explanation: steps
          }
        ]
      };
    }

    // payments: the sale price is paid as a deposit plus equal monthly payments
    const item = ITEMS[context];
    const each = (after - deposit) / payments;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem:
            `${name} buys ${item} in a sale. The sale price is ${percent}% less than the normal price.\n` +
            `${name} pays a deposit of ${money(c, deposit)} and then ${payments} monthly payments of ${money(c, each)} to pay the sale price.\n` +
            `Work out the normal price of ${the(item)}.`,
          boxes: [{ id: "paid", label: `Sale price (${c.symbol})`, answer: moneySpec(after, c) }, oneBox, answerBox("Normal price")],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "paid", marks: 1 }, { box: "one", marks: 1 }] },
          markScheme: [
            `M1 for the sale price \\(${deposit} + ${payments} \\times ${each} = ${after}\\)`,
            `M1 for \\(${after} \\div ${m / 100}\\) or \\(\\frac{${after}}{${m}} \\times 100\\)`,
            `A1 for ${money(c, original)} cao`
          ],
          explanation: `Sale price: \\(${deposit} + ${payments} \\times ${each} = ${deposit} + ${payments * each} = ${after}\\).\n` + steps
        }
      ]
    };
  }
});
