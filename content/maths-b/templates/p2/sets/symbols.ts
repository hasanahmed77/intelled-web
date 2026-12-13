// S9, S1 on Paper 2: the universal set, the empty set and set symbols, with a universal set of
// numbers that includes irrationals (pattern catalogue: sets.md).
// ℰ is a list of numbers; A = {integers}, B = {irrational numbers}, C = {positive integers} (all in ℰ).
// Easy: (a) list the members of B (B1); (b) two statements to complete with ∈ ∉ ⊂ ∅ (B1 each).
// Medium: adds n(A′) (B1) and a third statement.
// Hard: as Medium, then n((A ∪ B)′) (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { ExactSpec, TextSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";

type Kind = "positive" | "negative" | "fraction" | "irrational";
type Item = { latex: string; value: string; kind: Kind };
type Params = { items: Item[]; k: number; order: number[] };

const SYMBOLS: Record<string, TextSpec> = {
  in: { type: "text", accept: ["∈", "\\in", "is a member of", "is an element of", "belongs to"] },
  notin: { type: "text", accept: ["∉", "\\notin", "is not a member of", "is not an element of", "does not belong to"] },
  subset: { type: "text", accept: ["⊂", "\\subset", "⊆", "\\subseteq", "is a subset of", "subset"] },
  empty: { type: "text", accept: ["∅", "\\emptyset", "\\varnothing", "{}", "{ }", "\\{\\}", "the empty set", "empty set"] }
};
const NON_SQUARES = [2, 3, 5, 6, 7, 10, 11];

function item(rng: Rng, kind: Kind): Item {
  if (kind === "positive") {
    const n = rng.int(1, 12);
    return { latex: `${n}`, value: `${n}`, kind };
  }
  if (kind === "negative") {
    const n = -rng.int(1, 9);
    return { latex: `${n}`, value: `${n}`, kind };
  }
  if (kind === "fraction") {
    const [a, b] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [5, 2], [7, 4]]);
    // terminating decimals only (halves, quarters, fifths)
    return b !== 3 && rng.bool() ? { latex: String(a / b), value: String(a / b), kind } : { latex: `\\frac{${a}}{${b}}`, value: `${a}/${b}`, kind };
  }
  if (rng.bool(0.3)) return { latex: "\\pi", value: "pi", kind };
  const n = rng.pick(NON_SQUARES);
  return { latex: `\\sqrt{${n}}`, value: `sqrt(${n})`, kind };
}

const exact = (value: string): ExactSpec => ({ type: "exact", value });
const isA = (i: Item) => i.kind === "positive" || i.kind === "negative";

export default defineTemplate<Params>({
  id: "mb2-sets-symbols",
  subject: "maths-b",
  paper: 2,
  topic: "sets",
  specRefs: ["2B", "2E", "2F", "2G", "2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S9, S1: a universal set of numbers with irrationals; members, complements and the symbols ∈ ∉ ⊂ ∅",
  pick: (rng) => {
    const kinds: Kind[] = ["positive", "positive", "positive", "negative", "fraction", "fraction", "irrational", "irrational", "irrational"];
    const items = kinds.map((k) => item(rng, k));
    return { items, k: rng.int(0, items.length - 1), order: rng.shuffle([0, 1, 2]) };
  },
  accept: ({ items }) => new Set(items.map((i) => i.value)).size === items.length && items.filter((i) => i.kind === "irrational").length === 3,
  build: ({ items, k, order }, difficulty) => {
    const sorted = [...items].sort((a, b) => numeric(a) - numeric(b));
    const B = sorted.filter((i) => i.kind === "irrational");
    const notA = sorted.filter((i) => !isA(i));
    const neither = sorted.filter((i) => i.kind === "fraction");
    const x = items[k];
    const xIn = x.kind === "irrational";
    const statements = [
      { text: "\\(C\\) ___ \\(A\\)", symbol: "subset", why: "every positive integer is an integer, so \\(C\\) is a subset of \\(A\\)" },
      { text: "\\(A \\cap B =\\) ___", symbol: "empty", why: "no number is both an integer and irrational, so \\(A \\cap B\\) is the empty set" },
      { text: `\\(${x.latex}\\) ___ \\(B\\)`, symbol: xIn ? "in" : "notin", why: xIn ? `\\(${x.latex}\\) is irrational, so it is a member of \\(B\\)` : `\\(${x.latex}\\) is rational, so it is not a member of \\(B\\)` }
    ];
    const chosen = (difficulty === "easy" ? order.slice(0, 2) : order).map((i) => statements[i]);
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "List the members of \\(B\\)",
        boxes: [{ id: "b", label: "\\(B =\\)", answer: { type: "set", items: B.map((i) => exact(i.value)) } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(\\{${B.map((i) => i.latex).join(", ")}\\}\\)`],
        explanation: `Roots of numbers that aren't square numbers, and \\(\\pi\\), are irrational: \\(B = \\{${B.map((i) => i.latex).join(", ")}\\}\\)`
      }
    ];
    if (difficulty !== "easy") {
      parts.push({
        id: "n",
        label: "(b)",
        stem: "Find \\(n(A')\\)",
        boxes: [{ id: "n", label: "", answer: { type: "number", value: notA.length } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${notA.length}`],
        explanation: `\\(A'\\) is everything in ℰ that is not an integer: \\(${notA.map((i) => i.latex).join(", ")}\\). That is ${notA.length} members.`
      });
    }
    chosen.forEach((s, i) => {
      const id = String.fromCharCode(99 + i + (difficulty === "easy" ? -1 : 0));
      parts.push({
        id: `s${i}`,
        label: `(${id})`,
        stem: `Use one of the symbols to complete the statement: ${s.text}`,
        boxes: [{ id: "symbol", label: "Symbol", answer: SYMBOLS[s.symbol] }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${SYMBOLS[s.symbol].accept[0]}`],
        explanation: `${s.why.charAt(0).toUpperCase()}${s.why.slice(1)}: the symbol is ${SYMBOLS[s.symbol].accept[0]}.`
      });
    });
    if (difficulty === "hard") {
      parts.push({
        id: "h",
        label: "(f)",
        stem: "Find \\(n((A \\cup B)')\\)",
        boxes: [{ id: "n2", label: "", answer: { type: "number", value: neither.length } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${neither.length}`],
        explanation: `\\(A \\cup B\\) holds the integers and the irrational numbers. What is left in ℰ is the rational numbers that aren't integers: \\(${neither.map((i) => i.latex).join(", ")}\\). That is ${neither.length}.`
      });
    }
    // letter the parts in order: (a), (b), …
    const lettered = parts.map((part, i) => ({ ...part, id: String.fromCharCode(97 + i), label: `(${String.fromCharCode(97 + i)})` }));
    return {
      stem: [
        `ℰ \\(= \\{${sorted.map((i) => i.latex).join(", ")}\\}\\)`,
        "\\(A = \\{\\text{integers}\\}\\)",
        "\\(B = \\{\\text{irrational numbers}\\}\\)",
        "\\(C = \\{\\text{positive integers}\\}\\)",
        "Here are some symbols used with sets: \\(\\in \\quad \\notin \\quad \\subset \\quad \\varnothing\\)"
      ].join("\n"),
      parts: lettered
    };
  }
});

function numeric(i: Item): number {
  if (i.value === "pi") return Math.PI;
  const r = i.value.match(/^sqrt\((\d+)\)$/);
  if (r) return Math.sqrt(Number(r[1]));
  const f = i.value.match(/^(-?\d+)\/(\d+)$/);
  return f ? Number(f[1]) / Number(f[2]) : Number(i.value);
}
