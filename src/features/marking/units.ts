/**
 * Physical units (M-17): reads a unit as a student writes it ("kJ", "N/m²", "kg m s^-1",
 * "J/kg °C", "metres per second") and compares it with a template's accepted units.
 * Prefixes (k, M, m, µ, n …) are converted, so 25 kJ and 25 000 J are the same energy.
 * A unit is accepted when, with its prefixes taken off, it has the same base units as one
 * of the accepted ones: "g/cm³" matches "kg/m³", but "J" never matches "N m".
 * Chemistry units too: mol (mmol), dm³ (deci prefix), atm (its own unit, never converted to Pa).
 * IAL Physics: farad F, weber Wb, radian rad (its own unit, so rad s⁻¹ is not s⁻¹) and parsec pc (kpc, Mpc).
 */

const PREFIXES: Record<string, number> = {
  T: 1e12, G: 1e9, M: 1e6, k: 1e3, d: 1e-1, c: 1e-2, m: 1e-3, µ: 1e-6, u: 1e-6, n: 1e-9, p: 1e-12
};

/** Base units: SI factor, and whether an SI prefix may go in front. */
const BASE: Record<string, { si: number; prefix: boolean }> = {
  m: { si: 1, prefix: true },
  g: { si: 1e-3, prefix: true },
  s: { si: 1, prefix: true },
  A: { si: 1, prefix: true },
  K: { si: 1, prefix: false },
  "°C": { si: 1, prefix: false },
  N: { si: 1, prefix: true },
  J: { si: 1, prefix: true },
  W: { si: 1, prefix: true },
  Pa: { si: 1, prefix: true },
  Hz: { si: 1, prefix: true },
  V: { si: 1, prefix: true },
  Ω: { si: 1, prefix: true },
  C: { si: 1, prefix: true },
  Bq: { si: 1, prefix: true },
  T: { si: 1, prefix: true },
  F: { si: 1, prefix: true },
  Wb: { si: 1, prefix: true },
  rad: { si: 1, prefix: true },
  pc: { si: 3.0857e16, prefix: true },
  Gy: { si: 1, prefix: true },
  Sv: { si: 1, prefix: true },
  eV: { si: 1.602176634e-19, prefix: true },
  l: { si: 1e-3, prefix: true },
  mol: { si: 1, prefix: true },
  atm: { si: 1, prefix: false },
  h: { si: 3600, prefix: false },
  min: { si: 60, prefix: false },
  day: { si: 86400, prefix: false },
  yr: { si: 365.25 * 86400, prefix: false },
  ly: { si: 9.4607e15, prefix: false },
  "°": { si: 1, prefix: false }
};

/** Other ways of writing a base unit symbol. */
const ALIASES: Record<string, string> = { L: "l", oC: "°C", degC: "°C", ohm: "Ω", hr: "h", sec: "s", y: "yr" };

const SYMBOLS = [...Object.keys(BASE), ...Object.keys(ALIASES)].sort((a, b) => b.length - a.length);
const canonicalSymbol = (s: string) => ALIASES[s] ?? s;

const PREFIX_WORDS: Record<string, string> = {
  tera: "T", giga: "G", mega: "M", kilo: "k", deci: "d", centi: "c", milli: "m", micro: "µ", nano: "n", pico: "p"
};
const UNIT_WORDS: Array<[string, string]> = [
  ["degrees? (?:celsius|centigrade|c)", "°C"],
  ["light[ -]?years?", "ly"],
  ["parsecs?", "pc"],
  ["electron[ -]?volts?", "eV"],
  ["metres?|meters?", "m"],
  ["grams?|grammes?", "g"],
  ["seconds?|secs?", "s"],
  ["amps?|amperes?", "A"],
  ["kelvins?", "K"],
  ["newtons?", "N"],
  ["joules?", "J"],
  ["watts?", "W"],
  ["pascals?", "Pa"],
  ["hertz", "Hz"],
  ["volts?", "V"],
  ["ohms?", "Ω"],
  ["coulombs?", "C"],
  ["becquerels?", "Bq"],
  ["teslas?", "T"],
  ["farads?", "F"],
  ["webers?", "Wb"],
  ["radians?", "rad"],
  ["grays?", "Gy"],
  ["sieverts?", "Sv"],
  ["litres?|liters?", "l"],
  ["moles?", "mol"],
  ["atmospheres?", "atm"],
  ["hours?|hrs?", "h"],
  ["minutes?|mins?", "min"],
  ["days?", "day"],
  ["years?", "yr"],
  ["degrees?", "°"]
];
const WORDS = new RegExp(
  `(?<![\\p{L}])(${Object.keys(PREFIX_WORDS).join("|")})?(${UNIT_WORDS.map(([w]) => `(${w})`).join("|")})(?![\\p{L}])`,
  "giu"
);

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-"
};

/** Superscript exponents become ^n: "m²" → "m^2", "s⁻¹" → "s^-1". */
export function superscriptsToPowers(text: string): string {
  return text.replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((c) => SUPERSCRIPTS[c]).join("")}`);
}

function prepare(raw: string): string {
  let s = superscriptsToPowers(raw.trim())
    .replace(/\u03bc/g, "\u00b5")
    .replace(/\u2126/g, "\u03a9")
    .replace(/º/g, "°")
    .replace(/℃/g, "°C");
  s = s.replace(WORDS, (match, prefixWord: string | undefined, ...groups: unknown[]) => {
    const index = groups.slice(1, UNIT_WORDS.length + 1).findIndex((g) => g !== undefined);
    const prefix = prefixWord ? PREFIX_WORDS[prefixWord.toLowerCase()] : "";
    return index < 0 ? match : ` ${prefix}${UNIT_WORDS[index][1]} `;
  });
  return s
    .replace(/(?<![\p{L}])per(?![\p{L}])/giu, "/")
    .replace(/(?<![\p{L}])square\s+(\S+)/giu, "$1^2")
    .replace(/(?<![\p{L}])cubic\s+(\S+)/giu, "$1^3")
    .replace(/(\S)\s+squared(?![\p{L}])/giu, "$1^2")
    .replace(/(\S)\s+cubed(?![\p{L}])/giu, "$1^3")
    .replace(/\s*\^\s*/g, "^")
    .replace(/[()[\]]/g, " ")
    .trim();
}

type Piece = { symbol: string; factor: number; exponent: number };

/** Every way of reading one token ("kgm", "s^-1", "kΩ") as prefixed units with powers. */
function readToken(token: string, ignoreCase: boolean): Piece[][] {
  const out: Piece[][] = [];
  const same = (a: string, b: string) => (ignoreCase ? a.toLowerCase() === b.toLowerCase() : a === b);
  const walk = (at: number, sofar: Piece[]) => {
    if (out.length > 32) return;
    if (at === token.length) {
      if (sofar.length) out.push(sofar);
      return;
    }
    for (const prefix of ["", ...Object.keys(PREFIXES)]) {
      if (!same(token.slice(at, at + prefix.length), prefix)) continue;
      for (const symbol of SYMBOLS) {
        const start = at + prefix.length;
        if (!same(token.slice(start, start + symbol.length), symbol)) continue;
        const base = canonicalSymbol(symbol);
        if (prefix && !BASE[base].prefix) continue;
        const rest = token.slice(start + symbol.length);
        const power = /^\^?(-?\d+)/.exec(rest);
        const exponent = power ? Number(power[1]) : 1;
        if (exponent === 0) continue;
        const factor = (prefix ? PREFIXES[prefix] : 1) * BASE[base].si;
        walk(start + symbol.length + (power ? power[0].length : 0), [...sofar, { symbol: base, factor, exponent }]);
      }
    }
  };
  walk(0, []);
  return out;
}

export type ParsedUnit = {
  /** Base units with powers, prefixes removed: "J g^-1 K^-1" style, sorted. */
  shape: string;
  /** Multiply a value in this unit by `factor` to get SI. */
  factor: number;
  /** A temperature on its own (K or °C): converted with an offset, not a factor. */
  temperature?: "K" | "°C";
  pieces: number;
};

function combine(pieces: Piece[]): ParsedUnit {
  const powers = new Map<string, number>();
  // a temperature inside a compound unit is a difference: J/kg °C = J/kg K
  const compound = pieces.length > 1;
  let factor = 1;
  for (const p of pieces) {
    const symbol = compound && p.symbol === "°C" ? "K" : p.symbol;
    powers.set(symbol, (powers.get(symbol) ?? 0) + p.exponent);
    factor *= p.factor ** p.exponent;
  }
  const shape = [...powers.entries()]
    .filter(([, e]) => e !== 0)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([s, e]) => (e === 1 ? s : `${s}^${e}`))
    .join(" ");
  const only = pieces.length === 1 && pieces[0].exponent === 1 ? pieces[0].symbol : null;
  const temperature = only === "K" || only === "°C" ? only : undefined;
  return { shape, factor, pieces: pieces.length, ...(temperature ? { temperature } : {}) };
}

/** Every reading of a unit. Empty if it can't be read as a unit at all. */
export function readUnits(raw: string, ignoreCase = false): ParsedUnit[] {
  const text = prepare(raw);
  if (!text || /\/\s*$/.test(text) || /^\s*\//.test(text)) return [];
  const groups = text.split("/");
  const tokens: Array<{ token: string; sign: 1 | -1 }> = [];
  groups.forEach((group, i) => {
    for (const token of group.split(/[\s·*.×]+/).filter(Boolean)) tokens.push({ token, sign: i === 0 ? 1 : -1 });
  });
  if (tokens.length === 0) return [];
  let readings: Piece[][] = [[]];
  for (const { token, sign } of tokens) {
    // Ignoring case never splits a token into more units than it reads as typed:
    // "kg" stays kilograms (not K × g), while "KJ" (K × J as typed) may still be kJ.
    const exact = readToken(token, false);
    const fewest = Math.min(...exact.map((r) => r.length));
    const options = ignoreCase ? readToken(token, true).filter((r) => r.length <= fewest) : exact;
    if (options.length === 0) return [];
    readings = readings
      .flatMap((sofar) => options.map((o) => [...sofar, ...o.map((p) => ({ ...p, exponent: p.exponent * sign }))]))
      .slice(0, 64);
  }
  return readings.map(combine);
}

/** The intended reading of a template's unit: the one with fewest pieces ("ms" is milliseconds). */
export function unitOf(raw: string): ParsedUnit | null {
  const readings = readUnits(raw);
  if (readings.length === 0) return null;
  return readings.reduce((best, r) => (r.pieces < best.pieces ? r : best));
}

const sameFactor = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));

/**
 * The student's unit read against the accepted ones: exact case first, then ignoring case
 * ("KJ" is kJ), and only when every matching reading means the same thing ("mj" could be
 * mJ or MJ, so it isn't accepted). Null if no reading matches.
 */
export function matchUnit(raw: string, accept: readonly string[], prefixes = true): ParsedUnit | null {
  const accepted = accept.map(unitOf).filter((u): u is ParsedUnit => u !== null);
  const fits = (u: ParsedUnit) =>
    accepted.some((a) => a.shape === u.shape && (prefixes || sameFactor(a.factor, u.factor)));
  for (const ignoreCase of [false, true]) {
    const matches = readUnits(raw, ignoreCase).filter(fits);
    if (matches.length === 0) continue;
    return matches.every((m) => sameFactor(m.factor, matches[0].factor) && m.temperature === matches[0].temperature)
      ? matches[0]
      : null;
  }
  return null;
}

/** Pearson converts between kelvin and degrees Celsius with 273. */
const KELVIN_OFFSET = 273;

/** A value in unit `from` expressed in unit `to` (same base units, or K ↔ °C). */
export function convert(value: number, from: ParsedUnit, to: ParsedUnit): number {
  if (from.temperature && to.temperature && from.temperature !== to.temperature) {
    return from.temperature === "°C" ? value + KELVIN_OFFSET : value - KELVIN_OFFSET;
  }
  return (value * from.factor) / to.factor;
}
