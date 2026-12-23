// Shared helpers for IAL Physics (YPH11) templates. The general part builders (numbers with units,
// written answers, choices, tick tables, calculations) are the O Level Physics ones; IAL data lives here.
export { sig, exactTo, qty, plain, unitBox, written, choice, CORRECT_ANSWER_NOTE, type Pattern, type Point, type Option } from "../../physics/lib/common";
export { slug, pickOne, explain, tickOne, matchUp, calc } from "../../physics/lib/parts";

/** The text starts with an ordinary word: two or more letters, not an abbreviation or a function name (ln, log, sin…). */
const ORDINARY = /^(?:[Aa]n? (?=[a-z]{2})|[A-Za-z][a-z]+(?![a-z.²³⁻₀-₉\/]))/;
const FUNCTIONS = /^(ln|log|sin|cos|tan|exp)\b/i;
/** Capital first letter, unless the text starts with a symbol (h, t², ρ/A, ln V, p.d.): those keep their case. */
export function cap(t: string): string {
  return ORDINARY.test(t) && !FUNCTIONS.test(t) ? t[0].toUpperCase() + t.slice(1) : t;
}
/** Small first letter, unless the text starts with a symbol or an acronym (H, T², ρ/A, GM tube): those keep their case. */
export function lowerFirst(t: string): string {
  return ORDINARY.test(t) && !FUNCTIONS.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
}
import { errors as physicsErrors } from "../../physics/lib/parts";
import { fmt as physicsFmt, sig as physicsSig } from "../../physics/lib/common";

/** Minus signs as printed: "−", never a hyphen. */
const minus = (s: string) => s.replace(/^-/, "−");

/** A number as printed (see the Physics fmt), with "−" for minus and standard form in LaTeX instead of "2.87e-8". */
export function fmt(n: number, sigFigs = 10): string {
  const r = Number(n.toPrecision(sigFigs));
  const s = String(r);
  if (s.includes("e")) return sf(r, s.split("e")[0].replace(/[-.]/g, "").length);
  if (r !== 0 && (Math.abs(r) >= 1e6 || Math.abs(r) < 1e-3)) return sf(r, Math.max(1, s.replace(/[-.]/g, "").replace(/^0+/, "").replace(/0+$/, "").length));
  return minus(physicsFmt(n, sigFigs));
}

/** Common errors for a number box (see the Physics helper), with repeated wrong values given once (the first feedback wins). */
export function errors(right: number, units: string[], list: Array<[number, string]>) {
  const seen: number[] = [];
  const unique = list.filter(([v]) => {
    if (seen.some((x) => Math.abs(x - v) <= 1e-6 * Math.max(1, Math.abs(v)))) return false;
    // a wrong value written to 3 s.f. that rounds to the right answer at 2 s.f. would be marked right
    if (physicsSig(physicsSig(v, 3), 2) === physicsSig(right, 2)) return false;
    seen.push(v);
    return true;
  });
  return physicsErrors(right, units, unique);
}

/** Constants as printed on the IAL Physics list of data, formulae and relationships. */
export const G_ACC = 9.81; // m s^-2, acceleration of free fall (also N kg^-1)
export const E_CHARGE = 1.60e-19; // C
export const H_PLANCK = 6.63e-34; // J s
export const C_LIGHT = 3.00e8; // m s^-1
export const M_E = 9.11e-31; // kg, electron mass
export const M_P = 1.67e-27; // kg, proton mass
export const K_COULOMB = 8.99e9; // N m^2 C^-2
export const EPS0 = 8.85e-12; // F m^-1
export const G_GRAV = 6.67e-11; // N m^2 kg^-2
export const K_BOLTZMANN = 1.38e-23; // J K^-1
export const SIGMA = 5.67e-8; // W m^-2 K^-4
export const U_KG = 1.66e-27; // kg, atomic mass unit
export const WIEN = 2.898e-3; // m K

/** Degrees ↔ radians, and trig in degrees. */
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const sind = (d: number) => Math.sin(rad(d));
export const cosd = (d: number) => Math.cos(rad(d));
export const tand = (d: number) => Math.tan(rad(d));

/** A number in standard form for question text: 3.2 × 10^{-4} as inline LaTeX pieces, e.g. "\(3.2 \times 10^{-4}\)". */
export function sf(n: number, digits = 3): string {
  if (n === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(n)) + 1e-12);
  if (e >= -2 && e <= 4) {
    const r = Number(n.toPrecision(digits));
    return minus(String(r));
  }
  // the mantissa keeps its trailing zeros ("3.00 × 10⁸", "1.60 × 10⁻¹⁹"): they are significant figures
  let ee = e;
  let m = (n / 10 ** e).toPrecision(digits);
  if (Math.abs(Number(m)) >= 10) {
    ee += 1;
    m = (n / 10 ** ee).toPrecision(digits);
  }
  return `\\(${m} \\times 10^{${ee}}\\)`;
}

/** A value to sf significant figures as printed, keeping trailing zeros ("3.0", "0.250"). */
export function pr(n: number, sfig: number): string {
  let s = Number(n).toPrecision(sfig);
  if (s.includes("e")) {
    const v = Number(s);
    if (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3) return sf(v, sfig);
    s = String(v);
  }
  // thousands spaced as in fmt ("12 000"), from five digits
  return minus(s.replace(/^(-?)(\d{5,})/, (_, sign: string, int: string) => sign + int.replace(/\B(?=(\d{3})+(?!\d))/g, " ")));
}

/** Parts labelled (a), (b), (c)… in the order given, whatever labels they were built with. */
export function lettered<T extends { id?: string; label?: string }>(parts: T[]): T[] {
  return parts.map((p, i) => ({ ...p, id: "abcdefgh"[i], label: `(${"abcdefgh"[i]})` }));
}

/**
 * Phrases that tie a direction to its noun ("drag increases", "more drag", "the drag gets bigger"), joined with | for one
 * accept or reject group. Use these instead of a noun group plus a direction group, which also matches a direction word
 * that belongs to another noun in the sentence ("the drag is less at higher speed").
 */
export function tied(nouns: string[], direction: "up" | "down"): string {
  const after =
    direction === "up"
      ? ["increases", "increase", "increased", "is increasing", "gets bigger", "gets larger", "gets greater", "becomes bigger", "becomes larger", "becomes greater", "is greater", "is larger", "is bigger", "is higher", "goes up", "rises", "grows", "also increases", "will increase", "must increase", "has to increase", "increasing"]
      : ["decreases", "decrease", "decreased", "is decreasing", "gets smaller", "gets less", "becomes smaller", "becomes less", "is smaller", "is less", "is lower", "goes down", "falls", "drops", "reduces", "is reduced", "also decreases", "will decrease", "decreasing"];
  const before = direction === "up" ? ["more", "greater", "larger", "bigger", "higher", "increase in", "increase in the", "increasing"] : ["less", "smaller", "lower", "decrease in", "decrease in the", "reduced", "decreasing"];
  return nouns.flatMap((n) => [...after.map((a) => `${n} ${a}`), ...before.map((b) => `${b} ${n}`)]).join("|");
}

/** "a" or "an" for a word or a number as it is read aloud ("an 8 V supply", "an 11 Ω resistor"). */
export const an = (word: string | number) => (/^[aeiou]|^8|^(11|18)(?![0-9])|^(11|18)[0-9]{3}(?![0-9])/i.test(String(word)) ? "an" : "a");

/** The same, with a capital: "An 800 kg satellite". */
export const An = (n: number | string) => (an(n) === "an" ? "An" : "A");
