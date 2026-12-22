// The journal (spec 2G): which account to debit and credit, journal entries, and the opening entry.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { cents, day, inOrder, iso, money, PEOPLE, pickOne, SHOPS, some, step, type Pattern } from "./common";
import { accountNames, HARD, JOURNAL, nameAccounts, pickEntry, tell } from "./entries";
import { journal, type Item, type JournalEntry } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

// --- JO1: debit which, credit which? --------------------------------------------------------------------

export const jo1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const stem = `${owner} owns ${rng.pick(SHOPS)}.${d === "hard" ? "" : " The journal is used for transactions that fit no other book of original entry."}`;
  if (d === "easy") {
    const [a, b] = tell(rng, some(rng, JOURNAL, 2), owner);
    return { stem, parts: [pickEntry("a", rng, a), pickEntry("b", rng, b)] };
  }
  const list = tell(rng, d === "medium" ? some(rng, JOURNAL, 2) : [...some(rng, HARD.slice(JOURNAL.length), 2), rng.pick(JOURNAL)], owner);
  return { stem, parts: [nameAccounts("a", "For each transaction, name the account to be debited and the account to be credited.", rng.shuffle(list))] };
});

// --- JO2: write a journal entry ----------------------------------------------------------------------------

type Made = { text: string; entry: JournalEntry; note: string; narrative: string; names: string[] };

const asset = (rng: Rng) => rng.pick([["Machinery", "machinery"], ["Office equipment", "office equipment"], ["Motor vehicles", "a delivery van"], ["Fixtures and fittings", "shop fittings"]] as Array<[string, string]>);
const item = (label: string, amount: number): Item => ({ label, amount, accept: accountNames(label) });

/** One transaction as a journal entry. `split` gives entries with three rows. */
function made(rng: Rng, kind: "asset" | "debt" | "goods" | "interest" | "split-asset" | "split-debt", owner: string, who: string, title: string): Made {
  const base = step(rng, 200, 1800, 20);
  if (kind === "asset") {
    const [acc, text] = asset(rng);
    const cost = step(rng, 2000, 18000, 100);
    return { text: `Bought ${text} on credit from ${who}, ${money(cost)}`, entry: { title, dr: [item(acc, cost)], cr: [item(who, cost)] }, note: `${acc} is debited because the business has gained a non-current asset; ${who} is credited because the money is owed.`, narrative: `Purchase of ${text} on credit from ${who}`, names: [who] };
  }
  if (kind === "split-asset") {
    const [acc, text] = asset(rng);
    const cost = step(rng, 6000, 18000, 200);
    const down = cents(cost * rng.pick([0.25, 0.4, 0.5]));
    return { text: `Bought ${text} from ${who} for ${money(cost)}, paying ${money(down)} by cheque and the rest later`, entry: { title, dr: [item(acc, cost)], cr: [item("Bank", down), item(who, cost - down)] }, note: `The whole cost of ${money(cost)} is debited. The ${money(down)} paid is credited to bank and the ${money(cost - down)} still owed to ${who}.`, narrative: `Purchase of ${text} from ${who}, partly paid by cheque`, names: [who] };
  }
  if (kind === "debt") return { text: `Wrote off the ${money(base)} owed by ${who} as an irrecoverable debt`, entry: { title, dr: [item("Irrecoverable debts", base)], cr: [item(who, base)] }, note: `The loss is debited to irrecoverable debts, and ${who} is credited to close the customer's account.`, narrative: `Irrecoverable debt of ${who} written off`, names: [who] };
  if (kind === "split-debt") {
    const cent = rng.pick([20, 25, 40]);
    const got = cents((base * cent) / 100);
    return { text: `${who}, who owed ${money(base)}, could not pay in full. ${who} paid ${cent} cents for each $1 owed, by cheque, and the rest was written off`, entry: { title, dr: [item("Bank", got), item("Irrecoverable debts", cents(base - got))], cr: [item(who, base)] }, note: `${who} paid ${cent}% × ${money(base)} = ${money(got)}. The remaining ${money(base - got)} is an irrecoverable debt.`, narrative: `Part payment from ${who} and the rest of the debt written off`, names: [who] };
  }
  if (kind === "interest") {
    const small = step(rng, 10, 90, 5);
    return { text: `Charged ${who}, a credit customer, interest of ${money(small)} on an overdue account`, entry: { title, dr: [item(who, small)], cr: [item("Interest", small)] }, note: `${who} owes more, so the customer's account is debited. The interest is income.`, narrative: `Interest charged to ${who} on an overdue account`, names: [who] };
  }
  return { text: `${owner} took goods costing ${money(base)} for personal use. They would have been sold for ${money(cents(base * 1.5))}`, entry: { title, dr: [item("Drawings", base)], cr: [item("Purchases", base)] }, note: "Goods taken by the owner are recorded at cost. Purchases is credited, not sales, because nothing was sold.", narrative: `Goods taken by ${owner} for personal use, at cost`, names: [] };
}

const NARRATIVE = "A narrative is a short explanation under a journal entry. It says why the entry was made, because the transaction is not listed in any other book.";

export const jo2 = ask((rng, d) => {
  const [owner, ...others] = some(rng, PEOPLE, 6);
  const month = rng.int(1, 12);
  const days = some(rng, Array.from({ length: 26 }, (_, i) => i + 2), 3).sort((a, b) => a - b).map((x) => iso(2026, month, x));
  type Kind = Parameters<typeof made>[1];
  const kinds: Kind[] = {
    easy: [rng.pick(["asset", "debt", "goods", "interest"] as const)],
    medium: some(rng, ["asset", "debt", "goods", "interest"] as const, 2),
    hard: rng.shuffle([rng.pick(["split-asset", "split-debt"] as const), ...some(rng, ["asset", "debt", "goods", "interest"] as const, 2)] as Kind[])
  }[d];
  // never two entries about a debt written off
  if (d === "hard" && kinds.includes("split-debt") && kinds.includes("debt")) kinds[kinds.indexOf("debt")] = kinds.includes("asset") ? (kinds.includes("goods") ? "interest" : "goods") : "asset";
  const list = kinds.map((k, i) => made(rng, k, owner, others[i], day(days[i])));
  const names = rng.shuffle([owner, ...list.flatMap((m) => m.names), ...others.slice(4)]);
  const parts = [
    journal("a", d === "easy" ? "Prepare the journal entry. A narrative is not required." : "Prepare the journal entries. Narratives are not required.", list.map((m) => m.entry), list.map((m) => m.note).join("\n"), { names })
  ];
  if (d !== "hard") {
    const m = list[0];
    parts.push(pickOne("b", "", `Which is the best narrative for the entry on ${day(days[0])}?`, m.narrative, [
      ["Entry made in the journal", "This says nothing about the transaction."],
      [`Entry for ${money(m.entry.dr[0].amount)}`, "The amount is already in the entry. The narrative says what happened."],
      [`Debit ${m.entry.dr[0].label.toLowerCase().replace(others[0].toLowerCase(), others[0])}`, "This repeats the entry instead of explaining it."]
    ], NARRATIVE));
  }
  return { stem: `${owner} owns ${rng.pick(SHOPS)}. ${list.length > 1 ? "These transactions are" : "This transaction is"} to be recorded in the journal.\n${list.map((m, i) => `${day(days[i])}: ${m.text}.`).join("\n")}`, parts };
});

// --- JO3: opening entry ------------------------------------------------------------------------------------

export const jo3 = ask((rng, d) => {
  const [owner, c, s] = some(rng, PEOPLE, 3);
  const date = iso(rng.pick([2026, 2027]), rng.int(1, 12), 1);
  const v = {
    bank: step(rng, 900, 6400, 50), cash: step(rng, 40, 380, 10), inv: step(rng, 1800, 9400, 50), van: step(rng, 6000, 19000, 200), prem: step(rng, 80000, 210000, 1000),
    fit: step(rng, 1200, 6800, 100), tr: step(rng, 600, 3900, 10), tp: step(rng, 700, 4300, 10), loan: step(rng, 2000, 9000, 500)
  };
  const over = d === "hard" && rng.bool();
  const premises: Item = { label: "Premises", amount: v.prem, accept: ["Land and buildings", "Property", "Buildings"] };
  const dr: Item[] = [{ label: "Inventory", amount: v.inv }, { label: "Motor vehicles", amount: v.van }];
  const cr: Item[] = [{ label: s, amount: v.tp, accept: [...accountNames(s), "Trade payables"] }];
  const lines = [`Inventory ${money(v.inv)}`, `Motor vehicles ${money(v.van)}`, `Owed to ${s}, a credit supplier, ${money(v.tp)}`];
  if (!over) {
    dr.push({ label: "Bank", amount: v.bank });
    lines.push(`Bank balance ${money(v.bank)}`);
  }
  if (d !== "easy") {
    dr.push({ label: c, amount: v.tr, accept: [...accountNames(c), "Trade receivables"] });
    cr.push({ label: "Bank loan", amount: v.loan });
    lines.push(`Owed by ${c}, a credit customer, ${money(v.tr)}`, `Bank loan ${money(v.loan)}`);
  }
  if (d === "hard") {
    dr.push(premises, { label: "Cash", amount: v.cash });
    if (over) cr.push({ label: "Bank", amount: v.bank, accept: ["Bank overdraft", "Overdraft"] });
  }
  const assets = cents(dr.reduce((t, i) => t + i.amount, 0));
  const debts = cents(cr.reduce((t, i) => t + i.amount, 0));
  cr.push({ id: "eq", label: "Equity", amount: cents(assets - debts), accept: ["Owner's equity", "Capital"], own: { terms: [{ ref: "#j1", column: "dr" }, { ref: "#j1", column: "cr", times: -1, but: ["eq"] }] } });
  const told = d === "hard"
    ? `${owner} starts to keep full records on ${day(date)}. The business owns premises that cost ${money(v.prem)} and has ${money(v.cash)} in cash. The van is worth ${money(v.van)} and the goods in the shop ${money(v.inv)}. ${over ? `The bank account is overdrawn by ${money(v.bank)}.` : `There is ${money(v.bank)} in the bank.`} ${c}, a customer, still has to pay ${money(v.tr)}, and ${owner} has not yet paid ${s}, a supplier, ${money(v.tp)} for goods. The bank has also lent the business ${money(v.loan)}.`
    : `${owner} starts to keep full records on ${day(date)}. The assets and liabilities on that date were:\n${rng.shuffle(lines).join("\n")}`;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. ${told}`,
    parts: [
      journal("a", "Prepare the opening journal entry, including the owner's equity. A narrative is not required.", [{ title: day(date), dr, cr }],
        `Assets are debits (${money(assets)}) and liabilities are credits (${money(debts)}). Equity is the difference: ${money(assets)} − ${money(debts)} = ${money(assets - debts)}, a credit.${over ? " An overdraft is owed to the bank, so it is a credit." : ""}`, { names: rng.shuffle([owner, c, s]) })
    ]
  };
});
