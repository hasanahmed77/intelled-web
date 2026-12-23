// Shared helpers for IAL Chemistry (YCH11) templates. The general part builders (numbers,
// written answers, choices, tick tables, calculations) are the Physics ones; IAL data lives here.
import { fmt as physicsFmt, type Pattern } from "../../physics/lib/common";
export { fmt, sig, exactTo, qty, plain, unitBox, written, choice, CORRECT_ANSWER_NOTE, type Pattern, type Point, type Option } from "../../physics/lib/common";
export { slug, cap, pickOne, explain, tickOne, matchUp, errors, calc } from "../../physics/lib/parts";

/** Relative atomic masses as printed on the IAL Periodic Table (1 decimal place). */
export const AR: Record<string, number> = {
  H: 1.0, He: 4.0, Li: 6.9, Be: 9.0, B: 10.8, C: 12.0, N: 14.0, O: 16.0, F: 19.0, Ne: 20.2, Na: 23.0, Mg: 24.3, Al: 27.0, Si: 28.1,
  P: 31.0, S: 32.1, Cl: 35.5, Ar: 39.9, K: 39.1, Ca: 40.1, Ti: 47.9, V: 50.9, Cr: 52.0, Mn: 54.9, Fe: 55.8, Co: 58.9, Ni: 58.7,
  Cu: 63.5, Zn: 65.4, Br: 79.9, Kr: 83.8, Rb: 85.5, Sr: 87.6, Ag: 107.9, Sn: 118.7, I: 126.9, Xe: 131.3, Ba: 137.3, Pb: 207.2
};

/** Avogadro constant and gas constant as Pearson gives them. */
export const L = 6.02e23;
export const R = 8.31;

/** Element counts in a formula: brackets, and hydrates with "." or "•" (CuSO4.5H2O). */
export function atoms(formula: string): Map<string, number> {
  const total = new Map<string, number>();
  for (const piece of formula.split(/[.•·]/)) {
    const m = /^(\d*)(.*)$/.exec(piece.trim())!;
    const k = m[1] ? Number(m[1]) : 1;
    for (const [el, n] of group(m[2])) total.set(el, (total.get(el) ?? 0) + k * n);
  }
  return total;
}

function group(s: string): Map<string, number> {
  const stack: Array<Map<string, number>> = [new Map()];
  let i = 0;
  const add = (map: Map<string, number>, el: string, n: number) => map.set(el, (map.get(el) ?? 0) + n);
  const num = () => {
    const m = /^\d+/.exec(s.slice(i));
    if (!m) return 1;
    i += m[0].length;
    return Number(m[0]);
  };
  while (i < s.length) {
    const c = s[i];
    if (c === "(" || c === "[") {
      stack.push(new Map());
      i++;
    } else if (c === ")" || c === "]") {
      i++;
      const inner = stack.pop()!;
      const n = num();
      for (const [el, k] of inner) add(stack[stack.length - 1], el, k * n);
    } else {
      const m = /^[A-Z][a-z]?/.exec(s.slice(i));
      if (!m) throw new Error(`can't read formula ${s}`);
      if (!(m[0] in AR)) throw new Error(`no Ar for ${m[0]}`);
      i += m[0].length;
      add(stack[stack.length - 1], m[0], num());
    }
  }
  if (stack.length !== 1) throw new Error(`unbalanced brackets in ${s}`);
  return stack[0];
}

/** Molar mass from the IAL Ar values, to 1 dp as students would work it out. */
export function mr(formula: string): number {
  let m = 0;
  for (const [el, n] of atoms(formula)) m += AR[el] * n;
  return Math.round(m * 10) / 10;
}

/** Total atoms in one formula unit. */
export const atomCount = (formula: string) => [...atoms(formula).values()].reduce((a, b) => a + b, 0);

/** The elements of a formula, for a "[Data: Ar …]" line. */
export function arData(...formulas: string[]): string {
  const els = new Set<string>();
  for (const f of formulas) for (const el of atoms(f).keys()) els.add(el);
  const order = Object.keys(AR);
  return `[Data: ${[...els].sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((el) => `\\(A_r\\)(${el}) = ${AR[el].toFixed(1)}`).join(", ")}]`;
}

/** A formula as inline LaTeX content: Na2CO3.10H2O → \mathrm{Na_{2}CO_{3}{\cdot}10H_{2}O}; charge after a space or ^ (SO4 2-). */
export function tex(formula: string): string {
  const m = /^(.*?)(?:(?:\s|\^)(\d?[+-])|([+-]))?$/.exec(formula.trim())!;
  const parts = m[1].split(/[.•·]/).map((p) => p.replace(/^(\d+)/, "$1\\,").replace(/(?<=[A-Za-z)\]])(\d+)/g, "_{$1}"));
  const charge = m[2] ?? m[3];
  return `\\mathrm{${parts.join("{\\cdot}")}}${charge ? `^{${charge}}` : ""}`;
}

/** A number to n significant figures with trailing zeros kept (85.0, 0.0500, 0.40); a large one without e-notation (9880). */
export const sgf = (v: number, n = 3): string => {
  const t = v.toPrecision(n);
  return t.includes("e") ? physicsFmt(Number(t)) : t;
};

/** A formula in inline maths: \(\mathrm{…}\). */
export const f = (formula: string) => `\\(${tex(formula)}\\)`;

/** Standard form as inline LaTeX content: 1.204e24 → 1.20 \times 10^{24} (sf significant figures). */
export function stdForm(n: number, sf = 3): string {
  const [mant, exp] = n.toExponential(sf - 1).split("e");
  return `${mant} \\times 10^{${Number(exp)}}`;
}

/** Common errors for a unitless number box: each wrong value to 3 sf, dropped when it equals the answer or a power-of-ten slip of it. */
export function perr(right: number, list: Array<[number, string]>) {
  const near = (a: number, b: number) => Math.abs(a - b) <= 0.06 * Math.abs(b);
  return list
    .filter(([v]) => Number.isFinite(v) && v !== 0 && ![-6, -3, -2, -1, 0, 1, 2, 3, 6].some((k) => near(v, right * 10 ** k)))
    .map(([v, feedback]) => ({ match: { type: "number" as const, value: Number(v.toPrecision(12)), accuracy: { kind: "sf" as const, sf: 3 } }, feedback }));
}

export const ELEMENT_NAME: Record<string, string> = {
  H: "hydrogen", He: "helium", Li: "lithium", Be: "beryllium", B: "boron", C: "carbon", N: "nitrogen", O: "oxygen", F: "fluorine", Ne: "neon",
  Na: "sodium", Mg: "magnesium", Al: "aluminium", Si: "silicon", P: "phosphorus", S: "sulfur", Cl: "chlorine", Ar: "argon", K: "potassium", Ca: "calcium",
  Ti: "titanium", V: "vanadium", Cr: "chromium", Mn: "manganese", Fe: "iron", Co: "cobalt", Ni: "nickel", Cu: "copper", Zn: "zinc", Ga: "gallium",
  Ge: "germanium", Se: "selenium", Br: "bromine", Kr: "krypton", Rb: "rubidium", Sr: "strontium", Zr: "zirconium", Mo: "molybdenum", Ag: "silver", Sn: "tin",
  Sb: "antimony", I: "iodine", Xe: "xenon", Ba: "barium", Pb: "lead"
};

export const ATOMIC_NUMBER: Record<string, number> = {
  H: 1, He: 2, Li: 3, Be: 4, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18, K: 19, Ca: 20,
  Ti: 22, V: 23, Cr: 24, Mn: 25, Fe: 26, Co: 27, Ni: 28, Cu: 29, Zn: 30, Ga: 31, Ge: 32, Se: 34, Br: 35, Kr: 36, Rb: 37, Sr: 38, Zr: 40, Mo: 42,
  Ag: 47, Sn: 50, Sb: 51, I: 53, Xe: 54, Ba: 56, Pb: 82
};

/** A nuclide symbol as inline LaTeX content: mass number over atomic number, with an optional charge. */
export const nuclide = (A: number, symbol: string, charge = "") => `{}^{${A}}_{${ATOMIC_NUMBER[symbol]}}\\mathrm{${symbol}}${charge ? `^{${charge}}` : ""}`;

/** A one-mark choice whose option ids are hashes of the option text, for options that differ only in symbols
 *  ([ ], ( ), +, charges) that a slug would drop. The hash doesn't reveal which option is right. */
export function hashChoice(id: string, label: string, stem: string, right: string, wrong: Array<[string, string]>, explanation: string): import("@/features/content/template").QuestionPart {
  const hid = (t: string) => {
    let h = 5381;
    for (const ch of t) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
    return `k${h.toString(36)}`;
  };
  return { id, label, stem, boxes: [{ id: "c", label: "Answer:", answer: { type: "choice", answer: hid(right), options: [{ id: hid(right), text: right }, ...wrong.map(([t, feedback]) => ({ id: hid(t), text: t, feedback }))] } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${right}`], explanation };
}

/** Text keys students read; answer matching (accept, reject, values, ids) is never touched. */
const READ_KEYS = new Set(["stem", "label", "text", "markScheme", "explanation", "feedback", "modelAnswer"]);
/** A hyphen printed as a minus sign before a number ("-2021 kJ", "(-101 °C)", "= -10 800 K") becomes "−", outside LaTeX. */
export function realMinus(text: string): string {
  return text.split(/(\\\(.*?\\\))/).map((seg, i) => (i % 2 ? seg : seg.replace(/(^|[\s(=×÷+:;,])-(?=\d|\.\d)/g, "$1−"))).join("");
}
function minusIn(value: unknown, read: boolean): unknown {
  if (typeof value === "string") return read ? realMinus(value) : value;
  if (Array.isArray(value)) return value.map((v) => minusIn(v, read));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, minusIn(v, READ_KEYS.has(k) || (read && !["id", "answer", "accept", "reject", "value", "variables"].includes(k)))]));
  return value;
}
/** A pattern whose printed numbers use a real minus sign; values and marking are unchanged. */
export function minusSigns<P>(pattern: Pattern<P>): Pattern<P> {
  return { ...pattern, build: (p, difficulty) => minusIn(pattern.build(p, difficulty), false) as ReturnType<Pattern<P>["build"]> };
}
