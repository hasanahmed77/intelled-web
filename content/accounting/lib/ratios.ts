// Accounting ratios (spec 4K, 4L, 4M): profitability, liquidity, what the ratios say and how to improve them.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { amount, day, explain, inOrder, money, PEOPLE, pickOne, SHOPS, some, step, tickOne, work, yearEnd, type Pattern, type Point } from "./common";
import { follow } from "./final";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });
const two = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const GP = "gross profit percentage";
const PP = "profit for the year as a percentage of revenue";
const ROCE = "return on capital employed (ROCE)";
const CUR = "current ratio";
const ACID = "liquid (acid test) ratio";
const FORMULA: Record<string, string> = {
  [GP]: "gross profit ÷ revenue × 100", [PP]: "profit for the year ÷ revenue × 100", [ROCE]: "profit for the year ÷ capital employed × 100", [CUR]: "current assets ÷ current liabilities", [ACID]: "(current assets − inventory) ÷ current liabilities"
};
const E = (s: string) => s[0].toUpperCase() + s.slice(1);
const NOTE = (r: string) => `${E(r)} = ${FORMULA[r]}.`;

/** A percentage to two decimal places. */
const percent = (value: number): NumberSpec => ({ type: "number", value: two(value), accuracy: { kind: "dp", dp: 2 } });
const pc = (id: string, name: string, top: number, bottom: number, errors: Array<[number, string]>, terms: [string, string]): QuestionPart =>
  work(id, `Calculate the ${name}. Give your answer to 2 decimal places.`, { label: "Answer (%):", value: two((top / bottom) * 100), answer: percent((top / bottom) * 100), errors: [[two((bottom / top) * 100), `Divide ${terms[0]} by ${terms[1]}, not the other way round.`], [two(top / bottom), "Multiply by 100 to give a percentage."], ...errors] }, 2,
    [`B2 ${two((top / bottom) * 100).toFixed(2)}%`], `${NOTE(name)} ${money(top)} ÷ ${money(bottom)} × 100 = ${two((top / bottom) * 100).toFixed(2)}%.`);

// --- AR1: profitability ------------------------------------------------------------------------------------------------

function results(rng: Rng) {
  const revenue = step(rng, 60000, 240000, 1000);
  const gross = Math.round((revenue * rng.int(280, 460)) / 100000) * 100;
  const profit = Math.round((gross * rng.int(28, 52)) / 10000) * 100;
  return { revenue, gross, profit, expenses: gross - profit, cos: revenue - gross };
}
const formulaAsk = (id: string, rng: Rng, name: string, among: string[]) =>
  pickOne(id, "", `Which is the formula for the ${name}?`, E(FORMULA[name]), some(rng, among.filter((x) => x !== name), 3).map((x): [string, string] => [E(FORMULA[x] ?? x), FORMULA[x] ? `This is the formula for the ${x}.` : NOTE(name)]), NOTE(name));

export const ar1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const r = results(rng);
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  if (d === "easy") {
    const name = rng.pick([GP, PP]);
    const facts = rng.shuffle([`Revenue: ${money(r.revenue)}`, `Cost of sales: ${money(r.cos)}`, `Gross profit: ${money(r.gross)}`, `Profit for the year: ${money(r.profit)}`]);
    return {
      stem: `${base} These figures are for the year ended ${day(end)}:\n${facts.join("\n")}`,
      parts: [
        formulaAsk("a", rng, name, [GP, PP, "revenue ÷ gross profit × 100", "gross profit ÷ cost of sales × 100", "profit for the year ÷ cost of sales × 100"]),
        name === GP ? pc("b", GP, r.gross, r.revenue, [[two((r.gross / r.cos) * 100), "Divide by revenue, not by the cost of sales."], [two((r.profit / r.revenue) * 100), "Use the gross profit, not the profit for the year."]], ["gross profit", "revenue"])
          : pc("b", PP, r.profit, r.revenue, [[two((r.gross / r.revenue) * 100), "Use the profit for the year, not the gross profit."], [two((r.profit / r.cos) * 100), "Divide by revenue, not by the cost of sales."]], ["profit for the year", "revenue"])
      ]
    };
  }
  const equity = step(rng, Math.round(r.profit * 2.5), Math.round(r.profit * 7), 100);
  const loan = step(rng, 5000, 24000, 1000);
  if (d === "medium") {
    return {
      stem: `${base} These figures are for the year ended ${day(end)}:\n${rng.shuffle([`Revenue: ${money(r.revenue)}`, `Cost of sales: ${money(r.cos)}`, `Expenses: ${money(r.expenses)}`]).join("\n")}\nThe capital employed on ${day(end)} was ${money(equity)}.`,
      parts: [
        work("a", `Calculate the ${GP}. Give your answer to 2 decimal places.`, { label: "Answer (%):", value: two((r.gross / r.revenue) * 100), answer: percent((r.gross / r.revenue) * 100), errors: [[two((r.cos / r.revenue) * 100), "Use the gross profit, not the cost of sales."], [two((r.gross / r.cos) * 100), "Divide by revenue, not by the cost of sales."]] }, 2, [`M1 gross profit: ${money(r.gross)}`, `A1 ${two((r.gross / r.revenue) * 100).toFixed(2)}%`],
          `Gross profit: ${money(r.revenue)} − ${money(r.cos)} = ${money(r.gross)}. ${NOTE(GP)} ${money(r.gross)} ÷ ${money(r.revenue)} × 100 = ${two((r.gross / r.revenue) * 100).toFixed(2)}%.`, [{ id: "m", label: "Gross profit ($):", answer: amount(r.gross), marks: 1 }]),
        work("b", `Calculate the ${PP}. Give your answer to 2 decimal places.`, { label: "Answer (%):", value: two((r.profit / r.revenue) * 100), answer: percent((r.profit / r.revenue) * 100), errors: [[two((r.expenses / r.revenue) * 100), "Use the profit for the year, not the expenses."], [two((r.gross / r.revenue) * 100), "Take the expenses off the gross profit first."]] }, 2, [`M1 profit for the year: ${money(r.profit)}`, `A1 ${two((r.profit / r.revenue) * 100).toFixed(2)}%`],
          `Profit for the year: ${money(r.gross)} − ${money(r.expenses)} = ${money(r.profit)}. ${money(r.profit)} ÷ ${money(r.revenue)} × 100 = ${two((r.profit / r.revenue) * 100).toFixed(2)}%.`, [{ id: "m", label: "Profit for the year ($):", answer: amount(r.profit), marks: 1 }]),
        follow(work("c", `Calculate the ${ROCE}. Give your answer to 2 decimal places.`, { label: "ROCE (%):", value: two((r.profit / equity) * 100), answer: percent((r.profit / equity) * 100), errors: [[two((r.gross / equity) * 100), "Use the profit for the year, not the gross profit."], [two((equity / r.profit) * 100), "Divide the profit by the capital employed."]] }, 1, [`B1 ${two((r.profit / equity) * 100).toFixed(2)}%, or a figure that follows from their profit for the year`],
          `${NOTE(ROCE)} ${money(r.profit)} ÷ ${money(equity)} × 100 = ${two((r.profit / equity) * 100).toFixed(2)}%.`), `x/${equity}*100`, "b/m")
      ]
    };
  }
  // hard: work back from a ratio, then capital employed with a loan
  const rate = rng.pick([25, 30, 32, 35, 40, 45]);
  const rev = step(rng, 60000, 200000, 1000);
  const g = (rev * rate) / 100;
  const p = Math.round((g * rng.int(30, 50)) / 10000) * 100;
  const eq = step(rng, Math.round(p * 2.4), Math.round(p * 6), 100);
  const back = rng.bool();
  return {
    stem: `${base} For the year ended ${day(end)} the ${GP} was ${rate}%, the ${back ? `gross profit was ${money(g)}` : `revenue was ${money(rev)}`} and the expenses were ${money(g - p)}. On ${day(end)} the equity was ${money(eq)} and there was a bank loan of ${money(loan)}, to be repaid in six years.\nCapital employed is equity plus non-current liabilities.`,
    parts: [
      back
        ? work("a", "Calculate the revenue for the year.", { label: "Revenue ($):", value: rev, errors: [[two((g * rate) / 100), "The gross profit is the smaller figure, so divide by the percentage."], [two(g / (1 - rate / 100)), "Gross profit is a percentage of revenue, not of the cost of sales."]] }, 2, [`B2 ${money(rev)}`], `Gross profit is ${rate}% of revenue, so revenue = ${money(g)} ÷ ${rate} × 100 = ${money(rev)}.`)
        : work("a", "Calculate the cost of sales for the year.", { label: "Cost of sales ($):", value: rev - g, errors: [[g, "This is the gross profit. Take it off the revenue."], [two(rev / (1 + rate / 100)), "The percentage is of revenue, not of the cost of sales."]] }, 2, [`M1 gross profit: ${money(g)}`, `A1 ${money(rev - g)}`], `Gross profit: ${rate}% × ${money(rev)} = ${money(g)}. Cost of sales: ${money(rev)} − ${money(g)} = ${money(rev - g)}.`, [{ id: "m", label: "Gross profit ($):", answer: amount(g), marks: 1 }]),
      follow(work("b", `Calculate the ${PP}. Give your answer to 2 decimal places.`, { label: "Answer (%):", value: two((p / rev) * 100), answer: percent((p / rev) * 100), errors: [[rate, "Take the expenses off the gross profit first."], [two(((g - p) / rev) * 100), "Use the profit for the year, not the expenses."]] }, 2, [`M1 profit for the year: ${money(p)}`, `A1 ${two((p / rev) * 100).toFixed(2)}%${back ? ", or a figure that follows from their revenue" : ""}`],
        `Profit for the year: ${money(g)} − ${money(g - p)} = ${money(p)}. ${money(p)} ÷ ${money(rev)} × 100 = ${two((p / rev) * 100).toFixed(2)}%.`, [{ id: "m", label: "Profit for the year ($):", answer: amount(p), marks: 1 }]), back ? `${p}/x*100` : `x/${rev}*100`, back ? "a/v" : "b/m"),
      follow(work("c", `Calculate the ${ROCE}. Give your answer to 2 decimal places.`, { label: "ROCE (%):", value: two((p / (eq + loan)) * 100), answer: percent((p / (eq + loan)) * 100), errors: [[two((p / eq) * 100), "Capital employed includes the bank loan."], [two((p / (eq - loan)) * 100), "The loan is added to equity, not taken off."], [two((g / (eq + loan)) * 100), "Use the profit for the year, not the gross profit."]] }, 2, [`M1 capital employed: ${money(eq + loan)}`, `A1 ${two((p / (eq + loan)) * 100).toFixed(2)}%, or a figure that follows from their profit for the year`],
        `Capital employed: ${money(eq)} + ${money(loan)} = ${money(eq + loan)}. ${money(p)} ÷ ${money(eq + loan)} × 100 = ${two((p / (eq + loan)) * 100).toFixed(2)}%.`, [{ id: "m", label: "Capital employed ($):", answer: amount(eq + loan), marks: 1 }]), `x/${eq + loan}*100`, "b/m")
    ]
  };
});

// --- AR2: liquidity ----------------------------------------------------------------------------------------------------------

const toOne = (value: number): NumberSpec => ({ type: "number", value: two(value), toOne: true, accuracy: { kind: "dp", dp: 2 } });
function liquid(id: string, name: string, top: number, bottom: number, errors: Array<[number, string]>, steps: Array<{ id: string; label: string; answer: NumberSpec; marks: number }>, scheme: string[], explanation: string): QuestionPart {
  const part = work(id, `Calculate the ${name}. Give your answer as x : 1, to 2 decimal places.`, { label: `${E(name === ACID ? "liquid ratio" : name)}:`, value: two(top / bottom), answer: toOne(top / bottom) }, steps.length ? 2 : 1, scheme, `${NOTE(name)} ${explanation}`, steps);
  const seen = new Set([two(top / bottom)]);
  const known = [[two(bottom / top), "Divide by the current liabilities, not the other way round."] as [number, string], ...errors].filter(([v]) => !seen.has(v) && seen.add(v));
  part.boxes[part.boxes.length - 1].commonErrors = known.map(([v, feedback]) => ({ match: toOne(v), feedback }));
  return part;
}
const UP = "Rises";
const DOWN = "Falls";
const SAME = "Stays the same";
/** Effect on a current ratio above 1 : 1. */
const MOVES: Array<[string, string]> = [
  ["A credit supplier is paid by bank transfer", UP], ["The owner pays personal savings into the bank account", UP], ["A bank loan for five years is received", UP], ["Goods are sold on credit for more than they cost", UP], ["An old delivery van is sold for cash", UP],
  ["Inventory is bought on credit", DOWN], ["A machine is bought and paid for by bank transfer", DOWN], ["The owner takes cash for personal use", DOWN], ["Wages are paid from the bank account", DOWN], ["Damaged inventory is thrown away", DOWN],
  ["A credit customer pays by bank transfer", SAME], ["Inventory is bought and paid for by bank transfer", SAME], ["Cash is paid into the bank account", SAME]
];
const MOVES_NOTE = "The ratio rises when current assets rise, or when current assets and current liabilities fall by the same amount (the ratio is above 1 : 1). It falls when current assets fall, or when both rise by the same amount. It stays the same when one current asset replaces another.";

export const ar2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  const inventory = step(rng, 5200, 19800, 10);
  const receivables = step(rng, 3800, 12800, 10);
  const bank = step(rng, 700, 6400, 10);
  const quick = receivables + bank;
  const ca = inventory + quick;
  const cl = Math.round((ca * 10) / rng.int(13, 26)) * 10 / 10;
  const owed = Math.round(step(rng, 100, 700, 10));
  const liabilities = Math.round(cl / 10) * 10;
  const payables = liabilities - owed;
  const curErr: Array<[number, string]> = [[two(quick / liabilities), "The current ratio includes inventory."]];
  const acidErr: Array<[number, string]> = [[two(ca / liabilities), "Take the inventory off the current assets first."], [two(inventory / liabilities), "Use the current assets without the inventory."]];
  if (d === "easy") {
    return {
      stem: `${base} These figures are for ${day(end)}:\nCurrent assets: ${money(ca)}, including inventory of ${money(inventory)}\nCurrent liabilities: ${money(liabilities)}`,
      parts: [
        formulaAsk("a", rng, rng.pick([CUR, ACID]), [CUR, ACID, "current liabilities ÷ current assets", "inventory ÷ current liabilities", "current assets less current liabilities"]),
        liquid("b", CUR, ca, liabilities, curErr, [], [`B1 ${two(ca / liabilities).toFixed(2)} : 1`], `${money(ca)} ÷ ${money(liabilities)} = ${two(ca / liabilities).toFixed(2)}, so ${two(ca / liabilities).toFixed(2)} : 1.`),
        liquid("c", ACID, quick, liabilities, acidErr, [{ id: "m", label: "Current assets without inventory ($):", answer: amount(quick), marks: 1 }], [`M1 ${money(ca)} − ${money(inventory)} = ${money(quick)}`, `A1 ${two(quick / liabilities).toFixed(2)} : 1`], `${money(quick)} ÷ ${money(liabilities)} = ${two(quick / liabilities).toFixed(2)}, so ${two(quick / liabilities).toFixed(2)} : 1.`)
      ]
    };
  }
  const machine = step(rng, 12000, 48000, 500);
  const loan = step(rng, 5000, 20000, 1000);
  const facts = rng.shuffle([`Machinery: ${money(machine)}`, `Inventory: ${money(inventory)}`, `Trade receivables: ${money(receivables)}`, `Bank: ${money(bank)}`, `Trade payables: ${money(payables)}`, `Other payables: ${money(owed)}`, `Bank loan, to be repaid in five years: ${money(loan)}`]);
  const parts = [
    liquid("a", CUR, ca, liabilities, [...curErr, [two((ca + machine) / liabilities), "Machinery is a non-current asset. Leave it out."], [two(ca / (liabilities + loan)), "The loan is a non-current liability. Leave it out."], [two(ca / payables), "Include other payables in the current liabilities."]],
      [{ id: "m", label: "Total current assets ($):", answer: amount(ca), marks: 1 }], [`M1 current assets: ${money(ca)}`, `A1 ${two(ca / liabilities).toFixed(2)} : 1`], `Current assets: ${money(ca)}. Current liabilities: ${money(payables)} + ${money(owed)} = ${money(liabilities)}. ${money(ca)} ÷ ${money(liabilities)} = ${two(ca / liabilities).toFixed(2)}, so ${two(ca / liabilities).toFixed(2)} : 1.`),
    liquid("b", ACID, quick, liabilities, [...acidErr, [two(quick / (liabilities + loan)), "The loan is a non-current liability. Leave it out."]],
      [{ id: "m", label: "Current assets without inventory ($):", answer: amount(quick), marks: 1 }], [`M1 ${money(quick)}`, `A1 ${two(quick / liabilities).toFixed(2)} : 1`], `${money(ca)} − ${money(inventory)} = ${money(quick)}. ${money(quick)} ÷ ${money(liabilities)} = ${two(quick / liabilities).toFixed(2)}, so ${two(quick / liabilities).toFixed(2)} : 1.`)
  ];
  const stem = `${base} These balances were in the books on ${day(end)}:\n${facts.join("\n")}`;
  if (d === "medium") return { stem, parts };
  const rows = rng.shuffle([...some(rng, MOVES.filter((m) => m[1] === UP), 2), ...some(rng, MOVES.filter((m) => m[1] === DOWN), 1), ...some(rng, MOVES.filter((m) => m[1] === SAME), 1)]);
  return { stem, parts: [...parts, tickOne("c", "", "Tick to show the effect of each event on the current ratio.", [UP, DOWN, SAME], rows, 4, MOVES_NOTE)] };
});

// --- AR3: what the ratios say ----------------------------------------------------------------------------------------------------

type Story = { ratio: string; from: () => string; name: string; worse: string; stem: string; reason: string; wrong: Array<[string, string]>; why: Point[]; fix: Point[]; note: string };
export const gpWhy: Point[] = [
  P("cost", "The goods cost more to buy, while selling prices stayed the same", [
    ["cost of goods|cost of the goods|cost of sales|cost of inventory|cost of purchases|cost of buying|purchase price*|buying price*|supplier*|price* of goods|inventory cost*|goods cost|purchases cost", "rose|risen|rise|rising|higher|increas*|more expensive|went up|gone up|cost more|raised"], ["bought|buying|buy|paying", "higher price*|more expensive|more for"]
  ], [["cost* fell|cost* less|cheaper|lower cost*|cost* decreas*|cost* have fallen|cost* went down"]]),
  P("price", "Selling prices were cut", [["selling price*|price*|sold", "cut|lower*|reduc*|fell|fallen|drop*|decreas*|sale|cheaper|discount*|less|low"]], [["purchase price*|buying price*|supplier*", "cut|lower*|reduc*|fell|fallen|drop*|decreas*"], ["selling price* rose|selling price* increas*|raised selling price*|raised its selling price*|higher selling price*|raised prices|increased prices"]])
];
export const gpFix: Point[] = [
  P("raise", "Raise selling prices", [["rais*|increas*|higher|put up|charge more", "selling price*|price*"], ["charge more|charge customers more"]], [["purchase price*|buying price*|supplier*", "rais*|increas*|higher"], ["lower* selling|reduc* selling|cut selling|lower* price|reduc* price|cut price*"]]),
  P("cheaper", "Find a cheaper supplier, or buy goods in bulk to get a discount", [["cheaper|lower|discount*|bulk|less|better price*|negotiat*|reduc*", "supplier*|purchas*|buy*|cost of sales|cost of goods|goods"]], [["cheaper selling|lower selling|more expensive supplier*"], ["less|fewer", "advertising|wages|rent"], ["discount*", "customer*"]])
];
export const ppWhy: Point[] = [P("expenses", "Expenses rose more quickly than revenue", [
  ["expense*|overhead*|wages|rent|running cost*|advertising|insurance|electricity", "rose|risen|rise|rising|higher|increas*|went up|gone up|more|grew"]
], [["expense* fell|lower expense*|expense* decreas*|expense* have fallen|expense* were cut|reduc* expense*"], ["cost of sales rose|cost of sales increas*"], ["rent was received|rent received|rent receivable|more slowly|less than|slower"]])];
export const ppFix: Point[] = [P("cut", "Cut expenses, such as wages, rent or advertising", [
  ["cut*|reduc*|lower*|decreas*|control*|less|cheaper|save*|fewer", "expense*|overhead*|wages|rent|running cost*|advertising|insurance|electricity|staff"]
], [["increas* expense*|more expense*|raise* expense*|higher expense*|more wages|higher wages|more rent|more advertising|more staff|sell* less|less revenue"]])];
export const liqWhy: Point[] = [
  P("spent", "Cash was used to buy non-current assets, or was taken as drawings", [
    ["bought|buy*|purchas*|paid for|spent|spending", "non current asset*|noncurrent asset*|fixed asset*|machine*|equipment|van|vehicle*|building*|premises"], ["drawings|taken by the owner|withdrew|took out|takes out|owner took", "more|high*|increas*|large*|cash|money"], ["repaid|repaying|paid back|paid off", "loan"]
  ], [["sold a machine|sold non current|sold a van|less drawings|fewer drawings|lower drawings|reduced drawings|drawings were lower|drawings fell|drawings were reduced|drawings decreas*"]]),
  P("stock", "Cash was spent on more inventory, which this ratio leaves out", [["inventory|goods|stock", "more|increas*|bought|too much|spent|build up|built up|higher|rose"]], [["less inventory|inventory fell|sold more goods|more goods were sold|sold goods"]]),
  P("owing", "Current liabilities rose, such as trade payables or a bank overdraft", [["current liabilit*|payable*|overdraft|owe*|owed to", "rose|risen|rise|higher|increas*|more|grew|larger|went up|gone up"]], [["non current liabilit*|payable* fell|payable* decreas*|liabilit* fell|liabilit* decreas*|receivable* rose|receivable* increas*|customer* owe*|owed by customer*"]])
];
export const liqFix: Point[] = [
  P("equity", "Pay in more of the owner's money", [["owner*|equity|capital|savings", "invest*|pay* in|put* in|introduc*|add*|more|inject*|new"]], [["take out more|more drawings|withdraw* capital"]]),
  P("loan", "Take a long-term loan", [["loan|borrow*", "long term|longer term|non current|years"]], [["short term|overdraft|repay"]]),
  P("drawings", "Take less money out as drawings", [["drawings|taking money out|take* out|withdraw*", "less|fewer|reduc*|lower*|cut*|limit*|stop*"]], [["more drawings|increas* drawings|higher drawings"]]),
  P("sell", "Sell non-current assets that are not needed", [["sell*|sold", "non current asset*|unused|not needed|machine*|equipment|van|vehicle*|fixed asset*|surplus"]], [["buy* a|purchase*|more inventory"]]),
  P("stock", "Sell more of the inventory for cash", [["sell*|reduc*|clear*", "inventory|goods|stock"]], [["buy more|on credit|more inventory"]])
];

export const ar3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const y = rng.pick([2025, 2026, 2027]);
  const dp = (a: number, b: number) => (rng.int(a * 10, b * 10) / 10).toFixed(1);
  const base = `${owner} owns ${shop}.`;
  if (d === "easy") {
    const make = (name: string, low: () => string, high: () => string): [string, string] => {
      const up = rng.bool();
      const [a, b] = up ? [low(), high()] : [high(), low()];
      return [`${name}: ${a} in ${y - 1}, ${b} in ${y}`, up ? "Better" : "Worse"];
    };
    const rows = rng.shuffle([
      make("Gross profit percentage", () => `${dp(24, 31)}%`, () => `${dp(33, 42)}%`), make("Profit for the year as a percentage of revenue", () => `${dp(6, 10)}%`, () => `${dp(12, 18)}%`),
      make("Return on capital employed", () => `${dp(7, 12)}%`, () => `${dp(14, 22)}%`), make("Liquid (acid test) ratio", () => `0.${rng.int(41, 68)} : 1`, () => `1.${rng.int(0, 2)}${rng.int(1, 9)} : 1`)
    ]);
    return {
      stem: `${base} These ratios are for two years.`,
      parts: [
        tickOne("a", "", `Tick to show whether each ratio is better or worse in ${y} than in ${y - 1}.`, ["Better", "Worse"], rows, 4, "Higher profitability ratios are better: more profit is made from each $100 of revenue or capital. A liquid ratio well below 1 : 1 means the business may be unable to pay its short-term debts."),
        rng.pick([
          () => pickOne("b", "", "What does a gross profit percentage of 35% mean?", "Each $100 of revenue gives $35 of gross profit", [["Each $100 of cost of sales gives $35 of gross profit", "The percentage is of revenue, not of the cost of sales."], ["Each $35 of revenue gives $100 of gross profit", "The two figures are the wrong way round."], ["The gross profit has risen by 35%", "It compares the profit with revenue, not with another year."]], NOTE(GP)),
          () => pickOne("b", "", "What does a return on capital employed of 15% mean?", "Each $100 invested in the business gives $15 of profit", [["Each $100 of revenue gives $15 of profit", "The percentage is of capital employed, not of revenue."], ["The capital has risen by 15%", "It compares the profit with the capital, not with another year."], ["15% of the capital was taken as drawings", "It is about profit, not drawings."]], NOTE(ROCE)),
          () => pickOne("b", "", "What does a current ratio of 2 : 1 mean?", "There is $2 of current assets for each $1 of current liabilities", [["There is $2 of current liabilities for each $1 of current assets", "The two are the wrong way round."], ["The business makes $2 of profit for each $1 spent", "The current ratio is about liquidity, not profit."], ["Customers take two months to pay", "It compares current assets with current liabilities."]], NOTE(CUR))
        ])()
      ]
    };
  }
  const stories: Story[] = [
    {
      ratio: GP, name: "gross profit percentage", from: () => `${dp(36, 43)}% to ${dp(27, 33)}%`, worse: "less profitable", stem: "", why: gpWhy, fix: gpFix, reason: "The cost of the goods rose, but selling prices stayed the same",
      wrong: [["The rent of the shop rose", "Rent is an expense. It is taken off after the gross profit."], ["Fewer goods were sold, at the same prices and costs", "The percentage stays the same if prices and costs do not change."], ["The owner took more drawings", "Drawings do not affect profit."]], note: "Gross profit depends only on selling prices and the cost of the goods sold. It falls as a percentage when goods cost more to buy or are sold for less."
    },
    {
      ratio: PP, name: "profit for the year as a percentage of revenue", from: () => `${dp(15, 19)}% to ${dp(8, 12)}%`, worse: "less profitable", stem: " The gross profit percentage did not change.", why: ppWhy, fix: [...ppFix, ...gpFix], reason: "Expenses rose compared with revenue",
      wrong: [["Suppliers raised the prices of the goods", "The gross profit percentage would have fallen too."], ["The owner took more drawings", "Drawings are not an expense."], ["A new machine was paid for in cash", "The cost of a machine is an asset. Only its depreciation is an expense."]], note: "The gross profit percentage is the same, so the change comes from the expenses."
    },
    {
      ratio: ACID, name: "liquid (acid test) ratio", from: () => `1.${rng.int(12, 48)} : 1 to 0.${rng.int(42, 68)} : 1`, worse: "less liquid", stem: "", why: liqWhy, fix: liqFix, reason: "A new van was bought and paid for from the bank account",
      wrong: [["The owner paid personal savings into the bank", "This would raise the ratio."], ["Goods were sold for cash", "This would raise the ratio."], ["Depreciation was charged on the machinery", "Depreciation does not change current assets or current liabilities."]], note: "The ratio falls when cash is used for non-current assets, drawings or loan repayments, or when more is owed in the short term."
    }
  ];
  const s = rng.pick(stories);
  const stem = `${base} The ${s.name} fell from ${s.from()} between ${y - 1} and ${y}.${s.stem}`;
  if (d === "medium") {
    return {
      stem,
      parts: [
        pickOne("a", "", "What does this change show?", s.ratio === ACID ? "It is harder for the business to pay its short-term debts" : s.ratio === GP ? "Less gross profit is made from each $100 of revenue" : "Less profit is left from each $100 of revenue after all the expenses", s.ratio === ACID
          ? [["The business makes less profit", "This ratio is about liquidity, not profit."], ["It is easier for the business to pay its short-term debts", "There are now fewer liquid assets for each $1 owed."], ["The business has more cash than before", "The ratio has fallen, not risen."]]
          : [["The business has less cash than before", "Profit and cash are different things."], ["More profit is made from each $100 of revenue", "The percentage has fallen, not risen."], ["The revenue must have fallen", "Revenue may have risen while the percentage fell."]], s.note),
        pickOne("b", "", "Which is a likely reason for the change?", s.reason, s.wrong, s.note)
      ]
    };
  }
  return { stem, parts: [explain("a", "", "State one possible reason for this change.", s.why, 1, s.note), explain("b", "", `State one way in which ${owner} could improve this ratio.`, s.fix, 1, s.ratio === ACID ? "More cash has to come in, or stay in, without adding to current liabilities: new equity, a long-term loan, smaller drawings, or selling assets that are not needed." : s.ratio === GP ? "Either sell the goods for more or buy them for less." : "Expenses have to fall compared with revenue, or more gross profit has to be made on each sale.")] };
});

// --- AR4: profitability or liquidity? ---------------------------------------------------------------------------------------------

const PROFIT = "Profitability";
const LIQUID = "Liquidity";
const SORT: Array<[string, string]> = [
  ["How much profit is made from each $100 of revenue", PROFIT], ["The return on the money invested in the business", PROFIT], ["Whether selling prices are high enough to cover the expenses", PROFIT], ["The gross profit percentage", PROFIT], ["Return on capital employed", PROFIT],
  ["Whether suppliers can be paid on time", LIQUID], ["How quickly assets can be turned into cash", LIQUID], ["Current assets compared with current liabilities", LIQUID], ["The current ratio", LIQUID], ["Whether there is enough cash to pay next month's wages", LIQUID]
];
const DIFFERENT = "Profitability is how well the business makes a profit from its revenue and capital. Liquidity is whether it has enough cash, or assets that soon become cash, to pay its debts when they are due.";
/** "profitability is the ability to make a profit": each term tied to its own meaning, since one sentence may hold both, the wrong way round. */
const LINKS = ["is", "means", "shows", "measures", "is about", "refers to", "looks at", "is the ability to", "means the ability to", "shows the ability to", "is a measure of", "is being able to", "is about being able to", "is whether a business can", "is whether the business can", "shows whether a business can", "shows whether the business can", "is how well a business can", "is how easily a business can"];
const means = (term: string, ends: string[]) => LINKS.flatMap((l) => ends.map((e) => `${term} ${l} ${e}`)).join("|");
const MAKE = ["profit", "the profit", "make profit", "make a profit", "make profits", "earn profit", "earn a profit", "earn profits", "generate profit", "generate a profit", "how much profit", "how much profit is made", "making a profit", "making profit"];
const PAY = ["pay its debts", "pay debts", "pay its short term debts", "pay short term debts", "pay its liabilities", "pay its current liabilities", "meet its debts", "meet its short term debts", "meet its current liabilities", "settle its debts", "pay its bills", "pay suppliers", "pay its suppliers", "pay short term liabilities", "pay its short term liabilities", "cover its current liabilities", "having enough cash", "how much cash", "turn assets into cash"];
export const MEANS: Point[] = [
  P("profit", "Profitability is the ability to make a profit from revenue or capital", [[means("profitability", MAKE)]], [[means("profitability", PAY)]]),
  P("liquid", "Liquidity is the ability to pay short-term debts with cash or assets that soon become cash", [[means("liquidity", PAY)]], [[means("liquidity", MAKE)]])
];
export const SHORT: Point[] = [
  P("asset", "The business bought non-current assets, which use cash but are recorded as assets, so profit is the same", [["bought|buy*|purchas*|paid for|spent|spending|invest*", "non current asset*|noncurrent asset*|fixed asset*|machine*|equipment|van|vehicle*|building*|premises"]], [["sold a machine|sold non current|sale of non current"]]),
  P("drawings", "The owner took large drawings, which lower the cash but leave the profit the same", [["drawings|personal use|withdr*", "cash|large*|high*|more|money|took|take*|taken|big|too much|not an expense"]], [["low drawings|less drawings|fewer drawings|small drawings"]]),
  P("credit", "Goods were sold on credit, and the customers still owe the money", [["credit|customer*|receivable*", "not paid|not yet paid|unpaid|late|slow*|owe*|long time|yet to pay|not received|not yet received|increas*|have not"]], [["customers paid early|customers pay early|customers pay quickly"]]),
  P("stock", "More inventory was bought, and it is still unsold", [["inventory|goods|stock", "more|increas*|too much|unsold|not sold|not been sold|not yet sold|large*|high*|build up|built up"]], [["less inventory|inventory fell|fewer goods"]]),
  P("loan", "A loan was repaid, which uses cash but leaves the profit the same", [["loan*", "repa*|paid back|paid off"]], [["took out a loan|received a loan|new loan"]])
];
const SHORT_NOTE = "Profit is revenue less expenses. Cash also goes out on things that are not expenses (non-current assets, drawings, loan repayments) and can be held up in inventory and trade receivables.";

export const ar4 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const base = `${owner} owns ${rng.pick(SHOPS)}`;
  const sort = (id: string, n: number) => tickOne(id, "", "Tick to show whether each one is about profitability or liquidity.", [PROFIT, LIQUID], rng.shuffle([...some(rng, SORT.filter((x) => x[1] === PROFIT), n / 2), ...some(rng, SORT.filter((x) => x[1] === LIQUID), n / 2)]), n, DIFFERENT);
  if (d === "easy") return { stem: `${base} and is studying how the business has done.`, parts: [sort("a", 6)] };
  if (d === "medium") return { stem: `${base} and is studying how the business has done.`, parts: [sort("a", 4), explain("b", "", "Explain the difference between profitability and liquidity.", MEANS, 2, DIFFERENT)] };
  const profit = step(rng, 12000, 46000, 100);
  const over = step(rng, 400, 4800, 10);
  return {
    stem: `${base}. The business made a profit for the year of ${money(profit)}, but its bank account is overdrawn by ${money(over)}.`,
    parts: [
      explain("a", "", "Explain two reasons why a business can make a profit but be short of cash.", SHORT, 2, SHORT_NOTE),
      rng.pick([
        () => pickOne("b", "", `Which ratio would best show whether ${owner} can pay the short-term debts of the business?`, "Liquid (acid test) ratio", rng.shuffle<[string, string]>([["Gross profit percentage", "This is about profit, not cash."], ["Return on capital employed", "This is about profit, not cash."], ["Profit for the year as a percentage of revenue", "This is about profit, not cash."]]), NOTE(ACID)),
        () => pickOne("b", "", "Why is inventory left out of the liquid (acid test) ratio?", "It is the current asset that takes longest to turn into cash", rng.shuffle<[string, string]>([["It is a non-current asset", "Inventory is a current asset."], ["It has no value until it is sold", "It has a value, but it must first be sold and then paid for."], ["It belongs to the suppliers", "It belongs to the business."]]), `${NOTE(ACID)} Inventory must be sold, and the customer must pay, before it becomes cash.`),
        () => pickOne("b", "", "Which step would bring in cash quickly without lowering the profit?", "Collecting money owed by credit customers", rng.shuffle<[string, string]>([["Charging less depreciation", "Depreciation moves no cash."], ["Selling goods for less than they cost", "This would lower the profit."], ["Buying more inventory", "This uses cash or adds to trade payables."]]), "Money owed by customers has already been counted as revenue, so collecting it adds cash and does not change the profit.")
      ])()
    ]
  };
});
