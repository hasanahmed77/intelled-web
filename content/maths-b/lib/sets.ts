/**
 * Helpers for Sets templates: sets of whole numbers described by a property
 * (as in Pearson papers: {prime numbers}, {factors of 24}, ...), set
 * operations, Venn regions, and formatting for question text and answers.
 */
import type { Rng } from "@/shared/lib/rng";
import type { NumberSpec, SetSpec, VennLayout, VennSpec } from "@/features/marking/types";

export type NumberSet = number[];

export type Property = {
  /** As written inside braces in the question, e.g. "factors of 24". */
  label: string;
  test: (n: number) => boolean;
  /** A mistake students make with this property, if any (for feedback). */
  trap?: { test: (n: number) => boolean; feedback: string };
};

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
};
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));
const isCube = (n: number) => Number.isInteger(Math.round(Math.cbrt(n))) && Math.round(Math.cbrt(n)) ** 3 === n;

export const PROPERTIES = {
  prime: (): Property => ({
    label: "prime numbers",
    test: isPrime,
    trap: { test: (n) => isPrime(n) || n === 1, feedback: "1 is not a prime number: a prime has exactly two factors." }
  }),
  even: (): Property => ({ label: "even numbers", test: (n) => n % 2 === 0 }),
  odd: (): Property => ({ label: "odd numbers", test: (n) => n % 2 === 1 }),
  square: (): Property => ({
    label: "square numbers",
    test: isSquare,
    trap: { test: (n) => isSquare(n) && n !== 1, feedback: "1 is a square number: 1 = 1²." }
  }),
  cube: (): Property => ({ label: "cube numbers", test: isCube }),
  multiples: (k: number): Property => ({ label: `multiples of ${k}`, test: (n) => n % k === 0 }),
  factors: (k: number): Property => ({
    label: `factors of ${k}`,
    test: (n) => k % n === 0,
    trap: { test: (n) => k % n === 0 && n !== 1 && n !== k, feedback: `The factors of ${k} include 1 and ${k} itself.` }
  }),
  greater: (k: number): Property => ({ label: `numbers greater than ${k}`, test: (n) => n > k }),
  less: (k: number): Property => ({ label: `numbers less than ${k}`, test: (n) => n < k })
};

/** A random property suited to a universal set running up to `max`. */
export function randomProperty(rng: Rng, max: number, exclude: string[] = []): Property {
  const choices: Array<() => Property> = [
    PROPERTIES.prime,
    PROPERTIES.even,
    PROPERTIES.odd,
    PROPERTIES.square,
    () => PROPERTIES.multiples(rng.pick([3, 4, 5].filter((k) => k * 2 <= max))),
    () => PROPERTIES.factors(rng.pick([12, 18, 20, 24, 30, 36].filter((k) => k <= max * 3))),
    () => PROPERTIES.greater(rng.int(Math.floor(max / 3), Math.floor((2 * max) / 3)))
  ];
  for (let i = 0; i < 50; i += 1) {
    const p = rng.pick(choices)();
    if (!exclude.includes(p.label)) return p;
  }
  return PROPERTIES.even();
}

/** Consecutive whole numbers from `from` to `to`. */
export const range = (from: number, to: number): NumberSet => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const filter = (universe: NumberSet, p: Property): NumberSet => universe.filter(p.test);
export const union = (a: NumberSet, b: NumberSet): NumberSet => [...new Set([...a, ...b])].sort((x, y) => x - y);
export const intersect = (a: NumberSet, b: NumberSet): NumberSet => a.filter((x) => b.includes(x));
export const complement = (universe: NumberSet, a: NumberSet): NumberSet => universe.filter((x) => !a.includes(x));

/** "{2, 3, 5}" for question text (inside \( \)). */
export const braces = (s: NumberSet) => `\\{${s.join(", ")}\\}`;
/** "2, 3, 5" for showing an answer. */
export const listed = (s: NumberSet) => s.join(", ");

export const numberSpec = (value: number): NumberSpec => ({ type: "number", value });
export const setSpec = (s: NumberSet): SetSpec => ({ type: "set", items: s.map(numberSpec) });

/** Region keys and members for 2 or 3 sets over a universal set. */
export function regionsOf(universe: NumberSet, sets: Record<string, NumberSet>): Record<string, NumberSet> {
  const labels = Object.keys(sets);
  const out: Record<string, NumberSet> = {};
  for (const n of universe) {
    const key = labels.filter((l) => sets[l].includes(n)).join("") || "none";
    (out[key] ??= []).push(n);
  }
  return out;
}

/** Layout that fits the sets: a row if the first and last of three never meet. */
export function layoutFor(sets: Record<string, NumberSet>): VennLayout {
  const lists = Object.values(sets);
  if (lists.length === 3 && intersect(lists[0], lists[2]).length === 0) return "row";
  return "overlap";
}

/** An element Venn answer for the given sets. Every region of the layout appears (empty ones as {}). */
export function elementVenn(universe: NumberSet, sets: Record<string, NumberSet>, layout: VennLayout, keys: string[]): VennSpec {
  const members = regionsOf(universe, sets);
  return {
    type: "venn",
    sets: Object.keys(sets),
    layout,
    regions: Object.fromEntries(keys.map((k) => [k, setSpec(members[k] ?? [])]))
  };
}

/** Members a student would list if they made the property's typical mistake (null if no difference). */
export function trapSet(universe: NumberSet, p: Property): NumberSet | null {
  if (!p.trap) return null;
  const wrong = universe.filter(p.trap.test);
  const right = universe.filter(p.test);
  return wrong.length === right.length && wrong.every((x, i) => x === right[i]) ? null : wrong;
}

export const SET_LETTERS = [["A", "B", "C"], ["P", "Q", "R"], ["E", "F", "G"], ["L", "M", "N"], ["X", "Y", "Z"]];

/** A set expression such as A ∩ B′ or (A ∪ B)′. */
export type SetExpr =
  | { op: "set"; name: string }
  | { op: "comp"; arg: SetExpr }
  | { op: "and" | "or"; left: SetExpr; right: SetExpr };

export const S = (name: string): SetExpr => ({ op: "set", name });
export const not = (arg: SetExpr): SetExpr => ({ op: "comp", arg });
export const and = (left: SetExpr, right: SetExpr): SetExpr => ({ op: "and", left, right });
export const or = (left: SetExpr, right: SetExpr): SetExpr => ({ op: "or", left, right });

/** Is an element with this membership (set name -> in it?) in the expression? */
export function contains(expr: SetExpr, member: (name: string) => boolean): boolean {
  switch (expr.op) {
    case "set":
      return member(expr.name);
    case "comp":
      return !contains(expr.arg, member);
    case "and":
      return contains(expr.left, member) && contains(expr.right, member);
    case "or":
      return contains(expr.left, member) || contains(expr.right, member);
  }
}

export function evaluate(expr: SetExpr, universe: NumberSet, sets: Record<string, NumberSet>): NumberSet {
  return universe.filter((n) => contains(expr, (name) => sets[name].includes(n)));
}

/** Venn region keys ("A", "AB", "none", ...) that make up the expression. */
export function regionsIn(expr: SetExpr, regionKeys: string[]): string[] {
  return regionKeys.filter((key) => contains(expr, (name) => key !== "none" && key.includes(name)));
}

/** LaTeX, e.g. A \cap B' or (A \cup B)'. Brackets only where needed. */
export function latex(expr: SetExpr): string {
  // brackets around a union/intersection, except in a chain of the same
  // operation: A ∩ B ∩ C, as Pearson writes it
  const wrap = (e: SetExpr, parent?: "and" | "or") =>
    (e.op === "and" || e.op === "or") && e.op !== parent ? `(${latex(e)})` : latex(e);
  switch (expr.op) {
    case "set":
      return expr.name;
    case "comp":
      return `${wrap(expr.arg)}'`;
    case "and":
      return `${wrap(expr.left, "and")} \\cap ${wrap(expr.right, "and")}`;
    case "or":
      return `${wrap(expr.left, "or")} \\cup ${wrap(expr.right, "or")}`;
  }
}

/** A set expression at a difficulty, over two or three set names. */
export function randomExpr(rng: Rng, names: string[], difficulty: "easy" | "medium" | "hard"): SetExpr {
  const [a, b, c] = rng.shuffle(names.slice(0, 2)).concat(names.slice(2));
  if (difficulty === "easy") return rng.pick([and(S(a), S(b)), or(S(a), S(b))]);
  if (difficulty === "medium") {
    return rng.pick([not(S(a)), and(S(a), not(S(b))), or(not(S(a)), S(b)), not(and(S(a), S(b)))]);
  }
  if (!c) return rng.pick([not(or(S(a), S(b))), and(not(S(a)), not(S(b))), or(not(S(a)), not(S(b)))]);
  return rng.pick([
    not(or(S(a), S(b))),
    and(and(S(a), S(b)), not(S(c))),
    and(not(S(a)), and(S(b), S(c))),
    or(S(a), and(S(b), S(c))),
    and(not(or(S(a), S(b))), S(c))
  ]);
}

/** Plain words for an expression, for explanations. */
export function describe(expr: SetExpr): string {
  switch (expr.op) {
    case "set":
      return `in ${expr.name}`;
    case "comp":
      return expr.arg.op === "set" ? `outside ${expr.arg.name}` : `not (${describe(expr.arg)})`;
    case "and":
    case "or": {
      const word = expr.op;
      // bracket a mixed and/or child so "F ∪ (E ∩ G)" doesn't read as "(F ∪ E) ∩ G"
      const side = (e: SetExpr) => ((e.op === "and" || e.op === "or") && e.op !== word ? `(${describe(e)})` : describe(e));
      return `${side(expr.left)} ${word} ${side(expr.right)}`;
    }
  }
}

/** A universal set of whole numbers with 2 or 3 named sets, listed (easy) or by property. */
export type SetsSetup = {
  universe: NumberSet;
  names: string[];
  properties: (Property | null)[]; // null = listed
  sets: Record<string, NumberSet>;
};

export function pickSets(rng: Rng, difficulty: "easy" | "medium" | "hard", count: 2 | 3): SetsSetup {
  const start = rng.pick([1, 1, 2, 3]);
  const universe = range(start, start + rng.int(9, 14));
  const max = universe[universe.length - 1];
  const names = rng.pick(SET_LETTERS).slice(0, count);
  const properties: (Property | null)[] = [];
  const sets: Record<string, NumberSet> = {};
  for (const name of names) {
    if (difficulty === "easy") {
      properties.push(null);
      sets[name] = rng.shuffle(universe).slice(0, rng.int(3, 6)).sort((a, b) => a - b);
    } else {
      const p = randomProperty(rng, max, properties.filter(Boolean).map((x) => x!.label));
      properties.push(p);
      sets[name] = filter(universe, p);
    }
  }
  if (difficulty === "easy") {
    // listed sets: control the overlap (1 to 3 shared members) so A ∩ B isn't almost always a single number
    const pool = rng.shuffle(universe);
    const shared = rng.pick([1, 2, 2, 3]);
    const onlyA = rng.int(2, 4);
    const onlyB = rng.int(1, 3);
    const [a, b] = names;
    const sorted = (xs: number[]) => [...xs].sort((x, y) => x - y);
    sets[a] = sorted(pool.slice(0, shared + onlyA));
    sets[b] = sorted([...pool.slice(0, shared), ...pool.slice(shared + onlyA, shared + onlyA + onlyB)]);
  }
  return { universe, names, properties, sets };
}

/** Each set non-trivial: at least 2 members and not (nearly) everything. */
export const setsAreSensible = ({ universe, sets }: SetsSetup) =>
  Object.values(sets).every((s) => s.length >= 2 && s.length < universe.length - 1);

/** "ℰ = {…}" and one line per set, for the question stem. */
export function setsStem({ universe, names, properties, sets }: SetsSetup): string {
  const lines = names.map((name, i) =>
    properties[i] ? `\\(${name} = \\{\\text{${properties[i]!.label}}\\}\\)` : `\\(${name} = ${braces(sets[name])}\\)`
  );
  return [`ℰ \\(= ${braces(universe)}\\)`, ...lines].join("\n");
}

/** "A = {…}, B = {…}" with every set listed, for explanations. */
export const setsListed = ({ names, sets }: SetsSetup) => names.map((n) => `\\(${n} = ${braces(sets[n])}\\)`).join(", ");

/** Answers a student would give with each property's typical mistake, if different from the right one. */
export function trapAnswers(setup: SetsSetup, answerFor: (sets: Record<string, NumberSet>) => NumberSet) {
  const right = answerFor(setup.sets);
  const same = (a: NumberSet, b: NumberSet) => a.length === b.length && a.every((x, i) => x === b[i]);
  return setup.properties.flatMap((p, i) => {
    if (!p) return [];
    const wrongSet = trapSet(setup.universe, p);
    if (!wrongSet) return [];
    const wrongAnswer = answerFor({ ...setup.sets, [setup.names[i]]: wrongSet });
    return same(wrongAnswer, right) ? [] : [{ answer: wrongAnswer, feedback: p.trap!.feedback }];
  });
}
