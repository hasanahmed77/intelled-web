// Bank reconciliation (spec 3H, 3I): terms and purpose, bringing the cash book up to date, the statement.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { day, daysIn, explain, inOrder, iso, matchUp, money, MONTHS, nextDay, PEOPLE, pickOne, SHOPS, some, step, tickOne, work, type Pattern, type Point } from "./common";
import { accountNames } from "./entries";
import { account, own, statement, type Item, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const monthEnd = (rng: Rng) => {
  const month = rng.int(1, 12);
  const year = rng.pick([2025, 2026, 2027]);
  return iso(year, month, daysIn(month, year));
};
const monthOf = (end: string) => MONTHS[Number(end.split("-")[1]) - 1];

// --- BR1: terms and purpose -------------------------------------------------------------------------------------------

const TERMS: Record<string, string> = {
  "Unpresented cheque": "A cheque entered in the cash book that has not yet been paid by the bank",
  "Outstanding lodgement": "Money paid in and entered in the cash book that is not yet on the bank statement",
  "Standing order": "A fixed amount that the bank pays regularly on the account holder's instruction",
  "Direct debit": "An amount, which can change, that the receiver takes from the account with permission",
  "Dishonoured cheque": "A cheque that the bank refuses to pay",
  "Credit transfer": "Money that is paid straight into the bank account by someone else",
  "Bank charges": "An amount the bank takes for running the account"
};
export const BR_USES: Point[] = [
  P("errors", "To find errors or omissions in the cash book or on the bank statement", [["error*|mistake*|omission*|omitted|missing|missed|left out|not recorded", "cash book|bank statement|bank|records|account"], ["cash book", "accura*|correct*|check*"]], [["all errors|every error|trial balance|no errors"]]),
  P("update", "To bring the cash book up to date with items that are only on the bank statement, such as bank charges", [["cash book", "update*|up to date|up-to-date"], ["bank charge*|direct debit*|standing order*|interest|credit transfer*|dishonoured", "record*|enter*|includ*|cash book|not been recorded|find*|identif*"]], [["update* the bank statement"]]),
  P("true", "To know the correct bank balance", [["bank balance|cash balance|balance at bank|balance in the bank|money in the bank|amount in the bank", "correct*|true|actual|right|accurate|real|know*|exact"]], [["higher balance|increase*"]]),
  P("fraud", "To help to detect fraud or theft", [["fraud*|theft|stolen|stealing|dishonest*", "detect*|find*|prevent*|deter*|reveal*|discover*|identif*|reduc*|spot*|help*"]], [["increase* fraud|more fraud"]]),
  P("late", "To identify cheques that have not been presented and lodgements not yet credited", [["unpresented|not presented|not been presented|outstanding|not yet credited|uncredited|stale", "cheque*|lodgement*|deposit*|item*"], ["explain*|reason*|cause*", "difference*"]])
];
const ONLY_BANK = "The bank recorded these first, so the cash book must be brought up to date.";
const TIMING = "Unpresented cheques and outstanding lodgements are already in the cash book. The bank has not caught up yet, so they go in the reconciliation statement.";

export const br1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const terms = rng.shuffle(Object.keys(TERMS));
  if (d === "easy") {
    const [t, u, ...rest] = terms;
    return {
      stem: `${owner} owns ${shop} and compares the cash book with the bank statement each month.`,
      parts: [
        pickOne("a", "", `What is this called?\n${TERMS[t]}`, t, rest.slice(0, 3).map((w): [string, string] => [w, `${TERMS[w]}.`]), `${t}: ${TERMS[t][0].toLowerCase()}${TERMS[t].slice(1)}.`),
        pickOne("b", "", `What is ${/^(Unpr|Outs)/.test(u) ? "an" : u === "Bank charges" ? "meant by" : "a"} ${u.toLowerCase()}?`, TERMS[u], rest.slice(1, 4).map((w): [string, string] => [TERMS[w], `This is ${w === "Bank charges" ? "" : /^(Unpr|Outs)/.test(w) ? "an " : "a "}${w.toLowerCase()}.`]), `${u}: ${TERMS[u][0].toLowerCase()}${TERMS[u].slice(1)}.`)
      ]
    };
  }
  if (d === "medium") {
    return {
      stem: `${owner} owns ${shop} and compares the cash book with the bank statement each month.`,
      parts: [matchUp("a", "", "Match each term to its meaning.", terms.slice(0, 5).map((t): [string, string] => [t, TERMS[t]]), 5, terms.slice(0, 5).map((t) => `${t}: ${TERMS[t][0].toLowerCase()}${TERMS[t].slice(1)}.`).join("\n"), [TERMS[terms[5]]])]
    };
  }
  const book = some(rng, ["Bank charges", "Interest paid by the bank", "A direct debit for insurance", "A standing order for rent", "A dishonoured cheque", "A credit transfer from a customer"], 3);
  const later = ["An unpresented cheque", "An outstanding lodgement"];
  return {
    stem: `${owner} owns ${shop}. The balance in the cash book is different from the balance on the bank statement.`,
    parts: [
      explain("a", "", `State two reasons why ${owner} should prepare a bank reconciliation statement.`, BR_USES, 2, "It finds errors, brings the cash book up to date, confirms the correct bank balance and helps to detect fraud."),
      tickOne("b", "", "Tick to show where each item is dealt with.", ["Entered in the cash book", "Shown in the reconciliation statement"], rng.shuffle([...book.map((t): [string, string] => [t, "Entered in the cash book"]), ...later.map((t): [string, string] => [t, "Shown in the reconciliation statement"])]), 5, `Charges, interest, direct debits, standing orders, credit transfers and dishonoured cheques: ${ONLY_BANK[0].toLowerCase()}${ONLY_BANK.slice(1)} ${TIMING}`)
    ]
  };
});

// --- BR2: update the cash book ---------------------------------------------------------------------------------------------

type News = { text: string; label: string; side: "dr" | "cr"; range: [number, number, number]; note: string; accept?: string[]; times?: 2 };
const NEWS: News[] = [
  { text: "Bank charges of {m}", label: "Bank charges", side: "cr", range: [10, 90, 1], note: "Bank charges are taken out of the account: credit.", accept: ["Charges"] },
  { text: "Bank interest received of {m}", label: "Bank interest", side: "dr", range: [10, 90, 1], note: "Interest received is money in: debit.", accept: ["Interest", "Interest received", "Interest receivable"] },
  { text: "A credit transfer of {m} from {p}, a credit customer", label: "{p}", side: "dr", range: [160, 940, 10], note: "A credit transfer from a customer is money in: debit, with the customer's name." },
  { text: "A direct debit of {m} for insurance", label: "Insurance", side: "cr", range: [60, 380, 5], note: "A direct debit is money out: credit, with the name of the expense." },
  { text: "A standing order of {m} for rent", label: "Rent", side: "cr", range: [300, 1200, 10], note: "A standing order is money out: credit, with the name of the expense." },
  { text: "A cheque for {m} from {p}, a credit customer, returned by the bank as dishonoured", label: "{p}", side: "cr", range: [80, 640, 10], note: "A dishonoured cheque was entered as money in, so it is taken out again: credit, with the customer's name.", accept: ["Dishonoured cheque", "Trade receivables"] }
];
const SLIPS: News[] = [
  { text: "A cheque for {t} paid to {p}, a credit supplier, which was entered in the cash book as {w}", label: "{p}", side: "cr", range: [0, 0, 0], note: "Only the difference is missing from the payments: credit.", accept: ["Error", "Correction of error", "Correction", "Trade payables"] },
  { text: "A receipt of {m} from {p}, a credit customer, which was entered on the payments side of the cash book", label: "{p}", side: "dr", range: [80, 480, 10], times: 2, note: "The receipt was taken off instead of added. Debit twice the amount: once to cancel the mistake and once to record the receipt.", accept: ["Error", "Correction of error", "Correction", "Trade receivables"] }
];

export const br2 = ask((rng, d) => {
  const [owner, ...people] = some(rng, PEOPLE, 9);
  const end = monthEnd(rng);
  const news = d === "easy" ? some(rng, NEWS.slice(0, 5), 3) : d === "medium" ? some(rng, NEWS, 5) : [...some(rng, NEWS, 3), ...SLIPS];
  const used = new Set<number>();
  const told = rng.shuffle(news).map((n, i) => {
    const p = people[i];
    let m = 0;
    let right = 0;
    do {
      if (n.range[0] === 0) {
        const [x, y] = some(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((a, b) => b - a);
        right = 100 * x + 10 * y;
        m = 90 * (x - y);
      } else m = step(rng, ...n.range);
    } while (used.has(m * (n.times ?? 1)));
    used.add(m * (n.times ?? 1));
    const put = (t: string) => t.replaceAll("{p}", p).replaceAll("{t}", money(right)).replaceAll("{w}", money(right - m)).replaceAll("{m}", money(m));
    const label = put(n.label);
    return { text: put(n.text), note: n.note, side: n.side, item: { label, amount: m * (n.times ?? 1), accept: [...accountNames(label), ...(n.accept ?? [])] } as Item, who: p };
  });
  const move = told.reduce((t, x) => t + (x.side === "dr" ? x.item.amount : -x.item.amount), 0);
  // hard may start or end overdrawn; the balance is never close to nil
  let open = step(rng, 1400, 7800, 10) + rng.int(0, 9);
  if (d === "hard" && rng.bool()) open = -(step(rng, 200, 1900, 10) + rng.int(0, 9));
  if (Math.abs(open + move) < 60) open += open > 0 ? 300 : -300;
  const dr: Item[] = [];
  const cr: Item[] = [];
  (open > 0 ? dr : cr).push({ id: "open", label: "Balance b/d", amount: Math.abs(open) });
  for (const t of told) (t.side === "dr" ? dr : cr).push(t.item);
  const cheque = step(rng, 90, 780, 10);
  const facts = told.map((t) => `${t.text}.`);
  const ignore = `Cheque for ${money(cheque)} paid to ${people[7]}, entered in the cash book but not yet presented.`;
  const shown = d === "easy" ? facts : rng.shuffle([...facts, ignore]);
  const final = open + move;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(end)} the bank column of the cash book had a ${open > 0 ? "debit" : "credit"} balance of ${money(Math.abs(open))}${open < 0 ? " (an overdraft)" : ""}. ${owner} compared it with the bank statement and found:\n${shown.join("\n")}${d === "easy" ? "\nNone of these had been entered in the cash book." : ""}`,
    parts: [
      account("a", `Bring the bank account in the cash book up to date. Balance it and bring down the balance.${d === "easy" ? "" : " Leave out any item that does not need an entry."}`, {
        title: "Cash Book (bank)", names: told.map((t) => t.who), dr, cr, carry: { on: end, next: nextDay(end) }
      }, `${told.map((t) => t.note).join("\n")}${d === "easy" ? "" : "\nThe unpresented cheque is already in the cash book, so it needs no entry."}\nThe updated balance is ${money(Math.abs(final))}${final < 0 ? ", an overdraft, so it is brought down as a credit" : ", money in the bank, so it is brought down as a debit"}.`)
    ]
  };
});

// --- BR3: the statement ------------------------------------------------------------------------------------------------------

const CHEQUE = ["Unpresented cheque", "Cheque", "Cheque not presented", "Cheques not yet presented"];
const LODGED = ["Outstanding lodgement", "Lodgement", "Bank lodgement not credited", "Lodgement not yet credited", "Uncredited lodgement"];

export const br3 = ask((rng, d) => {
  const [owner, ...people] = some(rng, PEOPLE, 6);
  const end = monthEnd(rng);
  const month = monthOf(end);
  const n = { easy: { cheques: 1, lodged: 1 }, medium: { cheques: 2, lodged: 1 }, hard: { cheques: 2, lodged: 2 } }[d];
  const amounts = new Set<number>();
  while (amounts.size < n.cheques + n.lodged) amounts.add(step(rng, 90, 980, 5));
  const list = [...amounts];
  const cheques = list.slice(0, n.cheques).map((m, i) => ({ m, who: people[i] }));
  const lodged = list.slice(n.cheques);
  const add = cheques.reduce((t, c) => t + c.m, 0);
  const less = lodged.reduce((t, m) => t + m, 0);
  const kind = d === "hard" ? rng.pick(["overdraft", "back", "update"] as const) : "plain";
  let book = step(rng, 1300, 8200, 5) + rng.int(0, 4);
  if (kind === "overdraft") {
    book = -(step(rng, 200, 1500, 5) + rng.int(0, 4));
    if (Math.abs(book + add - less) < 40) book -= 200;
  }
  const bank = book + add - less;
  const say = (v: number) => (v < 0 ? `an overdraft of ${money(-v)}` : money(v));
  const facts = rng.shuffle([
    ...cheques.map((c) => `Cheque for ${money(c.m)} paid to ${c.who}, not yet presented to the bank.`),
    ...lodged.map((m, i) => `Cash of ${money(m)} paid into the bank on ${day(iso(Number(end.slice(0, 4)), Number(end.slice(5, 7)), Number(end.slice(8)) - i), false)}, not yet on the bank statement.`)
  ]);
  const rows = {
    cheques: cheques.map((c, i): Line => ({ id: `ch${i + 1}`, label: "Unpresented cheques", accept: [...CHEQUE, c.who, `Unpresented cheque ${c.who}`, `Cheque ${c.who}`], values: { a: c.m } })),
    lodged: lodged.map((m, i): Line => ({ id: `lo${i + 1}`, label: "Outstanding lodgements", accept: LODGED, values: { a: m } }))
  };
  const reconcile = (id: string, back: boolean, start?: Line["own"]): QuestionPart => {
    const [from, to] = back ? [bank, book] : [book, bank];
    const [fromName, toName] = back ? ["Balance on the bank statement", "Updated cash book balance"] : ["Updated cash book balance", "Balance on the bank statement"];
    const [plus, minus] = back ? [rows.lodged, rows.cheques] : [rows.cheques, rows.lodged];
    return statement(id, `Prepare the bank reconciliation statement at ${day(end)}, starting with the ${back ? "balance on the bank statement" : "updated cash book balance"}. Label each figure.${d === "hard" ? " Show an overdraft in brackets." : ""}`, {
      title: `Bank reconciliation statement at ${day(end)}`, columns: [{ id: "a", label: "$" }], negatives: d === "hard",
      names: cheques.map((c) => c.who),
      blocks: [
        { id: "top", lines: [{ id: "from", print: fromName, values: { a: from }, signed: true, ...(start ? { own: start } : {}) }] },
        { id: "add", title: "Add", lines: plus, spare: 1 }, { id: "less", title: "Less", lines: minus, spare: 1 },
        { id: "end", lines: [{ id: "to", print: toName, values: { a: to }, signed: true, own: { a: own("from", "#add", "-#less") } }] }
      ]
    }, `${back ? "Work back from the bank statement: add the lodgements the bank has not credited, and take off the cheques it has not paid." : "The bank has not paid the unpresented cheques yet, so its balance is higher by them: add. It has not credited the lodgements yet, so its balance is lower by them: take off."}\n${from < 0 ? `(${money(-from).replace("$", "$")})` : money(from)} + ${money(back ? less : add)} − ${money(back ? add : less)} = ${money(to)}.`);
  };
  const shop = rng.pick(SHOPS);
  if (kind === "back") return { stem: `${owner} owns ${shop}. On ${day(end)} the bank statement showed a balance of ${money(bank)}. The cash book had already been brought up to date. These items were found:\n${facts.join("\n")}`, parts: [reconcile("a", true)] };
  if (kind === "update") {
    const charge = step(rng, 12, 88, 1);
    const transfer = step(rng, 160, 880, 10);
    const old = book + charge - transfer;
    return {
      stem: `${owner} owns ${shop}. On ${day(end)} the cash book showed a bank balance of ${money(old)}. The bank statement for ${month} also had bank charges of ${money(charge)} and a credit transfer of ${money(transfer)} from ${people[4]}, a customer, which were not in the cash book. These items were in the cash book only:\n${facts.join("\n")}`,
      parts: [
        work("a", "Calculate the updated cash book balance.", { label: "Updated balance ($):", value: book, errors: [[old + charge - transfer, "Bank charges are money out, and a credit transfer from a customer is money in."], [old + transfer, "Take off the bank charges."], [old - charge, "Add the credit transfer."], [bank, "This is the balance on the bank statement. Only the charges and the transfer go in the cash book."]] }, 2, [`B1 adds ${money(transfer)}`, `B1 takes off ${money(charge)}: ${money(book)}`], `${money(old)} + ${money(transfer)} − ${money(charge)} = ${money(book)}. ${TIMING}`, [{ id: "m", label: "After the credit transfer ($):", answer: { type: "number", value: old + transfer }, marks: 1 }]),
        reconcile("b", false, { a: { terms: [{ ref: "a/v" }] } })
      ]
    };
  }
  return { stem: `${owner} owns ${shop}. On ${day(end)}, after it had been brought up to date, the cash book showed ${kind === "overdraft" ? say(book) : `a bank balance of ${money(book)}`}. These items in the cash book were not on the bank statement:\n${facts.join("\n")}`, parts: [reconcile("a", false)] };
});
