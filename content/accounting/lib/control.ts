// Control accounts (spec 3C, 3D): which side, preparing them, and what they are for.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { day, daysIn, explain, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, step, tickOne, type Pattern, type Point } from "./common";
import { account, type Item } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

type Which = "receivables" | "payables";
/** `text` as told, the entry's name, its side ("none": it doesn't belong), and its size as a share of the main figure. */
type Fact = { text: string; label: string; side: "dr" | "cr" | "none"; share: number; note: string; accept?: string[] };

const SETOFF = ["Set-off", "Contra"];
const REC: Fact[] = [
  { text: "Returns by credit customers", label: "Returns inwards", side: "cr", share: 0.04, note: "Customers owe less for goods they return." },
  { text: "Cash discount allowed to credit customers", label: "Discount allowed", side: "cr", share: 0.02, note: "A discount lowers the amount customers owe." },
  { text: "Irrecoverable debts written off", label: "Irrecoverable debts", side: "cr", share: 0.015, note: "A debt written off is taken out of trade receivables." },
  { text: "Dishonoured cheque from a credit customer", label: "Bank", accept: ["Dishonoured cheque", "Dishonoured cheques", "Bank dishonoured cheque"], side: "dr", share: 0.02, note: "The customer owes the money again." },
  { text: "Interest charged to customers on overdue accounts", label: "Interest", accept: ["Interest on overdue accounts", "Interest income"], side: "dr", share: 0.005, note: "Interest adds to the amount customers owe." },
  { text: "Balances in the receivables ledger set off against balances in the payables ledger", label: SETOFF[0], side: "cr", share: 0.02, note: "A set-off lowers what is owed by, and to, the same person." }
];
const PAY: Fact[] = [
  { text: "Returns to credit suppliers", label: "Returns outwards", side: "dr", share: 0.04, note: "The business owes less for goods it returns." },
  { text: "Cash discount received from credit suppliers", label: "Discount received", side: "dr", share: 0.02, note: "A discount lowers the amount owed to suppliers." },
  { text: "Refund received from a credit supplier who had been paid too much", label: "Bank", accept: ["Refund", "Bank refund"], side: "cr", share: 0.01, note: "Money back from a supplier is the opposite of a payment, so it is a credit." },
  { text: "Interest charged by suppliers on overdue accounts", label: "Interest", accept: ["Interest on overdue accounts", "Interest payable", "Interest paid"], side: "cr", share: 0.005, note: "Interest adds to the amount owed to suppliers." },
  { text: "Balances in the payables ledger set off against balances in the receivables ledger", label: SETOFF[0], side: "dr", share: 0.02, note: "A set-off lowers what is owed by, and to, the same person." }
];
const NOT_REC: Fact[] = [
  { text: "Cash sales", label: "", side: "none", share: 0.3, note: "Cash sales never go through a customer's account." }, { text: "Provision for irrecoverable debts", label: "", side: "none", share: 0.03, note: "A provision does not change any customer's account." },
  { text: "Trade discount given to credit customers", label: "", side: "none", share: 0.05, note: "Trade discount is taken off before the sale is recorded." }
];
const NOT_PAY: Fact[] = [
  { text: "Cash purchases", label: "", side: "none", share: 0.2, note: "Cash purchases never go through a supplier's account." }, { text: "Trade discount given by credit suppliers", label: "", side: "none", share: 0.05, note: "Trade discount is taken off before the purchase is recorded." },
  { text: "Wages paid", label: "", side: "none", share: 0.12, note: "Wages are not owed to a trade supplier." }
];
const MAIN = {
  receivables: { name: "Trade receivables control", up: { text: "Credit sales", label: "Sales" }, paid: { text: "Received from credit customers by bank transfer", label: "Bank" }, more: "dr", facts: REC, not: NOT_REC, rule: "Trade receivables are an asset. What customers owe is a debit; anything that lowers it is a credit." },
  payables: { name: "Trade payables control", up: { text: "Credit purchases", label: "Purchases" }, paid: { text: "Paid to credit suppliers by bank transfer", label: "Bank" }, more: "cr", facts: PAY, not: NOT_PAY, rule: "Trade payables are a liability. What is owed to suppliers is a credit; anything that lowers it is a debit." }
} as const;

// --- CA1: which side? ---------------------------------------------------------------------------------------------

const DR = "Debit side";
const CR = "Credit side";
const NO = "No entry";
const said = (s: Fact["side"]) => (s === "dr" ? DR : s === "cr" ? CR : NO);

function sides(id: string, rng: Rng, which: Which, n: number, none: number): QuestionPart {
  const m = MAIN[which];
  const all: Array<Pick<Fact, "text" | "side" | "note">> = [
    { text: m.up.text, side: m.more, note: "" }, { text: m.paid.text.replace(" by bank transfer", ""), side: m.more === "dr" ? "cr" : "dr", note: "" }, ...some(rng, m.facts, n - 2 - none), ...some(rng, m.not, none)
  ];
  const notes = all.map((f) => (f.side === "none" ? `${f.text}: ${f.note[0].toLowerCase()}${f.note.slice(1)}` : "")).filter(Boolean);
  return tickOne(id, "", `Tick to show where each item is entered in the ${m.name.toLowerCase()} account.`, none ? [DR, CR, NO] : [DR, CR], rng.shuffle(all).map((f): [string, string] => [f.text, said(f.side)]), n, [m.rule, ...notes].join("\n"));
}

export const ca1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const which = rng.pick<Which>(["receivables", "payables"]);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and keeps control accounts for trade receivables and trade payables.`;
  if (d === "easy") return { stem, parts: [sides("a", rng, which, 5, 0)] };
  if (d === "medium") return { stem, parts: [sides("a", rng, which, 7, 2)] };
  return { stem, parts: [sides("a", rng, "receivables", 6, 1), sides("b", rng, "payables", 5, 1)] };
});

// --- CA2: prepare a control account ----------------------------------------------------------------------------------

export const ca2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const which = rng.pick<Which>(["receivables", "payables"]);
  const m = MAIN[which];
  const month = rng.int(1, 12);
  const year = rng.pick([2025, 2026, 2027]);
  const start = iso(year, month, 1);
  const end = iso(year, month, daysIn(month, year));
  const open = step(rng, 4200, 18500, 10);
  const up = step(rng, 9000, 38000, 10);
  // what is paid leaves a balance near the opening one
  const paid = Math.round((up * rng.int(82, 97)) / 1000) * 10;
  const size = (f: Fact) => Math.max(10, Math.round((up * f.share * rng.int(70, 130)) / 1000) * 10);
  const count = { easy: 2, medium: 4, hard: 3 }[d];
  const facts = some(rng, d === "easy" ? m.facts.slice(0, 3) : m.facts, count).map((f) => ({ ...f, amount: size(f) }));
  const not = d === "easy" ? [] : some(rng, m.not, d === "medium" ? 2 : 1).map((f) => ({ ...f, amount: size(f) }));
  const dr: Item[] = [];
  const cr: Item[] = [];
  const put = (side: "dr" | "cr", item: Item) => (side === "dr" ? dr : cr).push(item);
  const less = m.more === "dr" ? "cr" : "dr";
  const taken = new Set<number>();
  // two items with the same name (two bank entries) must not share an amount
  const fresh = (n: number): number => (taken.has(n) ? fresh(n + 10) : (taken.add(n), n));
  put(m.more, { id: "open", label: "Balance b/d", amount: fresh(open), date: start });
  const lines = [`Balance on ${day(start, false)}: ${money(open)}${d === "hard" ? ` ${m.more === "dr" ? "debit" : "credit"}` : ""}`];
  const small = d === "hard" ? step(rng, 60, 420, 10) : 0;
  const small2 = d === "hard" ? step(rng, 60, 420, 10) : 0;
  if (small) {
    put(less, { id: "open2", label: "Balance b/d", amount: fresh(small), date: start });
    lines.push(`Balance on ${day(start, false)}: ${money(small)} ${less === "dr" ? "debit" : "credit"}`);
  }
  put(m.more, { id: "up", label: m.up.label, amount: fresh(up) });
  put(less, { id: "paid", label: m.paid.label, amount: fresh(paid) });
  const told = [...facts, ...not].map((f) => {
    if (f.side !== "none") {
      const amount = fresh(f.amount);
      put(f.side, { label: f.label, amount, ...(f.accept ? { accept: f.accept } : {}) });
      return `${f.text}: ${money(amount)}`;
    }
    return `${f.text}: ${money(f.amount)}`;
  });
  lines.push(...rng.shuffle([`${m.up.text}: ${money(up)}`, `${m.paid.text}: ${money(paid)}`, ...told]));
  if (small2) lines.push(`Balance on ${day(end, false)}: ${money(small2)} ${less === "dr" ? "debit" : "credit"}, as well as the main balance`);
  const strip = ({ date: _date, ...item }: Item): Item => item;
  const notes = [...facts, ...not].map((f) => f.note);
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. These details are for ${MONTHS[month - 1]} ${year}:\n${lines.join("\n")}`,
    parts: [
      account("a", `Prepare the ${m.name.toLowerCase()} account for ${MONTHS[month - 1]}. Balance the account and bring down the balance${d === "hard" ? "s" : ""}.${d === "easy" ? "" : " Leave out any item that does not belong."}`, {
        title: `${m.name} Account`, dr: dr.map(strip), cr: cr.map(strip), carry: { on: end, next: nextDay(end), ...(small2 ? { also: { amount: small2, side: less } } : {}) }
      }, `${m.rule} ${notes.join(" ")}${d === "hard" ? ` A few ${which === "receivables" ? "customers have paid too much, so they have credit balances" : "suppliers have been paid too much, so they have debit balances"}. These are kept apart from the main balance.` : ""}`)
    ]
  };
});

// --- CA3: purpose ------------------------------------------------------------------------------------------------------

export const CA_USES: Point[] = [
  P("check", "To check the arithmetical accuracy of the receivables and payables ledgers", [["arithmetic*|mathematical*|accura*", "ledger*|account*|balance*|check*"], ["check*|compar*|agree*", "ledger*|list of balances|individual accounts|total of the balances"]], [["bank statement|cash book"]]),
  P("find", "To help to find errors, by showing which ledger they are in", [["error*|mistake*", "find*|locat*|detect*|identif*|discover*|reveal*|spot*|which ledger|narrow*"]], [["all errors|all the errors|every error|no errors|suspense"]]),
  P("total", "To give the total of trade receivables and trade payables quickly", [["total*", "receivables|payables|owed|customers|suppliers|owing"], ["quick*|immediate*|easily|at once|fast*", "receivables|payables|owed|balance*|total*"]]),
  P("fraud", "To help to prevent fraud, because a different person prepares them", [["fraud*|theft|dishonest*", "prevent*|deter*|detect*|reduc*|stop*|discourag*|find*|less|harder|difficult|avoid*|help*"], ["different person|another person|someone else|different people|different member*|separate person|separation of dut*|segregation of dut*"]], [["increase* fraud|more fraud|same person"]])
];
export const CA_FRAUD: Point[] = [
  P("other", "The control account is prepared by a different person from the one who keeps the ledger", [["different person|another person|someone else|somebody else|different people|different member*|different employee*|another employee*|another member*|separate person|not the same person|separation of dut*|segregation of dut*|two people|manager|supervisor|independent*"]], [["by the same person|by one person"]]),
  P("compare", "The two totals are compared, so an entry that has been changed or left out would show up", [["compar*|agree*|not match*|same total|differ|difference*|should be equal|should match|match", "total*|balance*|ledger*|account*|list|figures"]], [["bank statement|trial balance|cash book|same person|same employee|also prepares|prepares both|prepare both"]])
];

export const ca3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const which = rng.pick<Which>(["receivables", "payables"]);
  const shop = rng.pick(SHOPS);
  const people = which === "receivables" ? "credit customers" : "credit suppliers";
  if (d === "easy") {
    return {
      stem: `${owner} owns ${shop} and keeps a trade ${which} control account.`,
      parts: [
        pickOne("a", "", "What does the balance of this account show?", `The total owed ${which === "receivables" ? "by credit customers" : "to credit suppliers"}`, rng.shuffle<[string, string]>([
          [`The total owed ${which === "receivables" ? "to credit suppliers" : "by credit customers"}`, `That is the trade ${which === "receivables" ? "payables" : "receivables"} control account.`], [`The total of all ${which === "receivables" ? "sales" : "purchases"} for the month`, "This is only one of the entries in the account."], ["The money in the bank", "The cash book shows this."], ["The profit for the month", "Profit is worked out in the income statement."]
        ]).slice(0, 3), `The control account is a summary of all the accounts of ${people}, so its balance is the total they ${which === "receivables" ? "owe" : "are owed"}.`),
        rng.bool()
          ? pickOne("b", "", "What is a set-off (contra) entry?", "An amount owed by a person set against an amount owed to the same person", [["A payment made in cash instead of by cheque", "No money moves in a set-off."], ["A debt that will never be paid", "That is an irrecoverable debt."], ["A discount for paying early", "That is a cash discount."]], "When the same person is a customer and a supplier, the smaller balance is set against the larger one. It is entered in both control accounts.")
          : pickOne("b", "", `The balance of the control account should agree with another figure. Which one?`, `The total of the balances in the ${which} ledger`, [["The balance on the bank statement", "This is compared with the cash book."], ["The total of the trial balance", "The control account balance is one line of it."], [`The total of the ${which === "receivables" ? "sales" : "purchases"} day book`, "This is only one of the entries in the account."]], `Every entry for ${people} is in the ledger one by one and in the control account in total, so the two should agree.`)
      ]
    };
  }
  if (d === "medium") {
    const total = step(rng, 6000, 24000, 10);
    const out = step(rng, 40, 480, 10);
    return {
      stem: `${owner} owns ${shop} and prepares control accounts at the end of each month.`,
      parts: [
        explain("a", "", "State two benefits of preparing control accounts.", CA_USES, 2, "Control accounts check the ledgers, show which ledger an error is in, give the totals quickly, and make fraud harder when a different person prepares them."),
        pickOne("b", "", `The trade ${which} control account has a balance of ${money(total)}. The balances in the ${which} ledger add up to ${money(total - out)}. What does this show?`, "There is an error in the control account or in the ledger", [["The control account is always right, so the ledger is wrong", "The error can be in either."], ["Some cheques have not been presented", "This explains a difference between the cash book and the bank statement."], [`${which === "receivables" ? "Customers owe" : "The business owes"} ${money(out)} more than last month`, "Both figures are for the same date."]], "The two are prepared from the same transactions, so they should agree. A difference shows an error in one of them.")
      ]
    };
  }
  const missed = which === "receivables" ? "A discount allowed" : "A discount received";
  const m = step(rng, 20, 180, 5);
  return {
    stem: `${owner} owns ${shop}. An employee keeps the ${which} ledger.`,
    parts: [
      explain("a", "", `Explain how preparing a control account for trade ${which} makes fraud by the employee less likely.`, CA_FRAUD, 2, "One person keeps the ledger and another prepares the control account. The two totals are compared, so a change made by one person shows up as a difference."),
      tickOne("b", "", "The control account and the ledger are compared. Tick to show which of the two is wrong after each error.", ["Control account", "Ledger", "Both"], rng.shuffle([
        [`${missed} of ${money(m)} was left out of one person's account`, "Ledger"], [`The ${which === "receivables" ? "sales" : "purchases"} day book total was added up wrongly`, "Control account"], ["An invoice was lost before it was recorded", "Both"]
      ] as Array<[string, string]>), 3, `The ledger is written up one invoice at a time, and the control account from the totals. An invoice that is never recorded is missing from both, so the two still agree.`)
    ]
  };
});
