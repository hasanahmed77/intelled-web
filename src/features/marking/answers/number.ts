import { close, evalReal, parseMath, symbolsIn } from "@/features/marking/expr";
import { normalizeExpression } from "@/features/marking/normalize";
import { CORRECT, wrong, type Accuracy, type CheckResult, type NumberSpec, type UnitSpec } from "@/features/marking/types";
import { convert, matchUnit, superscriptsToPowers, unitOf, type ParsedUnit } from "@/features/marking/units";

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
  /** Written with a % sign after it. */
  percent: boolean;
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
  // "3.2 × 10⁵": superscript powers of ten
  s = s.replace(/10\s*([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, power: string) => `10${superscriptsToPowers(power)}`);
  const percent = /%\s*$/.test(s);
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
      return { value, unit, standardForm: Math.abs(mantissa) >= 1 && Math.abs(mantissa) < 10, plain: false, primeFactors: false, percent };
    }
    if (E_NOTATION.test(t)) return { value: Number(t), unit, standardForm: false, plain: false, primeFactors: false, percent };
    const grouped = t.replace(/[\u2009\u202f\u00a0]/g, " ");
    const plain = THOUSANDS.test(t) ? t.replace(/,/g, "") : / /.test(grouped) && SPACED.test(grouped) ? grouped.replace(/ /g, "") : t;
    const node = parseMath(xAsTimes(plain));
    if (!node || symbolsIn(node).size > 0) continue;
    const value = evalReal(node);
    if (value !== null) {
      return { value, unit, standardForm: false, plain: /^-?\d+(?:\.\d+)?$/.test(plain), primeFactors: isPrimeProduct(t), percent };
    }
  }
  return null;
}

/**
 * Number answers are compared relative to their size, so very small quantities (a particle's
 * energy, ~1e-21 J) are marked as strictly as ordinary ones. The nudge before rounding is also
 * relative, so 2.5 rounds up despite floating-point error without swamping a tiny value.
 */
const RELATIVE = 1e-9;

function sameNumber(a: number, b: number): boolean {
  return Math.abs(a - b) <= RELATIVE * Math.max(Math.abs(a), Math.abs(b));
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * (1 + 1e-12) * factor) / factor;
}

function roundSf(value: number, sf: number): number {
  if (value === 0) return 0;
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  return round(value, sf - 1 - magnitude);
}

export function meetsAccuracy(student: number, expected: number, accuracy: Accuracy = { kind: "exact" }): boolean {
  switch (accuracy.kind) {
    case "exact":
      return sameNumber(student, expected);
    case "dp":
      return close(round(student, accuracy.dp), round(expected, accuracy.dp));
    case "sf":
      return sameNumber(roundSf(student, accuracy.sf), roundSf(expected, accuracy.sf));
    case "range": {
      const slack = RELATIVE * Math.max(Math.abs(accuracy.min), Math.abs(accuracy.max));
      return student >= accuracy.min - slack && student <= accuracy.max + slack;
    }
  }
}

/** Where a unit can start: a letter (or °, µ, Ω, %) at the start of a word. */
const UNIT_START = /[\p{L}°µ%]/u;

type Quantity = { parsed: ParsedNumber; unit: ParsedUnit | null; unitText: string | null };

/**
 * Splits "3.2 × 10^5 kJ" into a number and a unit. Tries each place a unit could start, so
 * the x in "3.2 x 10^5 J" isn't taken for one. `unit` is null when the text after the number
 * isn't an accepted unit (unitText says what was there).
 */
function readQuantity(raw: string, accept: readonly string[]): Quantity | null {
  const s = raw.trim();
  const whole = parseNumber(s);
  if (whole && whole.unit === null) return { parsed: whole, unit: null, unitText: null };
  let fallback: Quantity | null = null;
  for (let i = 1; i < s.length; i += 1) {
    if (!UNIT_START.test(s[i]) || /\p{L}/u.test(s[i - 1]) || s[i] === "%") continue;
    const parsed = parseNumber(s.slice(0, i));
    if (!parsed || parsed.unit !== null) continue;
    const unitText = s.slice(i).trim();
    const unit = matchUnit(unitText, accept);
    if (unit) return { parsed, unit, unitText };
    fallback ??= { parsed, unit: null, unitText };
  }
  return fallback;
}

function valueMatches(spec: NumberSpec, value: number): boolean {
  return [spec.value, ...(spec.alternatives ?? [])].some((v) => meetsAccuracy(value, v, spec.accuracy));
}

/** Right apart from a power of ten: 25 J for 25 kJ, 3.2 × 10^4 for 3.2 × 10^5. */
function offByPowerOfTen(spec: NumberSpec, value: number): boolean {
  if (value === 0) return false;
  for (let k = -15; k <= 15; k += 1) {
    if (k !== 0 && valueMatches(spec, value / 10 ** k)) return true;
  }
  return false;
}

/** The end of a ratio written as "x : 1". */
const TO_ONE = /\s*(?::|\bto\b)\s*1(?:\.0+)?\s*$/i;

export function checkNumber(spec: NumberSpec, input: string): CheckResult {
  if (!input.trim()) return wrong("empty");
  const raw = spec.toOne ? input.replace(TO_ONE, "") : input;
  let value: number;
  let parsed: ParsedNumber;
  if (spec.unit) {
    const quantity = readQuantity(raw, spec.unit.accept);
    if (!quantity) return wrong("unreadable");
    if (quantity.unitText !== null && quantity.unit === null) return wrong("units");
    if (quantity.unit === null && spec.unit.required) return wrong("no-unit");
    parsed = quantity.parsed;
    const target = unitOf(spec.unit.accept[0]);
    if (!target) throw new Error(`unit can't be read: ${spec.unit.accept[0]}`);
    value = quantity.unit ? convert(parsed.value, quantity.unit, target) : parsed.value;
  } else {
    const plain = parseNumber(raw, spec.units);
    if (!plain) return wrong("unreadable");
    if (plain.unit !== null) {
      const accepted = (spec.units ?? []).map(normalizeUnit);
      if (!accepted.includes(normalizeUnit(plain.unit))) return wrong("units");
    }
    parsed = plain;
    value = plain.value;
  }
  if (spec.ratio && parsed.percent) value /= 100;

  if (!valueMatches(spec, value)) return wrong(spec.pot && offByPowerOfTen(spec, value) ? "power-of-ten" : "wrong");
  if (spec.standardForm && !parsed.standardForm) return wrong("standard-form");
  if (spec.form === "plain" && !parsed.plain) return wrong("form");
  if (spec.form === "prime-factors" && !parsed.primeFactors) return wrong("prime-factors");
  return CORRECT;
}

/**
 * A value box whose unit is written in a separate unit box: the value is read in the
 * student's own unit when that unit is accepted, otherwise as a bare number.
 */
export function withUnitFrom(value: string, unit: string, accept: readonly string[]): string {
  const bare = parseNumber(value);
  if (!bare || bare.unit !== null || !unit.trim() || !matchUnit(unit, accept)) return value;
  return `${value.trim()} ${unit.trim()}`;
}

/** "Give the unit": any accepted unit, with any SI prefix unless prefixes is false. */
export function checkUnit(spec: UnitSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  return matchUnit(raw, spec.accept, spec.prefixes !== false) ? CORRECT : wrong("wrong");
}

/** An input that marks as correct, for self-checks and showing the answer. */
export function canonicalNumber(spec: NumberSpec): string {
  const accuracy = spec.accuracy ?? { kind: "exact" };
  let value = spec.value;
  if (accuracy.kind === "dp") {
    const text = `${round(value, accuracy.dp).toFixed(accuracy.dp)}${spec.toOne ? " : 1" : ""}`;
    return spec.unit ? `${text} ${spec.unit.accept[0]}` : text;
  }
  if (spec.form === "prime-factors") return primeFactorisation(value);
  if (accuracy.kind === "sf") value = roundSf(value, accuracy.sf);
  if (spec.standardForm) {
    const exponent = value === 0 ? 0 : Math.floor(Math.log10(Math.abs(value)));
    const mantissa = Number((value / 10 ** exponent).toPrecision(12));
    const text = `${mantissa} × 10^${exponent}`;
    return spec.unit ? `${text} ${spec.unit.accept[0]}` : text;
  }
  const text = String(Number(value.toPrecision(12)));
  return spec.unit ? `${text} ${spec.unit.accept[0]}` : text;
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
