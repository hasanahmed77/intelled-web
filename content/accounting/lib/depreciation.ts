// Depreciation and disposal of non-current assets (spec 2L to 2O).
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, day, explain, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, step, tickOne, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { account, type Item } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

type Asset = { one: string; account: string; accept?: string[] };
const ASSETS: Asset[] = [
  { one: "a machine", account: "Machinery" }, { one: "a delivery van", account: "Motor vehicles" }, { one: "a photocopier", account: "Office equipment", accept: ["Equipment"] },
  { one: "a set of display cabinets", account: "Fixtures and fittings", accept: ["Fixtures", "Fittings"] }
];
const the = (a: Asset) => a.one.replace(/^an? /, "the ");
/** A cost that a reducing balance rate divides into whole dollars for three years. */
const rbCost = (rng: Rng, rate: number) => (rate === 25 ? step(rng, 6400, 25600, 1600) : rate === 10 ? step(rng, 5000, 28000, 1000) : step(rng, 5000, 26000, 500));
/** Cost written down by the reducing balance for n years: the carrying value after each. */
const reduce = (cost: number, rate: number, n: number) => Array.from({ length: n }).reduce<number[]>((v) => [...v, cents(v[v.length - 1] * (1 - rate / 100))], [cost]);

// --- DE1: causes, reasons and methods ------------------------------------------------------------------------

const WEAR = "Wear and tear";
const OBS = "Obsolescence";
const TIME = "Passage of time";
const DEPL = "Depletion";
const CAUSE_NOTE: Record<string, string> = {
  [WEAR]: "Wear and tear: the asset loses value because it is used.", [OBS]: "Obsolescence: the asset loses value because something newer or better replaces it.",
  [TIME]: "Passage of time: the right to use the asset runs out, as with a lease.", [DEPL]: "Depletion: something is taken out of the asset until it is used up, as with a mine."
};
const STORIES: Array<[string, string]> = [
  ["A delivery van is driven 40,000 km each year", WEAR], ["A machine runs for ten hours every day", WEAR], ["The chairs in a waiting room are used by many customers", WEAR],
  ["A computer cannot run the latest software", OBS], ["A newer machine does the same work in half the time", OBS], ["Customers no longer want goods made by an old type of machine", OBS],
  ["A business has a 10-year lease on its premises", TIME], ["A patent gives a business rights for 20 years only", TIME],
  ["Stone is taken from a quarry every year", DEPL], ["Coal is taken out of a mine", DEPL], ["Oil is pumped from a well", DEPL]
];
const CAUSES: Point[] = [
  P("wear", "Wear and tear from using the asset", [["wear*|worn|usage|deteriorat*|rust*|corro*|breakdown*|being used|used a lot|used every day"]], [["no wear"]]),
  P("obsolete", "Obsolescence: a newer or better asset replaces it", [["obsole*|out of date|outdated|new technology|technolog*|newer|better model*|economic factors|old fashioned"]]),
  P("time", "The passage of time", [["passage of time|time passes|passing of time|ageing|aging|gets older|age|lease runs out|lease expires|lease ends"]])
];
const SL = "Straight line";
const RB = "Reducing balance";
const METHOD_NOTE = "Straight line charges the same amount each year. Reducing balance charges a percentage of the carrying value, so the charge is largest in the first year and falls each year.";
const WHY_RB: Point = P("early", "It charges more depreciation in the early years, when the asset loses most value", [
  ["more|higher|larger|greater|bigger|most|largest|highest", "early|first|beginning|start"], ["less|lower|smaller|decreas*|fall*|reduc*", "later|each year|every year|as time", "charge*|depreciation|value"]
], [["same amount|equal amount|more depreciation in later|more in later|higher in later|less in the first|less in the early|lower in the early|lower in the first|less depreciation in the early|less depreciation in the first"]]);
const WHY_SL: Point = P("equal", "It charges the same amount each year, and the asset is used equally each year", [
  ["same|equal*|even*|constant|fixed", "each year|every year|amount|charge*|over its life|annual*|years|use*|benefit*"]
], [["not the same|not equal|different amount|more in the first|more in the early|falls each year|decreases each year"]]);

export const de1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const [story, cause] = rng.pick(STORIES);
    const why = rng.bool();
    return {
      stem: "",
      parts: [
        pickOne("a", "", `${story}. What is the main cause of depreciation here?`, cause, [WEAR, OBS, TIME, DEPL].filter((c) => c !== cause).map((c): [string, string] => [c, CAUSE_NOTE[c]]), CAUSE_NOTE[cause]),
        why
          ? pickOne("b", "", `${owner} owns ${shop}. Why does ${owner} charge depreciation each year?`, "To spread the cost of the assets over the years in which they are used", [
              ["To save money to replace the assets", "No money is put aside: depreciation is an entry in the books, not a payment."], ["To show what the assets could be sold for", "The carrying value is cost less depreciation. It is not the market price."], ["To pay for repairs to the assets", "Repairs are a separate expense."]
            ], "Depreciation spreads the cost over the years that benefit from the asset (the matching concept).")
          : pickOne("b", "", `${owner} owns ${shop} and uses the straight line method of depreciation. What does this mean?`, "The same amount is charged each year", [
              ["The charge falls each year", "That is the reducing balance method."], ["The charge rises each year", "Neither method charges more each year."], ["The whole cost is charged in the first year", "The cost is spread over the life of the asset."]
            ], METHOD_NOTE)
      ]
    };
  }
  if (d === "medium") {
    const a = rng.pick(ASSETS.slice(0, 3));
    const rate = rng.pick([10, 20, 25]);
    const rb = rng.bool();
    return {
      stem: `${owner} owns ${shop} and uses ${a.one} in the business. Depreciation is charged at ${rate}% a year using the ${rb ? "reducing balance" : "straight line"} method.`,
      parts: [
        explain("a", "", `State two reasons why ${the(a)} loses value.`, CAUSES, 2, `${CAUSE_NOTE[WEAR]} ${CAUSE_NOTE[OBS]} ${CAUSE_NOTE[TIME]}`),
        pickOne("b", "", `What is the ${rate}% multiplied by to find the charge for the second year?`, rb ? "The carrying value at the start of the year" : "The cost of the asset", [
          [rb ? "The cost of the asset" : "The carrying value at the start of the year", rb ? "That is the straight line method." : "That is the reducing balance method."], ["The price the asset could be sold for", "Neither method uses the market price."], ["The depreciation to date", "The charge is a percentage of the cost or of the carrying value."]
        ], METHOD_NOTE)
      ]
    };
  }
  const rb = rng.bool();
  const [thing, how] = rb
    ? rng.pick([["a delivery van", "will lose most of its value in the first two years"], ["computers", "will lose most of their value soon after they are bought"], ["a machine", "will be much more productive in its early years than later"]])
    : rng.pick([["shop shelves", "will be used equally in each of the next ten years"], ["display cabinets", "will be used in the same way every year"], ["a 10-year lease on a store room", "will be equally useful in every year"]]);
  const plural = /s$/.test(thing);
  return {
    stem: `${owner} owns ${shop} and has bought ${thing}, which ${how}.`,
    parts: [
      pickOne("a", "", `Which method of depreciation is more suitable for ${thing.replace(/^a /, "the ")}?`, rb ? RB : SL, [[rb ? SL : RB, METHOD_NOTE]], METHOD_NOTE),
      explain("b", "", "Explain why this method is more suitable.", [rb ? WHY_RB : WHY_SL], 1, METHOD_NOTE),
      tickOne("c", "", `${owner} forgets to charge depreciation on ${plural ? "them" : "it"} for the year. Tick to show the effect on each figure.`, ["Overstated", "Understated", "Not affected"], rng.shuffle([["Profit for the year", "Overstated"], ["Non-current assets", "Overstated"], ["Gross profit", "Not affected"]] as Array<[string, string]>), 3,
        "An expense is missing, so the profit for the year is too high. The assets have not been written down, so they are too high as well. Depreciation is not part of cost of sales in a shop, so gross profit is not affected.")
    ]
  };
});

// --- DE2: work out the charge ----------------------------------------------------------------------------------

export const de2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const a = rng.pick(ASSETS);
  const T = the(a);
  const end = yearEnd(rng);
  if (d === "easy") {
    if (rng.bool()) {
      const life = rng.pick([4, 5, 8, 10]);
      const yearly = step(rng, 600, 2800, 50);
      const residual = step(rng, 200, 1500, 100);
      const cost = life * yearly + residual;
      return {
        stem: `${owner} owns ${rng.pick(SHOPS)} and bought ${a.one} for ${money(cost)} at the start of the year. It will be used for ${life} years and then sold for ${money(residual)}. The straight line method of depreciation is used.`,
        parts: [
          work("a", "Calculate the depreciation charge for the year.", { label: "Depreciation ($):", value: yearly, errors: [[cents(cost / life), "Take off the residual value first."], [cost - residual, "Divide by the number of years."]] }, 2, [`M1 amount to depreciate: ${money(cost - residual)}`, `A1 ${money(yearly)}`],
            `${money(cost)} − ${money(residual)} = ${money(cost - residual)} is lost over ${life} years: ${money(cost - residual)} ÷ ${life} = ${money(yearly)} a year.`, [{ id: "m", label: "Amount to depreciate ($):", answer: amount(cost - residual), marks: 1 }]),
          follow(work("b", `Calculate the carrying value of ${T} at the end of the first year.`, { label: "Carrying value ($):", value: cost - yearly, errors: [[cost - residual - yearly, "Start from the cost, not from the amount to depreciate."]] }, 1, [`B1 ${money(cost - yearly)}, or cost − their charge`], `${money(cost)} − ${money(yearly)} = ${money(cost - yearly)}.`), `${cost}-x`)
        ]
      };
    }
    const rate = rng.pick([10, 20, 25]);
    const cost = rbCost(rng, rate);
    const n = rng.int(1, 2);
    const v = reduce(cost, rate, 3);
    const charge = cents(v[n] - v[n + 1]);
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. ${T[0].toUpperCase()}${T.slice(1)} used in the business cost ${money(cost)}. At the start of the year the depreciation to date was ${money(cost - v[n])}. Depreciation is charged at ${rate}% a year using the reducing balance method.`,
      parts: [
        work("a", "Calculate the depreciation charge for the year.", { label: "Depreciation ($):", value: charge, errors: [[cents((cost * rate) / 100), "The rate is applied to the carrying value, not to the cost."], [cents(((cost - v[n]) * rate) / 100), "The rate is applied to the carrying value, not to the depreciation to date."]] }, 2, [`M1 carrying value: ${money(v[n])}`, `A1 ${money(charge)}`],
          `Carrying value: ${money(cost)} − ${money(cost - v[n])} = ${money(v[n])}. ${rate}% × ${money(v[n])} = ${money(charge)}.`, [{ id: "m", label: "Carrying value at the start of the year ($):", answer: amount(v[n]), marks: 1 }]),
        follow(work("b", `Calculate the carrying value of ${T} at the end of the year.`, { label: "Carrying value ($):", value: v[n + 1], errors: [[cents(cost - charge), "Take off all the depreciation, not only this year's."]] }, 1, [`B1 ${money(v[n + 1])}, or ${money(v[n])} − their charge`], `${money(v[n])} − ${money(charge)} = ${money(v[n + 1])}.`), `${v[n]}-x`)
      ]
    };
  }
  const start = yearStart(end);
  if (d === "medium") {
    const rate = rng.pick([20, 25]);
    const cost = rbCost(rng, rate);
    const life = rate === 20 ? rng.pick([4, 5, 8]) : 4;
    const yearly = cents(cost / life);
    const v = reduce(cost, rate, 2);
    const second = cents(v[1] - v[2]);
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} ${owner} bought ${a.one} for ${money(cost)}. ${owner} is choosing between two methods of depreciation:\nStraight line, over ${life} years with no residual value\nReducing balance, at ${rate}% a year`,
      parts: [
        work("a", "Calculate the charge for the second year using the straight line method.", { label: "Straight line ($):", value: yearly, errors: [[2 * yearly, "This is the total for two years."]] }, 1, [`B1 ${money(cost)} ÷ ${life} = ${money(yearly)}`], `The charge is the same every year: ${money(cost)} ÷ ${life} = ${money(yearly)}.`),
        work("b", "Calculate the charge for the second year using the reducing balance method.", { label: "Reducing balance ($):", value: second, errors: [[cents((cost * rate) / 100), "This is the charge for the first year."]] }, 2, [`M1 carrying value after one year: ${money(v[1])}`, `A1 ${money(second)}`],
          `First year: ${rate}% × ${money(cost)} = ${money(cost - v[1])}, leaving ${money(v[1])}. Second year: ${rate}% × ${money(v[1])} = ${money(second)}.`, [{ id: "m", label: "Carrying value after one year ($):", answer: amount(v[1]), marks: 1 }]),
        follow(work("c", "Calculate the carrying value after two years using the reducing balance method.", { label: "Carrying value ($):", value: v[2] }, 1, [`B1 ${money(v[2])}, or ${money(v[1])} − their charge`], `${money(v[1])} − ${money(second)} = ${money(v[2])}.`), `${v[1]}-x`, "b/v")
      ]
    };
  }
  const monthly = step(rng, 60, 300, 10);
  const life = rng.pick([4, 5]);
  const residual = step(rng, 200, 2000, 100);
  const cost = monthly * 12 * life + residual;
  const [y, m] = end.split("-").map(Number);
  const months = rng.int(3, 9);
  // the first day of the month that leaves `months` months to the year end
  const from = ((m - months + 12) % 12) + 1;
  const bought = iso(from > m ? y - 1 : y, from, 1);
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. The financial year ends on ${day(end, false)}. On ${day(bought)} ${owner} bought ${a.one} for ${money(cost)}. It will be used for ${life} years and will then have a residual value of ${money(residual)}. The straight line method is used, with depreciation charged for each month of ownership.`,
    parts: [
      work("a", `Calculate the depreciation charge for the year ended ${day(end)}.`, { label: "Depreciation ($):", value: monthly * months, errors: [[monthly * 12, `The asset was owned for only ${months} months of the year.`], [cents((cost / life) * (months / 12)), "Take off the residual value first."], [monthly * (months + 1), `Count the months again: ${MONTHS[from - 1]} is the first and ${MONTHS[m - 1]} is the last.`], [monthly * (months - 1), `Count the months again: ${MONTHS[from - 1]} and ${MONTHS[m - 1]} both count.`]] }, 3,
        [`M1 charge for a full year: ${money(monthly * 12)}`, `M1 number of months: ${months}`, `A1 ${money(monthly * months)}`],
        `A full year: (${money(cost)} − ${money(residual)}) ÷ ${life} = ${money(monthly * 12)}. It was owned from ${MONTHS[from - 1]} to ${MONTHS[m - 1]}, ${months} months: ${money(monthly * 12)} × ${months}/12 = ${money(monthly * months)}.`,
        [{ id: "m", label: "Charge for a full year ($):", answer: amount(monthly * 12), marks: 1 }, { id: "n", label: "Months owned in the year:", answer: amount(months), marks: 1 }]),
      follow(work("b", `Calculate the carrying value of ${T} on ${day(end)}.`, { label: "Carrying value ($):", value: cost - monthly * months, errors: [[cost - residual - monthly * months, "Start from the cost, not from the cost less residual value."]] }, 1, [`B1 ${money(cost - monthly * months)}, or cost − their charge`], `${money(cost)} − ${money(monthly * months)} = ${money(cost - monthly * months)}.`), `${cost}-x`),
      work("c", `Calculate the depreciation to date on ${T} one year later.`, { label: "Depreciation to date ($):", value: monthly * (months + 12), errors: [[monthly * 12, "Add the first year's charge."], [monthly * 24, `The first year had only ${months} months.`]] }, 1, [`B1 ${money(monthly * months)} + ${money(monthly * 12)} = ${money(monthly * (months + 12))}`], `The next year has a full charge: ${money(monthly * months)} + ${money(monthly * 12)} = ${money(monthly * (months + 12))}.`)
    ]
  };
});

/** Marks a number box on the student's own figure from an earlier part: "8000-x". */
function follow(part: QuestionPart, value: string, from = "a/v"): QuestionPart {
  part.boxes[part.boxes.length - 1].ft = { kind: "expression", value, inputs: { x: from }, accuracy: { kind: "dp", dp: 2 } };
  return part;
}

// --- DE3: provision for depreciation account --------------------------------------------------------------------

const charge = { label: "Income statement", accept: ["Depreciation", "Depreciation expense", "Depreciation charge", "Depreciation for the year"] };
const PROV_NOTE = "The provision for depreciation account holds the depreciation to date, so it has a credit balance. Each year's charge is a credit, transferred from the income statement. The asset account itself stays at cost.";

export const de3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const a = rng.pick(ASSETS.slice(0, 3));
  const end = yearEnd(rng);
  const start = yearStart(end);
  const title = `Provision for depreciation of ${a.account.toLowerCase()} Account`;
  const group = a.account.toLowerCase();
  if (d === "easy") {
    const rate = rng.pick([10, 15, 20, 25]);
    const cost = step(rng, 12000, 64000, 1000);
    const yearly = cents((cost * rate) / 100);
    const open = yearly * rng.int(1, 2);
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the business had ${group} that cost ${money(cost)}, with depreciation to date of ${money(open)}. Depreciation is charged at ${rate}% a year using the straight line method. No ${group} ${a.account === "Motor vehicles" ? "were" : "was"} bought or sold in the year.`,
      parts: [account("a", `Prepare the ledger account for the provision for depreciation, for the year ended ${day(end)}. Balance the account and bring down the balance.`,
        { title, dr: [], cr: [{ id: "open", label: "Balance b/d", amount: open, date: start }, { id: "charge", ...charge, amount: yearly, date: end }], carry: { on: end, next: nextDay(end) }, dates: "any", dateMark: true },
        `The charge is ${rate}% × ${money(cost)} = ${money(yearly)}. ${PROV_NOTE}`)]
    };
  }
  if (d === "medium") {
    const rate = rng.pick([20, 25]);
    const cost = rbCost(rng, rate) * 2;
    const v = reduce(cost, rate, 3);
    const end2 = nextYear(end);
    const [c1, c2] = [cents(v[1] - v[2]), cents(v[2] - v[3])];
    const open: Item = { id: "open", label: "Balance b/d", amount: cost - v[1], date: start };
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the business had ${group} that cost ${money(cost)}, with depreciation to date of ${money(cost - v[1])}. Depreciation is charged at ${rate}% a year using the reducing balance method. No ${group} ${a.account === "Motor vehicles" ? "were" : "was"} bought or sold in the next two years.`,
      parts: [
        account("a", `Prepare the ledger account for the provision for depreciation, for the year ended ${day(end)}. Balance the account and bring down the balance.`,
          { title, dr: [], cr: [open, { id: "charge", ...charge, amount: c1, date: end }], carry: { on: end, next: nextDay(end) }, dates: "any" },
          `Carrying value on ${day(start)}: ${money(cost)} − ${money(cost - v[1])} = ${money(v[1])}. The charge is ${rate}% × ${money(v[1])} = ${money(c1)}. ${PROV_NOTE}`),
        account("b", `Prepare the same account for the year ended ${day(end2)}, starting with the balance brought down.`,
          {
            title, dr: [],
            cr: [
              { id: "open", label: "Balance b/d", amount: cost - v[2], date: nextDay(end), own: { terms: [{ ref: "a/l#cd" }] } },
              { id: "charge", ...charge, amount: c2, date: end2, own: { plus: cents((cost * rate) / 100), terms: [{ ref: "open", times: -rate / 100 }] } }
            ],
            carry: { on: end2, next: nextDay(end2) }, dates: "any"
          },
          `Carrying value: ${money(cost)} − ${money(cost - v[2])} = ${money(v[2])}. The charge is ${rate}% × ${money(v[2])} = ${money(c2)}. It is lower than the year before, because the carrying value has fallen.`)
      ]
    };
  }
  const rate = rng.pick([10, 20]);
  const cost = step(rng, 30000, 80000, 1000);
  const sold = step(rng, 6000, 14000, 1000);
  const years = rng.int(2, 3);
  const gone = cents((sold * rate * years) / 100);
  const fresh = sold + step(rng, 1000, 6000, 1000);
  const open = cents((cost * rate * rng.pick([2, 3])) / 100);
  const yearly = cents(((cost - sold + fresh) * rate) / 100);
  const [y, m] = start.split("-").map(Number);
  const mid = iso(y, m, rng.int(8, 25));
  const mid2 = iso(m > 10 ? y + 1 : y, ((m + 1) % 12) + 1, rng.int(2, 25));
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the business had ${group} that cost ${money(cost)}, with depreciation to date of ${money(open)}.\n${day(mid)}: Sold ${group} that had cost ${money(sold)}, with depreciation to date of ${money(gone)}.\n${day(mid2)}: Bought ${group} for ${money(fresh)}.\nDepreciation is charged at ${rate}% a year using the straight line method on the assets owned at the end of the year.`,
    parts: [
      work("a", `Calculate the depreciation charge for the year ended ${day(end)}.`, { label: "Depreciation ($):", value: yearly, errors: [[cents((cost * rate) / 100), "Take out the asset sold and add the asset bought."], [cents(((cost + fresh) * rate) / 100), "Take out the cost of the asset sold."], [cents(((cost - sold) * rate) / 100), "Add the cost of the asset bought."]] }, 2,
        [`M1 cost at the end of the year: ${money(cost - sold + fresh)}`, `A1 ${money(yearly)}`], `${money(cost)} − ${money(sold)} + ${money(fresh)} = ${money(cost - sold + fresh)}. ${rate}% of this is ${money(yearly)}.`,
        [{ id: "m", label: "Cost of the assets owned at the end of the year ($):", answer: amount(cost - sold + fresh), marks: 1 }]),
      account("b", `Prepare the ledger account for the provision for depreciation, for the year ended ${day(end)}. Balance the account and bring down the balance.`,
        {
          title, dr: [{ id: "gone", label: "Disposal", amount: gone, date: mid }],
          cr: [{ id: "open", label: "Balance b/d", amount: open, date: start }, { id: "charge", ...charge, amount: yearly, date: end, own: { terms: [{ ref: "a/v" }] } }],
          carry: { on: end, next: nextDay(end) }, dates: "any", dateMark: true
        }, `The depreciation on the asset sold is taken out: it is debited here and credited to the disposal account. ${PROV_NOTE}`)
    ]
  };
});

/** The same day a year later (year ends are never 29 February). */
const nextYear = (date: string) => `${Number(date.slice(0, 4)) + 1}${date.slice(4)}`;

// --- DI1: profit or loss on disposal ------------------------------------------------------------------------------

const GAIN = "Profit";
const LOSS = "Loss";
const RESULT_NOTE = "Compare the price with the carrying value, not with the cost. A price above the carrying value is a profit; a price below it is a loss.";

function price(rng: Rng, carrying: number): number {
  const by = Math.max(100, Math.round((carrying * rng.pick([0.1, 0.2, 0.3])) / 50) * 50);
  return rng.bool() && carrying - by > 100 ? carrying - by : carrying + by;
}

export const di1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const a = rng.pick(ASSETS);
  const T = the(a);
  const result = (id: string, sale: number, carrying: number, from: string): QuestionPart[] => {
    const diff = cents(sale - carrying);
    const up = diff > 0;
    return [
      follow(work(id, `Calculate the profit or loss on disposal.`, { label: "Profit or loss ($):", value: Math.abs(diff) }, 1, [`B1 ${money(Math.abs(diff))}, or the difference from their carrying value`], `${money(sale)} − ${money(carrying)} = ${diff < 0 ? "−" : ""}${money(Math.abs(diff))}. ${RESULT_NOTE}`), up ? `${sale}-x` : `x-${sale}`, from),
      pickOne("z", "", "Is it a profit or a loss?", up ? GAIN : LOSS, [[up ? LOSS : GAIN, RESULT_NOTE]], up ? "The price was above the carrying value, so there is a profit." : "The price was below the carrying value, so there is a loss.")
    ];
  };
  if (d === "easy") {
    const cost = step(rng, 6000, 28000, 500);
    const dep = cents(Math.round((cost * rng.pick([0.4, 0.5, 0.6, 0.7])) / 100) * 100);
    const sale = price(rng, cost - dep);
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)} and sold ${a.one} that was used in the business. It had cost ${money(cost)}, and the depreciation to date was ${money(dep)}. It was sold for ${money(sale)}.`,
      parts: [work("a", `Calculate the carrying value of ${T} when it was sold.`, { label: "Carrying value ($):", value: cost - dep, errors: [[cost - sale, "Take the depreciation off the cost, not the price."]] }, 1, [`B1 ${money(cost)} − ${money(dep)} = ${money(cost - dep)}`], `${money(cost)} − ${money(dep)} = ${money(cost - dep)}.`), ...result("b", sale, cost - dep, "a/v")]
    };
  }
  const rate = d === "medium" ? rng.pick([10, 15, 20]) : rng.pick([20, 25]);
  const years = d === "medium" ? rng.int(2, 4) : rng.int(2, 3);
  const cost = d === "medium" ? step(rng, 6000, 28000, 1000) : rbCost(rng, rate);
  const dep = d === "medium" ? cents((cost * rate * years) / 100) : cents(cost - reduce(cost, rate, years)[years]);
  const sale = price(rng, cost - dep);
  const carry = work("a", `Calculate the carrying value of ${T} when it was sold.`, {
    label: "Carrying value ($):", value: cents(cost - dep),
    errors: d === "medium"
      ? [[cost - cents((cost * rate) / 100), `It was owned for ${years} years, not one.`], [dep, "This is the depreciation to date. Take it off the cost."], [reduce(cost, rate, years)[years], "This uses the reducing balance method. The straight line charge is the same every year."]]
      : [[cents(cost * (1 - (rate * years) / 100)), "This uses the straight line method. With the reducing balance, the rate is applied to the carrying value each year."], [dep, "This is the depreciation to date. Take it off the cost."]]
  }, 2, [`M1 depreciation to date: ${money(dep)}`, `A1 ${money(cost - dep)}`],
    d === "medium" ? `${rate}% × ${money(cost)} × ${years} years = ${money(dep)}. ${money(cost)} − ${money(dep)} = ${money(cost - dep)}.` : `${reduce(cost, rate, years).map((x) => money(x)).join(" → ")}: each year takes off ${rate}% of what is left. The depreciation to date is ${money(dep)}.`,
    [{ id: "m", label: "Depreciation to date ($):", answer: amount(dep), marks: 1 }]);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and sold ${a.one} that was used in the business for ${money(sale)}. It had been bought ${years} years before for ${money(cost)}. Depreciation was charged at ${rate}% a year using the ${d === "medium" ? "straight line" : "reducing balance"} method.`;
  if (d === "medium") return { stem, parts: [carry, ...result("b", sale, cost - dep, "a/v")] };
  const profit = step(rng, 16000, 52000, 100);
  const diff = cents(sale - (cost - dep));
  return {
    stem: `${stem} The draft profit for the year, before this disposal is recorded, is ${money(profit)}.`,
    parts: [carry, ...result("b", sale, cost - dep, "a/v"), work("d", "Calculate the profit for the year after the disposal is recorded.", { label: "Profit for the year ($):", value: cents(profit + diff), errors: [[cents(profit - diff), diff > 0 ? "A profit on disposal is income: add it." : "A loss on disposal is an expense: take it off."], [cents(profit + sale), "Only the profit or loss on disposal goes in the income statement, not the whole price."]] }, 1,
      [`B1 ${money(profit)} ${diff > 0 ? "+" : "−"} ${money(Math.abs(diff))} = ${money(profit + diff)}`], `${diff > 0 ? "A profit on disposal is added" : "A loss on disposal is taken off"}: ${money(profit)} ${diff > 0 ? "+" : "−"} ${money(Math.abs(diff))} = ${money(profit + diff)}.`)]
  };
});

// --- DI2: disposal account ------------------------------------------------------------------------------------------

export const di2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const a = rng.pick(ASSETS);
  const rate = rng.pick([10, 20]);
  const years = rng.int(2, 4);
  const cost = step(rng, 6000, 24000, 1000);
  const dep = cents((cost * rate * years) / 100);
  const sale = price(rng, cost - dep);
  const diff = cents(sale - (cost - dep));
  const asset = { label: a.account, accept: [...(a.accept ?? []), `${a.account} at cost`, a.one.replace(/^an? /, "")] };
  const prov = { label: "Provision for depreciation", accept: [`Provision for depreciation of ${a.account.toLowerCase()}`, `${a.account} provision for depreciation`, `Provision for depreciation on ${a.account.toLowerCase()}`] };
  const disposal = (id: string, own?: Item["own"]) => account(id, `Prepare the disposal account, including the transfer to the income statement.`, {
    title: "Disposal Account",
    dr: [{ id: "cost", ...asset, amount: cost }],
    cr: [{ id: "dep", ...prov, amount: dep, ...(own ? { own } : {}) }, { id: "bank", label: "Bank", amount: sale }],
    close: { side: diff > 0 ? "dr" : "cr", label: "Income statement", accept: [diff > 0 ? "Profit on disposal" : "Loss on disposal", diff > 0 ? "Profit" : "Loss"] }
  }, `The cost is debited. The depreciation to date and the ${money(sale)} received are credited. The carrying value was ${money(cost)} − ${money(dep)} = ${money(cost - dep)}, so there is a ${diff > 0 ? "profit" : "loss"} of ${money(Math.abs(diff))}. It is on the ${diff > 0 ? "debit" : "credit"} side, to make the account balance.`);
  if (d === "easy") {
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. ${owner} sold ${a.one} that was used in the business for ${money(sale)}, and the money was paid into the bank. It had cost ${money(cost)}, and the depreciation to date was ${money(dep)}.`,
      parts: [
        disposal("a"),
        pickOne("b", "", `What does the transfer to the income statement show?`, diff > 0 ? "A profit on disposal" : "A loss on disposal", [[diff > 0 ? "A loss on disposal" : "A profit on disposal", RESULT_NOTE], ["The carrying value of the asset", "The carrying value is the cost less the depreciation to date."], ["The depreciation charge for the year", "The depreciation to date comes from the provision for depreciation account."]], RESULT_NOTE)
      ]
    };
  }
  const history = `It had been bought ${years} years before for ${money(cost)}. Depreciation was charged at ${rate}% a year using the straight line method.`;
  const toDate = work("a", "Calculate the depreciation to date on the asset sold.", { label: "Depreciation to date ($):", value: dep, errors: [[cents((cost * rate) / 100), `This is one year's charge. It was owned for ${years} years.`], [cost - dep, "This is the carrying value."]] }, 1, [`B1 ${rate}% × ${money(cost)} × ${years} = ${money(dep)}`], `${rate}% × ${money(cost)} = ${money((cost * rate) / 100)} a year, for ${years} years: ${money(dep)}.`);
  if (d === "medium") {
    return { stem: `${owner} owns ${rng.pick(SHOPS)}. ${owner} sold ${a.one} that was used in the business and received a cheque for ${money(sale)}. ${history}`, parts: [toDate, disposal("b", { terms: [{ ref: "a/v" }] })] };
  }
  const end = yearEnd(rng);
  const start = yearStart(end);
  const open = cost + step(rng, 12000, 40000, 1000);
  const fresh = step(rng, 8000, 26000, 500);
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the balance of the ${a.account.toLowerCase()} account was ${money(open)}. During the year ended ${day(end)}:\n${owner} sold ${a.one} for ${money(sale)}, received by cheque. ${history}\n${owner} bought ${a.one} to replace it for ${money(fresh)}, paid by cheque.`,
    parts: [
      account("a", `Prepare the ${a.account.toLowerCase()} account for the year. Balance the account and bring down the balance.`, {
        title: `${a.account} Account`, dr: [{ id: "open", label: "Balance b/d", amount: open }, { id: "new", label: "Bank", amount: fresh }], cr: [{ id: "sold", label: "Disposal", amount: cost }], carry: { on: end, next: nextDay(end) }
      }, `The asset account is kept at cost. The new asset is a debit, and the cost of the one sold is transferred to the disposal account: ${money(open)} + ${money(fresh)} − ${money(cost)} = ${money(open + fresh - cost)}.`),
      { ...toDate },
      disposal("c", { terms: [{ ref: "b/v" }] })
    ]
  };
});

export { CAUSES, WHY_RB, WHY_SL };
