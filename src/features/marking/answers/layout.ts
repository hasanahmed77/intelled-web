import { currentTerm, isPaymentMethod, labelMatches, normalizeLabel } from "@/features/marking/answers/labels";
import { parseNumber } from "@/features/marking/answers/number";
import type { AnswerInput, AnswerSpec, CheckResult, LayoutEntry, LayoutForm, LayoutMark, LayoutNote, LayoutOwn, LayoutRowResult, LayoutSection, LayoutSpec } from "@/features/marking/types";

/**
 * Accounting layouts (M-26): ledger accounts, journals, cash books and statements, marked entry by
 * entry as Pearson does. Pure.
 *
 * Input keys: a printed line's figure is "<line>.<column>"; a blank row i of a section is
 * "<section>.<i>.<column>", with ".d" for its details and ".t" for its date.
 */

type Context = { specs: Map<string, AnswerSpec>; responses: Record<string, AnswerInput | undefined> };

/** An amount: 3500, 3,500, 3 500, 1,20,000, $3 500.00; (250) or −250 for a negative; "-" for nil. Null if it can't be read. */
export function parseMoney(raw: string): number | null {
  let s = raw.normalize("NFKC").trim().replace(/[−–—]/g, "-").replace(/[$£€৳]/g, "").trim();
  if (s === "-" || /^nil$/i.test(s)) return 0;
  let negative = false;
  const bracketed = /^\((.*)\)$/.exec(s);
  if (bracketed) {
    negative = true;
    s = bracketed[1].trim();
  } else if (s.startsWith("-")) {
    negative = true;
    s = s.slice(1).trim();
  }
  if (!/^(\d+|\d{1,3}([ ,]\d{2,3})*[ ,]\d{3})(\.\d+)?$/.test(s)) return null;
  const value = Number(s.replace(/[ ,]/g, ""));
  return negative ? -value : value;
}

/** 3500 → "3,500"; −250 → "(250)"; cents only when there are any. */
export function formatMoney(value: number): string {
  const abs = Math.abs(value);
  const text = abs.toLocaleString("en-US", Number.isInteger(abs) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value < 0 ? `(${text})` : text;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Whether a written date is `iso` ("2026-03-31"). The year may be left out; in a one-month account so may the month. */
export function dateMatches(raw: string, iso: string, dayAlone: boolean): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  const s = raw.normalize("NFKC").toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").trim();
  const y = (text: string) => (text.length === 2 ? 2000 + Number(text) : Number(text));
  const slashes = /^(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(\d{4}|\d{2}))?$/.exec(s);
  if (slashes) return Number(slashes[1]) === day && Number(slashes[2]) === month && (!slashes[3] || y(slashes[3]) === year);
  const word = /[a-z]+/.exec(s);
  const numbers = (s.match(/\d+/g) ?? []).map(String);
  if (!word) return dayAlone && numbers.length === 1 && Number(numbers[0]) === day;
  const name = word[0];
  if (name.length < 3 || MONTHS.findIndex((m) => name.startsWith(m)) + 1 !== month) return false;
  const years = numbers.filter((n) => n.length === 4);
  const days = numbers.filter((n) => n.length <= 2);
  // "31 Mar 26": the second short number is the year
  if (days.length === 2 && years.length === 0) years.push(days.pop() as string);
  return days.length === 1 && Number(days[0]) === day && years.length <= 1 && (years.length === 0 || y(years[0]) === year);
}

type Row = {
  key: string;
  section: string;
  /** Set for a printed line. */
  line?: string;
  details: string;
  date: string;
  amounts: Record<string, number | null>;
};

const columnsOf = (form: LayoutForm, section: LayoutSection) => section.columns ?? form.columns.map((c) => c.id);

/** The rows a student filled in, in reading order. Keys that aren't part of the form are ignored. */
function readRows(form: LayoutForm, input: Record<string, string>): Row[] {
  const rows: Row[] = [];
  for (const section of form.sections) {
    const columns = columnsOf(form, section);
    const read = (key: string, line?: string): void => {
      const cell = (name: string) => (typeof input[`${key}.${name}`] === "string" ? input[`${key}.${name}`].trim() : "");
      const amounts: Record<string, number | null> = {};
      for (const c of columns) if (cell(c)) amounts[c] = parseMoney(cell(c));
      const row = { key, section: section.id, details: cell("d"), date: cell("t"), amounts, ...(line ? { line } : {}) };
      if (row.details || row.date || Object.keys(amounts).length) rows.push(row);
    };
    for (const line of section.lines ?? []) if (!line.given) read(line.id, line.id);
    for (let i = 0; i < (section.rows ?? 0); i += 1) read(`${section.id}.${i}`);
  }
  return rows;
}

const TOLERANCE = 0.005;
const same = (a: number, b: number, tolerance = TOLERANCE) => Math.abs(a - b) < tolerance;

/** An entry's figure against what's written: the sign matters only when the entry says so. */
const equalFigure = (entry: LayoutEntry, given: number, expected: number, tolerance?: number) =>
  entry.signed ? same(given, expected, tolerance) : same(Math.abs(given), Math.abs(expected), tolerance);

/**
 * An entry's figure against the student's own one. An unsigned entry says which side or section the
 * figure is on, so an own figure that comes out below nought belongs somewhere else: a balance on
 * the other side, a loss where a profit is written.
 */
const equalOwn = (entry: LayoutEntry, given: number, value: number, tolerance?: number) =>
  (entry.signed || value >= 0) && equalFigure(entry, given, value, tolerance);

/** Every figure right, in its own column, with nothing in the others (a nil there is fine). */
function figuresRight(entry: LayoutEntry, row: Row, expected: (column: string) => number | null = (c) => entry.values[c], tolerance?: number, equal = equalFigure): boolean {
  for (const [c, given] of Object.entries(row.amounts)) if (!(c in entry.values) && given !== 0) return false;
  return Object.keys(entry.values).every((c) => {
    const want = expected(c);
    const given = row.amounts[c];
    if (want === null) return false;
    if (given === undefined) return want === 0;
    return given !== null && equal(entry, given, want, tolerance);
  });
}

/** The same figures in the same columns. */
const sameAmounts = (a: Row, b: Row) => {
  const columns = Object.keys(a.amounts);
  return columns.length > 0 && columns.length === Object.keys(b.amounts).length && columns.every((c) => typeof a.amounts[c] === "number" && typeof b.amounts[c] === "number" && same(Math.abs(a.amounts[c] as number), Math.abs(b.amounts[c] as number)));
};

type Matched = { rowFor: Map<string, Row>; entryFor: Map<string, LayoutEntry> };

/** Pairs each entry with at most one row of its own section, best matches first, in any order. */
function matchRows(spec: LayoutSpec, rows: Row[]): Matched {
  const rowFor = new Map<string, Row>();
  const entryFor = new Map<string, LayoutEntry>();
  const pair = (entry: LayoutEntry, row: Row) => {
    rowFor.set(entry.id, row);
    entryFor.set(row.key, entry);
  };
  const dayAlone = spec.form.dates === "month";
  const candidates: Array<{ entry: LayoutEntry; row: Row; score: number }> = [];
  for (const entry of spec.entries) {
    for (const row of rows) {
      if (row.line) {
        if (row.line === entry.id) pair(entry, row);
        continue;
      }
      if (row.section !== entry.section) continue;
      const details = labelMatches(row.details, entry.label, entry.accept);
      const figures = figuresRight(entry, row);
      if (!details && !figures) continue;
      const date = entry.date !== undefined && dateMatches(row.date, entry.date, dayAlone);
      candidates.push({ entry, row, score: (details && figures ? 8 : details ? 4 : 2) + (date ? 1 : 0) });
    }
  }
  candidates.sort((a, b) => b.score - a.score); // stable: ties go in the order written
  for (const { entry, row } of candidates) if (!rowFor.has(entry.id) && !entryFor.has(row.key)) pair(entry, row);
  return { rowFor, entryFor };
}

/** What a row adds to its section's total: taken off when its entry is a deduction or it's written as a negative. */
function contribution(row: Row, entry: LayoutEntry | undefined, column: string): number {
  const amount = row.amounts[column] ?? 0;
  if (entry?.minus) return -Math.abs(amount);
  return entry && !entry.signed ? Math.abs(amount) : amount;
}

/**
 * `joined`: rows read as part of an earlier one, by key. `left`: amounts own figures leave out
 * ("<row>.<column>"), those of rows that don't belong.
 */
type Student = { spec: LayoutSpec; rows: Row[]; matched: Matched; joined: Map<string, string>; left: Set<string> };

const amountKey = (row: Row, column: string) => `${row.key}.${column}`;

/**
 * The amounts of rows that don't belong in their section, such as drawings among the expenses. A row that
 * has already cost an entry its mark isn't one of them, so totals may follow it: an entry of this layout on
 * the wrong side or in the wrong section, under an old name or none, on both sides, or given twice.
 */
function strayAmounts(spec: LayoutSpec, rows: Row[], matched: Matched): Set<string> {
  const sideOf = (id: string) => spec.form.sections.find((s) => s.id === id)?.side;
  const paidFor = (row: Row) =>
    spec.entries.some((e) => {
      const missing = !matched.rowFor.has(e.id);
      if (!row.details) return missing && e.section === row.section;
      const named = labelMatches(row.details, e.label, e.accept);
      if (missing) return named || labelMatches(currentTerm(row.details) ?? "", e.label, e.accept);
      if (!named) return false;
      if (e.section === row.section) return true;
      const [here, there] = [sideOf(row.section), sideOf(e.section)];
      return here !== undefined && there !== undefined && here !== there && figuresRight(e, row);
    });
  return new Set(rows.filter((r) => !matched.entryFor.has(r.key) && !paidFor(r)).flatMap((r) => Object.keys(r.amounts).map((c) => amountKey(r, c))));
}

function sectionTotal(student: Student, id: string, column: string, but: string[]): number | null {
  const { spec, rows, matched } = student;
  const section = spec.form.sections.find((s) => s.id === id);
  let total = 0;
  for (const line of section?.lines ?? []) total += line.given?.[column] ?? 0;
  const own = rows.filter((r) => r.section === id && !student.left.has(amountKey(r, column)) && !but.includes(matched.entryFor.get(r.key)?.id ?? ""));
  for (const row of own) {
    if (row.amounts[column] === null) return null; // unreadable
    total += contribution(row, matched.entryFor.get(row.key), column);
  }
  // an own figure needs figures to follow from: at least half of what the section should hold
  const expected = spec.entries.filter((e) => e.section === id && !but.includes(e.id) && column in e.values).length;
  const filled = own.filter((r) => r.amounts[column] !== undefined).length;
  return filled * 2 >= expected ? total : null;
}

/**
 * One entry written on two rows, a column on each ("Balance c/d" for cash, then for bank), is the same
 * answer as one row. Rows that are already right on their own are left alone.
 */
function joinRows(spec: LayoutSpec, rows: Row[]): { rows: Row[]; joined: Map<string, string> } {
  const joined = new Map<string, string>();
  const out: Row[] = [];
  const entriesFor = (row: Row) => spec.entries.filter((e) => e.section === row.section && labelMatches(row.details, e.label, e.accept));
  const alone = (row: Row) => !row.line && row.details && entriesFor(row).length > 0 && !entriesFor(row).some((e) => figuresRight(e, row));
  for (const row of rows) {
    const first = alone(row)
      ? out.find(
          (r) =>
            r.section === row.section && alone(r) && normalizeLabel(r.details) === normalizeLabel(row.details) && (!r.date || !row.date || r.date === row.date) &&
            Object.keys(row.amounts).every((c) => !(c in r.amounts)) &&
            entriesFor(r).some((e) => [...Object.keys(r.amounts), ...Object.keys(row.amounts)].every((c) => c in e.values))
        )
      : undefined;
    if (first) {
      Object.assign(first.amounts, row.amounts);
      first.date ||= row.date;
      joined.set(row.key, first.key);
    } else out.push(row);
  }
  return { rows: out, joined };
}

function readStudent(spec: LayoutSpec, input: Record<string, string>): Student {
  const { rows, joined } = joinRows(spec, readRows(spec.form, input));
  const matched = matchRows(spec, rows);
  return { spec, rows, matched, joined, left: strayAmounts(spec, rows, matched) };
}

const isNamed = (input: AnswerInput | undefined): input is Record<string, string> => typeof input === "object" && !Array.isArray(input);

/** The student's own figure for one entry, or null if they gave none that can be read. */
function entryFigure(student: Student, id: string, column: string): number | null {
  const entry = student.spec.entries.find((e) => e.id === id);
  const row = student.matched.rowFor.get(id);
  const amount = row?.amounts[column];
  if (!entry || !row || amount === undefined || amount === null) return null;
  return entry.signed ? amount : Math.abs(amount);
}

/** A figure in another box, "part/box" (a number) or "part/box#entry" (a layout). */
function figureElsewhere(ref: string, column: string, ctx: Context | undefined): number | null {
  const [box, entry] = ref.split("#");
  const spec = ctx?.specs.get(box);
  const input = ctx?.responses[box];
  if (!spec || input === undefined) return null;
  if (entry === undefined) return typeof input === "string" ? (parseNumber(input)?.value ?? parseMoney(input)) : null;
  if (spec.type !== "layout" || !isNamed(input)) return null;
  return entryFigure(readStudent(spec, input), entry, column);
}

/** The value an own-figure rule gives for this student, or null when what it's built from is missing. */
function ownValue(own: LayoutOwn, column: string, student: Student, ctx: Context | undefined): number | null {
  let total = own.plus ?? 0;
  for (const term of own.terms) {
    const col = term.column ?? column;
    const value = term.ref.startsWith("#")
      ? sectionTotal(student, term.ref.slice(1), col, term.but ?? [])
      : term.ref.includes("/")
        ? figureElsewhere(term.ref, col, ctx)
        : entryFigure(student, term.ref, col);
    if (value === null) return null;
    total += (term.times ?? 1) * value;
  }
  return total;
}

/** Whole-number sums follow exactly; a percentage may be rounded either way. */
const ownTolerance = (own: LayoutOwn | undefined) => (own?.terms.every((t) => Number.isInteger(t.times ?? 1)) ? TOLERANCE : 1);

/** `cells`: each column's figure on its own. `includesExtra`: the own figure adds in a row that doesn't belong. */
type EntryState = { details: boolean; figure: boolean; own: boolean; date: boolean; bothSides: boolean; repeated: boolean; conflict: Set<string>; includesExtra: boolean; rival: boolean; cells: Record<string, "right" | "own" | "wrong"> };

const total = (marks: LayoutMark[]) => marks.reduce((sum, m) => sum + m.marks, 0);
export const layoutMarks = (spec: LayoutSpec): number => total(spec.marks);

export function checkLayout(spec: LayoutSpec, input: Record<string, string>, ctx?: Context): CheckResult {
  const student = readStudent(spec, input);
  const { rows, matched } = student;
  if (rows.length === 0) {
    const regions = Object.fromEntries(spec.entries.map((e) => [e.id, false]));
    return { correct: false, reason: "empty", regions, score: 0, layout: { rows: {}, marks: Object.fromEntries(spec.marks.map((m) => [m.id, 0])) } };
  }
  const dayAlone = spec.form.dates === "month";
  const sideOf = (section: string) => spec.form.sections.find((s) => s.id === section)?.side;
  const extras = rows.filter((r) => !matched.entryFor.has(r.key));

  // An own figure that adds in a row that doesn't belong earns nothing. That row is then paid for, so later
  // totals may follow it: one mistake costs one mark. Only a total that carries a mark can pay.
  const charged = new Set<string>();
  const carriesMark = (id: string, column: string) => spec.marks.some((m) => m.entries.includes(id) && (m.on ?? "figures") === "figures" && (!m.columns || m.columns.includes(column)));

  const state = new Map<string, EntryState>();
  for (const entry of spec.entries) {
    const row = matched.rowFor.get(entry.id);
    if (!row) {
      state.set(entry.id, { details: false, figure: false, own: false, date: false, bothSides: false, repeated: false, conflict: new Set(), includesExtra: false, rival: false, cells: {} });
      continue;
    }
    const details = row.line !== undefined || labelMatches(row.details, entry.label, entry.accept);
    const figure = figuresRight(entry, row);
    const allowed: Student = { ...student, left: new Set([...student.left].filter((k) => !charged.has(k))) };
    const everything: Student = { ...student, left: new Set() };
    const follows = (from: Student) =>
      entry.own !== undefined &&
      figuresRight(
        entry,
        row,
        (c) => {
          const rule = entry.own?.[c];
          return rule ? ownValue(rule, c, from, ctx) : entry.values[c];
        },
        Math.max(...Object.values(entry.own).map(ownTolerance)),
        equalOwn
      );
    const cellFollows = (c: string, given: number, from: Student) => {
      const rule = entry.own?.[c];
      const value = rule ? ownValue(rule, c, from, ctx) : null;
      return value !== null && equalOwn(entry, given, value, ownTolerance(rule));
    };
    const own = !figure && (follows(student) || follows(allowed));
    const stray = Object.entries(row.amounts).some(([c, given]) => !(c in entry.values) && given !== 0);
    const cells = Object.fromEntries(
      Object.keys(entry.values).map((c) => {
        const given = row.amounts[c];
        if (stray || given === undefined || given === null) return [c, "wrong" as const];
        if (equalFigure(entry, given, entry.values[c])) return [c, "right" as const];
        return [c, cellFollows(c, given, student) || cellFollows(c, given, allowed) ? ("own" as const) : ("wrong" as const)];
      })
    );
    let includesExtra = false;
    for (const c of Object.keys(entry.values)) {
      const given = row.amounts[c];
      if (cells[c] !== "wrong" || stray || typeof given !== "number" || !cellFollows(c, given, everything)) continue;
      includesExtra = true;
      if (!details || !carriesMark(entry.id, c)) continue;
      for (const term of entry.own?.[c]?.terms ?? []) {
        for (const r of rows) if (term.ref === `#${r.section}`) charged.add(amountKey(r, term.column ?? c));
      }
    }
    // the same item on the debit and the credit side: neither is an answer
    const side = sideOf(entry.section);
    const bothSides =
      side !== undefined &&
      extras.some((x) => sideOf(x.section) !== undefined && sideOf(x.section) !== side && labelMatches(x.details, entry.label, entry.accept) && figuresRight(entry, x));
    // the same item twice on one side: the account now holds a figure that isn't there, so it isn't an answer either
    const repeated = extras.some((x) => x.section === entry.section && labelMatches(x.details, entry.label, entry.accept) && sameAmounts(x, row));
    const date = entry.date === undefined || dateMatches(row.date, entry.date, dayAlone);
    state.set(entry.id, { details, figure, own, date, bothSides, repeated, conflict: new Set(), includesExtra, rival: false, cells });
  }
  const guesses = markConflicts(spec, extras, matched, state);
  markRivals(spec, extras.filter((x) => Object.keys(x.amounts).some((c) => student.left.has(amountKey(x, c)) && !charged.has(amountKey(x, c)))), matched, state);

  const marks: Record<string, number> = {};
  for (const mark of spec.marks) {
    const states = mark.entries.map((id) => state.get(id) as EntryState);
    let usedOwn = false;
    const earned = states.every((s) => {
      if (s.bothSides) return false;
      // a repeat or a second amount costs the entry's own mark, not the dates mark too
      if (mark.on === "dates") return s.date && (s.details || s.figure);
      if (s.repeated || s.rival) return false;
      if (mark.on === "details") return s.details;
      if (mark.columns?.every((c) => !s.conflict.has(c)) === false || (!mark.columns && s.conflict.size)) return false;
      if (mark.columns) {
        const cells = mark.columns.map((c) => s.cells[c]);
        if (cells.includes("own")) usedOwn = true;
        return s.details && cells.every((c) => c === "right" || c === "own");
      }
      if (!s.figure && !s.own) return false;
      if (!s.figure) usedOwn = true;
      return mark.on === "figures" || s.details;
    });
    marks[mark.id] = earned ? (usedOwn ? (mark.ownMarks ?? mark.marks) : mark.marks) : 0;
  }

  const results: Record<string, LayoutRowResult> = {};
  const repeats = (row: Row) => spec.entries.some((e) => state.get(e.id)?.repeated && e.section === row.section && labelMatches(row.details, e.label, e.accept) && sameAmounts(row, matched.rowFor.get(e.id) as Row));
  for (const row of rows) {
    const entry = matched.entryFor.get(row.key);
    results[row.key] = entry ? judgeRow(entry, row, state.get(entry.id) as EntryState) : { ok: false, note: repeats(row) ? { kind: "repeated" } : guesses.has(row.key) ? { kind: "conflict" } : extraNote(spec, row, matched) };
  }
  for (const [key, first] of student.joined) results[key] = results[first];
  const regions = Object.fromEntries(
    spec.entries.map((e) => {
      const s = state.get(e.id) as EntryState;
      return [e.id, s.details && (s.figure || s.own) && !s.bothSides && !s.repeated && !s.rival && !s.conflict.size];
    })
  );
  const score = Object.values(marks).reduce((a, b) => a + b, 0);
  const detail = { regions, score, layout: { rows: results, marks } };
  // a stray row that isn't added in costs nothing, but the layout isn't right while it's there; words alone (a journal narrative) are fine
  const clean = rows.every((row) => results[row.key].ok || (!matched.entryFor.has(row.key) && Object.keys(row.amounts).length === 0));
  return score === layoutMarks(spec) && clean ? { correct: true, ...detail } : { correct: false, reason: "wrong", ...detail };
}

/**
 * A second amount for an entry that already has its row ("Bank 800" and "Bank 900" where there is one
 * Bank) is a guess, so the entry earns nothing. Returns the keys of those rows. With several entries of
 * one name, each extra row costs one of them; an entry that is already wrong takes the blame first.
 */
function markConflicts(spec: LayoutSpec, extras: Row[], matched: Matched, state: Map<string, EntryState>): Set<string> {
  const guesses = new Set<string>();
  for (const x of extras) {
    const columns = Object.keys(x.amounts).filter((c) => typeof x.amounts[c] === "number" && x.amounts[c] !== 0);
    if (columns.length === 0) continue; // a name with no amount guesses nothing
    // every entry of this name has a row already, or this one would have been matched
    const named = spec.entries.flatMap((entry) => {
      const row = matched.rowFor.get(entry.id);
      const s = state.get(entry.id) as EntryState;
      return row && entry.section === x.section && s.details && labelMatches(x.details, entry.label, entry.accept) ? [{ entry, row, s }] : [];
    });
    if (named.length === 0 || named.some(({ row }) => sameAmounts(x, row))) continue; // an exact repeat is dealt with already
    const earning = ({ s }: (typeof named)[number]) => (s.figure || s.own || Object.values(s.cells).some((c) => c !== "wrong")) && !s.repeated && !s.conflict.size;
    const gap = ({ row }: (typeof named)[number]) => Math.min(...columns.map((c) => Math.abs((x.amounts[c] as number) - (row.amounts[c] ?? 0))));
    const blamed = named.find((n) => !n.s.conflict.size && !earning(n)) ?? named.filter(earning).sort((a, b) => gap(a) - gap(b))[0];
    guesses.add(x.key);
    if (!blamed) continue;
    // with a mark per column, only a guess in that column counts; an amount in a column the entry doesn't use counts against all of it
    const inside = columns.filter((c) => c in blamed.entry.values);
    for (const c of inside.length === columns.length ? inside : Object.keys(blamed.entry.values)) blamed.s.conflict.add(c);
  }
  return guesses;
}

/** "Total 500" under a journal entry names no account. */
const isTotal = (details: string) => /^(sub-?\s*)?totals?$/i.test(details.trim());

/**
 * An account that isn't in the answer, with the amount of a right entry on the same side ("Machinery 500"
 * beside "Purchases 500"), is a second guess at that entry, which earns nothing. `strays` are only rows that
 * don't belong and that no total has paid for, so an account of the answer is never taken for a guess.
 * Each costs one entry.
 */
function markRivals(spec: LayoutSpec, strays: Row[], matched: Matched, state: Map<string, EntryState>): void {
  for (const x of strays) {
    if (!x.details || isTotal(x.details)) continue;
    const rival = spec.entries.find((entry) => {
      const row = matched.rowFor.get(entry.id);
      const s = state.get(entry.id) as EntryState;
      return row && !row.line && entry.section === x.section && s.details && (s.figure || s.own) && !s.rival && !s.repeated && !s.conflict.size && sameAmounts(x, row);
    });
    if (rival) (state.get(rival.id) as EntryState).rival = true;
  }
}

function judgeRow(entry: LayoutEntry, row: Row, s: EntryState): LayoutRowResult {
  const about = { entry: entry.id };
  if (s.bothSides) return { ok: false, ...about, note: { kind: "both-sides" } };
  if (s.repeated) return { ok: false, ...about, note: { kind: "repeated" } };
  if (s.conflict.size && s.details) return { ok: false, ...about, note: { kind: "conflict" } };
  if (s.rival) return { ok: false, ...about, note: { kind: "two-accounts" } };
  if (!s.details) {
    const current = currentTerm(row.details);
    if (current && labelMatches(current, entry.label, entry.accept)) return { ok: false, ...about, note: { kind: "old-term", term: current } };
    return { ok: false, ...about, note: { kind: !row.details ? "no-details" : isPaymentMethod(row.details) ? "method" : "details" } };
  }
  if (!s.figure && !s.own) return { ok: false, ...about, note: { kind: s.includesExtra ? "includes-extra" : amountNote(entry, row) } };
  const date: { note?: LayoutNote } = s.date ? {} : { note: { kind: "date" } };
  return { ok: true, ...about, ...(s.own ? { own: true as const } : {}), ...date };
}

function amountNote(entry: LayoutEntry, row: Row): "no-amount" | "unreadable" | "column" | "sign" | "amount" {
  const given = Object.values(row.amounts);
  if (given.length === 0) return "no-amount";
  if (given.includes(null)) return "unreadable";
  const wanted = Object.values(entry.values).map(Math.abs).sort((a, b) => a - b);
  const amounts = (given as number[]).map(Math.abs).sort((a, b) => a - b);
  if (wanted.length === amounts.length && wanted.every((w, i) => same(w, amounts[i]))) {
    return Object.keys(entry.values).every((c) => c in row.amounts) && Object.keys(row.amounts).length === 1 ? "sign" : "column";
  }
  return "amount";
}

/** A row that matches nothing in its own section: on the wrong side, or not part of this layout. */
function extraNote(spec: LayoutSpec, row: Row, matched: Matched): LayoutNote {
  const elsewhere = spec.entries.find((e) => e.section !== row.section && !matched.rowFor.has(e.id) && labelMatches(row.details, e.label, e.accept));
  if (!elsewhere) {
    const term = currentTerm(row.details);
    return term && spec.entries.some((e) => labelMatches(term, e.label, e.accept)) ? { kind: "old-term", term } : { kind: "extra" };
  }
  const side = (id: string) => spec.form.sections.find((s) => s.id === id)?.side;
  const [from, to] = [side(row.section), side(elsewhere.section)];
  return { kind: from !== undefined && to !== undefined && from !== to ? "wrong-side" : "wrong-place" };
}

/** What a note tells the student. */
export function layoutNoteText(note: LayoutNote): string {
  switch (note.kind) {
    case "old-term":
      return `The current term is "${note.term}".`;
    case "method":
      return "Name the other account, not how it was paid or what happened.";
    case "no-details":
      return "The details are missing.";
    case "details":
      return "The figure is right, but these details aren't.";
    case "no-amount":
      return "The amount is missing.";
    case "unreadable":
      return "This amount couldn't be read.";
    case "column":
      return "The amount is in the wrong column.";
    case "sign":
      return "Check whether this is added or taken away.";
    case "amount":
      return "Check the amount.";
    case "date":
      return "Check the date.";
    case "both-sides":
      return "This is on both sides, so it can't be marked.";
    case "repeated":
      return "This is entered twice, so it can't be marked.";
    case "conflict":
      return "Two different amounts are given for this, so it can't be marked.";
    case "two-accounts":
      return "Another account is given with the same amount, so this can't be marked.";
    case "includes-extra":
      return "This adds in an item that doesn't belong here.";
    case "wrong-side":
      return "This belongs on the other side.";
    case "wrong-place":
      return "This belongs in another section.";
    case "extra":
      return "This doesn't belong here.";
  }
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formatDate = (iso: string): string => {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
};

/** The layout filled in correctly. */
export function canonicalLayout(spec: LayoutSpec): Record<string, string> {
  const out: Record<string, string> = {};
  const next = new Map<string, number>();
  const lines = new Set(spec.form.sections.flatMap((s) => (s.lines ?? []).map((l) => l.id)));
  for (const entry of spec.entries) {
    let key = entry.id;
    if (!lines.has(entry.id)) {
      const i = next.get(entry.section) ?? 0;
      next.set(entry.section, i + 1);
      key = `${entry.section}.${i}`;
      out[`${key}.d`] = entry.label;
      if (entry.date) out[`${key}.t`] = formatDate(entry.date);
    }
    for (const [c, value] of Object.entries(entry.values)) out[`${key}.${c}`] = formatMoney(entry.minus ? -Math.abs(value) : value);
  }
  return out;
}

/** Content problems: broken references, marks that don't add up, own-figure rules that don't give the answer back. */
export function validateLayout(spec: LayoutSpec): string[] {
  const problems: string[] = [];
  const { form, entries, marks } = spec;
  const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
  const lineIds = form.sections.flatMap((s) => (s.lines ?? []).map((l) => l.id));
  for (const id of duplicates([...form.sections.map((s) => s.id), ...lineIds])) problems.push(`section or line id ${id} is used twice`);
  for (const id of duplicates(entries.map((e) => e.id))) problems.push(`entry id ${id} is used twice`);
  for (const id of duplicates(marks.map((m) => m.id))) problems.push(`mark id ${id} is used twice`);
  const columnIds = form.columns.map((c) => c.id);

  for (const section of form.sections) {
    for (const c of section.columns ?? []) if (!columnIds.includes(c)) problems.push(`section ${section.id} uses unknown column ${c}`);
    const free = entries.filter((e) => e.section === section.id && !lineIds.includes(e.id));
    if (free.length > (section.rows ?? 0)) problems.push(`section ${section.id} has ${section.rows ?? 0} rows for ${free.length} entries`);
    // printed lines need a figure from the paper or an entry to mark them
    for (const line of section.lines ?? []) {
      if (line.given ? entries.some((e) => e.id === line.id) : !entries.some((e) => e.id === line.id)) problems.push(`line ${line.id} needs either a given figure or an entry`);
    }
  }
  for (const entry of entries) {
    const section = form.sections.find((s) => s.id === entry.section);
    if (!section) {
      problems.push(`entry ${entry.id} is in unknown section ${entry.section}`);
      continue;
    }
    if (lineIds.includes(entry.id) && !(section.lines ?? []).some((l) => l.id === entry.id)) problems.push(`entry ${entry.id} is a line of another section`);
    const columns = columnsOf(form, section);
    if (Object.keys(entry.values).length === 0) problems.push(`entry ${entry.id} has no figure`);
    for (const c of Object.keys(entry.values)) if (!columns.includes(c)) problems.push(`entry ${entry.id} uses column ${c}, which its section doesn't have`);
    for (const c of Object.keys(entry.own ?? {})) if (!(c in entry.values)) problems.push(`entry ${entry.id} has an own figure for ${c} but no value`);
    if (entry.date && !form.dates) problems.push(`entry ${entry.id} has a date but the form has no date column`);
    if (!marks.some((m) => m.entries.includes(entry.id))) problems.push(`entry ${entry.id} earns no marks`);
    for (const own of Object.values(entry.own ?? {})) {
      for (const term of own.terms) {
        const ref = term.ref.startsWith("#") ? term.ref.slice(1) : term.ref;
        if (term.ref.includes("/")) continue; // another box: checked with the question
        if (term.ref.startsWith("#") ? !form.sections.some((s) => s.id === ref) : !entries.some((e) => e.id === ref)) problems.push(`entry ${entry.id} follows unknown ${term.ref}`);
        if (ref === entry.id) problems.push(`entry ${entry.id} follows itself`);
      }
    }
  }
  for (const mark of marks) {
    if (!Number.isInteger(mark.marks) || mark.marks < 1) problems.push(`mark ${mark.id} must be a positive whole number`);
    if (mark.ownMarks !== undefined && !(mark.ownMarks >= 0 && mark.ownMarks <= mark.marks)) problems.push(`mark ${mark.id} own-figure marks must be between 0 and ${mark.marks}`);
    for (const id of mark.entries) if (!entries.some((e) => e.id === id)) problems.push(`mark ${mark.id} needs unknown entry ${id}`);
    for (const c of mark.columns ?? []) if (mark.on || mark.entries.some((id) => !(c in (entries.find((e) => e.id === id)?.values ?? {})))) problems.push(`mark ${mark.id} is for column ${c}, which its entries don't have`);
    if (mark.on === "dates" && mark.entries.some((id) => entries.find((e) => e.id === id)?.date === undefined)) problems.push(`mark ${mark.id} is for dates, but an entry has none`);
  }
  if (problems.length) return problems;

  // two entries a student can't tell apart would let one row earn the other's mark
  for (const [i, a] of entries.entries()) {
    for (const b of entries.slice(i + 1)) {
      if (a.section !== b.section || lineIds.includes(a.id) || a.date !== b.date) continue;
      if (labelMatches(a.label, b.label, b.accept) && JSON.stringify(a.values) === JSON.stringify(b.values)) problems.push(`entries ${a.id} and ${b.id} are the same`);
    }
  }
  const student = readStudent(spec, canonicalLayout(spec));
  for (const entry of entries) {
    for (const [c, own] of Object.entries(entry.own ?? {})) {
      if (own.terms.some((t) => t.ref.includes("/"))) continue;
      const value = ownValue(own, c, student, undefined);
      if (value === null || !equalOwn(entry, entry.values[c], value, ownTolerance(own))) problems.push(`entry ${entry.id}: its own-figure rule gives ${value}, not ${entry.values[c]}`);
    }
  }
  return problems;
}

/** Problems with own-figure rules that use other boxes, given the question so far and every correct answer. */
export function validateLayoutRefs(spec: LayoutSpec, ctx: Context): string[] {
  const problems: string[] = [];
  const student = readStudent(spec, canonicalLayout(spec));
  for (const entry of spec.entries) {
    for (const [c, own] of Object.entries(entry.own ?? {})) {
      if (!own.terms.some((t) => t.ref.includes("/"))) continue;
      const value = ownValue(own, c, student, ctx);
      if (value === null || !equalOwn(entry, entry.values[c], value, ownTolerance(own))) problems.push(`entry ${entry.id}: its own-figure rule gives ${value} from the earlier answers, not ${entry.values[c]}`);
    }
  }
  return problems;
}

/** The student's own figure for "part/box#entry" (the entry's first column), for follow-through in a number box. */
export function layoutFigure(ref: string, ctx: Context): number | null {
  const [box, id] = ref.split("#");
  const spec = ctx.specs.get(box);
  const entry = spec?.type === "layout" ? spec.entries.find((e) => e.id === id) : undefined;
  return entry ? figureElsewhere(ref, Object.keys(entry.values)[0], ctx) : null;
}
