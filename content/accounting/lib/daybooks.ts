// Books of original entry (spec 2C, 2D): which book, writing up the day books, and posting their totals.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { cents, explain, inOrder, iso, matchUp, money, MONTHS, nameIt, PEOPLE, pickOne, SHOPS, some, step, tickOne, type Pattern, type Point } from "./common";
import { event, own, statement, type Block, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

type Book = "purchases" | "sales" | "outwards" | "inwards" | "cash" | "petty" | "journal";
const BOOK: Record<Book, string> = {
  purchases: "Purchases day book", sales: "Sales day book", outwards: "Purchases returns day book", inwards: "Sales returns day book", cash: "Cash book", petty: "Petty cash book", journal: "The journal"
};
const BOOK_ACCEPT: Record<Book, string[]> = {
  purchases: ["Purchases day book", "purchase day book", "purchases daybook", "purchases journal", "purchases book"],
  sales: ["Sales day book", "sales daybook", "sale day book", "sales journal", "sales book"],
  outwards: ["Purchases returns day book", "purchases returns book", "purchase returns day book", "purchase returns book", "returns outwards day book", "returns outwards book", "returns outwards journal", "purchases returns daybook", "purchases returns journal"],
  inwards: ["Sales returns day book", "sales returns book", "returns inwards day book", "returns inwards book", "returns inwards journal", "sales returns daybook", "sales return day book", "sales returns journal"],
  cash: ["Cash book", "three-column cash book", "three column cash book", "the cash book", "cashbook"],
  petty: ["Petty cash book", "the petty cash book", "petty cashbook"],
  journal: ["The journal", "journal", "general journal"]
};
const BOOK_USE: Record<Book, string> = {
  purchases: "Purchases day book: goods for resale bought on credit.",
  sales: "Sales day book: goods sold on credit.",
  outwards: "Purchases returns day book: goods returned to suppliers.",
  inwards: "Sales returns day book: goods returned by customers.",
  cash: "Cash book: all receipts and payments by cash or bank.",
  petty: "Petty cash book: small payments made from petty cash.",
  journal: "The journal: anything that fits no other book, such as buying a non-current asset on credit, writing off a debt or correcting an error."
};
const BOOKS = Object.keys(BOOK) as Book[];
/** {p} is a person, {m} an amount from a range that is believable for that item. */
const EVENTS: Array<[book: Book, text: string, prices?: [min: number, max: number, by: number]]> = [
  ["purchases", "Bought goods for resale on credit from {p}, {m}", [300, 2400, 20]],
  ["sales", "Sold goods on credit to {p}, {m}", [120, 2400, 20]],
  ["outwards", "Returned goods worth {m} to {p}, a credit supplier", [60, 600, 20]],
  ["inwards", "{p}, a credit customer, returned goods worth {m}", [60, 600, 20]],
  ["cash", "Paid the rent of {m} by cheque", [400, 1800, 50]],
  ["cash", "Sold goods for cash, {m}", [120, 900, 20]],
  ["cash", "Bought goods and paid {m} by debit card", [120, 900, 20]],
  ["cash", "Received {m} by cheque from {p}, a credit customer", [120, 2400, 20]],
  ["petty", "Paid $6 from petty cash for tea"],
  ["petty", "Paid a $9 taxi fare from petty cash"],
  ["journal", "Bought a delivery van on credit from {p}, {m}", [9000, 24000, 500]],
  ["journal", "Wrote off an irrecoverable debt of {m} owed by {p}", [60, 900, 20]],
  ["journal", "The owner took goods costing {m} for personal use", [40, 400, 10]],
  ["journal", "Corrected an error in the account of {p}"],
  ["journal", "Bought office equipment on credit from {p}, {m}", [600, 4800, 50]]
];
/** A transaction for this book, with an amount and the name of someone other than the owner. */
const happen = (rng: Rng, book: Book, owner: string) => {
  const [, text, prices = [0, 0, 1]] = rng.pick(EVENTS.filter(([b]) => b === book));
  return text.replace("{p}", rng.pick(PEOPLE.filter((x) => x !== owner))).replace("{m}", money(step(rng, ...prices)));
};

export const db1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const [x, y] = some(rng, BOOKS, 2);
    const part = (id: string, b: Book) =>
      pickOne(id, "", `${happen(rng, b, owner)}.\nIn which book of original entry is this first recorded?`, BOOK[b], some(rng, BOOKS.filter((k) => k !== b), 3).map((k): [string, string] => [BOOK[k], BOOK_USE[k]]), BOOK_USE[b]);
    return { stem: `${owner} owns ${shop}.`, parts: [part("a", x), part("b", y)] };
  }
  if (d === "medium") {
    const books = some(rng, BOOKS, 5);
    return {
      stem: `${owner} owns ${shop}.`,
      parts: [matchUp("a", "", "Match each transaction to the book of original entry in which it is first recorded.", books.map((b): [string, string] => [happen(rng, b, owner), BOOK[b]]), 5, books.map((b) => BOOK_USE[b]).join("\n"), BOOKS.filter((b) => !books.includes(b)).slice(0, 1).map((b) => BOOK[b]))]
    };
  }
  const books: Book[] = rng.shuffle(["journal", ...some(rng, ["purchases", "sales", "outwards", "inwards", "cash"] as Book[], 3)] as Book[]);
  const R = ["i", "ii", "iii", "iv"];
  return {
    stem: `${owner} owns ${shop}. These transactions took place:\n${books.map((b, i) => `(${R[i]}) ${happen(rng, b, owner)}`).join("\n")}`,
    parts: [nameIt("a", "Name the book of original entry in which each transaction is first recorded.", books.map((b, i) => ({ id: R[i], label: `(${R[i]})`, accept: BOOK_ACCEPT[b] })), books.map((b) => BOOK_USE[b]).join("\n"))]
  };
});

// --- DB2: write up the day books -------------------------------------------------------------------

type Sale = { on: number; book: Book | "none"; who: string; list: number; text: string; net: number };

/** One block of blank rows and one for the total, so the total isn't mistaken for a row. */
function dayBook(id: string, book: Book, rows: Sale[], year: number, month: number, spare: number): Block[] {
  const total = cents(rows.reduce((t, r) => t + r.net, 0));
  return [
    { id, title: BOOK[book], spare, lines: rows.map((r, i): Line => ({ id: `${id}r${i + 1}`, label: r.who, values: { a: r.net }, date: iso(year, month, r.on) })) },
    { id: `${id}t`, lines: [{ id: `${id}total`, print: "Total", label: `Total of the ${BOOK[book].toLowerCase()}`, values: { a: total }, own: { a: own(`#${id}`) } }] }
  ];
}

export const db2 = ask((rng, d) => {
  const people = some(rng, PEOPLE, 7);
  const owner = people[0];
  const month = rng.int(1, 12);
  const buying = rng.bool();
  const rate = rng.pick([10, 20, 25]);
  const over = 1000;
  const days = some(rng, Array.from({ length: 27 }, (_, i) => i + 2), 7).sort((a, b) => a - b);
  const discounted = d !== "easy";
  const only = d === "hard";
  const main: Book = buying ? "purchases" : "sales";
  const back: Book = buying ? "outwards" : "inwards";
  const verb = buying ? "Bought goods on credit from" : "Sold goods on credit to";
  const gives = (list: number) => discounted && (!only || list > over);
  const net = (list: number) => (gives(list) ? cents((list * (100 - rate)) / 100) : list);
  const price = (list: number) => (discounted ? `list price ${money(list)}` : money(list));
  const events: Sale[] = [];
  const n = d === "easy" ? 4 : 3;
  for (let i = 0; i < n; i += 1) {
    // for "only large orders": one order above the limit and one below it at least
    const list = only ? (i === 0 ? step(rng, 1200, 3000, 100) : i === 1 ? step(rng, 300, 900, 20) : step(rng, 300, 2600, 100)) : step(rng, 300, 2600, 20);
    events.push({ on: 0, book: main, who: people[i + 1], list, text: `${verb} ${people[i + 1]}, ${price(list)}`, net: net(list) });
  }
  if (d !== "easy") {
    for (let i = 0; i < 2; i += 1) {
      const from = events[i];
      const list = step(rng, 60, 240, 20);
      const same = gives(from.list) ? cents((list * (100 - rate)) / 100) : list;
      events.push({
        on: 0, book: back, who: from.who, list, net: same,
        text: buying ? `Returned some of the goods to ${from.who}, ${price(list)}` : `${from.who} returned some of the goods, ${price(list)}`
      });
    }
  }
  if (only) events.splice(2, 0, { on: 0, book: "none", who: "", list: 0, net: 0, text: buying ? `Bought goods for cash, ${money(step(rng, 100, 600, 20))}` : `Sold goods for cash, ${money(step(rng, 100, 600, 20))}` });
  // returns after the sale they belong to
  events.forEach((e, i) => (e.on = days[i]));
  const mains = events.filter((e) => e.book === main);
  const backs = events.filter((e) => e.book === back);
  const blocks = [...dayBook("m", main, mains, 2026, month, 1), ...(backs.length ? dayBook("r", back, backs, 2026, month, 1) : [])];
  const terms = !discounted ? "" : only ? ` A trade discount of ${rate}% is given on every order with a list price of more than ${money(over)}. Goods returned are credited at the price charged.` : ` A trade discount of ${rate}% is given on all goods.`;
  const why = discounted ? `Each amount is entered after the trade discount${only ? `, which applies only to orders above ${money(over)}` : ""}: ${mains.map((e) => `${e.who} ${money(e.net)}`).join(", ")}. ` : "";
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. These transactions took place in ${MONTHS[month - 1]} 2026.${terms}\n${events.map((e) => event(iso(2026, month, e.on), e.text)).join("\n")}`,
    parts: [
      statement("a", backs.length ? "Prepare the two day books for the month, with their totals." : `Prepare the ${BOOK[main].toLowerCase()} for the month, with its total.`,
        { title: `${owner}: day book${backs.length ? "s" : ""}, ${MONTHS[month - 1]} 2026`, columns: [{ id: "a", label: "$" }], dates: "month", dateMark: true, detailsLabel: "Name", names: rng.shuffle(people.slice(1, n + 1)), blocks },
        `${why}Only credit transactions go in the day books${only ? "; the cash transaction goes in the cash book" : ""}. ${blocks.filter((b) => b.id.endsWith("t")).map((b) => `The ${b.lines[0].label?.toLowerCase().replace("total of the ", "")} adds up to ${money(b.lines[0].values.a)}.`).join(" ")}`)
    ]
  };
});

// --- DB3: posting the totals --------------------------------------------------------------------------

type Post = { book: Book; total: string; dr: string; cr: string };
const POSTS: Post[] = [
  { book: "purchases", total: "the total of the purchases day book", dr: "Purchases account", cr: "Accounts of the suppliers" },
  { book: "sales", total: "the total of the sales day book", dr: "Accounts of the customers", cr: "Sales account" },
  { book: "inwards", total: "the total of the sales returns day book", dr: "Returns inwards account", cr: "Accounts of the customers" },
  { book: "outwards", total: "the total of the purchases returns day book", dr: "Accounts of the suppliers", cr: "Returns outwards account" }
];
const nominal = (p: Post) => (p.dr.startsWith("Accounts") ? { name: p.cr, side: "Credit" } : { name: p.dr, side: "Debit" });
const POST_NOTE = "Purchases and returns inwards are debits; sales and returns outwards are credits. The other side of each entry is in the accounts of the suppliers or customers.";

const PURPOSE: Point[] = [
  P("list", "To record transactions in date order before they are posted to the ledger", [
    ["before|first", "ledger*|post*|account*|double entry"], ["date order|chronological*|order of date|in order of the date"], ["first recorded|recorded first|initially recorded|first entered|first entry|first record"]
  ], [["after", "posted to the ledger|entered in the ledger"]]),
  P("detail", "To reduce the detail in the ledger, because only totals are posted to the nominal ledger", [
    ["total*|less detail|fewer entries|reduce* the number of entries|reduce* detail|not too many entries|reduces entries", "ledger|account*|post*"], ["less detail|fewer entries|reduce* the number of entries", "ledger*"]
  ], [["more detail in the ledger|more entries in the ledger"]]),
  P("group", "To keep transactions of the same type together", [["same type|similar|group*|same kind|one place|together|categor*|classif*", "transaction*|entries|sales|purchases|credit"]], [["mix*"]]),
  P("errors", "To make it easier to trace errors or find details of a transaction", [["trace*|find*|check*|locat*|identify|refer*|look up", "error*|mistake*|transaction*|detail*|information|fraud"]], [["harder to|more difficult to|difficult to"]])
];

export const db3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const total = money(step(rng, 2400, 18000, 50));
  if (d === "easy") {
    const p = rng.pick(POSTS);
    const n = nominal(p);
    const others = POSTS.map(nominal);
    const wrong: Array<[string, string]> = [[`${n.side === "Debit" ? "Credit" : "Debit"} ${n.name.toLowerCase()}`, `This is the right account, but ${POST_NOTE[0].toLowerCase()}${POST_NOTE.slice(1)}`]];
    for (const o of some(rng, others.filter((x) => x.name !== n.name), 2)) wrong.push([`${o.side} ${o.name.toLowerCase()}`, "This is where the total of another day book goes."]);
    const b = rng.pick(BOOKS.filter((k) => k !== p.book));
    return {
      stem: `${owner} owns ${shop}. At the end of the month ${p.total} was ${total}.`,
      parts: [
        pickOne("a", "", "How is this total posted to the nominal ledger?", `${n.side} ${n.name.toLowerCase()}`, wrong, POST_NOTE),
        pickOne("b", "", `What is recorded in the ${BOOK[b].toLowerCase().replace("the ", "")}?`, BOOK_USE[b].split(": ")[1].replace(/\.$/, "").replace(/^\w/, (x) => x.toUpperCase()),
          some(rng, BOOKS.filter((k) => k !== b), 3).map((k): [string, string] => [BOOK_USE[k].split(": ")[1].replace(/\.$/, "").replace(/^\w/, (x) => x.toUpperCase()), `That is the purpose of ${k === "journal" ? "" : "the "}${BOOK[k].replace("The", "the").replace(/^[A-Z]/, (x) => x.toLowerCase())}.`]), BOOK_USE[b])
      ]
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle(POSTS).map((p): [string, string] => [nominal(p).name, nominal(p).side]);
    const sums = POSTS.map((p) => `${p.total[0].toUpperCase()}${p.total.slice(1)}: ${money(step(rng, 200, p.book === "purchases" || p.book === "sales" ? 18000 : 900, 50))}`);
    return {
      stem: `${owner} owns ${shop}. At the end of the month:\n${sums.join("\n")}`,
      parts: [tickOne("a", "", "Tick to show whether each account in the nominal ledger is debited or credited with its total.", ["Debit", "Credit"], rows, 4, POST_NOTE)]
    };
  }
  const p = rng.pick(POSTS);
  return {
    stem: `${owner} owns ${shop} and records transactions straight into the ledger. A friend says that ${owner} should keep books of original entry.`,
    parts: [
      explain("a", "", "State two reasons for keeping books of original entry.", PURPOSE, 2, "Books of original entry list transactions in date order, type by type, so that only totals go to the nominal ledger and mistakes are easier to trace."),
      pickOne("b", "", `Which entries are made from the ${BOOK[p.book].toLowerCase()}?`, `Debit ${p.dr.toLowerCase()}, credit ${p.cr.toLowerCase()}`, [
        [`Debit ${p.cr.toLowerCase()}, credit ${p.dr.toLowerCase()}`, "These are the right accounts, but the two sides are reversed."],
        ...some(rng, POSTS.filter((x) => x !== p), 2).map((x): [string, string] => [`Debit ${x.dr.toLowerCase()}, credit ${x.cr.toLowerCase()}`, `These entries come from the ${BOOK[x.book].toLowerCase()}.`])
      ], POST_NOTE)
    ]
  };
});

export { PURPOSE as DAY_BOOK_PURPOSE };
