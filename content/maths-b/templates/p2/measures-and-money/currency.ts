// MM5 and MM6 on the calculator paper (pattern catalogue: measures-and-money.md).
// Easy: convert both ways (B1 each), then a price difference in one currency.
// Medium: find the rate from a paired price and use it (M1 rate, M1 use, A1), then a difference.
// Hard: the cheaper of two suppliers in different currencies, each with an offer (5 marks:
// M1 each supplier's cost, M1 into one currency, A1 the cheaper one and by how much).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { DOLLAR, EURO, NAMES, POUND, fmt, money, moneyBetween, moneySpec, roundTo, textSpec, type Currency } from "../../../lib/measures";

type Pair = { from: Currency; to: Currency; fromPlace: string; toPlace: string; lo: number; hi: number };
const PAIRS: Pair[] = [
  { from: POUND, to: DOLLAR, fromPlace: "the UK", toPlace: "the USA", lo: 1.22, hi: 1.34 },
  { from: POUND, to: EURO, fromPlace: "the UK", toPlace: "Italy", lo: 1.12, hi: 1.19 },
  { from: DOLLAR, to: EURO, fromPlace: "the USA", toPlace: "France", lo: 0.86, hi: 0.95 },
  { from: EURO, to: DOLLAR, fromPlace: "Spain", toPlace: "the USA", lo: 1.05, hi: 1.14 }
];
const ITEMS = ["jacket", "camera", "tablet", "bicycle helmet", "pair of headphones", "suitcase"];
const GOODS = [
  { item: "apples", unit: "kg", pack: [10, 12, 15] },
  { item: "rice", unit: "kg", pack: [5, 10, 20] },
  { item: "printer paper", unit: "boxes", pack: [4, 5, 6] }
];

type Params = {
  pair: number;
  r: number;
  name: string;
  item: string;
  a: number;
  b: number;
  c: number;
  /** A price in `to` for the medium trip, and how far (%) the other country's price is from a straight conversion. */
  trip: number;
  spread: number;
  price: number;
  /** Hard: goods, pack size, pack price (from), price per unit (to), delivery (to), % off, amount needed. */
  goods: number;
  pack: number;
  packPrice: number;
  unitPrice: number;
  delivery: number;
  off: number;
  need: number;
};

const rateOf = (rng: Rng, p: Pair) => rng.int(Math.round(p.lo * 100), Math.round(p.hi * 100)) / 100;
const rateText = (p: Pair, r: number) => `${p.from.symbol}1 = ${p.to.symbol}${r.toFixed(2)}`;
const m2 = (n: number) => fmt(roundTo(n, 2));

export default defineTemplate<Params>({
  id: "mb2-measures-and-money-currency",
  subject: "maths-b",
  paper: 2,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM5 + MM6: converting currencies, a rate from a paired price, comparing suppliers",
  pick: (rng, difficulty) => {
    const pair = rng.int(0, PAIRS.length - 1);
    const p = PAIRS[pair];
    const r = rateOf(rng, p);
    const goods = rng.int(0, GOODS.length - 1);
    const pack = rng.pick(GOODS[goods].pack);
    const base = {
      pair,
      r,
      name: rng.pick(NAMES),
      item: rng.pick(ITEMS),
      a: rng.int(40, 900) + rng.pick([0, 0.5, 0.99, 0.25]),
      b: rng.int(1500, 9000),
      c: rng.int(60, 600),
      trip: rng.int(25, 240),
      price: rng.int(30, 900),
      spread: rng.pick([-8, -6, -5, -4, -3, 3, 4, 5, 6, 8]),
      goods,
      pack,
      packPrice: 0,
      unitPrice: 0,
      delivery: 0,
      off: 0,
      need: 0
    };
    if (difficulty !== "hard") return base;
    const packs = 4 * rng.int(1, 3) + rng.int(0, 3);
    const packPrice = rng.int(15, 45) + rng.pick([0, 0.5, 0.99]);
    // price per unit in `to`, close to the pack price per unit converted
    const unitPrice = roundTo(((packPrice / pack) * r * rng.int(75, 105)) / 100, 2);
    return { ...base, packPrice, unitPrice, delivery: rng.int(8, 30) + rng.pick([0, 0.5, 0.8]), off: rng.pick([10, 15, 20, 25]), need: packs * pack };
  },
  accept: (params, difficulty) => {
    if (difficulty !== "hard") {
      const { a, c, r, trip, price, spread } = params;
      const other = Math.round(price * r * (1 + spread / 100));
      return Math.abs(a - c * r) > 5 && Math.abs(trip - c) > 10 && Math.abs(price - a) > 20 && Math.abs(price - other / r) >= 1;
    }
    const { pack, packPrice, unitPrice, delivery, off, need, r } = params;
    const packs = need / pack;
    const costX = (packs - Math.floor(packs / 4)) * packPrice;
    const costY = (unitPrice * need + delivery) * (1 - off / 100);
    const yInFrom = costY / r;
    // close enough to need working out, far enough apart at 2 dp
    return packs >= 4 && Math.abs(costX - yInFrom) >= 1 && Math.abs(costX - yInFrom) / costX < 0.15;
  },
  build: (params, difficulty) => {
    const { pair, r, name, item } = params;
    const p = PAIRS[pair];
    const { from, to } = p;
    const rate = rateText(p, r);

    if (difficulty === "hard") {
      const { goods, pack, packPrice, unitPrice, delivery, off, need } = params;
      const g = GOODS[goods];
      const packs = need / pack;
      const free = Math.floor(packs / 4);
      const costX = (packs - free) * packPrice;
      const beforeOff = unitPrice * need + delivery;
      const costY = beforeOff * (1 - off / 100);
      const yInFrom = costY / r;
      const cheaper = costX < yInFrom ? "A" : "B";
      const diff = Math.abs(costX - yInFrom);
      return {
        stem:
          `A café owner needs ${need} ${g.unit} of ${g.item}. Two suppliers have these prices.\n` +
          `Supplier A, in ${p.fromPlace}: packs of ${pack} ${g.unit} for ${money(from, packPrice)} a pack. Offer: buy 3 packs, get the 4th pack free. Free delivery.\n` +
          `Supplier B, in ${p.toPlace}: ${money(to, unitPrice)} per ${g.unit === "boxes" ? "box" : g.unit}, plus a delivery charge of ${money(to, delivery)}. Offer: ${off}% off the whole order, including delivery.\n` +
          `The exchange rate is ${rate}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Which supplier is cheaper for ${need} ${g.unit} of ${g.item}, and by how much? Give the difference in ${from.plural}.\nShow all your working.`,
            boxes: [
              { id: "costa", label: `Cost from supplier A (${from.symbol})`, answer: moneySpec(costX, from) },
              { id: "costb", label: `Cost from supplier B (${to.symbol})`, answer: moneySpec(costY, to) },
              { id: "converted", label: `Cost from supplier B in ${from.plural}`, answer: moneyBetween([yInFrom, roundTo(costY, 2) / r], from) },
              { id: "cheaper", label: "Cheaper supplier", answer: textSpec(cheaper, `supplier ${cheaper}`) },
              {
                id: "difference",
                label: `Difference (${from.symbol})`,
                answer: moneyBetween([diff, Math.abs(costX - roundTo(yInFrom, 2)), Math.abs(costX - roundTo(roundTo(costY, 2) / r, 2))], from),
                commonErrors: [
                  { match: moneySpec(Math.abs(packs * packPrice - yInFrom), from), feedback: `Supplier A gives every 4th pack free: you pay for ${packs - free} of the ${packs} packs.` },
                  { match: moneySpec(Math.abs(costX - beforeOff / r), from), feedback: `Supplier B's ${off}% comes off the whole order, delivery included.` }
                ].filter((e) => Math.abs((e.match.value as number) - roundTo(diff, 2)) > 0.005)
              }
            ],
            rule: {
              kind: "final",
              final: ["cheaper", "difference"],
              marks: 5,
              method: [
                { box: "costa", marks: 1 },
                { box: "costb", marks: 1 },
                { box: "converted", marks: 1 }
              ]
            },
            markScheme: [
              `M1 for supplier A: ${packs} packs, pay for ${packs - free}: \\(${packs - free} \\times ${m2(packPrice)} = ${m2(costX)}\\)`,
              `M1 for supplier B: \\((${m2(unitPrice)} \\times ${need} + ${m2(delivery)}) \\times ${fmt(1 - off / 100)} = ${m2(costY)}\\)`,
              `M1 for changing to one currency: \\(${m2(costY)} \\div ${r.toFixed(2)} = ${m2(yInFrom)}\\)`,
              `M1 A1 for supplier ${cheaper}, cheaper by ${money(from, diff)} (both needed; awrt)`
            ],
            explanation:
              `Supplier A: ${need} ÷ ${pack} = ${packs} packs; with every 4th free you pay for ${packs - free}: \\(${packs - free} \\times ${m2(packPrice)} = ${m2(costX)}\\), so ${money(from, costX)}.\n` +
              `Supplier B: \\(${m2(unitPrice)} \\times ${need} + ${m2(delivery)} = ${m2(beforeOff)}\\); ${off}% off leaves \\(${m2(beforeOff)} \\times ${fmt(1 - off / 100)} = ${m2(costY)}\\), so ${money(to, costY)}.\n` +
              `In ${from.plural}: \\(${m2(costY)} \\div ${r.toFixed(2)} = ${m2(yInFrom)}\\).\n` +
              `Supplier ${cheaper} is cheaper by \\(${m2(Math.max(costX, yInFrom))} - ${m2(Math.min(costX, yInFrom))} = ${m2(diff)}\\), that is ${money(from, diff)}.`
          }
        ]
      };
    }

    const { a, b, c, trip, spread, price } = params;
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `${name} changes ${money(from, a)} into ${to.plural}.\nWork out how many ${to.plural} ${name} gets. Give your answer to the nearest cent.`.replace("nearest cent", to === POUND ? "nearest penny" : "nearest cent"),
          boxes: [
            {
              id: "answer",
              label: to.symbol,
              answer: moneySpec(a * r, to),
              commonErrors: [{ match: moneySpec(a / r, to), feedback: `${from.symbol}1 buys ${to.symbol}${r.toFixed(2)}, so multiply by ${r.toFixed(2)}.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${money(to, a * r)} (\\(${m2(a)} \\times ${r.toFixed(2)}\\))`],
          explanation: `Each ${from.name} is worth ${to.symbol}${r.toFixed(2)}: \\(${m2(a)} \\times ${r.toFixed(2)} = ${fmt(Number((a * r).toFixed(6)))}\\), so ${money(to, a * r)} to the nearest cent.`.replace("nearest cent", to === POUND ? "nearest penny" : "nearest cent")
        },
        {
          id: "b",
          label: "(b)",
          stem: `A company in ${p.fromPlace} pays a bill of ${money(to, b)}.\nWork out the cost of the bill in ${from.plural}, to the nearest ${from.name}.`,
          boxes: [
            {
              id: "answer",
              label: from.symbol,
              answer: moneySpec(Math.round(b / r), from),
              commonErrors: [{ match: moneySpec(Math.round(b * r), from), feedback: `To change ${to.plural} into ${from.plural}, divide by ${r.toFixed(2)}.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${money(from, Math.round(b / r))} (\\(${b} \\div ${r.toFixed(2)} = ${m2(b / r)}\\ldots\\))`],
          explanation: `Divide by the rate: \\(${b} \\div ${r.toFixed(2)} = ${fmt(Number((b / r).toFixed(4)))}\\ldots\\), so ${money(from, Math.round(b / r))} to the nearest ${from.name}.`
        }
      );
    } else {
      // medium: the rate from a paired price; c (from) buys c·r (to), exact to the cent
      const paid = roundTo(c * r, 2);
      const x = r;
      parts.push({
        id: "a",
        label: "(a)",
        stem:
          `${name} is on holiday in ${p.toPlace}. A hotel stay costs ${money(to, paid)}. ${name} pays ${money(from, c)} for it.\n` +
          `Using the same exchange rate, work out the cost in ${from.plural} of a boat trip that costs ${money(to, trip)}.`,
        boxes: [
          { id: "rate", label: `Exchange rate: ${from.symbol}1 = ${to.symbol}`, answer: moneySpec(x, to) },
          {
            id: "answer",
            label: `Cost (${from.symbol})`,
            answer: moneySpec(trip / x, from),
            commonErrors: [{ match: moneySpec(trip * x, from), feedback: `${from.symbol}1 is worth ${to.symbol}${m2(x)}, so divide the ${to.name} price by ${m2(x)} to get ${from.plural}.` }]
          }
        ],
        rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "rate", marks: 1 }] },
        markScheme: [
          `M1 for the exchange rate: \\(${m2(paid)} \\div ${c} = ${m2(x)}\\)`,
          `M1 for \\(${trip} \\div ${m2(x)}\\) oe`,
          `A1 for ${money(from, trip / x)} (awrt)`
        ],
        explanation:
          `${money(from, c)} buys ${money(to, paid)}, so ${from.symbol}1 buys \\(${m2(paid)} \\div ${c} = ${m2(x)}\\) ${to.plural}.\n` +
          `The boat trip costs \\(${trip} \\div ${m2(x)} = ${m2(trip / x)}\\), that is ${money(from, trip / x)}.`
      });
    }

    // a price difference in one stated currency (both difficulties)
    const other = Math.round(price * r * (1 + spread / 100));
    const otherFrom = other / r;
    const diff = Math.abs(price - otherFrom);
    const cheaperHere = price < otherFrom;
    parts.push({
      id: parts.length === 2 ? "c" : "b",
      label: parts.length === 2 ? "(c)" : "(b)",
      stem:
        `A ${item} costs ${money(from, price)} in ${p.fromPlace}. The same ${item} costs ${money(to, other)} in ${p.toPlace}.\n` +
        `${difficulty === "easy" ? "Work out" : "Using the same exchange rate, work out"} the difference between the two prices, in ${from.plural}.`,
      boxes: [
        { id: "converted", label: `Price in ${p.toPlace}, in ${from.plural}`, answer: moneySpec(otherFrom, from) },
        {
          id: "answer",
          label: `Difference (${from.symbol})`,
          answer: moneySpec(diff, from),
          commonErrors: [{ match: moneySpec(Math.abs(price * r - other), from), feedback: `That difference is in ${to.plural}. Change ${money(to, other)} into ${from.plural} first.` }]
        }
      ],
      rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "converted", marks: 1 }] },
      markScheme: [`M1 for \\(${other} \\div ${r.toFixed(2)} = ${m2(otherFrom)}\\)`, `A1 for ${money(from, diff)} (awrt)`],
      explanation:
        `Change the ${p.toPlace === "the USA" ? "US" : p.toPlace} price into ${from.plural}: \\(${other} \\div ${r.toFixed(2)} = ${m2(otherFrom)}\\).\n` +
        `Difference \\(= ${cheaperHere ? `${m2(otherFrom)} - ${price}` : `${price} - ${m2(otherFrom)}`} = ${m2(diff)}\\), so ${money(from, diff)} (cheaper in ${cheaperHere ? p.fromPlace : p.toPlace}).`
    });
    return { stem: difficulty === "easy" ? `The exchange rate is ${rate}.` : "", parts };
  }
});
