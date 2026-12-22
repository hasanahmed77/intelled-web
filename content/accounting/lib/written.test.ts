import { describe, expect, it } from "vitest";
import { pointStatuses } from "@/features/marking/answers/written";
import type { Point } from "./common";
import { SITUATIONS } from "./concepts";
import { ACCRUAL_WHY } from "./accruals";
import { DAY_BOOK_PURPOSE } from "./daybooks";
import { REDUCE, WHAT_DEBT, WHAT_PROV, WHY_PROV } from "./debts";
import { CAUSES, WHY_RB, WHY_SL } from "./depreciation";
import { CASH_REASON, TRADE_REASON } from "./documents";
import { PUBLIC_INTEREST } from "./ethics";
import { DEFINE_CAP, DEFINE_REV, EXPENDITURE_WHY, WHY_CAPITAL, WHY_REVENUE } from "./expenditure";
import { IN_CREDIT } from "./ledgers";
import { PARTNER_ADVANTAGES, PARTNER_DRAWBACKS, READERS, SOLE_ADVANTAGES, SOLE_DRAWBACKS } from "./organisations";
import { PETTY_CONTROLS, PETTY_WHY } from "./petty";
import { INCIDENTS, METHODS, SOFT_BAD, SOFT_GOOD } from "./technology";

/**
 * Written answers as students give them. `right`: the answer earns these points on the rules alone.
 * `wrong`: flipped, swapped and vague answers must never be met by the rules (unsure is fine: those
 * go to the second opinion).
 */
type Case = { name: string; points: Point[]; right: Array<[string, string[]]>; wrong: string[] };

const situation = (start: string) => {
  const s = SITUATIONS.find((x) => x.text.includes(start));
  if (!s) throw new Error(`no situation with "${start}"`);
  return [...s.points, s.effect];
};
const reader = (who: string) => READERS.find((r) => r.who.includes(who))!.points;
const control = (text: string) => [PETTY_CONTROLS.find((c) => c.ask.includes(text))!.point];
const incident = (text: string) => [INCIDENTS.find((i) => i.text.includes(text))!.fix];

const CASES: Case[] = [
  {
    name: "sole trader advantages",
    points: SOLE_ADVANTAGES,
    right: [
      ["You keep all the profits for yourself.", ["profit"]],
      ["They do not have to share the profit. Decisions can be made quickly.", ["profit", "decisions"]],
      ["Has full control of the business.", ["control"]],
      ["It is easier to set up.", ["simple"]]
    ],
    wrong: ["The owner shares the profit with a partner.", "Decisions take longer.", "It is better and gives more money.", "The owner has less control of the business.", "It is hard to set up.", "The owner bears all the losses."]
  },
  {
    name: "sole trader drawbacks",
    points: SOLE_DRAWBACKS,
    right: [
      ["The owner has to bear all the losses.", ["losses"]],
      ["It is difficult to raise capital.", ["capital"]],
      ["If the owner is ill the business may have to close.", ["absence"]],
      ["There is a heavy workload.", ["workload"]]
    ],
    wrong: ["The losses are shared.", "More capital can be raised.", "It is harder.", "The owner keeps all the profit.", "There are more skills and ideas.", "If one is ill a partner can take over."]
  },
  {
    name: "partnership advantages",
    points: PARTNER_ADVANTAGES,
    right: [
      ["More capital can be invested into the business.", ["capital"]],
      ["The workload is shared between the partners.", ["work"]],
      ["Losses are shared.", ["losses"]],
      ["The partner may bring new skills.", ["skills"]]
    ],
    wrong: ["The profit has to be shared.", "There is less capital.", "One owner bears all the losses.", "It is good for the business.", "The partners have fewer skills."]
  },
  {
    name: "partnership drawbacks",
    points: PARTNER_DRAWBACKS,
    right: [
      ["Profits have to be shared.", ["profit"]],
      ["There may be arguments between the partners.", ["disagree"]],
      ["Decision making will be slower.", ["slow"]],
      ["Loss of control over the business.", ["control"]]
    ],
    wrong: ["The owner keeps all the profit.", "Decisions are made faster.", "The owner has more control.", "Fewer arguments.", "Losses are shared.", "It is bad for the business."]
  },
  {
    name: "why a bank reads the statements",
    points: reader("a bank"),
    right: [["To see if they can repay the loan.", ["repay"]], ["To check that the business can afford the interest.", ["interest"]], ["To see if there are assets for security.", ["security"]]],
    wrong: ["To see how the business is doing.", "To see if the bank should pay its wages.", "Because it is a stakeholder."]
  },
  {
    name: "why an employee reads the statements",
    points: reader("an employee"),
    right: [["For job security.", ["job"]], ["To see if they can get a pay rise.", ["wages"]]],
    wrong: ["To see how the business is doing.", "To see if the loan can be repaid."]
  },
  {
    name: "rent paid in advance",
    points: situation("part of the rent"),
    right: [
      ["The rent relates to the next year so should not be an expense of this year.", ["period"]],
      ["Expenses should be matched to the period they relate to.", ["period"]],
      ["Without this the profit would be too low.", ["effect"]],
      ["Profit would be understated because expenses would be overstated.", ["effect"]]
    ],
    wrong: [
      "The rent for next year is an expense of this year.", "The profit would be overstated.", "Profit is too high because expenses are too low.", "The rent has not been paid yet.", "It is accruals.", "Without this the profit would be higher."
    ]
  },
  {
    name: "wages owing",
    points: situation("owed wages"),
    right: [
      ["The work was done this year so the wages are an expense of this year even though they are not paid.", ["period"]],
      ["Without this the profit would be too high.", ["effect"]],
      ["Profit would be overstated as the expenses are understated.", ["effect"]]
    ],
    wrong: ["The wages belong to next year when they are paid.", "Profit would be understated.", "Profit is too low because wages are too high.", "The expenses would be overstated.", "Wages must be paid."]
  },
  {
    name: "depreciation",
    points: situation("machine that will be used"),
    right: [["The cost is spread over the years that the machine is used.", ["spread"]], ["It matches the cost of the asset to the periods that benefit from it.", ["spread"]], ["Profit would be overstated.", ["effect"]]],
    wrong: ["It saves money to replace the machine.", "The machine loses value.", "Profit would be understated.", "The cash is put aside each year to spread the cost of a new machine."]
  },
  {
    name: "provision for irrecoverable debts",
    points: situation("may not pay what they owe"),
    right: [
      ["So that trade receivables are not overstated.", ["overstate"]],
      ["Anticipated losses should be recorded.", ["overstate"]],
      ["It reduces the profit for the year.", ["effect"]],
      ["Profit will decrease.", ["effect"]]
    ],
    wrong: ["So that trade receivables are not understated.", "It increases the profit.", "Trade receivables are overstated.", "To be careful.", "The profit is higher because the receivables are lower."]
  },
  {
    name: "inventory below cost",
    points: situation("out of fashion"),
    right: [["So the inventory is not overstated.", ["overstate"]], ["Inventory is valued at the lower of cost and net realisable value.", ["overstate"]], ["Profit falls.", ["effect"]]],
    wrong: ["Inventory is valued at the higher of cost and selling price.", "The profit increases.", "The inventory is not understated.", "Because the goods are old."]
  },
  {
    name: "goods for own use",
    points: situation("took goods from the business"),
    right: [["The owner is separate from the business.", ["separate"]], ["The profit would be too low.", ["effect"]], ["Without this the cost of sales would be overstated.", ["effect"]]],
    wrong: ["The owner and the business are the same.", "The profit would be too high.", "The owner needed the goods.", "Profit would be too high because purchases would be too low."]
  },
  {
    name: "keeping the same method",
    points: situation("changing the method of depreciation"),
    right: [["So that the profits of different years can be compared.", ["compare"]], ["Changing would be misleading.", ["effect"]]],
    wrong: ["Using the same method means years cannot be compared.", "Because it gives a higher profit.", "It is easier."]
  },
  {
    name: "an $8 calculator",
    points: situation("bought a calculator"),
    right: [["The amount is too small to matter.", ["small"]], ["It is not worth the time to record it as an asset.", ["effect"]]],
    wrong: ["It is a large amount.", "It should be depreciated every year.", "It is used in the office."]
  },
  {
    name: "benefits of software",
    points: SOFT_GOOD,
    right: [
      ["Transactions are recorded faster.", ["speed"]], ["Fewer errors are made.", ["accuracy"]], ["Less storage space is needed.", ["storage"]], ["It is easier to find information.", ["access"]]
    ],
    wrong: ["It is faster.", "There will never be any mistakes.", "More errors are made.", "It takes longer to record transactions.", "More storage space is needed.", "It costs money.", "It is better."]
  },
  {
    name: "drawbacks of software",
    points: SOFT_BAD,
    right: [["The software is expensive.", ["cost"]], ["Staff need training.", ["training"]], ["Data can be lost if the computer crashes.", ["failure"]], ["It could be hacked.", ["security"]]],
    wrong: ["It is cheaper than books.", "No training is needed.", "It is worse.", "The data cannot be lost.", "The records cannot be hacked.", "Fewer errors when typing."]
  },
  {
    name: "protecting data",
    points: METHODS,
    right: [["Use strong passwords and back up the data.", ["password", "backup"]], ["Install anti-virus software and a firewall.", ["antivirus", "firewall"]], ["Lock the office.", ["lock"]]],
    wrong: ["Be careful.", "Everyone should use the same password.", "Turn off the firewall.", "Leave the room unlocked."]
  },
  { name: "a destroyed computer", points: incident("water leak"), right: [["Keep a backup on the cloud.", ["backup"]]], wrong: ["Use a password.", "Keep the backup on the same computer.", "Buy a new computer."] },
  { name: "a hacker", points: incident("through the internet"), right: [["They should have a firewall.", ["firewall"]]], wrong: ["Keep a backup copy.", "Turn off the firewall.", "Lock the office."] },
  {
    name: "the public interest",
    points: PUBLIC_INTEREST,
    right: [
      ["Investors and lenders rely on the financial statements.", ["rely"]],
      ["The public must have confidence in the accounting profession.", ["trust"]],
      ["People could make wrong decisions if the information is misleading.", ["harm"]]
    ],
    wrong: ["Only the client relies on the accounts.", "Because the client pays.", "It is the law.", "It is important to be good."]
  },
  {
    name: "why offer a trade discount",
    points: TRADE_REASON,
    right: [["To encourage bulk buying.", ["bulk"]], ["So customers buy in large quantities.", ["bulk"]], ["To reward loyal customers.", ["loyal"]]],
    wrong: ["To make customers pay early.", "To get more money.", "To encourage small orders.", "For customers.", "So that customers buy less."]
  },
  {
    name: "why offer a cash discount",
    points: CASH_REASON,
    right: [["To encourage prompt payment.", ["early"]], ["So that the customer pays quickly.", ["early"]], ["So customers pay on time.", ["early"]]],
    wrong: ["To encourage bulk buying.", "So the customer pays late.", "So that customers pay in cash.", "To make customers happy.", "So that they buy more goods."]
  },
  {
    name: "why keep day books",
    points: DAY_BOOK_PURPOSE,
    right: [
      ["Transactions are recorded in them before being posted to the ledger.", ["list"]], ["It reduces the number of entries in the ledger.", ["detail"]], ["It is easier to trace errors.", ["errors"]], ["Similar transactions are kept together.", ["group"]]
    ],
    wrong: ["It is easier.", "They are recorded after the ledger.", "It makes more entries in the ledger.", "It makes it harder to find errors.", "It is a rule.", "To calculate the profit."]
  },
  {
    name: "meaning of capital expenditure",
    points: DEFINE_CAP,
    right: [["Money spent on buying non-current assets.", ["cap"]], ["Spending to improve a non-current asset.", ["cap"]]],
    wrong: ["Money spent on day-to-day running costs.", "Money the owner puts into the business.", "Money spent on the business.", "Money from selling non-current assets.", "Buying inventory."]
  },
  {
    name: "meaning of revenue expenditure",
    points: DEFINE_REV,
    right: [["Spending on the day-to-day running of the business.", ["rev"]], ["Money spent on running costs.", ["rev"]]],
    wrong: ["Money spent on buying non-current assets.", "Money received from sales.", "The money spent to earn revenue.", "Spending on things that last a long time."]
  },
  {
    name: "why the treatment matters",
    points: EXPENDITURE_WHY,
    right: [["Otherwise profit will be overstated.", ["profit"]], ["So that the correct profit is calculated.", ["profit"]], ["The non-current assets would be understated.", ["assets"]], ["The owner could make wrong decisions.", ["decisions"]]],
    wrong: ["So that the profit is higher.", "To make profit higher.", "To make more profit.", "It is important.", "It does not affect the profit.", "To avoid tax.", "So that the business has more assets."]
  },
  {
    name: "why an extension is capital",
    points: [WHY_CAPITAL],
    right: [["It adds value to the building.", ["improve"]], ["It improves the premises.", ["improve"]]],
    wrong: ["It is a repair to the building.", "It costs a lot of money.", "It is a day-to-day cost.", "It only maintains the premises.", "It is new."]
  },
  {
    name: "why a repair is revenue",
    points: [WHY_REVENUE],
    right: [["It keeps the shop in good condition.", ["repair"]], ["It does not add value to the building.", ["repair"]], ["It is a day-to-day running cost.", ["repair"]]],
    wrong: ["It improves the building.", "It adds value to the shop.", "It is cheap.", "It increases the value of the premises.", "It is not a day-to-day running cost."]
  },
  {
    name: "why keep a petty cash book",
    points: PETTY_WHY,
    right: [
      ["It keeps small payments out of the main cash book.", ["cashbook"]], ["It reduces the number of entries in the cash book.", ["cashbook"]], ["A junior member of staff can be responsible for it.", ["delegate"]],
      ["Only the totals are posted to the ledger.", ["analysis"]], ["It is not practical to write a cheque for small amounts.", ["quick"]]
    ],
    wrong: ["It is easier.", "It puts more entries in the cash book.", "To record large payments.", "To record credit purchases.", "To keep cash.", "The owner can spend more."]
  },
  { name: "signing a voucher", points: control("signed"), right: [["It shows the payment was authorised.", ["signed"]], ["To prevent fraud.", ["signed"]]], wrong: ["To increase fraud.", "Because it is a rule.", "To show the date.", "The payment was not authorised.", "It makes it official."] },
  { name: "attaching receipts", points: control("receipts"), right: [["It is proof that the money was spent.", ["receipt"]], ["To prove the amount paid.", ["receipt"]]], wrong: ["To keep the box tidy.", "It is a rule.", "To prove it was not bought.", "So that money can be received."] },
  { name: "how the imprest helps", points: control("imprest"), right: [["The cash and vouchers should add up to the imprest.", ["imprest"]], ["It limits the amount of cash held.", ["imprest"]]], wrong: ["There is no limit on the cash.", "It is simple.", "It lets staff spend more.", "The money is always spent."] },
  {
    name: "a customer's account in credit",
    points: IN_CREDIT,
    right: [["The customer overpaid.", ["overpaid"]], ["Goods were returned after the customer had paid.", ["returned"]], ["The customer paid a deposit.", ["advance"]]],
    wrong: ["The customer owes money.", "The customer has not paid.", "The customer underpaid.", "The customer returned goods.", "The business paid too much.", "The customer bought goods on credit.", "The customer paid late."]
  },
  {
    name: "causes of depreciation",
    points: CAUSES,
    right: [["Wear and tear.", ["wear"]], ["It becomes obsolete.", ["obsolete"]], ["Passage of time and wear and tear.", ["time", "wear"]], ["New technology makes it out of date.", ["obsolete"]]],
    wrong: ["It loses value.", "It needs repairs.", "To replace the asset.", "It is depreciated each year.", "It was expensive.", "The price goes up."]
  },
  {
    name: "why reducing balance suits",
    points: [WHY_RB],
    right: [["More depreciation is charged in the early years.", ["early"]], ["The charge is higher in the first year when it loses most value.", ["early"]], ["The charge decreases each year.", ["early"]]],
    wrong: ["The same amount is charged each year.", "Less depreciation is charged in the early years.", "The charge is higher in later years.", "It is easier.", "It loses value.", "More depreciation is charged in later years."]
  },
  {
    name: "why straight line suits",
    points: [WHY_SL],
    right: [["The same amount is charged every year.", ["equal"]], ["It is used equally each year.", ["equal"]]],
    wrong: ["It is easy to calculate.", "More is charged in the early years.", "The amount is not the same each year.", "The charge falls each year.", "A different amount is charged each year."]
  },
  {
    name: "an irrecoverable debt",
    points: [WHAT_DEBT],
    right: [["Money owed by a customer who will never pay.", ["lost"]], ["A debt that is written off because the customer cannot pay.", ["lost"]], ["An amount that will not be paid.", ["lost"]]],
    wrong: ["A debt that may not be paid.", "An estimate of the debts that will not be paid.", "Money the business owes.", "A debt that is paid late.", "Money owed by customers.", "The business cannot pay its supplier."]
  },
  {
    name: "a provision for irrecoverable debts",
    points: [WHAT_PROV],
    right: [["An estimate of the debts that customers may not pay.", ["estimate"]], ["An amount for debts that might not be paid.", ["estimate"]]],
    wrong: ["A debt that will never be paid.", "A debt that has been written off.", "Money put aside in the bank in case customers do not pay.", "Cash set aside because customers may not pay.", "Money owed by customers.", "The customers will definitely not pay the debt."]
  },
  {
    name: "why make a provision",
    points: WHY_PROV,
    right: [["So that trade receivables are not overstated.", ["over"]], ["Otherwise profit would be overstated.", ["over"]], ["Because of the prudence concept.", ["prudence"]], ["To match the expected loss to the year of the sale.", ["matching"]]],
    wrong: ["To save money for bad customers.", "So that profit is higher.", "So that trade receivables are not understated.", "Because customers owe money.", "To make sure that customers pay.", "Otherwise the profit would be understated.", "It is required."]
  },
  {
    name: "reducing the risk",
    points: REDUCE,
    right: [["Carry out credit checks.", ["check"]], ["Set credit limits.", ["limit"]], ["Offer cash discounts for prompt payment.", ["discount"]], ["Send reminders.", ["chase"]], ["Refuse to supply more goods to late payers.", ["stop"]]],
    wrong: ["Increase the credit limit.", "Give a trade discount for bulk orders.", "Write off the debt.", "Make a provision.", "Sell more goods.", "Give customers longer to pay.", "Remove credit limits."]
  },
  {
    name: "why adjust for other receivables and payables",
    points: ACCRUAL_WHY,
    right: [["To follow the matching concept.", ["match"]], ["So that expenses are charged in the period they relate to.", ["match"]], ["Otherwise the profit would be overstated.", ["profit"]], ["So that current liabilities are shown correctly.", ["assets"]]],
    wrong: ["To record expenses when they are paid.", "So that the profit is higher.", "To pay the bills.", "It is important.", "To save money for next year.", "So that suppliers are paid."]
  }
];

describe.each(CASES)("$name", ({ points, right, wrong }) => {
  it.each(right)("credits: %s", (answer, ids) => {
    const status = pointStatuses({ type: "written", points, modelAnswer: "" }, answer);
    for (const id of ids) expect(status[id], id).toBe("met");
  });
  it.each(wrong)("never credits on the rules: %s", (answer) => {
    const status = pointStatuses({ type: "written", points, modelAnswer: "" }, answer);
    expect(Object.entries(status).filter(([, s]) => s === "met").map(([id]) => id)).toEqual([]);
  });
});
