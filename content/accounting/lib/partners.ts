// Partnerships (spec 4C to 4G): the agreement, Section 24, LLPs, the appropriation account, partners' accounts
// and the financial statements of a partnership.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { LayoutOwn } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { amount, day, explain, inOrder, matchUp, money, nextDay, PEOPLE, pickOne, some, step, tickOne, work, yearEnd, yearStart, type Pattern, type Point } from "./common";
import { A, assetBlocks, expenseLines, from, named, near, only, paid, printed, trade, wearing, WIDE, type Asset, type Expense } from "./final";
import { account, statement, type Item, type Line } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });
const P = (id: string, text: string, accept: string[][], reject?: string[][]): Point => ({ id, text, accept, ...(reject ? { reject } : {}) });

const FIRMS = ["a bakery", "a travel agency", "a garage", "a dental practice", "a furniture store", "a garden centre", "a sports shop", "a printing business", "a bookshop", "a music shop"] as const;

// --- PA1: the agreement -------------------------------------------------------------------------------------------

type Term = { name: string; reason: string; points: Point[]; situation: string; note: string };
export const TERMS: Term[] = [
  {
    name: "Interest on capital", reason: "To reward partners for the money they have put in", situation: "{a} has put much more money into the business than {b}. The agreement gives interest on capital.",
    points: [P("reward", "It rewards the partner who has put more money into the business", [
      ["reward*|compensat*|recogni*|return|fair*|encourag*|benefit*", "capital|invest*|money put in|put more money|put in more|contribut*|put money"], ["more capital|higher capital|larger capital|invested more|put in more|contributed more", "more interest|gets more|receive* more|reward*|higher interest|larger share"]
    ], [["less capital|discourag*|drawings|more work|works more|pays more|pay more"]])], note: "Interest on capital gives more to the partner who has more money in the business."
  },
  {
    name: "Interest on drawings", reason: "To discourage partners from taking out too much money", situation: "{a} often takes large amounts of money out of the business. The agreement charges interest on drawings.",
    points: [P("discourage", "It discourages partners from taking too much money out of the business", [
      ["discourag*|deter*|stop*|prevent*|limit*|reduc*|less likely|penalis*|penaliz*|put off", "drawing*|taking|withdraw*|take money|take out|taken out"]
    ], [["encourag* drawings|encourag* them to take|reward*|encourag* partners to take"]])], note: "Interest on drawings is a charge to the partner, so it makes large drawings less attractive."
  },
  {
    name: "Partner's salary", reason: "To reward a partner who does more of the work", situation: "{a} works full time in the business, but {b} works for only one day a week. The agreement gives {a} a salary.",
    points: [P("work", "It rewards the partner who does more work or has more responsibility", [
      ["reward*|compensat*|recogni*|pay*|fair*|paid", "more work|works more|extra work|work done|working|more hours|full time|responsib*|skill*|effort|more time|longer"]
    ], [["less work|works less|more capital|invested more|discourag*"]])], note: "A salary gives more of the profit to the partner who does more of the work. It is a share of the profit, not an expense."
  },
  {
    name: "Interest on a partner's loan", reason: "To pay a partner for lending money to the business", situation: "{a} has lent money to the business for three years, as well as putting in capital. The agreement gives interest on the loan.",
    points: [P("lend", "It pays the partner for lending money, as a bank would be paid", [
      ["loan|lent|lend*|borrow*", "reward*|compensat*|pay*|paid|cost|bank|risk|return|interest"]
    ], [["discourag*|is not paid|drawings"], ["partner* has to pay|partner* have to pay|partner* must pay|partner* pays|partner* pay"]])], note: "Interest on a partner's loan is an expense of the business, like the interest on a bank loan."
  },
  {
    name: "Profit-sharing ratio", reason: "To fix how the rest of the profit is divided", situation: "{a} and {b} have agreed the ratio in which they share profits before they start.",
    points: [P("dispute", "It avoids arguments later about how profits and losses are divided", [
      ["avoid*|prevent*|reduc*|no|fewer|stop*|less", "disagree*|dispute*|argument*|conflict*|misunderstand*|argu*"], ["know*|clear|agreed", "share*|divided|split|ratio", "profit*|loss*|each partner|how much"]
    ], [["cause* arguments|cause* disputes|more disputes|more arguments|more disagreements"]])], note: "An agreed ratio tells each partner how profits and losses will be divided."
  }
];
export const AGREE: Point[] = [
  P("dispute", "To avoid disagreements between the partners", [["avoid*|prevent*|reduc*|settle*|resolv*|stop*|fewer|less", "disagree*|dispute*|argument*|conflict*|misunderstand*|argu*"]], [["cause* arguments|cause* disputes|more disputes|more arguments|more disagreements"]]),
  P("shares", "To set out how profits and losses are shared", [["share*|divid*|split|ratio", "profit*|loss*"]], [["always equal|always shared equally"]]),
  P("terms", "To set out each partner's capital, salary, interest or duties", [["capital|salar*|interest|drawings|duties|responsibilit*|role*", "each|partner*|how much|agree*|set out|state*|clear|know*"]]),
  P("law", "Otherwise the rules of the Partnership Act 1890 apply, and these may be unsuitable for the partners", [["partnership act*|section 24|act 1890|act of 1890|1890 act"]], [["does not apply|against the law"]])
];

const fill = (t: string, a: string, b: string) => t.replaceAll("{a}", a).replaceAll("{b}", b);

export const pa1 = ask((rng, d) => {
  const [a, b, c, e] = some(rng, PEOPLE, 4);
  const base = `${a} and ${b} are partners in ${rng.pick(FIRMS)}.`;
  if (d === "easy") {
    const [t, u] = some(rng, TERMS, 2);
    const wrong = (x: Term) => some(rng, TERMS.filter((y) => y !== x), 3).map((y): [string, string] => [y.reason, `This is the reason for ${y.name === "Profit-sharing ratio" ? "agreeing a profit-sharing ratio" : y.name.toLowerCase()}.`]);
    const name = (x: Term) => (x.name === "Partner's salary" ? "a partner's salary" : x.name === "Profit-sharing ratio" ? "a profit-sharing ratio" : x.name.toLowerCase());
    return { stem: `${base} They have a partnership agreement.`, parts: [t, u].map((x, i) => pickOne("ab"[i], "", `Why does the agreement include ${name(x)}?`, x.reason, wrong(x), x.note)) };
  }
  if (d === "medium") {
    return {
      stem: `${base} They have a partnership agreement.`,
      parts: [
        matchUp("a", "", "Match each term of the agreement to its reason.", rng.shuffle(TERMS).slice(0, 4).map((t): [string, string] => [t.name, t.reason]), 4, TERMS.map((t) => t.note).join("\n"), ["To pay the staff at the end of each month"]),
        explain("b", "", "State one reason why partners should have a written agreement.", AGREE, 1, "An agreement settles in advance how profits are shared and what each partner puts in and takes out, so there are fewer arguments.")
      ]
    };
  }
  const [t, u] = some(rng, TERMS, 2);
  return {
    stem: "Read about two partnerships.",
    parts: [
      explain("a", "", `${fill(t.situation, a, b)}\nExplain why this term is included.`, t.points, 1, t.note), explain("b", "", `${fill(u.situation, c, e)}\nExplain why this term is included.`, u.points, 1, u.note),
      tickOne("c", "", "Tick to show where each item goes in the books of a partnership.", ["Income statement", "Appropriation account"], rng.shuffle([["Interest on a partner's loan", "Income statement"], ...some(rng, ["Interest on capital", "Interest on drawings", "Partner's salary", "Share of profit"], 2).map((x): [string, string] => [x, "Appropriation account"]), ["Wages of the staff", "Income statement"]] as Array<[string, string]>), 4,
        "Expenses, including interest on a loan from a partner, go in the income statement. The appropriation account shows how the profit is divided between the partners.")
    ]
  };
});

// --- PA2: Section 24 and LLPs ------------------------------------------------------------------------------------------

const ACT = "With no agreement, Section 24 of the Partnership Act 1890 applies: profits and losses are shared equally; there are no salaries, no interest on capital and no interest on drawings; a partner's loan earns 5% a year.";
const ORD = "Ordinary partnership";
const LLP = "Limited liability partnership";
const FEATURES: Array<[string, string]> = [
  ["The partners may have to pay the debts of the business from their own money", ORD], ["The partners can lose only the money they have put in or agreed to put in", LLP], ["The business is a legal person, separate from the partners", LLP], ["The business has no legal identity apart from the partners", ORD],
  ["It must be registered before it can start", LLP], ["It can start without being registered with a government office", ORD], ["It must send its financial statements to be made public", LLP], ["Its financial statements can be kept private", ORD]
];
const LLP_NOTE = "In a limited liability partnership (LLP) the business is a legal person of its own, so the members can lose only what they have put in. In return it must be registered, and its financial statements are made public. In an ordinary partnership the partners can be made to pay the debts themselves.";
export const LLP_GOOD: Point[] = [
  P("limited", "The partners' liability is limited: their own possessions are safe if the business cannot pay its debts", [
    ["limited liability|liability is limited|liability would be limited|liability limited"], ["personal|own|private", "safe|protect*|not at risk|not lose|not be used|cannot be taken|not have to|not be taken|not liable|not responsible"], ["only lose|lose only|can only lose|not personally liable|not personally responsible|not be personally liable"]
  ], [["unlimited liability|liability is unlimited|liability is not limited"], ["could lose their personal|can lose their personal|may lose their personal|lose their own possessions|lose personal"]]),
  P("legal", "The business has its own legal identity, so it can continue when a partner leaves", [["separate legal|legal person|legal entity|legal identity|separate entity|own legal"], ["continu*|carry on|carries on", "partner*|member*|leave*|dies|retire*"]], [["no separate|not a separate|no legal|not separate"]])
];
export const LLP_BAD: Point[] = [
  P("register", "It has to be registered, which takes time and money", [["register*|registration|set up|setting up|paperwork|legal requirement*|more rules|form*", "must|has to|have to|cost*|time|expens*|needed|required|more|legal*|money|complicated"]], [["no need to register|not registered|need not be registered|cheaper"]]),
  P("public", "Its financial statements are made public, so competitors can see them", [["public*|publish*|competitor*|anyone|rivals|less privacy|no privacy|not private|filed", "statement*|accounts|information|see|privacy|profit*|private"]], [["kept private|remain private|stay private|not made public"]])
];

export const pa2 = ask((rng, d) => {
  const [a, b] = some(rng, PEOPLE, 2);
  const base = `${a} and ${b} are partners in ${rng.pick(FIRMS)}.`;
  const none = "They have no partnership agreement, so Section 24 of the Partnership Act 1890 applies.";
  if (d === "easy") {
    const rows: Array<[string, string]> = [["Salaries for partners", "No"], ["Interest on partners' capital", "No"], ["Interest charged on partners' drawings", "No"], ["Equal shares of the profit", "Yes"], ["Equal shares of a loss", "Yes"], ["Interest on a loan made by a partner", "Yes"]];
    const [one] = some(rng, [["What rate of interest does a partner's loan earn?", "5% a year", ["No interest", "8% a year", "The rate charged by the bank"]], ["How is the profit shared?", "Equally", ["In the ratio of their capital", "In the ratio of the hours they work", "In the order in which they joined"]], ["One partner does more work than the other. What salary does this partner receive?", "No salary", ["Half of the profit", "5% of the profit", "The same as the staff"]]] as Array<[string, string, string[]]>, 1);
    return {
      stem: `${base} ${none}`,
      parts: [
        tickOne("a", "", "Tick to show whether the Act gives each of these.", ["Yes", "No"], rng.shuffle([...some(rng, rows.filter((r) => r[1] === "No"), 2), ...some(rng, rows.filter((r) => r[1] === "Yes"), 2)]), 4, ACT),
        pickOne("b", "", one[0], one[1], one[2].map((w): [string, string] => [w, ACT]), ACT)
      ]
    };
  }
  if (d === "medium") {
    const loan = step(rng, 4000, 18000, 1000);
    const interest = (loan * 5) / 100;
    const each = step(rng, 6000, 21000, 10);
    const profit = 2 * each + interest;
    const [c1, c2] = [step(rng, 20000, 40000, 5000), step(rng, 45000, 80000, 5000)];
    return {
      stem: `${base} ${none} ${a}'s capital is ${money(c1)} and ${b}'s capital is ${money(c2)}. ${a} has also lent the business ${money(loan)} for the whole year. The profit for the year, before any interest on the loan, was ${money(profit)}.`,
      parts: [
        work("a", `Calculate the interest due to ${a} on the loan.`, { label: "Interest ($):", value: interest, errors: [[(loan * 10) / 100, "The Act gives 5% a year."], [((loan + c1) * 5) / 100, "The Act gives no interest on capital, only on the loan."]] }, 1, [`B1 5% × ${money(loan)} = ${money(interest)}`], `5% × ${money(loan)} = ${money(interest)}. ${ACT}`),
        follow2(work("b", `Calculate ${b}'s share of the profit.`, { label: "Share ($):", value: each, errors: [[profit / 2, "Take off the interest on the loan first. It is an expense."], [2 * each, "This is the profit to be shared. Divide it by two."], [(2 * each * c2) / (c1 + c2), "The Act shares the profit equally, not in the ratio of capital."]] }, 2, [`M1 profit to share: ${money(2 * each)}`, `A1 ${money(each)}, or half of the profit left after their interest`], `${money(profit)} − ${money(interest)} = ${money(2 * each)}, shared equally: ${money(each)} each.`, [{ id: "m", label: "Profit to be shared ($):", answer: amount(2 * each), marks: 1 }]), `(${profit}-x)/2`)
      ]
    };
  }
  const good = rng.bool();
  return {
    stem: `${base} They are thinking about changing it into a limited liability partnership (LLP).`,
    parts: [
      tickOne("a", "", "Tick to show which kind of partnership each statement describes.", [ORD, LLP], rng.shuffle([...some(rng, FEATURES.filter((f) => f[1] === ORD), 2), ...some(rng, FEATURES.filter((f) => f[1] === LLP), 2)]), 4, LLP_NOTE),
      good ? explain("b", "", `Explain one advantage to ${a} and ${b} of changing to an LLP.`, LLP_GOOD, 1, LLP_NOTE) : explain("b", "", `Explain one disadvantage to ${a} and ${b} of changing to an LLP.`, LLP_BAD, 1, LLP_NOTE)
    ]
  };
});

function follow2(part: QuestionPart, value: string): QuestionPart {
  part.boxes[part.boxes.length - 1].ft = { kind: "expression", value, inputs: { x: "a/v" }, accuracy: { kind: "dp", dp: 2 } };
  return part;
}

// --- The appropriation of one year's profit --------------------------------------------------------------------------------

type Share = { ratio: [number, number]; text: string };
const RATIOS: Share[] = [{ ratio: [1, 1], text: "equally" }, { ratio: [2, 1], text: "in the ratio 2:1" }, { ratio: [3, 2], text: "in the ratio 3:2" }, { ratio: [3, 1], text: "in the ratio 3:1" }];
type Year = {
  p: [string, string]; capital: [number, number]; rate: number; ioc: [number, number]; iod: [number, number]; draw: [number, number]; drawRate: number; salary: number; monthly: number; who: 0 | 1;
  share: Share; shares: [number, number]; residual: number; profit: number;
};
function year(rng: Rng, o: { ioc?: boolean; iod?: boolean; salary?: boolean; equal?: boolean }): Year {
  const [a, b] = some(rng, PEOPLE, 2);
  const share = o.equal ? RATIOS[0] : rng.pick(RATIOS.slice(1));
  const [x, y] = share.ratio;
  const c1 = step(rng, 20000, 48000, 1000);
  let c2 = step(rng, 20000, 48000, 1000);
  if (c1 === c2) c2 += 4000;
  const rate = rng.pick([4, 5, 6]);
  const drawRate = rng.pick([5, 10]);
  const draw: [number, number] = [step(rng, 7000, 15000, 100), step(rng, 7000, 15000, 100)];
  if (draw[0] === draw[1]) draw[1] += 600;
  const monthly = step(rng, 300, 1000, 50);
  const part = step(rng, 4000, 9000, 10);
  const pc = (n: number, r: number) => Math.round((n * r) / 100);
  const ioc: [number, number] = o.ioc ? [pc(c1, rate), pc(c2, rate)] : [0, 0];
  const iod: [number, number] = o.iod ? [pc(draw[0], drawRate), pc(draw[1], drawRate)] : [0, 0];
  const salary = o.salary ? monthly * 12 : 0;
  const residual = part * (x + y);
  return { p: [a, b], capital: [c1, c2], rate, ioc, iod, draw, drawRate, salary, monthly, who: rng.pick([0, 1]) as 0 | 1, share, shares: [part * x, part * y], residual, profit: residual + ioc[0] + ioc[1] + salary - iod[0] - iod[1] };
}

/** The appropriation account: printed lines, or named by the student under "Add" and "Less". */
function appropriation(id: string, stem: string, y: Year, end: string, print: boolean, profit: { given: boolean; own?: { a: LayoutOwn } }): QuestionPart {
  const [a, b] = y.p;
  const line = (key: string, label: string, v: number, more: Partial<Line> = {}): Line => (print ? printed(key, label, v, more) : named(key, label, v, more));
  const people = (label: string, who: string) => [`${label} ${who}`, `${who} ${label.toLowerCase()}`, `${who}'s ${label.toLowerCase()}`, `${label} (${who})`];
  const each = (key: string, label: string, [m, n]: [number, number]): Line[] => (m ? [line(`${key}1`, `${label}: ${a}`, m, { accept: people(label, a) }), line(`${key}2`, `${label}: ${b}`, n, { accept: people(label, b), with: `${key}1` })] : []);
  const add = each("d", "Interest on drawings", y.iod);
  const less = [...each("k", "Interest on capital", y.ioc), ...(y.salary ? [line("s1", `Salary: ${y.p[y.who]}`, y.salary, { accept: people("Salary", y.p[y.who]) })] : [])];
  const [r1, r2] = y.share.ratio;
  const each2 = (i: 0 | 1, r: number): Line => printed(`h${i + 1}`, `Share of profit: ${y.p[i]}`, y.shares[i], { own: { a: { terms: [{ ref: "res", times: r / (r1 + r2) }] } }, ...(i ? { with: "h1" } : {}) });
  return statement(id, stem, {
    title: `Appropriation account for the year ended ${day(end)}`, columns: A, names: print ? [] : [a, b], blocks: [
      { id: "top", lines: [printed("pr", "Profit for the year", y.profit, profit.given ? { given: true } : profit.own ? { own: profit.own } : {})] },
      ...(add.length ? [{ id: "add", title: "Add", lines: add, ...(print ? {} : { spare: 1 }) }] : []),
      ...(less.length ? [{ id: "less", title: "Less", lines: less, ...(print ? {} : { spare: 1 }) }] : []),
      { id: "res0", lines: [printed("res", "Profit left to share", y.residual, { own: from("#top", ...(add.length ? ["#add"] : []), ...(less.length ? ["-#less"] : [])) })] },
      { id: "sh", title: "Shared", lines: [each2(0, r1), each2(1, r2)] }
    ]
  }, `${add.length ? "Interest on drawings is charged to the partners, so it is added to the profit. " : ""}${less.length > 1 && add.length ? "Interest on capital and salaries are then given to the partners." : y.salary ? "The salary is given to the partner first." : "Interest on capital is given to the partners first."} What is left is shared in the agreed ratio.\nProfit left to share: ${money(y.residual)}. ${a}: ${money(y.shares[0])}. ${b}: ${money(y.shares[1])}.`);
}
const terms = (y: Year): string[] => [
  ...(y.ioc[0] ? [`Interest on capital is ${y.rate}% a year.`] : []), ...(y.iod[0] ? [`Interest on drawings is charged at ${y.drawRate}%.`] : []), ...(y.salary ? [`${y.p[y.who]} receives a salary of ${money(y.monthly)} a month.`] : []), `The remaining profit is shared ${y.share.ratio[0] === y.share.ratio[1] ? "equally" : `between ${y.p[0]} and ${y.p[1]} ${y.share.text}`}.`
];

// --- AP1: the appropriation account --------------------------------------------------------------------------------------------

export const ap1 = ask((rng, d) => {
  const end = yearEnd(rng);
  const y = d === "easy" ? year(rng, { ...(rng.bool() ? { ioc: true } : { salary: true }), equal: true }) : year(rng, { ioc: true, iod: true, salary: true, equal: d === "medium" && rng.bool() });
  const [a, b] = y.p;
  const base = `${a} and ${b} are partners in ${rng.pick(FIRMS)}.`;
  const facts = [...(y.ioc[0] ? [`Capital: ${a} ${money(y.capital[0])}, ${b} ${money(y.capital[1])}`] : []), ...(y.iod[0] ? [`Drawings: ${a} ${money(y.draw[0])}, ${b} ${money(y.draw[1])}`] : [])];
  const q = `Prepare the appropriation account for the year ended ${day(end)}.`;
  if (d !== "hard") return { stem: `${base} Their agreement says:\n${terms(y).join("\n")}\nThe profit for the year ended ${day(end)} was ${money(y.profit)}.${facts.length ? `\n${facts.join("\n")}` : ""}`, parts: [appropriation("a", q, y, end, true, { given: true })] };
  const loan = step(rng, 5000, 20000, 1000);
  const rate = rng.pick([4, 5, 6]);
  const interest = (loan * rate) / 100;
  const other = y.who ? 0 : 1;
  return {
    stem: `${base} Their agreement says:\n${terms(y).join("\n")}\n${y.p[other]} has lent the business ${money(loan)} at ${rate}% a year. The draft profit for the year ended ${day(end)} was ${money(y.profit + interest)}, but the interest on this loan has not been recorded.\n${facts.join("\n")}`,
    parts: [
      work("a", "Calculate the correct profit for the year.", { label: "Profit ($):", value: y.profit, errors: [[y.profit + 2 * interest, "Interest on a loan is an expense, so it lowers the profit."], [interest, "This is the interest. Take it off the draft profit."], [y.profit + interest - loan, "Take off only the interest, not the loan."]] }, 2, [`M1 interest: ${money(interest)}`, `A1 ${money(y.profit)}`], `Interest on a partner's loan is an expense of the business: ${rate}% × ${money(loan)} = ${money(interest)}. ${money(y.profit + interest)} − ${money(interest)} = ${money(y.profit)}.`, [{ id: "m", label: "Loan interest ($):", answer: amount(interest), marks: 1 }]),
      appropriation("b", `${q} Name each item, with the partner's name.`, y, end, false, { given: false, own: { a: { terms: [{ ref: "a/v" }] } } })
    ]
  };
});

// --- AP2: current and capital accounts ----------------------------------------------------------------------------------------------

const CURRENT = "A partner's current account records the share of profit, interest and salary (credits), and drawings and interest on drawings (debits). A credit balance is owed to the partner; a debit balance is owed by the partner. Money put in to stay goes in the capital account.";

export const ap2 = ask((rng, d) => {
  const end = yearEnd(rng);
  const start = yearStart(end);
  const y = year(rng, { ioc: true, iod: true, salary: true });
  const i = y.who;
  const me = y.p[i];
  const open = step(rng, 420, 3900, 10);
  const debit = d === "hard";
  const base = `${y.p[0]} and ${y.p[1]} are partners in ${rng.pick(FIRMS)}.`;
  const dr: Item[] = [];
  const cr: Item[] = [];
  (debit ? dr : cr).push({ id: "open", label: "Balance b/d", amount: open, date: start });
  const facts = [`Balance of ${me}'s current account on ${day(start)}: ${money(open)} ${debit ? "debit" : "credit"}`];
  const items: Array<[string, string, number, "dr" | "cr", string[]]> = [["Drawings", "Drawings", y.draw[i], "dr", []], ["Share of profit", "Share of profit", y.shares[i], "cr", ["Profit", "Income statement", "Appropriation account"]]];
  if (d !== "medium") items.push(["Interest on capital", "Interest on capital", y.ioc[i], "cr", []]);
  if (d === "medium") items.push(["Interest on capital", "Interest on capital", y.ioc[i], "cr", []]);
  if (d !== "easy") items.push(["Salary", "Salary", y.salary, "cr", ["Salaries", "Partner's salary"]], ["Interest on drawings", "Interest on drawings", y.iod[i], "dr", []]);
  const loan = step(rng, 5000, 16000, 1000);
  const interest = (loan * 5) / 100;
  if (d === "hard") items.push(["Interest on loan, to be added to the current account", "Interest on loan", interest, "cr", ["Loan interest"]]);
  // no two entries on one side may be equal
  const seen = new Set<number>([open]);
  for (const [text, label, m, side, accept] of items) {
    if (seen.has(m)) return ap2.pick(rng, d);
    seen.add(m);
    (side === "dr" ? dr : cr).push({ label, amount: m, date: end, accept: [label, ...accept] });
    facts.push(`${text}: ${money(m)}`);
  }
  const total = (list: Item[]) => list.reduce((s, x) => s + x.amount, 0);
  if (Math.abs(total(cr) - total(dr)) < 50) return ap2.pick(rng, d);
  const added = step(rng, 2000, 9000, 500);
  const old = y.capital[i];
  const strip = ({ date: _date, ...item }: Item): Item => item;
  const current = account(d === "hard" ? "b" : "a", `Prepare ${me}'s current account for the year ended ${day(end)}. Balance the account and bring down the balance.${d === "easy" ? "" : " Leave out any item that does not belong."}`, {
    title: `${me} Current Account`, dr: dr.map(strip), cr: cr.map(strip), carry: { on: end, next: nextDay(end) }
  }, CURRENT);
  const shown = [facts[0], ...rng.shuffle([...facts.slice(1), ...(d === "medium" ? [`Balance of ${me}'s capital account: ${money(old)}`] : [])])];
  if (d !== "hard") return { stem: `${base} These details are for ${me}, for the year ended ${day(end)}:\n${shown.join("\n")}`, parts: [current] };
  return {
    stem: `${base} These details are for ${me}, for the year ended ${day(end)}:\nBalance of ${me}'s capital account on ${day(start)}: ${money(old)}\nMore capital paid into the business bank account: ${money(added)}\n${shown.join("\n")}`,
    parts: [
      account("a", `Prepare ${me}'s capital account for the year ended ${day(end)}. Balance the account and bring down the balance.`, { title: `${me} Capital Account`, dr: [], cr: [{ id: "open", label: "Balance b/d", amount: old }, { id: "new", label: "Bank", amount: added, accept: ["Capital introduced", "Cash"] }], carry: { on: end, next: nextDay(end) } }, "The capital account changes only when a partner puts in or takes out capital. Everything else goes in the current account."),
      current
    ]
  };
});

// --- PS1: the income statement of a partnership ----------------------------------------------------------------------------------------

type Ask = (b: string, rng: Rng) => QuestionPart;
const SALARY_NOTE = "A partner is an owner. A partner's salary is one of the ways the profit is divided, so it goes in the appropriation account.";
const salaryAsk: Ask = (b, rng) => pickOne("b", "", `Why is the salary of ${b} not an expense?`, "It is a share of the profit", rng.shuffle<[string, string]>([["It has not been paid yet", "An expense that is owed still belongs in the income statement."], [`${b} does not work in the business`, "A salary is given to a partner who does work."], ["It is too small to matter", "Its size makes no difference."], ["It is paid from another business", "It comes from the profit of this partnership."]]).slice(0, 3), SALARY_NOTE);
const nextAsk: Ask = (_b, rng) => pickOne("b", "", "What is prepared next, to divide the profit between the partners?", "The appropriation account", rng.shuffle<[string, string]>([["A trial balance", "This comes before the financial statements."], ["The capital accounts", "Capital accounts change only when capital is put in or taken out."], ["The bank account", "Dividing the profit moves no money."], ["A sales ledger", "This holds the accounts of credit customers."]]).slice(0, 3), "The appropriation account shows how the profit is divided: interest, salaries and shares.");
const drawingsAsk: Ask = (b, rng) => pickOne("b", "", `Where are the drawings of ${b} recorded at the end of the year?`, `On the debit side of ${b}'s current account`, rng.shuffle<[string, string]>([[`On the credit side of ${b}'s current account`, "Drawings lower the amount owed to the partner."], ["In the income statement, as an expense", "Drawings are not an expense."], ["In the appropriation account, as a share of profit", "Drawings are taken out during the year. They do not change how the profit is shared."]]), "Drawings lower the amount the business owes to the partner, so they are debited to the current account.");
const loanAsk: Ask = (_b, rng) => pickOne("b", "", "Why is interest on a partner's loan an expense, when interest on capital is not?", "A loan is a debt of the business; capital belongs to the owners", rng.shuffle<[string, string]>([["A loan is always larger than the capital", "The size makes no difference."], ["Interest on capital is never paid", "It is credited to the partner's current account."], ["Capital is a debt of the business; a loan belongs to the owners", "It is the other way round."]]), "The partner is acting as a lender, so the interest is a cost of borrowing. Interest on capital is a way of dividing the profit between the owners.");
const WHY_NOT: Record<Difficulty, Ask[]> = { easy: [salaryAsk, nextAsk], medium: [salaryAsk, nextAsk, drawingsAsk], hard: [loanAsk, drawingsAsk] };

export const ps1 = ask((rng, d) => {
  const [a, b] = some(rng, PEOPLE, 2);
  const end = yearEnd(rng);
  const t = trade(rng);
  const cos = t.open + t.purchases - t.close;
  const gross = t.revenue - cos;
  const base = `${a} and ${b} are partners in ${rng.pick(FIRMS.filter((f) => /shop|store|centre|bakery/.test(f)))}.`;
  const salary = 12 * step(rng, 300, 900, 50);
  const wear = wearing(rng);
  const loan = step(rng, 6000, 20000, 1000);
  const rate = rng.pick([4, 5, 6]);
  const list: Expense[] = d === "easy" ? [paid(rng, t.revenue, "Wages"), paid(rng, t.revenue, rng.pick(["Rent", "Insurance"]))]
    : d === "medium" ? [paid(rng, t.revenue, "Wages", "owed"), paid(rng, t.revenue, rng.pick(["Insurance", "Rates"]), "advance"), paid(rng, t.revenue, rng.pick(["Motor expenses", "Advertising"])), wear.expense]
      : [paid(rng, t.revenue, "Wages", "owed"), paid(rng, t.revenue, "Rent", "advance"), wear.expense, { name: "Interest on loan", accept: ["Loan interest", "Interest on partner's loan", `Interest on loan ${a}`, `Loan interest ${a}`], told: `${a} lent the business ${money(loan)} at ${rate}% a year. No interest has been recorded.`, charge: (loan * rate) / 100, note: `Interest on the loan: ${rate}% × ${money(loan)} = ${money((loan * rate) / 100)}, an expense.` }];
  let provision: [number, number] | null = null;
  if (d === "hard") {
    const old = step(rng, 220, 900, 10);
    const more = step(rng, 40, 260, 10);
    provision = [old, old + more];
    list.push({ name: "Increase in provision for irrecoverable debts", told: "", charge: more, note: `Only the increase in the provision, ${money(more)}, is an expense.` });
  }
  const total = list.reduce((s, e) => s + e.charge, 0);
  const profit = gross - total;
  const not = [`Salary of ${b}, a partner: ${money(salary)}`, `Drawings: ${a} ${money(near(rng, t.revenue, 0.06))}, ${b} ${money(near(rng, t.revenue, 0.07))}`];
  const facts = rng.shuffle([...list.map((e) => e.told).filter(Boolean), ...(provision ? [`Provision for irrecoverable debts: to be raised from ${money(provision[0])} to ${money(provision[1])}`] : []), ...(d === "easy" ? not.slice(0, 1) : not)]);
  const trading = [`Revenue: ${money(t.revenue)}`, `Opening inventory: ${money(t.open)}`, `Purchases: ${money(t.purchases)}`, `Closing inventory: ${money(t.close)}`];
  const full = d === "easy";
  return {
    stem: `${base} These figures are for the year ended ${day(end)}:\n${(full ? trading : [`Gross profit: ${money(gross)}`]).join("\n")}\n${facts.join("\n")}`,
    parts: [
      statement("a", `Prepare the income statement of the partnership for the year ended ${day(end)}. Name each expense. Leave out any item that does not belong.`, {
        title: `Income statement for the year ended ${day(end)}`, columns: A, negatives: true, blocks: [
          ...(full ? [
            { id: "rev", lines: [printed("r", "Revenue", t.revenue)] }, { id: "cos", title: "Less cost of sales", lines: [printed("o", "Opening inventory", t.open, { with: "r" }), printed("p", "Purchases", t.purchases), printed("c", "Closing inventory", t.close, { minus: true, with: "p" })] },
            { id: "mid", lines: [printed("s", "Cost of sales", cos, { own: from("#cos") }), printed("g", "Gross profit", gross, { own: from("#rev", "-s") })] }
          ] : [{ id: "mid", lines: [printed("g", "Gross profit", gross, { given: true })] }]),
          { id: "exp", title: "Less expenses", lines: expenseLines(list), spare: 1 },
          { id: "end", lines: [printed("x", "Total expenses", total, { own: from("#exp") }), printed("n", "Profit for the year", profit, { signed: true, own: from(full ? "g" : "#mid", "-x") })] }
        ]
      }, `${list.map((e) => `${e.note} `).filter((n) => n.trim()).join("")}A partner's salary and drawings are not expenses: they are shown when the profit is divided.${d === "hard" ? " Interest on a partner's loan is an expense." : ""}\nTotal expenses: ${money(total)}. Profit for the year: ${money(gross)} − ${money(total)} = ${money(profit)}.`),
      rng.pick(WHY_NOT[d])(b, rng)
    ]
  };
});

// --- PS2: the statement of financial position ------------------------------------------------------------------------------------------------

export const ps2 = ask((rng, d) => {
  const [a, b] = some(rng, PEOPLE, 2);
  const end = yearEnd(rng);
  const base = `${a} and ${b} are partners in ${rng.pick(FIRMS)}.`;
  const [c1, c2] = [step(rng, 18000, 42000, 1000), step(rng, 18000, 42000, 1000)];
  if (c1 === c2) return ps2.pick(rng, d);
  const k1 = step(rng, 420, 4800, 10);
  const debit = d === "hard";
  const k2 = step(rng, 420, debit ? 2400 : 4800, 10);
  const equity = c1 + c2 + k1 + (debit ? -k2 : k2);
  const loan = step(rng, 4000, 15000, 1000);
  const payables = step(rng, 2400, 8200, 10);
  const people = (kind: string, who: string) => ({ accept: [`${kind} ${who}`, `${who} ${kind.toLowerCase()}`, `${who}'s ${kind.toLowerCase()}`, `${kind} account ${who}`] });
  const eq: Line[] = [
    printed("q1", `Capital account: ${a}`, c1, people("Capital", a)), printed("q2", `Capital account: ${b}`, c2, { ...people("Capital", b), with: "q1" }),
    printed("q3", `Current account: ${a}`, k1), printed("q4", `Current account: ${b}`, k2, debit ? { minus: true } : { with: "q3" })
  ];
  const note = `Each partner has a capital account and a current account, and all four are part of equity.${debit ? ` ${b}'s current account has a debit balance, so it is taken off.` : ""}`;
  const balances = [`Capital accounts: ${a} ${money(c1)}, ${b} ${money(c2)}`, `Current accounts: ${a} ${money(k1)}${debit ? " credit" : ""}, ${b} ${money(k2)}${debit ? " debit" : ""}`];
  if (d === "easy") {
    const total = equity + loan + payables;
    return {
      stem: `${base} These balances were in the books on ${day(end)}, after the profit had been shared:\n${rng.shuffle([...balances, `Loan from the bank, to be repaid in six years: ${money(loan)}`, `Trade payables: ${money(payables)}`]).join("\n")}`,
      parts: [
        statement("a", `Prepare the equity and liabilities section of the statement of financial position at ${day(end)}.`, {
          title: `Statement of financial position at ${day(end)} (extract)`, columns: A, negatives: true, blocks: [
            { id: "eq", title: "Equity", lines: eq }, { id: "teq", lines: [printed("te", "Total equity", equity, { own: from("#eq") })] },
            { id: "li", title: "Liabilities", lines: [printed("l1", "Non-current: bank loan", loan), printed("l2", "Current: trade payables", payables, { with: "l1" })] }, { id: "end", lines: [printed("tl", "Total equity and liabilities", total, { own: from("te", "#li") })] }
          ]
        }, `${note} Total: ${money(total)}.`),
        rng.bool()
          ? pickOne("b", "", "What does a credit balance on a partner's current account show?", "An amount that the business owes to the partner", [["An amount that the partner owes to the business", "That would be a debit balance."], ["The amount of the partner's drawings", "Drawings are one of the entries in the account."], ["The partner's share of the profit for the year", "The share of profit is one of the entries in the account."]], "Profit, interest and salary are credited, and drawings are debited. A credit balance is what the partner has not yet taken out.")
          : pickOne("b", "", "The partners make a profit in the next year. Where is each partner's share recorded?", "On the credit side of the current account", [["On the credit side of the capital account", "The capital account changes only when capital is put in or taken out."], ["On the debit side of the current account", "A share of profit is owed to the partner: a credit."], ["In the bank account", "Sharing a profit moves no money."]], "Shares of profit go to the partners' current accounts.")
      ]
    };
  }
  const assets: Asset[] = some(rng, ["Machinery", "Motor vehicles", "Office equipment", "Fixtures and fittings"], 2).map((name) => {
    const cost = step(rng, 20000, 44000, 1000);
    return { name, cost, dep: (cost * rng.pick([10, 20, 30])) / 100 };
  });
  const owed = step(rng, 90, 780, 10);
  const advance = step(rng, 90, 780, 10);
  const receivables = step(rng, 3200, 9800, 10);
  const bank = step(rng, 900, 6400, 10);
  const soon = debit ? step(rng, 1000, 4000, 1000) : 0;
  // inventory makes the two halves agree
  const inventory = equity + loan + soon + payables + owed - assets.reduce((s, x) => s + x.cost - x.dep, 0) - receivables - bank - advance;
  if (inventory < 2400 || inventory > 18000) return ps2.pick(rng, d);
  const half = assetBlocks(assets, [named("c1", "Inventory", inventory), named("c2", "Trade receivables", receivables, { with: "c1" }), named("c3", "Other receivables", advance), named("c4", "Bank", bank, { accept: ["Cash and cash equivalents", "Cash at bank"] })], 1);
  const facts = [
    ...assets.flatMap((x) => [`${x.name} at cost: ${money(x.cost)}`, `Provision for depreciation of ${x.name.toLowerCase()}: ${money(x.dep)}`]), `Inventory: ${money(inventory)}`, `Trade receivables: ${money(receivables)}`, `Rent paid in advance: ${money(advance)}`, `Bank: ${money(bank)}`, `Trade payables: ${money(payables)}`, `Wages owed: ${money(owed)}`,
    `Loan from ${debit ? `${a}: ${money(loan)}, to be repaid in three years` : `the bank: ${money(loan)}, to be repaid in five years`}`, ...(soon ? [`Loan from the bank: ${money(soon)}, to be repaid in eight months`] : [])
  ];
  const names = debit ? { accept: ["Loan", `Loan ${a}`, `Loan from ${a}`, `${a} loan`, "Partner's loan", `Loan from partner ${a}`] } : { accept: ["Loan", "Loan from the bank"] };
  return {
    stem: `${base} These balances were in the books on ${day(end)}, after the profit had been shared:\n${balances.join("\n")}\n${rng.shuffle(facts).join("\n")}`,
    parts: [
      statement("a", `Prepare the statement of financial position of the partnership at ${day(end)}. Name the current assets and the liabilities.`, {
        title: `Statement of financial position at ${day(end)}`, columns: WIDE, negatives: true, names: [a, b], blocks: [
          ...half.blocks, only("eq", eq, "Equity"), only("teq", [printed("te", "Total equity", equity, { own: from("#eq") })]),
          only("ncl", [named("k1", debit ? `Loan from ${a}` : "Bank loan", loan, names)], "Non-current liabilities"),
          only("cl", [named("l1", "Trade payables", payables), named("l2", "Other payables", owed), ...(soon ? [named("l3", "Bank loan", soon, { accept: ["Loan", "Loan from the bank", "Bank loan due within a year"] })] : [])], "Current liabilities", 1),
          only("end", [printed("tl", "Total equity and liabilities", half.total, { own: from("te", "#ncl", "#cl") })])
        ]
      }, `${note}${debit ? ` A loan from a partner is a liability, not equity. The bank loan is due within a year, so it is a current liability.` : ""} Both halves total ${money(half.total)}.`)
    ]
  };
});

export { TERMS as PARTNER_TERMS };
