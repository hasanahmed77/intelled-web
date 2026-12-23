// The trial balance (spec 3A, 3B): debit or credit balances, preparing one, its purpose and limits.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { cents, day, explain, figure, inOrder, money, nameIt, PEOPLE, pickOne, SHOPS, some, step, tickOne, yearEnd, type Pattern, type Point } from "./common";
import { statement, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const SIDES = ["Debit", "Credit"];
const SIDE_NOTE = "Assets, expenses and drawings have debit balances. Liabilities, equity and income have credit balances. Provisions have credit balances too, because they are taken off an asset.";

// --- TB1: debit or credit balance? --------------------------------------------------------------------------------

const PLAIN: Array<[string, string]> = [["Purchases", "Debit"], ["Wages", "Debit"], ["Machinery", "Debit"], ["Rent", "Debit"], ["Trade receivables", "Debit"], ["Cash", "Debit"], ["Motor vehicles", "Debit"], ["Insurance", "Debit"], ["Revenue", "Credit"], ["Trade payables", "Credit"], ["Bank loan", "Credit"], ["Equity", "Credit"]];
const TRICKY: Array<[string, string]> = [["Returns inwards", "Debit"], ["Returns outwards", "Credit"], ["Discount allowed", "Debit"], ["Discount received", "Credit"], ["Carriage inwards", "Debit"], ["Carriage outwards", "Debit"], ["Drawings", "Debit"], ["Opening inventory", "Debit"], ["Irrecoverable debts", "Debit"], ["Commission received", "Credit"], ["Rent receivable", "Credit"], ["Provision for depreciation", "Credit"]];
const EITHER: Array<[string, string]> = [["Bank, when the account is overdrawn", "Credit"], ["Bank, when there is money in the account", "Debit"], ["Provision for irrecoverable debts", "Credit"], ["Provision for depreciation of machinery", "Credit"], ["A credit customer who has paid too much", "Credit"], ["A credit supplier who has been paid too much", "Debit"], ["Insurance paid in advance", "Debit"], ["Wages still owed", "Credit"], ["Rent received in advance from a tenant", "Credit"], ["Commission earned but not yet received", "Debit"]];

/** `n` rows with at least `least` on each side. */
function mixed(rng: Rng, bank: Array<[string, string]>, n: number, least = 2): Array<[string, string]> {
  const dr = some(rng, bank.filter(([, s]) => s === "Debit"), n);
  const cr = some(rng, bank.filter(([, s]) => s === "Credit"), n);
  const credits = Math.min(cr.length, rng.int(least, n - least));
  return rng.shuffle([...cr.slice(0, credits), ...dr.slice(0, n - credits)]);
}

export const tb1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and is preparing a trial balance.`;
  const q = "Tick to show the side of the trial balance on which each balance appears.";
  if (d === "easy") return { stem, parts: [tickOne("a", "", q, SIDES, mixed(rng, PLAIN, 5), 5, SIDE_NOTE)] };
  if (d === "medium") return { stem, parts: [tickOne("a", "", q, SIDES, mixed(rng, [...TRICKY, ...PLAIN.slice(0, 2), ["Bank overdraft", "Credit"]], 7, 3), 7, SIDE_NOTE)] };
  const which = rng.bool();
  return {
    stem,
    parts: [
      tickOne("a", "", q, SIDES, mixed(rng, EITHER, 6, 2), 6, `${SIDE_NOTE} A balance that is owed to the business is a debit; one that the business owes is a credit.`),
      which
        ? pickOne("b", "", `${owner} enters the discount received of ${money(step(rng, 60, 480, 10))} on the debit side of the trial balance. No other mistake is made. What happens?`, "The debit total is higher than the credit total by twice this amount", [
            ["The debit total is higher than the credit total by this amount", "It is missing from the credit side as well as added to the debit side."], ["The credit total is higher than the debit total by twice this amount", "The amount has been added to the debit side."], ["The totals still agree", "Only one side of a trial balance can hold each balance."]
          ], "Discount received is income, a credit balance. On the wrong side it makes the debit total too high and the credit total too low, so the difference is double.")
        : pickOne("b", "", "Inventory at the end of the year has just been counted. Why is it not in the trial balance?", "It has not been entered in the ledger accounts yet", [
            ["It is a liability", "Inventory is an asset."], ["It is always the same as the opening inventory", "The two are counted a year apart."], ["It belongs to the suppliers", "The goods belong to the business."]
          ], "A trial balance lists the balances in the ledgers. The inventory account still shows the opening inventory; the closing figure is given as a note.")
    ]
  };
});

// --- TB2: prepare a trial balance -----------------------------------------------------------------------------------

type Balance = { name: string; amount: number; side: "dr" | "cr"; accept?: string[] };

/** Balances of a small shop: in proportion to its revenue, with the equity that makes them agree. */
function books(rng: Rng, extras: { dr: number; cr: number }, overdrawn: boolean): { list: Balance[]; equity: number } {
  const r = step(rng, 48000, 96000, 500);
  const near = (share: number, by = 10) => Math.round((r * share * rng.int(85, 115)) / 100 / by) * by;
  const asset = rng.pick(["Machinery", "Motor vehicles", "Office equipment"]);
  const cost = step(rng, 18000, 42000, 1000);
  const core: Balance[] = [
    { name: "Revenue", amount: r, side: "cr" }, { name: "Purchases", amount: near(0.58), side: "dr" }, { name: "Wages", amount: near(0.14), side: "dr" }, { name: asset, amount: cost, side: "dr" },
    { name: "Trade receivables", amount: near(0.08), side: "dr" }, { name: "Trade payables", amount: near(0.05), side: "cr" },
    overdrawn ? { name: "Bank overdraft", amount: near(0.03), side: "cr" } : { name: "Bank", amount: near(0.05), side: "dr" }
  ];
  const DR: Balance[] = [
    { name: "Rent", amount: near(0.07), side: "dr" }, { name: "Drawings", amount: near(0.12), side: "dr" }, { name: "Opening inventory", amount: near(0.07), side: "dr", accept: ["Inventory"] }, { name: "Returns inwards", amount: near(0.015), side: "dr" },
    { name: "Carriage inwards", amount: near(0.01), side: "dr" }, { name: "Discount allowed", amount: near(0.008), side: "dr" }, { name: "Insurance", amount: near(0.02), side: "dr" }, { name: "Irrecoverable debts", amount: near(0.006), side: "dr" }
  ];
  const CR: Balance[] = [
    { name: "Returns outwards", amount: near(0.012), side: "cr" }, { name: "Discount received", amount: near(0.007), side: "cr" }, { name: "Commission received", amount: near(0.02), side: "cr" },
    { name: `Provision for depreciation of ${asset.toLowerCase()}`, amount: (cost * rng.pick([20, 30, 40])) / 100, side: "cr", accept: ["Provision for depreciation"] }, { name: "Provision for irrecoverable debts", amount: near(0.003), side: "cr" }
  ];
  const list = [...core, ...some(rng, DR, extras.dr), ...some(rng, CR, extras.cr)];
  const equity = cents(list.reduce((t, b) => t + (b.side === "dr" ? b.amount : -b.amount), 0));
  return { list, equity };
}

const COLUMNS = [{ id: "dr", label: "Debit $" }, { id: "cr", label: "Credit $" }];
const totals = (dr: number): Line => ({ id: "total", print: "Total", values: { dr, cr: dr }, own: { dr: { terms: [{ ref: "#tb", column: "dr" }] }, cr: { terms: [{ ref: "#tb", column: "cr" }] } } });
/** The figure that makes the two sides agree, from the student's own entries. */
const balancing = (id: string, side: "dr" | "cr") => {
  const other = side === "dr" ? "cr" : "dr";
  return { [side]: { terms: [{ ref: "#tb", column: other, but: [id] }, { ref: "#tb", column: side, times: -1, but: [id] }] } };
};
const inPairs = (lines: Line[]): Line[] => lines.map((l, i) => (i % 2 ? { ...l, with: lines[i - 1].id } : l));

export const tb2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const shop = rng.pick(SHOPS);
  const sizes = { easy: { dr: 0, cr: 0 }, medium: { dr: 3, cr: 2 }, hard: { dr: 1, cr: 1 } }[d];
  let made = books(rng, sizes, d !== "easy" && rng.bool());
  for (let i = 0; i < 20 && made.equity < 4000; i++) made = books(rng, sizes, d !== "easy" && rng.bool());
  const { list, equity } = made;
  const byName = (a: Balance, b: Balance) => a.name.localeCompare(b.name);
  const told = (l: Balance[]) => l.map((b) => `${b.name}: ${money(b.amount)}`).join("\n");
  const title = `Trial balance at ${day(end)}`;
  const print = (b: Balance, i: number): Line => ({ id: `r${i + 1}`, print: b.name, values: { [b.side]: b.amount } });
  if (d === "easy") {
    const all = [...list, { name: "Equity", amount: equity, side: "cr" as const }].sort(byName);
    const sum = all.filter((b) => b.side === "dr").reduce((t, b) => t + b.amount, 0);
    return {
      stem: `${owner} owns ${shop}. These balances were in the ledgers on ${day(end)}:\n${told(all)}`,
      parts: [statement("a", `Prepare the trial balance at ${day(end)}. Enter each balance on the correct side and total both sides.`, { title, columns: COLUMNS, blocks: [{ id: "tb", lines: inPairs(all.map(print)) }, { id: "sum", lines: [totals(sum)] }] }, `${SIDE_NOTE} Both sides total ${money(sum)}.`)]
    };
  }
  if (d === "medium") {
    const all = [...list].sort(byName);
    const sum = all.filter((b) => b.side === "dr").reduce((t, b) => t + b.amount, 0);
    return {
      stem: `${owner} owns ${shop}. These balances were in the ledgers on ${day(end)}. The balance of the equity account is not known.\n${told(all)}`,
      parts: [statement("a", `Prepare the trial balance at ${day(end)}, including the equity.`, {
        title, columns: COLUMNS, blocks: [{ id: "tb", lines: [...inPairs(all.map(print)), { id: "eq", print: "Equity", values: { cr: equity }, own: balancing("eq", "cr") }] }, { id: "sum", lines: [totals(sum)] }]
      }, `${SIDE_NOTE} The equity is the figure that makes the two sides agree: ${money(sum)} − ${money(sum - equity)} = ${money(equity)}.`)]
    };
  }
  const gap = step(rng, 90, 990, 10) * (rng.bool() ? 1 : -1);
  const all = [...list, { name: "Equity", amount: equity + gap, side: "cr" as const }].sort(byName);
  // too much on the credit side: the suspense account has a debit balance
  const side = gap > 0 ? "dr" : "cr";
  const sum = Math.max(...(["dr", "cr"] as const).map((s) => all.filter((b) => b.side === s).reduce((t, b) => t + b.amount, 0)));
  const free = (b: Balance, i: number): Line => ({ id: `r${i + 1}`, label: b.name, values: { [b.side]: b.amount }, ...(b.accept ? { accept: b.accept } : {}) });
  const later = Math.round((list[0].amount * rng.int(6, 9)) / 1000) * 10;
  return {
    stem: `${owner} owns ${shop}. These balances were in the ledgers on ${day(end)}. The totals will not agree, because of errors in the books.\n${told(all)}\nInventory was counted on ${day(end)} and valued at ${money(later)}.`,
    parts: [statement("a", `Prepare the trial balance at ${day(end)}. Name each account, enter any difference in a suspense account, and total both sides.`, {
      title, columns: COLUMNS, detailsLabel: "Account", blocks: [{ id: "tb", spare: 2, lines: [...inPairs(all.map(free)), { id: "sus", label: "Suspense", accept: ["Difference", "Suspense (difference)"], values: { [side]: Math.abs(gap) }, own: balancing("sus", side) }] }, { id: "sum", lines: [totals(sum)] }]
    }, `${SIDE_NOTE} The ${side === "dr" ? "credit" : "debit"} side is higher by ${money(Math.abs(gap))}, so the suspense account has a ${side === "dr" ? "debit" : "credit"} balance. The inventory at the end of the year is not in the ledgers yet, so it is left out. Both sides then total ${figure(sum)}.`)]
  };
});

// --- TB3: purpose and limits --------------------------------------------------------------------------------------------

const AGREE = "A trial balance shows whether total debits equal total credits. Errors with an equal debit and credit do not change that, so they stay hidden.";
export const TB_USES: Point[] = [
  P("agree", "To check that the total of the debit balances equals the total of the credit balances (arithmetical accuracy)", [
    ["debit*", "credit*", "equal*|agree*|same|match*|balance*"], ["arithmetic*|mathematical*", "accura*|correct*|check*|error*"]
  ], [["all errors|every error|no errors|error free|free of errors|free from errors"]]),
  P("find", "To help to find some errors in the double entry", [["error*|mistake*", "find*|locat*|detect*|identif*|discover*|reveal*|show*|spot*"]], [["all errors|all the errors|every error|all mistakes|any error|no errors|no mistakes|prevent*"], ["error*|mistake*", "cannot|not|never|no"]]),
  P("statements", "To help to prepare the financial statements, because the balances are all in one list", [["financial statement*|income statement|statement of financial position|final accounts", "prepar*|help*|draw up|basis|used|use|make*|easier"], ["balances", "one place|one list|together|all accounts|summar*"]], [["shows the profit|show the profit|calculates profit|calculate the profit"]])
];
export const TB_LIMITS: Point[] = [
  P("hidden", "Some errors are not shown: the totals still agree when a debit and an equal credit are both wrong", [
    ["not show*|not reveal*|not detect*|not find*|not identif*|not disclose*|not all errors|some errors|cannot detect|cannot show|cannot reveal|cannot find|cannot identify|do not affect|does not affect|not affected", "error*|mistake*|omission|commission|principle|reversal|compensating|original entry"],
    ["still agree*|still balance*|even if|even though|may agree|will agree|can agree", "error*|mistake*|omission|commission|principle|reversal|compensating|original entry|wrong"]
  ], [["shows all errors|show all errors|reveals all errors|finds all errors|no errors remain"], ["not show the profit"]])
];
/** Hidden from the trial balance (true) or shown by it. */
const SEEN: Array<[string, boolean]> = [
  ["A payment for rent was not recorded at all", false], ["Wages were entered in the bank account but not in the wages account", true], ["A sale to {p} was entered in {q}'s account", false], ["The sales account was added up wrongly", true],
  ["The purchase of machinery was debited to purchases", false], ["A sales invoice was entered with the wrong amount in both accounts", false], ["Discount allowed was entered on the credit side of its account", true], ["A payment of $540 was entered as $450 in one account only", true]
];

export const tb3 = ask((rng, d) => {
  const [owner, p, q] = some(rng, PEOPLE, 3);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and prepares a trial balance every ${rng.pick(["month", "three months"])}.`;
  const rows = (n: number) => rng.shuffle([...some(rng, SEEN.filter((s) => s[1]), Math.floor(n / 2)), ...some(rng, SEEN.filter((s) => !s[1]), Math.ceil(n / 2))]).map(([t, seen]): [string, string] => [t.replace("{p}", p).replace("{q}", q), seen ? "Totals differ" : "Totals agree"]);
  const table = (n: number) => tickOne("t", "", "Each of these errors is made on its own. Tick to show its effect on the trial balance.", ["Totals agree", "Totals differ"], rows(n), n, AGREE);
  if (d === "easy") {
    return {
      stem,
      parts: [
        pickOne("a", "", "What does a trial balance check?", "That total debit balances equal total credit balances", rng.shuffle<[string, string]>([
          ["That the business has made a profit", "Profit is worked out in the income statement."], ["That customers have paid on time", "The receivables ledger shows who still owes money."], ["That the bank statement agrees with the cash book", "That is a bank reconciliation."], ["That there are no errors in the books", AGREE]
        ]).slice(0, 3), AGREE),
        rng.bool()
          ? pickOne("b", "", "The totals of the trial balance agree. What does this prove?", "Total debits equal total credits, but there may still be errors", [["There are no errors in the books", AGREE], ["Every transaction has been recorded", "A transaction left out completely changes neither side."], ["The bank balance is right", "The bank reconciliation checks this."]], AGREE)
          : pickOne("b", "", "What does a trial balance list?", "The balances of the ledger accounts", [["The transactions of the month", "These are in the books of original entry."], ["The items on the bank statement", "The bank sends this list."], ["The assets and liabilities only", "Income, expenses, drawings and equity are listed as well."]], "A trial balance is a list of the balances in the ledgers on one date, in a debit and a credit column.")
      ]
    };
  }
  if (d === "medium") return { stem, parts: [explain("a", "", `State two reasons why ${owner} prepares a trial balance.`, TB_USES, 2, `It checks the arithmetic of the double entry, helps to find some errors, and gives the balances for the financial statements. ${AGREE}`), table(4)] };
  return {
    stem: `${stem} The totals of the latest one agree.`,
    parts: [
      explain("a", "", `${owner} says that this proves the books are correct. State the limitation of a trial balance that shows this is wrong.`, TB_LIMITS, 1, AGREE),
      table(5),
      nameIt("c", `Next time the totals do not agree. Name the account in which ${owner} can put the difference until the errors are found.`, [{ id: "x", label: "Account:", accept: ["Suspense account", "Suspense", "The suspense account", "Suspense a/c"] }], "The suspense account holds the difference, so that work on the financial statements can start. It is cleared when the errors are corrected.")
    ]
  };
});
