// Financial statements of a sole trader (spec 4A, 4B): the trading section, the income statement, a corrected
// profit, and the statement of financial position. The year-end helpers are shared with partnerships and
// incomplete records.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { LayoutOwn } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { amount, day, inOrder, money, PEOPLE, pickOne, SHOPS, some, step, tickOne, work, yearEnd, yearStart, type Pattern } from "./common";
import { own, statement, type Block, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

export const A = [{ id: "a", label: "$" }];
/** An own-figure rule for the "$" column. */
export const from = (...refs: string[]): { a: LayoutOwn } => ({ a: own(...refs) });
/** A line of the "$" column: printed, or for the student to name. */
export const printed = (id: string, print: string, a: number, more: Partial<Line> = {}): Line => ({ id, print, values: { a }, ...more });
export const named = (id: string, label: string, a: number, more: Partial<Line> = {}): Line => ({ id, label, values: { a }, ...more });
/** About `share` of `n`, to the nearest 10. */
export const near = (rng: Rng, n: number, share: number) => Math.max(10, Math.round((n * share * rng.int(85, 115)) / 1000) * 10);

const TRADING = "Cost of sales is opening inventory plus purchases less closing inventory. Carriage inwards adds to the cost of the goods; returns outwards and goods taken by the owner are taken off. Carriage outwards is an expense of selling, so it comes later, with the expenses.";

/** Trading figures with a gross profit of 30% to 45% of revenue. */
export function trade(rng: Rng): { revenue: number; open: number; close: number; purchases: number } {
  const revenue = step(rng, 62000, 148000, 100);
  const open = near(rng, revenue, 0.08);
  let close = near(rng, revenue, 0.085);
  if (close === open) close += 240;
  const cos = Math.round((revenue * rng.int(55, 68)) / 1000) * 10;
  return { revenue, open, close, purchases: cos - open + close };
}

// --- IS1: the trading section -----------------------------------------------------------------------------------------

export const is1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const t = trade(rng);
  const title = `Income statement for the year ended ${day(end)} (extract)`;
  const q = `Prepare the trading section of the income statement for the year ended ${day(end)}, to show the cost of sales and the gross profit.`;
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  if (d === "easy") {
    const cos = t.open + t.purchases - t.close;
    return {
      stem: `${base} These figures are for the year ended ${day(end)}:\n${rng.shuffle([`Revenue: ${money(t.revenue)}`, `Purchases: ${money(t.purchases)}`, `Inventory on ${day(start)}: ${money(t.open)}`, `Inventory on ${day(end)}: ${money(t.close)}`]).join("\n")}`,
      parts: [statement("a", q, {
        title, columns: A, negatives: true,
        blocks: [
          { id: "rev", lines: [printed("r", "Revenue", t.revenue)] },
          { id: "cos", title: "Less cost of sales", lines: [printed("o", "Opening inventory", t.open), printed("p", "Purchases", t.purchases), printed("c", "Closing inventory", t.close, { minus: true })] },
          { id: "end", lines: [printed("s", "Cost of sales", cos, { own: from("#cos") }), printed("g", "Gross profit", t.revenue - cos, { own: from("#rev", "-s") })] }
        ]
      }, `Cost of sales: ${money(t.open)} + ${money(t.purchases)} − ${money(t.close)} = ${money(cos)}. Gross profit: ${money(t.revenue)} − ${money(cos)} = ${money(t.revenue - cos)}.`)]
    };
  }
  const inwards = near(rng, t.revenue, 0.02);
  const carriage = near(rng, t.purchases, 0.015);
  const outwards = near(rng, t.purchases, 0.02);
  const use = near(rng, t.purchases, 0.008);
  const delivery = near(rng, t.revenue, 0.012);
  const extra = rng.bool();
  const cosLines = (purchases: Line, close: Line): Line[] => [
    named("o", "Opening inventory", t.open), purchases, ...(d === "medium" || extra ? [named("ci", "Carriage inwards", carriage)] : []), named("ro", "Returns outwards", outwards, { minus: true }),
    ...(d === "medium" || !extra ? [named("ow", "Goods for own use", use, { minus: true })] : []), close
  ];
  const facts = [`Revenue: ${money(t.revenue)}`, `Returns inwards: ${money(inwards)}`, `Returns outwards: ${money(outwards)}`, `Carriage outwards: ${money(delivery)}`, `Inventory on ${day(start)}: ${money(t.open)}`,
    ...(d === "medium" || extra ? [`Carriage inwards: ${money(carriage)}`] : []), ...(d === "medium" || !extra ? [`Goods taken by ${owner} for personal use, at cost: ${money(use)}`] : [])];
  const net = t.revenue - inwards;
  const build = (id: string, lines: Line[]) => {
    const cos = lines.reduce((s, l) => s + (l.minus ? -l.values.a : l.values.a), 0);
    return statement(id, `${q} Name each item in the cost of sales. Leave out any item that does not belong.`, {
      title, columns: A, negatives: true,
      blocks: [
        { id: "rev", lines: [printed("r", "Revenue", t.revenue), printed("ri", "Returns inwards", inwards, { minus: true })] }, { id: "net", lines: [printed("n", "Net revenue", net, { own: from("#rev") })] },
        { id: "cos", title: "Less cost of sales", lines, spare: 1 },
        { id: "end", lines: [printed("s", "Cost of sales", cos, { own: from("#cos") }), printed("g", "Gross profit", net - cos, { own: from("n", "-s") })] }
      ]
    }, `${TRADING}\nCost of sales: ${money(cos)}. Gross profit: ${money(net)} − ${money(cos)} = ${money(net - cos)}.`);
  };
  if (d === "medium") {
    return {
      stem: `${base} These figures are for the year ended ${day(end)}:\n${rng.shuffle([...facts, `Purchases: ${money(t.purchases)}`, `Inventory on ${day(end)}: ${money(t.close)}`]).join("\n")}`,
      parts: [build("a", cosLines(named("p", "Purchases", t.purchases), named("c", "Closing inventory", t.close, { minus: true })))]
    };
  }
  const fromA: LayoutOwn = { terms: [{ ref: "a/v" }] };
  if (rng.bool()) {
    const sell = step(rng, 60, 420, 10);
    const cost = sell + step(rng, 80, 560, 10);
    const at = t.close + cost - sell;
    return {
      stem: `${base} These figures are for the year ended ${day(end)}:\n${rng.shuffle([...facts, `Purchases: ${money(t.purchases)}`, `Inventory on ${day(end)}, at cost: ${money(at)}`]).join("\n")}\nThe inventory on ${day(end)} includes damaged goods that cost ${money(cost)}. They can be sold for only ${money(sell)}.`,
      parts: [
        work("a", `Calculate the correct value of the inventory on ${day(end)}.`, { label: "Inventory ($):", value: t.close, errors: [[at - cost, "The damaged goods are still worth what they can be sold for."], [at - sell, "Take off the fall in value, not the selling price."], [at, "The damaged goods must be valued at the lower figure."]] }, 1, [`B1 ${money(at)} − (${money(cost)} − ${money(sell)}) = ${money(t.close)}`], `Inventory is valued at the lower of cost and what it can be sold for. The damaged goods have lost ${money(cost - sell)}: ${money(at)} − ${money(cost - sell)} = ${money(t.close)}.`),
        build("b", cosLines(named("p", "Purchases", t.purchases), named("c", "Closing inventory", t.close, { minus: true, own: { a: fromA } })))
      ]
    };
  }
  const item = rng.pick(["office equipment", "display shelves", "a computer"]);
  const cost = step(rng, 450, 2400, 10);
  return {
    stem: `${base} These figures are for the year ended ${day(end)}:\n${rng.shuffle([...facts, `Purchases: ${money(t.purchases + cost)}`, `Inventory on ${day(end)}: ${money(t.close)}`]).join("\n")}\nThe purchases include ${money(cost)} for ${item}, bought to be used in the business.`,
    parts: [
      work("a", "Calculate the correct figure for purchases.", { label: "Purchases ($):", value: t.purchases, errors: [[t.purchases + 2 * cost, "It has already been included, so take it off."], [t.purchases + cost, "Take off the cost of the item that is not for resale."]] }, 1, [`B1 ${money(t.purchases + cost)} − ${money(cost)} = ${money(t.purchases)}`], `Purchases are goods for resale. ${item[0].toUpperCase()}${item.slice(1)} for use in the business is a non-current asset: ${money(t.purchases + cost)} − ${money(cost)} = ${money(t.purchases)}.`),
      build("b", cosLines(named("p", "Purchases", t.purchases, { own: { a: fromA } }), named("c", "Closing inventory", t.close, { minus: true })))
    ]
  };
});

// --- IS2: the income statement with adjustments ----------------------------------------------------------------------------

/** An expense as it was paid, and as it belongs in the income statement. */
export type Expense = { name: string; told: string; charge: number; note: string; accept?: string[] };
const PLAIN = ["Motor expenses", "Advertising", "Carriage outwards", "Discount allowed", "Telephone", "Stationery"];
const SHARE: Record<string, number> = { Wages: 0.13, Rent: 0.06, Insurance: 0.02, Electricity: 0.018, "Motor expenses": 0.025, Advertising: 0.015, "Carriage outwards": 0.012, "Discount allowed": 0.007, Telephone: 0.008, Stationery: 0.005, "Rates": 0.02 };
export const paid = (rng: Rng, revenue: number, name: string, adjust?: "owed" | "advance"): Expense => {
  const m = near(rng, revenue, SHARE[name]);
  if (!adjust) return { name, told: `${name}: ${money(m)}`, charge: m, note: "" };
  const x = Math.max(10, Math.round((m * rng.int(4, 16)) / 1000) * 10);
  const charge = adjust === "owed" ? m + x : m - x;
  return { name, told: `${name} paid: ${money(m)}. ${adjust === "owed" ? `A further ${money(x)} was owed at the end of the year.` : `This includes ${money(x)} for next year.`}`, charge, note: `${name}: ${money(m)} ${adjust === "owed" ? "+" : "−"} ${money(x)} = ${money(charge)}.` };
};
/** Depreciation of one asset, as a line. */
export function wearing(rng: Rng, how: "sl" | "rb" = rng.pick(["sl", "rb"])): { asset: string; cost: number; before: number; charge: number; expense: Expense } {
  const asset = rng.pick(["Machinery", "Motor vehicles", "Office equipment", "Fixtures and fittings"]);
  const rate = rng.pick([10, 20]);
  const cost = step(rng, 12000, 42000, 1000);
  const years = rng.int(1, 2);
  const before = how === "sl" ? (cost * rate * years) / 100 : cost * (rate / 100);
  const charge = Math.round(how === "sl" ? (cost * rate) / 100 : ((cost - before) * rate) / 100);
  const low = asset.toLowerCase();
  return {
    asset, cost, before, charge,
    expense: {
      name: `Depreciation of ${low}`, accept: ["Depreciation", `Depreciation on ${low}`, `Depreciation ${low}`, `Provision for depreciation of ${low}`, `${asset} depreciation`], charge,
      told: `${asset} cost ${money(cost)}, with depreciation of ${money(before)} at the start of the year. Depreciation is charged at ${rate}% a year using the ${how === "sl" ? "straight line" : "reducing balance"} method.`,
      note: `Depreciation: ${rate}% × ${how === "sl" ? money(cost) : `(${money(cost)} − ${money(before)})`} = ${money(charge)}.`
    }
  };
}
export const expenseLines = (list: Expense[], print = false): Line[] => list.map((e, i) => (print ? printed(`e${i + 1}`, e.name, e.charge) : named(`e${i + 1}`, e.name, e.charge, e.accept ? { accept: e.accept } : {})));

export const is2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const t = trade(rng);
  const cos = t.open + t.purchases - t.close;
  const gross = t.revenue - cos;
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  const title = `Income statement for the year ended ${day(end)}`;
  const drawings = near(rng, t.revenue, 0.09);
  if (d === "easy") {
    const list = rng.shuffle([paid(rng, t.revenue, "Wages"), paid(rng, t.revenue, "Rent", "owed"), paid(rng, t.revenue, rng.pick(["Motor expenses", "Advertising"]))]);
    if (rng.bool()) list[list.findIndex((e) => e.name === "Rent")] = paid(rng, t.revenue, "Insurance", "advance");
    const total = list.reduce((s, e) => s + e.charge, 0);
    return {
      stem: `${base} The gross profit for the year ended ${day(end)} was ${money(gross)}. These are the expenses:\n${list.map((e) => e.told).join("\n")}`,
      parts: [statement("a", "Complete the income statement, to show the profit for the year.", {
        title, columns: A, blocks: [
          { id: "top", lines: [printed("g", "Gross profit", gross, { given: true })] }, { id: "exp", title: "Less expenses", lines: expenseLines(list, true) },
          { id: "end", lines: [printed("x", "Total expenses", total, { own: from("#exp") }), printed("n", "Profit for the year", gross - total, { own: from("#top", "-x") })] }
        ]
      }, `${list.map((e) => e.note).filter(Boolean).join(" ")} The expenses are those of the year, whether or not they have been paid. Total expenses: ${money(total)}. Profit for the year: ${money(gross)} − ${money(total)} = ${money(gross - total)}.`)]
    };
  }
  const wear = wearing(rng);
  const finish = (income: Line[], list: Expense[], top: { lines: Line[]; ref: string[]; gross: number }, stem: string, note: string): Parts => {
    const extra = income.reduce((s, l) => s + l.values.a, 0);
    const total = list.reduce((s, e) => s + e.charge, 0);
    const profit = top.gross + extra - total;
    return {
      stem,
      parts: [statement("a", `Prepare the income statement for the year ended ${day(end)}, to show the profit for the year. Name each item. Leave out any item that does not belong.`, {
        title, columns: A, negatives: true, blocks: [
          { id: "top", lines: top.lines }, { id: "inc", title: "Add other income", lines: income, spare: 1 }, { id: "exp", title: "Less expenses", lines: expenseLines(list), spare: 1 },
          { id: "end", lines: [printed("x", "Total expenses", total, { own: from("#exp") }), printed("n", "Profit for the year", profit, { signed: true, own: from(...top.ref, "#inc", "-x") })] }
        ]
      }, `${note} ${list.map((e) => e.note).filter(Boolean).join(" ")} Drawings are not an expense.\nTotal expenses: ${money(total)}. Profit for the year: ${money(top.gross)} + ${money(extra)} − ${money(total)} = ${money(profit)}.`)]
    };
  };
  if (d === "medium") {
    const received = rng.pick(["Discount received", "Commission received"]);
    const inc = near(rng, t.revenue, 0.008);
    const list = [paid(rng, t.revenue, "Wages", "owed"), paid(rng, t.revenue, rng.pick(["Insurance", "Rates"]), "advance"), paid(rng, t.revenue, "Rent"), ...some(rng, PLAIN, 1).map((n) => paid(rng, t.revenue, n)), wear.expense];
    const facts = rng.shuffle([...list.map((e) => e.told), `${received}: ${money(inc)}`, `Drawings: ${money(drawings)}`]);
    return finish([named("i1", received, inc)], list, { lines: [printed("g", "Gross profit", gross, { given: true })], ref: ["#top"], gross }, `${base} The gross profit for the year ended ${day(end)} was ${money(gross)}. These figures are also for the year:\n${facts.join("\n")}`, "Income other than sales is added to the gross profit.");
  }
  const use = near(rng, t.revenue, 0.006);
  const asset = step(rng, 340, 1600, 10);
  const general = near(rng, t.revenue, 0.02);
  const old = step(rng, 320, 1400, 10);
  const change = step(rng, 40, 260, 10);
  const up = rng.bool();
  const lost = step(rng, 120, 780, 10);
  const PROV = `${up ? "Increase" : "Decrease"} in provision for irrecoverable debts`;
  const list: Expense[] = [
    paid(rng, t.revenue, "Wages", "owed"), { name: "Office expenses", told: `Office expenses: ${money(general + asset)}. This includes ${money(asset)} paid for a new computer.`, charge: general, note: `Office expenses: ${money(general + asset)} − ${money(asset)} = ${money(general)}, because the computer is a non-current asset.` },
    { name: "Irrecoverable debts", told: `Irrecoverable debts written off: ${money(lost)}`, charge: lost, note: "" }, wear.expense,
    ...(up ? [{ name: PROV, told: "", charge: change, note: `Only the increase in the provision, ${money(change)}, is an expense.` }] : [])
  ];
  const rent = near(rng, t.revenue, 0.03);
  const income = [named("i1", "Rent receivable", rent, { accept: ["Rent received", "Rent income"] }), ...(up ? [] : [named("i2", PROV, change)])];
  const facts = rng.shuffle([...list.map((e) => e.told).filter(Boolean), `Rent receivable from a tenant: ${money(rent)}`, `Provision for irrecoverable debts: to be changed from ${money(old)} to ${money(up ? old + change : old - change)}`, `Goods that ${owner} took for personal use, not yet recorded: ${money(use)} at cost`, `Drawings: ${money(drawings)}`]);
  return finish(income, list, {
    lines: [printed("r", "Revenue", t.revenue, { given: true }), printed("s", "Cost of sales", cos - use, { minus: true }), printed("g", "Gross profit", gross + use, { own: { a: { plus: t.revenue, terms: [{ ref: "s", times: -1 }] } } })], ref: ["g"], gross: gross + use
  }, `${base} For the year ended ${day(end)} revenue was ${money(t.revenue)} and the cost of sales, before any adjustment, was ${money(cos)}. These figures are also for the year:\n${facts.join("\n")}`,
  `Goods for own use come off the cost of sales: ${money(cos)} − ${money(use)} = ${money(cos - use)}.${up ? "" : ` The provision has fallen by ${money(change)}, which is added as income.`}`);
});

// --- IS3 and EP3: a corrected profit ---------------------------------------------------------------------------------------------

/** One change to a draft profit: `sign` × the amount (0: no change). `print` is the line in the statement. */
export type Change = { text: string; print: string; sign: 1 | -1 | 0; times?: 2; range: [number, number, number]; note: string };

const FOUND: Change[] = [
  { text: "The sales account had been undercast by {m}.", print: "Sales undercast", sign: 1, range: [100, 900, 100], note: "Sales were too low, so the profit rises." },
  { text: "The purchases account had been undercast by {m}.", print: "Purchases undercast", sign: -1, range: [100, 900, 100], note: "Purchases were too low, so the profit falls." },
  { text: "Closing inventory had been valued {m} too high.", print: "Closing inventory", sign: -1, range: [120, 980, 10], note: "A lower closing inventory raises the cost of sales, so the profit falls." },
  { text: "Opening inventory had been valued {m} too high.", print: "Opening inventory", sign: 1, range: [120, 980, 10], note: "A lower opening inventory lowers the cost of sales, so the profit rises." },
  { text: "Repairs to a delivery van costing {m} had been added to the cost of the van.", print: "Repairs to the van", sign: -1, range: [120, 980, 10], note: "Repairs are an expense, so the profit falls." },
  { text: "Office equipment bought for {m} had been included in purchases.", print: "Office equipment", sign: 1, range: [220, 1980, 10], note: "Equipment is an asset, not an expense, so the profit rises." },
  { text: "Drawings of {m} had been included in wages.", print: "Drawings in wages", sign: 1, range: [120, 980, 10], note: "Drawings are not an expense, so the profit rises." },
  { text: "Goods costing {m} taken by the owner had not been recorded.", print: "Goods for own use", sign: 1, range: [60, 480, 10], note: "These goods come off purchases, so the profit rises." },
  { text: "Discount received of {m} had been treated as an expense.", print: "Discount received", sign: 1, times: 2, range: [40, 290, 10], note: "The expense is cancelled and the income is recorded, so the profit rises by twice the amount." },
  { text: "An electricity bill for {m} had not been recorded.", print: "Electricity bill", sign: -1, range: [80, 680, 10], note: "An expense was missing, so the profit falls." }
];
const NIL: Change[] = [
  { text: "A cheque for {m} from one customer had been entered in the account of another customer.", print: "Cheque from a customer", sign: 0, range: [120, 980, 10], note: "Neither account is income or an expense, so the profit does not change." },
  { text: "Equity of {m} paid into the bank by the owner had not been recorded.", print: "Equity paid in", sign: 0, range: [1000, 5000, 500], note: "Equity is not income, so the profit does not change." },
  { text: "A payment of {m} to a credit supplier had not been recorded.", print: "Payment to a supplier", sign: 0, range: [120, 980, 10], note: "Paying a supplier is not an expense, so the profit does not change." }
];

/** A statement that takes a draft profit to the revised one, a signed figure for each change. */
export function revise(id: string, rng: Rng, list: Change[], draft: number, title: string, nil: boolean): { facts: string[]; part: QuestionPart } {
  const used = new Set<number>();
  const items = list.map((c) => {
    let m = step(rng, ...c.range);
    while (used.has(m)) m = step(rng, ...c.range);
    used.add(m);
    const v = c.sign * m * (c.times ?? 1);
    return { ...c, text: c.text.replace("{m}", money(m)), v };
  });
  const total = draft + items.reduce((s, i) => s + i.v, 0);
  const show = (v: number) => (v < 0 ? `(${money(-v)})` : money(v));
  return {
    facts: items.map((i) => i.text),
    part: statement(id, `Prepare a statement to show the revised profit for the year. Put figures that are taken off in brackets.${nil ? " Enter 0 for an item that does not change the profit." : ""}`, {
      title, columns: A, negatives: true, blocks: [
        { id: "list", lines: [printed("d", "Draft profit", draft, { given: true }), ...items.map((i, n) => printed(`x${n + 1}`, i.print, i.v, { signed: true }))] },
        { id: "end", lines: [printed("r", "Revised profit", total, { signed: true, own: from("#list") })] }
      ]
    }, `${items.map((i) => `${i.print}: ${show(i.v)}. ${i.note}`).join("\n")}\nRevised profit: ${money(total)}.`)
  };
}

export const is3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const draft = step(rng, 14000, 48000, 10);
  const up = rng.shuffle(FOUND.filter((c) => c.sign > 0));
  const down = rng.shuffle(FOUND.filter((c) => c.sign < 0));
  const n = { easy: [1, 1], medium: [2, 2], hard: [2, 2] }[d];
  // the doubled one is for hard only
  const plain = d === "hard" ? up : up.filter((c) => !c.times);
  const list = rng.shuffle([...plain.slice(0, n[0]), ...down.slice(0, n[1]), ...(d === "hard" ? [rng.pick(NIL)] : [])]);
  const { facts, part } = revise("a", rng, list, draft, `Statement of revised profit for the year ended ${day(end)}`, d === "hard");
  return { stem: `${owner} owns ${rng.pick(SHOPS)}. The draft profit for the year ended ${day(end)} was ${money(draft)}. These errors were then found:\n${facts.join("\n")}`, parts: [part] };
});

// --- SF1: where does it go? ---------------------------------------------------------------------------------------------------------

const NCA = "Non-current asset";
const CA = "Current asset";
const CL = "Current liability";
const NCL = "Non-current liability";
const WHERE = [NCA, CA, CL, NCL];
const WHERE_NOTE = "Non-current assets are kept for use for more than a year. Current assets are cash, or will turn into cash within a year. Current liabilities are due within a year; non-current liabilities are due later.";
const PLACES: Array<[string, string]> = [["Machinery", NCA], ["Delivery van", NCA], ["Office equipment", NCA], ["Land and buildings", NCA], ["Inventory", CA], ["Trade receivables", CA], ["Cash", CA], ["Money in the bank", CA], ["Trade payables", CL], ["Bank overdraft", CL], ["Bank loan due in five years", NCL], ["Loan to be repaid in ten years", NCL]];
const FINER: Array<[string, string]> = [["Rent paid in advance", CA], ["Wages owed to staff", CL], ["Rent owed by a tenant", CA], ["Rent received in advance", CL], ["Electricity bill not yet paid", CL], ["Insurance paid for next year", CA], ["Loan due to be repaid in ten months", CL], ["Loan due to be repaid in three years", NCL], ["Computers used in the office", NCA], ["Computers held for resale by a computer shop", CA]];

export const sf1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and is preparing a statement of financial position.`;
  const each = (bank: Array<[string, string]>, n: number) => rng.shuffle(WHERE.flatMap((w) => some(rng, bank.filter((b) => b[1] === w), n)));
  const table = (rows: Array<[string, string]>) => tickOne("a", "", "Tick to show where each item belongs.", WHERE, rows, rows.length, WHERE_NOTE);
  if (d === "easy") {
    const extra = rng.pick(PLACES.filter((p) => p[1] === CA || p[1] === NCA));
    const rows = each(PLACES, 1);
    return { stem, parts: [table(rng.shuffle([...rows, ...(rows.some((r) => r[0] === extra[0]) ? [PLACES.find((p) => p[1] === extra[1] && !rows.includes(p)) as [string, string]] : [extra])]))] };
  }
  if (d === "medium") {
    const rows = [...some(rng, FINER.filter((f) => f[1] === CA && !f[0].startsWith("Computers")), 2), ...some(rng, FINER.filter((f) => f[1] === CL && !f[0].startsWith("Loan")), 2), ...some(rng, PLACES.filter((p) => p[1] === NCA), 1), ...some(rng, PLACES.filter((p) => p[1] === NCL), 1)];
    return {
      stem,
      parts: [table(rng.shuffle(rows)), rng.pick([
        () => pickOne("b", "", "In which section are drawings shown?", "Equity, taken off", [["Equity, added", "Drawings lower the amount the owner has in the business."], ["Current liabilities", "The business does not owe drawings to anyone."], ["Current assets", "The money has left the business."]], "Drawings are money or goods the owner has taken out, so they are taken off equity."),
        () => pickOne("b", "", "In which section is the profit for the year shown?", "Equity, added", [["Equity, taken off", "A loss would be taken off. A profit belongs to the owner, so it is added."], ["Current assets", "Profit is not the same as cash."], ["Current liabilities", "Profit belongs to the owner. It is not owed to someone outside."]], "Profit belongs to the owner, so it is added to equity."),
        () => pickOne("b", "", "How is the provision for depreciation of machinery shown?", "Taken off the cost of the machinery", [["As a current liability", "It is not owed to anyone."], ["Taken off equity", "It lowers the value of the asset."], ["Added to the cost of the machinery", "The asset has lost value, so the provision is taken off."]], "Cost less depreciation to date is the carrying value.")
      ])()]
    };
  }
  const loan = step(rng, 6000, 24000, 1000);
  const part = loan / rng.pick([4, 5, 10]);
  return {
    stem: `${stem} ${owner} has a bank loan of ${money(loan)}, of which ${money(part)} must be repaid within the next year.`,
    parts: [
      table(rng.shuffle([...some(rng, FINER.filter((f) => f[0].startsWith("Computers")), 2), ...some(rng, FINER.filter((f) => !f[0].startsWith("Computers") && !f[0].startsWith("Loan")), 3), ...some(rng, FINER.filter((f) => f[0].startsWith("Loan")), 1)])),
      work("b", "Calculate the part of the loan that is shown as a non-current liability.", { label: "Non-current ($):", value: loan - part, errors: [[part, "This part is due within a year, so it is a current liability."], [loan, "Take off the part that is due within a year."]] }, 1, [`B1 ${money(loan)} − ${money(part)} = ${money(loan - part)}`], `${money(part)} is due within a year, so it is a current liability. The rest, ${money(loan)} − ${money(part)} = ${money(loan - part)}, is non-current.`),
      pickOne("c", "", "How is the provision for irrecoverable debts shown?", "Taken off trade receivables", [["Added to trade receivables", "Some of the debts may not be paid, so the asset is lower."], ["As a current liability", "It is not owed to anyone."], ["As an expense", "Only the change in the provision goes in the income statement."]], "The provision lowers trade receivables to the amount that is likely to be received.")
    ]
  };
});

// --- SF2: prepare the statement -------------------------------------------------------------------------------------------------------

export const WIDE = [{ id: "c", label: "Cost $" }, { id: "w", label: "Depreciation $" }, { id: "a", label: "$" }];
export type Asset = { name: string; cost: number; dep: number };
/** A non-current asset with its cost, depreciation to date and carrying value: one mark for the row. */
export const assetLine = (a: Asset, i: number): Line => ({ id: `n${i + 1}`, print: a.name, values: { c: a.cost, w: a.dep, a: a.cost - a.dep } });
export const only = (id: string, lines: Line[], title?: string, spare?: number): Block => ({ id, lines, columns: ["a"], ...(title ? { title } : {}), ...(spare ? { spare } : {}) });
/** Lines share a mark two at a time. */
export const pairs = (lines: Line[]): Line[] => lines.map((l, i) => (i % 2 ? { ...l, with: lines[i - 1].id } : l));
const sumOf = (lines: Line[]) => lines.reduce((s, l) => s + (l.minus ? -l.values.a : l.values.a), 0);
/** The assets half: non-current assets in three columns, current assets, and both totals. */
export function assetBlocks(assets: Asset[], current: Line[], spare: number): { blocks: Block[]; total: number } {
  const nca = assets.reduce((s, a) => s + a.cost - a.dep, 0);
  const ca = sumOf(current);
  return {
    total: nca + ca,
    blocks: [
      { id: "nca", title: "Non-current assets", lines: assets.map(assetLine) }, only("tnc", [printed("tn", "Total non-current assets", nca, { own: from("#nca") })]),
      only("ca", current, "Current assets", spare), only("tca", [printed("tc", "Total current assets", ca, { own: from("#ca") }), printed("ta", "Total assets", nca + ca, { own: from("tn", "tc") })])
    ]
  };
}
const STATEMENT_NOTE = "Total assets equal total equity and liabilities. Carrying value is cost less depreciation to date.";

export const sf2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  const title = `Statement of financial position at ${day(end)}`;
  const two = some(rng, ["Machinery", "Motor vehicles", "Office equipment", "Fixtures and fittings"], 2);
  const assets: Asset[] = two.map((name) => {
    const cost = step(rng, 9000, 38000, 1000);
    return { name, cost, dep: (cost * rng.pick([10, 20, 25, 30, 40])) / 100 };
  });
  const inventory = step(rng, 3800, 11800, 10);
  const receivables = step(rng, 3200, 9800, 10);
  const bank = step(rng, 900, 6400, 10);
  const payables = step(rng, 2600, 7900, 10);
  const loan = step(rng, 4000, 14000, 1000);
  const profit = step(rng, 14000, 36000, 10);
  const drawings = Math.round((profit * rng.int(45, 85)) / 1000) * 10;
  if (d === "easy") {
    const [m] = assets;
    const cv = m.cost - m.dep;
    const ca = inventory + receivables + bank;
    const total = cv + ca;
    const closing = total - loan - payables;
    const opening = closing - profit + drawings;
    if (opening < 2000) return sf2.pick(rng, d);
    return {
      stem: `${base} These balances are left after the income statement for the year ended ${day(end)} was prepared:\n${rng.shuffle([`${m.name}, at carrying value: ${money(cv)}`, `Inventory: ${money(inventory)}`, `Trade receivables: ${money(receivables)}`, `Bank: ${money(bank)}`, `Trade payables: ${money(payables)}`, `Bank loan, to be repaid in four years: ${money(loan)}`, `Equity on ${day(start)}: ${money(opening)}`, `Drawings: ${money(drawings)}`, `Profit for the year: ${money(profit)}`]).join("\n")}`,
      parts: [statement("a", `Complete the statement of financial position at ${day(end)}.`, {
        title, columns: A, negatives: true, blocks: [
          { id: "nca", title: "Non-current assets", lines: [printed("n1", m.name, cv)] },
          { id: "ca", title: "Current assets", lines: [printed("c1", "Inventory", inventory), printed("c2", "Trade receivables", receivables, { with: "c1" }), printed("c3", "Bank", bank, { with: "c1" })] },
          { id: "ta", lines: [printed("tc", "Total current assets", ca, { own: from("#ca") }), printed("t", "Total assets", total, { own: from("#nca", "tc") })] },
          { id: "eq", title: "Equity", lines: [printed("q1", "Opening equity", opening), printed("q2", "Profit for the year", profit, { with: "q1" }), printed("q3", "Drawings", drawings, { minus: true })] },
          { id: "teq", lines: [printed("te", "Total equity", closing, { own: from("#eq") })] },
          { id: "li", title: "Liabilities", lines: [printed("l1", "Non-current: bank loan", loan), printed("l2", "Current: trade payables", payables, { with: "l1" })] },
          { id: "end", lines: [printed("tl", "Total equity and liabilities", total, { own: from("te", "#li") })] }
        ]
      }, `${STATEMENT_NOTE} Drawings are taken off equity. Both halves total ${money(total)}.`)]
    };
  }
  const hard = d === "hard";
  const advance = step(rng, 90, 780, 10);
  const owed = step(rng, 90, 780, 10);
  const provision = Math.round((receivables * rng.pick([2, 3, 4, 5])) / 100);
  const overdrawn = hard && rng.bool();
  const soon = hard ? 1000 * rng.int(1, 3) : 0;
  const current: Line[] = [
    named("c1", "Inventory", inventory), named("c2", "Trade receivables", hard ? receivables - provision : receivables, hard ? { accept: ["Trade receivables less provision", "Trade receivables less provision for irrecoverable debts", "Net trade receivables"] } : {}),
    named("c3", "Other receivables", advance), ...(overdrawn ? [] : [named("c4", "Bank", bank, { accept: ["Cash and cash equivalents", "Cash at bank"] })])
  ];
  const half = assetBlocks(assets, hard ? current : current.map((l) => (l.id === "c4" ? { ...l, with: "c1" } : l)), 1);
  const less: Line[] = [
    named("l1", "Trade payables", payables), named("l2", "Other payables", owed), ...(overdrawn ? [named("l3", "Bank overdraft", bank)] : []),
    ...(soon ? [named("l4", "Bank loan", soon, { accept: ["Loan due within a year", "Bank loan due within one year", "Current part of bank loan"] })] : [])
  ];
  const cl = sumOf(less);
  const closing = half.total - cl - loan;
  const opening = closing - profit + drawings;
  if (opening < 3000) return sf2.pick(rng, d);
  const facts = [
    ...assets.flatMap((a) => [`${a.name} at cost: ${money(a.cost)}`, `Provision for depreciation of ${a.name.toLowerCase()}: ${money(a.dep)}`]), `Inventory: ${money(inventory)}`, `Trade receivables: ${money(receivables)}`, `${overdrawn ? "Bank overdraft" : "Bank"}: ${money(bank)}`,
    `Trade payables: ${money(payables)}`, `Insurance paid in advance: ${money(advance)}`, `Wages owed: ${money(owed)}`, `Bank loan: ${money(loan + soon)}${soon ? `, of which ${money(soon)} is due within a year` : ", to be repaid in five years"}`, `Drawings: ${money(drawings)}`, `Profit for the year: ${money(profit)}`,
    ...(hard ? [`Provision for irrecoverable debts: ${money(provision)}`] : [`Equity on ${day(start)}: ${money(opening)}`])
  ];
  const open: Line = printed("q1", "Opening equity", opening, hard ? { own: { a: { terms: [{ ref: "ta" }, { ref: "#ncl", times: -1 }, { ref: "#cl", times: -1 }, { ref: "#eq", times: -1, but: ["q1"] }] } } } : {});
  return {
    stem: `${base} These balances are left after the income statement for the year ended ${day(end)} was prepared:\n${rng.shuffle(facts).join("\n")}${hard ? `\nThe equity on ${day(start)} is not known.` : ""}`,
    parts: [statement("a", `Prepare the statement of financial position at ${day(end)}.${hard ? " Find the opening equity as the missing figure." : ""} Name the current assets and the liabilities.`, {
      title, columns: WIDE, negatives: true, blocks: [
        ...half.blocks,
        only("eq", [open, printed("q2", "Profit for the year", profit), printed("q3", "Drawings", drawings, { minus: true, with: "q2" })], "Equity"), only("teq", [printed("te", "Total equity", closing, { own: from("#eq") })]),
        only("ncl", [named("k1", "Bank loan", loan)], "Non-current liabilities"), only("cl", less, "Current liabilities", 1),
        only("end", [printed("tl", "Total equity and liabilities", half.total, { own: from("te", "#ncl", "#cl") })])
      ]
    }, `${STATEMENT_NOTE} Insurance paid in advance is an other receivable, and wages owed are an other payable.${hard ? ` Trade receivables: ${money(receivables)} − ${money(provision)} = ${money(receivables - provision)}. Closing equity is total assets less liabilities: ${money(closing)}. Opening equity: ${money(closing)} − ${money(profit)} + ${money(drawings)} = ${money(opening)}.` : ""} Both halves total ${money(half.total)}.`)]
  };
});

// --- SF3: equity and the equation ---------------------------------------------------------------------------------------------------------

const EQUATION = "Assets = equity + liabilities, so equity = assets − liabilities. Profit and new equity add to equity; a loss and drawings lower it.";

export const sf3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  const nca = step(rng, 14000, 52000, 500);
  const ca = step(rng, 6000, 21000, 10);
  const cl = step(rng, 2500, 5800, 10);
  const ncl = step(rng, 3000, 9000, 500);
  const equity = nca + ca - cl - ncl;
  if (d === "easy") {
    return {
      stem: `${base} These are the totals on ${day(end)}:\nNon-current assets: ${money(nca)}\nCurrent assets: ${money(ca)}\nCurrent liabilities: ${money(cl)}\nNon-current liabilities: ${money(ncl)}`,
      parts: [
        pickOne("a", "", "Which is the accounting equation?", "Assets = equity + liabilities", [["Assets = equity less liabilities", "Assets are paid for by equity and liabilities together."], ["Equity = assets + liabilities", "Liabilities are owed to others, so they are taken off."], ["Liabilities = assets + equity", "Assets are equal to the other two together."]], EQUATION),
        work("b", "Calculate the equity.", { label: "Equity ($):", value: equity, errors: [[nca + ca + cl + ncl, "Liabilities are taken off."], [nca + ca - cl, "Take off the non-current liabilities too."], [nca + ca, "This is total assets. Take off the liabilities."]] }, 2, [`M1 total assets: ${money(nca + ca)}`, `A1 ${money(equity)}`], `${money(nca + ca)} − ${money(cl + ncl)} = ${money(equity)}.`, [{ id: "m", label: "Total assets ($):", answer: amount(nca + ca), marks: 1 }])
      ]
    };
  }
  const profit = step(rng, 12000, 34000, 10);
  const drawings = Math.round((profit * rng.int(45, 85)) / 1000) * 10;
  const added = step(rng, 1000, 6000, 500);
  if (d === "medium") {
    const loss = rng.int(1, 4) === 1;
    const p = loss ? -Math.round(profit / 40) * 10 : profit;
    const close = equity + added + p - drawings;
    if (close < 2000) return sf3.pick(rng, d);
    return {
      stem: `${base} On ${day(start)} the equity was ${money(equity)}. During the year ended ${day(end)} the business made a ${loss ? "loss" : "profit"} of ${money(Math.abs(p))}. ${owner} paid ${money(added)} of personal savings into the business and took ${money(drawings)} in drawings.`,
      parts: [
        work("a", `Calculate the equity on ${day(end)}.`, { label: "Closing equity ($):", value: close, errors: [[equity + added + p + drawings, "Drawings are taken off."], [equity + p - drawings, "Add the savings paid in."], [equity + added - p - drawings, loss ? "A loss lowers equity." : "A profit raises equity."], [equity + added + p, "Take off the drawings."]] }, 3, [`M1 opening equity and new equity: ${money(equity + added)}`, `M1 after the ${loss ? "loss" : "profit"}: ${money(equity + added + p)}`, `A1 ${money(close)}`],
          `${money(equity)} + ${money(added)} ${loss ? "−" : "+"} ${money(Math.abs(p))} − ${money(drawings)} = ${money(close)}. ${EQUATION}`, [{ id: "m", label: "Opening equity plus new equity ($):", answer: amount(equity + added), marks: 1 }, { id: "n", label: `After the ${loss ? "loss" : "profit"} ($):`, answer: amount(equity + added + p), marks: 1 }]),
        rng.pick([
          () => pickOne("b", "", `${owner} buys a machine and pays by cheque from the business bank account. What is the effect on equity?`, "No effect", [["It increases", "One asset replaces another, so total assets do not change."], ["It decreases", "One asset replaces another, so total assets do not change."]], "The machine goes up and the bank balance goes down by the same amount, so total assets and equity stay the same."),
          () => pickOne("b", "", `${owner} pays a credit supplier by bank transfer. What is the effect on equity?`, "No effect", [["It increases", "The liability falls, but so does the bank balance."], ["It decreases", "The bank balance falls, but so does the liability."]], "An asset and a liability fall by the same amount, so equity stays the same."),
          () => pickOne("b", "", `${owner} sells goods for more than they cost. What is the effect on equity?`, "It increases", [["It decreases", "The profit belongs to the owner."], ["No effect", "The asset received is worth more than the goods sold."]], "The business receives more than the goods cost. The difference is profit, which adds to equity."),
          () => pickOne("b", "", `${owner} takes goods from the business for personal use. What is the effect on equity?`, "It decreases", [["It increases", "The business has fewer goods."], ["No effect", "The goods are drawings."]], "Goods taken by the owner are drawings, which lower both assets and equity.")
        ])()
      ]
    };
  }
  const find = rng.bool();
  const open = equity - profit + drawings;
  if (open < 3000) return sf3.pick(rng, d);
  const errors: Array<[number, string]> = find
    ? [[equity - open - drawings, "Drawings came out of the profit, so add them back."], [equity - open, "This is the change in equity. Add back the drawings."], [equity + open, "Compare the two equity figures."]]
    : [[equity - open, "This is the change in equity, not the drawings."], [profit + equity - open, "The change in equity is what is left of the profit after drawings."], [open + profit, "This is what the equity would have been without drawings."]];
  return {
    stem: `${base} On ${day(start)} the equity was ${money(open)}. These are the totals on ${day(end)}:\nNon-current assets: ${money(nca)}\nCurrent assets: ${money(ca)}\nCurrent liabilities: ${money(cl)}\nNon-current liabilities: ${money(ncl)}\n${find ? `Drawings for the year were ${money(drawings)}.` : `The profit for the year was ${money(profit)}.`}`,
    parts: [
      work("a", `Calculate the equity on ${day(end)}.`, { label: "Closing equity ($):", value: equity, errors: [[nca + ca - cl, "Take off the non-current liabilities too."], [nca + ca, "This is total assets. Take off the liabilities."]] }, 1, [`B1 ${money(nca + ca)} − ${money(cl + ncl)} = ${money(equity)}`], `${money(nca + ca)} − ${money(cl + ncl)} = ${money(equity)}.`),
      follow(work("b", find ? "Calculate the profit for the year." : "Calculate the drawings for the year.", { label: find ? "Profit ($):" : "Drawings ($):", value: find ? profit : drawings, errors }, 2, [`M1 uses the change in equity: ${money(equity - open)}`, `A1 ${money(find ? profit : drawings)}, or a figure that follows from their closing equity`],
        find ? `Opening equity + profit − drawings = closing equity, so profit = ${money(equity)} − ${money(open)} + ${money(drawings)} = ${money(profit)}.` : `Opening equity + profit − drawings = closing equity, so drawings = ${money(open)} + ${money(profit)} − ${money(equity)} = ${money(drawings)}.`), find ? `x-${open}+${drawings}` : `${open + profit}-x`, "a/v")
    ]
  };
});

/** The last box follows from the student's own answer in `box` (x in the expression). */
export function follow(part: QuestionPart, value: string, box: string): QuestionPart {
  part.boxes[part.boxes.length - 1].ft = { kind: "expression", value, inputs: { x: box }, accuracy: { kind: "dp", dp: 2 } };
  return part;
}
