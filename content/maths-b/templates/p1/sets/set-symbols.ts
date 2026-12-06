// S9 · Complete statements with set symbols ∈ ∉ ⊂ ∅ (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import type { TextSpec } from "@/features/marking/types";
import { PROPERTIES, braces, filter, intersect, range, type NumberSet } from "../../../lib/sets";

const SYMBOLS: Record<string, TextSpec> = {
  in: { type: "text", accept: ["∈", "\\in", "is a member of", "is an element of", "belongs to"] },
  notin: { type: "text", accept: ["∉", "\\notin", "is not a member of", "is not an element of", "does not belong to"] },
  subset: { type: "text", accept: ["⊂", "\\subset", "⊆", "\\subseteq", "is a subset of", "subset"] },
  empty: { type: "text", accept: ["∅", "\\emptyset", "\\varnothing", "{}", "{ }", "\\{\\}", "the empty set", "empty set"] }
};

type Statement = { text: string; symbol: keyof typeof SYMBOLS; why: string };
type Params = { universe: NumberSet; defs: Array<{ name: string; label: string; members: NumberSet }>; statements: Statement[] };

// pairs where the first set is inside the second
const NESTED: Array<[number, number]> = [[6, 3], [4, 2], [10, 5], [9, 3], [8, 4], [12, 6]];

export default defineTemplate<Params>({
  id: "mb1-sets-set-symbols",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2B", "2F", "2G", "2I"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "S9: use one of these symbols to complete each statement",
  pick: (rng, difficulty) => {
    const universe = range(1, rng.int(12, 24));
    const [inner, outer] = rng.pick(NESTED);
    const [M, L, N] = rng.pick([["M", "L", "N"], ["P", "Q", "R"], ["S", "T", "U"]]);
    const mSet = filter(universe, PROPERTIES.multiples(inner));
    const lSet = filter(universe, PROPERTIES.multiples(outer));
    // a set with nothing in common with M: some numbers that aren't multiples of `inner`
    const nonMultiples = universe.filter((n) => n % inner !== 0);
    const nSet = rng.shuffle(nonMultiples).slice(0, 3).sort((a, b) => a - b);
    const defs = [
      { name: M, label: `multiples of ${inner}`, members: mSet },
      { name: L, label: `multiples of ${outer}`, members: lSet },
      { name: N, label: "", members: nSet }
    ];
    const k = rng.pick(universe);
    const kIn = lSet.includes(k);
    const options: Statement[] = [
      { text: `\\(${M}\\) ___ \\(${L}\\)`, symbol: "subset", why: `every multiple of ${inner} is also a multiple of ${outer}, so \\(${M}\\) is a subset of \\(${L}\\)` },
      { text: `\\(${M} \\cap ${N} =\\) ___`, symbol: "empty", why: `\\(${M}\\) and \\(${N}\\) have no members in common, so their intersection is the empty set` },
      {
        text: `\\(${k}\\) ___ \\(${L}\\)`,
        symbol: kIn ? "in" : "notin",
        why: kIn ? `${k} is a multiple of ${outer}, so it is a member of \\(${L}\\)` : `${k} is not a multiple of ${outer}, so it is not a member of \\(${L}\\)`
      }
    ];
    const statements = difficulty === "easy" ? rng.shuffle(options).slice(0, 2) : rng.shuffle(options);
    return { universe, defs, statements };
  },
  accept: ({ defs }) => defs[0].members.length >= 2 && intersect(defs[0].members, defs[2].members).length === 0 && defs[2].members.length === 3,
  build: ({ universe, defs, statements }) => ({
    stem: [
      `ℰ \\(= ${braces(universe)}\\)`,
      ...defs.map((d) => (d.label ? `\\(${d.name} = \\{\\text{${d.label}}\\}\\)` : `\\(${d.name} = ${braces(d.members)}\\)`)),
      "Here are some symbols used with sets: \\(\\in \\quad \\notin \\quad \\subset \\quad \\varnothing \\quad \\cap\\)"
    ].join("\n"),
    parts: statements.map((s, i) => ({
      id: String.fromCharCode(97 + i),
      label: `(${String.fromCharCode(97 + i)})`,
      stem: `Use one of the symbols to complete the statement: ${s.text}`,
      boxes: [{ id: "symbol", label: "Symbol", answer: SYMBOLS[s.symbol] }],
      rule: { kind: "all" as const, marks: 1 },
      markScheme: [`B1 for ${SYMBOLS[s.symbol].accept[0]}`],
      explanation: `${s.why.charAt(0).toUpperCase()}${s.why.slice(1)}: the symbol is ${SYMBOLS[s.symbol].accept[0]}.`
    }))
  })
});
