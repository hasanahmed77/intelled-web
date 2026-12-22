/**
 * Names of accounts and statement lines (M-25): the ones a student may write for each entry of an
 * accounting layout, and the old terms Pearson's examiners no longer accept. Pure.
 */

/** "Purchases returns A/c" → "purchase return": case, punctuation, plurals and the word "account" don't matter. */
export function normalizeLabel(raw: string): string {
  return raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\bbal\b\.?/g, "balance")
    .replace(/\b(b\s*[/.]?\s*[df]|brought (down|forward))\b\.?/g, " bd ")
    .replace(/\b(c\s*[/.]?\s*[df]|carried (down|forward))\b\.?/g, " cd ")
    .replace(/\ba\s*\/\s*c\b/g, " ")
    .replace(/['’`]s\b/g, "")
    .replace(/[^a-z0-9%]+/g, " ")
    .replace(/^\s*(less|add|plus|minus)\s+/, "")
    .replace(/\b(accounts?|acct|the|ledger|being|non current)\b/g, (w) => (w === "non current" ? "noncurrent" : " "))
    .split(" ")
    .filter(Boolean)
    .map((w) => (/ies$/.test(w) && w.length > 4 ? w.slice(0, -3) + "y" : /[^s]s$/.test(w) && w.length > 3 ? w.slice(0, -1) : w))
    .join(" ");
}

/**
 * Other names accepted for a label (one way: "Sales" accepts "Revenue" in a ledger, but a statement's
 * "Revenue" doesn't accept "Sales"). Taken from what the mark schemes allow.
 */
const ALSO: Record<string, string[]> = {
  "Balance b/d": ["b/d"],
  "Balance c/d": ["c/d"],
  Bank: ["Cash book", "Cash at bank", "Bank current"],
  "Bank overdraft": ["Overdraft", "Bank", "Bank current overdraft"],
  Cash: ["Cash book", "Cash in hand"],
  "Petty cash": ["Petty cash book"],
  Sales: ["Revenue", "Credit sales", "Sales day book"],
  Purchases: ["Credit purchases", "Purchases day book"],
  "Returns inwards": ["Sales returns", "Sales returns day book", "Returns in", "Return inwards", "Sales returns book"],
  "Returns outwards": ["Purchases returns", "Purchases returns day book", "Returns out", "Return outwards", "Purchases returns book"],
  "Discount allowed": ["Discounts allowed"],
  "Discount received": ["Discounts received"],
  "Irrecoverable debts": ["Irrecoverable debt written off", "Irrecoverable debts written off"],
  "Provision for irrecoverable debts": ["Allowance for irrecoverable debts", "Provision for irrecoverable debt", "Allowance for doubtful debts"],
  "Increase in provision for irrecoverable debts": [
    "Provision for irrecoverable debts", "Allowance for irrecoverable debts", "Increase in allowance for irrecoverable debts",
    "Increase in provision", "Change in provision for irrecoverable debts"
  ],
  "Decrease in provision for irrecoverable debts": [
    "Provision for irrecoverable debts", "Allowance for irrecoverable debts", "Decrease in allowance for irrecoverable debts",
    "Reduction in provision for irrecoverable debts", "Decrease in provision", "Change in provision for irrecoverable debts"
  ],
  "Income statement": ["Statement of profit or loss", "Profit or loss", "IS"],
  Equity: ["Capital", "Owner's equity", "Owner's capital"],
  "Opening equity": ["Equity", "Capital", "Opening capital", "Equity at start", "Capital at start"],
  Drawings: ["Owner's drawings", "Cash drawings", "Goods drawings"],
  "Trade receivables": ["Trade receivables control", "Trade receivables ledger control", "Receivables", "Receivables ledger control"],
  "Trade payables": ["Trade payables control", "Trade payables ledger control", "Payables", "Payables ledger control"],
  "Set-off": ["Contra", "Contra set off", "Contra entry", "Trade payables", "Trade receivables", "Trade payables control", "Trade receivables control", "Payables ledger", "Receivables ledger", "Journal", "Journal set off"],
  Interest: ["Interest charged", "Interest receivable", "Interest received", "Interest payable"],
  Depreciation: ["Depreciation charge", "Depreciation for the year", "Depreciation expense"],
  "Provision for depreciation": ["Accumulated depreciation", "Depreciation to date", "Depreciation"],
  Disposal: ["Disposals", "Asset disposal", "Disposal of non-current assets", "Non-current asset disposal", "Machinery disposal", "Motor vehicles disposal", "Equipment disposal"],
  "Profit on disposal": ["Income statement", "Profit on sale", "Gain on disposal"],
  "Loss on disposal": ["Income statement", "Loss on sale"],
  "Bank loan": ["Loan"],
  Inventory: ["Inventories", "Closing inventory"],
  "Opening inventory": ["Inventory", "Inventory at start"],
  "Closing inventory": ["Inventory", "Inventory at end"],
  "Goods for own use": ["Drawings", "Goods taken for own use", "Goods taken by owner", "Drawings of goods", "Goods drawings", "Own use"],
  "Other receivables": ["Balance other receivables"],
  "Other payables": ["Balance other payables"],
  "Cash and cash equivalents": ["Bank", "Cash"],
  "Profit for the year": ["Profit", "Share of profit"],
  "Loss for the year": ["Loss"],
  "Share of profit": ["Profit", "Profit share", "Income statement", "Appropriation"],
  Salary: ["Partnership salary", "Partner's salary", "Salaries"],
  "Interest on capital": ["Interest on capitals"],
  "Interest on drawings": ["Drawings interest"],
  "Loan interest": ["Interest on loan", "Interest on partnership loan"],
  "Unpresented cheques": ["Unpresented cheque", "Cheques not presented", "Outstanding cheques"],
  "Outstanding lodgements": ["Outstanding lodgement", "Uncredited lodgements", "Outstanding deposits", "Lodgements not credited"],
  "Bank interest": ["Interest", "Interest received", "Bank interest received"],
  "Motor vehicles": ["Motor vehicle", "Vehicles", "Motor van", "Motor vans"],
  Machinery: ["Machine", "Machines"],
  Stationery: ["Office stationery"],
  "Wages and salaries": ["Wages", "Salaries"],
  Wages: ["Wages and salaries"],
  Suspense: ["Difference in trial balance", "Trial balance difference"],
  "Trial balance difference": ["Difference in trial balance", "Difference", "Trial balance", "Balance b/d", "Difference in books"],
  "Work in progress": ["WIP"],
  "Direct labour": ["Direct wages", "Production wages", "Factory wages"]
};

/** Terms the specification has replaced, and the current one. Refused, with the current term in the note. */
const OLD: Array<[old: string, current: string]> = [
  ["Bad debts", "Irrecoverable debts"],
  ["Provision for bad debts", "Provision for irrecoverable debts"],
  ["Provision for doubtful debts", "Provision for irrecoverable debts"],
  ["Stock", "Inventory"],
  ["Opening stock", "Opening inventory"],
  ["Closing stock", "Closing inventory"],
  ["Debtors", "Trade receivables"],
  ["Creditors", "Trade payables"],
  ["Accruals", "Other payables"],
  ["Accrued expenses", "Other payables"],
  ["Prepayments", "Other receivables"],
  ["Prepaid expenses", "Other receivables"],
  ["Net book value", "Carrying value"],
  ["Net profit", "Profit for the year"],
  ["Turnover", "Revenue"],
  ["Sales", "Revenue"],
  ["Profit and loss", "Income statement"],
  ["Trading and profit and loss", "Income statement"],
  ["Fixed assets", "Non-current assets"]
];

/** A payment method or an event where the other account's name is needed (the examiners' commonest complaint). */
const METHODS = new Set(["Cheque", "Direct debit", "Standing order", "Credit transfer", "Bank transfer", "Dishonoured cheque", "Payment", "Receipt", "Transfer", "Invoice"].map(normalizeLabel));

const ALSO_N = new Map(Object.entries(ALSO).map(([k, v]) => [normalizeLabel(k), new Set(v.map(normalizeLabel))]));
const OLD_N = new Map(OLD.map(([o, c]) => [normalizeLabel(o), c]));
const KNOWN_N = new Set([...ALSO_N.keys(), ...[...ALSO_N.values()].flatMap((s) => [...s]), ...OLD_N.keys()]);

/** One letter added, missing, changed or two swapped. */
function oneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** Whether `raw` names this entry: its label, a name in `accept`, or one the dictionary allows. */
export function labelMatches(raw: string, label: string, accept: string[] = []): boolean {
  const given = normalizeLabel(raw);
  if (!given) return false;
  const wanted = new Set([label, ...accept].map(normalizeLabel));
  for (const w of [...wanted]) for (const also of ALSO_N.get(w) ?? []) wanted.add(also);
  if (wanted.has(given)) return true;
  // a spelling slip in a long account name; never one that turns it into another known name, and
  // never in a person's name (Tessa and Nessa are different accounts)
  if (given.length < 8 || KNOWN_N.has(given)) return false;
  return [...wanted].some((w) => w.length >= 8 && KNOWN_N.has(w) && oneSlip(given, w));
}

/** Every name accepted for an account, for a text box that asks for the account alone. */
export const namesFor = (label: string): string[] => [label, ...(ALSO[label] ?? [])];

/** The current term, if `raw` is an old one for it. */
export function currentTerm(raw: string): string | undefined {
  return OLD_N.get(normalizeLabel(raw));
}

/** True for "Standing order", "Cheque" …: how it was paid, not the account. */
export function isPaymentMethod(raw: string): boolean {
  return METHODS.has(normalizeLabel(raw));
}

/**
 * Suggestions while typing: one list for the whole subject, right and wrong names alike, so what is
 * offered never depends on the answer. A question adds only names it has already printed.
 */
export const ACCOUNT_NAMES: readonly string[] = [
  "Balance b/d", "Balance c/d", "Bank", "Bank charges", "Bank interest", "Bank loan", "Capital", "Carriage inwards", "Carriage outwards", "Cash",
  "Closing inventory", "Commission received", "Depreciation", "Discount allowed", "Discount received", "Disposal", "Drawings", "Equity",
  "Fixtures and fittings", "General expenses", "Goods for own use", "Income statement", "Insurance", "Interest", "Interest on capital",
  "Interest on drawings", "Inventory", "Irrecoverable debts", "Loan interest", "Machinery", "Motor expenses", "Motor vehicles",
  "Office equipment", "Opening inventory", "Other payables", "Other receivables", "Petty cash", "Postage", "Profit for the year",
  "Provision for depreciation", "Provision for irrecoverable debts", "Purchases", "Rates", "Rent", "Rent receivable", "Returns inwards",
  "Returns outwards", "Revenue", "Salary", "Sales", "Set-off", "Share of profit", "Stationery", "Suspense", "Trade payables", "Trade receivables",
  "Wages"
];
