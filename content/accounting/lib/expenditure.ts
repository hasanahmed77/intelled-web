// Capital and revenue expenditure (spec 2J, 2K).
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, explain, inOrder, money, PEOPLE, pickOne, SHOPS, some, stated, step, tickOne, work, type Pattern, type Point } from "./common";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const CAP = "Capital expenditure";
const REV = "Revenue expenditure";
const NOTE = "Capital expenditure buys or improves a non-current asset, and includes every cost of getting it ready to use, such as delivery and installation. Revenue expenditure is the day-to-day cost of running the business, including repairs, insurance and fuel.";

const CLEAR: Array<[string, string]> = [
  ["Buying a delivery van", CAP], ["Buying a computer for the office", CAP], ["Buying shop premises", CAP], ["Buying shelves for the shop", CAP], ["Building an extension to the shop", CAP],
  ["Paying the wages of the staff", REV], ["Paying the electricity bill", REV], ["Buying fuel for the van", REV], ["Buying goods for resale", REV], ["Paying rent for the month", REV], ["Buying paper for the office printer", REV]
];
const AROUND: Record<string, Array<[string, string]>> = {
  "a machine": [["Price of the machine", CAP], ["Delivery of the machine", CAP], ["Installing the machine", CAP], ["Testing the machine before it is used", CAP], ["Insuring the machine for a year", REV], ["Repairing the machine", REV], ["Electricity to run the machine", REV], ["Yearly service of the machine", REV]],
  "a delivery van": [["Price of the van", CAP], ["Delivery of the van from the dealer", CAP], ["Painting the business name on the new van", CAP], ["Fitting shelves inside the van", CAP], ["Insurance for the van", REV], ["Fuel for the van", REV], ["Repairs to the van", REV], ["Yearly road licence for the van", REV]],
  "a computer system": [["Price of the computers", CAP], ["Installing the computers", CAP], ["Delivery of the computers", CAP], ["Cables needed to set up the computers", CAP], ["Yearly maintenance of the computers", REV], ["Paper for the printers", REV], ["Insurance for the computers", REV], ["Training staff to use the computers", REV]]
};
const TRICKY: Array<[string, string]> = [
  ["Legal fees for buying the premises", CAP], ["Adding a new storeroom to the shop", CAP], ["Fitting a larger engine so that the machine makes more", CAP], ["Wages paid to staff to build a new workshop", CAP], ["Fitting an alarm in the premises for the first time", CAP],
  ["Interest on the loan used to buy the premises", REV], ["Repainting the shop walls", REV], ["Replacing a broken window", REV], ["Legal fees for collecting a debt", REV], ["Wages paid to staff who serve customers", REV], ["Replacing worn tyres on the van", REV]
];

const DEFINE_CAP: Point[] = [P("cap", "Money spent on buying or improving non-current assets", [["non current asset*|noncurrent asset*|long term asset*|fixed asset*", "buy*|purchas*|improv*|acquir*|spent|spend*|expenditure|obtain*|bought|adding|money"]], [["day to day|running cost*|current assets only|sell*|sale of|sold|disposal|received"]])];
const DEFINE_REV: Point[] = [P("rev", "Money spent on the day-to-day running of the business", [["day to day|daily|everyday|running|short term|operating", "cost*|expens*|spent|spend*|expenditure|money|business|activities"]], [["buying non current asset*|purchase of non current asset*|improv*"]])];

const WHY_CAPITAL = P("improve", "It improves (adds to) the premises, a non-current asset", [["improv*|adds|add|extend*|extension|increase* the value|enhance*|enlarg*|new asset", "premises|building*|shop|asset*|value|space|property|capacity"]], [["repair*|day to day|maintain*|keeps it in the same"]]);
const WHY_REVENUE = P("repair", "It only keeps the premises in working condition and does not improve them", [["keep*|maintain*|maintenance|restore*|return*|puts back", "condition|working|as it was|as they were|running|use|premises|asset|original|building|shop"], ["not improve|does not add|not add value|not increase the value|not enhance"], ["day to day|running", "cost*|expens*"]], [["improves the|adds value|increases the value"]]);

export const cr1 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  if (d === "easy") {
    const rows = rng.shuffle([...some(rng, CLEAR.filter((r) => r[1] === CAP), rng.pick([2, 3])), ...some(rng, CLEAR.filter((r) => r[1] === REV), 3)]).slice(0, 5);
    const cap = rng.bool();
    return {
      stem: "",
      parts: [
        tickOne("a", "", "Tick to show whether each item is capital expenditure or revenue expenditure.", [CAP, REV], rows, 5, NOTE),
        cap
          ? pickOne("b", "", "Where does capital expenditure appear in the financial statements?", "In the statement of financial position, as a non-current asset", [["In the income statement, as an expense", "That is where revenue expenditure appears."], ["In the statement of financial position, as a current liability", "A liability is an amount owed."], ["It does not appear", "The asset belongs to the business, so it is shown."]], NOTE)
          : pickOne("b", "", "Where does revenue expenditure appear in the financial statements?", "In the income statement, as an expense or in cost of sales", [["In the statement of financial position, as a non-current asset", "That is where capital expenditure appears."], ["In the statement of financial position, added to equity", "Expenses reduce equity through the profit."], ["It does not appear", "Every cost of running the business reduces the profit."]], NOTE)
      ]
    };
  }
  if (d === "medium") {
    const what = rng.pick(Object.keys(AROUND));
    const rows = rng.shuffle([...some(rng, AROUND[what].filter((r) => r[1] === CAP), 3), ...some(rng, AROUND[what].filter((r) => r[1] === REV), 2)]);
    const which = rng.bool();
    return {
      stem: `${n} owns ${rng.pick(SHOPS)} and has bought ${what} for the business.`,
      parts: [
        tickOne("a", "", "Tick to show whether each cost is capital expenditure or revenue expenditure.", [CAP, REV], rows, 5, NOTE),
        explain("b", "", `State what is meant by ${which ? "capital" : "revenue"} expenditure.`, which ? DEFINE_CAP : DEFINE_REV, 1, NOTE)
      ]
    };
  }
  const rows = rng.shuffle([...some(rng, TRICKY.filter((r) => r[1] === CAP), rng.pick([2, 3])), ...some(rng, TRICKY.filter((r) => r[1] === REV), 3)]).slice(0, 5);
  const pair = rng.pick<[string, string, Point, string]>([
    [`${n} paid to repair the roof of the shop and also paid for a new upstairs showroom.`, "Explain why the cost of the showroom is capital expenditure.", WHY_CAPITAL, "The showroom adds something new to the premises, so it is capital expenditure. The repair only keeps the premises as they were."],
    [`${n} paid to repair the roof of the shop and also paid for a new upstairs showroom.`, "Explain why the repair to the roof is revenue expenditure.", WHY_REVENUE, "A repair puts the asset back to what it was; it adds nothing new."]
  ]);
  return {
    stem: `${n} owns ${rng.pick(SHOPS)}. ${pair[0]}`,
    parts: [
      tickOne("a", "", "These costs were also paid during the year. Tick to show whether each is capital expenditure or revenue expenditure.", [CAP, REV], rows, 5, `${NOTE} The size of the cost does not decide it: a large repair is still revenue expenditure.`),
      explain("b", "", pair[1], [pair[2]], 1, pair[3])
    ]
  };
});

// --- CR2: totals -------------------------------------------------------------------------------------

export const cr2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const what = rng.pick(["machine", "delivery van", "photocopier", "oven"]);
  const price = step(rng, 6000, 24000, 200);
  const deliver = step(rng, 100, 480, 20);
  const install = step(rng, 200, 900, 50);
  const insure = 12 * step(rng, 20, 90, 5);
  const service = step(rng, 120, 480, 20);
  const running = step(rng, 200, 900, 20);
  const setUp = what === "delivery van" ? "Painting the business name on the van" : `Installing the ${what}`;
  const power = what === "delivery van" ? "Fuel for the year" : "Electricity used in the year";
  const items = d === "easy" ? [["Price", price], ["Delivery", deliver], ["Insurance for the year", insure]] as const
    : [["Price", price], ["Delivery", deliver], [setUp, install], ["Insurance for the year", insure], ["Yearly service", service], [power, running]] as const;
  const list = (rows: readonly (readonly [string, number])[]) => rows.map(([t, v]) => `${t}: ${money(v)}`).join("\n");
  if (d !== "hard") {
    const cap = d === "easy" ? price + deliver : price + deliver + install;
    const rev = d === "easy" ? insure : insure + service + running;
    const all = cap + rev;
    return {
      stem: `${n} owns ${rng.pick(SHOPS)} and bought a new ${what} for the business. These amounts were paid:\n${list(items)}`,
      parts: [
        work("a", "Calculate the total capital expenditure.", { label: "Capital expenditure ($):", value: cap, errors: [[price, "Delivery is part of the cost of getting the asset ready to use."], [all, "Insurance and running costs are revenue expenditure."], [cap + insure, "Insurance is revenue expenditure."], ...(d === "medium" ? ([[price + deliver, "Getting the asset ready to use is part of its cost."], [cap + service, "The yearly service is revenue expenditure."]] as Array<[number, string]>) : [])] }, d === "easy" ? 1 : 2,
          d === "easy" ? [`B1 ${money(cap)}`] : [`B2 ${money(cap)}`], `${d === "easy" ? `${money(price)} + ${money(deliver)}` : `${money(price)} + ${money(deliver)} + ${money(install)}`} = ${money(cap)}. ${NOTE}`),
        work("b", "Calculate the total to be charged to the income statement as revenue expenditure.", { label: "Revenue expenditure ($):", value: rev, errors: [[all, "The cost of the asset itself is capital expenditure."], [rev + deliver, "Delivery is capital expenditure."]] }, d === "easy" ? 1 : 2,
          d === "easy" ? [`B1 ${money(rev)}`] : [`B2 ${money(rev)}`], `${d === "easy" ? `Only the insurance is a running cost: ${money(rev)}` : `${money(insure)} + ${money(service)} + ${money(running)} = ${money(rev)}`}.`)
      ]
    };
  }
  const rate = rng.pick([5, 10, 20]);
  const off = cents((price * rate) / 100);
  const months = rng.int(3, 9);
  const cap = cents(price - off + deliver + install);
  const share = cents((insure * months) / 12);
  return {
    stem: `${n} owns ${rng.pick(SHOPS)} and bought a new ${what} for the business ${months} months before the end of the financial year. The details were:\nList price: ${money(price)}, less a trade discount of ${rate}%\nDelivery: ${money(deliver)}\n${setUp}: ${money(install)}\nInsurance for 12 months from the date it was bought: ${money(insure)}\nService before the end of the year: ${money(service)}`,
    parts: [
      work("a", `Calculate the cost of the ${what} that should be recorded as a non-current asset.`, { label: "Cost ($):", value: cap, errors: [[price + deliver + install, "Take off the trade discount."], [cap + insure, "Insurance is revenue expenditure."], [price - off, "Add the costs of getting the asset ready to use."], [cap + service, "The service is revenue expenditure."]] }, 3,
        [`M1 price after trade discount: ${money(price - off)}`, "M1 adding delivery and getting it ready to use", `A1 ${money(cap)}`].slice(0, 3),
        `Price after discount: ${money(price)} − ${money(off)} = ${money(price - off)}. Add ${money(deliver)} and ${money(install)}: ${money(cap)}.`,
        [{ id: "m", label: "Price after trade discount ($):", answer: amount(price - off), marks: 1 }, { id: "x", label: "Delivery and getting it ready to use, together ($):", answer: amount(deliver + install), marks: 1 }]),
      work("b", `Calculate the revenue expenditure on the ${what} that should be charged to the income statement for the year.`, { label: "Revenue expenditure ($):", value: cents(share + service), errors: [[insure + service, `Only ${months} months of the insurance belong to this year.`], [share, "Add the service."]] }, 2,
        [`M1 insurance for ${months} months: ${money(share)}`, `A1 ${money(share + service)}`], `Insurance for the year: ${money(insure)} × ${months}/12 = ${money(share)}. Add the service: ${money(share)} + ${money(service)} = ${money(share + service)}. The rest of the insurance belongs to next year.`,
        [{ id: "m", label: `Insurance for ${months} months ($):`, answer: amount(share), marks: 1 }])
    ]
  };
});

// --- CR3: effect of the wrong treatment -----------------------------------------------------------------

const UP = "Overstated";
const DOWN = "Understated";
const SAME = "Not affected";
const WHY: Point[] = [
  P("profit", "Otherwise the profit for the year would be wrong (overstated or understated)", [
    [`${stated(["profit", "profits", "expenses"], "over")}|${stated(["profit", "profits", "expenses"], "under")}|profit would be wrong|profit for the year would be wrong|profit for the year is wrong|profit for the year will be wrong|profit is wrong|profit will be wrong|profit will be incorrect|profit would be incorrect|incorrect profit|wrong profit|profit is not correct|profit is incorrect`],
    ["correct profit|accurate profit|profit is correct|profit is accurate|right profit|true profit"]
  ], [["not affect the profit|no effect on profit|more profit|higher profit|to increase|so that the profit is higher|so that profit is higher|so the profit is higher|so profit is higher|make the profit higher|make profit higher|make profits higher"]]),
  P("assets", "Otherwise the non-current assets in the statement of financial position would be wrong", [
    ["asset*|statement of financial position", "wrong|incorrect*|overstate*|understate*|too high|too low|correct*|accurate*|misstate*"]
  ], [["not affect the asset*"]]),
  P("decisions", "People who use the statements could make wrong decisions", [["mislead*|misled|wrong decision*|poor decision*|bad decision*|good decision*|better decision*|informed decision*|true and fair"]])
];

export const cr3 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const cost = step(rng, 400, 4800, 100);
  // capital treated as revenue lowers the profit; revenue treated as capital raises it
  const capital = rng.bool();
  const story = capital
    ? rng.pick([`the ${money(cost)} cost of new shop shelves was recorded as a general expense`, `the purchase of a computer for ${money(cost)} was recorded as office expenses`, `the ${money(cost)} paid for installing a new machine was recorded as repairs`])
    : rng.pick([`repairs of ${money(cost)} to the van were added to the cost of the van`, `the ${money(cost)} yearly insurance of the machine was added to the cost of the machine`, `redecorating the shop for ${money(cost)} was added to the cost of the premises`]);
  const stem = `${n} owns ${rng.pick(SHOPS)}. This year ${story}.`;
  const profitDir = capital ? DOWN : UP;
  const why = capital
    ? `It is capital expenditure, but it was charged as an expense. The expenses are too high, so the profit for the year is understated, and the non-current assets are understated because the cost is missing from them.`
    : `It is revenue expenditure, but it was added to an asset. The expenses are too low, so the profit for the year is overstated, and the non-current assets are overstated.`;
  if (d === "easy") {
    return {
      stem,
      parts: [
        pickOne("a", "", "What is the effect on the profit for the year?", `It is ${profitDir.toLowerCase()} by ${money(cost)}`, [
          [`It is ${capital ? "overstated" : "understated"} by ${money(cost)}`, capital ? "An extra expense lowers the profit." : "A missing expense raises the profit."],
          [`It is ${profitDir.toLowerCase()} by ${money(2 * cost)}`, "The cost was treated wrongly once, so the profit is wrong by its amount once."],
          ["It is not affected", "Moving a cost into or out of the expenses changes the profit."]
        ], `${why} Any depreciation is ignored here.`),
        pickOne("b", "", "Which kind of expenditure is it?", capital ? CAP : REV, [[capital ? REV : CAP, NOTE]], NOTE)
      ]
    };
  }
  if (d === "medium") {
    const rows: Array<[string, string]> = rng.shuffle([["Gross profit", SAME], ["Profit for the year", profitDir], ["Non-current assets", profitDir], ["Expenses", capital ? UP : DOWN]]);
    return {
      stem,
      parts: [
        tickOne("a", "", "Ignoring depreciation, tick to show the effect of this error on each figure.", [UP, DOWN, SAME], rows, 4, `${why} Gross profit is not affected, because the item is not part of revenue or cost of sales.`),
        explain("b", "", "State one reason why it is important to treat capital and revenue expenditure correctly.", WHY, 1, "The wrong treatment gives the wrong profit and the wrong value of assets, so anyone using the statements could be misled.")
      ]
    };
  }
  const profit = step(rng, 14000, 60000, 100);
  const nca = step(rng, 40000, 120000, 500);
  const other = step(rng, 200, 1900, 50);
  const [first, second] = [
    { t: capital ? `The purchase of equipment for ${money(cost)} was recorded as a general expense.` : `Repairs of ${money(cost)} to the van were added to the cost of the van.`, p: capital ? cost : -cost },
    { t: capital ? `The ${money(other)} insurance of the premises was added to the cost of the premises.` : `Delivery of a new machine, ${money(other)}, was recorded as carriage outwards.`, p: capital ? -other : other }
  ];
  const right = profit + first.p + second.p;
  const rightNca = nca + first.p + second.p;
  const show = (v: number) => (v > 0 ? `+ ${money(v)}` : `− ${money(-v)}`);
  return {
    stem: `${n} owns ${rng.pick(SHOPS)}. The draft financial statements show a profit for the year of ${money(profit)} and non-current assets of ${money(nca)}. These errors were then found:\n1. ${first.t}\n2. ${second.t}\nIgnore depreciation.`,
    parts: [
      work("a", "Calculate the corrected profit for the year.", { label: "Profit ($):", value: right, errors: [[profit - first.p - second.p, "Both corrections have been made the wrong way round."], [profit + first.p, "Correct the second error too."], [profit + Math.abs(first.p) + Math.abs(second.p), "One error made the profit too low and the other made it too high."]] }, 2, [`M1 profit after correcting error 1: ${money(profit + first.p)}`, `A1 ${money(right)}`],
        `Capital expenditure charged as an expense is added back to the profit. Revenue expenditure added to an asset is taken off the profit. ${money(profit)} ${show(first.p)} ${show(second.p)} = ${money(right)}.`,
        [{ id: "m", label: "Profit after correcting error 1 ($):", answer: amount(profit + first.p), marks: 1 }]),
      work("b", "Calculate the corrected value of non-current assets.", { label: "Non-current assets ($):", value: rightNca, errors: [[nca - first.p - second.p, "Both corrections have been made the wrong way round."], [nca + first.p, "Correct the second error too."]] }, 2, [`M1 non-current assets after correcting error 1: ${money(nca + first.p)}`, `A1 ${money(rightNca)}`],
        `The same corrections change the assets: capital expenditure is added and revenue expenditure is taken out. ${money(nca)} ${show(first.p)} ${show(second.p)} = ${money(rightNca)}.`,
        [{ id: "m", label: "Non-current assets after correcting error 1 ($):", answer: amount(nca + first.p), marks: 1 }])
    ]
  };
});

export { WHY_CAPITAL, WHY_REVENUE, DEFINE_CAP, DEFINE_REV, WHY as EXPENDITURE_WHY };
