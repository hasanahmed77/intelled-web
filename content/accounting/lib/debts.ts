// Irrecoverable debts and the provision for them (spec 2P, 2Q).
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, day, explain, inOrder, iso, money, nextDay, PEOPLE, pickOne, SHOPS, some, stated, step, tickOne, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { accountNames, nameAccounts } from "./entries";
import { account } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const DEBT = "Irrecoverable debt";
const PROV = "Provision for irrecoverable debts";
const DIFFERENCE = "An irrecoverable debt is known to be lost, so it is written off the customer's account. A provision is an estimate of debts that may be lost; no customer's account is changed.";

// --- ID1: irrecoverable debt or provision? -------------------------------------------------------------------

const WHAT_DEBT = P("lost", "An amount owed that will never be paid, so it is written off", [
  ["will not be paid|will never be paid|will not pay|will never pay|cannot pay|cannot be collected|cannot be recovered|cannot be paid|never be collected|never be recovered|not going to pay|not going to be paid|unable to pay|failed to pay|definitely|bankrupt*|written off|not be collected|not be recovered|not be received|never be received"]
], [["may not|might not|estimat*|possibl*|perhaps|supplier*|the business cannot pay|the business owes"]]);
const WHAT_PROV = P("estimate", "An estimate of the debts that may not be paid", [
  ["estimat*|may not|might not|possibl*|likely|expected|could be lost|doubtful|uncertain|just in case|in case", "debt*|receivable*|pay*|paid|customer*|owed|lost"]
], [["will never|definitely|certain to|has been written off|is written off|supplier*|put aside|set aside|saved|savings"], ["put aside|set aside|saved|savings|supplier*", "not|cannot|dont|wont|never"]]);
const WHY_PROV: Point[] = [
  P("over", "Otherwise trade receivables and the profit would be overstated", [
    [`${stated(["receivables", "trade receivables", "profit", "profits", "assets", "current assets"], "over")}|not overstated|not be overstated|not overstate|realistic|true value|fair value`, "receivable*|profit*|asset*"]
  ], [["so that profit is higher|to increase"]]),
  P("prudence", "To follow the prudence concept: a likely loss is recorded as soon as it is expected", [["prudence|prudent"], ["loss*", "expected|likely|as soon as|possible|anticipat*|recogni*"]], [["ignore*|not recorded"]]),
  P("matching", "To match the likely loss with the revenue of the year in which the sales were made", [["match*|accruals", "loss*|revenue|sales|year|period|expense*|concept|debt*"], ["same year|same period|year of the sale|year in which the sale*", "loss*|debt*|expense*"]])
];
const REDUCE: Point[] = [
  P("check", "Check a customer's credit record before selling on credit", [["credit check*|credit record*|credit rating*|credit history|reference*|credit reference*|creditworth*|credit worth*"], ["check*|investigate|research", "customer*|before"]], [["no check*|stop checking"]]),
  P("limit", "Set a limit on the credit given to each customer", [["credit limit*|limit* on credit|limit* on the credit|limit the credit|limit the amount|limit credit|reduce the credit limit*|less credit"]], [["raise the credit limit|increase the credit limit|higher credit limit|higher limit|larger credit limit|bigger credit limit|longer to pay|more time to pay|no limit|remove*"]]),
  P("chase", "Send statements and reminders to customers who are late", [["remind*|chase*|statement* of account|statement*|follow up|contact*|call* customers|letter*"]]),
  P("discount", "Offer a cash discount for early payment", [["discount*", "early|prompt*|cash|quick*|on time"]], [["trade discount*|bulk"]]),
  P("stop", "Stop selling on credit to customers who are late in paying", [["stop*|refuse*|no more", "credit|suppl*|sell*|sale*"], ["cash only|cash sales only|only sell for cash|pay in advance|payment in advance|deposit*"]])
];
const CASES: Array<[string, string]> = [
  ["{p}, who owes {m}, has been declared bankrupt and can pay nothing", DEBT], ["{p}, who owes {m}, closed the business and cannot be found", DEBT], ["A court has decided that {p} will never be able to pay the {m} owed", DEBT],
  ["Each year about 3% of customers do not pay, but it is not known which", PROV], ["The owner expects that some of the trade receivables may not be collected", PROV], ["2% of trade receivables is set against possible losses next year", PROV]
];

export const id1 = ask((rng, d) => {
  const [owner, who, who2] = some(rng, PEOPLE, 3);
  const shop = rng.pick(SHOPS);
  const m = step(rng, 120, 1900, 10);
  if (d === "easy") {
    const [t, right] = rng.pick(CASES);
    const which = rng.bool();
    const entry = { text: "", dr: "irrecoverable debts", cr: who };
    return {
      stem: `${owner} owns ${shop} and sells goods on credit.`,
      parts: [
        pickOne("a", "", `${t.replace("{p}", who).replace("{m}", money(m))}. What should be recorded?`, right === DEBT ? "An irrecoverable debt" : "A provision for irrecoverable debts", [
          [right === DEBT ? "A provision for irrecoverable debts" : "An irrecoverable debt", DIFFERENCE], ["Nothing, until the customer pays", "Losses are recorded as soon as they are known or expected (prudence)."], ["A trade payable", "A trade payable is an amount the business owes to a supplier."]
        ], DIFFERENCE),
        which
          ? pickOne("b", "", `Which entries write off the ${money(step(rng, 120, 900, 10))} owed by ${who} as irrecoverable?`, `Debit ${entry.dr}, credit ${who}`, [
              [`Debit ${who}, credit ${entry.dr}`, "The two sides are reversed."], [`Debit sales, credit ${who}`, "The sale was made. The loss is an expense of its own."], [`Debit bank, credit ${who}`, "No money has been received."]
            ], "The loss is debited to irrecoverable debts, and the customer's account is credited to close it.")
          : pickOne("b", "", "Where does the provision for irrecoverable debts appear in the statement of financial position?", "Taken off trade receivables", [
              ["Added to trade receivables", "The provision lowers the value of the trade receivables."], ["With the current liabilities", "It is not owed to anyone. It lowers the value of an asset."], ["With the non-current assets", "It belongs with trade receivables, which are a current asset."]
            ], "Trade receivables are shown less the provision, so the figure is the amount likely to be received.")
      ]
    };
  }
  if (d === "medium") {
    const up = rng.bool();
    const change = step(rng, 40, 380, 10);
    const reduce = rng.bool();
    return {
      stem: `${owner} owns ${shop} and sells goods on credit.`,
      parts: [
        nameAccounts("a", "For each item, name the account to be debited and the account to be credited.", [
          { text: `Wrote off ${money(m)} owed by ${who} as irrecoverable`, dr: "Irrecoverable debts", cr: who, note: "The loss is debited to irrecoverable debts, and the customer's account is credited.", amount: m, who },
          { text: `${up ? "Increased" : "Reduced"} the provision for irrecoverable debts by ${money(change)} at the end of the year`, dr: up ? "Income statement" : PROV, cr: up ? PROV : "Income statement", note: `${up ? "An increase is charged to the income statement (debit) and added to the provision (credit)." : "The provision has a credit balance, so a reduction is a debit. It is added to the profit (credit income statement)."} Only the change is entered.`, amount: change, who: who2 }
        ]),
        reduce ? explain("b", "", `State two ways in which ${owner} can reduce the risk of irrecoverable debts.`, REDUCE, 2, "Check customers before giving credit, limit the credit, ask for payment on time, and stop supplying those who do not pay.")
          : explain("b", "", `State one reason why ${owner} makes a provision for irrecoverable debts.`, WHY_PROV, 1, "A provision shows trade receivables at the amount likely to be received and charges the likely loss to the year of the sales. It is an entry in the books: no money is put aside.")
      ]
    };
  }
  const forgot = rng.bool();
  return {
    stem: `${owner} owns ${shop}. Some customers owe money for goods sold on credit.`,
    parts: [
      explain("a", "", "State what is meant by an irrecoverable debt.", [WHAT_DEBT], 1, DIFFERENCE),
      explain("b", "", "State what is meant by a provision for irrecoverable debts.", [WHAT_PROV], 1, DIFFERENCE),
      tickOne("c", "", forgot ? `${owner} should have increased the provision by ${money(step(rng, 50, 400, 10))} but forgot. Tick to show the effect on each figure.` : `${owner} should have reduced the provision by ${money(step(rng, 50, 400, 10))} but forgot. Tick to show the effect on each figure.`, ["Overstated", "Understated", "Not affected"],
        rng.shuffle([["Profit for the year", forgot ? "Overstated" : "Understated"], ["Current assets", forgot ? "Overstated" : "Understated"], ["Revenue", "Not affected"]] as Array<[string, string]>), 3,
        forgot ? "An expense is missing, so the profit is too high. Too little is taken off trade receivables, so current assets are too high. The sales are not changed." : "A reduction adds to the profit, so the profit is too low without it. Too much is taken off trade receivables, so current assets are too low. The sales are not changed.")
    ]
  };
});

// --- ID2: work out the provision --------------------------------------------------------------------------------

/** Receivables and a rate that give a whole number of dollars. */
const RATES = [2, 3, 4, 5];

export const id2 = ask((rng, d) => {
  const [owner, who] = some(rng, PEOPLE, 2);
  const end = yearEnd(rng);
  const rate = rng.pick(RATES);
  const good = step(rng, 6000, 48000, 200);
  const made = cents((good * rate) / 100);
  if (d === "easy") {
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(end)} trade receivables were ${money(good)}. The owner wants a provision for irrecoverable debts equal to ${rate}% of this figure.`,
      parts: [
        work("a", "Calculate the provision for irrecoverable debts.", { label: "Provision ($):", value: made, errors: [[good - made, "This is what is left after the provision."]] }, 1, [`B1 ${rate}% × ${money(good)} = ${money(made)}`], `${rate}% × ${money(good)} = ${money(made)}.`),
        own(work("b", "Calculate the amount shown for trade receivables in the statement of financial position, after the provision.", { label: "Trade receivables ($):", value: good - made, errors: [[good + made, "The provision is taken off."]] }, 1, [`B1 ${money(good - made)}, or ${money(good)} − their provision`], `${money(good)} − ${money(made)} = ${money(good - made)}.`), `${good}-x`, "a/v")
      ]
    };
  }
  if (d === "medium") {
    const off = step(rng, 100, 900, 20);
    // within about a third of the new provision, and never the same
    let old = Math.round((made * rng.int(65, 135)) / 1000) * 10;
    if (Math.abs(old - made) < 10) old += 30;
    const change = cents(made - old);
    const up = change > 0;
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(end)} trade receivables were ${money(good + off)}. This includes ${money(off)} owed by ${who}, which is irrecoverable and has not yet been written off. The provision for irrecoverable debts is to be ${rate}% of the remaining trade receivables. The provision a year before was ${money(old)}.`,
      parts: [
        work("a", "Calculate the new provision for irrecoverable debts.", { label: "New provision ($):", value: made, errors: [[cents(((good + off) * rate) / 100), "Write off the irrecoverable debt first."], [cents(made + off), "The debt written off is not part of the provision."]] }, 2, [`M1 trade receivables after the write-off: ${money(good)}`, `A1 ${money(made)}`],
          `${money(good + off)} − ${money(off)} = ${money(good)}. ${rate}% × ${money(good)} = ${money(made)}.`, [{ id: "m", label: "Trade receivables after the write-off ($):", answer: amount(good), marks: 1 }]),
        own(work("b", "Calculate the change in the provision that is entered in the income statement.", { label: "Change ($):", value: Math.abs(change), errors: [[made, "Only the change is entered, not the whole provision."]] }, 1, [`B1 ${money(Math.abs(change))}, or the difference from their provision`], `${money(Math.max(made, old))} − ${money(Math.min(made, old))} = ${money(Math.abs(change))}.`), up ? `x-${old}` : `${old}-x`, "a/v"),
        pickOne("c", "", "How does this change affect the profit for the year?", up ? "It reduces the profit" : "It increases the profit", [[up ? "It increases the profit" : "It reduces the profit", up ? "A larger provision is an expense." : "A smaller provision is added back to the profit."], ["It has no effect", "The change in the provision goes in the income statement."]], up ? "The provision went up, so the increase is an expense." : "The provision went down, so the reduction is added to the profit.")
      ]
    };
  }
  let now = Math.round((good * rng.int(75, 130)) / 20000) * 200;
  if (now === good) now += 400;
  const off = step(rng, 100, 900, 20);
  const next = cents((now * rate) / 100);
  const change = cents(next - made);
  const total = cents(off + change);
  // the whole charge stays an expense, so its direction needs no question
  const up = change > 0;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(yearStart(end))} trade receivables were ${money(good)}, with a provision for irrecoverable debts of ${money(made)}. On ${day(end)} trade receivables were ${money(now + off)}, before an irrecoverable debt of ${money(off)} was written off. The provision is kept at the same percentage of trade receivables.`,
    parts: [
      work("a", "Calculate the percentage used for the provision.", { label: "Percentage (%):", value: rate }, 1, [`B1 ${money(made)} ÷ ${money(good)} × 100 = ${rate}%`], `${money(made)} ÷ ${money(good)} × 100 = ${rate}%.`),
      own(work("b", `Calculate the provision on ${day(end)}.`, { label: "New provision ($):", value: next, errors: [[cents(((now + off) * rate) / 100), "Write off the irrecoverable debt first."]] }, 2, [`M1 trade receivables after the write-off: ${money(now)}`, `A1 ${money(next)}, or their percentage of ${money(now)}`],
        `${money(now + off)} − ${money(off)} = ${money(now)}. ${rate}% × ${money(now)} = ${money(next)}.`, [{ id: "m", label: "Trade receivables after the write-off ($):", answer: amount(now), marks: 1 }]), `${now}*x/100`, "a/v"),
      own(work("c", "Calculate the change in the provision.", { label: "Change ($):", value: Math.abs(change) }, 1, [`B1 ${money(Math.abs(change))}, or the difference from their provision`], `${money(Math.max(made, next))} − ${money(Math.min(made, next))} = ${money(Math.abs(change))}.`), up ? `x-${made}` : `${made}-x`, "b/v"),
      pickOne("d", "", "What is the total effect of the debt written off and the change in the provision on the profit for the year?", total > 0 ? `It is reduced by ${money(total)}` : total < 0 ? `It is increased by ${money(-total)}` : "There is no effect", effects(off, change, total).map((t): [string, string] => [t, `${up ? "The debt written off and the increase are both expenses" : "The debt written off is an expense, but the reduction in the provision is added to the profit"}: ${money(off)} and ${money(Math.abs(change))}.`]),
        `${up ? "Both are expenses" : "The debt is an expense, and the reduction in the provision is added back"}: ${up ? `${money(off)} + ${money(change)}` : `${money(Math.max(off, -change))} − ${money(Math.min(off, -change))}`} = ${money(Math.abs(total))}.`)
    ]
  };
});

/** Three wrong effects on profit, all different from the right one. */
function effects(off: number, change: number, total: number): string[] {
  const right = total > 0 ? `It is reduced by ${money(total)}` : total < 0 ? `It is increased by ${money(-total)}` : "There is no effect";
  const say = (n: number) => (n > 0 ? `It is reduced by ${money(n)}` : `It is increased by ${money(-n)}`);
  return [...new Set([say(cents(off - change)), say(-total || off), say(off), say(change)])].filter((t) => t !== right && !t.endsWith("$0")).slice(0, 3);
}

function own(part: QuestionPart, value: string, from: string): QuestionPart {
  part.boxes[part.boxes.length - 1].ft = { kind: "expression", value, inputs: { x: from }, accuracy: { kind: "dp", dp: 2 } };
  return part;
}

// --- ID3: the accounts ---------------------------------------------------------------------------------------------

const TITLE = "Provision for irrecoverable debts Account";
const PROV_NOTE = "The provision has a credit balance. An increase is credited, from the income statement; a reduction is debited. The transfer is only the change.";

export const id3 = ask((rng, d) => {
  const [owner, w1, w2] = some(rng, PEOPLE, 3);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const rate = rng.pick(RATES);
  const good = step(rng, 8000, 48000, 200);
  const made = cents((good * rate) / 100);
  const provision = (id: string, old: number, note: string) => {
    const up = made > old;
    return account(id, `Prepare the ledger account for the provision for irrecoverable debts, for the year ended ${day(end)}. Bring down the balance.`, {
      title: TITLE, dr: [], cr: [{ id: "open", label: "Balance b/d", amount: old, date: start }],
      close: { side: up ? "cr" : "dr", label: "Income statement", accept: up ? ["Increase in provision", "Irrecoverable debts"] : ["Decrease in provision", "Reduction in provision"], date: end },
      carry: { on: end, next: nextDay(end), given: [{ amount: made, side: "cr" }] }, dates: "any", dateMark: true
    }, `${note} The change is ${money(Math.max(made, old))} − ${money(Math.min(made, old))} = ${money(Math.abs(made - old))}, ${up ? "an increase, so it is credited here and charged to the income statement" : "a reduction, so it is debited here and added to the profit"}. ${PROV_NOTE}`);
  };
  if (d === "easy") {
    const old = cents(made - Math.min(made - 40, step(rng, 40, 400, 10)));
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the provision for irrecoverable debts was ${money(old)}. On ${day(end)} trade receivables were ${money(good)}, and the provision is to be ${rate}% of them.`,
      parts: [provision("a", old, `The new provision is ${rate}% × ${money(good)} = ${money(made)}.`)]
    };
  }
  const o1 = step(rng, 120, 900, 10);
  let o2 = step(rng, 80, 700, 10);
  if (o2 === o1) o2 += 30;
  const [y, m] = start.split("-").map(Number);
  const inYear = (k: number, x: number) => iso(m + k > 12 ? y + 1 : y, ((m + k - 1) % 12) + 1, x);
  const [d1, d2] = [inYear(rng.int(1, 4), rng.int(3, 26)), inYear(rng.int(6, 10), rng.int(3, 26))];
  const debts = account("a", `Prepare the irrecoverable debts account for the year ended ${day(end)}.`, {
    title: "Irrecoverable debts Account", names: rng.shuffle([owner, w1, w2]),
    dr: [{ id: "one", label: w1, amount: o1, date: d1, accept: [...accountNames(w1), "Trade receivables"] }, { id: "two", label: w2, amount: o2, date: d === "medium" ? end : d2, accept: [...accountNames(w2), "Trade receivables"] }],
    cr: [], close: { side: "cr", label: "Income statement", date: end }, dates: "any"
  }, `Each debt written off is a debit, with the customer's name. The total, ${money(o1 + o2)}, is transferred to the income statement, so no balance is carried down.`);
  if (d === "medium") {
    const old = cents(Math.max(60, made - step(rng, 40, 400, 10)));
    const before = old === made ? made - 30 : old;
    return {
      stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} the provision for irrecoverable debts was ${money(before)}.\n${day(d1)}: Wrote off ${money(o1)} owed by ${w1}.\n${day(end)}: Trade receivables were ${money(good + o2)}. This includes ${money(o2)} owed by ${w2}, which is to be written off.\nThe provision is to be ${rate}% of the remaining trade receivables.`,
      parts: [debts, provision("b", before, `${money(good + o2)} − ${money(o2)} = ${money(good)}, and ${rate}% of this is ${money(made)}. ${w1}'s debt had already been taken out.`)]
    };
  }
  const was = good + step(rng, 1600, 9000, 200);
  const old = cents((was * rate) / 100);
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. On ${day(start)} trade receivables were ${money(was)}, and the provision for irrecoverable debts was ${money(old)}. The provision is kept at the same percentage of trade receivables.\n${day(d1)}: Wrote off ${money(o1)} owed by ${w1}.\n${day(d2)}: Wrote off ${money(o2)} owed by ${w2}.\n${day(end)}: Trade receivables were ${money(good)}, after both debts had been written off.`,
    parts: [debts, provision("b", old, `The percentage is ${money(old)} ÷ ${money(was)} × 100 = ${rate}%, so the new provision is ${rate}% × ${money(good)} = ${money(made)}.`)]
  };
});

export { REDUCE, WHAT_DEBT, WHAT_PROV, WHY_PROV };
