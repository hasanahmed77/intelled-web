import { validateOptions } from "@/features/marking/answers/choice";
import {
  wrong,
  type CheckResult,
  type ListItem,
  type MatchSpec,
  type OrderSpec,
  type SelectSpec,
  type TickTableSpec
} from "@/features/marking/types";

/**
 * Tick tables, select-all, matching and ordering (M-14). Each is marked item by item
 * (a row, a statement, a link, a stage): `regions` holds each item's result, so the
 * `regions` mark rule gives a mark per item or Pearson's bands.
 */

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validateItems(items: readonly ListItem[], what: string, min: number): string[] {
  const problems: string[] = [];
  if (items.length < min) problems.push(`needs at least ${min} ${what}`);
  const ids = items.map((i) => i.id);
  if (new Set(ids).size !== ids.length) problems.push(`${what} ids must be different`);
  for (const item of items) {
    if (!ID.test(item.id)) problems.push(`${what} id "${item.id}" must be lowercase words joined by -`);
    if (!item.text.trim()) problems.push(`${what} ${item.id} needs text`);
  }
  return problems;
}

/** Ticked ids from "a,b" or ["a", "b"]: trimmed, blanks dropped. */
export function tickedIds(input: string | string[]): string[] {
  const list = typeof input === "string" ? input.split(",") : input;
  return [...new Set(list.map((s) => s.trim()).filter(Boolean))];
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

function itemResult(regions: Record<string, boolean>, anyGiven: boolean): CheckResult {
  if (Object.values(regions).every(Boolean)) return { correct: true, regions };
  return { ...wrong(anyGiven ? "wrong" : "empty"), regions };
}

// ---------- tick tables ----------

export function validateTickTable(spec: TickTableSpec): string[] {
  const problems = [...validateItems(spec.columns, "column", 2), ...validateItems(spec.rows, "row", 1)];
  const columns = spec.columns.map((c) => c.id);
  for (const row of spec.rows) {
    for (const tick of row.ticks) if (!columns.includes(tick)) problems.push(`row ${row.id} ticks ${tick}, which isn't a column`);
    if (spec.mode === "one" && row.ticks.length !== 1) problems.push(`row ${row.id} needs exactly one tick`);
  }
  return problems;
}

/**
 * Input: row id → the ticked column ids ("a,b"). "one" mode: a row is right with just the
 * right tick; two or more ticks score 0 (Pearson's "reject if more than one tick in a row").
 * "any" mode: a row is right when its ticks are exactly the right ones.
 */
export function checkTickTable(spec: TickTableSpec, input: Record<string, string>): CheckResult {
  const regions: Record<string, boolean> = {};
  let anyGiven = false;
  for (const row of spec.rows) {
    const ticked = tickedIds(input[row.id] ?? "");
    if (ticked.length) anyGiven = true;
    regions[row.id] = sameSet(ticked, row.ticks);
  }
  return itemResult(regions, anyGiven);
}

export function canonicalTickTable(spec: TickTableSpec): Record<string, string> {
  return Object.fromEntries(spec.rows.map((row) => [row.id, row.ticks.join(",")]));
}

// ---------- select all that apply ----------

export function validateSelect(spec: SelectSpec): string[] {
  const problems = validateOptions(spec.options, 2, 8);
  if (spec.answers.length === 0) problems.push("select needs at least one right option");
  if (new Set(spec.answers).size !== spec.answers.length) problems.push("select answers must be different");
  for (const a of spec.answers) if (!spec.options.some((o) => o.id === a)) problems.push(`the answer ${a} isn't one of the options`);
  return problems;
}

/**
 * Input: the ticked option ids. Each right option ticked is a region; every wrong tick
 * cancels one right one (Pearson: "deduct a mark for each extra tick"), so `score` is
 * right ticks − wrong ticks, never below 0. Correct only with exactly the right ticks.
 */
export function checkSelect(spec: SelectSpec, input: string | string[]): CheckResult {
  const ticked = tickedIds(input);
  if (ticked.length === 0) return { ...wrong("empty"), regions: Object.fromEntries(spec.answers.map((a) => [a, false])), score: 0 };
  if (ticked.some((id) => !spec.options.some((o) => o.id === id))) return wrong("unreadable");
  const regions = Object.fromEntries(spec.answers.map((a) => [a, ticked.includes(a)]));
  const right = spec.answers.filter((a) => ticked.includes(a)).length;
  const extra = ticked.length - right;
  const score = Math.max(0, right - extra);
  if (extra === 0 && right === spec.answers.length) return { correct: true, regions, score };
  return { ...wrong("wrong"), regions, score };
}

// ---------- matching ----------

export function validateMatch(spec: MatchSpec): string[] {
  const problems = [...validateItems(spec.left, "left item", 2), ...validateItems(spec.right, "right item", 2)];
  const right = spec.right.map((r) => r.id);
  for (const item of spec.left) {
    const link = spec.answer[item.id];
    if (link === undefined) problems.push(`left item ${item.id} has no match`);
    else if (!right.includes(link)) problems.push(`left item ${item.id} matches ${link}, which isn't a right item`);
  }
  for (const id of Object.keys(spec.answer)) if (!spec.left.some((l) => l.id === id)) problems.push(`a match is given for unknown left item ${id}`);
  return problems;
}

/** Input: left id → right id. A mark per right link. */
export function checkMatch(spec: MatchSpec, input: Record<string, string>): CheckResult {
  const regions: Record<string, boolean> = {};
  let anyGiven = false;
  for (const item of spec.left) {
    const given = (input[item.id] ?? "").trim();
    if (given) anyGiven = true;
    regions[item.id] = given === spec.answer[item.id];
  }
  return itemResult(regions, anyGiven);
}

// ---------- ordering ----------

export function validateOrder(spec: OrderSpec): string[] {
  const problems = validateItems(spec.items, "item", 2);
  const ids = spec.items.map((i) => i.id);
  if (!sameSet(spec.answer, ids) || new Set(spec.answer).size !== spec.answer.length) {
    problems.push("the order must list every item exactly once");
  }
  return problems;
}

/** Input: item id → its number, 1 to n. An item is right when it has its own position. */
export function checkOrder(spec: OrderSpec, input: Record<string, string>): CheckResult {
  const regions: Record<string, boolean> = {};
  let anyGiven = false;
  for (const item of spec.items) {
    const given = (input[item.id] ?? "").trim();
    if (given) anyGiven = true;
    regions[item.id] = /^\d+$/.test(given) && Number(given) === spec.answer.indexOf(item.id) + 1;
  }
  return itemResult(regions, anyGiven);
}

export function canonicalOrder(spec: OrderSpec): Record<string, string> {
  return Object.fromEntries(spec.answer.map((id, i) => [id, String(i + 1)]));
}
