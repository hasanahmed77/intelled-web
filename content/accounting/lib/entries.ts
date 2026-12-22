// Double entry (spec 2G, 2I): transactions with the account to debit and the account to credit.
import { namesFor } from "@/features/marking/answers/labels";
import type { QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { money, nameIt, PEOPLE, pickOne, step } from "./common";

/** {p} is a person, {o} the owner, {m} an amount. `dr` and `cr` are account names; "{p}" is that person's account. */
export type Entry = { text: string; dr: string; cr: string; note: string; wrong?: string; range?: [number, number, number] };

/** Everyday transactions. */
export const EASY: Entry[] = [
  { text: "Bought goods for resale and paid {m} by cheque", dr: "Purchases", cr: "Bank", note: "Buying goods for resale is debited to purchases. The money leaves the bank, so bank is credited." },
  { text: "Bought goods for resale on credit from {p}, {m}", dr: "Purchases", cr: "{p}", note: "Nothing is paid yet, so the supplier's account is credited, not bank." },
  { text: "Sold goods for {m} in cash", dr: "Cash", cr: "Sales", note: "Cash comes in, so cash is debited. The income is credited to sales." },
  { text: "Sold goods on credit to {p}, {m}", dr: "{p}", cr: "Sales", note: "The customer now owes money, so the customer's account is debited." },
  { text: "Paid rent of {m} by direct debit", dr: "Rent", cr: "Bank", note: "An expense is a debit. The money leaves the bank, so bank is credited." },
  { text: "Paid wages of {m} in cash", dr: "Wages", cr: "Cash", note: "An expense is a debit. Cash goes out, so cash is credited." },
  { text: "Received a cheque for {m} from {p}, a credit customer", dr: "Bank", cr: "{p}", note: "The money goes into the bank (debit) and the customer owes less (credit)." },
  { text: "Paid {p}, a credit supplier, {m} by bank transfer", dr: "{p}", cr: "Bank", note: "The business owes the supplier less, so the supplier's account is debited." },
  { text: "Bought machinery and paid {m} by cheque", dr: "Machinery", cr: "Bank", note: "A non-current asset is debited to its own account, not to purchases.", wrong: "Purchases", range: [2000, 18000, 100] }
];
export const MEDIUM: Entry[] = [
  { text: "{p}, a credit customer, returned goods worth {m}", dr: "Returns inwards", cr: "{p}", note: "Goods returned by a customer are debited to returns inwards, and the customer owes less.", range: [40, 480, 10] },
  { text: "Returned goods worth {m} to {p}, a credit supplier", dr: "{p}", cr: "Returns outwards", note: "The business owes the supplier less (debit). Returns outwards is credited.", range: [40, 480, 10] },
  { text: "Allowed {p}, a credit customer, a cash discount of {m}", dr: "Discount allowed", cr: "{p}", note: "Discount allowed is an expense (debit), and the customer owes less (credit).", range: [10, 90, 5] },
  { text: "Received a cash discount of {m} from {p}, a credit supplier", dr: "{p}", cr: "Discount received", note: "The business owes the supplier less (debit). Discount received is income (credit).", range: [10, 90, 5] },
  { text: "{o}, the owner, took {m} from the till for personal use", dr: "Drawings", cr: "Cash", note: "Money the owner takes is debited to drawings; it is not an expense.", range: [40, 300, 10] },
  { text: "{o}, the owner, paid {m} of personal savings into the business bank account", dr: "Bank", cr: "Equity", note: "The bank balance rises (debit), and so does the owner's equity (credit)." },
  { text: "Received a loan of {m} from the bank, paid into the bank account", dr: "Bank", cr: "Bank loan", note: "The money goes into the bank (debit). A loan is a liability (credit).", range: [5000, 30000, 1000] },
  { text: "Paid loan interest of {m} by direct debit", dr: "Loan interest", cr: "Bank", note: "Interest is an expense (debit). It does not change the loan itself.", range: [40, 280, 10] },
  { text: "Paid {m} of cash into the bank", dr: "Bank", cr: "Cash", note: "The bank receives the money (debit) and cash gives it (credit)." },
  { text: "Received commission of {m} by bank transfer", dr: "Bank", cr: "Commission received", note: "The money goes into the bank (debit). Income is credited." }
];
/** Entries that fit no other book: they are made in the journal. */
export const JOURNAL: Entry[] = [
  { text: "{o}, the owner, took goods costing {m} for personal use", dr: "Drawings", cr: "Purchases", note: "The goods were taken at cost, not sold, so purchases is credited, not sales.", wrong: "Sales", range: [40, 480, 10] },
  { text: "Bought office equipment on credit from {p}, {m}", dr: "Office equipment", cr: "{p}", note: "The equipment is not for resale, so it is not debited to purchases. The supplier is owed the money.", wrong: "Purchases" },
  { text: "Bought machinery on credit from {p}, {m}", dr: "Machinery", cr: "{p}", note: "Machinery is a non-current asset, so it is not debited to purchases. The supplier is owed the money.", wrong: "Purchases", range: [2000, 18000, 100] },
  { text: "Wrote off a debt of {m} owed by {p} as irrecoverable", dr: "Irrecoverable debts", cr: "{p}", note: "The loss is an expense (debit), and the customer's account is closed (credit).", wrong: "Sales" },
  { text: "Charged {p}, a credit customer, interest of {m} on an overdue account", dr: "{p}", cr: "Interest", note: "The customer owes more (debit). The interest is income (credit).", wrong: "Bank", range: [10, 90, 5] },
  { text: "{o}, the owner, brought a personal computer worth {m} into the business as office equipment", dr: "Office equipment", cr: "Equity", note: "The business gains an asset (debit), and the owner has put more into the business (credit).", wrong: "Bank", range: [300, 1500, 50] }
];
export const HARD: Entry[] = [
  ...JOURNAL,
  { text: "The bank returned a cheque for {m} from {p}, a credit customer, because it was dishonoured", dr: "{p}", cr: "Bank", note: "The customer owes the money again (debit), and it is taken out of the bank (credit)." },
  { text: "{o}, the owner, paid the business insurance of {m} from personal savings", dr: "Insurance", cr: "Equity", note: "It is a business expense (debit), and the owner has put more into the business (credit)." },
  { text: "Paid wages by giving an employee goods that cost {m}", dr: "Wages", cr: "Purchases", note: "The goods were not sold, so purchases is credited. Their cost is part of the wages.", range: [40, 280, 10] }
];

export type Told = { text: string; dr: string; cr: string; note: string; wrong?: string; amount: number; who: string };

/** The entries with names and amounts put in. No person is used twice. */
export function tell(rng: Rng, list: Entry[], owner: string): Told[] {
  const people = rng.shuffle(PEOPLE.filter((p) => p !== owner));
  return list.map((e, i) => {
    const who = people[i];
    const amount = step(rng, ...(e.range ?? ([160, 1900, 10] as [number, number, number])));
    const put = (t: string) => t.replaceAll("{p}", who).replaceAll("{o}", owner).replaceAll("{m}", money(amount));
    return { text: put(e.text), dr: put(e.dr), cr: put(e.cr), note: e.note, amount, who, ...(e.wrong ? { wrong: e.wrong } : {}) };
  });
}

const EXTRA: Record<string, string[]> = {
  Interest: ["Interest income"], "Loan interest": ["Interest", "Interest paid", "Interest payable", "Bank interest"], Equity: ["Owner's equity", "Capital", "Owner's capital"],
  "Commission received": ["Commission", "Commission receivable"], "Office equipment": ["Equipment"], "Irrecoverable debts": ["Irrecoverable debt"], "Bank loan": ["Loan from bank"], Wages: ["Salaries", "Wages expense"], Purchases: ["Purchase"], Rent: ["Rent expense", "Rent payable"]
};
/** What a student may type for an account name in a text box. */
export const accountNames = (name: string): string[] => {
  const base = [...new Set([...namesFor(name), ...(EXTRA[name] ?? [])])];
  const people = (PEOPLE as readonly string[]).includes(name) ? [`${name}'s account`, `${name}’s account`] : [];
  return [...base, ...base.map((n) => `${n} account`), ...base.map((n) => `${n} a/c`), ...people];
};

/** "Name the account to debit and the account to credit" for each transaction: a box and a mark each. */
export function nameAccounts(id: string, stem: string, list: Told[]): QuestionPart {
  const R = ["i", "ii", "iii"];
  return nameIt(
    id,
    `${stem}\n${list.map((t, i) => (list.length > 1 ? `(${R[i]}) ${t.text}` : t.text)).join("\n")}`,
    list.flatMap((t, i) => [
      { id: `d${i + 1}`, label: `${list.length > 1 ? `(${R[i]}) ` : ""}Debit:`, accept: accountNames(t.dr) },
      { id: `c${i + 1}`, label: `${list.length > 1 ? `(${R[i]}) ` : ""}Credit:`, accept: accountNames(t.cr) }
    ]),
    list.map((t) => t.note).join("\n")
  );
}

/** Choose the debit and the credit of one transaction. */
export function pickEntry(id: string, rng: Rng, t: Told): QuestionPart {
  const low = (a: string) => ((PEOPLE as readonly string[]).includes(a) ? a : a.toLowerCase());
  const say = (dr: string, cr: string) => `Debit ${low(dr)}, credit ${low(cr)}`;
  const other = t.wrong ?? ([t.dr, t.cr].includes("Bank") || [t.dr, t.cr].includes("Cash") ? (t.dr === "Sales" || t.cr === "Sales" ? "Equity" : "Sales") : "Bank");
  // the account a student is most likely to confuse goes in place of the one that isn't money or a person
  const swapDr = t.wrong ? t.wrong === "Purchases" : rng.bool();
  const wrong: Array<[string, string]> = [
    [say(t.cr, t.dr), "These are the right accounts, but the two sides are reversed."],
    swapDr ? [say(other, t.cr), `Only one side is right. ${t.note}`] : [say(t.dr, other), `Only one side is right. ${t.note}`],
    swapDr ? [say(t.cr, other), t.note] : [say(other, t.dr), t.note]
  ];
  return pickOne(id, "", `${t.text}.\nWhich entries record this?`, say(t.dr, t.cr), wrong, t.note);
}
