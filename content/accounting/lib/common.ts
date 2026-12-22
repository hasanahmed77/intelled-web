// Shared helpers for O Level Accounting (4AC1) templates: money, dates, traders and the short part
// builders. The general builders (choices, tick tables, matching, written answers) are the Physics ones.
import { matchUp as matchPairs, tickOne as tickRows } from "../../physics/lib/parts";
import type { QuestionPart } from "@/features/content/template";
import type { NumberSpec, TextSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";

export { choice, written, type Pattern, type Point } from "../../physics/lib/common";
export { cap, explain, pickOne, slug } from "../../physics/lib/parts";
export { an, tied } from "../../ial-physics/lib/common";

/** Match each item on the left to one on the right. */
export const matchUp: typeof matchPairs = (...args) => {
  const part = matchPairs(...args);
  return { ...part, markScheme: part.markScheme.map((l) => l.replace(/\.: /, ": ")) };
};

/** One tick in each row, with a mark fewer for each row wrong. */
export const tickOne: typeof tickRows = (...args) => {
  const part = tickRows(...args);
  return { ...part, markScheme: part.markScheme.map((l) => l.replace(/ for 1 rows$/, " for 1 row")) };
};

/** "$1,250", "$62.50", "($300)" for a negative. Cents only when there are some. */
export function money(n: number): string {
  const abs = Math.abs(Math.round(n * 100) / 100);
  const s = `$${abs.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(abs) ? 0 : 2, maximumFractionDigits: 2 })}`;
  return n < 0 ? `(${s})` : s;
}

/** A figure without the dollar sign, as in a statement: "1,250". */
export const figure = (n: number) => money(n).replace("$", "");

/** Money to the nearest cent. */
export const cents = (n: number) => Math.round(n * 100 + 1e-7) / 100;

/** An amount of money, or a plain figure. */
export const amount = (value: number): NumberSpec => ({ type: "number", value: cents(value) });

/** A percentage or a ratio to `dp` decimal places. */
export const rounded = (value: number, dp: number): NumberSpec => ({ type: "number", value, accuracy: { kind: "dp", dp } });

export const names = (...accept: string[]): TextSpec => ({ type: "text", accept });

/** Wrong answers with their feedback: repeated values and any equal to the right answer are left out. */
export function mistakes(right: number, list: Array<[number, string]>): Array<{ match: NumberSpec; feedback: string }> {
  const seen = [cents(right)];
  return list.flatMap(([v, feedback]) => {
    const value = cents(v);
    if (!Number.isFinite(value) || seen.some((s) => Math.abs(s - value) < 0.005)) return [];
    seen.push(value);
    return [{ match: { type: "number" as const, value }, feedback }];
  });
}

/**
 * Phrases saying that a figure is too high or too low, each tied to its own noun ("profit would be too high",
 * "overstates the profit"), for one accept or reject group. In "the profit is too high because the expenses are
 * too low", a loose "too low" would credit the wrong noun.
 */
export function stated(nouns: string[], direction: "over" | "under"): string {
  const words = direction === "over" ? ["overstated", "over stated", "too high", "higher", "inflated", "too big", "too large"] : ["understated", "under stated", "too low", "lower", "too small"];
  const verbs = direction === "over" ? ["overstate", "overstating", "over state", "inflate", "increase"] : ["understate", "understating", "under state", "reduce", "decrease"];
  const links = ["", "is", "are", "was", "be", "would be", "will be", "would have been", "would then be", "would become", "also be", "would also be"];
  const spans = ["", "for the year", "for this year", "of the year"];
  // "without xx" never appears in an answer: listing it stops "without this, the profit would be too high" being read as a negative
  return ["without xx", ...nouns
    .flatMap((n) => [...spans.flatMap((s) => links.flatMap((l) => words.map((w) => [n, s, l, w].filter(Boolean).join(" ")))), ...verbs.flatMap((v) => [`${v} ${n}`, `${v} the ${n}`])])].join("|");
}

type Step = { id: string; label: string; answer: NumberSpec; marks: number };

/** A money calculation. The right answer earns every mark; without it, each working box earns its own. */
export function work(
  id: string,
  stem: string,
  final: { label: string; value: number; errors?: Array<[number, string]>; answer?: NumberSpec },
  marks: number,
  markScheme: string[],
  explanation: string,
  steps: Step[] = []
): QuestionPart {
  const commonErrors = mistakes(final.value, final.errors ?? []);
  return {
    id,
    label: "",
    stem,
    boxes: [
      ...steps.map((s) => ({ id: s.id, label: s.label, answer: s.answer })),
      { id: "v", label: final.label, answer: final.answer ?? amount(final.value), ...(commonErrors.length ? { commonErrors } : {}) }
    ],
    rule: steps.length ? { kind: "final", final: "v", marks, method: steps.map((s) => ({ box: s.id, marks: s.marks })) } : { kind: "all", marks },
    markScheme,
    explanation
  };
}

/** Name something in words (a concept, a document): one mark a box. */
export function nameIt(id: string, stem: string, items: Array<{ id: string; label: string; accept: string[] }>, explanation: string): QuestionPart {
  return {
    id,
    label: "",
    stem,
    boxes: items.map((i) => ({ id: i.id, label: i.label, answer: names(...i.accept) })),
    rule: items.length === 1 ? { kind: "all", marks: 1 } : { kind: "each", marks: Object.fromEntries(items.map((i) => [i.id, 1])) },
    markScheme: items.map((i) => `B1 ${items.length > 1 ? `${i.label} ` : ""}${i.accept[0]}`),
    explanation
  };
}

/** Parts in order: ids a, b, c and matching labels; a single part has no label. */
export function inOrder(parts: QuestionPart[]): QuestionPart[] {
  return parts.map((p, i) => ({ ...p, id: "abcdefgh"[i], label: parts.length > 1 ? `(${"abcdefgh"[i]})` : "" }));
}

/** `n` different items from a list. */
export const some = <T>(rng: Rng, items: readonly T[], n: number): T[] => rng.shuffle(items).slice(0, n);

/** A whole multiple of `by` between min and max. */
export const step = (rng: Rng, min: number, max: number, by: number) => by * rng.int(Math.ceil(min / by), Math.floor(max / by));

/** First names for owners, partners and customers. Never tied to a pronoun. */
export const PEOPLE = [
  "Anika", "Basma", "Carlos", "Devi", "Elif", "Farhan", "Grace", "Hugo", "Imani", "Jonas", "Kavya", "Liam", "Mina", "Nadim", "Olive", "Pavel",
  "Rosa", "Samir", "Tala", "Umar", "Vera", "Wei", "Yusuf", "Zara", "Bilal", "Chloe", "Emeka", "Freya", "Hana", "Ishan"
] as const;

/** What a trader owns: "Anika owns a bicycle shop." */
export const SHOPS = [
  "a bicycle shop", "a bookshop", "a furniture store", "a garden centre", "a toy shop", "a shoe shop", "a hardware store", "a sports shop",
  "a music shop", "a lighting store", "a carpet shop", "a camera shop"
] as const;

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** Days in a month (1 to 12) of a year. */
export const daysIn = (month: number, year: number) => (month === 2 && year % 4 === 0 ? 29 : DAYS[month - 1]);
/** "2026-03-31" from numbers. */
export const iso = (year: number, month: number, date: number) => `${year}-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
/** "31 March 2026", or "31 March" without the year. */
export const day = (date: string, year = true) => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ""}`;
};
/** The day after. */
export const nextDay = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  if (d < daysIn(m, y)) return iso(y, m, d + 1);
  return m === 12 ? iso(y + 1, 1, 1) : iso(y, m + 1, 1);
};
/** A year end: the last day of a month in 2025 to 2027. */
export const yearEnd = (rng: Rng) => {
  const month = rng.pick([3, 4, 6, 9, 10, 12]);
  const year = rng.pick([2025, 2026, 2027]);
  return iso(year, month, daysIn(month, year));
};
/** First day of the financial year that ends on `end`. */
export const yearStart = (end: string) => {
  const [y, m] = end.split("-").map(Number);
  return m === 12 ? iso(y, 1, 1) : iso(y - 1, m + 1, 1);
};
