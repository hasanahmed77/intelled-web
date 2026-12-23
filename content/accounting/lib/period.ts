// The end of the accounting period (spec 5A to 5E): concepts applied to adjustments, and the figures each
// adjustment gives for the income statement and the statement of financial position.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, cents, day, explain, inOrder, money, MONTHS, PEOPLE, pickOne, SHOPS, some, stated, step, tickOne, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { CONCEPT_MEANING, CONCEPT_NAME, conceptOptions, situationName, SITUATIONS, type Concept, type Situation } from "./concepts";
import { follow, near, revise, type Change } from "./final";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });
const base = (c: Concept): Situation => SITUATIONS.find((s) => s.concept === c) as Situation;
const over = `${stated(["profit"], "over")}`;
const under = `${stated(["profit"], "under")}`;

// --- AC1: which concept, and why ------------------------------------------------------------------------------------------

type Applied = Pick<Situation, "concept" | "text" | "reason" | "wrong" | "points" | "note"> & { effect: Point; q: string };
const NOT_DONE = "State the effect on the profit for the year if this had not been done.";
export const APPLIED: Applied[] = [
  {
    concept: "accruals", text: "Interest on a bank loan for the last two months of the year has not been paid. {n} included it in the interest for the year.", reason: "The interest was for this year, although it is still owed",
    wrong: [["The interest will be an expense of next year, when it is paid", "Expenses belong to the year they relate to, not to the year of payment."], ["The interest is too small to matter", "Nothing says that the amount is small; that would be materiality."], ["The interest belongs to the owner, not to the business", "It is interest on a business loan."]],
    points: [P("period", "The interest is a cost of this year, although it is still owed", [["this year|current year|this period|same year|same period|the year it relate*|the period it relate*|when incurred|when it is incurred|when it was incurred", "interest|expense*|cost*|record*|incurred|belong*|relate*"], ["match*", "period|year"]], [["when paid|when it is paid", "record*|only|belong*"], ["next year", "expense|belong*|relate*"]])],
    effect: P("effect", "The profit for the year would be overstated (too high)", [[over], [stated(["expenses", "expense", "interest", "costs"], "under")]], [[under], [stated(["expenses", "expense", "interest", "costs"], "over")]]), q: NOT_DONE,
    note: "Interest owed is an other payable. Leaving it out would make the expenses too low and the profit too high."
  },
  {
    concept: "accruals", text: "A tenant paid {n} rent for the first two months of next year. {n} left this amount out of this year's income.", reason: "The rent will be earned next year, although it has been received",
    wrong: [["The rent has not been received yet", "It has been received; it is for next year."], ["The tenant may never pay", "The tenant has already paid."], ["Rent received is never income of the business", "It is other income, in the year it is earned."]],
    points: [P("period", "The rent is income of next year, although the money has been received", [["next year|next period|following year|following period|in advance|later period|future period", "belong*|relate*|income|earned|rent|for the"], ["match*", "period|year"], ["not earned|not been earned|not yet earned|unearned"]], [["income of this year|earned this year|belongs to this year|not been received|not yet received"]])],
    effect: P("effect", "The profit for the year would be overstated (too high)", [[over], [stated(["income", "other income"], "over")]], [[under], [stated(["income", "other income"], "under")]]), q: NOT_DONE,
    note: "Rent received in advance is an other payable. Counting it now would make this year's income and profit too high."
  },
  {
    concept: "prudence", text: "A customer who owes money to {n} has gone out of business and will never pay. {n} wrote off the debt.", reason: "The loss is recorded, so trade receivables are not overstated",
    wrong: [["The customer has asked for more time to pay", "The customer will never pay."], ["Writing off a debt brings in cash", "No cash is received."], ["The debt belongs to next year", "The loss is known now, so it is recorded now."]],
    points: [P("overstate", "Trade receivables would be overstated if the debt stayed in the books", [
      [stated(["receivables", "trade receivables", "assets", "asset", "current assets", "profit"], "over")], ["not overstate*|not be overstated|not overstated|avoid overstat*|avoids overstat*|prevent* overstat*|prevents overstat*", "receivable*|asset*|profit*"], ["loss*", "record*|recogni*|as soon as|known|straight away|immediately"]
    ], [[stated(["receivables", "trade receivables", "assets", "asset", "current assets"], "under")], ["not understate*|avoid understat*|may pay later|profit will be higher"]])],
    effect: P("effect", "The profit for the year would be overstated (too high)", [[over], [stated(["expenses", "expense", "costs"], "under")]], [[under], [stated(["expenses", "expense", "costs"], "over")]]), q: NOT_DONE,
    note: "A debt that will not be paid is no longer an asset. Writing it off is an expense."
  },
  {
    concept: "entity", text: "{n} uses the business telephone for family calls. At the year end {n} moved the cost of these calls from telephone expenses to drawings.", reason: "The calls were for the owner, who is separate from the business",
    wrong: [["The calls had not been paid for", "Whether they were paid for makes no difference here."], ["Telephone costs are never an expense", "Business calls are an expense."], ["The calls were made in a different year", "They were made this year, but not for the business."]],
    points: base("entity").points,
    effect: P("effect", "The profit for the year would be understated (too low)", [[under], [stated(["expenses", "expense", "costs", "telephone expenses"], "over")]], [[over], [stated(["expenses", "expense", "costs", "telephone expenses"], "under")]]), q: NOT_DONE,
    note: "Only the business's own calls are an expense. Charging the family's calls would make the expenses too high and the profit too low."
  },
  {
    concept: "consistency", text: "{n} has always made a provision for irrecoverable debts of 4% of trade receivables. A lower rate would raise this year's profit, but {n} kept to 4%.", reason: "The results of different years can be compared",
    wrong: [["4% is the rate that the law requires", "The owner chooses the rate from experience."], ["The rate can never be changed for any reason", "It can be changed for a good reason, but not just to raise the profit."], ["It keeps the owner's money separate from the business", "That is the business entity concept."]],
    points: base("consistency").points, effect: base("consistency").effect, q: "Explain what the problem would be if the rate were changed only to raise the profit.", note: "A lower rate would raise the profit even though the business had not done any better."
  }
];
const plainSituations: Applied[] = SITUATIONS.filter((s) => s.effect.text.startsWith("The profit would be") || s.effect.text.startsWith("The profit for")).filter((s) => !s.effect.text.startsWith("The profit for the year is reduced")).map((s) => ({ ...s, q: NOT_DONE }));

export const ac1 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  const end = yearEnd(rng);
  const intro = `${n} owns ${shop} and is preparing the financial statements for the year ended ${day(end)}.`;
  if (d === "easy") {
    const [s, t] = some(rng, [...APPLIED, base("materiality") as unknown as Applied], 2);
    if (s.concept === t.concept) return ac1.pick(rng, d);
    return { stem: intro, parts: [s, t].map((x, i) => pickOne("ab"[i], "", `${x.text.replaceAll("{n}", n)}\nWhich accounting concept is being applied?`, CONCEPT_NAME[x.concept], conceptOptions(rng, x.concept), CONCEPT_MEANING[x.concept])) };
  }
  const s = rng.pick(d === "medium" ? APPLIED : [...APPLIED, ...plainSituations]);
  const parts = [situationName(s as unknown as Situation), explain("b", "", "Explain how this concept applies here.", s.points, 1, `${s.note} ${CONCEPT_MEANING[s.concept]}`)];
  const stem = `${intro} ${s.text.replaceAll("{n}", n)}`;
  return d === "medium" ? { stem, parts } : { stem, parts: [...parts, explain("c", "", s.q, [s.effect], 1, s.note)] };
});

// --- AC2: a change of policy ----------------------------------------------------------------------------------------------------

type Plan = { concept: Concept; text: string; right: string; wrong: Array<[string, string]>; effect: "higher" | "lower"; why: string };
const PLANS: Plan[] = [
  { concept: "consistency", text: "{n} wants to change from the reducing balance method to the straight line method this year, only because the depreciation will be lower.", right: "Keep using the reducing balance method", wrong: [["Change to the straight line method", "A higher profit is not a good reason to change a method."], ["Change the method again next year", "Results could not be compared from year to year."], ["Charge no depreciation this year", "Depreciation is a cost of every year in which the asset is used."]], effect: "higher", why: "Methods are kept the same unless there is a good reason to change, so that the years can be compared." },
  { concept: "prudence", text: "Trade receivables are higher than last year, but {n} wants to leave out the provision for irrecoverable debts this year.", right: "Make a provision based on this year's trade receivables", wrong: [["Leave the provision out", "Some customers may not pay, so assets and profit would be overstated."], ["Take the whole provision off revenue", "A provision does not change revenue."], ["Wait until a customer fails to pay", "Likely losses are recorded as soon as they are expected."]], effect: "higher", why: "A likely loss is recorded as soon as it is expected." },
  { concept: "prudence", text: "Some of the inventory is damaged and can be sold only for less than it cost. {n} wants to value it at cost.", right: "Value the damaged goods at what they can be sold for", wrong: [["Value the damaged goods at cost", "This would overstate the asset and the profit."], ["Leave the damaged goods out of inventory", "They still have a value."], ["Value all the inventory at its selling price", "Inventory is valued at cost, or lower."]], effect: "higher", why: "Inventory is valued at the lower of cost and what it can be sold for." },
  { concept: "accruals", text: "An electricity bill for the last month of the year came after the year end. {n} wants to leave it for next year.", right: "Include the bill in this year's expenses", wrong: [["Leave the bill for next year", "The electricity was used this year."], ["Record the bill as drawings", "It is a business expense."], ["Record the bill as an other receivable", "It is owed by the business, so it is an other payable."]], effect: "higher", why: "Expenses belong to the year in which they are used, not to the year of payment." },
  { concept: "accruals", text: "{n} paid insurance for this year and for the first three months of next year. {n} wants to charge all of it to this year.", right: "Charge only this year's insurance", wrong: [["Charge all that was paid", "Three months of it belong to next year."], ["Charge nothing this year", "This year's insurance has been used."], ["Record all of it as drawings", "It is a business expense."]], effect: "lower", why: "Insurance for next year is an other receivable, not an expense of this year." },
  { concept: "entity", text: "{n} paid for a family holiday from the business bank account and wants to include it in travel expenses.", right: "Record the holiday as drawings", wrong: [["Include it in travel expenses", "The holiday was not for the business."], ["Leave it out of the books", "Business money was used, so it must be recorded."], ["Record it as a non-current asset", "The business owns nothing as a result."]], effect: "lower", why: "The owner is separate from the business, so personal costs are drawings." }
];
const EFFECTS = { higher: "The profit would be too high", lower: "The profit would be too low", none: "The profit would not change" };

export const ac2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const intro = `${n} owns ${rng.pick(SHOPS)} and is preparing the financial statements at the end of the year.`;
  const [s, t] = some(rng, PLANS, 2);
  const which = (id: string, p: Plan) => pickOne(id, "", `${p.text.replaceAll("{n}", n)}\nWhich accounting concept would this break?`, CONCEPT_NAME[p.concept], conceptOptions(rng, p.concept), CONCEPT_MEANING[p.concept]);
  const todo = (id: string, p: Plan, text = "") => pickOne(id, "", `${text}What should ${n} do?`, p.right, p.wrong, p.why);
  const effect = (id: string, p: Plan) => pickOne(id, "", `What would happen to the profit for the year if ${n} went ahead?`, EFFECTS[p.effect], [[EFFECTS[p.effect === "higher" ? "lower" : "higher"], "Work out whether the expenses would be too high or too low."], [EFFECTS.none, "This would change the expenses of the year."]], `${p.why} ${EFFECTS[p.effect]}.`);
  if (d === "easy") return s.concept === t.concept ? ac2.pick(rng, d) : { stem: intro, parts: [which("a", s), which("b", t)] };
  if (d === "medium") return { stem: `${intro} ${s.text.replaceAll("{n}", n)}`, parts: [todo("a", s), effect("b", s)] };
  if (s.concept === t.concept) return ac2.pick(rng, d);
  return {
    stem: `${intro}\n(i) ${s.text.replaceAll("{n}", n)}\n(ii) ${t.text.replaceAll("{n}", n)}`,
    parts: [
      tickOne("a", "", "Tick to show the concept that each plan would break.", (["accruals", "prudence", "consistency", "entity"] as Concept[]).map((c) => CONCEPT_NAME[c]), [["Plan (i)", CONCEPT_NAME[s.concept]], ["Plan (ii)", CONCEPT_NAME[t.concept]]], 2, `${CONCEPT_MEANING[s.concept]}\n${CONCEPT_MEANING[t.concept]}`),
      tickOne("b", "", "Tick to show the effect of each plan on the profit for the year.", ["Too high", "Too low"], [["Plan (i)", s.effect === "higher" ? "Too high" : "Too low"], ["Plan (ii)", t.effect === "higher" ? "Too high" : "Too low"]], 2, `(i) ${s.why} (ii) ${t.why}`),
      todo("c", s, "Look at plan (i). ")
    ]
  };
});

// --- AC3: put the figure right ----------------------------------------------------------------------------------------------------

export const ac3 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const intro = `${n} owns ${rng.pick(SHOPS)}. The financial year ends on ${day(end)}.`;
  const draft = step(rng, 14000, 46000, 10);
  const up = "It rises";
  const down = "It falls";
  const effect = (id: string, right: string, why: string) => pickOne(id, "", "What happens to the draft profit when this is corrected?", right, [[right === up ? down : up, "Work out whether the expenses rise or fall."], ["It stays the same", "The expenses of the year change, so the profit changes."]], why);
  if (d === "easy") {
    const cost = step(rng, 1200, 6400, 10);
    const lower = rng.bool();
    const sell = lower ? cost - step(rng, 120, 900, 10) : cost + step(rng, 200, 1400, 10);
    const [a, b] = [step(rng, 300, 1900, 10), step(rng, 100, 280, 10)];
    return {
      stem: `${intro} Two lines of goods are in the closing inventory:\nLine 1 cost ${money(cost)} and can be sold for ${money(sell)}.\nLine 2 cost ${money(a)} and can be sold for ${money(lower ? a + b : a - b)}.`,
      parts: [
        work("a", "Calculate the value of the closing inventory.", { label: "Inventory ($):", value: Math.min(cost, sell) + Math.min(a, lower ? a + b : a - b), errors: [[cost + a, "One line can be sold only for less than it cost. Use the lower figure."], [sell + (lower ? a + b : a - b), "Use cost for the line that can be sold for more than it cost."], [Math.max(cost, sell) + Math.max(a, lower ? a + b : a - b), "Use the lower figure of each line, not the higher."]] }, 2, [`B2 ${money(Math.min(cost, sell))} + ${money(Math.min(a, lower ? a + b : a - b))} = ${money(Math.min(cost, sell) + Math.min(a, lower ? a + b : a - b))}`], `Each line is valued at the lower of cost and what it can be sold for: ${money(Math.min(cost, sell))} + ${money(Math.min(a, lower ? a + b : a - b))}.`),
        pickOne("b", "", "Which accounting concept does this follow?", CONCEPT_NAME.prudence, conceptOptions(rng, "prudence"), CONCEPT_MEANING.prudence)
      ]
    };
  }
  if (d === "medium") {
    const own = rng.bool();
    if (own) {
      const total = step(rng, 1200, 5200, 100);
      const share = rng.pick([20, 25, 30, 40]);
      const family = (total * share) / 100;
      const what = rng.pick(["electricity", "telephone", "motor expenses"]);
      return {
        stem: `${intro} The draft income statement includes ${money(total)} for ${what}. ${n} estimates that ${share}% of this was for the family.`,
        parts: [
          work("a", `Calculate the ${what === "telephone" ? "telephone cost" : what} to be charged to the business.`, { label: "Expense ($):", value: total - family, errors: [[family, "This is the family's share, which is drawings."], [total + family, "Take off the family's share."]] }, 2, [`M1 family's share: ${money(family)}`, `A1 ${money(total - family)}`], `${share}% × ${money(total)} = ${money(family)}, which is drawings. ${money(total)} − ${money(family)} = ${money(total - family)}.`, [{ id: "m", label: "Family's share ($):", answer: amount(family), marks: 1 }]),
          effect("b", up, "The expense is lower, so the profit rises."), pickOne("c", "", "Which accounting concept does this follow?", CONCEPT_NAME.entity, conceptOptions(rng, "entity"), CONCEPT_MEANING.entity)
        ]
      };
    }
    const month = step(rng, 120, 900, 10);
    const extra = rng.int(2, 6);
    const what = rng.pick(["insurance", "rent", "website fees"]);
    return {
      stem: `${intro} The draft income statement includes ${money(month * (12 + extra))} for ${what}. This paid for the whole of this year and the first ${extra} months of next year.`,
      parts: [
        work("a", `Calculate the ${what} to be charged to this year.`, { label: "Expense ($):", value: month * 12, errors: [[month * extra, "This is the part for next year."], [month * (12 - extra), "Take next year's months off the months paid for, not off 12."]] }, 2, [`M1 one month: ${money(month)}`, `A1 ${money(month * 12)}`], `${money(month * (12 + extra))} ÷ ${12 + extra} = ${money(month)} a month. This year: 12 × ${money(month)} = ${money(month * 12)}.`, [{ id: "m", label: "One month ($):", answer: amount(month), marks: 1 }]),
        effect("b", up, "The expense is lower, so the profit rises."), pickOne("c", "", "Which accounting concept does this follow?", CONCEPT_NAME.accruals, conceptOptions(rng, "accruals"), CONCEPT_MEANING.accruals)
      ]
    };
  }
  const goods = step(rng, 120, 780, 10);
  const holiday = step(rng, 400, 2400, 10);
  const bill = step(rng, 90, 640, 10);
  if (new Set([goods, holiday, bill]).size < 3) return ac3.pick(rng, d);
  const all: Array<{ text: string; v: number; note: string }> = [
    { text: `Damaged goods were valued at cost. They can be sold for ${money(goods)} less than they cost.`, v: -goods, note: `Inventory falls by ${money(goods)}, so the profit falls (prudence).` }, { text: `A family holiday costing ${money(holiday)} was included in expenses.`, v: holiday, note: `The holiday is drawings, so the profit rises by ${money(holiday)} (business entity).` },
    { text: `Wages of ${money(bill)} owed at the end of the year were left out.`, v: -bill, note: `Wages of this year are added, so the profit falls by ${money(bill)} (accruals).` }
  ];
  const list = rng.shuffle(all);
  const net = list.reduce((s, x) => s + x.v, 0);
  return {
    stem: `${intro} The draft profit for the year is ${money(draft)}, but these treatments break accounting concepts:\n${list.map((x) => x.text).join("\n")}`,
    parts: [
      work("a", "Calculate the correct profit for the year.", { label: "Profit ($):", value: draft + net, errors: [[draft - net, "Each correction has been made the wrong way."], [draft - goods - holiday - bill, "The holiday is not a business expense, so taking it out raises the profit."], [draft + holiday, "Take off the fall in inventory and the wages owed."], [draft + goods + holiday - bill, "A lower closing inventory lowers the profit."], [draft - goods + holiday + bill, "Wages owed are an expense, so they lower the profit."]] }, 3, [`M1 total to take off: ${money(goods)} + ${money(bill)} = ${money(goods + bill)}`, `A2 ${money(draft + net)}`],
        `${list.map((x) => x.note).join(" ")} ${money(draft)} + ${money(holiday)} − ${money(goods + bill)} = ${money(draft + net)}.`, [{ id: "m", label: "Total to take off ($):", answer: amount(goods + bill), marks: 1 }]),
      tickOne("b", "", "Tick to show the concept that each correction follows.", [CONCEPT_NAME.prudence, CONCEPT_NAME.entity, CONCEPT_NAME.accruals], rng.shuffle<[string, string]>([["The damaged goods", CONCEPT_NAME.prudence], ["The family holiday", CONCEPT_NAME.entity], ["The wages owed", CONCEPT_NAME.accruals]]), 3, `${CONCEPT_MEANING.prudence}\n${CONCEPT_MEANING.entity}\n${CONCEPT_MEANING.accruals}`)
    ]
  };
});

// --- EP1: the two figures of an adjustment --------------------------------------------------------------------------------------------

const IS = "income statement";
const SFP = "statement of financial position";
const REC = "other receivables";
const PAY = "other payables";
const REC_NOTE = "An expense paid in advance is an other receivable (a current asset). An expense still owed is an other payable (a current liability).";
function owedOrAhead(id: [string, string], rng: Rng, names: string[]): { fact: string; parts: QuestionPart[] } {
  const owed = rng.bool();
  const name = rng.pick(owed ? names : names.filter((x) => !["wages", "electricity"].includes(x)));
  const m = step(rng, 1800, 14800, 10);
  const x = step(rng, 90, 880, 10);
  const charge = owed ? m + x : m - x;
  const right = `${owed ? PAY : REC}: ${money(x)}`;
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  return {
    fact: `${cap(name)} paid during the year came to ${money(m)}. ${owed ? `A further ${money(x)} was owed on the last day of the year.` : `This includes ${money(x)} for next year.`}`,
    parts: [
      work(id[0], `Calculate the ${name} shown in the ${IS}.`, { label: "Expense ($):", value: charge, errors: [[owed ? m - x : m + x, owed ? "The amount owed is for this year, so add it." : "The amount for next year is taken off."], [m, "This is what was paid. Adjust it to give the expense of the year."]] }, 1, [`B1 ${money(charge)}`], `${money(m)} ${owed ? "+" : "−"} ${money(x)} = ${money(charge)}.`),
      pickOne(id[1], "", `What is shown for ${name} in the ${SFP}?`, cap(right), [[cap(`${owed ? REC : PAY}: ${money(x)}`), REC_NOTE], [cap(`${owed ? PAY : REC}: ${money(charge)}`), "Only the amount owed or paid in advance is shown."], ["Nothing", "An amount owed or paid in advance at the year end is a liability or an asset."]], REC_NOTE)
    ]
  };
}

export const ep1 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const start = yearStart(end);
  const intro = `${n} owns ${rng.pick(SHOPS)}. The financial year ends on ${day(end)}.`;
  const names = ["rent", "insurance", "wages", "electricity", "rates"];
  const asset = rng.pick(["Machinery", "Office equipment", "Fixtures and fittings", "Motor vehicles"]);
  if (d === "easy") {
    const a = owedOrAhead(["a", "b"], rng, names);
    return { stem: `${intro} ${a.fact}`, parts: a.parts };
  }
  if (d === "medium") {
    const a = owedOrAhead(["a", "b"], rng, names);
    const cost = step(rng, 12000, 46000, 1000);
    const rate = rng.pick([10, 20, 25]);
    const rb = rng.bool();
    const before = rb ? (cost * rate) / 100 : (cost * rate * rng.int(1, 2)) / 100;
    const charge = cents(rb ? ((cost - before) * rate) / 100 : (cost * rate) / 100);
    return {
      stem: `${intro} ${a.fact}\n${asset} cost ${money(cost)}, and depreciation to ${day(start)} was ${money(before)}. Depreciation is charged at ${rate}% a year using the ${rb ? "reducing balance" : "straight line"} method.`,
      parts: [
        ...a.parts,
        work("c", `Calculate the depreciation shown in the ${IS}.`, { label: "Depreciation ($):", value: charge, errors: [[rb ? (cost * rate) / 100 : cents(((cost - before) * rate) / 100), rb ? "Use the carrying value, not the cost." : "The straight line method uses the cost each year."], [before + charge, "This is all the depreciation so far. Only this year's charge is an expense of the year."]] }, 1, [`B1 ${money(charge)}`], `${rate}% × ${rb ? `(${money(cost)} − ${money(before)})` : money(cost)} = ${money(charge)}.`),
        follow(work("d", `Calculate the carrying value shown in the ${SFP}.`, { label: "Carrying value ($):", value: cents(cost - before - charge), errors: [[cost - charge, "Take off the depreciation of earlier years too."], [cost - before, "Take off this year's depreciation too."]] }, 1, [`B1 ${money(cents(cost - before - charge))}, or ${money(cost - before)} − their depreciation`], `${money(cost)} − ${money(before)} − ${money(charge)} = ${money(cents(cost - before - charge))}.`), `${cost - before}-x`, "c/v")
      ]
    };
  }
  // hard: months across the year end, and an asset bought in the year
  const month = step(rng, 300, 1600, 20);
  const later = rng.int(2, 9);
  const early = 12 - later;
  const rise = step(rng, 20, 120, 20);
  const name = rng.pick(["rent", "insurance"]);
  const old = month - rise;
  const first = Number(start.slice(5, 7)) - 1;
  const at = (first + early) % 12;
  const paidYear = Number(start.slice(0, 4)) + (first + early >= 12 ? 1 : 0);
  const year = early * old + later * month;
  const cost = step(rng, 12000, 48000, 1200);
  const rate = rng.pick([10, 20, 25]);
  const held = rng.pick([3, 4, 6, 8, 9]);
  const bAt = (first + 12 - held) % 12;
  const bYear = Number(start.slice(0, 4)) + (first + 12 - held >= 12 ? 1 : 0);
  const dep = cents((cost * rate * held) / 1200);
  return {
    stem: `${intro} ${name[0].toUpperCase()}${name.slice(1)} is paid once a year in advance. The amount paid for the 12 months from 1 ${MONTHS[at]} ${paidYear - 1} was ${money(old * 12)}. The amount paid for the 12 months from 1 ${MONTHS[at]} ${paidYear} was ${money(month * 12)}.\n${asset} costing ${money(cost)} ${asset === "Machinery" || asset === "Office equipment" ? "was" : "were"} bought on 1 ${MONTHS[bAt]} ${bYear}. Depreciation is charged at ${rate}% a year using the straight line method, for each month owned.`,
    parts: [
      work("a", `Calculate the ${name} shown in the ${IS} for the year.`, { label: "Expense ($):", value: year, errors: [[month * 12, "Part of this payment is for next year, and the first months of this year were covered by the payment before."], [early * month + later * old, "The months are the wrong way round."], [old * 12, "This payment ended during the year."]] }, 2, [`M1 ${early} months of the earlier payment: ${money(early * old)}`, `A1 ${money(year)}`], `${early} × ${money(old)} + ${later} × ${money(month)} = ${money(year)}.`, [{ id: "m", label: "From the earlier payment ($):", answer: amount(early * old), marks: 1 }]),
      work("b", `Calculate the amount shown for this ${name} in other receivables.`, { label: "Other receivables ($):", value: early * month, errors: [[later * month, "These months belong to this year."], [early * old, "Use the later payment, which runs into next year."]] }, 1, [`B1 ${early} × ${money(month)} = ${money(early * month)}`], `The later payment covers ${early} months of next year: ${early} × ${money(month)} = ${money(early * month)}.`),
      work("c", `Calculate the depreciation of the ${asset.toLowerCase()} shown in the ${IS}.`, { label: "Depreciation ($):", value: dep, errors: [[(cost * rate) / 100, `The asset was owned for only ${held} months of the year.`], [cents((cost * rate * (12 - held)) / 1200), "Count the months from the date of purchase to the end of the year."]] }, 1, [`B1 ${rate}% × ${money(cost)} × ${held} ÷ 12 = ${money(dep)}`], `${rate}% × ${money(cost)} × ${held} ÷ 12 = ${money(dep)}.`),
      follow(work("d", `Calculate the carrying value of the ${asset.toLowerCase()} shown in the ${SFP}.`, { label: "Carrying value ($):", value: cents(cost - dep), errors: [[cost - (cost * rate) / 100, `Charge only ${held} months of depreciation.`]] }, 1, [`B1 ${money(cents(cost - dep))}, or ${money(cost)} − their depreciation`], `${money(cost)} − ${money(dep)} = ${money(cents(cost - dep))}.`), `${cost}-x`, "c/v")
    ]
  };
});

// --- EP2: receivables at the year end -----------------------------------------------------------------------------------------------------

const PROV_NOTE = "First write off the irrecoverable debts, then work out the provision on what is left. Only the change in the provision goes in the income statement. The statement of financial position shows trade receivables less the whole new provision.";

export const ep2 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const who = rng.pick(PEOPLE.filter((x) => x !== n));
  const end = yearEnd(rng);
  const start = yearStart(end);
  const intro = `${n} owns ${rng.pick(SHOPS)}.`;
  const good = step(rng, 8000, 48000, 200);
  const rate = rng.pick([2, 3, 4, 5]);
  const now = (good * rate) / 100;
  const move = Math.max(20, Math.round((now * rng.int(12, 40)) / 1000) * 10);
  const off = step(rng, 120, 1400, 10);
  const net = good - now;
  const netPart = (id: string, box: string) => follow(work(id, `Calculate the amount shown for trade receivables in the ${SFP}, after the provision.`, { label: "Trade receivables ($):", value: net, errors: [[good + now, "The provision is taken off."], [good - move, "Take off the whole provision, not only the change."], [good, "Take off the new provision."]] }, 1, [`B1 ${money(net)}, or ${money(good)} − their provision`], `${money(good)} − ${money(now)} = ${money(net)}.`), `${good}-x`, box);
  if (d === "easy") {
    const old = now - move;
    return {
      stem: `${intro} On ${day(end)} trade receivables were ${money(good)}. The provision for irrecoverable debts is to be raised from ${money(old)} to ${rate}% of trade receivables.`,
      parts: [
        work("a", "Calculate the new provision.", { label: "Provision ($):", value: now, errors: [[now + old, "The new provision replaces the old one. Do not add them."], [net, "This is what is left after the provision."]] }, 1, [`B1 ${rate}% × ${money(good)} = ${money(now)}`], `${rate}% × ${money(good)} = ${money(now)}.`),
        follow(work("b", `Calculate the amount charged to the ${IS} for the provision.`, { label: "Charge ($):", value: move, errors: [[now, "Only the increase is an expense of this year."], [now + old, "Take the old provision off the new one."]] }, 1, [`B1 ${money(move)}, or their provision − ${money(old)}`], `${money(now)} − ${money(old)} = ${money(move)}.`), `x-${old}`, "a/v"), netPart("c", "a/v")
      ]
    };
  }
  const down = d === "hard";
  const old = down ? now + move : now - move;
  const stem = `${intro} On ${day(start)} the provision for irrecoverable debts was ${money(old)}. On ${day(end)} trade receivables were ${money(good + off)}. This includes ${money(off)} owed by ${who}, which has to be written off. The provision is to be ${rate}% of the remaining trade receivables.`;
  const made = work("a", "Calculate the new provision.", { label: "Provision ($):", value: now, errors: [[cents(((good + off) * rate) / 100), "Take off the irrecoverable debt first."], [now + off, "The debt written off is not part of the provision."]] }, 2, [`M1 remaining trade receivables: ${money(good)}`, `A1 ${money(now)}`], `${money(good + off)} − ${money(off)} = ${money(good)}. ${rate}% × ${money(good)} = ${money(now)}.`, [{ id: "m", label: "Remaining trade receivables ($):", answer: amount(good), marks: 1 }]);
  if (!down) {
    return {
      stem,
      parts: [
        made,
        follow(work("b", `Calculate the total charged to the ${IS} for irrecoverable debts and the change in the provision.`, { label: "Total charge ($):", value: off + move, errors: [[off + now, "Only the change in the provision is charged, not all of it."], [move, "Add the debt written off."], [off, "Add the increase in the provision."]] }, 2, [`B2 ${money(off)} + ${money(move)} = ${money(off + move)}, or a figure that follows from their provision`], `Increase in the provision: ${money(now)} − ${money(old)} = ${money(move)}. Total: ${money(off)} + ${money(move)} = ${money(off + move)}. ${PROV_NOTE}`), off >= old ? `x+${off - old}` : `x-${old - off}`, "a/v"), netPart("c", "a/v")
      ]
    };
  }
  const change = move - off;
  if (Math.abs(change) < 20) return ep2.pick(rng, d);
  return {
    stem,
    parts: [
      made,
      pickOne("b", "", `How is the change in the provision shown in the ${IS}?`, "As income", [["As an expense", "The provision has fallen, so the change adds to the profit."], ["It is not shown", "The change in the provision is always shown."]], `The provision falls from ${money(old)} to ${money(now)}. The decrease, ${money(move)}, is added as income.`),
      work("c", "The debt written off is an expense. Calculate the overall change in the profit for the year. Put a decrease in brackets.", { label: "Change in profit ($):", value: change, errors: [[-change, change > 0 ? "The fall in the provision is larger than the debt written off, so the profit rises." : "The debt written off is larger than the fall in the provision, so the profit falls."], [-move - off, "A fall in the provision raises the profit."], [-off, "Include the fall in the provision."], [move, "Include the debt written off."]] }, 2, [`B2 ${money(move)} − ${money(off)} = ${change < 0 ? `(${money(-change)})` : money(change)}`], `The fall in the provision adds ${money(move)}, and the debt written off takes ${money(off)} away: ${change < 0 ? `a decrease of ${money(-change)}` : `an increase of ${money(change)}`}. ${PROV_NOTE}`),
      netPart("d", "a/v")
    ]
  };
});

// --- EP3: revise the profit ------------------------------------------------------------------------------------------------------------------

const LATE: Change[] = [
  { text: "Wages of {m} were owed at the end of the year.", print: "Wages owed", sign: -1, range: [120, 880, 10], note: "Wages of this year are an expense, so the profit falls." }, { text: "Electricity of {m} used in the last month had not been paid for.", print: "Electricity owed", sign: -1, range: [80, 560, 10], note: "Electricity used this year is an expense, so the profit falls." },
  { text: "Rent received from a tenant included {m} for next year.", print: "Rent received in advance", sign: -1, range: [150, 900, 10], note: "This rent is income of next year, so the profit falls." }, { text: "Depreciation of {m} on equipment had not been charged.", print: "Depreciation", sign: -1, range: [600, 3800, 10], note: "Depreciation is an expense, so the profit falls." },
  { text: "A debt of {m} was to be written off as irrecoverable.", print: "Irrecoverable debt", sign: -1, range: [90, 780, 10], note: "A debt written off is an expense, so the profit falls." }, { text: "The provision for irrecoverable debts was to be increased by {m}.", print: "Provision for irrecoverable debts", sign: -1, range: [40, 320, 10], note: "An increase in the provision is an expense, so the profit falls." },
  { text: "Insurance paid included {m} for next year.", print: "Insurance paid in advance", sign: 1, range: [90, 780, 10], note: "This is an expense of next year, so the profit rises." }, { text: "Commission of {m} earned this year had not been received.", print: "Commission owed to the business", sign: 1, range: [90, 780, 10], note: "Commission earned this year is income, so the profit rises." },
  { text: "The provision for irrecoverable debts was to be reduced by {m}.", print: "Provision for irrecoverable debts", sign: 1, range: [40, 320, 10], note: "A decrease in the provision is income, so the profit rises." }, { text: "Advertising paid included {m} for a campaign next year.", print: "Advertising paid in advance", sign: 1, range: [90, 780, 10], note: "This is an expense of next year, so the profit rises." }
];
const SOLD: Change[] = [
  { text: "A machine was sold for {m} more than its carrying value. This had not been recorded.", print: "Sale of the machine", sign: 1, range: [90, 780, 10], note: "This is a profit on disposal, so the profit rises." }, { text: "A van was sold for {m} less than its carrying value. This had not been recorded.", print: "Sale of the van", sign: -1, range: [90, 780, 10], note: "This is a loss on disposal, so the profit falls." }
];

export const ep3 = ask((rng, d) => {
  const n = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const draft = near(rng, 26000, 1);
  const up = rng.shuffle(LATE.filter((c) => c.sign > 0));
  const down = rng.shuffle(LATE.filter((c) => c.sign < 0));
  const list = rng.shuffle(d === "easy" ? [up[0], down[0]] : d === "medium" ? [...up.slice(0, 2), ...down.slice(0, 2)] : [...up.slice(0, 2), ...down.slice(0, 2), rng.pick(SOLD)]);
  // only one change to the provision
  if (list.filter((c) => c.print.startsWith("Provision")).length > 1) return ep3.pick(rng, d);
  const { facts, part } = revise("a", rng, list, draft, `Statement of revised profit for the year ended ${day(end)}`, false);
  return { stem: `${n} owns ${rng.pick(SHOPS)}. On ${day(end)} the draft profit for the year is ${money(draft)}. These items still need adjusting for:\n${facts.join("\n")}`, parts: [part] };
});
