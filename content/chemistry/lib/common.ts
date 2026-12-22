// Shared helpers for Chemistry 4CH1 templates. The general builders (numbers, written answers,
// choices, tick tables, calculations) are the Physics ones; Chemistry-only data lives here.
import { fmt } from "../../physics/lib/common";
export { fmt, sig, exactTo, qty, plain, unitBox, written, choice, CORRECT_ANSWER_NOTE, type Pattern, type Point, type Option } from "../../physics/lib/common";
export { slug, cap, pickOne, explain, tickOne, matchUp, errors } from "../../physics/lib/parts";
import { calc as physicsCalc } from "../../physics/lib/parts";

/**
 * A calculation: the final answer earns full marks; each working box earns its method mark on its own.
 * Method marks with no working box of their own can only come with the right answer, and the mark
 * scheme says so.
 */
export function calc(...args: Parameters<typeof physicsCalc>): ReturnType<typeof physicsCalc> {
  const part = physicsCalc(...args);
  const [, , , , marks, , , work = []] = args;
  const methodLines = part.markScheme.filter((l) => /^M\d/.test(l)).length;
  if (marks > 1 && methodLines > work.length) {
    part.markScheme = [
      ...part.markScheme,
      work.length ? "The other method marks come with the correct answer (no working box for them)." : "The correct answer scores all the marks; a wrong answer scores none, because the working can't be seen."
    ];
  }
  return part;
}

/** A value to 3 significant figures as written, keeping trailing zeros (0.0500, 2.00, 1250). */
export function s3(v: number): string {
  const r = Number((v * (1 + 1e-12)).toPrecision(3));
  return Math.abs(r) >= 1000 ? fmt(r) : (v * (1 + 1e-12)).toPrecision(3);
}

/** Relative atomic masses as printed on Pearson's Periodic Table (to the nearest whole number, Cl 35.5, Cu 63.5). */
export const AR: Record<string, number> = {
  H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40,
  K: 39, Ca: 40, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 63.5, Zn: 65, Br: 80, Ag: 108, Sn: 119, I: 127, Ba: 137, Pb: 207
};

export const ELEMENT_NAME: Record<string, string> = {
  H: "hydrogen", He: "helium", Li: "lithium", Be: "beryllium", B: "boron", C: "carbon", N: "nitrogen", O: "oxygen", F: "fluorine", Ne: "neon",
  Na: "sodium", Mg: "magnesium", Al: "aluminium", Si: "silicon", P: "phosphorus", S: "sulfur", Cl: "chlorine", Ar: "argon", K: "potassium", Ca: "calcium",
  Cr: "chromium", Mn: "manganese", Fe: "iron", Co: "cobalt", Ni: "nickel", Cu: "copper", Zn: "zinc", Ga: "gallium", Br: "bromine", Rb: "rubidium",
  Sr: "strontium", Ag: "silver", Sn: "tin", I: "iodine", Ba: "barium", Pb: "lead"
};

export const ATOMIC_NUMBER: Record<string, number> = {
  H: 1, He: 2, Li: 3, Be: 4, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18, K: 19, Ca: 20,
  Cr: 24, Mn: 25, Fe: 26, Co: 27, Ni: 28, Cu: 29, Zn: 30, Ga: 31, Br: 35, Rb: 37, Sr: 38, Ag: 47, Sn: 50, I: 53, Ba: 56, Pb: 82
};

/** A nuclide symbol as inline LaTeX content: mass number over atomic number. */
export const nuclide = (A: number, symbol: string) => `{}^{${A}}_{${ATOMIC_NUMBER[symbol]}}\\mathrm{${symbol}}`;

/** A formula as inline LaTeX content: CuSO4 → \mathrm{CuSO_{4}}, charges as superscripts (SO4 2- → SO_4^{2-}). */
export function tex(formula: string): string {
  const m = /^(.*?)(?:(?:\s|\^)(\d?[+-])|([+-]))?$/.exec(formula.trim())!;
  const body = m[1].replace(/(\d+)/g, "_{$1}").replace(/\._\{(\d+)\}/g, "\\cdot $1").replace(/\./g, "\\cdot ");
  const charge = m[2] ?? m[3];
  return `\\mathrm{${body}}${charge ? `^{${charge}}` : ""}`;
}
