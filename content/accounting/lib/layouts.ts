// Builders for accounting layouts (M-26): ledger accounts, journals and statements. Each works out its own
// balances, own-figure rules, marks and mark scheme, so a template only lists what happened.
import type { QuestionPart } from "@/features/content/template";
import type { LayoutColumn, LayoutEntry, LayoutForm, LayoutMark, LayoutOwn, LayoutSection } from "@/features/marking/types";
import { cents, day, figure } from "./common";

/** One entry on one side of an account. */
export type Item = {
  label: string;
  amount: number;
  date?: string;
  id?: string;
  accept?: string[];
  /** Marks for this entry (default 1); 0 only when `with` puts it in another entry's mark. */
  marks?: number;
  /** Shares one mark with the entry of this id (an opening balance and the balance carried down, say). */
  with?: string;
  own?: LayoutOwn;
};

type AccountOptions = {
  title: string;
  /** Names printed in the question, offered as suggestions. */
  names?: string[];
  dr: Item[];
  cr: Item[];
  /** Balance the account: the date it is carried down and brought down. */
  carry?: {
    on: string;
    next: string;
    cdMarks?: number;
    bdMarks?: number;
    /** Closing balances known from the question (an amount owing, a new provision), by the side they are brought down on. The account is then closed with `close`. */
    given?: Array<{ amount: number; side: "dr" | "cr"; accept?: string[] }>;
    /** A small known balance on the other side (customers who have paid too much), kept apart from the main one. */
    also?: { amount: number; side: "dr" | "cr" };
  };
  /** The entry that closes the account to the income statement, on whichever side is smaller. */
  close?: Omit<Item, "amount"> & { side: "dr" | "cr" };
  /** A date column. "month": the day alone is enough. */
  dates?: "any" | "month";
  /** One more mark for every date. */
  dateMark?: boolean;
};

const sum = (items: Array<{ amount: number }>) => cents(items.reduce((t, i) => t + i.amount, 0));
const SIDE = { dr: "debit", cr: "credit" } as const;

/** The closing balance of an account: its amount and the side it is brought down on. */
export function closing(dr: Item[], cr: Item[]): { amount: number; side: "dr" | "cr" } {
  const diff = cents(sum(dr) - sum(cr));
  return { amount: Math.abs(diff), side: diff >= 0 ? "dr" : "cr" };
}

const scheme = (label: string, values: string, marks: number, own: boolean, where = "") => `B${marks} ${label} ${values}${where}${own ? " (or own figure)" : ""}`;

/** A two-sided ledger account, balanced or closed. */
export function account(id: string, stem: string, o: AccountOptions, explanation: string): QuestionPart {
  const entries: LayoutEntry[] = [];
  const marks: LayoutMark[] = [];
  const lines: string[] = [];
  const shared: Array<[string, string]> = [];
  const add = (section: string, side: "dr" | "cr", item: Item, key: string) => {
    entries.push({
      id: key, section, label: item.label, values: { a: item.amount },
      ...(item.accept ? { accept: item.accept } : {}), ...(item.date && o.dates ? { date: item.date } : {}), ...(item.own ? { own: { a: item.own } } : {})
    });
    if (item.with) shared.push([key, item.with]);
    else {
      marks.push({ id: `m-${key}`, entries: [key], marks: item.marks ?? 1 });
      lines.push(scheme(item.label, figure(item.amount), item.marks ?? 1, item.own !== undefined, ` on the ${SIDE[side]} side`));
    }
  };
  const dr = [...o.dr];
  const cr = [...o.cr];
  const known = o.carry?.given ?? [];
  known.forEach((g, i) => (g.side === "dr" ? cr : dr).push({ id: `cd${i + 1}`, label: "Balance c/d", amount: g.amount, date: o.carry?.on, ...(g.accept ? { accept: g.accept } : {}) }));
  if (o.close) {
    const { side, ...rest } = o.close;
    const other = side === "dr" ? "cr" : "dr";
    const amount = cents(side === "dr" ? sum(cr) - sum(dr) : sum(dr) - sum(cr));
    const key = rest.id ?? "close";
    // what is already carried down on either side stays in the sum
    (side === "dr" ? dr : cr).push({ ...rest, id: key, amount, own: { terms: [{ ref: `#${other}` }, { ref: `#${side}`, times: -1, but: [key] }] } });
  }
  const also = o.carry?.also;
  if (o.carry && also) (also.side === "dr" ? cr : dr).push({ id: "cds", label: "Balance c/d", amount: also.amount, date: o.carry.on });
  const main = closing(dr, cr);
  if (o.carry && !known.length) {
    const { amount, side } = main;
    if (amount === 0) throw new Error(`${o.title} has no balance to carry down`);
    const small = side === "dr" ? "cr" : "dr";
    (small === "dr" ? dr : cr).push({ id: "cd", label: "Balance c/d", amount, date: o.carry.on, marks: o.carry.cdMarks ?? 1, own: { terms: [{ ref: `#${side}` }, { ref: `#${small}`, times: -1, but: ["cd"] }] } });
  }
  dr.forEach((item, i) => add("dr", "dr", item, item.id ?? `d${i + 1}`));
  cr.forEach((item, i) => add("cr", "cr", item, item.id ?? `c${i + 1}`));
  if (known.length && o.carry) {
    const { next, bdMarks } = o.carry;
    known.forEach((g, i) => entries.push({ id: `bd${i + 1}`, section: `${g.side}2`, label: "Balance b/d", values: { a: g.amount }, ...(g.accept ? { accept: g.accept } : {}), ...(o.dates ? { date: next } : {}), own: { a: { terms: [{ ref: `cd${i + 1}` }] } } }));
    marks.push({ id: "m-bd", entries: known.map((_, i) => `bd${i + 1}`), marks: bdMarks ?? 1 });
    lines.push(`B${bdMarks ?? 1} ${known.map((g) => `Balance b/d ${figure(g.amount)} on the ${SIDE[g.side]} side`).join(" and ")} (or own figure)`);
  } else if (o.carry) {
    const { amount, side } = main;
    add(`${side}2`, side, { label: "Balance b/d", amount, date: o.carry.next, marks: o.carry.bdMarks ?? 1, own: { terms: [{ ref: "cd" }] } }, "bd");
    if (also) add(`${also.side}2`, also.side, { label: "Balance b/d", amount: also.amount, date: o.carry.next, with: "bd", own: { terms: [{ ref: "cds" }] } }, "bds");
  }
  for (const [key, partner] of shared) {
    const mark = marks.find((m) => m.entries.includes(partner));
    if (!mark) throw new Error(`${o.title}: ${key} shares a mark with unknown ${partner}`);
    mark.entries.push(key);
    const [a, b] = [partner, key].map((k) => entries.find((e) => e.id === k) as LayoutEntry);
    const at = marks.indexOf(mark);
    lines[at] = `B${mark.marks} ${a.label} ${figure(a.values.a)} and ${b.label} ${figure(b.values.a)}, both right${a.own || b.own ? " (or own figure)" : ""}`;
  }
  if (o.dateMark) {
    marks.push({ id: "dates", entries: entries.filter((e) => e.date).map((e) => e.id), marks: 1, on: "dates" });
    lines.push("B1 every date right");
  }
  // both sides show the same number of rows, so the form says nothing about the answer
  const rows = Math.max(dr.length, cr.length) + 1;
  const form: LayoutForm = {
    title: o.title,
    columns: [{ id: "a", label: "$" }],
    ...(o.dates ? { dates: o.dates } : {}),
    sections: [
      { id: "dr", side: "debit", rows, total: true },
      { id: "cr", side: "credit", rows, total: true },
      ...(o.carry ? ([{ id: "dr2", side: "debit", rows: 1 }, { id: "cr2", side: "credit", rows: 1 }] as LayoutSection[]) : [])
    ],
    ...(o.names?.length ? { names: o.names } : {})
  };
  return layoutPart(id, stem, form, entries, marks, lines, explanation);
}

/** Said wherever a total adds up a section the student fills in. */
const NOT_BELONGING = "An own figure can't include an item that does not belong.";

function layoutPart(id: string, stem: string, form: LayoutForm, entries: LayoutEntry[], marks: LayoutMark[], markScheme: string[], explanation: string): QuestionPart {
  return {
    id,
    label: "",
    stem,
    boxes: [{ id: "l", answer: { type: "layout", form, entries, marks } }],
    rule: { kind: "layout", box: "l", marks: marks.reduce((t, m) => t + m.marks, 0) },
    markScheme: entries.some((e) => Object.values(e.own ?? {}).some((o) => o.terms.some((t) => t.ref.startsWith("#")))) ? [...markScheme, NOT_BELONGING] : markScheme,
    explanation
  };
}

export type JournalEntry = { title: string; dr: Item[]; cr: Item[] };

/** Journal entries, one section each: a mark for every row. Every entry must balance. */
export function journal(id: string, stem: string, list: JournalEntry[], explanation: string, options: { names?: string[]; dates?: "any"; spare?: number } = {}): QuestionPart {
  const entries: LayoutEntry[] = [];
  const marks: LayoutMark[] = [];
  const lines: string[] = [];
  const most = Math.max(...list.map((j) => j.dr.length + j.cr.length));
  const sections = list.map((j, n): LayoutSection => {
    if (sum(j.dr) !== sum(j.cr)) throw new Error(`journal "${j.title}" doesn't balance: ${sum(j.dr)} and ${sum(j.cr)}`);
    const section = `j${n + 1}`;
    for (const side of ["dr", "cr"] as const) {
      j[side].forEach((item, i) => {
        const key = item.id ?? `${section}${side}${i + 1}`;
        entries.push({
          id: key, section, label: item.label, values: { [side]: item.amount },
          ...(item.accept ? { accept: item.accept } : {}), ...(options.dates && item.date ? { date: item.date } : {}), ...(item.own ? { own: { [side]: item.own } } : {})
        });
        marks.push({ id: `m-${key}`, entries: [key], marks: item.marks ?? 1 });
        lines.push(scheme(item.label, figure(item.amount), item.marks ?? 1, item.own !== undefined, ` ${SIDE[side]}`));
      });
    }
    return { id: section, title: j.title, rows: most + (options.spare ?? 1) };
  });
  const form: LayoutForm = {
    title: "Journal",
    columns: [{ id: "dr", label: "Debit $" }, { id: "cr", label: "Credit $" }],
    detailsLabel: "Account",
    ...(options.dates ? { dates: options.dates } : {}),
    sections,
    ...(options.names?.length ? { names: options.names } : {})
  };
  return layoutPart(id, stem, form, entries, marks, lines, explanation);
}

/** One line of a statement or a table. */
export type Line = {
  id: string;
  /** Printed at the start of the line. Leave out for a row the student names. */
  print?: string;
  /** The entry's name in the mark scheme (default: what is printed). */
  label?: string;
  values: Record<string, number>;
  /** Printed with its figure: nothing to fill in. */
  given?: boolean;
  own?: Record<string, LayoutOwn>;
  accept?: string[];
  date?: string;
  minus?: boolean;
  signed?: boolean;
  marks?: number;
  /** Shares one mark with this line. */
  with?: string;
};
export type Block = { id: string; title?: string; lines: Line[]; columns?: string[]; spare?: number; total?: boolean };

/** Results that wrong figures can turn into a loss: an own figure then has to be written as one, in brackets. */
const CAN_BE_LOSS = /^(Gross profit|Total equity|Equity|Opening equity|Profit left to share|Share of profit|Bank)\b(?! overdraft)(?!.*liabilities)/;

/** A statement or table: blocks of printed lines and of rows the student names. */
export function statement(
  id: string,
  stem: string,
  o: { title: string; columns: LayoutColumn[]; blocks: Block[]; names?: string[]; dates?: "any" | "month"; dateMark?: boolean; detailsLabel?: string; negatives?: boolean },
  explanation: string
): QuestionPart {
  const entries: LayoutEntry[] = [];
  const marks: LayoutMark[] = [];
  const lines: string[] = [];
  const later: Array<[Line, string]> = [];
  const text = (values: Record<string, number>, signed?: boolean) =>
    Object.entries(values).map(([c, v]) => (o.columns.length > 1 ? `${figure(signed ? v : Math.abs(v))} (${o.columns.find((x) => x.id === c)?.label.replace(/ ?\$$/, "")})` : figure(signed ? v : Math.abs(v)))).join(", ");
  for (const block of o.blocks) {
    for (const line of block.lines) {
      if (line.given) continue;
      const label = line.label ?? line.print ?? "";
      entries.push({
        id: line.id, section: block.id, label, values: line.values,
        ...(line.accept ? { accept: line.accept } : {}), ...(line.date ? { date: line.date } : {}), ...(line.own ? { own: line.own } : {}),
        ...(line.minus ? { minus: true } : {}), ...(line.signed || (line.own && line.values.a !== undefined && CAN_BE_LOSS.test(line.print ?? line.label ?? "")) ? { signed: true } : {})
      });
      if (line.with) later.push([line, line.with]);
      else {
        marks.push({ id: `m-${line.id}`, entries: [line.id], marks: line.marks ?? 1 });
        lines.push(scheme(label, text(line.values, line.signed), line.marks ?? 1, line.own !== undefined));
      }
    }
  }
  for (const [line, partner] of later) {
    const at = marks.findIndex((m) => m.entries.includes(partner));
    if (at < 0) throw new Error(`${o.title}: ${line.id} shares a mark with unknown ${partner}`);
    marks[at].entries.push(line.id);
    lines[at] = `${lines[at]}, with ${line.label ?? line.print} ${text(line.values, line.signed)}${line.own ? " (or own figure)" : ""}`;
  }
  if (o.dateMark) {
    marks.push({ id: "dates", entries: entries.filter((e) => e.date).map((e) => e.id), marks: 1, on: "dates" });
    lines.push("B1 every date right");
  }
  const form: LayoutForm = {
    title: o.title,
    columns: o.columns,
    ...(o.dates ? { dates: o.dates } : {}),
    ...(o.detailsLabel ? { detailsLabel: o.detailsLabel } : {}),
    ...(o.negatives ? { negatives: true } : {}),
    sections: o.blocks.map((b): LayoutSection => {
      const printed = b.lines.filter((l) => l.print !== undefined);
      const free = b.lines.length - printed.length;
      return {
        id: b.id,
        ...(b.title ? { title: b.title } : {}),
        ...(b.columns ? { columns: b.columns } : {}),
        ...(printed.length ? { lines: printed.map((l) => ({ id: l.id, label: l.print as string, ...(l.given ? { given: l.values } : {}) })) } : {}),
        ...(free || b.spare ? { rows: free + (b.spare ?? 1) } : {}),
        ...(b.total ? { total: true } : {})
      };
    }),
    ...(o.names?.length ? { names: o.names } : {})
  };
  return layoutPart(id, stem, form, entries, marks, lines, explanation);
}

/** The sum of some lines or whole sections, as an own-figure rule: own("rev", "-cos", "#exp"). */
export const own = (...refs: string[]): LayoutOwn => ({ terms: refs.map((r) => (r.startsWith("-") ? { ref: r.slice(1), times: -1 } : { ref: r })) });

/** A dated transaction for a stem: "8 March: bought goods on credit". */
export const event = (date: string, text: string) => `${day(date, false)}: ${text}`;

/** One entry of a cash book: figures by column (disc, cash, bank). */
export type CashItem = { label: string; date: string; values: Partial<Record<"disc" | "cash" | "bank", number>>; accept?: string[] };

/**
 * A cash book with cash and bank columns, and discount columns if `discounts`. `open` is printed (an
 * overdraft as a negative bank figure); the balances are carried and brought down, a mark for each.
 */
export function cashBook(
  id: string,
  stem: string,
  o: { title: string; names?: string[]; discounts: boolean; open: { cash: number; bank: number; date: string }; dr: CashItem[]; cr: CashItem[]; carry: { on: string; next: string } },
  explanation: string
): QuestionPart {
  const columns: LayoutColumn[] = [...(o.discounts ? [{ id: "disc", label: "Discount $" }] : []), { id: "cash", label: "Cash $" }, { id: "bank", label: "Bank $" }];
  const { cash, bank } = cashBalances(o);
  const entries: LayoutEntry[] = [];
  const marks: LayoutMark[] = [];
  const lines: string[] = [];
  const name = { disc: "discount", cash: "cash", bank: "bank" };
  for (const side of ["dr", "cr"] as const) {
    o[side].forEach((item, i) => {
      const key = `${side}${i + 1}`;
      const values = item.values as Record<string, number>;
      entries.push({ id: key, section: side, label: item.label, date: item.date, values, ...(item.accept ? { accept: item.accept } : {}) });
      marks.push({ id: `m-${key}`, entries: [key], marks: 1 });
      lines.push(`B1 ${item.label} ${Object.entries(values).map(([c, v]) => `${figure(v)} (${name[c as keyof typeof name]})`).join(" and ")} on the ${SIDE[side]} side`);
    });
  }
  // the balance c/d goes on the smaller side: credit for money in hand, debit for an overdraft
  const parts = [
    { ids: ["cd", "bd"], columns: bank >= 0 ? ["cash", "bank"] : ["cash"], on: "cr" as const, down: "dr" as const },
    ...(bank < 0 ? [{ ids: ["cdo", "bdo"], columns: ["bank"], on: "dr" as const, down: "cr" as const }] : [])
  ];
  const value = (c: string) => Math.abs(c === "cash" ? cash : bank);
  for (const p of parts) {
    const [cd] = p.ids;
    entries.push({
      id: cd, section: p.on, label: "Balance c/d", date: o.carry.on, values: Object.fromEntries(p.columns.map((c) => [c, value(c)])),
      own: Object.fromEntries(p.columns.map((c) => [c, { terms: [{ ref: `#${p.down}` }, { ref: `#${p.on}`, times: -1, but: [cd] }] }]))
    });
    for (const c of p.columns) {
      marks.push({ id: `m-${cd}-${c}`, entries: [cd], marks: 1, columns: [c] });
      lines.push(`B1 Balance c/d ${figure(value(c))} (${c}) on the ${SIDE[p.on]} side (or own figure)`);
    }
  }
  for (const p of parts) {
    const [cd, bd] = p.ids;
    entries.push({
      id: bd, section: `${p.down}2`, label: "Balance b/d", date: o.carry.next, values: Object.fromEntries(p.columns.map((c) => [c, value(c)])),
      own: Object.fromEntries(p.columns.map((c) => [c, { terms: [{ ref: cd }] }]))
    });
  }
  marks.push({ id: "m-bd", entries: parts.map((p) => p.ids[1]), marks: 1 });
  lines.push(`B1 both balances brought down${bank < 0 ? ", the overdraft on the credit side" : " on the debit side"} (or own figures)`);
  marks.push({ id: "dates", entries: entries.map((e) => e.id), marks: 1, on: "dates" });
  lines.push("B1 every date right");
  const rows = Math.max(o.dr.length, o.cr.length) + 2;
  const down = ["cash", "bank"];
  const opening = (side: "dr" | "cr") => {
    const given: Record<string, number> = side === "dr" ? { cash: o.open.cash, ...(o.open.bank >= 0 ? { bank: o.open.bank } : {}) } : o.open.bank < 0 ? { bank: -o.open.bank } : {};
    return Object.keys(given).length ? { lines: [{ id: `open${side}`, label: `${day(o.open.date, false)}  Balance b/d`, given }] } : {};
  };
  const form: LayoutForm = {
    title: o.title,
    columns,
    dates: "month",
    sections: [
      { id: "dr", side: "debit", ...opening("dr"), rows, total: true },
      { id: "cr", side: "credit", ...opening("cr"), rows, total: true },
      { id: "dr2", side: "debit", columns: down, rows: 1 },
      { id: "cr2", side: "credit", columns: down, rows: 1 }
    ],
    ...(o.names?.length ? { names: o.names } : {})
  };
  return layoutPart(id, stem, form, entries, marks, lines, explanation);
}

/** The closing cash and bank balances of a cash book (a negative bank balance is an overdraft). */
export function cashBalances(o: { open: { cash: number; bank: number }; dr: CashItem[]; cr: CashItem[] }): { cash: number; bank: number } {
  const col = (items: CashItem[], c: "cash" | "bank") => items.reduce((t, i) => t + (i.values[c] ?? 0), 0);
  return { cash: cents(o.open.cash + col(o.dr, "cash") - col(o.cr, "cash")), bank: cents(o.open.bank + col(o.dr, "bank") - col(o.cr, "bank")) };
}
