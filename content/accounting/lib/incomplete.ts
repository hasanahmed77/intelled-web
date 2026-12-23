// Incomplete records (spec 4H, 4I, 4J): profit from equity, credit sales and purchases from control accounts,
// and financial statements built from what the owner can tell you.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, day, explain, inOrder, money, nextDay, PEOPLE, SHOPS, step, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { A, expenseLines, follow, from, named, near, only, paid, printed, trade, wearing, WIDE, assetBlocks, type Asset } from "./final";
import { account, own, statement, type Item, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

// --- IR1: profit from equity ------------------------------------------------------------------------------------------

const GROWS = "Closing equity = opening equity + new equity + profit − drawings, so profit = closing equity − opening equity + drawings − new equity.";

export const ir1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const base = `${owner} owns ${rng.pick(SHOPS)} and does not keep full accounting records.`;
  const fixed = step(rng, 9000, 34000, 100);
  const inventory = step(rng, 3400, 11800, 10);
  const receivables = step(rng, 1800, 7600, 10);
  const bank = step(rng, 600, 5200, 10);
  const payables = step(rng, 1500, 5400, 10);
  const loan = step(rng, 2000, 6000, 500);
  const assets = fixed + inventory + receivables + bank;
  const equity = assets - payables - loan;
  const list = rng.shuffle([`${rng.pick(["Shop fittings", "Delivery van", "Equipment"])}, at carrying value: ${money(fixed)}`, `Inventory: ${money(inventory)}`, `Trade receivables: ${money(receivables)}`, `Bank: ${money(bank)}`, `Trade payables: ${money(payables)}`, `Loan from the bank: ${money(loan)}`]);
  const total = (id: string, label: string) => work(id, `Calculate the equity on ${day(end)}.`, { label, value: equity, errors: [[assets + payables + loan, "Trade payables and the loan are owed to others, so take them off."], [assets, "This is total assets. Take off the liabilities."], [assets - payables, "Take off the loan too."], [assets - loan, "Take off trade payables too."]] }, 2,
    [`M1 total assets: ${money(assets)}`, `A1 ${money(equity)}`], `Total assets: ${money(assets)}. Liabilities: ${money(payables + loan)}. Equity: ${money(assets)} − ${money(payables + loan)} = ${money(equity)}.`, [{ id: "m", label: "Total assets ($):", answer: amount(assets), marks: 1 }]);
  if (d === "easy") return { stem: `${base} These were the assets and liabilities on ${day(end)}:\n${list.join("\n")}`, parts: [total("a", "Equity ($):")] };
  const profit = step(rng, 9000, 31000, 10);
  const drawings = Math.round((profit * rng.int(40, 85)) / 1000) * 10;
  if (d === "medium") {
    const open = equity + drawings - profit;
    if (open < 2500) return ir1.pick(rng, d);
    return {
      stem: `${base} The equity was ${money(open)} on ${day(start)} and ${money(equity)} on ${day(end)}. During the year ${owner} took ${money(drawings)} from the business for personal use.`,
      parts: [work("a", `Calculate the profit for the year ended ${day(end)}.`, { label: "Profit ($):", value: profit, errors: [[equity - open, "Add back the drawings: they came out of the profit."], [equity - open - drawings, "Drawings are added back, not taken off."], [open - equity + drawings, "Take the opening equity from the closing equity."]] }, 2, [`M1 change in equity: ${money(equity - open)}`, `A1 ${money(profit)}`],
        `${money(equity)} − ${money(open)} + ${money(drawings)} = ${money(profit)}. ${GROWS}`, [{ id: "m", label: "Change in equity ($):", answer: amount(equity - open), marks: 1 }])]
    };
  }
  const added = step(rng, 1000, 6000, 500);
  const goods = step(rng, 80, 640, 10);
  const open = equity + drawings + goods - added - profit;
  if (open < 2500) return ir1.pick(rng, d);
  const k = drawings + goods - added - open;
  return {
    stem: `${base} The equity on ${day(start)} was ${money(open)}. These were the assets and liabilities on ${day(end)}:\n${list.join("\n")}\nDuring the year ${owner} took out ${money(drawings)} in cash and goods costing ${money(goods)}, and paid ${money(added)} of personal savings into the business.`,
    parts: [
      total("a", "Closing equity ($):"),
      follow(work("b", `Calculate the profit for the year ended ${day(end)}.`, {
        label: "Profit ($):", value: profit,
        errors: [[profit + added, "The savings paid in are new equity, not profit. Take them off."], [profit - goods, "The goods taken are drawings too. Add them back."], [equity - open, "Add back the drawings and take off the new equity."], [profit + 2 * added, "New equity is taken off, not added."]]
      }, 3, [`M1 drawings: ${money(drawings)} + ${money(goods)} = ${money(drawings + goods)}`, `A2 ${money(profit)}, or a figure that follows from their closing equity`],
      `Drawings: ${money(drawings)} + ${money(goods)} = ${money(drawings + goods)}. Profit: ${money(equity)} − ${money(open)} + ${money(drawings + goods)} − ${money(added)} = ${money(profit)}. ${GROWS}`,
      [{ id: "m", label: "Total drawings ($):", answer: amount(drawings + goods), marks: 1 }]), `x${k < 0 ? "-" : "+"}${Math.abs(k)}`, "a/v")
    ]
  };
});

// --- IR2: credit sales and purchases ---------------------------------------------------------------------------------------

type Kind = "sales" | "purchases";
const SIDES = {
  sales: { account: "Trade Receivables Control Account", people: "credit customers", ledger: "Trade receivables", big: "dr", money: "Received from credit customers", label: "Sales", accept: ["Credit sales", "Revenue"], cash: "Cash sales", total: "revenue" },
  purchases: { account: "Trade Payables Control Account", people: "credit suppliers", ledger: "Trade payables", big: "cr", money: "Paid to credit suppliers", label: "Purchases", accept: ["Credit purchases"], cash: "Cash purchases", total: "purchases" }
} as const;

export const ir2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const kind = rng.pick<Kind>(["sales", "purchases"]);
  const s = SIDES[kind];
  const end = yearEnd(rng);
  const start = yearStart(end);
  const credit = step(rng, 24000, 88000, 10);
  const open = near(rng, credit, 0.09);
  const size = (x: number) => near(rng, credit, x);
  const extras: Array<[string, string, number, string[]]> = [];
  const back = kind === "sales" ? "Returns inwards" : "Returns outwards";
  const disc = kind === "sales" ? "Discount allowed" : "Discount received";
  if (d !== "easy") extras.push([disc, disc, size(0.012), []], [back, back, size(0.02), kind === "sales" ? ["Sales returns"] : ["Purchases returns"]]);
  if (d === "hard") {
    if (kind === "sales" && rng.bool()) extras.push(["Irrecoverable debts written off", "Irrecoverable debts", size(0.008), ["Irrecoverable debt", "Bad debts"]]);
    else extras.push([`Balances set off against accounts in the ${kind === "sales" ? "payables" : "receivables"} ledger`, "Set-off", size(0.006), ["Contra", "Set off", kind === "sales" ? "Trade payables control account" : "Trade receivables control account", kind === "sales" ? "Payables ledger" : "Receivables ledger", "Contra entry"]]);
  }
  let close = near(rng, credit, 0.095);
  if (close === open) close += 130;
  const moved = open + credit - close - extras.reduce((x, e) => x + e[2], 0);
  const cash = d === "hard" ? size(0.3) : 0;
  const amounts = [open, moved, close, ...extras.map((e) => e[2])];
  if (new Set(amounts).size < amounts.length) return ir2.pick(rng, d);
  const small: Item[] = [{ label: "Bank", amount: moved, accept: ["Cash", "Cash book"] }, ...extras.map(([, label, m, accept]) => ({ label, amount: m, accept: [label, ...accept] }))];
  const big: Item[] = [{ id: "open", label: "Balance b/d", amount: open }];
  const facts = rng.shuffle([`${s.money}: ${money(moved)}`, ...extras.map(([t, , m]) => `${t}: ${money(m)}`), ...(cash ? [`${s.cash}: ${money(cash)}`] : [])]);
  const formula = `${s.money.toLowerCase()} + closing balance${extras.length ? " + the other credits".replace("credits", kind === "sales" ? "credits" : "debits") : ""} − opening balance`;
  const stem = `${owner} owns ${rng.pick(SHOPS)} and does not keep full accounting records. These details are for the year ended ${day(end)}:\n${s.ledger} on ${day(start)}: ${money(open)}\n${s.ledger} on ${day(end)}: ${money(close)}\n${facts.join("\n")}`;
  const note = `The balances and the other entries are known, so credit ${kind} are the missing figure: ${formula} = ${money(credit)}.${cash ? ` ${s.cash} are not on credit, so they do not go in this account.` : ""}`;
  if (d === "easy") {
    return {
      stem,
      parts: [work("a", `Calculate the credit ${kind} for the year.`, { label: `Credit ${kind} ($):`, value: credit, errors: [[moved + open - close, "The balances are the wrong way round: add the closing balance and take off the opening balance."], [moved, `Adjust this for the opening and closing ${s.ledger.toLowerCase()}.`], [moved + open + close, "The opening balance belongs to last year, so take it off."]] }, 3,
        [`M1 adds the closing balance: ${money(moved)} + ${money(close)} = ${money(moved + close)}`, `A2 ${money(credit)}`], `${money(moved)} + ${money(close)} − ${money(open)} = ${money(credit)}. The opening balance is for last year's ${kind}; the closing balance is for this year's ${kind} not yet ${kind === "sales" ? "received" : "paid"}.`,
        [{ id: "m", label: "After adding the closing balance ($):", answer: amount(moved + close), marks: 1 }])]
    };
  }
  const ledger = account("a", `Prepare the control account for ${s.ledger.toLowerCase()}, to find the credit ${kind} for the year. Bring down the balance.${cash ? " Leave out any item that does not belong." : ""}`, {
    title: s.account, dr: s.big === "dr" ? big : small, cr: s.big === "dr" ? small : big,
    close: { id: "close", label: s.label, accept: [s.label, ...s.accept], side: s.big, marks: 2 }, carry: { on: end, next: nextDay(end), given: [{ amount: close, side: s.big }] }
  }, note);
  if (d === "medium") return { stem, parts: [ledger] };
  return {
    stem,
    parts: [ledger, follow(work("b", `Calculate the total ${s.total} for the year.`, { label: `Total ${s.total} ($):`, value: credit + cash, errors: [[credit, `Add the ${s.cash.toLowerCase()}.`], [credit - cash, `${s.cash} are added.`], [moved + cash, `Use the credit ${kind} from the account, not the money ${kind === "sales" ? "received" : "paid"}.`]] }, 1, [`B1 ${money(credit)} + ${money(cash)} = ${money(credit + cash)}, or their credit ${kind} + ${money(cash)}`], `${money(credit)} + ${money(cash)} = ${money(credit + cash)}.`), `x+${cash}`, "a/l#close")]
  };
});

// --- IR3: statements ---------------------------------------------------------------------------------------------------------------

/** Why a trader should keep full records. */
export const RECORDS: Point[] = [
  P("owed", "To know how much is owed by customers and to suppliers", [["owe*|owed|owing|receivable*|payable*|outstanding", "customer*|supplier*|receivable*|payable*|know*|track|record*|how much|chase|who"]], [["reduce what is owed|reduces the amount owed"]]),
  P("errors", "To find errors and fraud more easily", [["error*|mistake*|fraud|theft", "find*|found|detect*|spot*|check*|reduc*|prevent*|identif*|fewer|discover*|avoid*|trial balance"]], [["no errors at all|makes more errors|cause* errors|never any errors"]]),
  P("statements", "To prepare the financial statements quickly and accurately", [
    ["financial statement*|income statement*|statement* of financial position|final accounts", "prepar*|produc*|easier|easily|quick*|accura*|draw up|make*|complete"], ["profit|loss", "accura*|correct*|calculat*|work out|exact|true|know*"]
  ], [["increase* profit|increase* the profit|higher profit|more profit"]]),
  P("decide", "To compare results and make better decisions", [["decision*|plan*|control|budget*", "better|make*|help*|inform*|good|future"], ["compar*", "year*|result*|performance|business*"]], [["worse decision*"]]),
  P("outside", "To give information to a bank or for tax", [["bank|lender*|tax*|loan*|investor*|government", "information|show*|prove*|evidence|need*|require*|give|provide*|calculat*|apply*|get|borrow*|obtain|support*"]], [["to avoid paying tax|avoid tax|pay less tax"]])
];
const RECORDS_NOTE = "Full double entry records show what is owed, let a trial balance be prepared, make errors and fraud easier to find, and give the figures for the financial statements.";

export const ir3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const base = `${owner} owns ${rng.pick(SHOPS)} and does not keep full accounting records.`;
  const t = trade(rng);
  const cos = t.open + t.purchases - t.close;
  const gross = t.revenue - cos;
  if (d === "easy") {
    const open = near(rng, t.purchases, 0.08);
    let close = near(rng, t.purchases, 0.085);
    if (close === open) close += 150;
    const pay = t.purchases + open - close;
    return {
      stem: `${base} These details are for the year ended ${day(end)}:\n${rng.shuffle([`Revenue: ${money(t.revenue)}`, `Paid to credit suppliers: ${money(pay)}`, `Trade payables on ${day(start)}: ${money(open)}`, `Trade payables on ${day(end)}: ${money(close)}`, `Inventory on ${day(start)}: ${money(t.open)}`, `Inventory on ${day(end)}: ${money(t.close)}`]).join("\n")}\nAll purchases are on credit.`,
      parts: [
        work("a", "Calculate the purchases for the year.", { label: "Purchases ($):", value: t.purchases, errors: [[pay + open - close, "The trade payables are the wrong way round: add the closing figure and take off the opening figure."], [pay, "Adjust this for the opening and closing trade payables."]] }, 2, [`M1 ${money(pay)} + ${money(close)} = ${money(pay + close)}`, `A1 ${money(t.purchases)}`],
          `${money(pay)} + ${money(close)} − ${money(open)} = ${money(t.purchases)}.`, [{ id: "m", label: "After adding closing trade payables ($):", answer: amount(pay + close), marks: 1 }]),
        statement("b", `Prepare the trading section of the income statement for the year ended ${day(end)}.`, {
          title: `Income statement for the year ended ${day(end)} (extract)`, columns: A, negatives: true, blocks: [
            { id: "rev", lines: [printed("r", "Revenue", t.revenue)] },
            { id: "cos", title: "Less cost of sales", lines: [printed("o", "Opening inventory", t.open), printed("p", "Purchases", t.purchases, { own: { a: { terms: [{ ref: "a/v" }] } } }), printed("c", "Closing inventory", t.close, { minus: true })] },
            { id: "end", lines: [printed("s", "Cost of sales", cos, { own: from("#cos") }), printed("g", "Gross profit", gross, { own: from("#rev", "-s") })] }
          ]
        }, `Cost of sales: ${money(t.open)} + ${money(t.purchases)} − ${money(t.close)} = ${money(cos)}. Gross profit: ${money(t.revenue)} − ${money(cos)} = ${money(gross)}.`)
      ]
    };
  }
  if (d === "medium") {
    const open = near(rng, t.revenue, 0.07);
    let close = near(rng, t.revenue, 0.075);
    if (close === open) close += 150;
    const got = t.revenue + open - close;
    const value = step(rng, 8000, 26000, 500);
    const worn = Math.round((value * rng.pick([10, 15, 20])) / 100);
    const list = [paid(rng, t.revenue, "Wages", "owed"), paid(rng, t.revenue, rng.pick(["Rent", "Insurance"]), "advance"), { name: "Depreciation of equipment", accept: ["Depreciation", "Depreciation on equipment", "Equipment depreciation", "Depreciation equipment"], told: `Equipment was valued at ${money(value)} on ${day(start)} and at ${money(value - worn)} on ${day(end)}. None was bought or sold.`, charge: worn, note: `Depreciation: ${money(value)} − ${money(value - worn)} = ${money(worn)}.` }];
    const total = list.reduce((s, e) => s + e.charge, 0);
    const profit = gross - total;
    return {
      stem: `${base} These details are for the year ended ${day(end)}:\n${rng.shuffle([`Received from credit customers: ${money(got)}`, `Trade receivables on ${day(start)}: ${money(open)}`, `Trade receivables on ${day(end)}: ${money(close)}`, `Cost of sales: ${money(cos)}`, ...list.map((e) => e.told), `Cash taken by ${owner} for personal use: ${money(near(rng, t.revenue, 0.08))}`]).join("\n")}\nAll sales are on credit.`,
      parts: [
        work("a", "Calculate the revenue for the year.", { label: "Revenue ($):", value: t.revenue, errors: [[got + open - close, "The trade receivables are the wrong way round: add the closing figure and take off the opening figure."], [got, "Adjust this for the opening and closing trade receivables."]] }, 2, [`M1 ${money(got)} + ${money(close)} = ${money(got + close)}`, `A1 ${money(t.revenue)}`],
          `${money(got)} + ${money(close)} − ${money(open)} = ${money(t.revenue)}.`, [{ id: "m", label: "After adding closing trade receivables ($):", answer: amount(got + close), marks: 1 }]),
        statement("b", `Prepare the income statement for the year ended ${day(end)}. Name each expense. Leave out any item that does not belong.`, {
          title: `Income statement for the year ended ${day(end)}`, columns: A, negatives: true, blocks: [
            { id: "rev", lines: [printed("r", "Revenue", t.revenue, { own: { a: { terms: [{ ref: "a/v" }] } } }), printed("s", "Cost of sales", cos, { minus: true, with: "r" })] }, { id: "mid", lines: [printed("g", "Gross profit", gross, { own: from("#rev") })] },
            { id: "exp", title: "Less expenses", lines: expenseLines(list), spare: 1 }, { id: "end", lines: [printed("x", "Total expenses", total, { own: from("#exp") }), printed("n", "Profit for the year", profit, { signed: true, own: from("g", "-x") })] }
          ]
        }, `Gross profit: ${money(t.revenue)} − ${money(cos)} = ${money(gross)}. ${list.map((e) => e.note).join(" ")} Cash taken by the owner is drawings, not an expense.\nTotal expenses: ${money(total)}. Profit for the year: ${money(gross)} − ${money(total)} = ${money(profit)}.`)
      ]
    };
  }
  const wear = wearing(rng, "sl");
  const asset: Asset = { name: wear.asset, cost: wear.cost, dep: wear.before + wear.charge };
  const receivables = step(rng, 2400, 9800, 10);
  const owed = step(rng, 90, 780, 10);
  const advance = step(rng, 90, 780, 10);
  const payables = step(rng, 1800, 7400, 10);
  const bankOpen = step(rng, 800, 3800, 10);
  const got = near(rng, t.revenue, 0.95);
  const spent = got + bankOpen - step(rng, 700, 6200, 10);
  const bank = bankOpen + got - spent;
  const half = assetBlocks([asset], [named("c1", "Inventory", t.close), named("c2", "Trade receivables", receivables, { with: "c1" }), named("c3", "Other receivables", advance), named("c4", "Bank", bank, { accept: ["Cash and cash equivalents", "Cash at bank"], own: { a: { terms: [{ ref: "a/v" }] } } })], 1);
  const equity = half.total - payables - owed;
  const less: Line[] = [named("l1", "Trade payables", payables), named("l2", "Other payables", owed)];
  return {
    stem: `${base} ${owner} can give these details for the year ended ${day(end)}:\nBank balance on ${day(start)}: ${money(bankOpen)}\nTotal received during the year: ${money(got)}\nTotal paid during the year: ${money(spent)}\n${wear.expense.told}\nOn ${day(end)}:\n${rng.shuffle([`Inventory: ${money(t.close)}`, `Owed by credit customers: ${money(receivables)}`, `Owed to credit suppliers: ${money(payables)}`, `Wages owed: ${money(owed)}`, `Insurance paid in advance: ${money(advance)}`]).join("\n")}\nAll receipts and payments go through the bank account.`,
    parts: [
      work("a", `Calculate the bank balance on ${day(end)}.`, { label: "Bank ($):", value: bank, errors: [[got - spent, "Add the balance at the start of the year."], [bankOpen + spent - got, "Add what was received and take off what was paid."]] }, 1, [`B1 ${money(bankOpen)} + ${money(got)} − ${money(spent)} = ${money(bank)}`], `${money(bankOpen)} + ${money(got)} − ${money(spent)} = ${money(bank)}.`),
      statement("b", `Prepare the statement of financial position at ${day(end)}. Name the current assets and the current liabilities. Show the equity as the missing figure.`, {
        title: `Statement of financial position at ${day(end)}`, columns: WIDE, negatives: true, blocks: [
          ...half.blocks, only("eq", [printed("q", "Equity", equity, { own: { a: own("ta", "-#cl") } })]), only("cl", less, "Current liabilities", 1), only("end", [printed("tl", "Total equity and liabilities", half.total, { own: from("q", "#cl") })])
        ]
      }, `${wear.expense.note} Depreciation to date: ${money(wear.before)} + ${money(wear.charge)} = ${money(asset.dep)}. Equity is total assets less liabilities: ${money(half.total)} − ${money(payables + owed)} = ${money(equity)}.`),
      explain("c", "", `State one reason why ${owner} should keep full accounting records.`, RECORDS, 1, RECORDS_NOTE)
    ]
  };
});

