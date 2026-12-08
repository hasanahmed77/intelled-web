// MM5 and MM6: converting between currencies, then comparing prices (pattern catalogue:
// measures-and-money.md). Paper 1 numbers: friendly rates, no calculator.
// Easy: one conversion each way (B1 each). Medium: which is cheaper and by how much
// (M1 one price converted, then the difference with the country). Hard: find the rate from a
// paired price and use it, or a missing delivery charge (M1 a price converted, A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { DOLLAR, EURO, NAMES, POUND, fmt, money, moneySpec, textSpec, type Currency } from "../../../lib/measures";

/** Currency pairs with friendly (no calculator) but realistic rates. */
type Pair = { from: Currency; to: Currency; fromPlace: string; toPlace: string; rates: number[] };
const PAIRS: Pair[] = [
  { from: POUND, to: DOLLAR, fromPlace: "the UK", toPlace: "the USA", rates: [1.2, 1.25, 1.3, 1.4] },
  { from: POUND, to: EURO, fromPlace: "the UK", toPlace: "France", rates: [1.1, 1.15, 1.2, 1.25] },
  { from: DOLLAR, to: EURO, fromPlace: "the USA", toPlace: "Spain", rates: [0.8, 0.9, 0.95] },
  { from: EURO, to: DOLLAR, fromPlace: "Germany", toPlace: "the USA", rates: [1.1, 1.2, 1.25] }
];
/** Country answers: "the USA", "USA", "US"… */
const PLACE_NAMES: Record<string, string[]> = {
  "the UK": ["the UK", "UK", "United Kingdom", "the United Kingdom", "Britain"],
  "the USA": ["the USA", "USA", "US", "the US", "America", "United States", "the United States"],
  France: ["France"],
  Spain: ["Spain"],
  Germany: ["Germany"]
};
const ITEMS = ["bike", "laptop", "pair of trainers", "phone", "camera", "jacket", "guitar", "watch"];
/** Things a tourist hires. */
const HIRES = ["bike", "kayak", "car", "surfboard", "boat", "tent"];

type Variant = "convert" | "compare" | "rate" | "delivery";
type Params = { pair: number; r: number; item: string; name: string; variant: Variant; a: number; b: number; c: number };

const worth = (c: Currency, r: number) => `${c.symbol}${r.toFixed(2)}`;
const rateText = (p: Pair, r: number) => `${p.from.symbol}1 = ${worth(p.to, r)}`;

function pickVariant(rng: Rng, difficulty: string): Variant {
  if (difficulty === "easy") return "convert";
  if (difficulty === "medium") return "compare";
  return rng.pick(["rate", "delivery"] as const);
}

const placeText = (p: Pair, which: "from" | "to") => (which === "from" ? p.fromPlace : p.toPlace);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default defineTemplate<Params>({
  id: "mb1-measures-and-money-exchange-rates",
  subject: "maths-b",
  paper: 1,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM5 + MM6: convert between currencies, compare prices, find a rate or a missing charge",
  pick: (rng, difficulty) => {
    const variant = pickVariant(rng, difficulty);
    const pair = rng.int(0, PAIRS.length - 1);
    const r = rng.pick(PAIRS[pair].rates);
    const item = rng.pick(variant === "rate" ? HIRES : ITEMS);
    const name = rng.pick(NAMES);
    if (variant === "convert") return { pair, r, item, name, variant, a: 10 * rng.int(2, 60), b: 10 * rng.int(2, 60), c: 0 };
    if (variant === "compare") {
      // a in `from` currency; b in `to` currency, close to a × r
      const a = 10 * rng.int(4, 50);
      return { pair, r, item, name, variant, a, b: Math.round(a * r) + 5 * rng.pick([-6, -4, -3, -2, 2, 3, 4, 6]), c: 0 };
    }
    if (variant === "rate") {
      // pay b (to) for a (from); then convert c (from)
      const a = 10 * rng.int(5, 40);
      return { pair, r, item, name, variant, a, b: 0, c: 10 * rng.int(2, 30) };
    }
    // delivery: from-price a (incl delivery), to-price b + unknown d; from-price is c more
    const a = 10 * rng.int(20, 90);
    return { pair, r, item, name, variant, a, b: 10 * rng.int(10, 80), c: 10 * rng.int(2, 30) };
  },
  accept: ({ r, variant, a, b, c }) => {
    const cents = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
    if (variant === "convert") return cents(a * r) && Number.isInteger(b * r) && a !== b;
    if (variant === "compare") return b > 0 && cents(b / r) && Math.abs(a * r - b) >= 5;
    if (variant === "rate") return Number.isInteger(a * r) && cents(c * r) && c !== a;
    const usTotal = (a - c) * r;
    const d = usTotal - b;
    return a > c && Number.isInteger(usTotal) && d >= 10 && d <= 200 && d < b / 2;
  },
  build: ({ pair, r, item, name, variant, a, b, c }) => {
    const p = PAIRS[pair];
    const { from, to } = p;
    const rate = rateText(p, r);

    if (variant === "convert") {
      const bAmount = b * r; // an amount in `to` that converts to b in `from`
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: "(a)",
          stem: `Change ${money(from, a)} into ${to.plural}.`,
          boxes: [
            {
              id: "answer",
              label: to.symbol,
              answer: moneySpec(a * r, to),
              commonErrors: [{ match: moneySpec(a / r, to), feedback: `${from.symbol}1 is worth ${worth(to, r)}, so multiply by ${fmt(r)} to change ${from.plural} into ${to.plural}.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${money(to, a * r)} (\\(${a} \\times ${fmt(r)}\\))`],
          explanation: `Each ${from.name} is worth ${worth(to, r)}, so multiply: \\(${a} \\times ${fmt(r)} = ${fmt(a * r)}\\). That's ${money(to, a * r)}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Change ${money(to, bAmount)} into ${from.plural}.`,
          boxes: [
            {
              id: "answer",
              label: from.symbol,
              answer: moneySpec(b, from),
              commonErrors: [{ match: moneySpec(bAmount * r, from), feedback: `To change ${to.plural} into ${from.plural}, divide by ${fmt(r)}: you get fewer ${from.plural} when each is worth more.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${money(from, b)} (\\(${fmt(bAmount)} \\div ${fmt(r)}\\))`],
          explanation: `Each ${from.name} is worth ${worth(to, r)}, so divide: \\(${fmt(bAmount)} \\div ${fmt(r)} = ${b}\\). That's ${money(from, b)}.`
        }
      ];
      return { stem: `The exchange rate is ${rate}.`, parts };
    }

    if (variant === "compare") {
      // a (from) in fromPlace, b (to) in toPlace; compare in `from`
      const bFrom = b / r;
      const diff = Math.abs(a - bFrom);
      const cheaper = a < bFrom ? "from" : "to";
      const place = placeText(p, cheaper);
      const other = placeText(p, cheaper === "from" ? "to" : "from");
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem:
              `A ${item} costs ${money(from, a)} in ${p.fromPlace}.\nThe same ${item} costs ${money(to, b)} in ${p.toPlace}.\n` +
              `The exchange rate is ${rate}.\nIn which country is the ${item} cheaper, and by how much? Give the difference in ${from.plural}.`,
            boxes: [
              { id: "converted", label: `Price in ${p.toPlace}, in ${from.plural}`, answer: moneySpec(bFrom, from) },
              { id: "where", label: "Cheaper in", answer: textSpec(...PLACE_NAMES[place]) },
              {
                id: "difference",
                label: `Difference (${from.symbol})`,
                answer: moneySpec(diff, from),
                commonErrors: [{ match: moneySpec(Math.abs(a * r - b), from), feedback: `That difference is in ${to.plural}. Change the price into ${from.plural} first, then subtract.` }]
              }
            ],
            rule: { kind: "final", final: ["where", "difference"], marks: 3, method: [{ box: "converted", marks: 1 }] },
            markScheme: [
              `M1 for changing one price into the other currency, e.g. \\(${b} \\div ${fmt(r)} = ${fmt(bFrom)}\\)`,
              `M1 A1 for cheaper in ${place} by ${money(from, diff)} (both needed)`
            ],
            explanation:
              `Put both prices in ${from.plural}: \\(${b} \\div ${fmt(r)} = ${fmt(bFrom)}\\), so the ${item} costs ${money(from, bFrom)} in ${p.toPlace}.\n` +
              `${capital(place)} is cheaper than ${other}: \\(${fmt(Math.max(a, bFrom))} - ${fmt(Math.min(a, bFrom))} = ${fmt(diff)}\\), a difference of ${money(from, diff)}.`
          }
        ]
      };
    }

    if (variant === "rate") {
      // pays a·r (to) for something priced a (from); then c (from) costs c·r (to)
      const paid = a * r;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem:
              `On holiday in ${p.fromPlace}, ${name} hires a ${item} for ${money(from, a)}.\n${name} pays for it with ${money(to, paid)}.\n` +
              `Using the same exchange rate, work out the cost in ${to.plural} of a trip that costs ${money(from, c)}.`,
            boxes: [
              {
                id: "rate",
                label: `Exchange rate: ${from.symbol}1 = ${to.symbol}`,
                answer: moneySpec(r, to)
              },
              {
                id: "answer",
                label: `Cost (${to.symbol})`,
                answer: moneySpec(c * r, to),
                commonErrors: [{ match: moneySpec(c / r, to), feedback: `Each ${from.name} is worth ${worth(to, r)}, so multiply by the rate, don't divide.` }]
              }
            ],
            rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "rate", marks: 1 }] },
            markScheme: [`M1 for the exchange rate: \\(${fmt(paid)} \\div ${a} = ${fmt(r)}\\)`, `M1 A1 for ${money(to, c * r)}`],
            explanation:
              `${money(from, a)} is worth ${money(to, paid)}, so ${from.symbol}1 is worth \\(${fmt(paid)} \\div ${a} = ${fmt(r)}\\) ${to.plural}.\n` +
              `The trip costs \\(${c} \\times ${fmt(r)} = ${fmt(c * r)}\\), that is ${money(to, c * r)}.`
          }
        ]
      };
    }

    // delivery: a (from) in fromPlace incl. delivery; b (to) + d (to) delivery in toPlace; a is c more
    const usTotalFrom = a - c;
    const usTotal = usTotalFrom * r;
    const d = usTotal - b;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem:
            `In ${p.fromPlace}, a ${item} costs ${money(from, a)}, including delivery.\n` +
            `In ${p.toPlace}, the same ${item} costs ${money(to, b)} plus a delivery charge of ${to.symbol}\\(d\\).\n` +
            `Including delivery, the ${item} costs ${money(from, c)} more in ${p.fromPlace} than in ${p.toPlace}.\n` +
            `The exchange rate is ${rate}.\nWork out the value of \\(d\\).`,
          boxes: [
            { id: "total", label: `Total cost in ${p.toPlace}, in ${to.plural}`, answer: moneySpec(usTotal, to) },
            {
              id: "d",
              label: "\\(d =\\)",
              answer: moneySpec(d, to),
              commonErrors: [
                { match: moneySpec((a + c) * r - b, to), feedback: `The ${item} is cheaper in ${p.toPlace}, so subtract the ${money(from, c)}: \\(${a} - ${c}\\).` },
                { match: moneySpec(usTotalFrom - b, to), feedback: `${money(from, usTotalFrom)} is in ${from.plural}. Change it into ${to.plural} before subtracting ${money(to, b)}.` }
              ].filter((e) => Math.abs((e.match.value as number) - d) > 1e-9)
            }
          ],
          rule: { kind: "final", final: "d", marks: 3, method: [{ box: "total", marks: 2 }] },
          markScheme: [
            `M1 for changing a price into one currency, e.g. \\((${a} - ${c}) \\times ${fmt(r)} = ${fmt(usTotal)}\\)`,
            `M1 for \\(${b} + d = ${fmt(usTotal)}\\) oe (all in one currency)`,
            `A1 for \\(d = ${fmt(d)}\\) cao`
          ],
          explanation:
            `In ${p.fromPlace} it costs ${money(from, a)}, so in ${p.toPlace} it costs \\(${a} - ${c} = ${usTotalFrom}\\) ${from.plural}.\n` +
            `In ${to.plural}: \\(${usTotalFrom} \\times ${fmt(r)} = ${fmt(usTotal)}\\). So \\(${b} + d = ${fmt(usTotal)}\\) and \\(d = ${fmt(d)}\\).`
        }
      ]
    };
  }
});
