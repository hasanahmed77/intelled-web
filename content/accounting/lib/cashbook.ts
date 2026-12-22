// The three-column cash book (spec 2E): writing it up and reading it.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { cents, day, daysIn, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, step, tickOne, work, type Pattern } from "./common";
import { cashBalances, cashBook, event, type CashItem } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

type Move = { text: string; dr?: Omit<CashItem, "date">; cr?: Omit<CashItem, "date"> };
const EXPENSES: Array<[string, string]> = [["Rent", "rent"], ["Insurance", "insurance"], ["Electricity", "electricity"], ["Rates", "rates"], ["Motor expenses", "motor expenses"], ["Wages", "wages"]];
const ELECTRICITY = ["Electricity expense", "Light and heat", "Heat and light", "Heating and lighting", "Utilities"];
const also = (name: string) => (name === "Electricity" ? { accept: ELECTRICITY } : name === "Motor expenses" ? { accept: ["Motor vehicle expenses", "Vehicle expenses"] } : {});
const BY = ["by cheque", "by debit card", "by direct debit", "by bank transfer"];

export const cb1 = ask((rng, d) => {
  const [owner, c1, c2, s1, s2] = some(rng, PEOPLE, 5);
  const month = rng.int(1, 12);
  const end = iso(2026, month, daysIn(month, 2026));
  const [e1, e2, e3] = some(rng, EXPENSES, 3);
  const cashSales = step(rng, 600, 1900, 20);
  const cashCost = step(rng, 80, 340, 10);
  const debt = step(rng, 400, 2400, 100);
  const owed = step(rng, 400, 2400, 100);
  const pct = rng.pick([2, 3, 4, 5]);
  const pct2 = rng.pick([2, 3, 4, 5]);
  const [dA, dR] = [cents((debt * pct) / 100), cents((owed * pct2) / 100)];
  const bill = step(rng, 200, 980, 10);
  const banked = step(rng, 200, 500, 50);
  const [by1, by2] = some(rng, BY, 2);
  const paidIn: Move = { text: `Paid ${money(banked)} of cash into the bank`, dr: { label: "Cash", values: { bank: banked } }, cr: { label: "Bank", values: { cash: banked } } };
  const takenOut: Move = { text: `Took ${money(banked)} from the bank for office cash`, dr: { label: "Bank", values: { cash: banked } }, cr: { label: "Cash", values: { bank: banked } } };
  const sold: Move = { text: `Sold goods for cash, ${money(cashSales)}`, dr: { label: "Sales", values: { cash: cashSales } } };
  const costs: Move = { text: `Paid ${e1[1]} in cash, ${money(cashCost)}`, cr: { label: e1[0], values: { cash: cashCost }, ...also(e1[0]) } };
  const paidBill: Move = { text: `Paid ${e2[1]} ${by1}, ${money(bill)}`, cr: { label: e2[0], values: { bank: bill }, ...also(e2[0]) } };
  const drew = step(rng, 60, 280, 20);
  const drawings: Move = { text: `${owner} took ${money(drew)} in cash for personal use`, cr: { label: "Drawings", values: { cash: drew } } };
  let moves: Move[];
  let discounts = true;
  let openBank = step(rng, 900, 4200, 10);
  if (d === "easy") {
    discounts = false;
    moves = [
      sold,
      { text: `${c1}, a credit customer, paid ${money(debt)} by cheque`, dr: { label: c1, values: { bank: debt } } },
      paidBill, costs,
      { text: `Paid ${s1}, a credit supplier, ${money(owed)} ${by2}`, cr: { label: s1, values: { bank: owed } } }
    ];
  } else if (d === "medium") {
    moves = [
      sold,
      { text: `${c1}, a credit customer, paid ${money(debt - dA)} by cheque after a cash discount of ${money(dA)}`, dr: { label: c1, values: { disc: dA, bank: cents(debt - dA) } } },
      { text: `Paid ${s1}, a credit supplier, ${money(owed - dR)} ${by1} after a cash discount of ${money(dR)}`, cr: { label: s1, values: { disc: dR, bank: cents(owed - dR) } } },
      { ...paidBill, text: `Paid ${e2[1]} ${by2}, ${money(bill)}` },
      rng.bool() ? costs : drawings, paidIn
    ];
  } else {
    openBank = -step(rng, 300, 1900, 10);
    const bounced = step(rng, 200, 880, 20);
    moves = [
      sold,
      { text: `${c1}, a credit customer, settled a debt of ${money(debt)} by cheque, less a cash discount of ${pct}%`, dr: { label: c1, values: { disc: dA, bank: cents(debt - dA) } } },
      { text: `Paid ${s1}, a credit supplier, the ${money(owed)} owed ${by1}, less a cash discount of ${pct2}%`, cr: { label: s1, values: { disc: dR, bank: cents(owed - dR) } } },
      { text: `The bank returned a cheque for ${money(bounced)} received from ${c2} last month: it was dishonoured`, cr: { label: c2, values: { bank: bounced } } },
      rng.bool() ? paidIn : takenOut, rng.bool() ? costs : drawings,
      rng.bool()
        ? { text: `Paid ${e3[1]} ${by2}, ${money(bill)}`, cr: { label: e3[0], values: { bank: bill }, ...also(e3[0]) } }
        : { text: `Received commission ${rng.pick(["by cheque", "by bank transfer"])}, ${money(bill)}`, dr: { label: "Commission received", accept: ["Commission", "Commission receivable"], values: { bank: bill } } }
    ];
  }
  const dates = some(rng, Array.from({ length: 26 }, (_, i) => i + 2), moves.length).sort((a, b) => a - b);
  // the first move stays first (cash sales), so cash never runs out
  moves = [moves[0], ...rng.shuffle(moves.slice(1))];
  const dr: CashItem[] = [];
  const cr: CashItem[] = [];
  moves.forEach((m, i) => {
    const date = iso(2026, month, dates[i]);
    if (m.dr) dr.push({ ...m.dr, date });
    if (m.cr) cr.push({ ...m.cr, date });
  });
  const open = { cash: step(rng, 60, 420, 5), bank: openBank, date: iso(2026, month, 1) };
  // no bank balance of exactly nothing
  if (cashBalances({ open, dr, cr }).bank === 0) open.bank += 70;
  const { cash, bank } = cashBalances({ open, dr, cr });
  const contra = moves.includes(paidIn) || moves.includes(takenOut);
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)} and keeps a cash book. On ${day(open.date)} there was ${money(open.cash)} in cash and ${open.bank < 0 ? `a bank overdraft of ${money(-open.bank)}` : `${money(open.bank)} in the bank`}. These transactions took place in ${MONTHS[month - 1]} 2026.\n${moves.map((m, i) => event(iso(2026, month, dates[i]), m.text)).join("\n")}`,
    parts: [
      cashBook("a", `Prepare the cash book for ${MONTHS[month - 1]} 2026. Balance it on ${day(end, false)} and bring down the balances on ${day(nextDay(end), false)}.`,
        { title: `${owner}: cash book`, names: rng.shuffle([owner, c1, s1, ...(d === "hard" ? [c2] : [s2])]), discounts, open, dr, cr, carry: { on: end, next: nextDay(end) } },
        `Money received goes on the debit side and money paid on the credit side, with the name of the other account.${contra ? " Moving money between cash and bank is a contra: it is entered on both sides." : ""}${d !== "easy" ? " Discounts allowed go in the debit discount column and discounts received in the credit one; only the amount actually paid goes in the bank column." : ""}${d === "hard" ? " A dishonoured cheque is taken out of the bank again, on the credit side." : ""} The closing balances are ${money(cash)} in cash and ${bank < 0 ? `an overdraft of ${money(-bank)}, which is brought down on the credit side` : `${money(bank)} in the bank`}.`)
    ]
  };
});

// --- CB2: reading the cash book ------------------------------------------------------------------------

const OVER = "The business has a bank overdraft";
const HAND = "The business has money in the bank";
const SIDES: Array<[string, string]> = [
  ["Cash sales: cash column", "Debit"], ["A cheque received from a credit customer: bank column", "Debit"], ["Discount allowed to a customer: discount column", "Debit"],
  ["Cash paid into the bank: bank column", "Debit"], ["Cash taken from the bank for the office: cash column", "Debit"], ["Money the owner puts into the business bank account: bank column", "Debit"],
  ["Rent paid by direct debit: bank column", "Credit"], ["A payment to a credit supplier: bank column", "Credit"], ["Discount received from a supplier: discount column", "Credit"],
  ["Cash paid into the bank: cash column", "Credit"], ["A customer's cheque dishonoured by the bank: bank column", "Credit"], ["Cash taken by the owner for personal use: cash column", "Credit"], ["Bank charges: bank column", "Credit"]
];
const SIDE_NOTE = "Receipts are on the debit side and payments on the credit side. Discount allowed goes with the receipt from the customer, and discount received with the payment to the supplier.";

/** The other side, the wrong column, and both. */
function wrongPlaces(side: string, column: string): Array<[string, string]> {
  const other = side === "Debit" ? "Credit" : "Debit";
  const swap = column === "bank column" ? "discount column" : "bank column";
  return [[other, column], [side, swap], [other, swap]].map(([s, c]) => [`${s} side, ${c}`, s === side ? "This is the right side, but the wrong column." : SIDE_NOTE]);
}

export const cb2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const amt = step(rng, 200, 3400, 10);
  if (d === "easy") {
    const over = rng.bool();
    const [item, side] = rng.pick(SIDES.filter(([t]) => !t.startsWith("Cash taken from") && !t.startsWith("Cash paid into") && !t.includes("dishonoured")));
    return {
      stem: `${owner} owns ${shop} and keeps a three-column cash book.`,
      parts: [
        pickOne("a", "", `The bank column has a ${over ? "credit" : "debit"} balance brought down of ${money(amt)}. What does this mean?`, over ? OVER : HAND, [
          [over ? HAND : OVER, over ? "Money in the bank is an asset, so it would be a debit balance." : "An overdraft is a liability, so it would be a credit balance."],
          ["Customers owe this amount to the business", "That is the balance on the customers' accounts."],
          ["The business owes this amount to its suppliers", "That is the balance on the suppliers' accounts."]
        ], "A debit balance on the bank column is money in the bank. A credit balance is an overdraft."),
        pickOne("b", "", `Where is this entered in the cash book?\n${item.split(":")[0]}, ${money(step(rng, 40, 900, 10))}`, `${side} side, ${item.split(": ")[1]}`,
          wrongPlaces(side, item.split(": ")[1]), SIDE_NOTE)
      ]
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle([...some(rng, SIDES.filter(([, s]) => s === "Debit"), 3), ...some(rng, SIDES.filter(([, s]) => s === "Credit"), 3)]);
    return {
      stem: `${owner} owns ${shop} and keeps a three-column cash book.`,
      parts: [tickOne("a", "", "Tick to show whether each item is entered on the debit side or the credit side of the cash book.", ["Debit", "Credit"], rows, 6, SIDE_NOTE)]
    };
  }
  const [allowed, received] = some(rng, Array.from({ length: 30 }, (_, i) => 60 + i * 15), 2);
  const recs = step(rng, 6000, 19000, 50);
  const start = step(rng, 200, 1900, 50);
  const over = rng.bool();
  const gap = step(rng, 200, 2600, 50);
  const paid = over ? start + recs + gap : start + recs - gap;
  const first = rng.bool();
  const A = "Debit discount allowed account";
  const R = "Credit discount received account";
  const parts = [
    pickOne("a", "", `How is the total of the discount column on the ${first ? "debit" : "credit"} side posted to the nominal ledger?`, first ? A : R, [
      [first ? R : A, first ? "The debit side of the cash book holds receipts from customers, so this is discount allowed." : "The credit side of the cash book holds payments to suppliers, so this is discount received."],
      [first ? "Credit discount allowed account" : "Debit discount received account", first ? "Discount allowed is an expense, so its account is debited." : "Discount received is income, so its account is credited."],
      [first ? "Debit bank account" : "Credit bank account", "The discount is the part that was not paid, so the bank is not affected."]
    ], "The discount columns are only lists. Their totals are posted at the end of the month: debit discount allowed (an expense), credit discount received (income)."),
    work("b", `Calculate the closing balance of the bank column.`, { label: "Balance ($):", value: gap, errors: [[recs - paid < 0 ? paid - recs : recs - paid, "Include the opening balance."]] }, 1, [`B1 ${money(gap)}`],
      `${money(start)} + ${money(recs)} = ${money(start + recs)}. The difference from ${money(paid)} is ${money(gap)}.`),
    pickOne("c", "", "What does this closing balance show?", over ? OVER : HAND, [
      [over ? HAND : OVER, over ? "More was paid out than there was in the bank." : "There was more in the bank than was paid out."], ["The profit for the month", "Money received less money paid is not the profit."]
    ], over ? "The payments were more than the opening balance and the receipts together, so the account is overdrawn." : "The opening balance and the receipts were more than the payments, so there is money left in the bank.")
  ];
  return {
    stem: `${owner} owns ${shop} and keeps a three-column cash book. For one month it shows:\nDiscount column, debit side: ${money(allowed)}\nDiscount column, credit side: ${money(received)}\nBank column, opening debit balance: ${money(start)}\nBank column, total receipts: ${money(recs)}\nBank column, total payments: ${money(paid)}`,
    parts
  };
});
