// FP6 on the calculator paper: repeated percentage change (pattern catalogue: fractions-percentages-ratio.md).
// Easy: (a) compound interest for 2 or 3 years (M1 P × mⁿ, A1), (b) the interest earned (B1 ft).
// Medium: (a) depreciation over several years (M1, A1), (b) the overall percentage decrease (M1, A1).
// Hard: three years of change, the last rate unknown (M1 first year, M1 second, M1 the last
// multiplier, A1), as in the 4-mark version of the pattern.
import { defineTemplate } from "@/features/content/template";
import { DOLLAR, EURO, NAMES, POUND, fmt, money, moneyBetween, moneySpec, numberSpec, roundTo } from "../../../lib/measures";
import { multiplier, percentSpec } from "../../../lib/fractions";

type Params = { name: string; currency: number; principal: number; rate: number; years: number; context: number; up1: number; down2: number; rate3: number };

const CURRENCY = [POUND, DOLLAR, EURO];

const DEPRECIATE = ["a car", "a motorbike", "a delivery van", "a boat"];
const HARD = [
  { thing: "The value of an antique clock", what: "the value of the clock" },
  { thing: "The value of a painting", what: "the value of the painting" },
  { thing: "The value of a vintage car", what: "the value of the car" }
];

/** Money after n years of compound change, exact and rounded to the cent each year. */
function compound(p: number, m: number, n: number) {
  let yearly = p;
  for (let i = 0; i < n; i++) yearly = roundTo(yearly * m, 2);
  return { exact: p * m ** n, yearly };
}

export default defineTemplate<Params>({
  id: "mb2-fractions-percentages-ratio-compound-change",
  subject: "maths-b",
  paper: 2,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP6: compound interest, depreciation and an unknown rate in the last of several changes",
  pick: (rng, difficulty) => ({
    name: rng.pick(NAMES),
    currency: rng.int(0, 2),
    principal: difficulty === "easy" ? rng.int(10, 200) * 50 : rng.int(30, 400) * 100,
    rate: difficulty === "easy" ? rng.int(4, 12) / 2 : rng.int(6, 20),
    years: difficulty === "easy" ? rng.int(2, 3) : rng.int(3, 6),
    context: rng.int(0, 3),
    up1: rng.int(3, 25),
    down2: rng.int(3, 20),
    rate3: rng.int(-30, 30) / 2
  }),
  accept: ({ principal, up1, down2, rate3, rate }, difficulty) => {
    if (difficulty !== "hard") return !(difficulty === "medium" && rate === 10);
    // the last change is a clear increase or decrease, and the start differs from each year's value
    if (Math.abs(rate3) < 2 || up1 === down2) return false;
    const n = Math.round(principal * multiplier(up1) * multiplier(-down2) * multiplier(rate3));
    // the rate found from the rounded final count agrees to 3 s.f. with or without rounding year 2
    const y2 = principal * multiplier(up1) * multiplier(-down2);
    const r1 = Number(((n / y2 - 1) * 100).toPrecision(3));
    const r2 = Number(((n / Math.round(y2) - 1) * 100).toPrecision(3));
    return r1 === r2 && Math.abs(r1) >= 1;
  },
  build: ({ name, currency, principal, rate, years, context, up1, down2, rate3 }, difficulty) => {
    const c = CURRENCY[currency];

    if (difficulty === "easy") {
      const m = multiplier(rate);
      const { exact, yearly } = compound(principal, m, years);
      const value = roundTo(exact, 2);
      const interest = roundTo(value - principal, 2);
      const simple = roundTo(principal * (1 + (rate * years) / 100), 2);
      return {
        stem: `${name} invests ${money(c, principal)} in a savings account for ${years} years.\nThe account pays ${rate}% compound interest each year.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Work out the value of ${name}'s investment at the end of ${years} years. Give your answer to the nearest ${c === EURO ? "cent" : c === DOLLAR ? "cent" : "penny"}.`,
            boxes: [
              { id: "one", label: `Value at the end of the first year (${c.symbol})`, answer: moneySpec(principal * m, c) },
              {
                id: "value",
                label: `Value after ${years} years (${c.symbol})`,
                answer: moneyBetween([exact, yearly], c),
                commonErrors: Math.abs(simple - value) > 0.02 ? [{ match: moneySpec(simple, c), feedback: `That is simple interest. With compound interest, each year's ${rate}% is of the new amount: multiply by ${m} each year.` }] : []
              }
            ],
            rule: { kind: "final", final: "value", marks: 2, method: [{ box: "one", marks: 1 }] },
            markScheme: [`M1 for \\(${principal} \\times ${m}^{${years}}\\) oe`, `A1 for ${money(c, value)} (awrt)`],
            explanation: `Each year the value is multiplied by \\(1 + \\frac{${rate}}{100} = ${m}\\).\nAfter ${years} years: \\(${principal} \\times ${m}^{${years}} = ${fmt(Number(exact.toPrecision(9)))}\\ldots\\), so ${money(c, value)}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Work out the total interest ${name} earns in the ${years} years.`,
            boxes: [
              {
                id: "interest",
                label: `Interest (${c.symbol})`,
                answer: moneyBetween([interest, yearly - principal], c),
                ft: { kind: "expression", value: `a - ${principal}`, inputs: { a: "a/value" }, accuracy: { kind: "dp", dp: 2 } }
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${money(c, interest)}, ft their (a) \\(- ${principal}\\)`],
            explanation: `Interest = final value − amount invested \\(= ${value} - ${principal} = ${fmt(interest)}\\), so ${money(c, interest)}.`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const item = DEPRECIATE[context];
      const m = multiplier(-rate);
      const { exact, yearly } = compound(principal, m, years);
      const value = roundTo(exact, 2);
      const overall = (1 - m ** years) * 100;
      const linear = rate * years;
      return {
        stem: `${name} buys ${item} for ${money(c, principal)}.\nThe value of the ${item.replace(/^an? /, "")} goes down by ${rate}% each year.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Work out the value of the ${item.replace(/^an? /, "")} after ${years} years. Give your answer to the nearest ${c === POUND ? "penny" : "cent"}.`,
            boxes: [
              { id: "m", label: "The multiplier for one year", answer: numberSpec(m) },
              {
                id: "value",
                label: `Value after ${years} years (${c.symbol})`,
                answer: moneyBetween([exact, yearly], c),
                commonErrors:
                  linear < 70 && Math.abs(principal * (1 - linear / 100) - value) > 0.02
                    ? [{ match: moneySpec(principal * (1 - linear / 100), c), feedback: `Each year's ${rate}% is of the value at the start of that year, not of ${money(c, principal)}. Multiply by ${m} ${years} times.` }]
                    : []
              }
            ],
            rule: { kind: "final", final: "value", marks: 2, method: [{ box: "m", marks: 1 }] },
            markScheme: [`M1 for \\(${principal} \\times ${m}^{${years}}\\) oe`, `A1 for ${money(c, value)} (awrt)`],
            explanation: `Each year the value is multiplied by \\(1 - \\frac{${rate}}{100} = ${m}\\).\nAfter ${years} years: \\(${principal} \\times ${m}^{${years}} = ${fmt(Number(exact.toPrecision(9)))}\\ldots\\), so ${money(c, value)}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Work out the percentage decrease in the value of the ${item.replace(/^an? /, "")} over the ${years} years. Give your answer to 3 significant figures.`,
            boxes: [
              { id: "loss", label: `Decrease in value (${c.symbol})`, answer: moneyBetween([principal - exact, principal - yearly], c) },
              {
                id: "percent",
                label: "Percentage decrease (%)",
                answer: percentSpec(overall, { kind: "sf", sf: 3 }),
                commonErrors: Math.abs(linear - overall) > 0.5 && linear < 100 ? [{ match: percentSpec(linear, { kind: "sf", sf: 3 }), feedback: `The decreases don't add up to \\(${years} \\times ${rate}\\%\\): each is of a smaller value. Use the value from (a).` }] : []
              }
            ],
            rule: { kind: "final", final: "percent", marks: 2, method: [{ box: "loss", marks: 1 }] },
            markScheme: [`M1 for \\(\\frac{${principal} - ${value}}{${principal}} \\times 100\\) or \\((1 - ${m}^{${years}}) \\times 100\\)`, `A1 for ${overall.toPrecision(3)}% (awrt)`],
            explanation: `The value fell by \\(${principal} - ${value} = ${fmt(roundTo(principal - value, 2))}\\).\nAs a percentage of the price paid: \\(\\frac{${fmt(roundTo(principal - value, 2))}}{${principal}} \\times 100 = ${fmt(Number(overall.toPrecision(6)))}\\ldots\\), so ${overall.toPrecision(3)}%.`
          }
        ]
      };
    }

    // hard: count up up1%, down down2%, then changes to a known number; find the last rate
    const ctx = HARD[context % HARD.length];
    const start = principal;
    const m1 = multiplier(up1);
    const m2 = multiplier(-down2);
    const y1 = start * m1;
    const y2 = y1 * m2;
    const end = Math.round(y2 * multiplier(rate3));
    const r = (end / y2 - 1) * 100;
    const r3 = Math.abs(r).toPrecision(3);
    const up = r > 0;
    const added = (end / start - 1 - (up1 - down2) / 100) * 100;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem:
            `${ctx.thing} at the start of 2023 was ${money(c, start)}.\n` +
            `During 2023 the value increased by ${up1}%. During 2024 the value decreased by ${down2}%.\n` +
            `At the end of 2025 the value was ${money(c, end)}.\n` +
            `Work out the percentage ${up ? "increase" : "decrease"} in ${ctx.what} during 2025. Give your answer to 3 significant figures.`,
          boxes: [
            { id: "y1", label: `Value at the end of 2023 (${c.symbol})`, answer: moneySpec(y1, c) },
            { id: "y2", label: `Value at the end of 2024 (${c.symbol})`, answer: numberSpec(y2, [], { kind: "range", min: Math.min(y2, Math.round(y2)) - 0.5, max: Math.max(y2, Math.round(y2)) + 0.5 }) },
            { id: "m3", label: "The multiplier for 2025", answer: numberSpec(end / y2, [], { kind: "sf", sf: 3 }) },
            {
              id: "answer",
              label: `Percentage ${up ? "increase" : "decrease"} in 2025 (%)`,
              answer: percentSpec(Math.abs(r), { kind: "sf", sf: 3 }),
              commonErrors: Math.abs(Math.abs(added) - Math.abs(r)) > 0.05 * Math.abs(r) && Math.abs(added) >= 0.1
                ? [{ match: percentSpec(Math.abs(added), { kind: "sf", sf: 3 }), feedback: `Percentage changes don't add or subtract: each one is of the value at the start of that year. Work year by year, then compare ${money(c, end)} with the value at the end of 2024.` }]
                : []
            }
          ],
          rule: { kind: "final", final: "answer", marks: 4, method: [{ box: "y1", marks: 1 }, { box: "y2", marks: 1 }, { box: "m3", marks: 1 }] },
          markScheme: [
            `M1 for \\(${start} \\times ${m1} = ${fmt(y1)}\\)`,
            `M1 for \\(${start} \\times ${m1} \\times ${m2} = ${fmt(Number(y2.toPrecision(8)))}\\)`,
            `M1 for \\(${end} \\div ${fmt(Number(y2.toPrecision(8)))} = ${fmt(Number((end / y2).toPrecision(6)))}\\ldots\\)`,
            `A1 for ${r3}% (awrt)`
          ],
          explanation:
            `End of 2023: \\(${start} \\times ${m1} = ${fmt(y1)}\\). End of 2024: \\(${fmt(y1)} \\times ${m2} = ${fmt(Number(y2.toPrecision(8)))}\\).\n` +
            `The multiplier for 2025 is \\(${end} \\div ${fmt(Number(y2.toPrecision(8)))} = ${fmt(Number((end / y2).toPrecision(6)))}\\ldots\\), ` +
            `so the value ${up ? "rose" : "fell"} by \\(${fmt(Math.abs(Number(r.toPrecision(6))))}\\ldots\\%\\), ${r3}% to 3 s.f.`
        }
      ]
    };
  }
});
