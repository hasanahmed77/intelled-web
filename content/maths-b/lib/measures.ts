/**
 * Helpers for Measures, speed and money templates (pattern catalogue:
 * measures-and-money.md): times in hours and minutes, money, and number
 * answer specs with the units students write.
 */
import type { Accuracy, NumberSpec, TextSpec } from "@/features/marking/types";

/** A number without float noise: 2.4000000000000004 → "2.4". */
export const fmt = (n: number): string => String(Number(n.toPrecision(12)));

/** A number for inside LaTeX, digits grouped from 10 000 up: 576000 → "576\\,000". */
export function fmtLatex(n: number): string {
  const [whole, dec] = fmt(n).split(".");
  const grouped = Math.abs(n) >= 10_000 ? whole.replace(/\B(?=(\d{3})+$)/g, "\\,") : whole;
  return dec === undefined ? grouped : `${grouped}.${dec}`;
}

/** Rounded to dp decimal places as a number (half away from zero). */
export function roundTo(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round((n + Math.sign(n) * 1e-9) * f) / f;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** 144 → "2 hours 24 minutes", 45 → "45 minutes", 120 → "2 hours". */
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes - 60 * h;
  if (h === 0) return plural(m, "minute");
  return m === 0 ? plural(h, "hour") : `${plural(h, "hour")} ${plural(m, "minute")}`;
}

/** 400 seconds → "6 minutes 40 seconds". */
export function minSec(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds - 60 * m;
  if (m === 0) return plural(s, "second");
  return s === 0 ? plural(m, "minute") : `${plural(m, "minute")} ${plural(s, "second")}`;
}

export type Currency = { code: string; symbol: string; name: string; plural: string };

export const POUND: Currency = { code: "GBP", symbol: "£", name: "pound", plural: "pounds" };
export const DOLLAR: Currency = { code: "USD", symbol: "$", name: "dollar", plural: "dollars" };
export const EURO: Currency = { code: "EUR", symbol: "€", name: "euro", plural: "euros" };
export const CURRENCIES = [POUND, DOLLAR, EURO] as const;

/** Plain text money (outside LaTeX): £624, $29.50, €1.72. Whole amounts have no pence. */
export function money(c: Currency, amount: number): string {
  const v = roundTo(amount, 2);
  return `${c.symbol}${Number.isInteger(v) ? String(v) : v.toFixed(2)}`;
}

/** Units a student may write after an answer. */
export const UNITS = {
  kmh: ["km/h", "kmh", "kph"],
  ms: ["m/s"],
  km: ["km", "kilometres"],
  m: ["m", "metres"],
  hours: ["h", "hr", "hrs", "hour", "hours"],
  minutes: ["min", "mins", "minute", "minutes"],
  seconds: ["s", "sec", "secs", "second", "seconds"],
  litres: ["l", "litre", "litres"],
  lpm: ["l/min", "litres/min"]
} as const;

export function numberSpec(value: number, units: readonly string[] = [], accuracy?: Accuracy): NumberSpec {
  return { type: "number", value: Number(value.toPrecision(12)), ...(units.length ? { units: [...units] } : {}), ...(accuracy ? { accuracy } : {}) };
}

/** Money to the nearest cent/penny; a whole amount is exact. Currency words are allowed after it. */
export function moneySpec(amount: number, c: Currency, dp = 2): NumberSpec {
  const words = [c.plural, c.name, c.code.toLowerCase()];
  const whole = Math.round(amount);
  return Math.abs(amount - whole) < 1e-9 ? numberSpec(whole, words) : numberSpec(roundTo(amount, dp), words, { kind: "dp", dp });
}

/**
 * Money worked out from earlier rounded amounts: right to the nearest cent from the exact
 * values or from any of the listed ways of rounding on the way (first value is shown).
 */
export function moneyBetween(values: number[], c: Currency): NumberSpec {
  const words = [c.plural, c.name, c.code.toLowerCase()];
  const rounded = values.map((v) => roundTo(v, 2));
  return numberSpec(rounded[0], words, { kind: "range", min: Math.min(...rounded) - 0.005, max: Math.max(...rounded) + 0.005 });
}

export function textSpec(...accept: string[]): TextSpec {
  return { type: "text", accept };
}

/** Accepted words for a currency answer: "$", "dollars", "USD". */
export function currencyText(c: Currency): TextSpec {
  return textSpec(c.symbol, c.name, c.plural, c.code);
}

/** First names for contexts; templates repeat the name rather than use pronouns. */
export const NAMES = [
  "Amira", "Ben", "Chen", "Dina", "Emeka", "Farah", "Hamid", "Isla", "Jonah", "Kiran",
  "Leila", "Mateo", "Nadia", "Omar", "Priya", "Rafi", "Sana", "Tariq", "Yusuf", "Zara"
] as const;

/** Travellers and the average speeds (km/h) that suit them. */
export const TRAVELLERS = [
  { who: "cyclist", verb: "rides", min: 12, max: 30 },
  { who: "runner", verb: "runs", min: 8, max: 16 },
  { who: "car", verb: "travels", min: 40, max: 110 },
  { who: "coach", verb: "travels", min: 45, max: 90 },
  { who: "train", verb: "travels", min: 60, max: 200 },
  { who: "boat", verb: "sails", min: 10, max: 40 }
] as const;
export type Traveller = (typeof TRAVELLERS)[number];
