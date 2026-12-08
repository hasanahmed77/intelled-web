// MM7: costs made of a fixed charge plus rates (pattern catalogue: measures-and-money.md).
// Easy and Medium: a hire cost (fixed fee + per day + per km), then the most km a budget
// allows. Hard: a market stall's profit and the smallest number of sales for a profit, then
// two price plans compared. Pearson: M1 for the components, A1 cao; "smallest number"
// answers round up (examiner reports: break-even values rounded down).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { DOLLAR, NAMES, POUND, fmt, money, moneySpec, numberSpec, type Currency } from "../../../lib/measures";

type Params = {
  dollars: boolean;
  name: string;
  vehicle: string;
  makes: string;
  /** Hire: fee, per day, per km (in cents/pence when below 1). Stall: fee per day, cost per item, price per item. */
  fee: number;
  perDay: number;
  perKm: number;
  vehicles: number;
  days: number;
  km: number;
  budget: number;
  /** Hard (c): two plans, monthly fee and price per minute. */
  plans: [number, number, number, number];
  minutes: number;
};

const VEHICLES = ["van", "minibus", "car"];
const MAKES = ["cards", "candles", "bracelets", "cupcakes", "keyrings"];
const plural = (word: string) => (word.endsWith("s") ? `${word}es` : `${word}s`);
const m2 = (n: number) => fmt(Math.round(n * 100) / 100);

export default defineTemplate<Params>({
  id: "mb2-measures-and-money-cost-models",
  subject: "maths-b",
  paper: 2,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM7: fixed charge plus rates: hire costs, budgets, break-even and comparing plans",
  pick: (rng, difficulty) => {
    const common = { dollars: rng.bool(), name: rng.pick(NAMES), vehicle: rng.pick(VEHICLES), makes: rng.pick(MAKES) };
    if (difficulty !== "hard") {
      return {
        ...common,
        fee: 5 * rng.int(4, 20),
        perDay: 5 * rng.int(6, 30),
        perKm: rng.int(15, 95) / 100,
        vehicles: difficulty === "medium" ? rng.int(2, 5) : 1,
        days: rng.int(2, 7),
        km: 10 * rng.int(8, 60),
        budget: 50 * rng.int(8, 40),
        plans: [0, 0, 0, 0],
        minutes: 0
      };
    }
    // stall: fee per day, cost to make each item, selling price
    const cost = rng.int(80, 450) / 100;
    return {
      ...common,
      fee: rng.int(12, 45),
      perDay: cost,
      perKm: Math.round((cost + rng.int(60, 300) / 100) * 100) / 100,
      vehicles: 0,
      days: 0,
      km: rng.int(15, 60),
      budget: 0,
      plans: [rng.int(5, 15), rng.int(6, 15) / 100, rng.int(16, 35), rng.int(1, 5) / 100],
      minutes: 50 * rng.int(4, 16)
    };
  },
  accept: (p, difficulty) => {
    if (difficulty !== "hard") {
      const fixed = p.vehicles * (p.fee + p.perDay * p.days);
      const left = p.budget - (p.fee + p.perDay * p.days);
      const most = Math.floor(left / p.perKm + 1e-9);
      // a budget that covers the fixed part with room for driving, and a cut-off that isn't exact
      return fixed > 0 && left > 20 && most >= 30 && most <= 1200 && Math.abs(left / p.perKm - most) > 0.05;
    }
    const [f1, r1, f2, r2] = p.plans;
    const breakEven = p.fee / (p.perKm - p.perDay);
    const equal = (f2 - f1) / (r1 - r2);
    const profitAtKm = p.km * (p.perKm - p.perDay) - p.fee;
    return (
      p.perKm > p.perDay &&
      breakEven >= 4 &&
      breakEven <= 60 &&
      Math.abs(breakEven - Math.round(breakEven)) > 0.05 &&
      profitAtKm > 1 &&
      r1 > r2 &&
      f2 > f1 &&
      Number.isInteger(Math.round(equal * 1e6) / 1e6) &&
      equal >= 50 &&
      equal <= 1500 &&
      Math.abs(p.minutes - equal) >= 25
    );
  },
  build: (p, difficulty) => {
    const c: Currency = p.dollars ? DOLLAR : POUND;
    const cents = c === DOLLAR ? "cents" : "pence";
    const perKmText = `${Math.round(p.perKm * 100)} ${cents}`;

    if (difficulty !== "hard") {
      const vehicle = p.vehicle;
      const oneFixed = p.fee + p.perDay * p.days;
      const oneTotal = oneFixed + p.perKm * p.km;
      const total = p.vehicles * oneTotal;
      const left = p.budget - oneFixed;
      const most = Math.floor(left / p.perKm + 1e-9);
      const many = p.vehicles > 1;
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: "(a)",
          stem: many
            ? `A school hires ${p.vehicles} ${plural(vehicle)} for ${p.days} days. Each ${vehicle} travels ${p.km} km.\nWork out the total cost of hiring the ${p.vehicles} ${plural(vehicle)}.`
            : `${p.name} hires a ${vehicle} for ${p.days} days and travels ${p.km} km.\nWork out the total cost.`,
          boxes: [
            { id: "days", label: `Cost of the ${p.days} days for one ${vehicle} (${c.symbol})`, answer: moneySpec(p.perDay * p.days, c) },
            {
              id: "answer",
              label: `Total cost (${c.symbol})`,
              answer: moneySpec(total, c),
              commonErrors: [
                ...(many ? [{ match: moneySpec(p.vehicles * (p.perDay * p.days + p.perKm * p.km) + p.fee, c), feedback: `Each ${vehicle} has its own fixed charge: multiply the whole cost for one ${vehicle} by ${p.vehicles}.` }] : []),
                { match: moneySpec(p.vehicles * (p.fee + p.perDay + p.perKm * p.km), c), feedback: `The daily charge is for each day: multiply it by ${p.days}.` },
                { match: moneySpec(p.vehicles * (p.fee + p.perDay * p.days + p.perKm * 100 * p.km), c), feedback: `The charge per km is in ${cents}: ${perKmText} is ${money(c, p.perKm)}.` }
              ].filter((e) => Math.abs((e.match.value as number) - total) > 0.005)
            }
          ],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "days", marks: 1 }] },
          markScheme: [
            `M1 for two of the three parts, e.g. ${money(c, p.fee)} and \\(${p.perDay} \\times ${p.days} = ${p.perDay * p.days}\\)`,
            `M1 for all three: \\(${p.fee} + ${p.perDay * p.days} + ${m2(p.perKm)} \\times ${p.km}\\)${many ? `, then \\(\\times ${p.vehicles}\\)` : ""}`,
            `A1 for ${money(c, total)} cao`
          ],
          explanation:
            `For one ${vehicle}: fixed charge ${money(c, p.fee)}; days \\(${p.perDay} \\times ${p.days} = ${p.perDay * p.days}\\); distance \\(${m2(p.perKm)} \\times ${p.km} = ${m2(p.perKm * p.km)}\\).\n` +
            `Cost for one ${vehicle} \\(= ${p.fee} + ${p.perDay * p.days} + ${m2(p.perKm * p.km)} = ${m2(oneTotal)}\\)` +
            (many ? `, so for ${p.vehicles}: \\(${p.vehicles} \\times ${m2(oneTotal)} = ${m2(total)}\\), that is ${money(c, total)}.` : `, that is ${money(c, total)}.`)
        },
        {
          id: "b",
          label: "(b)",
          stem: `${many ? p.name : "Another customer"} hires one ${vehicle} for ${p.days} days and can spend at most ${money(c, p.budget)}.\nWork out the greatest number of whole kilometres the ${vehicle} can travel.`,
          boxes: [
            { id: "left", label: `Money left for distance (${c.symbol})`, answer: moneySpec(left, c) },
            {
              id: "answer",
              label: "Greatest distance (km)",
              answer: numberSpec(most, ["km", "kilometres"]),
              commonErrors: [
                { match: numberSpec(most + 1), feedback: `${most + 1} km would cost more than ${money(c, p.budget)}: round down here, because the budget can't be exceeded.` },
                { match: numberSpec(Math.floor(p.budget / p.perKm)), feedback: "Take off the fixed charge and the daily charges first; only the money left pays for distance." }
              ].filter((e) => e.match.value !== most)
            }
          ],
          rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "left", marks: 1 }] },
          markScheme: [
            `M1 for the money left: \\(${p.budget} - ${p.fee} - ${p.perDay * p.days} = ${m2(left)}\\)`,
            `M1 for \\(${m2(left)} \\div ${m2(p.perKm)} = ${fmt(Number((left / p.perKm).toFixed(3)))}\\ldots\\)`,
            `A1 for ${most} km (rounded down)`
          ],
          explanation:
            `The fixed charge and ${p.days} days cost \\(${p.fee} + ${p.perDay * p.days} = ${m2(oneFixed)}\\), leaving \\(${p.budget} - ${m2(oneFixed)} = ${m2(left)}\\).\n` +
            `Each km costs ${money(c, p.perKm)}: \\(${m2(left)} \\div ${m2(p.perKm)} = ${fmt(Number((left / p.perKm).toFixed(3)))}\\ldots\\). Round down (one more km would go over budget): ${most} km.`
        }
      ];
      return {
        stem: `A company hires out ${plural(vehicle)}. The cost of hiring one ${vehicle} is:\n${money(c, p.fee)} fixed charge\n${money(c, p.perDay)} for each day\n${perKmText} for each kilometre travelled.`,
        parts
      };
    }

    // hard: market stall, then two plans
    const things = p.makes;
    const thing = things === "candles" ? "candle" : things.slice(0, -1);
    const fee = p.fee;
    const cost = p.perDay;
    const price = p.perKm;
    const margin = price - cost;
    const profit = p.km * margin - fee;
    const breakEven = fee / margin;
    const smallest = Math.floor(breakEven) + 1;
    const [f1, r1, f2, r2] = p.plans;
    const equal = Math.round(((f2 - f1) / (r1 - r2)) * 1e6) / 1e6;
    const costA = f1 + r1 * p.minutes;
    const costB = f2 + r2 * p.minutes;
    const cheaper = costA < costB ? "A" : "B";
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem:
            `${p.name} makes ${things} and sells them at a market stall.\nThe stall costs ${money(c, fee)} a day. Each ${thing} costs ${money(c, cost)} to make and sells for ${money(c, price)}.\n` +
            `On Saturday ${p.name} makes and sells ${p.km} ${things}.\nWork out ${p.name}'s profit on Saturday.`,
          boxes: [
            { id: "per", label: `Profit on each ${thing} before the stall fee (${c.symbol})`, answer: moneySpec(margin, c) },
            {
              id: "answer",
              label: `Profit (${c.symbol})`,
              answer: moneySpec(profit, c),
              commonErrors: [{ match: moneySpec(p.km * margin, c), feedback: `Take off the ${money(c, fee)} for the stall as well.` }]
            }
          ],
          rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "per", marks: 1 }] },
          markScheme: [`M1 for \\(${p.km} \\times ${m2(price)} - ${p.km} \\times ${m2(cost)} - ${fee}\\) oe`, `A1 for ${money(c, profit)} cao`],
          explanation: `Takings \\(${p.km} \\times ${m2(price)} = ${m2(p.km * price)}\\); costs \\(${p.km} \\times ${m2(cost)} + ${fee} = ${m2(p.km * cost + fee)}\\).\nProfit \\(= ${m2(p.km * price)} - ${m2(p.km * cost + fee)} = ${m2(profit)}\\), that is ${money(c, profit)}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the smallest number of ${things} ${p.name} must make and sell in a day to make a profit.`,
          boxes: [
            {
              id: "answer",
              label: `Number of ${things}`,
              answer: numberSpec(smallest),
              commonErrors: [{ match: numberSpec(smallest - 1), feedback: `${smallest - 1} ${things} don't quite cover the stall fee: round up, not down.` }]
            }
          ],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for ${smallest}: \\(${fee} \\div ${m2(margin)} = ${fmt(Number(breakEven.toFixed(3)))}\\ldots\\), rounded up`],
          explanation: `Each ${thing} makes \\(${m2(price)} - ${m2(cost)} = ${m2(margin)}\\) towards the ${money(c, fee)} fee: \\(${fee} \\div ${m2(margin)} = ${fmt(Number(breakEven.toFixed(3)))}\\ldots\\).\n${Math.floor(breakEven)} ${things} aren't enough, so ${p.name} needs at least ${smallest}.`
        },
        {
          id: "c",
          label: "(c)",
          stem:
            `${p.name} is choosing a phone plan.\nPlan A: ${money(c, f1)} a month plus ${Math.round(r1 * 100)} ${cents} a minute.\nPlan B: ${money(c, f2)} a month plus ${Math.round(r2 * 100)} ${cents} a minute.\n` +
            `(i) Work out the number of minutes in a month for which the two plans cost the same.\n(ii) Which plan is cheaper for ${p.minutes} minutes in a month?`,
          boxes: [
            { id: "minutes", label: "(i) Minutes", answer: numberSpec(equal, ["min", "mins", "minutes"]) },
            { id: "plan", label: "(ii) Plan", answer: { type: "text", accept: [cheaper, `plan ${cheaper}`] } }
          ],
          rule: { kind: "each", marks: { minutes: 2, plan: 1 } },
          markScheme: [
            `B2 for ${equal} minutes, from \\(${f1} + ${m2(r1)}m = ${f2} + ${m2(r2)}m\\)`,
            `B1 for plan ${cheaper} (A: ${money(c, costA)}, B: ${money(c, costB)})`
          ],
          explanation:
            `Write \\(m\\) for the number of minutes. The plans cost the same when \\(${f1} + ${m2(r1)}m = ${f2} + ${m2(r2)}m\\), so \\(${m2(r1 - r2)}m = ${f2 - f1}\\) and \\(m = ${equal}\\) minutes.\n` +
            `For ${p.minutes} minutes: plan A costs \\(${f1} + ${m2(r1)} \\times ${p.minutes} = ${m2(costA)}\\); plan B costs \\(${f2} + ${m2(r2)} \\times ${p.minutes} = ${m2(costB)}\\). Plan ${cheaper} is cheaper.`
        }
      ]
    };
  }
});
