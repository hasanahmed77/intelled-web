// The petty cash book (spec 2F): the imprest system, writing the book up, and why it is kept.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, day, daysIn, explain, inOrder, iso, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, step, work, type Pattern, type Point } from "./common";
import { event, own, statement, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const IMPREST = "Under the imprest system the petty cash starts each period with a fixed amount (the imprest). At the end, exactly what was spent is put back, so the next period starts with the same amount.";

// --- PC1: the imprest system ----------------------------------------------------------------------------

export const pc1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const float = rng.pick([100, 120, 150, 200, 250, 300]);
  const month = MONTHS[rng.int(0, 11)];
  const spent = cents(rng.int(Math.round(float * 0.8), Math.round(float * 1.8)) / 2);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and keeps petty cash on the imprest system, with an imprest of ${money(float)}.`;
  if (d === "easy") {
    return {
      stem: `${stem} In ${month}, ${money(spent)} was spent from petty cash.`,
      parts: [
        work("a", "Calculate the petty cash left at the end of the month.", { label: "Cash left ($):", value: float - spent, errors: [[spent, "This is the amount spent."], [float + spent, "Take the spending off the imprest."]] }, 1, [`B1 ${money(float)} − ${money(spent)} = ${money(float - spent)}`], `${money(float)} − ${money(spent)} = ${money(float - spent)}.`),
        work("b", "State the amount needed to restore the imprest.", { label: "Amount ($):", value: spent, errors: [[float - spent, "This is the cash left. The amount put back is what was spent."], [float, "Only the amount spent is put back, not the whole imprest."]] }, 1, [`B1 ${money(spent)}`], `${IMPREST} Here that is ${money(spent)}.`)
      ]
    };
  }
  if (d === "medium") {
    const back = cents(rng.int(6, 30) / 2);
    const [n, m] = some(rng, ["postage", "travel", "stationery", "cleaning", "refreshments"], 2);
    const part = cents(Math.round(spent * rng.pick([0.4, 0.5, 0.6]) * 2) / 2);
    return {
      stem: `${stem} In ${month}, ${money(part)} was spent on ${n} and ${money(spent - part)} on ${m}. An employee paid ${money(back)} into petty cash for private photocopies.`,
      parts: [
        work("a", "Calculate the petty cash left at the end of the month.", { label: "Cash left ($):", value: float - spent + back, errors: [[float - spent, "Add the money the employee paid in."], [float - spent - back, "The employee paid money in, so add it."]] }, 2,
          [`M1 total spent: ${money(spent)}`, `A1 ${money(float - spent + back)}`], `Spent: ${money(part)} + ${money(spent - part)} = ${money(spent)}. Cash left: ${money(float)} − ${money(spent)} + ${money(back)} = ${money(float - spent + back)}.`,
          [{ id: "m", label: "Total spent ($):", answer: amount(spent), marks: 1 }]),
        work("b", "Calculate the amount needed to restore the imprest.", { label: "Amount ($):", value: spent - back, errors: [[spent, "The employee's money is already in the petty cash, so less is needed."], [float - spent + back, "This is the cash left, not the amount to put back."], [spent + back, "The employee paid money in, so less is needed."]] }, 1,
          [`B1 ${money(float)} − ${money(float - spent + back)} = ${money(spent - back)}`], `The cash has to go back up to ${money(float)}: ${money(float)} − ${money(float - spent + back)} = ${money(spent - back)}.`)
      ]
    };
  }
  const v = [0.35, 0.25, 0.15].map((x) => cents(Math.round(spent * x * 2) / 2));
  const lost = cents(spent - v[0] - v[1] - v[2]);
  const more = float + rng.pick([50, 100]);
  return {
    stem: `${stem} At the end of ${month} there was ${money(float - spent)} in the petty cash box. There were vouchers for ${money(v[0])}, ${money(v[1])} and ${money(v[2])}, but one voucher was missing. No other money was received.`,
    parts: [
      work("a", "Calculate the amount of the missing voucher.", { label: "Missing voucher ($):", value: lost, errors: [[spent, "This is the total spent. Take off the three vouchers."], [v[0] + v[1] + v[2], "This is the total of the three vouchers found."]] }, 2,
        [`M1 total spent: ${money(float)} − ${money(float - spent)} = ${money(spent)}`, `A1 ${money(lost)}`], `Total spent: ${money(float)} − ${money(float - spent)} = ${money(spent)}. The vouchers found add up to ${money(v[0] + v[1] + v[2])}, so the missing one is ${money(lost)}.`,
        [{ id: "m", label: "Total spent ($):", answer: amount(spent), marks: 1 }]),
      work("b", `${owner} decides to raise the imprest to ${money(more)}. Calculate the amount to be put into the petty cash.`, { label: "Amount ($):", value: more - (float - spent), errors: [[spent, `This only takes the cash back to ${money(float)}.`], [more - float, "Put back what was spent as well."]] }, 1,
        [`B1 ${money(more)} − ${money(float - spent)} = ${money(more - float + spent)}`], `The cash has to rise from ${money(float - spent)} to ${money(more)}: ${money(more - float + spent)}.`)
    ]
  };
});

// --- PC2: write up the petty cash book ----------------------------------------------------------------------

type Cat = "Postage" | "Travel" | "Stationery" | "Cleaning" | "Refreshments";
const BUY: Record<Cat, Array<[string, string[]]>> = {
  Postage: [["Stamps", ["Postage stamps"]], ["Parcel post", ["Parcel", "Posting a parcel"]]],
  Travel: [["Taxi fare", ["Taxi", "Taxi fares"]], ["Bus fares", ["Bus fare", "Bus"]], ["Train fare", ["Train", "Train fares", "Train ticket"]]],
  Stationery: [["Envelopes", ["Envelope"]], ["Printer paper", ["Paper"]], ["Pens", ["Pen"]]],
  Cleaning: [["Window cleaning", ["Window cleaner", "Windows"]], ["Cleaning materials", ["Cleaning material"]]],
  Refreshments: [["Tea and coffee", ["Tea", "Coffee", "Tea coffee"]], ["Milk", []]]
};
const CATS = Object.keys(BUY) as Cat[];

export const pc2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const month = rng.int(1, 12);
  const end = iso(2026, month, daysIn(month, 2026));
  const float = rng.pick([100, 120, 150, 200]);
  const cats = some(rng, CATS, d === "easy" ? 2 : 4).sort((a, b) => CATS.indexOf(a) - CATS.indexOf(b));
  const wanted: Cat[] = d === "easy" ? [cats[0], cats[0], cats[1], cats[1]] : [...cats, rng.pick(cats.slice(0, 2))];
  const used = new Set<string>();
  const vouchers = wanted.map((cat) => {
    const [text, accept] = rng.pick(BUY[cat].filter(([t]) => !used.has(t)));
    used.add(text);
    // half-dollar amounts that always leave cash in the box
    return { cat, text, accept, value: cents(rng.int(12, Math.floor((float * 1.6) / wanted.length)) / 2) };
  });
  const back = d === "hard" ? cents(rng.int(4, 20) / 2) : 0;
  const spent = cents(vouchers.reduce((t, v) => t + v.value, 0));
  const left = cents(float - spent + back);
  const id = (c: Cat) => c.toLowerCase();
  const staff = rng.pick(PEOPLE.filter((p) => p !== owner));
  const columns = [{ id: "in", label: "Received $" }, { id: "tot", label: "Total paid $" }, ...cats.map((c) => ({ id: id(c), label: `${c} $` }))];
  const paidIn = columns.slice(1).map((c) => c.id);
  const when = some(rng, Array.from({ length: 26 }, (_, i) => i + 2), vouchers.length + 1).sort((a, b) => a - b);
  const order = rng.shuffle([...vouchers.map((v) => `Paid ${money(v.value)} for ${/fare$/.test(v.text) ? "a " : ""}${v.text.toLowerCase()}`), ...(back ? [`${staff}, an employee, paid ${money(back)} into petty cash for private photocopies`] : [])]);
  const totals: Record<string, number> = { tot: spent };
  for (const c of cats) totals[id(c)] = cents(vouchers.filter((v) => v.cat === c).reduce((t, v) => t + v.value, 0));
  const receipts: Line[] = back ? [{ id: "staff", label: "Photocopies", accept: [staff, "Private photocopies", "Photocopying", "Photocopy", `${staff} photocopies`, "Employee"], values: { in: back } }] : [];
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)} and keeps petty cash on the imprest system. On ${day(iso(2026, month, 1))} the petty cash was ${money(float)}, the full imprest. These items took place in ${MONTHS[month - 1]}:\n${order.map((t, i) => event(iso(2026, month, when[i]), t)).join("\n")}\nOn ${day(nextDay(end))} the imprest was restored.`,
    parts: [
      statement("a", `Prepare the petty cash book for ${MONTHS[month - 1]} 2026, with analysis columns for ${cats.map((c) => c.toLowerCase()).join(", ").replace(/, ([^,]+)$/, " and $1")}. Enter each payment in the total column and in its analysis column.`, {
        title: `${owner}: petty cash book, ${MONTHS[month - 1]} 2026`, columns, names: [],
        blocks: [
          { id: "rec", title: "Receipts", columns: ["in"], spare: 1, lines: [{ id: "open", print: `${day(iso(2026, month, 1), false)}  Balance b/d`, values: { in: float }, given: true }, ...receipts] },
          { id: "pay", title: "Payments", columns: paidIn, spare: 1, lines: vouchers.map((v, i): Line => ({ id: `v${i + 1}`, label: v.text, accept: [...v.accept, v.cat], values: { tot: v.value, [id(v.cat)]: v.value } })) },
          { id: "sum", columns: paidIn, lines: [{ id: "totals", print: "Totals", values: totals, own: Object.fromEntries(Object.keys(totals).map((c) => [c, own("#pay")])) }] },
          { id: "end", columns: ["tot"], lines: [{ id: "cd", print: `${day(end, false)}  Balance c/d`, label: "Balance c/d", values: { tot: left }, own: { tot: { terms: [{ ref: "#rec", column: "in" }, { ref: "totals", times: -1 }] } } }] },
          { id: "next", columns: ["in"], lines: [
            { id: "bd", print: `${day(nextDay(end), false)}  Balance b/d`, label: "Balance b/d", values: { in: left }, own: { in: { terms: [{ ref: "cd", column: "tot" }] } } },
            { id: "bank", print: `${day(nextDay(end), false)}  Bank (to restore the imprest)`, label: "Bank, to restore the imprest", values: { in: cents(float - left) }, own: { in: { plus: float, terms: [{ ref: "bd", times: -1 }] } } }
          ] }
        ]
      }, `The payments add up to ${money(spent)}, and the analysis columns add up to the same total. The balance is ${money(float)}${back ? ` + ${money(back)}` : ""} − ${money(spent)} = ${money(left)}. To go back up to ${money(float)}, ${money(float - left)} is needed from the bank.`)
    ]
  };
});

// --- PC3: why keep it, and how to control it ----------------------------------------------------------------

const WHY: Point[] = [
  P("cashbook", "To keep small payments out of the main cash book, so that it has fewer entries", [
    ["cash book|main book|main cash book", "small*|minor|too many|clutter*|less detail|fewer|reduce*|overload*|simplif*"], ["fewer entries|less entries|reduce* the number of entries|reduce* entries", "cash book|ledger*|nominal ledger"]
  ], [["more entries|more detail in the cash book|large payment*"]]),
  P("delegate", "To let another member of staff deal with small payments, which trains them and saves the cashier's time", [
    ["junior|another person|another member|delegat*|other staff|someone else|member of staff", "handle*|deal*|responsib*|manage*|look after|charge|train*|do|pay*|record*|keep*"], ["save* time|less time|frees time|free up time", "cashier|main|chief|owner|accountant|bookkeeper"]
  ]),
  P("analysis", "To analyse small expenses, so that only the totals are posted to the ledger", [["total*", "ledger*|post*|account*"], ["analys*|categor*|classif*", "expens*|payment*|spending|costs|columns"]]),
  P("quick", "To pay small amounts for which a cheque or bank transfer would not be practical", [["small*|minor|petty|low value", "cheque*|bank transfer*|not practical|quick*|easily|card*|convenient*|immediate*"]], [["large payment*"]])
];
type Control = { ask: string; point: Point; note: string };
const CONTROLS: Control[] = [
  { ask: "Explain why a petty cash voucher should be signed before money is paid out.", point: P("signed", "To show that the payment has been authorised, which helps to prevent theft or fraud", [
    ["authoris*|authoriz*|approv*|permission|evidence|proof|prove*|genuine", "pay*|spen*|money|amount|expens*|claim*|receiv*|voucher"], ["prevent*|stop*|reduce*|avoid*|deter*", "theft|fraud*|steal*|stolen|misus*"]
  ], [["not authoris*|not approved|increase* fraud|increase* theft|more fraud|more theft"]]), note: "A signature shows who approved the payment and who received the money." },
  { ask: "Explain why receipts should be attached to petty cash vouchers.", point: P("receipt", "To give evidence of what was bought and how much was paid", [
    ["evidence|proof|prove*|verif*|check*|confirm*|support*|show*", "paid|payment*|spen*|bought|amount|purchase*|transaction*|money|expense*"]
  ], [["not bought|not prove|not spent"]]), note: "A receipt proves that the money was spent on the business, and how much." },
  { ask: "Explain how the imprest system helps to control petty cash.", point: P("imprest", "The cash left and the vouchers should always add up to the imprest, so errors or theft are found quickly", [
    ["cash|balance|money|amount", "voucher*|receipt*", "equal*|add up|adds up|agree*|match*|total*|same as|come to"], ["limit*|fixed|maximum|set amount|only a certain", "spen*|cash|amount|money|held|theft|stolen"], ["easy to check|easily check*|quick to check|can be checked", "cash|balance|money|imprest|amount"]
  ], [["no limit|unlimited|not equal|not agree|not match"]]), note: "At any time, cash in the box + vouchers = the imprest. Only a small fixed amount is at risk." }
];

export const pc3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const float = rng.pick([80, 100, 120, 150, 200, 250]);
  if (d === "easy") {
    const second = rng.pick([
      ["What is the imprest?", "The fixed amount of petty cash at the start of each period", [["The amount spent from petty cash in the period", "That is the amount put back to restore the imprest."], ["The petty cash left at the end of the period", "The imprest is the amount at the start."], ["The largest payment allowed from petty cash", "There may be a limit on each payment, but it is not called the imprest."]]],
      ["Which document supports each payment from petty cash?", "Petty cash voucher", [["Credit note", "A credit note reduces the amount owed by a credit customer."], ["Remittance advice", "A remittance advice is sent with a payment to a supplier."], ["Statement of account", "A statement of account lists a credit customer's transactions."]]],
      ["Which payment would be made from petty cash?", "Stamps costing $6", [["A new delivery van", "That is a large payment, made from the bank."], ["The monthly rent of the shop", "That is a large payment, made from the bank."], ["A payment of $900 to a credit supplier", "That is a large payment, made from the bank."]]]
    ] as Array<[string, string, Array<[string, string]>]>);
    return {
      stem: `${owner} owns ${shop} and keeps a petty cash book with an imprest of ${money(float)}.`,
      parts: [
        pickOne("a", "", "What is the purpose of a petty cash book?", "To record small cash payments", [
          ["To record all payments made in cash", "Larger cash payments go in the cash book."], ["To record goods bought on credit", "That is the purpose of the purchases day book."], ["To record money paid into the bank", "That goes in the cash book."]
        ], "The petty cash book records small payments, so that they do not fill up the main cash book."),
        pickOne("b", "", second[0], second[1], second[2], IMPREST)
      ]
    };
  }
  const paid = rng.pick(["bus fares, tea and stamps", "taxi fares, milk and envelopes", "cleaning materials, stamps and pens", "parcel post, coffee and bus fares"]);
  if (d === "medium") {
    return {
      stem: `${owner} owns ${shop}. Small amounts for ${paid} are paid from the till and recorded in the main cash book.`,
      parts: [explain("a", "", `State two reasons why ${owner} should keep a petty cash book.`, WHY, 2, "A petty cash book keeps small payments out of the cash book, can be looked after by another member of staff, and analyses the expenses so that only totals are posted.")]
    };
  }
  const [c1, c2] = some(rng, CONTROLS, 2);
  const cash = cents(rng.int(20, float) / 2);
  const short = rng.int(2, 9);
  const seen = cents(float - cash - short);
  return {
    stem: `${owner} owns ${shop} and keeps petty cash on the imprest system, with an imprest of ${money(float)}. It is used to pay for ${paid}.`,
    parts: [
      explain("a", "", c1.ask, [c1.point], 1, c1.note),
      explain("b", "", c2.ask, [c2.point], 1, c2.note),
      work("c", `One day the petty cash box holds ${money(cash)} in cash and vouchers for ${money(seen)}. No money has been received. Calculate the amount of cash that is missing.`, { label: "Missing ($):", value: short, errors: [[cents(float - cash), "Some of this was spent: the vouchers show how much."], [cents(float - seen), "This is the cash there should be. Compare it with the cash in the box."]] }, 1,
        [`B1 ${money(float)} − ${money(cash)} − ${money(seen)} = ${money(short)}`], `Cash and vouchers should add up to ${money(float)}. They add up to ${money(cash + seen)}, so ${money(short)} is missing.`)
    ]
  };
});

export { CONTROLS as PETTY_CONTROLS, WHY as PETTY_WHY };
