// Builders for accounting layouts (M-25): ledger accounts, journals and statements. Each works out its own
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
  carry?: { on: string; next: string; cdMarks?: number; bdMarks?: number };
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
  if (o.close) {
    const { side, ...rest } = o.close;
    const other = side === "dr" ? "cr" : "dr";
    const amount = cents(side === "dr" ? sum(cr) - sum(dr) : sum(dr) - sum(cr));
    const key = rest.id ?? "close";
    // what is already carried down on either side stays in the sum
    (side === "dr" ? dr : cr).push({ ...rest, id: key, amount, own: { terms: [{ ref: `#${other}` }, { ref: `#${side}`, times: -1, but: [key] }] } });
  }
  if (o.carry) {
    const { amount, side } = closing(dr, cr);
    if (amount === 0) throw new Error(`${o.title} has no balance to carry down`);
    const small = side === "dr" ? "cr" : "dr";
    (small === "dr" ? dr : cr).push({ id: "cd", label: "Balance c/d", amount, date: o.carry.on, marks: o.carry.cdMarks ?? 1, own: { terms: [{ ref: `#${side}` }, { ref: `#${small}`, times: -1, but: ["cd"] }] } });
  }
  dr.forEach((item, i) => add("dr", "dr", item, item.id ?? `d${i + 1}`));
  cr.forEach((item, i) => add("cr", "cr", item, item.id ?? `c${i + 1}`));
  if (o.carry) {
    const { amount, side } = closing(o.dr, o.cr);
    add(`${side}2`, side, { label: "Balance b/d", amount, date: o.carry.next, marks: o.carry.bdMarks ?? 1, own: { terms: [{ ref: "cd" }] } }, "bd");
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

function layoutPart(id: string, stem: string, form: LayoutForm, entries: LayoutEntry[], marks: LayoutMark[], markScheme: string[], explanation: string): QuestionPart {
  return {
    id,
    label: "",
    stem,
    boxes: [{ id: "l", answer: { type: "layout", form, entries, marks } }],
    rule: { kind: "layout", box: "l", marks: marks.reduce((t, m) => t + m.marks, 0) },
    markScheme,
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
        ...(line.minus ? { minus: true } : {}), ...(line.signed ? { signed: true } : {})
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
