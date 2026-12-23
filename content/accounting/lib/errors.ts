// Correction of errors (spec 3E–3G): types of error, correcting journals, the effect on profit, the suspense account.
import type { Difficulty, QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { amount, inOrder, matchUp, money, nameIt, PEOPLE, pickOne, SHOPS, some, step, tickOne, work, yearEnd, day, type Pattern } from "./common";
import { accountNames } from "./entries";
import { account, journal, type Item, type JournalEntry } from "./layouts";

type Parts = { stem: string; parts: QuestionPart[] };
const ask = (pick: (rng: Rng, d: Difficulty) => Parts): Pattern<Parts> => ({ pick, build: (p) => ({ stem: p.stem, parts: inOrder(p.parts) }) });

// --- The errors ------------------------------------------------------------------------------------------------------

const TYPES = {
  omission: "Error of omission", commission: "Error of commission", principle: "Error of principle",
  original: "Error of original entry", reversal: "Error of complete reversal", compensating: "Compensating error"
} as const;
type Type = keyof typeof TYPES;
const MEANING: Record<Type, string> = {
  omission: "Omission: the transaction is not recorded at all.",
  commission: "Commission: the entry is in the wrong account, but of the right kind (another person's account, another expense).",
  principle: "Principle: the entry is in the wrong kind of account (an asset instead of an expense, for example).",
  original: "Original entry: the same wrong amount is entered in both accounts.",
  reversal: "Complete reversal: the right accounts and amount, but debit and credit are the wrong way round.",
  compensating: "Compensating: two separate errors that cancel each other out."
};

/**
 * One error. {p}, {q} are people, {m} the amount, {w} a wrong amount written instead (m more than, or less than, {w}).
 * `dr` and `cr` correct it, for `times` × the amount; `profit` is the effect of the correction on profit.
 */
type Slip = { text: string; type?: Type; dr: string; cr: string; times?: 2; profit: 1 | -1 | 0; note: string; range?: [number, number, number]; gap?: true };

/** Debits still equal credits, so the trial balance agrees. */
const EVEN: Slip[] = [
  { text: "Rent of {m} paid by direct debit was not recorded", type: "omission", dr: "Rent", cr: "Bank", profit: -1, note: "Nothing was recorded, so make the entry in full." },
  { text: "Goods sold on credit to {p} for {m} were not recorded", type: "omission", dr: "{p}", cr: "Sales", profit: 1, note: "Nothing was recorded, so make the entry in full." },
  { text: "A cheque for {m} from {p}, a credit customer, was entered in the account of {q}, another customer", type: "commission", dr: "{q}", cr: "{p}", profit: 0, note: "The bank entry is right. Take the receipt out of the wrong customer's account (debit) and put it in the right one (credit)." },
  { text: "Goods sold on credit to {p} for {m} were debited to the account of {q}, another customer", type: "commission", dr: "{p}", cr: "{q}", profit: 0, note: "The sales entry is right. Move the debit to the customer who bought the goods." },
  { text: "A payment of {m} for insurance was debited to the rent account", type: "commission", dr: "Insurance", cr: "Rent", profit: 0, note: "Both are expenses. Move the debit from rent to insurance." },
  { text: "Repairs to machinery costing {m} were debited to the machinery account", type: "principle", dr: "Repairs", cr: "Machinery", profit: -1, note: "Repairs are an expense, not part of the cost of the asset.", range: [80, 900, 10] },
  { text: "Office equipment bought for {m} was debited to the purchases account", type: "principle", dr: "Office equipment", cr: "Purchases", profit: 1, note: "Equipment is a non-current asset. Purchases is only for goods for resale." },
  { text: "The owner's home electricity bill of {m}, paid by the business, was debited to the electricity account", type: "principle", dr: "Drawings", cr: "Electricity", profit: 1, note: "A personal payment is drawings, not an expense of the business.", range: [60, 480, 10] },
  { text: "Goods sold on credit to {p} for {t} were entered in both accounts as {w}", type: "original", dr: "{p}", cr: "Sales", profit: 1, gap: true, note: "Both accounts are too low by the difference, so record only the difference." },
  { text: "Goods bought on credit from {p} for {t} were entered in both accounts as {w}", type: "original", dr: "Purchases", cr: "{p}", profit: -1, gap: true, note: "Both accounts are too low by the difference, so record only the difference." },
  { text: "The sales account and the wages account were both overcast: each total was {m} too high", type: "compensating", dr: "Sales", cr: "Wages", profit: 0, note: "Sales has too much credit and wages too much debit, so take the amount off both.", range: [100, 900, 100] },
  { text: "The purchases account and the returns outwards account were both overcast: each total was {m} too high", type: "compensating", dr: "Returns outwards", cr: "Purchases", profit: 0, note: "Returns outwards has too much credit and purchases too much debit, so take the amount off both.", range: [100, 900, 100] }
];
const TURNED: Slip[] = [
  { text: "A cheque for {m} received from {p}, a credit customer, was debited to {p} and credited to bank", type: "reversal", dr: "Bank", cr: "{p}", times: 2, profit: 0, note: "The entries are the wrong way round. Double the amount: once to cancel the mistake and once to record the receipt." },
  { text: "A payment of {m} for rent by cheque was debited to bank and credited to rent", type: "reversal", dr: "Rent", cr: "Bank", times: 2, profit: -1, note: "The entries are the wrong way round. Double the amount: once to cancel the mistake and once to record the payment." },
  { text: "Goods worth {m} returned by {p}, a credit customer, were debited to {p} and credited to returns inwards", type: "reversal", dr: "Returns inwards", cr: "{p}", times: 2, profit: -1, note: "The entries are the wrong way round. Double the amount: once to cancel the mistake and once to record the return.", range: [40, 480, 10] }
];
/** Only one side is wrong, so the trial balance doesn't agree and the correction goes through suspense. */
const ONE_SIDED: Slip[] = [
  { text: "The sales account was undercast: its total was {m} too low", dr: "Suspense", cr: "Sales", profit: 1, note: "Only the sales account is wrong. It needs {m} more credit.", range: [100, 900, 100] },
  { text: "The wages account was overcast: its total was {m} too high", dr: "Suspense", cr: "Wages", profit: 1, note: "Only the wages account is wrong. It has {m} too much debit.", range: [100, 900, 100] },
  { text: "The purchases account was undercast: its total was {m} too low", dr: "Purchases", cr: "Suspense", profit: -1, note: "Only the purchases account is wrong. It needs {m} more debit.", range: [100, 900, 100] },
  { text: "Insurance of {m} was entered correctly in the bank account, but was not entered in the insurance account", dr: "Insurance", cr: "Suspense", profit: -1, note: "The bank entry is right. Only the debit is missing." },
  { text: "The discount received of {m} was entered in the suppliers' accounts, but not in the discount received account", dr: "Suspense", cr: "Discount received", profit: 1, note: "The suppliers' accounts are right. Only the credit is missing.", range: [40, 380, 10] },
  { text: "A payment to {p}, a credit supplier, of {t} was entered correctly in the bank account, but as {w} in the account of {p}", dr: "{p}", cr: "Suspense", profit: 0, gap: true, note: "The bank entry is right. {p}'s account needs only the difference." },
  { text: "Commission received of {m} was entered in the bank account, but not in the commission received account", dr: "Suspense", cr: "Commission received", profit: 1, note: "The bank entry is right. Only the credit is missing.", range: [100, 900, 10] }
];
const WRONG_SIDE: Slip[] = [
  { text: "Discount received of {m} was entered correctly in the suppliers' accounts, but was debited to the discount received account", dr: "Suspense", cr: "Discount received", times: 2, profit: 1, note: "The credit was made as a debit. Double the amount: once to cancel it and once to enter it on the right side.", range: [40, 380, 10] },
  { text: "Discount allowed of {m} was entered correctly in the customers' accounts, but was credited to the discount allowed account", dr: "Discount allowed", cr: "Suspense", times: 2, profit: -1, note: "The debit was made as a credit. Double the amount: once to cancel it and once to enter it on the right side.", range: [40, 380, 10] },
  { text: "Returns inwards of {m} were entered correctly in the customers' accounts, but were credited to the returns inwards account", dr: "Returns inwards", cr: "Suspense", times: 2, profit: -1, note: "The debit was made as a credit. Double the amount: once to cancel it and once to enter it on the right side.", range: [40, 480, 10] }
];

export type Err = { text: string; type?: Type; dr: string; cr: string; amount: number; single: number; profit: number; note: string; suspense: boolean };

/** Puts people and amounts in. No person and no correcting amount is used twice, and no account is corrected twice. */
function made(rng: Rng, owner: string, list: Slip[]): Err[] {
  const people = rng.shuffle(PEOPLE.filter((p) => p !== owner));
  const used = new Set<number>();
  return list.map((s, i) => {
    const [p, q] = [people[2 * i], people[2 * i + 1]];
    let m = 0;
    let right = 0;
    do {
      if (s.gap) {
        // two digits swapped: 540 written as 450
        const [x, y] = some(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((a, b) => b - a);
        right = (rng.int(0, 1) * 1000) + x * 100 + y * 10;
        m = 90 * (x - y);
      } else m = step(rng, ...(s.range ?? ([120, 1400, 10] as [number, number, number])));
    } while (used.has(m * (s.times ?? 1)) || used.has(m));
    const total = m * (s.times ?? 1);
    used.add(m).add(total);
    const put = (t: string) => t.replaceAll("{p}", p).replaceAll("{q}", q).replaceAll("{t}", money(right)).replaceAll("{w}", money(right - m)).replaceAll("{m}", money(m));
    return { text: put(s.text), ...(s.type ? { type: s.type } : {}), dr: put(s.dr), cr: put(s.cr), amount: total, single: m, profit: s.profit * total, note: put(s.note), suspense: s.dr === "Suspense" || s.cr === "Suspense" };
  });
}

/** `n` slips that don't correct the same account twice (suspense and bank apart). */
function apart(rng: Rng, bank: Slip[], n: number, taken: Slip[] = []): Slip[] {
  const out = [...taken];
  const shared = ["Suspense", "Bank", "{p}", "{q}"];
  for (const s of rng.shuffle(bank)) {
    if (out.length === taken.length + n) break;
    const names = [s.dr, s.cr].filter((x) => !shared.includes(x));
    if (!out.some((o) => names.includes(o.dr) || names.includes(o.cr))) out.push(s);
  }
  return out;
}

const count = (list: Err[]) => list.map((e, i) => `${i + 1}. ${e.text}.`).join("\n");
const notes = (list: Err[]) => list.map((e, i) => `${list.length > 1 ? `${i + 1}. ` : ""}${e.note}`).join("\n");
const names = (e: Err) => [e.dr, e.cr].filter((n) => (PEOPLE as readonly string[]).includes(n));

// --- CE1: type of error -----------------------------------------------------------------------------------------------------

const TYPED: Record<Type, string[]> = {
  omission: ["Omission", "Error of omission"], commission: ["Commission", "Error of commission"], principle: ["Principle", "Error of principle"], original: ["Original entry", "Error of original entry"],
  reversal: ["Complete reversal", "Error of complete reversal", "Reversal", "Error of reversal", "Reversal of entries", "Complete reversal of entries"], compensating: ["Compensating", "Compensating error", "Error of compensation"]
};
const ALL_NOTE = Object.values(MEANING).join("\n");
const ofType = (rng: Rng, t: Type) => rng.pick([...EVEN, ...TURNED].filter((s) => s.type === t));

export const ce1 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const stem = `${owner} owns ${rng.pick(SHOPS)} and has found errors in the books.`;
  const order = rng.shuffle(Object.keys(TYPES) as Type[]);
  // commission and principle are the pair most often confused
  const near: Record<Type, Type> = { commission: "principle", principle: "commission", omission: "original", original: "omission", reversal: "compensating", compensating: "reversal" };
  if (d === "easy") {
    const two = made(rng, owner, order.slice(0, 2).map((t) => ofType(rng, t)));
    return {
      stem,
      parts: two.map((e, i) => {
        const t = order[i];
        const wrong = [near[t], ...order.filter((x) => x !== t && x !== near[t]).slice(0, 2)];
        return pickOne(`p${i}`, "", `${e.text}.\nWhat type of error is this?`, TYPES[t], wrong.map((w): [string, string] => [TYPES[w], MEANING[w]]), MEANING[t]);
      })
    };
  }
  if (d === "medium") {
    const five = made(rng, owner, order.slice(0, 5).map((t) => ofType(rng, t)));
    return { stem, parts: [matchUp("a", "", "Match each error to its type.", five.map((e, i): [string, string] => [e.text, TYPES[order[i]]]), 5, ALL_NOTE, [TYPES[order[5]]])] };
  }
  const [t1, t2] = order;
  const list = made(rng, owner, [ofType(rng, t1), ofType(rng, t2), ...some(rng, [...ONE_SIDED, ...WRONG_SIDE], 3)]);
  return {
    stem,
    parts: [
      tickOne("a", "", "Each error is made on its own. Tick to show whether the totals of the trial balance still agree.", ["Still agree", "Do not agree"], rng.shuffle(list.map((e): [string, string] => [e.text, e.suspense ? "Do not agree" : "Still agree"])), 5, "The totals still agree when the debit and the credit are wrong by the same amount. They do not agree when only one side is wrong."),
      nameIt("b", `Name the type of each error.\n(i) ${list[0].text}\n(ii) ${list[1].text}`, [{ id: "x", label: "(i)", accept: TYPED[t1] }, { id: "y", label: "(ii)", accept: TYPED[t2] }], `${MEANING[t1]}\n${MEANING[t2]}`)
    ]
  };
});

// --- CE2: correcting journals ------------------------------------------------------------------------------------------------

const label = (name: string, amt: number): Item => ({ label: name, amount: amt, accept: accountNames(name) });
const fix = (e: Err, i: number, many: boolean): JournalEntry => ({ title: many ? `Error ${i + 1}` : "Correction", dr: [label(e.dr, e.amount)], cr: [label(e.cr, e.amount)] });

export const ce2 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const shop = rng.pick(SHOPS);
  if (d === "easy") {
    const slip = rng.pick(EVEN);
    const [e] = made(rng, owner, [slip]);
    const t = slip.type as Type;
    const other = some(rng, (Object.keys(TYPES) as Type[]).filter((x) => x !== t), 3);
    return {
      stem: `${owner} owns ${shop} and has found this error in the books:\n${e.text}.`,
      parts: [
        pickOne("a", "", "What type of error is this?", TYPES[t], other.map((w): [string, string] => [TYPES[w], MEANING[w]]), MEANING[t]),
        journal("b", "Prepare the journal entry to correct the error. No narrative is needed.", [fix(e, 0, false)], e.note, { names: names(e) })
      ]
    };
  }
  const slips = d === "medium" ? apart(rng, ONE_SIDED, 1, apart(rng, EVEN, 2)) : apart(rng, EVEN, 1, apart(rng, WRONG_SIDE, 1, apart(rng, TURNED, 1)));
  const list = rng.shuffle(made(rng, owner, slips));
  return {
    stem: `${owner} owns ${shop}. The trial balance did not agree, and the difference was put in a suspense account. These errors were then found:\n${count(list)}`,
    parts: [journal("a", "Prepare the journal entries to correct the errors. No narratives are needed.", list.map((e, i) => fix(e, i, true)), `${notes(list)}\nThe suspense account is used only when one side alone was wrong.`, { names: list.flatMap(names) })]
  };
});

// --- CE3: the effect on profit --------------------------------------------------------------------------------------------------

const UP = "Increase";
const DOWN = "Decrease";
const SAME = "No effect";
const effect = (e: Err) => (e.profit > 0 ? UP : e.profit < 0 ? DOWN : SAME);
const PROFIT_NOTE = "Only income and expenses change profit. More income or less expense raises it. Assets, liabilities, customers, suppliers and drawings do not change it.";
const INCOME = ["Sales", "Returns outwards", "Discount received", "Commission received"];
const why = (e: Err) => {
  const acts = [e.dr, e.cr].filter((n) => ["Sales", "Purchases", "Returns inwards", "Returns outwards", "Rent", "Insurance", "Wages", "Repairs", "Electricity", "Discount allowed", "Discount received", "Commission received"].includes(n));
  return e.profit === 0 ? (acts.length === 2 ? "one change cancels the other" : "no income or expense changes") : `${acts[0].toLowerCase()}, ${(e.profit > 0) === INCOME.includes(acts[0]) ? "up" : "down"} by ${money(e.amount)}`;
};

export const ce3 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const base = `${owner} owns ${rng.pick(SHOPS)}.`;
  const zero = [...EVEN, ...ONE_SIDED].filter((s) => s.profit === 0);
  const plus = [...EVEN, ...ONE_SIDED].filter((s) => s.profit > 0);
  const minus = [...EVEN, ...ONE_SIDED].filter((s) => s.profit < 0);
  const table = (id: string, list: Err[]) => tickOne(id, "", "Tick to show the effect on the profit for the year when each error is corrected.", [UP, DOWN, SAME], list.map((e): [string, string] => [e.text, effect(e)]), list.length, `${PROFIT_NOTE}\n${list.map((e, i) => `${i + 1}. ${effect(e)}: ${why(e)}.`).join("\n")}`);
  const draft = step(rng, 14000, 46000, 10);
  if (d === "easy") {
    const list = rng.shuffle(made(rng, owner, [rng.pick(plus), rng.pick(minus), rng.pick(zero)]));
    return { stem: `${base} After the draft income statement was prepared, errors were found in the books.`, parts: [table("a", list)] };
  }
  const slips = d === "medium" ? apart(rng, minus, 1, apart(rng, plus, 1)) : apart(rng, zero, 1, apart(rng, WRONG_SIDE, 1, apart(rng, minus, 1, apart(rng, plus, 2))));
  const list = rng.shuffle(made(rng, owner, slips));
  const add = list.filter((e) => e.profit > 0).reduce((t, e) => t + e.profit, 0);
  const off = list.filter((e) => e.profit < 0).reduce((t, e) => t - e.profit, 0);
  const right = draft + add - off;
  const once = list.reduce((t, e) => t + Math.sign(e.profit) * e.single, draft);
  const calc = (id: string) => work(id, "Calculate the corrected profit for the year.", {
    label: "Corrected profit ($):", value: right,
    errors: [[draft - add + off, "Each correction has been made the wrong way round."], [draft + add + off, "Some corrections lower the profit."], [draft + add, "Take off the corrections that lower the profit."], [draft - off, "Add the corrections that raise the profit."], ...(once !== right ? ([[once, "An amount on the wrong side changes the profit by twice that amount."]] as Array<[number, string]>) : [])]
  }, 3, [`M1 total to add: ${money(add)}`, `M1 total to take off: ${money(off)}`, `A1 ${money(right)}`], `${list.map((e, i) => `${i + 1}. ${e.profit === 0 ? "No effect" : `${e.profit > 0 ? "Add" : "Take off"} ${money(Math.abs(e.profit))}`}: ${why(e)}.`).join("\n")}\n${money(draft)} + ${money(add)} − ${money(off)} = ${money(right)}.`,
  [{ id: "m", label: "Total to add ($):", answer: amount(add), marks: 1 }, { id: "n", label: "Total to take off ($):", answer: amount(off), marks: 1 }]);
  if (d === "medium") return { stem: `${base} The draft profit for the year ended ${day(end)} was ${money(draft)}. These errors were then found:\n${count(list)}`, parts: [calc("a")] };
  return { stem: `${base} The draft profit for the year ended ${day(end)} was ${money(draft)}. Errors were then found in the books.`, parts: [table("a", list), calc("b")] };
});

// --- CE4: the suspense account ------------------------------------------------------------------------------------------------------

export const ce4 = ask((rng, d) => {
  const owner = rng.pick(PEOPLE);
  const end = yearEnd(rng);
  const n = d === "easy" ? 2 : 3;
  let through: Err[] = [];
  let open = 0;
  // the opening difference is what the corrections clear, and must not be nil or tiny
  do {
    const slips = d === "hard" ? apart(rng, ONE_SIDED, 2, apart(rng, WRONG_SIDE, 1)) : apart(rng, ONE_SIDED, n);
    through = made(rng, owner, slips);
    open = through.reduce((t, e) => t + (e.dr === "Suspense" ? e.amount : -e.amount), 0);
  } while (Math.abs(open) < 50 || through.some((e) => e.amount === Math.abs(open)));
  const shown = d === "hard" ? rng.shuffle([...through, ...others(rng, owner, through)]) : through;
  const side = open > 0 ? "cr" : "dr"; // corrections that debit suspense clear a credit balance
  const big = step(rng, 86000, 184000, 10);
  const [debits, credits] = side === "cr" ? [big + Math.abs(open), big] : [big, big + Math.abs(open)];
  const dr: Item[] = [];
  const cr: Item[] = [];
  (side === "dr" ? dr : cr).push({ id: "open", label: "Trial balance difference", amount: Math.abs(open), accept: ["Balance b/d", "Difference on trial balance", "Difference in the trial balance", "Balance"] });
  for (const e of through) (e.dr === "Suspense" ? dr : cr).push(label(e.dr === "Suspense" ? e.cr : e.dr, e.amount));
  const told = d === "easy" ? `The trial balance at ${day(end)} did not agree. The difference of ${money(Math.abs(open))} was entered on the ${side === "dr" ? "debit" : "credit"} side of a suspense account.` : `The totals of the trial balance at ${day(end)} were:\nDebit: ${money(debits)}\nCredit: ${money(credits)}\nThe difference was put in a suspense account.`;
  const clear = `${side === "dr" ? "The debit total was lower, so the difference is a debit in the suspense account" : "The credit total was lower, so the difference is a credit in the suspense account"}. When all the errors are corrected, the two sides are equal and no balance is left.`;
  return {
    stem: `${owner} owns ${rng.pick(SHOPS)}. ${told}\nThese errors were then found:\n${count(shown)}`,
    parts: [
      account("a", `Prepare the suspense account, starting with the difference and showing the correction of the errors.${d === "hard" ? " Some of the errors do not go through this account." : ""}`, { title: "Suspense Account", names: shown.flatMap(names), dr, cr }, `${clear}\n${shown.map((e, i) => `${i + 1}. ${e.note}${e.suspense ? "" : " Both sides were wrong by the same amount, so it does not go through suspense."}`).join("\n")}`)
    ]
  };
});

/** Two errors that leave the trial balance alone, with people and amounts different from those already used. */
function others(rng: Rng, owner: string, used: Err[]): Err[] {
  for (;;) {
    const two = made(rng, owner, apart(rng, [...EVEN, ...TURNED], 2));
    const taken = new Set(used.flatMap((e) => [e.dr, e.cr, String(e.amount)]));
    if (two.every((e) => ![e.dr, e.cr, String(e.amount)].some((x) => x !== "Bank" && taken.has(x)))) return two;
  }
}
