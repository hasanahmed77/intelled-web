/**
 * Chemistry answers (M-21, M-22): formulae, equations, word equations and electronic
 * configurations, typed as a student writes them on paper. Pure: no DB, no React.
 */
import { CORRECT, wrong, type CheckResult } from "@/features/marking/types";

// ---------- specs ----------

/** One substance or ion: "CuSO4", "Ca(OH)2", "CuSO4.5H2O", "Fe3+", "SO4 2-". */
export type ChemFormulaSpec = {
  type: "chem-formula";
  /** The answer, written as the student should write it. */
  value: string;
  /**
   * exact (default): the same formula, group by group, so Ca(OH)2 is right and CaO2H2 wrong.
   * composition: any formula with the same number of each atom (and the same charge), e.g. a
   * molecular formula written C2H6O or C2H5OH.
   */
  match?: "exact" | "composition";
  /** Other formulas that are also right (structural forms: CH3CH2OH for C2H5OH). */
  accept?: string[];
};

/** One species in an equation: its formula, coefficient and state symbol(s). */
export type ChemTerm = {
  formula: string;
  /** Default 1. */
  coefficient?: number;
  /** Accepted state symbols: "aq", or ["g", "aq"] where either is allowed. */
  state?: string | string[];
  /** Other ways of writing the formula that are also right. */
  accept?: string[];
};

/** The parts of an equation Pearson gives marks for, each marked as an item. */
export type EquationItem = "formulae" | "balance" | "equation" | "states";

/**
 * A whole equation, typed with →, ->, = or ⇌ (M-21). Marked item by item:
 * formulae (the right species on each side, no extra species), balance (the right ratio, given
 * the right formulae; multiples and fractions allowed unless wholeNumbers or exactCoefficients), equation (both
 * together, Pearson's "equation correct and balanced") and states (every state symbol right,
 * given the right formulae). Electrons in a half-equation are written e- or e−.
 */
export type ChemEquationSpec = {
  type: "chem-equation";
  reactants: ChemTerm[];
  products: ChemTerm[];
  /** Default: ["formulae", "balance"], plus "states" when every term has a state. */
  items?: EquationItem[];
  /** Coefficients must be whole numbers (no ½). */
  wholeNumbers?: boolean;
  /** Coefficients must be exactly those given: no multiples (an equation for exactly one mole, as in a standard enthalpy definition). */
  exactCoefficients?: boolean;
  /** "required": ⇌ must be used; "allowed" (default): → or ⇌. */
  reversible?: "required" | "allowed";
  /** Other right equations (a different set of products, an equation written the other way round). */
  alternatives?: Array<{ reactants: ChemTerm[]; products: ChemTerm[] }>;
};

/** A word equation (M-21): each species as a list of accepted names, in any order. Marked as reactants and products. */
export type WordEquationSpec = {
  type: "word-equation";
  reactants: string[][];
  products: string[][];
};

/**
 * An electronic configuration (M-22). shells: "2.8.1" (also 2,8,1 or 2 8 1).
 * orbitals: "1s2 2s2 2p6 3s1" (superscripts, a noble-gas core like [Ne] 3s1, and 4s/3d in either order).
 */
export type ElectronConfigSpec = {
  type: "electron-config";
  value: string;
  notation?: "shells" | "orbitals";
};

export type ChemistrySpec = ChemFormulaSpec | ChemEquationSpec | WordEquationSpec | ElectronConfigSpec;

// ---------- formula parsing ----------

const ELEMENTS = new Set(
  (
    "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr " +
    "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu " +
    "Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr " +
    "Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og"
  ).split(" ")
);

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Subscripts and superscripts to plain digits and signs, Unicode minus to "-". */
export function normalizeChem(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/[₀-₉]/g, (c) => String(SUB.indexOf(c)))
    .replace(/[⁰-⁹¹²³]/g, (c) => String(SUP.indexOf(c)))
    .replace(/⁺/g, "+")
    .replace(/[⁻−–—]/g, "-")
    .replace(/[·•∙⋅]/g, ".")
    .replace(/\\cdot/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

/** A parsed formula: its groups as a canonical string, its atom counts, its charge, and whether it is a radical (Cl•). */
export type Formula = { canonical: string; atoms: Map<string, number>; charge: number; radical?: boolean };

type Group = { text: string; atoms: Map<string, number> };

function addAtoms(into: Map<string, number>, from: Map<string, number>, times: number) {
  for (const [el, n] of from) into.set(el, (into.get(el) ?? 0) + n * times);
}

/** Parses an uncharged formula unit like Ca(OH)2 or CuSO4.5H2O; null if it isn't one. */
function parseNeutral(s: string): Group | null {
  const pieces = s.split(".");
  if (pieces.length > 1) {
    const atoms = new Map<string, number>();
    const texts: string[] = [];
    for (const [i, piece] of pieces.entries()) {
      const m = /^(\d*)(.+)$/.exec(piece);
      if (!m || (i === 0 && m[1])) return null;
      const g = parseNeutral(m[2]);
      if (!g || g.text.includes(".")) return null;
      const n = m[1] ? Number(m[1]) : 1;
      if (n < 1) return null;
      addAtoms(atoms, g.atoms, n);
      texts.push((n > 1 ? String(n) : "") + g.text);
    }
    return { text: texts.join("."), atoms };
  }
  let i = 0;
  const parseSeq = (close: string | null): Group | null => {
    const atoms = new Map<string, number>();
    let text = "";
    while (i < s.length && s[i] !== close) {
      let g: Group;
      if (s[i] === "(" || s[i] === "[") {
        const end = s[i] === "(" ? ")" : "]";
        const open = s[i];
        i++;
        const inner = parseSeq(end);
        if (!inner || s[i] !== end || inner.atoms.size === 0) return null;
        i++;
        g = { text: `${open}${inner.text}${end}`, atoms: inner.atoms };
      } else {
        const m = /^[A-Z][a-z]?/.exec(s.slice(i));
        if (!m) return null;
        let sym = m[0];
        if (!ELEMENTS.has(sym)) {
          if (sym.length === 2 && ELEMENTS.has(sym[0])) sym = sym[0];
          else return null;
        }
        i += sym.length;
        g = { text: sym, atoms: new Map([[sym, 1]]) };
      }
      const num = /^\d+/.exec(s.slice(i));
      let n = 1;
      if (num) {
        n = Number(num[0]);
        if (n < 1 || num[0].startsWith("0")) return null;
        i += num[0].length;
      }
      addAtoms(atoms, g.atoms, n);
      text += g.text + (n > 1 ? String(n) : "");
    }
    return { text, atoms };
  };
  const g = parseSeq(null);
  if (!g || i !== s.length || g.atoms.size === 0) return null;
  return g;
}

/**
 * Every reading of a formula as typed, with its charge. "SO42-" can be SO4 with 2− or SO42
 * with 1−, so both are returned; the checker accepts the answer if any reading is right.
 */
export function readFormula(raw: string): Formula[] {
  let s = normalizeChem(raw);
  if (!s || s.length > 60) return [];
  // A radical's dot: last (Cl•, Cl·, Cl., Cl*) or a raised dot first (•CH3). A dot inside is a hydrate (CuSO4.5H2O).
  const dot = /^[·•∙⋅]/.test(raw.trim()) ? /^\.\s*/.exec(s) : /\s*[.*]$/.exec(s);
  if (dot) {
    const rest = s.slice(0, dot.index) + s.slice(dot.index + dot[0].length);
    if (/[.*]/.test(rest)) return []; // a radical isn't a hydrate, and has one dot
    return readFormula(rest).flatMap((f): Formula[] => (f.radical || f.charge !== 0 ? [] : [{ ...f, canonical: `${f.canonical}•`, radical: true }]));
  }
  const out: Formula[] = [];
  const add = (body: string, charge: number) => {
    const g = parseNeutral(body);
    if (!g) return;
    const sign = charge === 0 ? "" : `^${Math.abs(charge) === 1 ? "" : Math.abs(charge)}${charge > 0 ? "+" : "-"}`;
    if (!out.some((f) => f.canonical === g.text + sign)) out.push({ canonical: g.text + sign, atoms: g.atoms, charge });
  };
  // A charge written apart: "SO4 2-", "SO4^2-", "SO4^{2-}", "Fe^3+", "Fe+3" is not standard but "Fe 3+" is.
  const apart = /^(.*?)\s*(?:\^\{?|\s)\s*(\d*)([+-])\}?$/.exec(s);
  if (apart && apart[1]) {
    add(apart[1].replace(/\s/g, ""), (apart[2] ? Number(apart[2]) : 1) * (apart[3] === "+" ? 1 : -1));
    return out;
  }
  const compact = s.replace(/\s/g, "");
  const signs = /([+-]+)$/.exec(compact);
  if (!signs) {
    add(compact, 0);
    return out;
  }
  const sign = signs[1][0] === "+" ? 1 : -1;
  if (!/^(\+*|-*)$/.test(signs[1])) return [];
  const body = compact.slice(0, -signs[1].length);
  if (signs[1].length > 1) {
    add(body, sign * signs[1].length); // Fe+++ (old style)
    return out;
  }
  add(body, sign); // Na+, Cl-, SO42- read as SO42 with 1-
  const digit = /^(.+)(\d)$/.exec(body);
  if (digit) add(digit[1], sign * Number(digit[2])); // SO42- read as SO4 with 2-, Fe3+ as Fe with 3+
  return out;
}

function sameAtoms(a: Map<string, number>, b: Map<string, number>): boolean {
  if (a.size !== b.size) return false;
  for (const [el, n] of a) if (b.get(el) !== n) return false;
  return true;
}

/** The formula as the question writes it. Throws if the spec's formula is broken (content checks catch it first). */
function specFormula(value: string): Formula {
  const f = readFormula(value);
  if (!f.length) throw new Error(`can't read the formula "${value}"`);
  return f[0];
}

/** Problems with a formula written in a spec: unreadable, or a charge that could be read two ways. */
function specFormulaProblems(value: string): string[] {
  const f = readFormula(value);
  if (!f.length) return [`can't read the formula "${value}"`];
  // In a spec a charge stuck to the formula is 1+ or 1− ("NO3-", "MnO4-"): the first reading. Flag the
  // cases where that is surely not what was meant: a count of 10 or more at the end (SO42-, PO43-) or
  // a count after a complex ion's bracket ([Fe(CN)6]4-).
  if (f.length > 1 && /(\d{2,}|\]\d+)[+-]$/.test(normalizeChem(value).replace(/\s/g, "")))
    return [`"${value}" can be read two ways: write a charge above 1 apart, as "SO4 2-" or "Fe^3+"`];
  return [];
}

function formulaMatches(typed: Formula[], targets: Formula[], match: "exact" | "composition"): boolean {
  return typed.some((t) =>
    targets.some((g) =>
      match === "exact" ? t.canonical === g.canonical : t.charge === g.charge && !!t.radical === !!g.radical && sameAtoms(t.atoms, g.atoms)
    )
  );
}

export function validateChemFormula(spec: ChemFormulaSpec): string[] {
  return [spec.value, ...(spec.accept ?? [])].flatMap(specFormulaProblems);
}

export function checkChemFormula(spec: ChemFormulaSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const typed = readFormula(raw);
  if (!typed.length) return wrong("unreadable");
  const targets = [spec.value, ...(spec.accept ?? [])].map(specFormula);
  if (formulaMatches(typed, targets, spec.match ?? "exact")) return CORRECT;
  // The right atoms in another arrangement (CaO2H2 for Ca(OH)2): say so.
  if ((spec.match ?? "exact") === "exact" && formulaMatches(typed, targets, "composition")) return wrong("form");
  return wrong("wrong");
}

// ---------- equations ----------

const STATES = ["s", "l", "g", "aq"] as const;

type TypedTerm = { coefficient: number; readings: Formula[] | "electron"; state: string | null };
type TypedSide = TypedTerm[];

function parseCoefficient(s: string): number | null {
  if (!s) return 1;
  if (s === "½") return 0.5;
  const frac = /^(\d+)\/(\d+)$/.exec(s);
  if (frac) return Number(frac[2]) === 0 ? null : Number(frac[1]) / Number(frac[2]);
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parseTerm(raw: string): TypedTerm | null {
  let s = raw.trim();
  if (!s) return null;
  let state: string | null = null;
  const st = /\s*\((s|l|g|aq)\)$/i.exec(s);
  if (st) {
    state = st[1].toLowerCase();
    s = s.slice(0, st.index).trim();
  }
  const co = /^(\d+\/\d+|\d+(?:\.\d+)?|½)\s*/.exec(s);
  let coefficient = 1;
  if (co) {
    const c = parseCoefficient(co[1]);
    if (c === null) return null;
    coefficient = c;
    s = s.slice(co[0].length);
  }
  if (/^e\s*(?:\^\{?-\}?|-)?$/.test(s)) return { coefficient, readings: "electron", state };
  // the equation was normalised, so a raised dot first (•CH3) arrives here as ".CH3"
  const readings = readFormula(s.replace(/^\.(?=\s*[A-Z])/, "•"));
  return readings.length ? { coefficient, readings, state } : null;
}

/** Every way of reading one side: each "+" is either a separator or part of a charge (Na++Cl-). */
function readSide(raw: string): TypedSide[] {
  const s = raw.trim();
  if (!s) return [];
  const plus = [...s.matchAll(/\+/g)].map((m) => m.index!);
  if (plus.length > 12) return [];
  // A "+" with a space on each side always separates; a "+" right after a letter, digit or bracket may be a charge.
  const forced = plus.filter((p) => s[p - 1] === " " && s[p + 1] === " ");
  const open = plus.filter((p) => !forced.includes(p));
  const readings: TypedSide[] = [];
  for (let mask = 0; mask < 1 << open.length && readings.length < 8; mask++) {
    const seps = [...forced, ...open.filter((_, k) => mask & (1 << k))].sort((a, b) => a - b);
    const terms: TypedTerm[] = [];
    let start = 0;
    let ok = true;
    for (const p of [...seps, s.length]) {
      const t = parseTerm(s.slice(start, p));
      if (!t) {
        ok = false;
        break;
      }
      terms.push(t);
      start = p + 1;
    }
    if (ok) readings.push(terms);
  }
  return readings;
}

const ARROW = /\s*(⇌|⇋|<=>|<->|<-->|-+>|→|⟶|=)\s*/;

function splitEquation(raw: string): { left: string; right: string; reversible: boolean } | null {
  const s = normalizeChem(raw);
  const parts = s.split(ARROW);
  if (parts.length !== 3) return null;
  return { left: parts[0], right: parts[2], reversible: /⇌|⇋|<=>|<->|<-->/.test(parts[1]) };
}

/** An electron term (e-): it needs no state symbol, and any state typed on it is ignored. */
const isElectron = (t: ChemTerm) => /^e-?$/.test(normalizeChem(t.formula));

type Target = { terms: Array<{ readings: Formula[] | "electron"; coefficient: number; states: string[] | null }> };

function targetSide(terms: ChemTerm[]): Target {
  return {
    terms: terms.map((t) => ({
      readings: isElectron(t) ? "electron" : [t.formula, ...(t.accept ?? [])].map(specFormula),
      coefficient: t.coefficient ?? 1,
      states: t.state === undefined || isElectron(t) ? null : Array.isArray(t.state) ? t.state : [t.state]
    }))
  };
}

const sameSpecies = (typed: TypedTerm, target: Target["terms"][number]): boolean =>
  typed.readings === "electron" || target.readings === "electron"
    ? typed.readings === target.readings
    : formulaMatches(typed.readings, target.readings, "exact");

/** Pairs each typed term with a target term (one to one); null if the species don't match exactly. */
function pairUp(typed: TypedSide, target: Target): Array<[TypedTerm, Target["terms"][number]]> | null {
  if (typed.length !== target.terms.length) return null;
  const used = new Set<number>();
  const pairs: Array<[TypedTerm, Target["terms"][number]]> = [];
  for (const t of typed) {
    const k = target.terms.findIndex((g, j) => !used.has(j) && sameSpecies(t, g));
    if (k < 0) return null;
    used.add(k);
    pairs.push([t, target.terms[k]]);
  }
  return pairs;
}

type Marked = { formulae: boolean; balance: boolean; states: boolean };

function markAgainst(
  left: TypedSide,
  right: TypedSide,
  target: { reactants: Target; products: Target },
  wholeNumbers: boolean,
  exactCoefficients: boolean
): Marked {
  const l = pairUp(left, target.reactants);
  const r = pairUp(right, target.products);
  if (!l || !r) return { formulae: false, balance: false, states: false };
  const pairs = [...l, ...r];
  const ratio = pairs[0][0].coefficient / pairs[0][1].coefficient;
  const balance =
    pairs.every(([t, g]) => Math.abs(t.coefficient / g.coefficient - ratio) < 1e-9) &&
    (!wholeNumbers || pairs.every(([t]) => Number.isInteger(t.coefficient))) &&
    (!exactCoefficients || Math.abs(ratio - 1) < 1e-9);
  const states = pairs.every(([t, g]) => (g.states === null ? true : t.state !== null && g.states.includes(t.state)));
  return { formulae: true, balance, states };
}

function defaultItems(spec: ChemEquationSpec): EquationItem[] {
  const all = [...spec.reactants, ...spec.products];
  return all.every((t) => t.state !== undefined || isElectron(t)) && all.some((t) => !isElectron(t)) ? ["formulae", "balance", "states"] : ["formulae", "balance"];
}

export function equationItems(spec: ChemEquationSpec): EquationItem[] {
  return spec.items ?? defaultItems(spec);
}

function atomBalance(terms: ChemTerm[]): Map<string, number> {
  const out = new Map<string, number>();
  let charge = 0;
  for (const t of terms) {
    const c = t.coefficient ?? 1;
    if (/^e-?$/.test(normalizeChem(t.formula))) {
      charge -= c;
      continue;
    }
    const f = specFormula(t.formula);
    addAtoms(out, f.atoms, c);
    charge += f.charge * c;
  }
  out.set("charge", charge);
  return out;
}

export function validateChemEquation(spec: ChemEquationSpec): string[] {
  const problems: string[] = [];
  const all = [spec, ...(spec.alternatives ?? [])];
  for (const eq of all) {
    if (!eq.reactants.length || !eq.products.length) problems.push("an equation needs reactants and products");
    for (const t of [...eq.reactants, ...eq.products]) {
      const forms = [t.formula, ...(t.accept ?? [])];
      if (!/^e-?$/.test(normalizeChem(t.formula))) {
        for (const f of forms) problems.push(...specFormulaProblems(f));
      }
      if (t.coefficient !== undefined && !(t.coefficient > 0)) problems.push(`coefficient of ${t.formula} must be positive`);
      const states = t.state === undefined ? [] : Array.isArray(t.state) ? t.state : [t.state];
      for (const st of states) if (!(STATES as readonly string[]).includes(st)) problems.push(`unknown state symbol "${st}"`);
    }
    if (problems.length) continue;
    const a = atomBalance(eq.reactants);
    const b = atomBalance(eq.products);
    const keys = new Set([...a.keys(), ...b.keys()]);
    for (const k of keys) {
      if (Math.abs((a.get(k) ?? 0) - (b.get(k) ?? 0)) > 1e-9) {
        problems.push(`the equation isn't balanced (${k === "charge" ? "charge" : k})`);
        break;
      }
    }
  }
  const items = spec.items ?? [];
  if (new Set(items).size !== items.length) problems.push("equation items must be different");
  if (items.includes("equation") && (items.includes("formulae") || items.includes("balance"))) {
    problems.push("the equation item already includes formulae and balance");
  }
  if (equationItems(spec).includes("states") && [...spec.reactants, ...spec.products].some((t) => t.state === undefined && !isElectron(t))) {
    problems.push("marking state symbols needs a state for every species (except electrons)");
  }
  return problems;
}

export function checkChemEquation(spec: ChemEquationSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const eq = splitEquation(raw);
  if (!eq) return wrong("unreadable");
  const lefts = readSide(eq.left);
  const rights = readSide(eq.right);
  if (!lefts.length || !rights.length) return wrong("unreadable");
  const targets = [spec, ...(spec.alternatives ?? [])].map((e) => ({
    reactants: targetSide(e.reactants),
    products: targetSide(e.products)
  }));
  let best: Marked = { formulae: false, balance: false, states: false };
  const score = (m: Marked) => Number(m.formulae) * 4 + Number(m.balance) * 2 + Number(m.states);
  for (const target of targets) {
    for (const l of lefts) {
      for (const r of rights) {
        const m = markAgainst(l, r, target, spec.wholeNumbers ?? false, spec.exactCoefficients ?? false);
        if (score(m) > score(best)) best = m;
      }
    }
  }
  const arrowOk = spec.reversible !== "required" || eq.reversible;
  const items = equationItems(spec);
  const regions: Record<string, boolean> = {};
  for (const item of items) {
    regions[item] =
      item === "formulae"
        ? best.formulae
        : item === "balance"
          ? best.formulae && best.balance
          : item === "equation"
            ? best.formulae && best.balance && arrowOk
            : best.formulae && best.states;
  }
  if (!items.includes("equation") && regions.formulae !== undefined) regions.formulae = regions.formulae && arrowOk;
  const correct = Object.values(regions).every(Boolean);
  return correct ? { correct: true, regions } : { correct: false, reason: "wrong", regions };
}

/** A formula as printed: subscript counts and a superscript charge ("SO4 2-" → "SO₄²⁻", "CuSO4.5H2O" → "CuSO₄·5H₂O"). It reads back the same. */
export function prettyFormula(value: string): string {
  const read = readFormula(value);
  if (read.length && read[0].radical) return `${prettyFormula(read[0].canonical.slice(0, -1))}•`;
  const s = normalizeChem(value);
  const m = /^(.*?)(?:(?:\s|\^\{?)(\d*[+-])\}?|([+-]+))?$/.exec(s)!;
  const body = m[1]
    .split(".")
    .map((piece, i) => {
      const lead = i > 0 ? (/^\d+/.exec(piece)?.[0] ?? "") : "";
      return lead + piece.slice(lead.length).replace(/\d/g, (d) => SUB[Number(d)]);
    })
    .join("·");
  const charge = (m[2] ?? m[3] ?? "").replace(/\d/g, (d) => SUP[Number(d)]).replace(/\+/g, "⁺").replace(/-/g, "⁻");
  return body + charge;
}

/** An equation that marks as correct, written as a student would: "2H₂(g) + O₂(g) → 2H₂O(l)". */
export function canonicalChemEquation(spec: ChemEquationSpec): string {
  const side = (terms: ChemTerm[]) =>
    terms
      .map((t) => {
        const c = t.coefficient ?? 1;
        const state = t.state === undefined ? "" : `(${Array.isArray(t.state) ? t.state[0] : t.state})`;
        return `${c === 1 ? "" : c}${/^e-?$/.test(normalizeChem(t.formula)) ? "e⁻" : prettyFormula(t.formula)}${state}`;
      })
      .join(" + ");
  return `${side(spec.reactants)} ${spec.reversible === "required" ? "⇌" : "→"} ${side(spec.products)}`;
}

// ---------- word equations ----------

function normalizeName(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\((s|l|g|aq)\)/g, " ")
    .replace(/sulph/g, "sulf")
    .replace(/aluminum/g, "aluminium")
    .replace(/[^a-z0-9()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readNames(side: string): string[] {
  return side
    .split(/\s*\+\s*|\s+and\s+/i)
    .map(normalizeName)
    .filter(Boolean);
}

function namesMatch(typed: string[], target: string[][]): boolean {
  if (typed.length !== target.length) return false;
  const used = new Set<number>();
  for (const name of typed) {
    const k = target.findIndex((names, j) => !used.has(j) && names.some((n) => normalizeName(n) === name));
    if (k < 0) return false;
    used.add(k);
  }
  return true;
}

export function validateWordEquation(spec: WordEquationSpec): string[] {
  const problems: string[] = [];
  if (!spec.reactants.length || !spec.products.length) problems.push("a word equation needs reactants and products");
  for (const names of [...spec.reactants, ...spec.products]) if (!names.some((n) => normalizeName(n))) problems.push("every species needs a name");
  return problems;
}

export function checkWordEquation(spec: WordEquationSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const parts = raw.normalize("NFKC").split(/\s*(?:→|⟶|-+>|=|⇌|<=>)\s*/);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return wrong("unreadable");
  const regions = {
    reactants: namesMatch(readNames(parts[0]), spec.reactants),
    products: namesMatch(readNames(parts[1]), spec.products)
  };
  return regions.reactants && regions.products ? { correct: true, regions } : { correct: false, reason: "wrong", regions };
}

export const canonicalWordEquation = (spec: WordEquationSpec): string =>
  `${spec.reactants.map((n) => n[0]).join(" + ")} → ${spec.products.map((n) => n[0]).join(" + ")}`;

// ---------- electronic configurations ----------

function readShells(raw: string): number[] | null {
  const s = normalizeChem(raw).replace(/\s*([.,\-])\s*/g, "$1");
  if (!/^\d+([.,\s-]\d+)*$/.test(s)) return null;
  const shells = s.split(/[.,\s-]/).map(Number);
  return shells.every((n) => Number.isInteger(n) && n > 0) ? shells : null;
}

const CORES: Record<string, string> = {
  He: "1s2",
  Ne: "1s2 2s2 2p6",
  Ar: "1s2 2s2 2p6 3s2 3p6",
  Kr: "1s2 2s2 2p6 3s2 3p6 3d10 4s2 4p6"
};
const CAPACITY: Record<string, number> = { s: 2, p: 6, d: 10, f: 14 };

function readOrbitals(raw: string): Map<string, number> | null {
  let s = normalizeChem(raw);
  const core = /^\[(He|Ne|Ar|Kr)\]\s*/.exec(s);
  if (core) s = `${CORES[core[1]]} ${s.slice(core[0].length)}`;
  const out = new Map<string, number>();
  const tokens = s.replace(/\^/g, "").match(/\d[spdf]\d+|\S+/g) ?? [];
  for (const tok of tokens) {
    const m = /^(\d)([spdf])(\d+)$/.exec(tok);
    if (!m) return null;
    const key = m[1] + m[2];
    const n = Number(m[3]);
    if (out.has(key) || n > CAPACITY[m[2]]) return null;
    if (n === 0) continue; // 4s0: an empty sub-shell, as mark schemes allow for ions
    out.set(key, n);
  }
  return out.size ? out : null;
}

export function validateElectronConfig(spec: ElectronConfigSpec): string[] {
  const ok = spec.notation === "orbitals" ? readOrbitals(spec.value) : readShells(spec.value);
  return ok ? [] : [`can't read the configuration "${spec.value}"`];
}

export function checkElectronConfig(spec: ElectronConfigSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  if (spec.notation === "orbitals") {
    const typed = readOrbitals(raw);
    if (!typed) return wrong("unreadable");
    return sameAtoms(typed, readOrbitals(spec.value)!) ? CORRECT : wrong("wrong");
  }
  const typed = readShells(raw);
  if (!typed) return wrong("unreadable");
  const target = readShells(spec.value)!;
  return typed.length === target.length && typed.every((n, i) => n === target[i]) ? CORRECT : wrong("wrong");
}

// ---------- shared ----------

export function validateChemistry(spec: ChemistrySpec): string[] {
  switch (spec.type) {
    case "chem-formula":
      return validateChemFormula(spec);
    case "chem-equation":
      return validateChemEquation(spec);
    case "word-equation":
      return validateWordEquation(spec);
    case "electron-config":
      return validateElectronConfig(spec);
  }
}

export function checkChemistry(spec: ChemistrySpec, raw: string): CheckResult {
  switch (spec.type) {
    case "chem-formula":
      return checkChemFormula(spec, raw);
    case "chem-equation":
      return checkChemEquation(spec, raw);
    case "word-equation":
      return checkWordEquation(spec, raw);
    case "electron-config":
      return checkElectronConfig(spec, raw);
  }
}

export function canonicalChemistry(spec: ChemistrySpec): string {
  switch (spec.type) {
    case "chem-formula":
      return prettyFormula(spec.value);
    case "chem-equation":
      return canonicalChemEquation(spec);
    case "word-equation":
      return canonicalWordEquation(spec);
    case "electron-config":
      return spec.value;
  }
}

/** Items a chemistry box is marked on, for the regions rule; null if it isn't marked item by item. */
export function chemistryItemCount(spec: ChemistrySpec): number | null {
  if (spec.type === "chem-equation") return equationItems(spec).length;
  if (spec.type === "word-equation") return 2;
  return null;
}
