// Accounting concepts (spec 1C, and applied at the period end in 5A): naming, applying and explaining them.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { explain, inOrder, matchUp, money, nameIt, PEOPLE, pickOne, SHOPS, some, stated, step, tickOne, tied, work, type Pattern, type Point } from "./common";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

export type Concept = "accruals" | "prudence" | "consistency" | "materiality" | "money" | "entity";
export const CONCEPT_NAME: Record<Concept, string> = {
  accruals: "Accruals", prudence: "Prudence", consistency: "Consistency", materiality: "Materiality", money: "Money measurement", entity: "Business entity"
};
const OTHER_NAMES: Record<Concept, string[]> = {
  accruals: ["accrual", "matching", "accruals (matching)", "accruals/matching", "accruals and matching", "accrual basis", "accruals basis"],
  prudence: ["prudent", "prudency"],
  consistency: ["consistent"],
  materiality: ["material"],
  money: ["money", "monetary measurement", "money measurment"],
  entity: ["entity", "separate entity", "business entities", "accounting entity", "separate business entity"]
};
/** The concept's name, with or without "concept" after it. */
export const conceptNames = (c: Concept): string[] => {
  const all = [CONCEPT_NAME[c], ...OTHER_NAMES[c]];
  return [...all, ...all.map((n) => `${n} concept`), ...all.map((n) => `the ${n} concept`)];
};
const MEANING: Record<Concept, string> = {
  accruals: "Accruals: income and expenses belong to the period they relate to, not the period the money is received or paid.",
  prudence: "Prudence: profits and assets are not overstated, and likely losses are recorded as soon as they are expected.",
  consistency: "Consistency: the same methods are used from one year to the next, so that the results can be compared.",
  materiality: "Materiality: an item too small to affect anyone's decisions need not be treated in the strictly correct way.",
  money: "Money measurement: only things that can be given a value in money are recorded.",
  entity: "Business entity: the business is separate from its owner, so only the business's own transactions go in its books."
};
/** Two concepts that students confuse, for feedback. */
const wrongConcept = (c: Concept): string => MEANING[c];
const CONCEPTS = Object.keys(CONCEPT_NAME) as Concept[];

const DEFINITIONS: Array<[Concept, string]> = [
  ["accruals", "Expenses are recorded in the year they relate to, even if they are paid in a different year."],
  ["accruals", "Revenue is matched with the costs of earning it in the same period."],
  ["accruals", "Income is recorded when it is earned, not when the money arrives."],
  ["prudence", "Profits and assets should not be overstated."],
  ["prudence", "Likely losses are recorded as soon as they are expected, but profits only when they are made."],
  ["prudence", "Where there is doubt, the lower value of an asset is used."],
  ["consistency", "The same accounting methods are used from one year to the next."],
  ["consistency", "Similar items are treated in the same way each year, so that the results can be compared."],
  ["materiality", "Items of very small value can be treated as an expense, even if they will be used for several years."],
  ["materiality", "An item is only treated separately if its size could affect the decisions of someone reading the statements."],
  ["money", "Only transactions that can be given a value in money are recorded."],
  ["money", "Something that cannot be valued in money, such as good service, is left out of the books."],
  ["entity", "The transactions of the owner are kept separate from those of the business."],
  ["entity", "The business is treated as separate from the person who owns it."]
];

/** What a business has done. {n} is the owner. */
const SCENARIOS: Array<[Concept, string]> = [
  ["accruals", "{n} paid rent in advance for next year and left that part out of this year's expenses."],
  ["accruals", "{n} included the electricity used in the last month of the year, although the bill had not been paid."],
  ["accruals", "{n} spread the cost of a delivery van over the years it will be used."],
  ["accruals", "{n} left out rent received from a tenant for the first month of next year."],
  ["prudence", "{n} created a provision for irrecoverable debts because some customers may not pay."],
  ["prudence", "{n} valued damaged inventory at the amount it can be sold for, which is less than it cost."],
  ["prudence", "{n} wrote off the debt of a customer who has gone out of business."],
  ["prudence", "{n} did not record the profit on an order that a customer may still cancel."],
  ["consistency", "{n} used the straight line method for machinery again, as in every earlier year."],
  ["consistency", "{n} decided not to change the method of valuing inventory, so that this year can be compared with last year."],
  ["consistency", "{n} kept to the same percentage for depreciating vehicles as last year."],
  ["materiality", "{n} treated a stapler costing $6 as an expense, although it will last for years."],
  ["materiality", "{n} recorded a $4 waste bin as a general expense, not as a non-current asset."],
  ["materiality", "{n} did not count the few unused envelopes in a drawer at the year end."],
  ["money", "{n} did not record the skill of the staff in the books, because no amount can be put on it."],
  ["money", "{n} left the good reputation of the shop out of the books, because it cannot be given a reliable value."],
  ["money", "{n} did not record how happy the customers are, because it has no money value."],
  ["entity", "{n} paid a family holiday from the business bank account and recorded it as drawings."],
  ["entity", "{n} did not record the electricity bill for the family home in the business books."],
  ["entity", "{n} recorded the money put into the business from personal savings as equity."],
  ["entity", "{n} took goods from the shop for personal use and recorded their cost as drawings."]
];

const options = (rng: Rng, right: Concept, how = 3): Array<[string, string]> =>
  some(rng, CONCEPTS.filter((c) => c !== right), how).map((c) => [CONCEPT_NAME[c], wrongConcept(c)]);

/** The pairs that are easily confused, and what tells them apart. */
const HARD_DEFINITIONS: Array<{ concept: Concept; text: string; near: Concept }> = [
  { concept: "prudence", text: "{n} reduced the value of trade receivables because some customers may not pay.", near: "accruals" },
  { concept: "accruals", text: "{n} included the telephone calls of the last month in this year's expenses, although no bill had come.", near: "prudence" },
  { concept: "materiality", text: "{n} treated a $5 ruler that will last ten years as an expense.", near: "money" },
  { concept: "money", text: "{n} left out of the books the arrival of a talented new manager.", near: "materiality" },
  { concept: "consistency", text: "{n} refused to change the depreciation method just to show a higher profit this year.", near: "prudence" },
  { concept: "entity", text: "{n} charged only the business's share of the car insurance to the business.", near: "accruals" },
  { concept: "accruals", text: "{n} charged one quarter of a four-year licence to each year.", near: "consistency" },
  { concept: "prudence", text: "{n} valued inventory at what it cost, although it is likely to sell for much more.", near: "money" }
];

const LETTERS = ["i", "ii", "iii", "iv"];

export const co1 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  if (d === "easy") {
    const [c1, text] = rng.pick(DEFINITIONS);
    const [c2, event] = rng.pick(SCENARIOS.filter(([c]) => c !== c1));
    return {
      stem: "",
      parts: [
        pickOne("a", "", `Which accounting concept does this describe?\n${text}`, CONCEPT_NAME[c1], options(rng, c1), MEANING[c1]),
        pickOne("b", "", `Which accounting concept is being applied?\n${event.replaceAll("{n}", n)}`, CONCEPT_NAME[c2], options(rng, c2), MEANING[c2])
      ]
    };
  }
  if (d === "medium") {
    const picked = some(rng, CONCEPTS, 3).map((c) => rng.pick(SCENARIOS.filter(([x]) => x === c)));
    return {
      stem: `${n} owns ${rng.pick(SHOPS)}.\n${picked.map(([, t], i) => `(${LETTERS[i]}) ${t.replaceAll("{n}", n)}`).join("\n")}`,
      parts: [
        nameIt("a", "Name the accounting concept applied in each case.", picked.map(([c], i) => ({ id: LETTERS[i], label: `(${LETTERS[i]})`, accept: conceptNames(c) })), picked.map(([c]) => MEANING[c]).join("\n"))
      ]
    };
  }
  const picked = some(rng, HARD_DEFINITIONS, 5).reduce<typeof HARD_DEFINITIONS>((all, x) => (all.some((y) => y.concept === x.concept) ? all : [...all, x]), []).slice(0, 3);
  const extra = CONCEPTS.filter((c) => !picked.some((x) => x.concept === c)).map((c) => CONCEPT_NAME[c]).slice(0, 1);
  const last = rng.pick(HARD_DEFINITIONS.filter((x) => !picked.includes(x)));
  const pairs = picked.map((x): [string, string] => [x.text.replaceAll("{n}", n), CONCEPT_NAME[x.concept]]);
  return {
    stem: `${n} owns ${rng.pick(SHOPS)}.`,
    parts: [
      matchUp("a", "", "Match each action to the accounting concept it applies.", pairs, pairs.length, picked.map((x) => MEANING[x.concept]).join("\n"), extra),
      nameIt("b", `${last.text.replaceAll("{n}", n)}\nName the accounting concept applied.`, [{ id: "c", label: "Concept:", accept: conceptNames(last.concept) }], `${MEANING[last.concept]} It is not ${CONCEPT_NAME[last.near].toLowerCase()}. ${MEANING[last.near]}`)
    ]
  };
});

// --- CO2: apply the concept -------------------------------------------------------------------

type Treat = { concept: Concept; q: string; right: string; wrong: Array<[string, string]>; why: string };
/** How a transaction should be recorded, with fresh figures each time. */
function treatments(rng: Rng, n: string): Treat[] {
  const year = 12 * step(rng, 100, 400, 25);
  const extra = rng.pick([2, 3]);
  const cost = step(rng, 1400, 2800, 50);
  const nrv = cost - step(rng, 150, 600, 50);
  const bill = step(rng, 200, 900, 20);
  const small = rng.int(4, 9);
  return [
    {
      concept: "accruals",
      q: `${n} paid ${money((year / 12) * (12 + extra))} for insurance. This covered the whole of the financial year and the first ${extra} months of the next year. How much should be charged to the income statement for the year?`,
      right: money(year),
      wrong: [
        [money((year / 12) * (12 + extra)), `This includes ${extra} months that belong to next year.`],
        [money((year / 12) * extra), "This is the part that belongs to next year."],
        ["Nothing until the insurance ends", "The insurance for this year has already been used."]
      ],
      why: `Only the 12 months that belong to this year are charged: ${money(year)}. The rest is an other receivable.`
    },
    {
      concept: "prudence",
      q: `Inventory that cost ${money(cost)} is damaged and can now be sold for only ${money(nrv)}. At what value should it be shown?`,
      right: money(nrv),
      wrong: [
        [money(cost), "It can no longer be sold for its cost, so this overstates the asset."],
        [money(cost + nrv), "The two values are alternatives; they are not added."],
        [money(cost - nrv), "This is the loss, not the value of the inventory."]
      ],
      why: `Inventory is valued at the lower of its cost and what it can be sold for: ${money(nrv)}.`
    },
    {
      concept: "entity",
      q: `${n} used the business bank account to pay a ${money(bill)} bill for the family home. How should this be recorded?`,
      right: "Debit drawings, credit bank",
      wrong: [
        ["Debit general expenses, credit bank", "The bill belongs to the owner, not to the business, so it is not a business expense."],
        ["Debit bank, credit drawings", "Money has left the bank, so bank is credited."],
        ["It should not be recorded", "Business money has been used, so the bank account must show it."]
      ],
      why: "The bill is the owner's own. Paying it with business money is drawings."
    },
    {
      concept: "materiality",
      q: `${n} bought a pair of scissors for ${money(small)}. They will be used in the office for several years. How should the cost be treated?`,
      right: "As an expense of the year in which they were bought",
      wrong: [
        ["As a non-current asset that is depreciated each year", "The amount is too small to be worth depreciating."],
        ["As drawings", "They were bought for the business, not for the owner."],
        ["It should not be recorded", "Business money was spent, so it must be recorded."]
      ],
      why: "The amount is so small that treating it as an expense will not mislead anyone."
    },
    {
      concept: "consistency",
      q: `${n} has always used the straight line method for equipment. This year another method would show a higher profit. What should ${n} do?`,
      right: "Keep using the straight line method",
      wrong: [
        ["Use the method that gives the higher profit", "Wanting a higher profit is not a reason to change; the results could no longer be compared."],
        ["Use a different method for each item", "Similar items should be treated in the same way."],
        ["Leave out depreciation this year", "Depreciation is a cost of every year the equipment is used."]
      ],
      why: "Using the same method each year means that the results can be compared."
    },
    {
      concept: "money",
      q: `${n} has just trained the staff to give better service. How should the better service be shown in the financial statements?`,
      right: "It should not be shown",
      wrong: [
        ["As a non-current asset at an estimated value", "There is no reliable money value for good service."],
        ["As revenue", "Revenue comes only from sales."],
        ["As an increase in equity", "Equity changes only with profits, losses, capital and drawings."]
      ],
      why: "Good service has no reliable value in money, so it is left out. The cost of the training itself is recorded."
    }
  ];
}

const FOLLOWS = "Follows the concepts";
const BREAKS = "Breaks a concept";
const RIGHT_OR_WRONG: Array<[string, string, Concept]> = [
  ["Leaving next year's rent, already paid, out of this year's expenses", FOLLOWS, "accruals"],
  ["Recording wages owed to staff at the year end as an expense", FOLLOWS, "accruals"],
  ["Recording the owner's own food bill as drawings", FOLLOWS, "entity"],
  ["Showing damaged inventory at the lower amount it can be sold for", FOLLOWS, "prudence"],
  ["Treating a $5 stapler as an expense", FOLLOWS, "materiality"],
  ["Using the same depreciation method each year", FOLLOWS, "consistency"],
  ["Leaving the loyalty of customers out of the books", FOLLOWS, "money"],
  ["Recording all the rent paid as an expense, although part of it is for next year", BREAKS, "accruals"],
  ["Leaving out an unpaid electricity bill for this year", BREAKS, "accruals"],
  ["Recording the owner's holiday as a travel expense", BREAKS, "entity"],
  ["Showing inventory at its selling price because it is higher than its cost", BREAKS, "prudence"],
  ["Ignoring a customer who is very unlikely to pay", BREAKS, "prudence"],
  ["Changing the depreciation method each year to show the highest profit", BREAKS, "consistency"],
  ["Showing the skill of the staff as a non-current asset", BREAKS, "money"]
];

export const co2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const all = treatments(rng, n);
  if (d === "easy") {
    const [x, y] = some(rng, all, 2);
    return {
      stem: `${n} owns ${rng.pick(SHOPS)}.`,
      parts: [x, y].map((t, i) => pickOne("ab"[i], "", t.q, t.right, t.wrong, `${t.why} ${MEANING[t.concept]}`))
    };
  }
  if (d === "medium") {
    const rows = rng.shuffle([...some(rng, RIGHT_OR_WRONG.filter((r) => r[1] === FOLLOWS), 2), ...some(rng, RIGHT_OR_WRONG.filter((r) => r[1] === BREAKS), 2)]);
    const broken = rows.filter((r) => r[1] === BREAKS).map((r) => r[2]);
    return {
      stem: "",
      parts: [
        tickOne("a", "", "Tick to show whether each treatment follows the accounting concepts or breaks one.", [FOLLOWS, BREAKS], rows.map(([t, c]): [string, string] => [t, c]), 4,
          [...new Set(broken)].map((c) => MEANING[c]).join("\n"))
      ]
    };
  }
  const parts = rng.pick([
    () => {
      const months = rng.int(1, 5);
      const each = step(rng, 200, 900, 20);
      const paid = each * (12 + months);
      return {
        stem: `${n} owns ${rng.pick(SHOPS)}. During the year ${n} paid rent of ${money(paid)}, covering the 12 months of the year and the first ${months} month${months > 1 ? "s" : ""} of the next year. ${n} recorded all of it as an expense of this year.`,
        parts: [
          nameIt("a", "Name the accounting concept that this breaks.", [{ id: "c", label: "Concept:", accept: conceptNames("accruals") }], MEANING.accruals),
          work("b", "Calculate the rent that should be charged to the income statement for the year.", { label: "Rent ($):", value: each * 12, errors: [[paid, "This is what was paid, including months that belong to next year."], [each * months, "This is the part for next year."], [each * (12 - months), "Take next year's months off the 12 + extra months paid for, not off this year's 12."]] }, 2,
            [`M1 finding the rent for one month: ${money(paid)} ÷ ${12 + months} = ${money(each)}`, `A1 ${money(each * 12)}`],
            `The payment covers ${12 + months} months, so one month is ${money(paid)} ÷ ${12 + months} = ${money(each)}. The year is charged with 12 months: ${money(each * 12)}.`,
            [{ id: "m", label: "Rent for one month ($):", answer: { type: "number", value: each }, marks: 1 }])
        ]
      };
    },
    () => {
      const total = step(rng, 1200, 4800, 100);
      const own = rng.pick([20, 25, 30, 40]);
      const business = (total * (100 - own)) / 100;
      return {
        stem: `${n} owns ${rng.pick(SHOPS)} and uses one car for the business and for the family. The car cost ${money(total)} to run this year, all paid from the business bank account. ${own}% of the use was for the family. ${n} recorded ${money(total)} as motor expenses.`,
        parts: [
          nameIt("a", "Name the accounting concept that this breaks.", [{ id: "c", label: "Concept:", accept: conceptNames("entity") }], MEANING.entity),
          work("b", "Calculate the motor expenses that should be charged to the income statement.", { label: "Motor expenses ($):", value: business, errors: [[total - business, "This is the family's share, which is drawings."], [total, "This includes the family's use of the car."]] }, 2,
            [`M1 finding the family's share: ${own}% × ${money(total)} = ${money(total - business)}`, `A1 ${money(business)}`],
            `The family's share is ${own}% × ${money(total)} = ${money(total - business)}, which is drawings. The business is charged ${money(total)} − ${money(total - business)} = ${money(business)}.`,
            [{ id: "m", label: "Family's share ($):", answer: { type: "number", value: total - business }, marks: 1 }])
        ]
      };
    },
    () => {
      const cost = step(rng, 6000, 14000, 100);
      const part = step(rng, 600, 1800, 50);
      const sell = part - step(rng, 100, 500, 50);
      return {
        stem: `${n} owns ${rng.pick(SHOPS)}. Closing inventory was valued at its cost of ${money(cost)}. This includes damaged goods which cost ${money(part)} and can now be sold for only ${money(sell)}.`,
        parts: [
          nameIt("a", "Name the accounting concept that is broken by valuing the damaged goods at cost.", [{ id: "c", label: "Concept:", accept: conceptNames("prudence") }], MEANING.prudence),
          work("b", "Calculate the value of the closing inventory that should be shown.", { label: "Inventory ($):", value: cost - (part - sell), errors: [[cost - part, "The damaged goods still have a value: what they can be sold for."], [cost - sell, "Take off the fall in value, not the selling price."], [cost, "This still values the damaged goods at cost."]] }, 2,
            [`M1 finding the fall in value: ${money(part)} − ${money(sell)} = ${money(part - sell)}`, `A1 ${money(cost - (part - sell))}`],
            `The damaged goods fall in value by ${money(part)} − ${money(sell)} = ${money(part - sell)}, so the inventory is ${money(cost)} − ${money(part - sell)} = ${money(cost - (part - sell))}.`,
            [{ id: "m", label: "Fall in value ($):", answer: { type: "number", value: part - sell }, marks: 1 }])
        ]
      };
    }
  ])();
  return parts;
});

// --- CO3 and AC1: explain the concept in a situation -------------------------------------------

const COSTS = ["expenses", "expense", "wages", "rent", "costs"];
export type Situation = {
  concept: Concept;
  /** What was done; {n} is the owner. */
  text: string;
  /** Why the concept calls for it. */
  reason: string;
  wrong: Array<[string, string]>;
  points: Point[];
  effect: Point;
  note: string;
};

/** Situations for the "name it and explain" questions. Each point ties the direction to its noun. */
export const SITUATIONS: Situation[] = [
  {
    concept: "accruals",
    text: "At the year end, part of the rent {n} had paid was for the next financial year. {n} left that part out of the income statement.",
    reason: "The rent for next year is not an expense of this year",
    wrong: [
      ["The rent had not been paid yet", "It had been paid; it was paid in advance."],
      ["The rent was too small to record", "Nothing says that the amount is small; that would be materiality."],
      ["The rent belongs to the owner, not to the business", "The rent is a business expense, just not of this year."]
    ],
    points: [
      P("period", "The rent paid in advance belongs to the next year, so it is not an expense of this year", [
        ["next year|next period|next financial year|following year|following period|later period|future period|in advance|prepa*", "belong*|relate*|for the|expense|not this year|match*"],
        ["match*", "period|year"],
        ["only", "this year|current year|relate* to the year|relate* to the period", "expense*|rent|charge*|included"]
      ], [["next year is an expense of this year|not paid yet|has not been paid|still owe*"]])
    ],
    effect: P("effect", "The profit for this year would be understated (too low)", [
      [stated(["profit"], "under")], [stated(COSTS, "over")]
    ], [[stated(["profit"], "over")], [stated(COSTS, "under")]]),
    note: "Rent paid in advance is an other receivable. Charging it this year would make the expenses too high and the profit too low."
  },
  {
    concept: "accruals",
    text: "At the year end {n} owed wages for the last week of the year. {n} added these wages to the wages in the income statement.",
    reason: "The wages were for work done this year, although they had not been paid",
    wrong: [
      ["The wages will be an expense of next year, when they are paid", "Expenses belong to the year in which the work was done, not when they are paid."],
      ["The wages might never be paid", "The wages are owed and will be paid."],
      ["The wages belong to the owner, not to the business", "Staff wages are a business expense."]
    ],
    points: [
      P("period", "The wages are for work done in this year, even though they have not been paid", [
        ["this year|current year|this period|same year|same period|the year they relate|the period they relate|the year it relate*|the period it relate*|when incurred|when they are incurred|when it was incurred|not when paid|not when they are paid", "work*|wage*|expense*|cost*|record*|incurred|belong*|relate*"],
        ["match*", "period|year"]
      ], [["when paid", "record*|only"], ["belong to next year|expense of next year|relate to next year"]])
    ],
    effect: P("effect", "The profit for this year would be overstated (too high)", [
      [stated(["profit"], "over")], [stated(COSTS, "under")]
    ], [[stated(["profit"], "under")], [stated(COSTS, "over")]]),
    note: "Wages owing are an other payable. Leaving them out would make the expenses too low and the profit too high."
  },
  {
    concept: "accruals",
    text: "{n} bought a machine that will be used for five years. {n} charges depreciation on it to the income statement each year.",
    reason: "The cost of the machine is matched with the years in which it is used",
    wrong: [
      ["Money is set aside each year to buy a new machine", "Depreciation is not a payment and saves no money."],
      ["It shows what the machine could be sold for each year", "Depreciation spreads the cost; it does not measure the selling price."],
      ["The machine is too small an item to be an asset", "A machine is clearly large enough to be a non-current asset."]
    ],
    points: [
      P("spread", "The cost of the machine is spread over the years it is used", [
        ["cost|value", "spread*|match*|allocat*|charged over|shared over|divided over", "year*|period*|life|used|benefit*|revenue"]
      ], [["save* money|sav* up|set aside money|replace the machine|new machine|cash is put aside|provide cash"]])
    ],
    effect: P("effect", "The profit for the year would be overstated (too high)", [
      [stated(["profit"], "over")]
    ], [[stated(["profit"], "under")]]),
    note: "Each year that uses the machine bears part of its cost."
  },
  {
    concept: "prudence",
    text: "{n} thinks that some customers may not pay what they owe. {n} created a provision for irrecoverable debts.",
    reason: "A likely loss is recorded, so trade receivables are not overstated",
    wrong: [
      ["The customers have already gone out of business", "Then the debts would be written off; a provision is for debts that may not be paid."],
      ["The provision keeps cash ready for the loss", "A provision sets no cash aside."],
      ["It makes the profit as high as possible", "A provision lowers the profit."]
    ],
    points: [
      P("overstate", "It avoids overstating the trade receivables (assets) or the profit", [
        ["not overstate*|not be overstated|not overstated|avoid overstat*|avoids overstat*|prevent* overstat*|prevents overstat*|stop* overstat*|does not overstate|are not overstated|is not overstated", "receivable*|asset*|profit*"],
        ["likely loss*|expected loss*|possible loss*|potential loss*|anticipat* loss*|foreseeable loss*", "record*|recogni*|includ*|provid*|account*|anticipat*"]
      ], [["not understate*|avoid understat*|avoids understat*|so profit is overstated|make profit higher"]])
    ],
    effect: P("effect", "The provision reduces the profit for the year", [
      [`${tied(["profit", "profit for the year"], "down")}|reduces profit|reduces the profit|reduce the profit|lowers the profit|decreases the profit|decrease the profit|reduces the income`]
    ], [[`${tied(["profit", "profit for the year"], "up")}|increases profit|increases the profit|increase the profit`]]),
    note: "Prudence says that a likely loss is recorded now, but a likely profit is not."
  },
  {
    concept: "prudence",
    text: "Some of {n}'s inventory is out of fashion and can only be sold for less than it cost. {n} valued it at the amount it can be sold for.",
    reason: "The expected loss is recorded now, so the inventory is not overstated",
    wrong: [
      ["Inventory is always valued at its selling price", "It is valued at cost, unless it can be sold only for less."],
      ["The goods have not been paid for yet", "Whether they were paid for does not affect their value."],
      ["The value is too small to record", "Nothing says that the amount is small; that would be materiality."]
    ],
    points: [
      P("overstate", "It avoids overstating the inventory (asset) or the profit", [
        ["not overstate*|not be overstated|not overstated|avoid overstat*|avoids overstat*|prevent* overstat*|prevents overstat*|stop* overstat*|does not overstate|are not overstated|is not overstated", "inventory|inventories|asset*|profit*"],
        ["lower of cost"],
        ["likely loss*|expected loss*|possible loss*|potential loss*|anticipat* loss*|foreseeable loss*", "record*|recogni*|includ*|account*|anticipat*"]
      ], [["not understate*|avoid understat*|avoids understat*|so profit is overstated|make profit higher|higher of cost"]])
    ],
    effect: P("effect", "The profit for the year is reduced", [
      [`${tied(["profit", "profit for the year"], "down")}|reduces profit|reduces the profit|reduce the profit|lowers the profit|decreases the profit|decrease the profit`]
    ], [[`${tied(["profit", "profit for the year"], "up")}|increases profit|increases the profit|increase the profit`]]),
    note: "Inventory is valued at the lower of cost and what it can be sold for, so that no profit is claimed that may never be made."
  },
  {
    concept: "entity",
    text: "{n} took goods from the business for personal use. {n} recorded the cost of the goods as drawings and took it off purchases.",
    reason: "The goods were for the owner, who is separate from the business",
    wrong: [
      ["The goods were sold on credit to a customer", "The goods were taken by the owner, not sold."],
      ["The goods were too small in value to record", "They were recorded; a small value would be materiality."],
      ["The goods will be paid for next year", "Drawings are not repaid; they reduce the owner's equity."]
    ],
    points: [
      P("separate", "The owner and the business are separate, so the owner's personal items are not business expenses", [
        ["separate*|different|distinct|not the same|apart", "owner*|business|personal|entity"],
        ["personal|private|own use|owner*", "not a business expense|not business expense*|not an expense of the business|not a cost of the business|not business cost*|not part of the business"]
      ], [["owner and the business are the same|owner and business are the same|not separate"]])
    ],
    effect: P("effect", "The profit would be understated (too low), because the cost of sales would be too high", [
      [stated(["profit"], "under")], [stated(["cost of sales", "purchases", "expenses"], "over")]
    ], [[stated(["profit"], "over")], [stated(["cost of sales", "purchases", "expenses"], "under")]]),
    note: "Only the goods used by the business belong in its cost of sales."
  },
  {
    concept: "consistency",
    text: "{n} could show a higher profit this year by changing the method of depreciation. {n} kept the method used in earlier years.",
    reason: "The results of different years can be compared",
    wrong: [
      ["The old method always gives the highest profit", "The other method would give a higher profit this year."],
      ["A method can never be changed for any reason", "A method can be changed for a good reason, but not just to show a higher profit."],
      ["It keeps the owner's money separate from the business", "That is the business entity concept."]
    ],
    points: [
      P("compare", "Using the same method each year means the results of different years can be compared", [
        ["same|not chang*|every year|each year|year to year|year on year|consisten*", "compar*"],
        ["compar*", "year*|period*|result*|profit*|performance"]
      ], [["cannot be compared|not be compared|can not be compared|harder to compare|difficult to compare", "same method|same depreciation|consisten*"], ["different method*|changing the method*|change of method", "be compared|easier to compare|easy to compare"]])
    ],
    effect: P("effect", "Changing the method just to raise the profit would mislead the people who read the statements", [
      ["mislead*|manipulat*|distort*|not true and fair|unfair|biased|untrue|unreliable|not reliable"]
    ], [["same method", "mislead*|manipulat*|distort*"]]),
    note: "A change of method alters the profit even when the business has not done any better."
  },
  {
    concept: "materiality",
    text: "{n} bought a calculator for $8. It will last for several years, but {n} recorded it as an expense of this year.",
    reason: "The amount is too small to affect anyone's decisions",
    wrong: [
      ["Everything used in an office is an expense", "Office equipment of a larger value is a non-current asset."],
      ["The calculator belongs to the owner", "It was bought for the business."],
      ["It cannot be given a value in money", "Its cost, $8, is known."]
    ],
    points: [
      P("small", "The amount is too small to affect the decisions of people who read the financial statements", [
        ["small|insignificant|immaterial|not material|low value|low cost|minor|not significant|tiny|little", "amount|value|cost|decision*|effect|affect*|profit|matter*|item|calculator|expense|user*"]
      ], [["large amount|significant amount|big amount|is material|high value"]])
    ],
    effect: P("effect", "It would not be worth the time to depreciate it each year", [
      ["not worth|waste|too much time|time consuming|more trouble|not be worth|unnecessary|no need|pointless|costs more", "depreciat*|time|record*|asset*|effort"]
    ], [["must be depreciated|should be depreciated"]]),
    note: "Treating it as an expense saves work, and nobody would be misled by it."
  }
];

export const situationName = (s: Situation, stem = "Name the accounting concept that is being applied.") =>
  nameIt("a", stem, [{ id: "c", label: "Concept:", accept: conceptNames(s.concept) }], MEANING[s.concept]);

export const co3 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const s = rng.pick(SITUATIONS);
  const stem = `${n} owns ${rng.pick(SHOPS)}. ${s.text.replaceAll("{n}", n)}`;
  if (d === "easy") {
    return {
      stem,
      parts: [
        pickOne("a", "", "Which accounting concept is being applied?", CONCEPT_NAME[s.concept], options(rng, s.concept), MEANING[s.concept]),
        pickOne("b", "", "Which is the reason for this treatment?", s.reason, s.wrong, `${s.reason}. ${s.note}`)
      ]
    };
  }
  const parts = [situationName(s), explain("b", "", "Explain how this concept applies here.", s.points, 1, `${s.note} ${MEANING[s.concept]}`)];
  if (d === "medium") return { stem, parts };
  const effects: Partial<Record<string, string>> = { consistency: "Explain what the problem would be if the method were changed.", materiality: "Give a reason why recording it as a non-current asset would be a poor use of time." };
  const reduces = s.effect.text.startsWith("The provision") || s.effect.text.startsWith("The profit for the year is reduced");
  const q = effects[s.concept] ?? (reduces ? "State the effect of this treatment on the profit for the year." : "State the effect on the profit for the year if this had not been done.");
  return { stem, parts: [...parts, explain("c", "", q, [s.effect], 1, s.note)] };
});

export { MEANING as CONCEPT_MEANING, treatments, wrongConcept, options as conceptOptions };
