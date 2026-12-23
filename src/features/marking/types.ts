/**
 * Answer specifications: what a correct answer is and how strictly to check it.
 * Every question part has one or more answer boxes, each with one spec.
 */

/** How close a numeric answer must be (Pearson mark schemes: cao / awrt / range). */
export type Accuracy =
  | { kind: "exact" }
  | { kind: "dp"; dp: number } // answer which rounds to `value` at dp decimal places
  | { kind: "sf"; sf: number } // answer which rounds to `value` at sf significant figures
  | { kind: "range"; min: number; max: number }; // inclusive

export type NumberSpec = {
  type: "number";
  value: number;
  accuracy?: Accuracy; // default exact
  /** Units the student may write after the number, e.g. ["cm", "centimetres"]. Without it, any trailing unit makes the answer unreadable. */
  units?: string[];
  /** Answer must be written as a × 10^n with 1 ≤ |a| < 10. */
  standardForm?: boolean;
  /**
   * How the number must be written. "plain": a single number, no working
   * ("6", not "2 × 3"). "prime-factors": a product of primes, powers allowed
   * ("2^3 × 3^2", "2 × 2 × 2 × 3 × 3"; a prime on its own is fine).
   */
  form?: NumberForm;
  /**
   * A physical quantity (M-17): `value` is in `unit.accept[0]`. The student may write any
   * accepted unit with any SI prefix, converted before comparing (25 kJ = 25 000 J), or
   * kelvin for °C. Not with `units`.
   */
  unit?: UnitRequirement;
  /** Right apart from a power of ten: marked "power-of-ten", which loses one mark, not all (Pearson's "−1 POT"). */
  pot?: boolean;
  /** A ratio such as efficiency: `value` is the decimal, and the same value as a percentage is also right (0.25 or 25%). */
  ratio?: boolean;
  /** A ratio asked for as "x : 1" (current ratio): 1.8, 1.8:1 and 1.8 to 1 are all right. */
  toOne?: boolean;
  /** Other values that are also right, to the same accuracy (Pearson allows g = 9.8, 9.81 or 10). */
  alternatives?: number[];
};

export type UnitRequirement = {
  /** Accepted units, e.g. ["J"], ["kg m/s", "N s"], ["Pa", "N/m^2"], ["J/kg °C"]. */
  accept: string[];
  /** The student must write a unit. Otherwise a bare number is read in accept[0] (the answer line prints it). */
  required?: boolean;
  /** Take the unit from this box of the same part (a separate "unit" box): the value is read in the student's own unit. */
  box?: string;
};

/** "Give the unit" (M-17): marked on its own. Any SI prefix on an accepted unit is right unless prefixes is false. */
export type UnitSpec = {
  type: "unit";
  accept: string[];
  prefixes?: boolean;
};

export type NumberForm = "plain" | "prime-factors";

export type ExactSpec = {
  type: "exact";
  /** The exact value as an expression, e.g. "2sqrt(3)", "12pi", "7/4". */
  value: string;
  /** Fraction must be in its lowest terms (mixed or improper both fine). */
  simplestFraction?: boolean;
  /** With simplestFraction: an equal terminating decimal is also right (Pearson's "oe"), e.g. 1.5 for 3/2. */
  decimalOk?: boolean;
  /** Surds must be simplified: √12 → 2√3. */
  simplestSurd?: boolean;
  /** No surd left in a denominator. */
  rationalised?: boolean;
  /**
   * Pearson's "in the form" for surds, whole numbers a and b:
   * - "a+b√c": a whole number plus whole multiples of simplified surds (1 + 2√2, 5√3 − 4)
   * - "a+√b":  a whole number plus one surd with no multiplier (13 + √175)
   * No fractions in either.
   */
  form?: SurdForm;
};

export type SurdForm = "a+b√c" | "a+√b";

/**
 * "expanded": no brackets and like terms collected ("expand and simplify").
 * "factorised": fully factorised over the integers: no common factor left in a bracket (x(9 + 12xy) isn't).
 * "simplified": no more complicated than the expected answer.
 * "prime-factors": a product of primes with any powers, e.g. 2^2 × 3^(x+1) (not 4 × 3^(x+1)).
 */
/** fraction: a single fraction in its lowest terms (one letter): no number or bracket common to the top and bottom. */
export type ExpressionForm = "any" | "expanded" | "factorised" | "simplified" | "prime-factors" | "fraction";

export type ExpressionSpec = {
  type: "expression";
  value: string;
  variables: string[];
  form?: ExpressionForm; // default any
  /** The letter this expression is a formula for (change of subject): "d = …" or "… = d" is also accepted. Not one of the variables. */
  subject?: string;
  /**
   * An indefinite integral: the answer must add a constant (+ c, + C, + k: any letter that isn't
   * a variable or e). `value` is written without it. A missing constant is marked "constant".
   */
  plusConstant?: boolean;
};

export type EquationSpec = {
  type: "equation";
  /** e.g. "y = 2x + 3". Any rearrangement or non-zero multiple is accepted. */
  value: string;
  variables: string[];
  /**
   * "with integer coefficients": every number written is a whole number, with no fractions,
   * decimals, surds, π or e (2x² − 7x + 3 = 0, not x² − 3.5x + 1.5 = 0). Marked "form" otherwise.
   */
  integerCoefficients?: boolean;
};

export type InequalitySpec = {
  type: "inequality";
  variable: string;
  /** e.g. "x > 3", "-2 < x <= 5", "x < -1 or x >= 4". */
  value: string;
  /**
   * An inequality in several letters (a region on a graph), e.g. "y <= x + 3" or a curved
   * boundary "y <= 2x^2 - 3x + 1" with ["x", "y"]: any rearrangement or positive multiple is
   * accepted ("y - x <= 3", "x >= y - 3").
   * `variable` is then just the letter the answer box starts with.
   */
  variables?: string[];
  /** With `variables`: accept < for <= and > for >= (Pearson condones strict inequalities for regions). */
  condoneStrict?: boolean;
  /**
   * Other ways to write `variable` in the answer, e.g. ["f(x)"] for a range "f(x) ≥ 3" with
   * variable "y". Spaces and \left / \right around brackets are allowed. Not with `variables`.
   */
  aliases?: string[];
};

export type TextSpec = {
  type: "text";
  /** Accepted answers; compared ignoring case, spacing and a trailing full stop. */
  accept: string[];
};

/** Any exact irrational value strictly between min and max ("write down an irrational number between 3 and 4"). */
export type IrrationalSpec = {
  type: "irrational";
  min: number;
  max: number;
};

/** Specs that can be used for a single element inside a set, tuple or matrix. */
export type ItemSpec = NumberSpec | ExactSpec | ExpressionSpec | TextSpec;

export type SetSpec = { type: "set"; items: ItemSpec[] };
export type TupleSpec = {
  type: "tuple";
  items: ItemSpec[];
  /**
   * Vectors whose answer isn't unique (every item a number or exact value):
   * - "parallel": any non-zero multiple of the expected vector (a line's direction)
   * - { along: direction }: any point on the line through the expected point with this direction
   */
  vector?: "parallel" | { along: string[] };
};
export type MatrixSpec = { type: "matrix"; rows: ItemSpec[][] };

/**
 * Venn diagram layouts:
 * - overlap: every pair of sets overlaps (the usual 2- or 3-circle diagram)
 * - row:     three circles in a row; the outer two (first and last set) don't meet
 * - nested:  the second set sits inside the first (2 sets)
 */
export type VennLayout = "overlap" | "row" | "nested";

/**
 * What goes in one region: a list of elements (a set, may be empty), or a
 * count (a number, or an expression such as 39 - x).
 */
export type VennRegionSpec = SetSpec | NumberSpec | ExpressionSpec;

export type VennSpec = {
  type: "venn";
  /** Set labels in order, single capital letters, e.g. ["A", "B", "C"]. */
  sets: string[];
  layout: VennLayout;
  /**
   * Every region of the layout, keyed by the sets it is inside, in label order:
   * "A", "B", "AB", "ABC", ... and "none" for outside all sets.
   */
  regions: Record<string, VennRegionSpec>;
};

/**
 * One mark-scheme point of a written answer. `accept` and `reject` are
 * phrasings: lists of concepts that must all appear in one sentence; a concept
 * is alternatives separated by "|" (see answers/written.ts).
 */
export type WrittenPoint = {
  id: string;
  /** The mark-scheme point, shown to the student when they miss it. */
  text: string;
  accept: string[][];
  /** Phrasings that cancel the point (a wrong idea stated alongside the right one). */
  reject?: string[][];
};

/** An "explain/describe" answer in sentences, marked point by point (M-12). */
export type WrittenSpec = {
  type: "written";
  points: WrittenPoint[];
  /** An answer that meets every point by the rules alone; shown as the model answer. */
  modelAnswer: string;
};

/**
 * One option to choose (M-13). The id is sent by the browser, so it must not give the answer
 * away: use the option's own words ("series", "step-up"), never "correct" or "a".
 */
export type ChoiceOption = {
  id: string;
  /** Plain text with inline LaTeX. */
  text?: string;
  /** A small picture from our own renderers (circuit symbols, graph shapes), with alt text. */
  svg?: string;
  alt?: string;
  /** Why this option is wrong, shown to a student who picks it (Pearson's mark scheme notes). */
  feedback?: string;
};

/** Multiple choice (M-13): pick one option. Options are shuffled by seed unless fixedOrder. */
export type ChoiceSpec = {
  type: "choice";
  options: ChoiceOption[];
  /** The id of the right option. */
  answer: string;
  /** Keep the options in the order written (a scale such as increases / stays the same / decreases). */
  fixedOrder?: boolean;
};

/** A row, column, statement or stage in a table, matching or ordering question (M-14). */
export type ListItem = { id: string; text: string };

/**
 * A tick table (M-14): rows × columns. "one": one tick per row, and a row with more scores 0
 * (independent / dependent / control). "any": any number per row, which must match exactly
 * (which materials stop each radiation). Input: row id → ticked column ids, "a,b".
 */
export type TickTableSpec = {
  type: "tick-table";
  mode: "one" | "any";
  columns: ListItem[];
  rows: Array<ListItem & { ticks: string[] }>;
};

/** Tick every correct statement (M-14). Each wrong tick cancels a right one. Input: ticked ids. */
export type SelectSpec = {
  type: "select";
  options: ChoiceOption[];
  answers: string[];
  fixedOrder?: boolean;
};

/** Link each left item to one right item (M-14). The right column is shuffled. Input: left id → right id. */
export type MatchSpec = {
  type: "match";
  left: ListItem[];
  right: ListItem[];
  answer: Record<string, string>;
};

/** Number the stages 1 to n (M-14). Items are shown shuffled. Input: item id → its number. */
export type OrderSpec = {
  type: "order";
  items: ListItem[];
  /** Item ids in the right order. */
  answer: string[];
};

/**
 * Choosing words for a sentence (M-15): the text has a gap [[id]] for each box; each gap
 * picks from a named word list (several gaps may share one, and a word may fill more than
 * one gap). Input: gap id → the word chosen.
 */
export type GapsSpec = {
  type: "gaps";
  /** Plain text with inline LaTeX and gaps written [[id]]: "The north pole is [[pole]] the coil." */
  text: string;
  /** Word lists by name, shown in this order: { direction: ["up", "down", "into the page", …] }. */
  words: Record<string, string[]>;
  /** Each gap: its word list and the accepted word(s), the first shown as the answer. */
  gaps: Array<{ id: string; words: string; answer: string[] }>;
};

/**
 * Formula recall (M-16): "state the formula linking …". Accepted in words, symbols or a mix,
 * in any rearrangement. Units in place of quantities are refused.
 */
export type FormulaSpec = {
  type: "formula";
  /** Subject = expression, in the quantities' symbols: "v = s/t", "E = 1/2 m v^2", "n = sin(i)/sin(r)". */
  value: string;
  /** Each symbol and its names in words: { v: ["speed", "average speed"], s: ["distance", "distance moved"], t: ["time", "time taken"] }. */
  quantities: Record<string, string[]>;
  /** Other formulas that are also right, e.g. efficiency with × 100 for a percentage. */
  alternatives?: string[];
};

/** A money column of an accounting layout: { id: "dr", label: "Debit $" }. */
export type LayoutColumn = { id: string; label: string };

/** A printed line. `given`: a figure on the paper (an opening balance), not answered. `hint`: text beside the label ("$18,450"). */
export type LayoutLine = { id: string; label: string; hint?: string; given?: Record<string, number> };

/** Printed lines, then blank rows for the student's own details and figures. */
export type LayoutSection = {
  id: string;
  title?: string;
  /** Which side of an account or cash book it's on; without it the section takes the full width. */
  side?: "debit" | "credit";
  /** The money columns it uses (default: all). */
  columns?: string[];
  lines?: LayoutLine[];
  rows?: number;
  /** Show the total of each column as the student types. */
  total?: boolean;
};

/** Everything the student sees of a layout. Nothing here may depend on the answer. */
export type LayoutForm = {
  /** e.g. "Bank Account", "Trial balance at 30 April 2026". */
  title: string;
  columns: LayoutColumn[];
  /** Rows have a date. "month": the layout covers one month, so the day alone will do. */
  dates?: "any" | "month";
  /** What the details column is called (default "Details"). */
  detailsLabel?: string;
  sections: LayoutSection[];
  /** Figures may be negative or taken away: the phone keyboard needs brackets and a minus sign. */
  negatives?: boolean;
  /** Names printed in the question (customers, partners), offered as suggestions. */
  names?: string[];
};

/**
 * A figure worked out from the student's own ones: plus + the sum of times × term. A term is an entry ("cost"),
 * a whole section ("#debit", stray rows included, leaving out the entries in `but`), a number box
 * ("a/x") or an entry of an earlier layout ("a/account#charge").
 */
export type LayoutOwn = { plus?: number; terms: Array<{ ref: string; column?: string; times?: number; but?: string[] }> };

/** One expected row. For a printed line its id is the line's. */
export type LayoutEntry = {
  id: string;
  section: string;
  /** The details as the mark scheme gives them; answers/labels.ts knows the other names. */
  label: string;
  accept?: string[];
  /** "2026-03-31". */
  date?: string;
  values: Record<string, number>;
  own?: Record<string, LayoutOwn>;
  /** The sign matters (a loss, an overdraft, an adjustment to profit). */
  signed?: boolean;
  /** Taken away in its section's total (closing inventory, returns), however it's written. */
  minus?: boolean;
};

/**
 * What earns marks: every entry listed must be right. Default: details and figures together.
 * "figures": the figures alone. "details": the details alone. "dates": the dates.
 * `ownMarks`: worth this much when a figure is the student's own (Pearson's "2/1of").
 * `columns`: only these figures count, so a cash book's cash and bank balances on one row earn a mark each.
 */
export type LayoutMark = { id: string; entries: string[]; marks: number; ownMarks?: number; on?: "figures" | "details" | "dates"; columns?: string[] };

/** An accounting layout (M-26): ledger account, journal, cash book, trial balance or statement. */
export type LayoutSpec = { type: "layout"; form: LayoutForm; entries: LayoutEntry[]; marks: LayoutMark[] };

/** Why a row wasn't credited (or, for a date, what else is wrong with it). */
export type LayoutNote =
  | { kind: "old-term"; term: string }
  | {
      kind:
        | "details" | "no-details" | "method" | "amount" | "no-amount" | "unreadable" | "column" | "sign" | "date"
        | "both-sides" | "repeated" | "conflict" | "includes-extra" | "two-accounts" | "wrong-side" | "wrong-place" | "extra";
    };

/** One row the student filled in: `own` when credited on their own figure. */
export type LayoutRowResult = { ok: boolean; own?: true; entry?: string; note?: LayoutNote };
export type LayoutResult = { rows: Record<string, LayoutRowResult>; marks: Record<string, number> };

/**
 * What the rules decided about one point. "unsure" (close to the mark scheme) and "unmatched" (a
 * genuine answer with none of the mark scheme's words, perhaps the same idea in other words) need a
 * second opinion, and "met" gets one as a check. Without one, "met" stands, "unmatched" is not met
 * and "unsure" couldn't be checked. "not-met" is final.
 */
export type PointStatus = "met" | "not-met" | "unsure" | "unmatched";

import type { ChemEquationSpec, ChemFormulaSpec, ElectronConfigSpec, WordEquationSpec } from "@/features/marking/answers/chemistry";

export type { ChemEquationSpec, ChemFormulaSpec, ChemTerm, ElectronConfigSpec, EquationItem, WordEquationSpec } from "@/features/marking/answers/chemistry";

export type AnswerSpec =
  | LayoutSpec
  | ChemFormulaSpec
  | ChemEquationSpec
  | WordEquationSpec
  | ElectronConfigSpec
  | WrittenSpec
  | UnitSpec
  | ChoiceSpec
  | TickTableSpec
  | SelectSpec
  | MatchSpec
  | OrderSpec
  | GapsSpec
  | FormulaSpec
  | NumberSpec
  | ExactSpec
  | ExpressionSpec
  | EquationSpec
  | InequalitySpec
  | TextSpec
  | IrrationalSpec
  | SetSpec
  | TupleSpec
  | MatrixSpec
  | VennSpec;

/** What the student entered: one box, a list of boxes, a grid of boxes, or named boxes (Venn regions). */
export type AnswerInput = string | string[] | string[][] | Record<string, string>;

/** Why an answer was marked wrong. Drives the feedback a student sees. */
export type WrongReason =
  | "empty" // nothing entered
  | "unreadable" // couldn't be read as an answer of this type
  | "not-equation" // an equation box answered without an = sign (often the final value in a working box)
  | "wrong" // readable but not equal to the answer
  | "not-exact" // a decimal approximation where an exact value is needed
  | "form" // equal value but not in the form asked for (e.g. not fully factorised)
  | "standard-form" // equal value but not written in standard form
  | "prime-factors" // equal value but not written as a product of primes
  | "rational" // a rational number where an irrational one is asked for
  | "units" // a unit that isn't accepted
  | "no-unit" // a unit is needed and none was given
  | "power-of-ten" // right apart from a power of ten (prefix or standard form slip)
  | "unknown-quantity" // a formula with a word or symbol that isn't one of its quantities
  | "units-not-quantities" // a formula written in units ("W = J/s") instead of quantities
  | "unknown-variable" // uses a letter the question doesn't
  | "constant" // an indefinite integral without + c
  | "count"; // wrong number of items in a set, list or matrix

/** Per-region results, for answers marked item by item (Venn regions, table rows, links, stages). */
export type RegionResults = Record<string, boolean>;

/** `score`: the items credited when it isn't the number of right regions (select: right ticks − wrong ticks). */
export type CheckResult =
  | { correct: true; regions?: RegionResults; points?: Record<string, PointStatus>; score?: number; layout?: LayoutResult }
  | { correct: false; reason: WrongReason; regions?: RegionResults; points?: Record<string, PointStatus>; score?: number; layout?: LayoutResult };

export const CORRECT: CheckResult = { correct: true };
export const wrong = (reason: WrongReason): CheckResult => ({ correct: false, reason });
