import { describe, expect, it } from "vitest";
import { dateMatches, formatDate, formatMoney, layoutNoteText, parseMoney } from "@/features/marking/answers/layout";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markQuestion, validateQuestion, type MarkablePart } from "@/features/marking/mark";
import { answerSpecSchema } from "@/features/marking/schema";
import type { LayoutNote, LayoutSpec } from "@/features/marking/types";

/** A supplier's account: owed 900, bought 1,200, returned 100, paid 855 after 45 discount; 1,100 still owed. */
const account: LayoutSpec = {
  type: "layout",
  form: {
    title: "Osman Account",
    columns: [{ id: "a", label: "$" }],
    dates: "month",
    sections: [
      { id: "dr", side: "debit", rows: 6, total: true },
      { id: "cr", side: "credit", rows: 5, total: true },
      { id: "dr2", side: "debit", rows: 1 },
      { id: "cr2", side: "credit", rows: 1 }
    ]
  },
  entries: [
    { id: "ret", section: "dr", label: "Returns outwards", date: "2026-03-12", values: { a: 100 } },
    { id: "bank", section: "dr", label: "Bank", date: "2026-03-20", values: { a: 855 } },
    { id: "disc", section: "dr", label: "Discount received", date: "2026-03-20", values: { a: 45 } },
    { id: "cd", section: "dr", label: "Balance c/d", date: "2026-03-31", values: { a: 1100 }, own: { a: { terms: [{ ref: "#cr" }, { ref: "#dr", times: -1, but: ["cd"] }] } } },
    { id: "open", section: "cr", label: "Balance b/d", date: "2026-03-01", values: { a: 900 } },
    { id: "buy", section: "cr", label: "Purchases", date: "2026-03-08", values: { a: 1200 } },
    { id: "bd", section: "cr2", label: "Balance b/d", date: "2026-04-01", values: { a: 1100 }, own: { a: { terms: [{ ref: "cd" }] } } }
  ],
  marks: [
    { id: "m1", entries: ["buy"], marks: 1 },
    { id: "m2", entries: ["ret"], marks: 1 },
    { id: "m3", entries: ["bank", "disc"], marks: 1 },
    { id: "m4", entries: ["open", "cd"], marks: 1 },
    { id: "m5", entries: ["bd"], marks: 1 },
    { id: "m6", entries: ["ret", "bank", "disc", "cd", "open", "buy", "bd"], marks: 1, on: "dates" }
  ]
};
const right = canonicalAnswer(account) as Record<string, string>;
const mark = (spec: LayoutSpec, input: Record<string, string>) => {
  const r = checkAnswer(spec, input);
  return { score: r.score, correct: r.correct, rows: r.layout?.rows ?? {}, marks: r.layout?.marks ?? {} };
};
const without = (input: Record<string, string>, row: string) => Object.fromEntries(Object.entries(input).filter(([k]) => !k.startsWith(`${row}.`)));

describe("amounts and dates", () => {
  it.each([["3500", 3500], ["3,500", 3500], ["$3 500.00", 3500], ["1,20,000", 120000], ["(250)", -250], ["−250", -250], ["-250.5", -250.5], ["-", 0], ["nil", 0], ["$ 12", 12], ["($1 200)", -1200]])("reads %s", (s, v) =>
    expect(parseMoney(s)).toBe(v)
  );
  it.each(["", "abc", "12a", "3,5", "1.2.3", "(12", "12 3", "3500 Dr"])("doesn't read %s", (s) => expect(parseMoney(s)).toBeNull());
  it("writes amounts", () => expect([3500, -250, 12.5].map(formatMoney)).toEqual(["3,500", "(250)", "12.50"]));
  it.each(["31 Mar", "Mar 31", "31st March 2026", "31/3", "31/03/26", "31.3.2026", "31 mar 26", "March 31, 2026"])("reads %s", (s) => expect(dateMatches(s, "2026-03-31", false)).toBe(true));
  it.each(["", "31", "30 Mar", "31 Apr", "31 Mar 2025", "31/3/25", "3/31", "31 ma", "Mar", "31 Marxh 31 31"])("refuses %s", (s) => expect(dateMatches(s, "2026-03-31", false)).toBe(false));
  it("takes the day alone in a one-month account", () => {
    expect(dateMatches("31", "2026-03-31", true)).toBe(true);
    expect(dateMatches("30", "2026-03-31", true)).toBe(false);
  });
  it("writes dates", () => expect(formatDate("2026-04-01")).toBe("1 Apr"));
});

describe("a ledger account", () => {
  it("is a valid spec whose own answer is right", () => {
    expect(answerSpecSchema.safeParse(account).error?.issues ?? []).toEqual([]);
    expect(validateSpec(account)).toEqual([]);
    expect(mark(account, right)).toMatchObject({ score: 6, correct: true });
  });

  it("takes the rows in any order, with any accepted name and amount style", () => {
    const input = {
      "dr.0.t": "31", "dr.0.d": "Bal c/d", "dr.0.a": "$1,100.00",
      "dr.2.t": "20", "dr.2.d": "discount received", "dr.2.a": "45",
      "dr.3.t": "20/3", "dr.3.d": "Cash book", "dr.3.a": "855",
      "dr.4.t": "12 March", "dr.4.d": "Purchases returns", "dr.4.a": "100",
      "cr.1.t": "1", "cr.1.d": "Balance b/d", "cr.1.a": "900",
      "cr.4.t": "8", "cr.4.d": "Purchases day book", "cr.4.a": "1 200",
      "cr2.0.t": "1 April", "cr2.0.d": "Balance b/d", "cr2.0.a": "1100"
    };
    expect(mark(account, input)).toMatchObject({ score: 6, correct: true });
  });

  it("gives nothing for a blank account", () => {
    expect(checkAnswer(account, "")).toMatchObject({ correct: false, reason: "empty", score: 0 });
    expect(checkAnswer(account, { "dr.0.a": "  " })).toMatchObject({ reason: "empty" });
    expect(checkAnswer(account, ["x"])).toMatchObject({ reason: "unreadable" });
  });

  it("follows the student's own balance, carried down and brought down", () => {
    // list price taken for the purchase: 1,300, so 1,200 is left
    const r = mark(account, { ...right, "cr.1.a": "1300", "dr.3.a": "1200", "cr2.0.a": "1200" });
    expect(r.marks).toEqual({ m1: 0, m2: 1, m3: 1, m4: 1, m5: 1, m6: 1 });
    expect(r.rows["dr.3"]).toEqual({ ok: true, own: true, entry: "cd" });
    expect(r.rows["cr.1"]).toEqual({ ok: false, entry: "buy", note: { kind: "amount" } });
  });

  it("doesn't follow a row that doesn't belong into the balance, then follows that balance down", () => {
    const r = mark(account, { ...right, "dr.4.d": "Carriage", "dr.4.a": "50", "dr.3.a": "1050", "cr2.0.a": "1050" });
    expect(r.marks).toEqual({ m1: 1, m2: 1, m3: 1, m4: 0, m5: 1, m6: 1 }); // one mistake, one mark
    expect(r.rows["dr.4"].note).toEqual({ kind: "extra" });
    expect(r.rows["dr.3"].note).toEqual({ kind: "includes-extra" });
  });

  it("follows a row that has already cost a mark", () => {
    // the purchase on the debit side: 900 − 100 − 855 − 45 − 1200
    const { "cr.1.t": t, "cr.1.d": d, "cr.1.a": a, ...rest } = right;
    const wrongSide = mark(account, { ...rest, "dr.4.t": t, "dr.4.d": d, "dr.4.a": a, "cr.2.d": "Goods", "dr.3.a": "" });
    expect(wrongSide.rows["dr.4"].note).toEqual({ kind: "wrong-side" });
    const bigger = { ...account, entries: account.entries.map((e) => (e.id === "open" ? { ...e, values: { a: 2900 } } : e.id === "cd" || e.id === "bd" ? { ...e, values: { a: 3100 } } : e)) };
    const moved = { ...rest, "cr.0.a": "2900", "dr.4.t": t, "dr.4.d": d, "dr.4.a": a, "dr.3.a": "700", "cr2.0.a": "700" };
    expect(mark(bigger, moved).marks).toMatchObject({ m1: 0, m4: 1, m5: 1 });
    // an entry with no details, and one entered twice
    expect(mark(account, { ...right, "cr.1.d": "", "cr.1.a": "1300", "dr.3.a": "1200", "cr2.0.a": "1200" }).marks).toMatchObject({ m1: 0, m4: 1, m5: 1 });
    expect(mark(account, { ...right, "dr.4.d": "Returns outwards", "dr.4.a": "100", "dr.3.a": "1000", "cr2.0.a": "1000" }).marks).toMatchObject({ m2: 0, m4: 1, m5: 1 });
  });

  it("gives no own figure when the balance doesn't follow", () => {
    const r = mark(account, { ...right, "cr.1.a": "1300", "dr.3.a": "1500", "cr2.0.a": "900" });
    expect(r.marks).toMatchObject({ m4: 0, m5: 0 });
  });

  it("gives no own figure for a balance built on almost nothing", () => {
    const r = mark(account, { "cr.0.d": "Balance b/d", "cr.0.t": "1", "cr.0.a": "900", "dr.0.d": "Balance c/d", "dr.0.a": "900", "cr2.0.d": "Balance b/d", "cr2.0.a": "900" });
    expect(r.marks).toEqual({ m1: 0, m2: 0, m3: 0, m4: 0, m5: 1, m6: 0 });
  });

  it("an unreadable amount stops own figures and says so", () => {
    const r = mark(account, { ...right, "cr.1.a": "12oo", "dr.3.a": "1000" });
    expect(r.rows["cr.1"].note).toEqual({ kind: "unreadable" });
    expect(r.marks.m4).toBe(0);
  });

  it("marks an item on the wrong side wrong and says so", () => {
    const moved = { ...without(right, "dr.0"), "cr.2.d": "Returns outwards", "cr.2.a": "100" };
    const r = mark(account, moved);
    expect(r.marks.m2).toBe(0);
    expect(r.rows["cr.2"]).toEqual({ ok: false, note: { kind: "wrong-side" } });
  });

  it("gives nothing for the same item on both sides", () => {
    const r = mark(account, { ...right, "cr.3.d": "Returns outwards", "cr.3.a": "100" });
    expect(r.marks.m2).toBe(0);
    expect(r.rows["dr.0"].note).toEqual({ kind: "both-sides" });
  });

  it("needs details and amount together", () => {
    expect(mark(account, { ...right, "dr.1.d": "Cheque" }).rows["dr.1"].note).toEqual({ kind: "method" });
    expect(mark(account, { ...right, "dr.1.d": "Osman" }).rows["dr.1"].note).toEqual({ kind: "details" });
    expect(mark(account, { ...right, "dr.1.d": "" }).rows["dr.1"].note).toEqual({ kind: "no-details" });
    const noAmount = { ...right };
    delete noAmount["dr.1.a"];
    expect(mark(account, noAmount).rows["dr.1"].note).toEqual({ kind: "no-amount" });
    for (const d of ["Cheque", "Osman", ""]) expect(mark(account, { ...right, "dr.1.d": d }).marks.m3).toBe(0);
  });

  it("loses only the dates mark for a wrong date", () => {
    const r = mark(account, { ...right, "dr.1.t": "21" });
    expect(r).toMatchObject({ score: 5, correct: false });
    expect(r.rows["dr.1"]).toEqual({ ok: true, entry: "bank", note: { kind: "date" } });
  });

  it("doesn't follow a balance onto the side it doesn't belong on", () => {
    // the debits now come to 3,000 against 2,100, so the balance of 900 belongs on the credit side
    const input = { ...right, "dr.1.a": "2855", "dr.3.a": "900", "cr2.0.a": "900" };
    // brought down from their own balance, so only that mark is left
    expect(mark(account, input).marks).toMatchObject({ m4: 0, m5: 1 });
    expect(mark(account, { ...without(input, "cr2.0"), "dr2.0.d": "Balance b/d", "dr2.0.a": "900" }).marks).toMatchObject({ m4: 0, m5: 0 });
  });

  it("gives nothing for an item entered twice on one side", () => {
    const r = mark(account, { ...right, "dr.4.t": "12", "dr.4.d": "Returns outwards", "dr.4.a": "100" });
    expect(r.marks).toEqual({ m1: 1, m2: 0, m3: 1, m4: 1, m5: 1, m6: 1 }); // one slip, one mark
    expect(r.correct).toBe(false);
    expect([r.rows["dr.0"].note, r.rows["dr.4"].note]).toEqual([{ kind: "repeated" }, { kind: "repeated" }]);
    // an own balance entered twice, too
    expect(mark(account, { ...right, "cr.1.a": "1300", "dr.3.a": "1200", "dr.4.d": "Balance c/d", "dr.4.a": "1200" }).marks.m4).toBe(0);
  });

  it("gives nothing for an entry with two different amounts", () => {
    for (const guesses of [["800"], ["800", "900"]]) {
      const extra = Object.fromEntries(guesses.flatMap((a, i) => [[`dr.${4 + i}.d`, "Bank"], [`dr.${4 + i}.a`, a]]));
      const r = mark(account, { ...right, ...extra });
      expect(r).toMatchObject({ score: 5, correct: false, marks: { m3: 0, m6: 1 } });
      for (const row of ["dr.1", ...guesses.map((_, i) => `dr.${4 + i}`)]) expect(r.rows[row].note, row).toEqual({ kind: "conflict" });
    }
    // another accepted name is still the same entry
    expect(mark(account, { ...right, "dr.4.d": "Cash book", "dr.4.a": "800" }).marks.m3).toBe(0);
    expect(mark(account, { ...right, "cr.2.d": "Purchases", "cr.2.a": "1100", "cr.3.d": "Purchases", "cr.3.a": "1300" })).toMatchObject({ score: 5, marks: { m1: 0 } });
    expect(mark(account, { ...right, "dr.4.d": "Balance c/d", "dr.4.a": "700" })).toMatchObject({ score: 5, marks: { m4: 0, m5: 1 } });
  });

  it("doesn't take a name with no amount, or a nil, for a second amount", () => {
    expect(mark(account, { ...right, "dr.4.d": "Bank" }).score).toBe(6);
    expect(mark(account, { ...right, "dr.4.d": "Bank", "dr.4.a": "-" }).score).toBe(6);
  });

  it("names the current term even when the amount is wrong too", () =>
    expect(mark(journal, { ...goodJournal, "one.0.d": "Bad debts", "one.0.dr": "70" }).rows["one.0"].note).toEqual({ kind: "old-term", term: "Irrecoverable debts" }));

  it("a stray row costs no mark, but the account isn't right", () => {
    expect(mark(account, { ...right, "cr.3.d": "Carriage", "cr.3.a": "50" })).toMatchObject({ score: 6, correct: false });
    // words with no figure change nothing
    expect(mark(account, { ...right, "cr.3.d": "Paid within the month" })).toMatchObject({ score: 6, correct: true });
  });

  it("gives nothing for two sides swapped as a whole", () => {
    const other: Record<string, string> = { dr: "cr", cr: "dr", dr2: "cr2", cr2: "dr2" };
    const swapped = Object.fromEntries(Object.entries(right).map(([k, v]) => [k.replace(/^\w+/, (s) => other[s]), v]));
    expect(mark(account, swapped).score).toBe(0);
  });

  it("gives only the brought down mark for a wrong balance brought down", () => {
    const r = mark(account, { ...right, "dr.3.a": "1000", "cr2.0.a": "1000" });
    expect(r.marks).toEqual({ m1: 1, m2: 1, m3: 1, m4: 0, m5: 1, m6: 1 });
  });

  it("keeps the other marks when the balance isn't brought down", () => {
    expect(mark(account, without(right, "cr2.0")).marks).toEqual({ m1: 1, m2: 1, m3: 1, m4: 1, m5: 0, m6: 0 });
  });

  it("doesn't mind blank rows between filled ones", () => {
    const spread = Object.fromEntries(Object.entries(right).map(([k, v]) => [k.replace("dr.3.", "dr.5.").replace("cr.1.", "cr.4."), v]));
    expect(mark(account, spread)).toMatchObject({ score: 6, correct: true });
  });

  it("ignores keys that aren't on the form", () => {
    expect(mark(account, { ...right, "zz.0.a": "5", "dr.9.a": "7", "dr.0.zz": "1", a: "9" })).toMatchObject({ correct: true });
  });

  it("gives nothing for copying every figure to one side", () => {
    const all = Object.fromEntries(["900", "1200", "100", "855", "45", "1100"].map((a, i) => [`dr.${i}.a`, a]));
    expect(mark(account, all).score).toBe(0);
  });
});

/** A statement with printed lines, a free group and own figures through the totals. */
const statement: LayoutSpec = {
  type: "layout",
  form: {
    title: "Income statement",
    columns: [{ id: "a", label: "$" }],
    sections: [
      { id: "top", lines: [{ id: "rev", label: "Revenue" }, { id: "cos", label: "Cost of sales", given: { a: 400 } }, { id: "gp", label: "Gross profit" }] },
      { id: "exp", title: "Expenses", rows: 5 },
      { id: "end", lines: [{ id: "pfy", label: "Profit for the year" }] }
    ]
  },
  entries: [
    { id: "rev", section: "top", label: "Revenue", values: { a: 1000 } },
    { id: "gp", section: "top", label: "Gross profit", values: { a: 600 }, own: { a: { plus: -400, terms: [{ ref: "rev" }] } }, signed: true },
    { id: "wages", section: "exp", label: "Wages", values: { a: 250 } },
    { id: "prov", section: "exp", label: "Increase in provision for irrecoverable debts", values: { a: 50 } },
    { id: "rent", section: "exp", label: "Rent", values: { a: 100 } },
    { id: "pfy", section: "end", label: "Profit for the year", values: { a: 200 }, own: { a: { terms: [{ ref: "gp" }, { ref: "#exp", times: -1 }] } }, signed: true }
  ],
  marks: [
    { id: "m1", entries: ["rev"], marks: 1 },
    { id: "m2", entries: ["gp"], marks: 2, ownMarks: 1 },
    { id: "m3", entries: ["wages"], marks: 1 },
    { id: "m4", entries: ["rent"], marks: 1, on: "details" },
    { id: "m5", entries: ["prov"], marks: 1, on: "figures" },
    { id: "m6", entries: ["pfy"], marks: 1 }
  ]
};
const goodStatement = canonicalAnswer(statement) as Record<string, string>;

describe("a statement", () => {
  it("is valid and right", () => {
    expect(validateSpec(statement)).toEqual([]);
    expect(mark(statement, goodStatement)).toMatchObject({ score: 7, correct: true });
  });

  it("gives fewer marks for an own figure than the right one", () => {
    const r = mark(statement, { ...goodStatement, "rev.a": "1100", "gp.a": "700", "pfy.a": "300" });
    expect(r.marks).toMatchObject({ m1: 0, m2: 1, m6: 1 });
  });

  it("gives nothing for a profit that takes off an item that doesn't belong", () => {
    const drawings = { ...goodStatement, "exp.3.d": "Drawings", "exp.3.a": "60" };
    const r = mark(statement, { ...drawings, "pfy.a": "140" });
    expect(r).toMatchObject({ score: 6, correct: false, marks: { m6: 0 } });
    expect(r.rows.pfy.note).toEqual({ kind: "includes-extra" });
    // written, but not taken off: the row is shown as not belonging
    const unused = mark(statement, drawings);
    expect(unused).toMatchObject({ score: 7, correct: false });
    expect(unused.rows["exp.3"].note).toEqual({ kind: "extra" });
    // left out of the student's own profit too
    expect(mark(statement, { ...drawings, "exp.0.a": "300", "pfy.a": "150" }).marks.m6).toBe(1);
  });

  it("charges an item that doesn't belong to one total, and only to one with a mark", () => {
    const end = statement.form.sections[2];
    const withTotal = (marked: boolean): LayoutSpec => ({
      ...statement,
      form: { ...statement.form, sections: [...statement.form.sections.slice(0, 2), { ...end, lines: [{ id: "te", label: "Total expenses" }, ...(end.lines ?? [])] }] },
      entries: [...statement.entries.slice(0, -1), { id: "te", section: "end", label: "Total expenses", values: { a: 400 }, own: { a: { terms: [{ ref: "#exp" }] } } }, statement.entries[5]],
      marks: marked ? [...statement.marks, { id: "m7", entries: ["te"], marks: 1 }] : statement.marks
    });
    const drawings = { ...goodStatement, "exp.3.d": "Drawings", "exp.3.a": "60", "te.a": "460", "pfy.a": "140" };
    expect(mark(withTotal(true), drawings).marks).toMatchObject({ m7: 0, m6: 1 });
    expect(mark(withTotal(false), drawings).marks).toMatchObject({ m6: 0 });
  });

  it("takes expenses in brackets, but not a loss for a profit", () => {
    expect(mark(statement, { ...goodStatement, "exp.0.a": "(250)" }).correct).toBe(true);
    const r = mark(statement, { ...goodStatement, "pfy.a": "(200)" });
    expect(r.marks.m6).toBe(0);
    expect(r.rows.pfy.note).toEqual({ kind: "sign" });
  });

  it("follows a loss only when it's written as one", () => {
    const loss = { ...goodStatement, "rev.a": "300", "gp.a": "(100)", "pfy.a": "(500)" };
    expect(mark(statement, loss).marks).toMatchObject({ m2: 1, m6: 1 });
    expect(mark(statement, { ...loss, "pfy.a": "500" }).marks.m6).toBe(0);
    // a total that can't be a loss earns nothing when the figures make it one
    const unsigned: LayoutSpec = { ...statement, entries: statement.entries.map((e) => (e.id === "gp" ? { ...e, signed: undefined } : e)) };
    expect(mark(unsigned, { ...goodStatement, "rev.a": "300", "gp.a": "100" }).marks.m2).toBe(0);
  });

  it("gives nothing for a total with no rows above it", () => {
    expect(mark(statement, { "pfy.a": "350" }).score).toBe(0);
    expect(mark(statement, { "rev.a": "900", "gp.a": "500", "pfy.a": "500" }).marks.m6).toBe(0);
  });

  it("marks details alone or figures alone where the scheme does", () => {
    const r = mark(statement, { ...goodStatement, "exp.2.a": "99", "exp.1.d": "Provision" });
    expect(r.marks).toMatchObject({ m4: 1, m5: 1 });
  });

  it("doesn't mind where in the group an expense is, but does mind the group", () => {
    const r = mark(statement, { "rev.a": "1000", "gp.a": "600", "exp.4.d": "Rent", "exp.4.a": "100" });
    expect(r.marks.m4).toBe(1);
    // one of three expenses isn't enough to follow a profit from
    expect(mark(statement, { "rev.a": "1000", "gp.a": "600", "exp.4.d": "Rent", "exp.4.a": "100", "pfy.a": "500" }).marks.m6).toBe(0);
  });
});

/** Two journal entries: rows with a debit and a credit column, one section each. */
const journal: LayoutSpec = {
  type: "layout",
  form: {
    title: "Journal",
    columns: [{ id: "dr", label: "Debit $" }, { id: "cr", label: "Credit $" }],
    detailsLabel: "Account",
    sections: [{ id: "one", title: "Error 1", rows: 3 }, { id: "two", title: "Error 2", rows: 3 }]
  },
  entries: [
    { id: "a", section: "one", label: "Irrecoverable debts", values: { dr: 75 } },
    { id: "b", section: "one", label: "Osman", values: { cr: 75 } },
    { id: "c", section: "two", label: "Purchases", values: { dr: 90 } },
    { id: "d", section: "two", label: "Suspense", values: { cr: 90 } }
  ],
  marks: ["a", "b", "c", "d"].map((id) => ({ id: `m${id}`, entries: [id], marks: 1 }))
};
const goodJournal = canonicalAnswer(journal) as Record<string, string>;

describe("a journal", () => {
  it("marks each row", () => expect(mark(journal, goodJournal)).toMatchObject({ score: 4, correct: true }));
  it("says when debit and credit are the wrong way round", () => {
    const r = mark(journal, { "one.0.d": "Irrecoverable debts", "one.0.cr": "75", "one.1.d": "Osman", "one.1.dr": "75" });
    expect(r.score).toBe(0);
    expect(r.rows["one.0"].note).toEqual({ kind: "column" });
  });
  it("gives nothing for the amount in both columns", () => expect(mark(journal, { "one.0.d": "Osman", "one.0.cr": "75", "one.0.dr": "75" }).score).toBe(0));
  it("gives nothing for an entry when another account has its amount on the same side", () => {
    const dr = (journal.entries.find((e) => e.id === "a")?.values.dr ?? 0).toString();
    const guess = mark(journal, { ...goodJournal, "one.2.d": "Machinery", "one.2.dr": dr });
    expect(guess).toMatchObject({ correct: false, marks: { ma: 0, mb: 1, mc: 1, md: 1 } });
    expect([guess.rows["one.0"].note, guess.rows["one.2"].note]).toEqual([{ kind: "two-accounts" }, { kind: "extra" }]);
    // another amount, the other side, no amount, a total and a row with no name aren't guesses at it
    for (const extra of [{ d: "Machinery", dr: "9999" }, { d: "Machinery" }, { d: "Total", dr }, { dr }]) {
      const row = Object.fromEntries(Object.entries(extra).map(([k, v]) => [`one.2.${k}`, v]));
      expect(mark(journal, { ...goodJournal, ...row }).score, JSON.stringify(extra)).toBe(4);
    }
  });
  it("gives nothing for one account debited and credited on two rows", () =>
    expect(mark(journal, { ...goodJournal, "one.2.d": "Osman", "one.2.dr": "75" }).marks).toEqual({ ma: 1, mb: 0, mc: 1, md: 1 }));
  it("allows a nil in the other column", () => expect(mark(journal, { "one.0.d": "Osman", "one.0.cr": "75", "one.0.dr": "0" }).score).toBe(1));
  it("names the current term for an old one", () => {
    const r = mark(journal, { ...goodJournal, "one.0.d": "Bad debts" });
    expect(r.rows["one.0"].note).toEqual({ kind: "old-term", term: "Irrecoverable debts" });
    expect(r.score).toBe(3);
  });
  it("notices an entry under the wrong heading", () => {
    const r = mark(journal, { "one.0.d": "Suspense", "one.0.cr": "90" });
    expect(r.rows["one.0"].note).toEqual({ kind: "wrong-place" });
    expect(r.score).toBe(0);
  });
});

describe("several figures in a row, rounding and nil", () => {
  const book: LayoutSpec = {
    type: "layout",
    form: {
      title: "Cash book",
      columns: [{ id: "dis", label: "Discount" }, { id: "bank", label: "Bank" }],
      sections: [
        { id: "x", rows: 2, lines: [{ id: "start", label: "Balance b/d", given: { bank: 50 } }] },
        { id: "y", columns: ["bank"], lines: [{ id: "tot", label: "Total" }, { id: "dep", label: "20% of it" }, { id: "nil", label: "Drawings" }] }
      ]
    },
    entries: [
      { id: "p", section: "x", label: "Osman", values: { dis: 5, bank: 95 } },
      { id: "less", section: "x", label: "Refund", values: { bank: 10 }, minus: true },
      { id: "tot", section: "y", label: "Total", values: { bank: 135 }, own: { bank: { terms: [{ ref: "#x" }] } } },
      { id: "dep", section: "y", label: "20%", values: { bank: 27 }, own: { bank: { terms: [{ ref: "tot", times: 0.2 }] } } },
      { id: "nil", section: "y", label: "Drawings", values: { bank: 0 } }
    ],
    marks: ["p", "less", "tot", "dep", "nil"].map((id) => ({ id, entries: [id], marks: 1 }))
  };
  const good = canonicalAnswer(book) as Record<string, string>;
  it("is right, with deductions taken off and the printed balance counted", () => {
    expect(validateSpec(book)).toEqual([]);
    expect(good["x.1.bank"]).toBe("(10)");
    expect(mark(book, good)).toMatchObject({ score: 5, correct: true });
    expect(mark(book, { ...good, "x.1.bank": "10" }).correct).toBe(true);
  });
  it("needs both figures of a row", () => {
    const r = mark(book, { ...good, "x.0.dis": "4" });
    expect(r.marks.p).toBe(0);
    expect(mark(book, { ...good, "x.0.dis": "95", "x.0.bank": "5" }).rows["x.0"].note).toEqual({ kind: "column" });
  });
  it("lets an own percentage be rounded either way", () => {
    for (const dep of ["28.4", "28", "29"]) expect(mark(book, { ...good, "x.0.bank": "102", "tot.bank": "142", "dep.bank": dep }).marks.dep).toBe(1);
    expect(mark(book, { ...good, "x.0.bank": "102", "tot.bank": "142", "dep.bank": "31" }).marks.dep).toBe(0);
  });
  it("lets a nil be left out only if the row is there", () => expect(mark(book, { ...good, "nil.bank": "-" }).marks.nil).toBe(1));
});

describe("two entries of the same name", () => {
  const twice: LayoutSpec = {
    type: "layout",
    form: { title: "Osman", columns: [{ id: "a", label: "$" }], sections: [{ id: "dr", side: "debit", rows: 6 }] },
    entries: [{ id: "p", section: "dr", label: "Bank", values: { a: 500 } }, { id: "q", section: "dr", label: "Bank", values: { a: 300 } }],
    marks: ["p", "q"].map((id) => ({ id, entries: [id], marks: 1 }))
  };
  const rows = (...amounts: string[]) => Object.fromEntries(amounts.flatMap((a, i) => [[`dr.${i}.d`, "Bank"], [`dr.${i}.a`, a]]));
  it("never takes an account of the answer for a guess, though two share an amount", () => {
    const shared: LayoutSpec = { ...twice, entries: [{ id: "p", section: "dr", label: "Purchases", values: { a: 500 } }, { id: "q", section: "dr", label: "Rent", values: { a: 500 } }] };
    const both = { "dr.0.d": "Rent", "dr.0.a": "500", "dr.1.d": "Purchases", "dr.1.a": "500" };
    expect(mark(shared, both)).toMatchObject({ score: 2, correct: true });
    // each guess costs one of them
    expect(mark(shared, { ...both, "dr.2.d": "Machinery", "dr.2.a": "500" }).score).toBe(1);
    expect(mark(shared, { ...both, "dr.2.d": "Machinery", "dr.2.a": "500", "dr.3.d": "Wages", "dr.3.a": "500" }).score).toBe(0);
  });
  it("marks both normally", () => expect(mark(twice, rows("300", "500"))).toMatchObject({ score: 2, correct: true }));
  it("takes one mark for one extra guess, and both for two", () => {
    expect(mark(twice, rows("300", "500", "520"))).toMatchObject({ marks: { p: 0, q: 1 }, correct: false });
    expect(mark(twice, rows("300", "500", "520", "310")).score).toBe(0);
  });
  it("blames the entry that is wrong already", () => expect(mark(twice, rows("500", "350", "310")).marks).toEqual({ p: 1, q: 0 }));
});

describe("balances of cash and bank on one row", () => {
  const both: LayoutSpec = {
    type: "layout",
    form: { title: "Cash book", columns: [{ id: "cash", label: "Cash $" }, { id: "bank", label: "Bank $" }], sections: [{ id: "dr", side: "debit", rows: 3 }, { id: "cr", side: "credit", rows: 5 }] },
    entries: [
      { id: "sales", section: "dr", label: "Sales", values: { cash: 500 } },
      { id: "loan", section: "dr", label: "Bank loan", values: { bank: 2000 } },
      { id: "wages", section: "cr", label: "Wages", values: { cash: 300 } },
      { id: "rent", section: "cr", label: "Rent", values: { bank: 700 } },
      {
        id: "cd", section: "cr", label: "Balance c/d", values: { cash: 200, bank: 1300 },
        own: Object.fromEntries(["cash", "bank"].map((c) => [c, { terms: [{ ref: "#dr" }, { ref: "#cr", times: -1, but: ["cd"] }] }]))
      }
    ],
    marks: [
      { id: "sales", entries: ["sales"], marks: 1 }, { id: "loan", entries: ["loan"], marks: 1 }, { id: "wages", entries: ["wages"], marks: 1 }, { id: "rent", entries: ["rent"], marks: 1 },
      { id: "cash", entries: ["cd"], marks: 1, columns: ["cash"] }, { id: "bank", entries: ["cd"], marks: 1, columns: ["bank"] }
    ]
  };
  const book = { "dr.0.d": "Sales", "dr.0.cash": "500", "dr.1.d": "Loan", "dr.1.bank": "2000", "cr.0.d": "Wages", "cr.0.cash": "300", "cr.1.d": "Rent", "cr.1.bank": "700" };
  it("is valid and right", () => {
    expect(validateSpec(both)).toEqual([]);
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.2.bank": "1300" })).toMatchObject({ score: 6, correct: true });
  });
  it("marks each balance on its own", () => {
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.2.bank": "1200" }).marks).toMatchObject({ cash: 1, bank: 0 });
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.bank": "1300" }).marks).toMatchObject({ cash: 0, bank: 1 });
    expect(mark(both, { ...book, "cr.2.d": "Drawings", "cr.2.cash": "200", "cr.2.bank": "1300" }).marks).toMatchObject({ cash: 0, bank: 0 });
  });
  it("follows the student's own figure in one column", () =>
    expect(mark(both, { ...book, "cr.1.bank": "600", "cr.2.d": "Bal c/d", "cr.2.cash": "200", "cr.2.bank": "1400" }).marks).toMatchObject({ rent: 0, cash: 1, bank: 1 }));
  it("takes the two balances on two rows", () => {
    const split = mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.3.d": "balance c/d", "cr.3.bank": "1300" });
    expect(split).toMatchObject({ score: 6, correct: true });
    expect(split.rows["cr.3"]).toEqual(split.rows["cr.2"]);
  });
  it("doesn't join rows for different items or the same column", () => {
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.3.d": "Rent", "cr.3.bank": "1300" }).marks.bank).toBe(0);
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.3.d": "Balance c/d", "cr.3.cash": "1300" }).marks.bank).toBe(0);
  });
  it("takes only the mark of the column with two amounts", () =>
    expect(mark(both, { ...book, "cr.2.d": "Balance c/d", "cr.2.cash": "200", "cr.2.bank": "1300", "cr.3.d": "Balance c/d", "cr.3.bank": "1200" }).marks).toMatchObject({ cash: 1, bank: 0 }));
  it("refuses a mark for a column the entry doesn't have", () =>
    expect(validateSpec({ ...both, marks: [...both.marks, { id: "x", entries: ["sales"], marks: 1, columns: ["bank"] }] }).join()).toContain("column bank"));
});

describe("own figures from earlier parts", () => {
  const parts: MarkablePart[] = [
    { id: "a", boxes: [{ id: "x", answer: { type: "number", value: 75 } }], rule: { kind: "all", marks: 1 } },
    { id: "b", boxes: [{ id: "j", answer: { ...journal, entries: journal.entries.map((e) => (e.id === "a" ? { ...e, own: { dr: { terms: [{ ref: "a/x" }] } } } : e.id === "b" ? { ...e, own: { cr: { terms: [{ ref: "a/x" }] } } } : e)) } }], rule: { kind: "layout", box: "j", marks: 4 } },
    {
      id: "c",
      boxes: [{ id: "s", answer: { ...statement, entries: statement.entries.map((e) => (e.id === "prov" ? { ...e, values: { a: 90 }, own: { a: { terms: [{ ref: "b/j#c", column: "dr" }] } } } : e.id === "pfy" ? { ...e, values: { a: 160 } } : e)) } }],
      rule: { kind: "layout", box: "s", marks: 7 }
    },
    { id: "d", boxes: [{ id: "n", answer: { type: "number", value: 160 }, ft: { kind: "expression", value: "p", inputs: { p: "c/s#pfy" } } }], rule: { kind: "all", marks: 1 } }
  ];
  const good = Object.fromEntries(parts.flatMap((p) => p.boxes.map((b) => [`${p.id}/${b.id}`, canonicalAnswer(b.answer)])));

  it("is a valid question, all right", () => {
    expect(validateQuestion(parts)).toEqual([]);
    expect(markQuestion(parts, good)).toMatchObject({ awarded: 13, available: 13 });
  });
  it("follows a number, a layout entry, and a layout into a number", () => {
    const j = { ...(good["b/j"] as Record<string, string>), "one.0.dr": "80", "one.1.cr": "80", "two.0.dr": "100" };
    const s = { ...(good["c/s"] as Record<string, string>), "exp.1.a": "100", "pfy.a": "150" };
    const r = markQuestion(parts, { "a/x": "80", "b/j": j, "c/s": s, "d/n": "150" });
    expect(r.parts.map((p) => p.awarded)).toEqual([0, 3, 7, 1]);
    expect(r.parts[3].boxes[0].followThrough).toBe(true);
  });
  it("gives none when the earlier part is blank or unreadable", () => {
    const j = { ...(good["b/j"] as Record<string, string>), "one.0.dr": "80", "one.1.cr": "80" };
    expect(markQuestion(parts, { "b/j": j }).parts[1].awarded).toBe(2);
    expect(markQuestion(parts, { "a/x": "eighty", "b/j": j }).parts[1].awarded).toBe(2);
    const s = { ...(good["c/s"] as Record<string, string>), "exp.1.a": "100" };
    expect(markQuestion(parts, { "b/j": "x", "c/s": s, "d/n": "1" }).parts.slice(2).map((p) => p.awarded)).toEqual([6, 0]);
    expect(markQuestion(parts, { "d/n": "150" }).awarded).toBe(0);
  });
  it("refuses references to boxes that aren't earlier, or that don't fit", () => {
    const bad = (ref: string) => validateQuestion([{ ...parts[1], id: "a", boxes: [{ id: "j", answer: { ...journal, entries: journal.entries.map((e) => (e.id === "a" ? { ...e, own: { dr: { terms: [{ ref }] } } } : e)) } }] }]);
    expect(bad("b/x")[0]).toMatch(/isn't an earlier number/);
    expect(bad("b/x#y")[0]).toMatch(/isn't an earlier number/);
    const off = structuredClone(parts);
    off[0].boxes[0].answer = { type: "number", value: 70 };
    expect(validateQuestion(off).join()).toMatch(/gives 70 from the earlier answers, not 75/);
    const ft = structuredClone(parts);
    ft[3].boxes[0].ft = { kind: "expression", value: "p", inputs: { p: "c/s#nope" } };
    expect(validateQuestion(ft).join()).toMatch(/isn't an entry of a layout/);
  });
  it("checks the layout rule itself", () => {
    const errors = (rule: MarkablePart["rule"], boxes = parts[1].boxes) => validateQuestion([parts[0], { id: "b", boxes, rule }]).join();
    expect(errors({ kind: "layout", box: "z", marks: 4 })).toMatch(/doesn't exist/);
    expect(errors({ kind: "layout", box: "j", marks: 5 })).toMatch(/add up to 4/);
    expect(errors({ kind: "layout", box: "x", marks: 1 }, parts[0].boxes)).toMatch(/isn't an accounting layout/);
    expect(errors({ kind: "layout", box: "j", marks: 4 }, [...parts[1].boxes, { id: "k", answer: { type: "number", value: 1 } }])).toMatch(/exactly one box/);
  });
});

describe("validating a layout", () => {
  const broken = (change: (s: LayoutSpec) => void) => {
    const spec = structuredClone(account);
    change(spec);
    return validateSpec(spec).join("; ");
  };
  it.each<[string, (s: LayoutSpec) => void, RegExp]>([
    ["section id twice", (s) => (s.form.sections[1].id = "dr"), /dr is used twice/],
    ["entry id twice", (s) => (s.entries[1].id = "ret"), /entry id ret is used twice/],
    ["mark id twice", (s) => (s.marks[1].id = "m1"), /mark id m1 is used twice/],
    ["unknown section column", (s) => (s.form.sections[0].columns = ["z"]), /unknown column z/],
    ["too few rows", (s) => (s.form.sections[0].rows = 2), /2 rows for 4 entries/],
    ["no rows", (s) => delete s.form.sections[0].rows, /0 rows for 4/],
    ["line with nothing", (s) => (s.form.sections[0].lines = [{ id: "l", label: "L" }]), /line l needs either/],
    ["unknown section", (s) => (s.entries[0].section = "zz"), /unknown section zz/],
    ["line of another section", (s) => (s.form.sections[1].lines = [{ id: "ret", label: "R" }]), /line of another section/],
    ["no figure", (s) => (s.entries[0].values = {}), /has no figure/],
    ["column not there", (s) => (s.entries[0].values = { b: 1 }), /column b/],
    ["own without value", (s) => (s.entries[3].own = { b: { terms: [{ ref: "ret" }] } }), /own figure for b/],
    ["date without dates", (s) => delete s.form.dates, /no date column/],
    ["entry without marks", (s) => (s.marks = s.marks.slice(1, 5)), /buy earns no marks/],
    ["follows unknown", (s) => (s.entries[6].own = { a: { terms: [{ ref: "zz" }, { ref: "#yy" }] } }), /unknown zz.*unknown #yy/],
    ["follows itself", (s) => (s.entries[6].own = { a: { terms: [{ ref: "bd" }] } }), /follows itself/],
    ["bad marks", (s) => (s.marks[0].marks = 0), /positive whole number/],
    ["bad own marks", (s) => (s.marks[0].ownMarks = 2), /between 0 and 1/],
    ["mark for unknown entry", (s) => s.marks[0].entries.push("zz"), /unknown entry zz/],
    ["dates mark without a date", (s) => delete s.entries[0].date, /an entry has none/],
    ["own rule that doesn't give the answer", (s) => (s.entries[3].values.a = 1000), /gives 1100, not 1000/],
    ["two entries alike", (s) => Object.assign(s.entries[2], { label: "Bank", values: { a: 855 } }), /are the same/]
  ])("%s", (_, change, message) => expect(broken(change)).toMatch(message));

  it("has words for every note", () => {
    const kinds: LayoutNote[] = [
      { kind: "old-term", term: "Inventory" },
      ...(["details", "no-details", "method", "amount", "no-amount", "unreadable", "column", "sign", "date", "both-sides", "repeated", "conflict", "includes-extra", "two-accounts", "wrong-side", "wrong-place", "extra"] as const).map((kind) => ({ kind }))
    ];
    expect(new Set(kinds.map(layoutNoteText)).size).toBe(kinds.length);
  });
});
