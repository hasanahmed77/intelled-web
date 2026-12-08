// NPF6: pick numbers of a kind from a list (pattern catalogue: number-and-factors.md).
// Easy: the one natural number. Medium: the integers or the irrational numbers. Hard: the rational numbers, with traps.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { AnswerSpec, ExactSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { gcd } from "../../../lib/number";

type Kind = "natural" | "negative" | "fraction" | "decimal" | "root-of-square" | "irrational";

type Entry = {
  latex: string;
  /** Exact value for the marking engine. */
  value: string;
  kind: Kind;
  /** Why it is (or isn't) what it looks like, for the explanation. */
  note?: string;
};

type Ask = "natural" | "integers" | "irrational" | "rational";

type Params = { entries: Entry[]; ask: Ask };

const NON_SQUARES = [2, 3, 5, 6, 7, 10, 11, 13, 15];

function natural(rng: Rng): Entry {
  const n = rng.int(2, 19);
  return { latex: `${n}`, value: `${n}`, kind: "natural" };
}

function rootOfSquare(rng: Rng): Entry {
  const k = rng.int(2, 9);
  return { latex: `\\sqrt{${k * k}}`, value: `${k}`, kind: "root-of-square", note: `\\(\\sqrt{${k * k}} = ${k}\\), a whole number` };
}

function negative(rng: Rng): Entry {
  const n = rng.int(1, 12);
  return { latex: `-${n}`, value: `-${n}`, kind: "negative" };
}

function fraction(rng: Rng): Entry {
  const b = rng.pick([3, 4, 5, 7, 8, 9]);
  // in lowest terms, and not a whole number
  const tops = Array.from({ length: 2 * b - 1 }, (_, i) => i + 1).filter((a) => gcd(a, b) === 1);
  const a = rng.pick(tops);
  const sign = rng.bool(0.3) ? "-" : "";
  return { latex: `${sign}\\frac{${a}}{${b}}`, value: `${sign}${a}/${b}`, kind: "fraction" };
}

function decimal(rng: Rng): Entry {
  const d = rng.pick(["0.75", "2.4", "-1.5", "0.125", "3.6", "-0.2"]);
  return { latex: d, value: d, kind: "decimal" };
}

function irrational(rng: Rng): Entry {
  const choice = rng.int(0, 3);
  if (choice === 0) return { latex: "\\pi", value: "pi", kind: "irrational" };
  if (choice === 1) {
    const n = rng.pick([2, 3]);
    return { latex: `${n}\\pi`, value: `${n}pi`, kind: "irrational" };
  }
  const n = rng.pick(NON_SQUARES);
  if (choice === 2) return { latex: `\\sqrt{${n}}`, value: `sqrt(${n})`, kind: "irrational" };
  return { latex: `1 + \\sqrt{${n}}`, value: `1 + sqrt(${n})`, kind: "irrational" };
}

const TRAPS: Entry[] = [
  { latex: "3.14", value: "3.14", kind: "decimal", note: "3.14 is a terminating decimal, \\(\\frac{314}{100}\\), so it is rational (it is close to \\(\\pi\\), but it isn't \\(\\pi\\))" },
  { latex: "\\frac{22}{7}", value: "22/7", kind: "fraction", note: "\\(\\frac{22}{7}\\) is a fraction of whole numbers, so it is rational (it is only close to \\(\\pi\\))" },
  { latex: "\\sqrt{\\frac{4}{9}}", value: "2/3", kind: "fraction", note: "\\(\\sqrt{\\frac{4}{9}} = \\frac{2}{3}\\)" }
];

function isWanted(kind: Kind, ask: Ask): boolean {
  switch (ask) {
    case "natural":
      return kind === "natural" || kind === "root-of-square";
    case "integers":
      return kind === "natural" || kind === "root-of-square" || kind === "negative";
    case "irrational":
      return kind === "irrational";
    case "rational":
      return kind !== "irrational";
  }
}

const exact = (value: string): ExactSpec => ({ type: "exact", value });

const ASKED: Record<Ask, string> = {
  natural: "the natural number",
  integers: "all the integers",
  irrational: "all the irrational numbers",
  rational: "all the rational numbers"
};

const DEFINITION: Record<Ask, string> = {
  natural: "Natural numbers are the counting numbers 1, 2, 3, …; negatives, fractions and decimals that aren't whole aren't natural.",
  integers: "Integers are the whole numbers, positive, negative or zero.",
  irrational: "An irrational number can't be written as a fraction of two integers: roots of numbers that aren't square numbers, and \\(\\pi\\), are irrational.",
  rational: "A rational number can be written as a fraction of two integers: that includes every integer, every terminating decimal and the root of a square number."
};

function pickEntries(rng: Rng, difficulty: Difficulty, ask: Ask): Entry[] {
  if (difficulty === "easy") {
    return [rng.bool() ? natural(rng) : rootOfSquare(rng), negative(rng), fraction(rng), decimal(rng), irrational(rng)];
  }
  if (difficulty === "medium") {
    return ask === "irrational"
      ? [irrational(rng), irrational(rng), rootOfSquare(rng), fraction(rng), decimal(rng), negative(rng)]
      : [natural(rng), rootOfSquare(rng), negative(rng), fraction(rng), decimal(rng), irrational(rng)];
  }
  return [rng.pick(TRAPS), rootOfSquare(rng), negative(rng), fraction(rng), irrational(rng), irrational(rng)];
}

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-number-kinds",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF6: pick the natural numbers, integers, rational or irrational numbers from a list",
  pick: (rng, difficulty) => {
    const ask: Ask = difficulty === "easy" ? "natural" : difficulty === "medium" ? rng.pick(["integers", "irrational"] as const) : "rational";
    return { entries: rng.shuffle(pickEntries(rng, difficulty, ask)), ask };
  },
  accept: ({ entries, ask }) => {
    const values = entries.map((e) => e.value);
    const wanted = entries.filter((e) => isWanted(e.kind, ask));
    // no repeated values (√9 and 3 together), and the right number of answers
    return new Set(values).size === values.length && (ask === "natural" ? wanted.length === 1 : wanted.length >= 2 && wanted.length < entries.length);
  },
  build: ({ entries, ask }) => {
    const list = entries.map((e) => `\\(${e.latex}\\)`).join(",   ");
    const wanted = entries.filter((e) => isWanted(e.kind, ask));
    const notes = entries.filter((e) => e.note).map((e) => e.note as string);
    const answer: AnswerSpec = ask === "natural" ? { type: "number", value: Number(wanted[0].value) } : { type: "set", items: wanted.map((e) => exact(e.value)) };
    const answerText = wanted.map((e) => (e.kind === "root-of-square" ? `\\(${e.latex}\\) (\\(= ${e.value}\\))` : `\\(${e.latex}\\)`)).join(", ");
    const trapped = entries.filter((e) => e.note && isWanted(e.kind, ask));
    // leaving out one of the numbers that only looks like it doesn't belong
    const commonErrors =
      ask === "natural"
        ? entries
            .filter((e) => e.kind === "negative")
            .map((e) => ({ match: { type: "number" as const, value: Number(e.value) }, feedback: "Natural numbers are the counting numbers 1, 2, 3, …, so negative numbers aren't natural." }))
        : wanted.length > 1
          ? trapped.map((t) => ({
              match: { type: "set" as const, items: wanted.filter((e) => e !== t).map((e) => exact(e.value)) },
              feedback: `\\(${t.latex}\\) belongs in the list too: ${t.note}.`
            }))
          : [];
    return {
      stem: `Here is a list of numbers:\n${list}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `From the list, write down ${ASKED[ask]}.`,
          boxes: [{ id: "answer", label: ask === "natural" ? "Natural number:" : "Numbers:", answer, commonErrors }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${answerText}${ask === "natural" ? "" : " (all of them and no others, in any order)"}`],
          explanation: `${DEFINITION[ask]}${notes.length ? ` ${notes.map((n) => `${n[0].toUpperCase()}${n.slice(1)}`).join(". ")}.` : ""} So the answer is ${answerText}.`
        }
      ]
    };
  }
});
