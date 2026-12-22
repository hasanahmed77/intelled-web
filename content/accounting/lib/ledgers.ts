// Ledgers and double entry (spec 2H, 2I): which ledger, debit and credit, personal and nominal accounts.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { cents, day, daysIn, explain, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, step, tickOne, type Pattern, type Point } from "./common";
import { EASY, HARD, MEDIUM, nameAccounts, pickEntry, tell } from "./entries";
import { account, closing, event, type Item } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

// --- LA1: which ledger? ------------------------------------------------------------------------------------

const NOM = "Nominal ledger";
const REC = "Receivables ledger";
const PAY = "Payables ledger";
const LEDGERS = [NOM, REC, PAY];
const LEDGER_USE: Record<string, string> = {
  [NOM]: "The nominal ledger holds every account that is not a customer's or supplier's own account: assets, income, expenses, loans and equity.",
  [REC]: "The receivables ledger holds an account for each credit customer.",
  [PAY]: "The payables ledger holds an account for each credit supplier."
};
const LEDGER_NOTE = Object.values(LEDGER_USE).join("\n");
const NOMINAL = ["Sales account", "Purchases account", "Rent account", "Bank loan account", "Motor vehicles account", "Wages account", "Equity account", "Discount allowed account", "Discount received account", "Returns inwards account", "Returns outwards account", "Irrecoverable debts account", "Drawings account"];
/** Which ledger holds the account that is debited, and the one that is credited. */
const TOUCH: Array<[string, string, string]> = [
  ["Sold goods on credit to {p}", REC, NOM], ["Bought goods on credit from {p}", NOM, PAY], ["{p}, a credit customer, returned goods", NOM, REC], ["Returned goods to {p}, a credit supplier", PAY, NOM],
  ["Allowed {p}, a credit customer, a cash discount", NOM, REC], ["Received a cash discount from {p}, a credit supplier", PAY, NOM], ["Wrote off the debt of {p}, a credit customer", NOM, REC],
  ["Bought machinery on credit from {p}", NOM, PAY], ["Charged {p}, a credit customer, interest on an overdue account", REC, NOM], ["The owner took goods for personal use", NOM, NOM]
];

export const la1 = ask((rng, d) => {
  const [owner, ...people] = some(rng, PEOPLE, 8);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const one = rng.pick([[rng.pick(NOMINAL), NOM], [`Account of ${people[0]}, a credit customer`, REC], [`Account of ${people[1]}, a credit supplier`, PAY]]);
    const other = rng.pick(LEDGERS.filter((l) => l !== one[1]));
    const holds: Record<string, string> = { [NOM]: "Accounts for assets, income, expenses and equity", [REC]: "An account for each credit customer", [PAY]: "An account for each credit supplier" };
    const book = "All receipts and payments of money";
    return {
      stem: `${owner} owns ${shop} and keeps a nominal ledger, a receivables ledger and a payables ledger.`,
      parts: [
        pickOne("a", "", `In which ledger is this account kept?\n${one[0]}`, one[1], LEDGERS.filter((l) => l !== one[1]).map((l): [string, string] => [l, LEDGER_USE[l]]), LEDGER_USE[one[1]]),
        pickOne("b", "", `What is kept in the ${other.toLowerCase()}?`, holds[other], [...LEDGERS.filter((l) => l !== other).map((l): [string, string] => [holds[l], `That is the ${l.toLowerCase()}.`]), [book, "That is the cash book."]], LEDGER_USE[other])
      ]
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle([...some(rng, NOMINAL, 3).map((n): [string, string] => [n, NOM]), ...people.slice(0, 2).map((p): [string, string] => [`Account of ${p}, who buys from ${owner} on credit`, REC]), [`Account of ${people[2]}, who sells to ${owner} on credit`, PAY] as [string, string]]);
    return { stem: `${owner} owns ${shop} and keeps three ledgers.`, parts: [tickOne("a", "", "Tick to show the ledger in which each account is kept.", LEDGERS, rows, 6, LEDGER_NOTE)] };
  }
  const four = some(rng, TOUCH, 4).map(([t, x, y], i) => ({ t: t.replace("{p}", people[i]), x, y }));
  return {
    stem: `${owner} owns ${shop} and keeps a nominal ledger, a receivables ledger and a payables ledger. The cash book is kept separately.`,
    parts: [
      tickOne("a", "", "Tick to show the ledger that holds the account to be debited.", LEDGERS, four.map((f): [string, string] => [f.t, f.x]), 4, `Decide which account is debited, then where it is kept.\n${LEDGER_NOTE}`),
      pickOne("b", "", `${four[0].t}. Which ledger holds the account to be credited?`, four[0].y, LEDGERS.filter((l) => l !== four[0].y).map((l): [string, string] => [l, LEDGER_USE[l]]), LEDGER_USE[four[0].y])
    ]
  };
});

// --- LA2: double entry --------------------------------------------------------------------------------------

const IN_CREDIT: Point[] = [
  { id: "overpaid", text: "The customer paid too much", accept: [["overpa*|over paid|over payment|paid too much|paid more than|pays more than|paid twice|pays too much"]], reject: [["underpa*|the business paid too much|paid too little"]] },
  { id: "returned", text: "The customer returned goods, or was given a credit note, after paying for them", accept: [["return*|credit note|allowance", "after|already|paid|had paid|once"]], reject: [["before pay*|before the customer paid|supplier"]] },
  { id: "advance", text: "The customer paid in advance for goods", accept: [["advance|deposit|prepaid|prepay*|before receiv*|before the goods|up front|upfront"]], reject: [["the business paid in advance|supplier"]] }
];

export const la2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const [a, b] = tell(rng, some(rng, EASY, 2), owner);
    return { stem: `${owner} owns ${shop}.`, parts: [pickEntry("a", rng, a), pickEntry("b", rng, b)] };
  }
  if (d === "medium") {
    const list = tell(rng, rng.shuffle([rng.pick(EASY), ...some(rng, MEDIUM, 2)]), owner);
    return { stem: `${owner} owns ${shop}.`, parts: [nameAccounts("a", "For each transaction, name the account to be debited and the account to be credited.", list)] };
  }
  const list = tell(rng, rng.shuffle([rng.pick(HARD), rng.pick(MEDIUM)]), owner);
  return {
    stem: `${owner} owns ${shop}.`,
    parts: [
      nameAccounts("a", "For each transaction, name the account to be debited and the account to be credited.", list),
      explain("b", "", "The account of a credit customer has a credit balance. State one reason for this.", IN_CREDIT, 1, "A customer's account normally has a debit balance, because the customer owes money. A credit balance means that the business owes the customer: the customer paid too much, paid in advance, or returned goods after paying.")
    ]
  };
});

// --- LA3: a customer's or supplier's account ------------------------------------------------------------------

type Move = { text: string; sale?: Item; pay?: Item[] };

export const la3 = ask((rng, d) => {
  const [owner, who, extra] = some(rng, PEOPLE, 3);
  const customer = rng.bool();
  const month = rng.int(1, 12);
  const end = iso(2026, month, daysIn(month, 2026));
  const trade = rng.pick([10, 20, 25]);
  const cash = rng.pick([2, 4, 5]);
  const open = step(rng, 200, 1600, 50);
  const l1 = step(rng, 400, 2400, 40);
  const l2 = step(rng, 300, 1800, 40);
  const lr = step(rng, 40, 160, 20);
  const net = (x: number) => (d === "easy" ? x : cents((x * (100 - trade)) / 100));
  const price = (x: number) => (d === "easy" ? money(x) : `list price ${money(x)}`);
  const goods = customer ? "Sales" : "Purchases";
  const back = customer ? "Returns inwards" : "Returns outwards";
  const disc = customer ? "Discount allowed" : "Discount received";
  const sold = (x: number): Move => ({ text: customer ? `Sold goods on credit to ${who}, ${price(x)}` : `Bought goods on credit from ${who}, ${price(x)}`, sale: { label: goods, amount: net(x) } });
  const returned: Move = { text: customer ? `${who} returned goods, ${price(lr)}` : `Returned goods to ${who}, ${price(lr)}`, pay: [{ label: back, amount: net(lr) }] };
  const off = cents((open * cash) / 100);
  const settle: Move = d === "easy"
    ? { text: customer ? `${who} paid the balance owed on ${day(iso(2026, month, 1), false)} by cheque` : `Paid ${who} the balance owed on ${day(iso(2026, month, 1), false)} by cheque`, pay: [{ label: "Bank", amount: open }] }
    : { text: `${customer ? `${who} paid` : `Paid ${who}`} the balance owed on ${day(iso(2026, month, 1), false)} by bank transfer, less a cash discount of ${cash}%`, pay: [{ label: "Bank", amount: cents(open - off) }, { label: disc, amount: off }] };
  const part = step(rng, 60, 240, 10);
  const bounced = step(rng, 100, 480, 20);
  const interest = step(rng, 10, 60, 5);
  const inCash: Move = { text: customer ? `${who} paid ${money(part)} in cash` : `Paid ${who} ${money(part)} in cash`, pay: [{ label: "Cash", amount: part }] };
  const special: Move = customer
    ? { text: `The bank returned a cheque for ${money(bounced)}, received from ${who} last month, as dishonoured`, sale: { label: "Bank", amount: bounced } }
    : { text: `${who} charged interest of ${money(interest)} on an overdue amount`, sale: { label: "Interest", amount: interest, accept: ["Interest expense", "Interest paid"] } };
  const moves: Move[] = d === "easy" ? [sold(l1), settle, returned] : d === "medium" ? [sold(l1), settle, returned, sold(l2)] : [sold(l1), ...rng.shuffle([settle, returned, special]), sold(l2), inCash];
  const dates = some(rng, Array.from({ length: 27 }, (_, i) => i + 2), moves.length).sort((a, b) => a - b).map((x) => iso(2026, month, x));
  const owes: Item[] = [{ id: "open", label: "Balance b/d", amount: open, date: iso(2026, month, 1) }];
  const pays: Item[] = [];
  moves.forEach((m, i) => {
    if (m.sale) owes.push({ ...m.sale, date: dates[i] });
    for (const p of m.pay ?? []) pays.push({ ...p, date: dates[i] });
  });
  const [dr, cr] = customer ? [owes, pays] : [pays, owes];
  const left = closing(dr, cr).amount;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. ${who} is a credit ${customer ? "customer" : "supplier"}. On ${day(iso(2026, month, 1))} ${customer ? `${who} owed ${owner}` : `${owner} owed ${who}`} ${money(open)}.${d === "easy" ? "" : ` All goods are ${customer ? "sold" : "bought"} with a trade discount of ${trade}%.`} In ${MONTHS[month - 1]}:\n${moves.map((m, i) => event(dates[i], m.text)).join("\n")}`,
    parts: [
      account("a", `Prepare the account of ${who} in the books of ${owner} for ${MONTHS[month - 1]} 2026. Balance the account on ${day(end, false)} and bring down the balance.`,
        { title: `${who} Account`, names: rng.shuffle([owner, who, extra]), dr, cr, carry: { on: end, next: nextDay(end) }, dates: "month", dateMark: true },
        `${customer ? `The account of a customer is debited with what ${who} owes and credited with returns, payments and discounts.` : `The account of a supplier is credited with what is owed to ${who} and debited with returns, payments and discounts.`}${d === "easy" ? "" : ` Goods are entered after the trade discount: ${money(l1)} less ${trade}% is ${money(net(l1))}. The cash discount is ${cash}% × ${money(open)} = ${money(off)}.`}${d === "hard" && customer ? " The dishonoured cheque is owed again, so it is a debit." : ""} The details name the other account, never the way it was paid. ${customer ? `${who} owes` : `${owner} owes`} ${money(left)} at the end of the month.`)
    ]
  };
});

// --- LA4: income and expense accounts closed to the income statement ------------------------------------------

export const la4 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const buying = d === "hard" ? true : rng.bool();
  const start = rng.pick([1, 4, 7, 10]);
  const months = [start, start + 1, start + 2];
  const ends = months.map((m) => iso(2026, m, daysIn(m, 2026)));
  const totals = months.map(() => step(rng, 2400, 9800, 50));
  const cash = step(rng, 200, 1400, 20);
  const own = step(rng, 80, 640, 20);
  const wages = step(rng, 60, 300, 20);
  const label = buying ? "Purchases" : "Sales";
  const [a, b, c] = some(rng, [3, 6, 9, 13, 17, 21, 24], 3).sort((x, y) => x - y);
  const main: Item[] = totals.map((t, i) => ({ label: buying ? "Trade payables" : "Trade receivables", accept: buying ? ["Purchases day book", "Credit purchases", "Payables", "Credit suppliers"] : ["Sales day book", "Credit sales", "Receivables", "Credit customers"], amount: t, date: ends[i] }));
  const other: Item[] = [];
  const told = totals.map((t, i) => ({ on: ends[i], text: `The ${buying ? "purchases" : "sales"} day book total for ${MONTHS[months[i] - 1]} was ${money(t)}` }));
  if (d !== "easy") {
    const on = iso(2026, months[1], a);
    main.push({ label: "Bank", amount: cash, date: on });
    told.push({ on, text: buying ? `Bought goods for resale and paid ${money(cash)} by cheque` : `Sold goods and received ${money(cash)} by debit card, paid straight into the bank` });
  }
  if (d === "hard") {
    const [x, y] = [iso(2026, months[1], b), iso(2026, months[2], c)];
    other.push({ label: "Drawings", amount: own, date: x }, { label: "Wages", amount: wages, date: y });
    told.push({ on: x, text: `${owner} took goods costing ${money(own)} for personal use` }, { on: y, text: `Goods costing ${money(wages)} were given to an employee as part of the employee's wages` });
  }
  told.sort((p, q) => p.on.localeCompare(q.on));
  main.sort((p, q) => (p.date as string).localeCompare(q.date as string));
  const close = { side: buying ? ("cr" as const) : ("dr" as const), label: "Income statement", date: ends[2] };
  const sum = cents(main.reduce((t, i) => t + i.amount, 0) - other.reduce((t, i) => t + i.amount, 0));
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. An income statement is prepared every three months. For the three months ended ${day(ends[2])}:\n${told.map((t) => event(t.on, t.text)).join("\n")}`,
    parts: [
      account("a", `Prepare the ${label.toLowerCase()} account for the three months, including the transfer to the income statement.`,
        { title: `${label} Account`, names: [owner], dr: buying ? main : other, cr: buying ? other : main, close, dates: "any", dateMark: true },
        `${buying ? "Purchases are debits." : "Sales are credits."}${d === "hard" ? " Goods taken by the owner or given as wages were not sold, so they are taken out of purchases at cost." : ""} At the end of the three months the account is closed: ${money(sum)} is transferred to the income statement. No balance is carried down.`)
    ]
  };
});

export { IN_CREDIT };
