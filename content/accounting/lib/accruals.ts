// Other receivables and other payables (spec 2R, 2S): amounts owing and paid in advance at the year end.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, day, explain, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, stated, step, tickOne, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { account, type Item } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const REC = "Other receivables";
const PAY = "Other payables";
const NOTE = "Other receivables are current assets: expenses paid in advance, and income earned but not yet received. Other payables are current liabilities: expenses still owed, and income received in advance.";
const MATCH = "Income and expenses belong to the year in which they are earned or used, whenever the money is paid (the accruals or matching concept).";
const OWED = ["rent", "insurance", "electricity", "wages", "rates", "advertising", "motor expenses"];
/** Expenses that are often paid before they are used. */
const EARLY = ["rent", "insurance", "rates", "advertising"];
const E = (n: string) => n[0].toUpperCase() + n.slice(1);

// --- OR1: classify ------------------------------------------------------------------------------------------------

const OWING: Array<[string, string]> = [["Wages for the last week of the year, not yet paid", PAY], ["An electricity bill for the last month, not yet paid", PAY], ["Interest on a loan, still owed", PAY], ["A telephone bill for this year, due to be paid next year", PAY], ["Rent for the last month of the year, still owed", PAY]];
const AHEAD: Array<[string, string]> = [["Insurance paid for the first three months of next year", REC], ["Rent paid for next month", REC], ["Rates paid in advance", REC], ["Advertising paid for, to appear next year", REC], ["A website fee paid for part of next year", REC]];
const INCOME: Array<[string, string]> = [["Rent received from a tenant for next year", PAY], ["Commission earned this year but not yet received", REC], ["Rent due from a tenant for this year, not yet received", REC], ["Fees received in advance for work to be done next year", PAY]];
const WHY: Point[] = [
  P("match", "To match income and expenses to the year they belong to (the accruals or matching concept)", [
    ["match*|accruals concept|accruals"], ["expens*|income|cost*|revenue", "same year|same period|year they belong*|period they belong*|year in which|right year|correct year|correct period|right period|relate*|relevant year|relevant period|belong*"]
  ], [["next year's expens*|when they are paid|when paid|when the money is paid"]]),
  P("profit", "Otherwise the profit for the year would be overstated or understated", [
    [`${stated(["profit", "profits"], "over")}|${stated(["profit", "profits"], "under")}|profit is not overstated|profit is not understated|correct profit|accurate profit|true profit|right profit|profit is correct|profit is accurate|profit would be wrong|profit is wrong|profit for the year would be wrong`]
  ], [["so that the profit is higher|to increase|make the profit higher"]]),
  P("assets", "So that current assets and current liabilities are shown correctly in the statement of financial position", [["assets|liabilities|statement of financial position", "correct*|accurate*|right|true|wrong|incorrect*|overstate*|understate*"]])
];

export const or1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const stem = `${owner} owns ${shop}. These items are found at the end of the financial year.`;
  if (d === "easy") {
    const rows = rng.shuffle([...some(rng, OWING, rng.pick([2, 3])), ...some(rng, AHEAD, 3)]).slice(0, 5);
    const ahead = rng.bool();
    return {
      stem,
      parts: [
        tickOne("a", "", "Tick to show whether each item is an other receivable or an other payable.", [REC, PAY], rows, 5, NOTE),
        pickOne("b", "", `Where do ${ahead ? "other receivables" : "other payables"} appear in the statement of financial position?`, ahead ? "Current assets" : "Current liabilities", [
          [ahead ? "Current liabilities" : "Current assets", ahead ? "An expense paid in advance is owed to the business in goods or services, so it is an asset." : "An expense not yet paid is owed by the business, so it is a liability."], ["Non-current assets", "Non-current assets are kept to be used for several years."], ["Non-current liabilities", "Non-current liabilities are owed after more than a year."]
        ], NOTE)
      ]
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle([...some(rng, OWING, 2), ...some(rng, AHEAD, 2), ...some(rng, INCOME, 2)]);
    return { stem, parts: [tickOne("a", "", "Tick to show whether each item is an other receivable or an other payable.", [REC, PAY], rows, 6, `${NOTE} Income received in advance is a payable, because the business still owes the service.`)] };
  }
  const m = step(rng, 80, 900, 20);
  const owing = rng.bool();
  const n = rng.pick(owing ? OWED : EARLY);
  return {
    stem: `${owner} owns ${shop}. At the end of the financial year ${owing ? `${money(m)} is still owed for ${n}` : `${money(m)} of next year's ${n} has been paid in advance`}, but no adjustment has been made for it.`,
    parts: [
      tickOne("a", "", "Tick to show the effect of leaving out the adjustment.", ["Overstated", "Understated", "Not affected"], rng.shuffle([
        ["Profit for the year", owing ? "Overstated" : "Understated"], [owing ? "Current liabilities" : "Current assets", "Understated"], [`${E(n)} in the income statement`, owing ? "Understated" : "Overstated"], ["Revenue", "Not affected"]
      ] as Array<[string, string]>), 4, owing ? "An expense of this year is missing, so expenses are too low and the profit is too high. The amount owed is missing from current liabilities." : "Part of next year's expense has been charged to this year, so expenses are too high and the profit is too low. The amount paid in advance is missing from current assets."),
      explain("b", "", "At the end of the year, expenses are adjusted for amounts owed and amounts paid in advance. State one reason why.", WHY, 1, MATCH)
    ]
  };
});

// --- OR2: the figure for the income statement --------------------------------------------------------------------------

export const or2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const paid = step(rng, 1800, 9600, 20);
  const x = step(rng, 80, 680, 10);
  let y = step(rng, 80, 680, 10);
  if (y === x) y += 50;
  const stem = `${owner} owns ${rng.pick(SHOPS)}. The financial year ends on ${day(end)}.`;
  if (d === "easy") {
    const owing = rng.bool();
    const n = rng.pick(owing ? OWED : EARLY);
    const right = owing ? paid + x : paid - x;
    return {
      stem: `${stem} During the year ${money(paid)} was paid for ${n}. On ${day(end)} ${owing ? `${money(x)} was still owed` : `${money(x)} of this was paid in advance for next year`}.`,
      parts: [
        work("a", `Calculate the ${n} expense for the income statement.`, { label: `${E(n)} ($):`, value: right, errors: [[owing ? paid - x : paid + x, owing ? "The amount owed is an expense of this year, so add it." : "The amount paid in advance belongs to next year, so take it off."], [paid, "Adjust for the amount at the end of the year."]] }, 1, [`B1 ${money(right)}`], `${money(paid)} ${owing ? "+" : "−"} ${money(x)} = ${money(right)}. ${MATCH}`),
        pickOne("b", "", `How is the ${money(x)} shown in the statement of financial position?`, owing ? PAY : REC, [[owing ? REC : PAY, NOTE], ["Trade payables", "Trade payables are owed for goods bought for resale."], ["Cash and cash equivalents", "This is money in the bank or in hand."]], NOTE)
      ]
    };
  }
  if (d === "medium") {
    const income = rng.bool();
    const kind = rng.int(0, 3);
    // before: owing or in advance at the start; after: at the end
    const [startOwing, endOwing] = [kind < 2, kind % 2 === 0];
    const right = paid + (startOwing ? -x : x) + (endOwing ? y : -y);
    const n = rng.pick(startOwing && endOwing ? OWED : EARLY);
    const what = income ? "rent receivable" : `${n} expense`;
    const say = (owes: boolean, m: number) => (income ? (owes ? `the tenant owed ${money(m)}` : `the tenant had paid ${money(m)} in advance`) : owes ? `${money(m)} was owed for ${n}` : `${money(m)} of ${n} had been paid in advance`);
    return {
      stem: `${stem} ${income ? `Part of the building is rented to a tenant, who paid ${money(paid)} in the year.` : `During the year ${money(paid)} was paid for ${n}.`}\nOn ${day(start)} ${say(startOwing, x)}.\nOn ${day(end)} ${say(endOwing, y)}.`,
      parts: [
        work("a", `Calculate the ${what} for the income statement.`, {
          label: `${E(what)} ($):`, value: right,
          errors: [[paid + (endOwing ? y : -y), "Adjust for the amount at the start of the year too."], [paid + (startOwing ? -x : x), "Adjust for the amount at the end of the year too."], [paid + (startOwing ? x : -x) + (endOwing ? -y : y), "Both adjustments have been made the wrong way round."], [paid + (startOwing ? x : -x) + (endOwing ? y : -y), "Check the adjustment for the start of the year."], [paid, "Adjust for the amounts at the start and at the end of the year."]]
        }, 3, [`M1 after the adjustment for ${day(start, false)}: ${money(paid + (startOwing ? -x : x))}`, `A2 ${money(right)}`],
          `${startOwing ? `The ${money(x)} owed at the start was for last year: take it off.` : `The ${money(x)} paid in advance last year is for this year: add it.`} ${endOwing ? `The ${money(y)} owed at the end is for this year: add it.` : `The ${money(y)} paid in advance is for next year: take it off.`} ${money(paid)} ${startOwing ? "−" : "+"} ${money(x)} ${endOwing ? "+" : "−"} ${money(y)} = ${money(right)}.`,
          [{ id: "m", label: `After the adjustment for ${day(start, false)} ($):`, answer: amount(paid + (startOwing ? -x : x)), marks: 1 }])
      ]
    };
  }
  // a 12-month payment every year that runs over the year end
  const thing = rng.pick(["insurance", "a software licence", "a maintenance contract", "a website service"]);
  const [ey, em] = end.split("-").map(Number);
  const months = rng.int(3, 9); // months of this year after the new payment starts
  const from = ((em - months + 12) % 12) + 1;
  const on = iso(from > em ? ey - 1 : ey, from, 1);
  const before = 12 * step(rng, 60, 300, 5);
  const after = before + 12 * step(rng, 5, 30, 5);
  const oldPart = cents((before / 12) * (12 - months));
  const newPart = cents((after / 12) * months);
  const T = thing.replace(/^a /, "the ");
  return {
    stem: `${stem} ${E(thing)} is paid once a year, on ${day(on, false)}, for the 12 months that follow. The last two payments were:\n${day(`${Number(on.slice(0, 4)) - 1}${on.slice(4)}`)}: ${money(before)}\n${day(on)}: ${money(after)}`,
    parts: [
      work("a", `Calculate the expense of ${T} for the year ended ${day(end)}.`, { label: "Expense ($):", value: oldPart + newPart, errors: [[after, "This payment covers part of next year, and the start of this year was covered by the payment before."], [cents((after / 12) * (12 - months) + (before / 12) * months), `The new payment covers only the ${months} months from ${MONTHS[from - 1]} to ${MONTHS[em - 1]}.`], [newPart, `Add the first ${12 - months} months of the year, covered by the earlier payment.`]] }, 3,
        [`M1 ${12 - months} months at the old price: ${money(oldPart)}`, `M1 ${months} months at the new price: ${money(newPart)}`, `A1 ${money(oldPart + newPart)}`],
        `The year has ${12 - months} months covered by the first payment and ${months} by the second. ${money(before)} × ${12 - months}/12 = ${money(oldPart)}. ${money(after)} × ${months}/12 = ${money(newPart)}. Together: ${money(oldPart + newPart)}.`,
        [{ id: "m", label: `First ${12 - months} months ($):`, answer: amount(oldPart), marks: 1 }, { id: "n", label: `Last ${months} months ($):`, answer: amount(newPart), marks: 1 }]),
      work("b", `Calculate the amount paid in advance on ${day(end)}.`, { label: "In advance ($):", value: after - newPart, errors: [[newPart, "This part was used before the end of the year."]] }, 1, [`B1 ${money(after)} × ${12 - months}/12 = ${money(after - newPart)}`], `${12 - months} months of the second payment are for next year: ${money(after)} × ${12 - months}/12 = ${money(after - newPart)}.`),
      pickOne("c", "", "How is this amount shown in the statement of financial position?", "Other receivables, in current assets", [["Other payables, in current liabilities", NOTE], ["Trade receivables, in current assets", "Trade receivables are owed by customers for goods sold on credit."], ["It is not shown", "It is money paid for something not yet used, so it is an asset."]], NOTE)
    ]
  };
});

// --- OR3: the accounts ---------------------------------------------------------------------------------------------------

const BD = ["Other receivables", "Other payables", "Other receivables b/d", "Other payables b/d", "Balance"];
const CD = ["Other receivables", "Other payables", "Other receivables c/d", "Other payables c/d", "Balance"];

export const or3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const [y, m] = start.split("-").map(Number);
  const at = (k: number, x: number) => iso(m + k > 12 ? y + 1 : y, ((m + k - 1) % 12) + 1, x);
  const income = d === "medium" && rng.bool();
  const both = d === "hard";
  const [p1, p2] = [step(rng, 900, 4200, 20), step(rng, 900, 4200, 20)];
  const [on1, on2] = [at(rng.int(1, 4), rng.int(3, 26)), at(rng.int(6, 10), rng.int(3, 26))];
  const a = step(rng, 80, 560, 10);
  let b = step(rng, 80, 560, 10);
  if (a === b) b += 40;
  const [c, e] = [step(rng, 80, 560, 10), step(rng, 80, 560, 10)];
  // an amount owing on an expense (or paid in advance by a tenant) is a credit balance
  const side = (owing: boolean) => (owing !== income ? "cr" : "dr") as "dr" | "cr";
  const [startOwing, endOwing] = [rng.bool(), rng.bool()];
  const n = both ? "rent and rates" : income ? "rent receivable" : rng.pick(endOwing && (startOwing || d === "easy") ? ["insurance", "electricity", "advertising", "motor expenses"] : ["insurance", "advertising"]);
  const say = (owing: boolean, x: number) => (income ? (owing ? `the tenant owed ${money(x)}` : `the tenant had paid ${money(x)} in advance`) : owing ? `${money(x)} was owed for ${n}` : `${money(x)} of ${n} had been paid in advance`);
  const dr: Item[] = [];
  const cr: Item[] = [];
  const put = (s: "dr" | "cr", item: Item) => (s === "dr" ? dr : cr).push(item);
  const facts: string[] = [];
  const closing: Array<{ amount: number; side: "dr" | "cr"; accept: string[] }> = [];
  const T = both ? "Rent and rates" : E(n);
  if (both) {
    put("cr", { id: "open1", label: "Balance b/d", amount: a, date: start, accept: [...BD, "Rent", "Rent owing", "Rent b/d"] });
    put("dr", { id: "open2", label: "Balance b/d", amount: b, date: start, accept: [...BD, "Rates", "Rates in advance", "Rates b/d"] });
    facts.push(`${day(start)}: ${money(a)} was owed for rent, and ${money(b)} of rates had been paid in advance.`);
    closing.push({ amount: c, side: "cr", accept: [...CD, "Rent", "Rent owing", "Rent c/d"] }, { amount: e, side: "dr", accept: [...CD, "Rates", "Rates in advance", "Rates c/d"] });
  } else {
    if (d === "medium") {
      put(side(startOwing), { id: "open1", label: "Balance b/d", amount: a, date: start, accept: BD });
      facts.push(`${day(start)}: ${E(say(startOwing, a))}.`);
    }
    closing.push({ amount: c, side: side(endOwing), accept: CD });
  }
  const pay = income ? "cr" : "dr";
  put(pay, { id: "p1", label: "Bank", amount: p1, date: on1 });
  put(pay, { id: "p2", label: "Bank", amount: p2, date: on2 });
  facts.push(income ? `${day(on1)}: Received ${money(p1)} from the tenant by bank transfer.` : `${day(on1)}: Paid ${money(p1)} for ${both ? "rent" : n} by cheque.`);
  facts.push(income ? `${day(on2)}: Received ${money(p2)} from the tenant by bank transfer.` : `${day(on2)}: Paid ${money(p2)} for ${both ? "rates" : n} by cheque.`);
  facts.push(both ? `${day(end)}: ${money(c)} was owed for rent, and ${money(e)} of rates had been paid in advance.` : `${day(end)}: ${E(say(endOwing, c))}.`);
  const opening = both ? b - a : d === "medium" ? (side(startOwing) === "dr" ? a : -a) : 0;
  const ending = both ? e - c : side(endOwing) === "dr" ? c : -c;
  const transfer = Math.abs(cents(opening + (income ? -1 : 1) * (p1 + p2) - ending));
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}.${income ? " Part of the building is rented to a tenant." : ""} The financial year ends on ${day(end)}. These are the details for ${n}:\n${facts.join("\n")}`,
    parts: [
      account("a", `Prepare the ledger account for ${n}, for the year ended ${day(end)}, including the transfer to the income statement. Bring down the balance${both ? "s" : ""} on ${day(nextDay(end))}.`, {
        title: `${T} Account`, dr, cr, close: { side: income ? "dr" : "cr", label: "Income statement", date: end }, carry: { on: end, next: nextDay(end), given: closing }, dates: "any", dateMark: true
      }, `${income ? "Rent receivable is income: money received is a credit." : "Payments are debits."} An amount ${income ? "owed by the tenant is an asset, so it is brought down as a debit; one received in advance is a liability, brought down as a credit" : "owing is a liability, so it is brought down as a credit; one paid in advance is an asset, brought down as a debit"}. ${both ? "The two balances are kept apart: one is a liability and the other an asset. " : ""}The transfer makes the account balance: ${money(transfer)}, the ${income ? "income" : "expense"} of the year. ${MATCH}`)
    ]
  };
});

export { WHY as ACCRUAL_WHY };
