// Business documents (spec 2A, 2B): what each is for, invoices, discounts and statements of account.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import {
  amount, cap, cents, day, explain, inOrder, iso, matchUp, money, MONTHS, nameIt, PEOPLE, pickOne, some, step, work, type Pattern, type Point
} from "./common";
import { statement, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

// --- BD1: which document? -----------------------------------------------------------------------

type Doc = "order" | "invoice" | "credit" | "statement" | "remittance" | "receipt" | "voucher";
const DOC: Record<Doc, string> = {
  order: "Purchase order", invoice: "Invoice", credit: "Credit note", statement: "Statement of account", remittance: "Remittance advice", receipt: "Receipt", voucher: "Petty cash voucher"
};
const DOC_ACCEPT: Record<Doc, string[]> = {
  order: ["Purchase order", "order", "purchases order", "order form"],
  invoice: ["Invoice", "sales invoice", "purchase invoice", "purchases invoice"],
  credit: ["Credit note", "a credit note"],
  statement: ["Statement of account", "statement of accounts", "customer statement"],
  remittance: ["Remittance advice", "remittance", "remittance advice slip", "remittance slip"],
  receipt: ["Receipt", "cash receipt"],
  voucher: ["Petty cash voucher", "voucher", "petty cash vouchers"]
};
const DOC_USE: Record<Doc, string> = {
  order: "A purchase order is sent by a customer to ask a supplier for goods.",
  invoice: "An invoice is sent by the supplier with the details and price of goods sold on credit.",
  credit: "A credit note is sent by the supplier to reduce the amount owed, for goods returned or an overcharge.",
  statement: "A statement of account is sent by the supplier, usually each month, to show the transactions and the amount owed.",
  remittance: "A remittance advice is sent by the customer with a payment, to show which invoices are being paid.",
  receipt: "A receipt is given to show that money has been received.",
  voucher: "A petty cash voucher records a small payment made from petty cash."
};
const ALL_DOCS = Object.keys(DOC) as Doc[];
/** What happened: {s} supplies goods to {c}. */
const EVENTS: Array<[Doc, string]> = [
  ["order", "{c} asks {s} to supply ten desks"],
  ["order", "{c} writes to {s} to request goods at the prices in the catalogue"],
  ["invoice", "{s} sells goods to {c} on credit"],
  ["invoice", "{s} sends goods to {c} and tells {c} how much each item cost"],
  ["credit", "{c} returns damaged goods to {s}, who reduces the amount owed"],
  ["credit", "{s} charged {c} too much and now reduces the amount owed"],
  ["statement", "{s} sends {c} a list of the month's transactions and the balance owed"],
  ["statement", "At the end of the month {s} reminds {c} of the total still owed"],
  ["remittance", "{c} sends a payment to {s} with a slip showing which invoices it pays"],
  ["receipt", "{c} pays {s} in cash and is given proof of the payment"],
  ["voucher", "An employee of {s} is repaid $4 from petty cash for stamps"]
];
const PURPOSES: Array<[Doc, string]> = [
  ["order", "To ask a supplier for goods"],
  ["invoice", "To tell a credit customer what has been bought and how much is owed for it"],
  ["credit", "To reduce the amount a customer owes"],
  ["statement", "To show all the transactions with a customer in the month and the balance owed"],
  ["remittance", "To tell a supplier which invoices a payment covers"],
  ["receipt", "To prove that money has been received"],
  ["voucher", "To give the details of a small payment from petty cash"]
];

export const bd1 = ask((rng, d) => {
  const [s, c] = some(rng, PEOPLE, 2);
  const say = (t: string) => t.replaceAll("{s}", s).replaceAll("{c}", c);
  if (d === "easy") {
    const [d1, e] = rng.pick(EVENTS);
    const [d2, p] = rng.pick(PURPOSES.filter(([x]) => x !== d1));
    const wrong = (right: Doc) => some(rng, ALL_DOCS.filter((x) => x !== right), 3).map((x): [string, string] => [DOC[x], DOC_USE[x]]);
    return {
      stem: `${s} is a supplier. ${c} is a customer of ${s}.`,
      parts: [
        pickOne("a", "", `${say(e)}. Which document is used?`, DOC[d1], wrong(d1), DOC_USE[d1]),
        pickOne("b", "", `Which document has this purpose?\n${p}`, DOC[d2], wrong(d2), DOC_USE[d2])
      ]
    };
  }
  if (d === "medium") {
    const docs = some(rng, ALL_DOCS, 5);
    const pairs = docs.map((x): [string, string] => [say(rng.pick(EVENTS.filter(([y]) => y === x))[1]), DOC[x]]);
    return {
      stem: `${s} is a supplier. ${c} is a customer of ${s}.`,
      parts: [matchUp("a", "", "Match each event to the document used.", pairs, 5, docs.map((x) => DOC_USE[x]).join("\n"), ALL_DOCS.filter((x) => !docs.includes(x)).slice(0, 1).map((x) => DOC[x]))]
    };
  }
  const chain = rng.pick<Doc[]>([["order", "invoice", "credit", "statement"], ["order", "invoice", "statement", "remittance"], ["invoice", "credit", "statement", "remittance"]]);
  const told: Record<Doc, string> = {
    order: `${c} asked for the goods`, invoice: `${s} sent the goods and the details of the amount to pay`, credit: `${s} reduced the amount owed because some goods were returned`,
    statement: `at the end of the month, ${s} listed the transactions and the balance`, remittance: `${c} sent the payment with a slip listing the invoices paid`, receipt: "", voucher: ""
  };
  const R = ["i", "ii", "iii", "iv"];
  const about = rng.pick(chain.filter((x) => x !== "order"));
  const issuer = about === "remittance" ? c : s;
  return {
    stem: `${c} buys goods on credit from ${s}. In order, these things happened:\n${chain.map((x, i) => `(${R[i]}) ${cap(told[x])}`).join("\n")}`,
    parts: [
      nameIt("a", "Name the document used at each stage.", chain.map((x, i) => ({ id: R[i], label: `(${R[i]})`, accept: DOC_ACCEPT[x] })), chain.map((x) => DOC_USE[x]).join("\n")),
      pickOne("b", "", `Who prepares the document at stage (${R[chain.indexOf(about)]})?`, issuer, [
        [issuer === s ? c : s, issuer === s ? `${s} is the supplier, so ${s} prepares it.` : `The customer sends it with the payment, so ${c} prepares it.`],
        ["The bank", "The bank does not take part in the sale. It prepares bank statements."],
        ["Both of them together", "Each document is prepared by one side and sent to the other."]
      ], DOC_USE[about])
    ]
  };
});

// --- BD2: invoices and credit notes ---------------------------------------------------------------

const GOODS = ["desk", "lamp", "chair", "shelf unit", "cabinet", "mirror", "kettle", "rug", "clock", "table", "heater", "stool"];
const plural = (g: string) => (g === "shelf unit" ? "shelf units" : `${g}s`);

function lines(rng: Rng, n: number) {
  return some(rng, GOODS, n).map((g) => {
    const qty = rng.int(4, 30);
    const unit = step(rng, 10, 90, 5);
    return { g, qty, unit, total: qty * unit };
  });
}

/** The customer's side: a remittance advice sent with the payment. */
function remittance(rng: Rng, s: string, c: string): Parts {
  const first = step(rng, 400, 2600, 20);
  const second = step(rng, 300, 1900, 20);
  const back = step(rng, 40, 240, 20);
  const pct = rng.pick([2, 3, 4, 5]);
  const owed = first + second - back;
  const disc = cents((owed * pct) / 100);
  const [n1, n2, n3] = [rng.int(210, 239), rng.int(240, 269), rng.int(31, 59)];
  return {
    stem: `${c} buys goods on credit from ${s} and is about to pay for them. ${c} has these documents from ${s}:\nInvoice ${n1}: ${money(first)}\nInvoice ${n2}: ${money(second)}\nCredit note 0${n3}: ${money(back)}\nA cash discount of ${pct}% is given on the amount owed, because ${c} is paying early.`,
    parts: [
      statement("a", `Complete the remittance advice that ${c} sends with the payment.`, {
        title: "Remittance advice", columns: [{ id: "a", label: "$" }],
        blocks: [{
          id: "rem",
          lines: [
            { id: "inv", print: `Invoices ${n1} and ${n2}`, values: { a: first + second } },
            { id: "cn", print: `Credit note 0${n3}`, values: { a: back } },
            { id: "owed", print: "Amount owed", values: { a: owed }, own: { a: { terms: [{ ref: "inv" }, { ref: "cn", times: -1 }] } } },
            { id: "disc", print: `Cash discount (${pct}%)`, values: { a: disc }, own: { a: { terms: [{ ref: "owed", times: pct / 100 }] } } },
            { id: "pay", print: "Payment enclosed", values: { a: cents(owed - disc) }, own: { a: { terms: [{ ref: "owed" }, { ref: "disc", times: -1 }] } } }
          ]
        }]
      }, `The invoices come to ${money(first)} + ${money(second)} = ${money(first + second)}. The credit note takes off ${money(back)}, leaving ${money(owed)}. The discount is ${pct}% × ${money(owed)} = ${money(disc)}, so the payment is ${money(owed - disc)}.`)
    ]
  };
}

export const bd2 = ask((rng, d) => {
  const [s, c] = some(rng, PEOPLE, 2);
  const rate = rng.pick([10, 15, 20, 25]);
  if (d === "hard") {
    const [a, b] = lines(rng, 2);
    const gross = a.total + b.total;
    const disc = cents((gross * rate) / 100);
    const slip = rng.pick([
      { said: `The trade discount was added to the subtotal`, shown: cents(gross + disc), why: "A trade discount is taken off the subtotal." },
      { said: `The trade discount was left out`, shown: gross, why: "The trade discount must be taken off." },
      { said: `Only the first line was given the trade discount`, shown: cents(gross - (a.total * rate) / 100), why: "The trade discount applies to the whole subtotal." }
    ]);
    return {
      stem: `${s} sent ${c} this invoice:\n${a.qty} ${plural(a.g)} at ${money(a.unit)} each: ${money(a.total)}\n${b.qty} ${plural(b.g)} at ${money(b.unit)} each: ${money(b.total)}\nTotal to pay: ${money(slip.shown)}\nThe agreed trade discount is ${rate}%.`,
      parts: [
        pickOne("a", "", "What is wrong with the invoice?", slip.said, [
          ...["The trade discount was added to the subtotal", "The trade discount was left out", "Only the first line was given the trade discount"].filter((t) => t !== slip.said).map((t): [string, string] => [t, "Work out what the total would be: it is not the figure shown."]),
          [`The ${plural(a.g)} were charged at the wrong quantity`, `${a.qty} × ${money(a.unit)} = ${money(a.total)}, so this line is right.`]
        ], `The subtotal is ${money(gross)}. ${slip.why}`),
        work("b", "Calculate the correct total of the invoice.", { label: "Total ($):", value: cents(gross - disc), errors: [[gross + disc, "Take the trade discount off; do not add it."], [gross, "Take off the trade discount."], [disc, "This is the discount, not the total."]] }, 2,
          [`M1 trade discount: ${rate}% × ${money(gross)} = ${money(disc)}`, `A1 ${money(gross - disc)}`],
          `Subtotal ${money(a.total)} + ${money(b.total)} = ${money(gross)}. Trade discount ${rate}% × ${money(gross)} = ${money(disc)}. Total ${money(gross)} − ${money(disc)} = ${money(gross - disc)}.`,
          [{ id: "m", label: "Trade discount ($):", answer: amount(disc), marks: 1 }]),
        work("c", `${s} will correct the mistake with one document. Calculate the difference between the invoice sent and the correct total.`, { label: "Difference ($):", value: cents(slip.shown - (gross - disc)) }, 1,
          [`B1 ${money(slip.shown)} − ${money(gross - disc)} = ${money(slip.shown - (gross - disc))}`],
          `${c} was charged too much, so ${s} sends a credit note for ${money(slip.shown)} − ${money(gross - disc)} = ${money(slip.shown - (gross - disc))}.`)
      ]
    };
  }
  if (d === "medium" && rng.bool(0.3)) return remittance(rng, s, c);
  const many = d === "easy" ? 1 : 2;
  const rows = lines(rng, many);
  const credit = d === "medium" && rng.bool(0.35);
  const gross = rows.reduce((t, r) => t + r.total, 0);
  const disc = cents((gross * rate) / 100);
  const what = credit ? "credit note" : "invoice";
  const out: Line[] = rows.map((r, i) => ({ id: `l${i + 1}`, print: `${r.qty} ${plural(r.g)} at ${money(r.unit)} each`, values: { a: r.total } }));
  if (many > 1) out.push({ id: "sub", print: "Subtotal", values: { a: gross }, own: { a: { terms: rows.map((_, i) => ({ ref: `l${i + 1}` })) } } });
  const base = many > 1 ? "sub" : "l1";
  out.push({ id: "disc", print: `Trade discount (${rate}%)`, values: { a: disc }, own: { a: { terms: [{ ref: base, times: rate / 100 }] } } });
  out.push({ id: "tot", print: credit ? "Total credit" : "Total to pay", values: { a: cents(gross - disc) }, own: { a: { terms: [{ ref: base }, { ref: "disc", times: -1 }] } } });
  return {
    stem: credit
      ? `${c} returned goods to ${s}, who had sold them with a trade discount of ${rate}%.`
      : `${s} sells goods on credit to ${c}, with a trade discount of ${rate}%.`,
    parts: [
      statement("a", `Complete the ${what} from ${s} to ${c}.`, { title: credit ? "Credit note" : "Invoice", columns: [{ id: "a", label: "$" }], blocks: [{ id: "inv", lines: out }] },
        `${rows.map((r) => `${r.qty} × ${money(r.unit)} = ${money(r.total)}.`).join(" ")}${many > 1 ? ` Subtotal ${money(gross)}.` : ""} The trade discount is ${rate}% × ${money(gross)} = ${money(disc)}, and it is taken off: ${money(gross)} − ${money(disc)} = ${money(gross - disc)}.`),
      ...(d === "easy"
        ? [pickOne("b", "", `Who prepares the invoice?`, `${s}, the supplier`, [[`${c}, the customer`, "The customer receives the invoice."], ["The bank", "The bank does not take part in the sale."]], DOC_USE.invoice)]
        : [])
    ]
  };
});

// --- BD3: trade and cash discount -----------------------------------------------------------------

const TRADE_REASON: Point[] = [
  P("bulk", "To encourage customers to buy in large quantities (bulk)", [["bulk|large quantit*|large amount*|large order*|bigger order*|larger order*|buy more|buying more|purchase more|more goods|higher quantit*"]], [["pay early|pay quickly|prompt payment|early payment|pay on time|small order*|buy less"]]),
  P("loyal", "To reward regular customers or customers in the same trade", [["regular|loyal*|same trade|repeat|long standing|frequent*", "customer*|buyer*|business|trade|reward*"]], [["pay early|pay quickly|prompt payment|early payment|pay on time"]])
];
const CASH_REASON: Point[] = [
  P("early", "To encourage customers to pay early (promptly)", [["pay*|paid|settle*", "early|earlier|prompt*|quick*|soon*|on time|within|fast*|before the due"]], [["bulk|large quantit*|buy more|large order*|pay late|later|slow*"]])
];

export const bd3 = ask((rng, d) => {
  const [s, c] = some(rng, PEOPLE, 2);
  const trade = rng.pick([10, 15, 20, 25, 30]);
  const cash = rng.pick([2, 3, 4, 5]);
  const within = rng.pick([7, 10, 14]);
  const list = step(rng, 800, 6000, 200);
  const net = cents((list * (100 - trade)) / 100);
  const pay = cents((net * (100 - cash)) / 100);
  const terms = `${s} sold goods with a list price of ${money(list)} to ${c} on credit. The trade discount is ${trade}%.`;
  if (d === "easy") {
    const kind = rng.bool();
    return {
      stem: terms,
      parts: [
        work("a", `Calculate the amount of the invoice.`, { label: "Invoice ($):", value: net, errors: [[list - net, "This is the discount. Take it off the list price."], [cents(list * (1 + trade / 100)), "Take the discount off; do not add it."], [list, "Take off the trade discount."]] }, 1,
          [`B1 ${money(net)}`], `Trade discount: ${trade}% × ${money(list)} = ${money(list - net)}. Invoice: ${money(list)} − ${money(list - net)} = ${money(net)}.`),
        kind
          ? pickOne("b", "", "Why does a supplier offer a trade discount?", "To encourage customers to buy large quantities", [
              ["To encourage customers to pay early", "That is the reason for a cash discount."], ["To write off an irrecoverable debt", "A discount is agreed before the sale; it does not write off a debt."], ["To make up for damaged goods", "Damaged goods are dealt with by a credit note."]
            ], "A trade discount rewards buying in bulk or customers in the same trade. It is taken off before the invoice total and is not recorded in the ledger.")
          : pickOne("b", "", "Why does a supplier offer a cash discount?", "To encourage customers to pay early", [
              ["To encourage customers to buy large quantities", "That is the reason for a trade discount."], ["To reward customers who pay in notes and coins", "A cash discount is for paying early by any method."], ["To make up for damaged goods", "Damaged goods are dealt with by a credit note."]
            ], "A cash discount is offered for payment within a set time, whichever way the customer pays.")
      ]
    };
  }
  if (d === "medium") {
    const month = rng.pick([1, 3, 5, 7, 8, 10]);
    const sold = rng.int(2, 10);
    const early = iso(2026, month, sold + within - rng.int(1, 3));
    const late = iso(2026, month, sold + within + rng.int(2, 6));
    const isEarly = rng.bool(0.6);
    const reason = rng.bool();
    return {
      stem: `On ${day(iso(2026, month, sold))} ${terms.replace(/^\w/, (x) => x)} A cash discount of ${cash}% is given for payment within ${within} days.`,
      parts: [
        work("a", `${c} paid on ${day(isEarly ? early : late)}. Calculate the amount paid.`, {
          label: "Amount paid ($):", value: isEarly ? pay : net,
          errors: isEarly
            ? [[net, `The payment was within ${within} days, so the cash discount is taken too.`], [cents((list * (100 - trade - cash)) / 100), "The cash discount is taken off the invoice total, not off the list price."], [cents((list * (100 - cash)) / 100), "Take off the trade discount first."]]
            : [[pay, `The payment was more than ${within} days after the sale, so there is no cash discount.`], [cents((list * (100 - trade - cash)) / 100), "There is no cash discount, because the payment was late."], [list, "The trade discount does not depend on when the customer pays."]]
        }, 2, [`M1 invoice total: ${money(net)}`, `A1 ${money(isEarly ? pay : net)}`],
          `Invoice total: ${money(list)} less ${trade}% is ${money(net)}. ${isEarly ? `The payment was within ${within} days, so take off ${cash}% × ${money(net)} = ${money(net - pay)}: ${money(pay)}.` : `The payment was more than ${within} days after the sale, so no cash discount is given: ${money(net)}.`}`,
          [{ id: "m", label: "Invoice total ($):", answer: amount(net), marks: 1 }]),
        explain("b", "", `State one reason why ${s} offers ${reason ? "a trade" : "a cash"} discount.`, reason ? TRADE_REASON : CASH_REASON, 1,
          "A trade discount is for buying in bulk or for customers in the same trade. A cash discount is for paying early. The two reasons are easily swapped.")
      ]
    };
  }
  const p1 = work("a", `${c} paid within ${within} days. The amount paid was ${money(pay)}. Calculate the total of the invoice.`, {
    label: "Invoice total ($):", value: net, errors: [[cents(pay * (1 + cash / 100)), `The payment is ${100 - cash}% of the invoice, so divide by ${100 - cash}%; do not add ${cash}% of the payment.`], [pay, "This is after the cash discount."]]
  }, 1, [`B1 ${money(pay)} ÷ ${(100 - cash) / 100} = ${money(net)}`], `The payment is ${100 - cash}% of the invoice total, so the invoice total is ${money(pay)} ÷ ${(100 - cash) / 100} = ${money(net)}.`);
  const p2 = work("b", "Calculate the list price of the goods.", { label: "List price ($):", value: list, errors: [[cents(net * (1 + trade / 100)), `The invoice is ${100 - trade}% of the list price, so divide; do not add ${trade}% of the invoice.`]] }, 1,
    [`B1 ${money(list)}, or their invoice total ÷ ${(100 - trade) / 100}`], `The invoice total is ${100 - trade}% of the list price: ${money(net)} ÷ ${(100 - trade) / 100} = ${money(list)}.`);
  p2.boxes[0].ft = { kind: "expression", value: `x/${(100 - trade) / 100}`, inputs: { x: "a/v" }, accuracy: { kind: "dp", dp: 0 } };
  const p3 = work("c", `Calculate the discount that ${s} records in the ledger.`, { label: "Discount ($):", value: cents(net - pay), errors: [[cents(list - net), "A trade discount is never recorded in the ledger."], [cents(list - pay), "Only the cash discount is recorded."]] }, 1,
    [`B1 ${money(net - pay)}, or their invoice total − ${money(pay)}`], `Only the cash discount is recorded, as discount allowed: ${money(net)} − ${money(pay)} = ${money(net - pay)}.`);
  p3.boxes[0].ft = { kind: "expression", value: `x-${pay}`, inputs: { x: "a/v" } };
  return { stem: `${s} sold goods to ${c} on credit, with a trade discount of ${trade}%. A cash discount of ${cash}% is given for payment within ${within} days.`, parts: [p1, p2, p3] };
});

// --- BD4: statement of account ----------------------------------------------------------------------

export const bd4 = ask((rng, d) => {
  const [s, c] = some(rng, PEOPLE, 2);
  const month = rng.int(1, 12);
  const at = (n: number) => iso(2026, month, n);
  const open = step(rng, 200, 1500, 20);
  const inv1 = step(rng, 300, 1800, 20);
  const inv2 = step(rng, 200, 1400, 20);
  const ret = step(rng, 20, 180, 10);
  const pct = rng.pick([2, 4, 5]);
  const disc = cents((open * pct) / 100);
  type E = { on: string; text: string; by: number };
  const full: E[] = [
    { on: at(rng.int(3, 6)), text: `Invoice 0${rng.int(41, 49)}`, by: inv1 },
    { on: at(rng.int(8, 11)), text: `Credit note 0${rng.int(11, 19)}`, by: -ret },
    { on: at(rng.int(13, 16)), text: "Payment received", by: -(open - disc) },
    { on: at(rng.int(13, 16)), text: "Discount allowed", by: -disc },
    { on: at(rng.int(19, 25)), text: `Invoice 0${rng.int(51, 59)}`, by: inv2 }
  ];
  full[3].on = full[2].on;
  const events = d === "easy" ? [full[0], full[1], { ...full[2], by: -open }] : full;
  let bal = open;
  const running = events.map((e) => (bal = cents(bal + e.by)));
  const due = running[running.length - 1];
  const signs = events.map((e) => `${e.by > 0 ? "+" : "−"} ${money(Math.abs(e.by))}`).join(" ");
  const table = statement("a", "Complete the balance after each transaction.", {
    title: `Statement of account: ${c}, ${MONTHS[month - 1]} 2026`,
    columns: [{ id: "a", label: "Balance $" }],
    blocks: [{
      id: "st",
      lines: [
        { id: "open", print: `${day(at(1), false)}  Balance b/d`, values: { a: open }, given: true },
        ...events.map((e, i): Line => ({
          id: `e${i + 1}`, print: `${day(e.on, false)}  ${e.text}  ${money(Math.abs(e.by))}`, label: `Balance after ${e.text.toLowerCase()}`, values: { a: running[i] },
          ...(i > 0 ? { own: { a: { plus: e.by, terms: [{ ref: `e${i}` }] } } } : {})
        }))
      ]
    }]
  }, `Invoices add to what ${c} owes. Credit notes, payments and discounts take away from it. ${money(open)} ${signs} = ${money(due)}.`);
  if (d === "easy") {
    return {
      stem: `${s} sells goods on credit to ${c} and sends a statement of account at the end of each month.`,
      parts: [
        table,
        pickOne("b", "", "Why is a statement of account sent?", "To show the customer the transactions and the amount owed", [
          ["To ask the supplier for goods", "That is a purchase order."], ["To show which invoices a payment covers", "That is a remittance advice."], ["To reduce the amount owed for returned goods", "That is a credit note."]
        ], DOC_USE.statement)
      ]
    };
  }
  if (d === "medium") {
    return {
      stem: `${s} sells goods on credit to ${c} and sends a statement of account at the end of each month.`,
      parts: [table, work("b", `Calculate the cash discount as a percentage of the amount owed on ${day(at(1))}.`, { label: "Cash discount (%):", value: pct }, 1, [`B1 ${money(disc)} ÷ ${money(open)} × 100 = ${pct}%`], `${money(disc)} ÷ ${money(open)} × 100 = ${pct}%.`)]
    };
  }
  // hard: one amount is missing and has to be found from the balances around it
  const gap = rng.pick([0, 1]);
  const shown = events.map((e, i) => `${day(e.on, false)}: ${i === gap ? "?" : `${e.text}, ${money(Math.abs(e.by))}`}, balance ${money(running[i])}`);
  const kinds = { inv: "An invoice", credit: "A credit note", pay: "A payment received", open: "A balance brought down" };
  const right = gap === 0 ? kinds.inv : kinds.credit;
  return {
    stem: `${s} sent ${c} this statement of account for ${MONTHS[month - 1]} 2026. One entry cannot be read.\n${day(at(1), false)}: Balance b/d, ${money(open)}\n${shown.join("\n")}\n${c} returned some goods during the month and made one payment.`,
    parts: [
      work("a", "Calculate the amount that cannot be read.", { label: "Amount ($):", value: Math.abs(events[gap].by), errors: [[running[gap], "This is the balance after the entry, not the entry."]] }, 1,
        [`B1 difference between ${money(gap === 0 ? open : running[0])} and ${money(running[gap])}`], `The balance changed from ${money(gap === 0 ? open : running[0])} to ${money(running[gap])}, a difference of ${money(Math.abs(events[gap].by))}.`),
      pickOne("b", "", "Which entry is it?", right, Object.values(kinds).filter((k) => k !== right).map((k): [string, string] => [k, gap === 0 ? "The balance rose, so more was bought on credit." : "The balance fell, and the only payment is shown on another line."]), gap === 0 ? "The amount owed went up, so it is an invoice." : "The amount owed went down. The payment is already shown, so this is the credit note for the goods returned."),
      work("c", `${c} pays the whole of the final balance and is given a cash discount of ${pct}%. Calculate the payment.`, { label: "Payment ($):", value: cents((due * (100 - pct)) / 100), errors: [[due, "Take off the cash discount."], [cents((due * pct) / 100), "This is the discount, not the payment."]] }, 2,
        [`M1 discount: ${pct}% × ${money(due)} = ${money((due * pct) / 100)}`, `A1 ${money((due * (100 - pct)) / 100)}`], `The discount is ${pct}% × ${money(due)} = ${money((due * pct) / 100)}, so the payment is ${money(due)} − ${money((due * pct) / 100)} = ${money((due * (100 - pct)) / 100)}.`,
        [{ id: "m", label: "Discount ($):", answer: amount((due * pct) / 100), marks: 1 }])
    ]
  };
});

export { TRADE_REASON, CASH_REASON };
