import { close, evalReal, parseMath, symbolsIn } from "@/features/marking/expr";
import { normalizeExpression } from "@/features/marking/normalize";
import { CORRECT, wrong, type Accuracy, type CheckResult, type NumberSpec } from "@/features/marking/types";

const CURRENCY = /^(?:\$|£|€|৳|tk\.?|bdt)\s*/i;
const THOUSANDS = /^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
/** Digits grouped in threes with spaces, as Pearson prints them: "34 700 000", "0.000 006 37". */
const SPACED = /^-?\d{1,3}(?: \d{3})*(?:\.(?:\d{3}(?: \d{3})*(?: \d{1,2})?|\d+))?$/;
const STANDARD_FORM =
  /^(-?\d+(?:\.\d+)?)\s*(?:\*|×|x|X|\\times|\\cdot|·)\s*10\s*\^\s*[({]?\s*(-?\d+)\s*[)}]?$/;
/** Units a student might write; a trailing word not built from these isn't a unit ("2x"). */
const KNOWN_UNITS = new Set([
  "mm", "cm", "m", "km", "metre", "metres", "meter", "meters", "centimetre", "centimetres", "kilometre", "kilometres",
  "mg", "g", "kg", "gram", "grams", "kilogram", "kilograms", "tonne", "tonnes",
  "ml", "cl", "l", "litre", "litres", "liter", "liters",
  "s", "sec", "secs", "second", "seconds", "min", "mins", "minute", "minutes", "h", "hr", "hrs", "hour", "hours",
  "day", "days", "week", "weeks", "year", "years", "mph", "kph", "kmh", "degrees", "deg"
]);
/** A number answer has no variables, so x between numbers is a times sign: "2^3 x 3". */
const xAsTimes = (s: string) => s.replace(/(?<=[\d)}])\s*[xX]\s*(?=[\d({])/g, " × ");
const E_NOTATION = /^-?\d+(?:\.\d+)?e[+-]?\d+$/i;

const UNIT = /^(.*?\d[^a-zA-Z]*?)\s*([a-zA-Z]+(?:\s*(?:\^?\s*[23]|²|³))?(?:\s*\/\s*[a-zA-Z]+(?:\s*(?:\^?\s*[23]|²|³))?)?)\s*$/;

export function normalizeUnit(unit: string): string {
  return unit
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/([a-z])([23])\b/g, "$1^$2")
    .replace(/\^\^/g, "^");
}

export type ParsedNumber = {
  value: number;
  unit: string | null;
  /** Written as a × 10^n with 1 ≤ |a| < 10. */
  standardForm: boolean;
  /** A single number with no working: "6", "-2.5", "1,250". */
  plain: boolean;
  /** A product of primes, powers allowed: "2^3 × 3^2", "2 × 2 × 3", "7". */
  primeFactors: boolean;
};

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

/** "2^3*3^2" style: every factor is a prime, optionally to a positive whole power. */
function isPrimeProduct(text: string): boolean {
  let s: string;
  try {
    s = normalizeExpression(xAsTimes(text)).replace(/\s+/g, "");
  } catch {
    return false;
  }
  if (!s) return false;
  return s.split("*").every((factor) => {
    const m = /^\(?(\d+)\)?(?:\^\(?(\d+)\)?)?$/.exec(factor);
    return m !== null && isPrime(Number(m[1])) && (m[2] === undefined || Number(m[2]) >= 1);
  });
}

function isUnit(unit: string, extra: readonly string[]): boolean {
  const normalized = normalizeUnit(unit);
  if (extra.map(normalizeUnit).includes(normalized)) return true;
  return normalized
    .split("/")
    .every((part) => KNOWN_UNITS.has(part.replace(/\^[23]$/, "")));
}

/** Reads a numeric answer: "1,250", "$12.50", "45%", "3.2 × 10^5", "12 cm", "3/4", "1 3/4". */
export function parseNumber(raw: string, extraUnits: readonly string[] = []): ParsedNumber | null {
  let s = raw.trim().replace(/[−–—]/g, "-");
  if (!s) return null;
  s = s.replace(CURRENCY, "").replace(/\s*%$/, "");

  const withUnit = UNIT.exec(s);
  const candidates: Array<{ text: string; unit: string | null }> = [{ text: s, unit: null }];
  if (withUnit && isUnit(withUnit[2], extraUnits)) candidates.push({ text: withUnit[1], unit: withUnit[2] });

  for (const { text, unit } of candidates) {
    const t = text.trim();
    const sf = STANDARD_FORM.exec(t);
    if (sf) {
      const mantissa = Number(sf[1]);
      const value = mantissa * 10 ** Number(sf[2]);
      return { value, unit, standardForm: Math.abs(mantissa) >= 1 && Math.abs(mantissa) < 10, plain: false, primeFactors: false };
    }
    if (E_NOTATION.test(t)) return { value: Number(t), unit, standardForm: false, plain: false, primeFactors: false };
    const grouped = t.replace(/[\u2009\u202f\u00a0]/g, " ");
    const plain = THOUSANDS.test(t) ? t.replace(/,/g, "") : / /.test(grouped) && SPACED.test(grouped) ? grouped.replace(/ /g, "") : t;
    const node = parseMath(xAsTimes(plain));
    if (!node || symbolsIn(node).size > 0) continue;
    const value = evalReal(node);
    if (value !== null) {
      return { value, unit, standardForm: false, plain: /^-?\d+(?:\.\d+)?$/.test(plain), primeFactors: isPrimeProduct(t) };
    }
  }
  return null;
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round((value + Math.sign(value) * 1e-12) * factor) / factor;
}

function roundSf(value: number, sf: number): number {
  if (value === 0) return 0;
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  return round(value, sf - 1 - magnitude);
}

export function meetsAccuracy(student: number, expected: number, accuracy: Accuracy = { kind: "exact" }): boolean {
  switch (accuracy.kind) {
    case "exact":
      return close(student, expected);
    case "dp":
      return close(round(student, accuracy.dp), round(expected, accuracy.dp));
    case "sf":
      return close(roundSf(student, accuracy.sf), roundSf(expected, accuracy.sf));
    case "range":
      return student >= accuracy.min - 1e-12 && student <= accuracy.max + 1e-12;
  }
}

export function checkNumber(spec: NumberSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const parsed = parseNumber(raw, spec.units);
  if (!parsed) return wrong("unreadable");

  if (parsed.unit !== null) {
    const accepted = (spec.units ?? []).map(normalizeUnit);
    if (!accepted.includes(normalizeUnit(parsed.unit))) return wrong("units");
  }
  if (!meetsAccuracy(parsed.value, spec.value, spec.accuracy)) return wrong("wrong");
  if (spec.standardForm && !parsed.standardForm) return wrong("standard-form");
  if (spec.form === "plain" && !parsed.plain) return wrong("form");
  if (spec.form === "prime-factors" && !parsed.primeFactors) return wrong("prime-factors");
  return CORRECT;
}

/** An input that marks as correct, for self-checks and showing the answer. */
export function canonicalNumber(spec: NumberSpec): string {
  const accuracy = spec.accuracy ?? { kind: "exact" };
  let value = spec.value;
  if (accuracy.kind === "dp") return round(value, accuracy.dp).toFixed(accuracy.dp);
  if (spec.form === "prime-factors") return primeFactorisation(value);
  if (accuracy.kind === "sf") value = roundSf(value, accuracy.sf);
  if (spec.standardForm) {
    const exponent = value === 0 ? 0 : Math.floor(Math.log10(Math.abs(value)));
    const mantissa = Number((value / 10 ** exponent).toPrecision(12));
    return `${mantissa} × 10^${exponent}`;
  }
  return String(Number(value.toPrecision(12)));
}

/** The prime factors of a whole number ≥ 2 with their powers, smallest prime first: 72 → [[2, 3], [3, 2]]. */
export function primeFactors(n: number): Array<[number, number]> {
  if (!Number.isInteger(n) || n < 2) throw new Error(`${n} has no prime factorisation`);
  const out: Array<[number, number]> = [];
  let rest = n;
  for (let p = 2; p * p <= rest; p += 1) {
    let k = 0;
    while (rest % p === 0) {
      rest /= p;
      k += 1;
    }
    if (k) out.push([p, k]);
  }
  if (rest > 1) out.push([rest, 1]);
  return out;
}

/** 72 → "2^3 × 3^2". */
export function primeFactorisation(n: number): string {
  return primeFactors(n)
    .map(([p, k]) => (k === 1 ? String(p) : `${p}^${k}`))
    .join(" × ");
}
