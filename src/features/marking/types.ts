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
};

export type ExactSpec = {
  type: "exact";
  /** The exact value as an expression, e.g. "2sqrt(3)", "12pi", "7/4". */
  value: string;
  /** Fraction must be in its lowest terms (mixed or improper both fine). */
  simplestFraction?: boolean;
  /** Surds must be simplified: √12 → 2√3. */
  simplestSurd?: boolean;
  /** No surd left in a denominator. */
  rationalised?: boolean;
};

export type ExpressionForm = "any" | "expanded" | "factorised" | "simplified";

export type ExpressionSpec = {
  type: "expression";
  value: string;
  variables: string[];
  form?: ExpressionForm; // default any
};

export type EquationSpec = {
  type: "equation";
  /** e.g. "y = 2x + 3". Any rearrangement or non-zero multiple is accepted. */
  value: string;
  variables: string[];
};

export type InequalitySpec = {
  type: "inequality";
  variable: string;
  /** e.g. "x > 3", "-2 < x <= 5", "x < -1 or x >= 4". */
  value: string;
};

export type TextSpec = {
  type: "text";
  /** Accepted answers; compared ignoring case, spacing and a trailing full stop. */
  accept: string[];
};

/** Specs that can be used for a single element inside a set, tuple or matrix. */
export type ItemSpec = NumberSpec | ExactSpec | ExpressionSpec | TextSpec;

export type SetSpec = { type: "set"; items: ItemSpec[] };
export type TupleSpec = { type: "tuple"; items: ItemSpec[] };
export type MatrixSpec = { type: "matrix"; rows: ItemSpec[][] };

export type AnswerSpec =
  | NumberSpec
  | ExactSpec
  | ExpressionSpec
  | EquationSpec
  | InequalitySpec
  | TextSpec
  | SetSpec
  | TupleSpec
  | MatrixSpec;

/** What the student entered: one box, a list of boxes, or a grid of boxes. */
export type AnswerInput = string | string[] | string[][];

/** Why an answer was marked wrong. Drives the feedback a student sees. */
export type WrongReason =
  | "empty" // nothing entered
  | "unreadable" // couldn't be read as an answer of this type
  | "wrong" // readable but not equal to the answer
  | "not-exact" // a decimal approximation where an exact value is needed
  | "form" // equal value but not in the form asked for (e.g. not fully factorised)
  | "standard-form" // equal value but not written in standard form
  | "units" // a unit that isn't accepted
  | "unknown-variable" // uses a letter the question doesn't
  | "count"; // wrong number of items in a set, list or matrix

export type CheckResult = { correct: true } | { correct: false; reason: WrongReason };

export const CORRECT: CheckResult = { correct: true };
export const wrong = (reason: WrongReason): CheckResult => ({ correct: false, reason });
