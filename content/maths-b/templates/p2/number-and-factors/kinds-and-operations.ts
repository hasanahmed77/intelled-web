// NPF6, NPF7, NPF8 on Paper 2 (pattern catalogue: number-and-factors.md): kinds of number and a
// multi-step problem with the four operations.
// (a) from a list: Easy the irrational numbers, Medium the integers, Hard the rational numbers (with a
// trap such as 3.14 or 22/7) (B1, all and no others). (b) an irrational number between two values (B1).
// (c) a money problem in several steps: costs, takings and a share (M1 M1 A1; Hard adds a percentage).
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";

type Kind = "integer" | "fraction" | "decimal" | "irrational";
type Entry = { latex: string; value: string; kind: Kind; note?: string };
type Params = { entries: Entry[]; lo: number; hi: number; dp: number; adult: number; child: number; na: number; nc: number; cost: number; share: number; pct: number; who: number };

const NON_SQUARES = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17];
const ASK: Record<Difficulty, { kind: string; wanted: (k: Kind) => boolean; definition: string }> = {
  easy: { kind: "the irrational numbers", wanted: (k) => k === "irrational", definition: "An irrational number can't be written as a fraction of two integers: roots of numbers that aren't square numbers, and \\(\\pi\\), are irrational." },
  medium: { kind: "the integers", wanted: (k) => k === "integer", definition: "Integers are the whole numbers, positive, negative or zero." },
  hard: { kind: "the rational numbers", wanted: (k) => k !== "irrational", definition: "A rational number can be written as a fraction of two integers: every integer, every terminating or recurring decimal, and the root of a square number." }
};
const TRAPS: Entry[] = [
  { latex: "3.14", value: "3.14", kind: "decimal", note: "3.14 is a terminating decimal, so it is rational (it is only close to \\(\\pi\\))" },
  { latex: "\\frac{22}{7}", value: "22/7", kind: "fraction", note: "\\(\\frac{22}{7}\\) is a fraction of integers, so it is rational" },
  { latex: "\\sqrt{2.25}", value: "1.5", kind: "decimal", note: "\\(\\sqrt{2.25} = 1.5\\), which is rational" },
  { latex: "\\sqrt[3]{27}", value: "3", kind: "integer", note: "\\(\\sqrt[3]{27} = 3\\), an integer" }
];
const WHO = ["A school drama club puts on a show", "A community choir gives a concert", "A youth orchestra gives a concert", "A dance school puts on a show"];

function entry(rng: Rng, kind: Kind): Entry {
  if (kind === "integer") {
    if (rng.bool()) {
      const k = rng.int(2, 12);
      return { latex: `\\sqrt{${k * k}}`, value: `${k}`, kind, note: `\\(\\sqrt{${k * k}} = ${k}\\)` };
    }
    const n = rng.int(-15, 15);
    return { latex: `${n}`, value: `${n}`, kind };
  }
  if (kind === "fraction") {
    const b = rng.pick([3, 7, 9, 11]);
    const a = rng.pick([1, 2, 4, 5].filter((t) => t % b !== 0));
    return { latex: `\\frac{${a}}{${b}}`, value: `${a}/${b}`, kind };
  }
  if (kind === "decimal") {
    const d = rng.pick(["0.6", "-2.25", "1.08", "-0.4", "7.5", "0.375"]);
    return { latex: d, value: d, kind };
  }
  const c = rng.int(0, 3);
  const n = rng.pick(NON_SQUARES);
  if (c === 0) return { latex: "\\pi", value: "pi", kind };
  if (c === 1) return { latex: `\\sqrt{${n}}`, value: `sqrt(${n})`, kind };
  if (c === 2) return { latex: `${rng.int(2, 5)}\\sqrt{${n}}`, value: "", kind };
  return { latex: `\\frac{\\pi}{${rng.int(2, 4)}}`, value: "", kind };
}

/** Fill in the exact values the irrational entries need for marking. */
function withValue(e: Entry): Entry {
  if (e.value) return e;
  const m = e.latex.match(/^(\d)\\sqrt\{(\d+)\}$/);
  if (m) return { ...e, value: `${m[1]}sqrt(${m[2]})` };
  const p = e.latex.match(/^\\frac\{\\pi\}\{(\d)\}$/);
  return { ...e, value: `pi/${p ? p[1] : 1}` };
}

const exact = (value: string): ExactSpec => ({ type: "exact", value });
const money = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

export default defineTemplate<Params>({
  id: "mb2-number-and-factors-kinds-and-operations",
  subject: "maths-b",
  paper: 2,
  topic: "number-and-factors",
  specRefs: ["1A", "1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF6, NPF7, NPF8: kinds of number from a list, an irrational number between two values, and a multi-step problem with the four operations",
  pick: (rng, difficulty) => {
    const kinds: Kind[] = ["integer", "integer", "fraction", "decimal", "irrational", "irrational"];
    const entries = kinds.map((k) => withValue(entry(rng, k)));
    if (difficulty === "hard") entries[3] = rng.pick(TRAPS);
    return {
      entries: rng.shuffle(entries),
      lo: rng.int(2, 12),
      hi: 0,
      dp: rng.int(1, 9),
      adult: rng.int(6, 18),
      child: rng.int(3, 9),
      na: rng.int(40, 180),
      nc: rng.int(20, 120),
      cost: rng.int(4, 30) * 25,
      share: rng.pick([3, 4, 5, 6, 8]),
      pct: rng.pick([10, 15, 20, 25]),
      who: rng.int(0, WHO.length - 1)
    };
  },
  accept: ({ entries, adult, child, na, nc, cost, share, pct }, difficulty) => {
    const values = entries.map((e) => e.value);
    if (new Set(values).size !== values.length) return false;
    const wanted = entries.filter((e) => ASK[difficulty].wanted(e.kind));
    if (wanted.length < 2 || wanted.length === entries.length) return false;
    if (adult <= child) return false;
    const takings = adult * na + child * nc;
    const left = difficulty === "hard" ? takings * (1 - pct / 100) - cost : takings - cost;
    // a positive profit that shares into whole cents
    return left > 0 && Number.isInteger(Math.round(left * 100) / share);
  },
  build: (p, difficulty) => {
    const ask = ASK[difficulty];
    const wanted = p.entries.filter((e) => ask.wanted(e.kind));
    const notes = p.entries.filter((e) => e.note && (difficulty === "hard" || ask.wanted(e.kind))).map((e) => e.note as string);
    const list = p.entries.map((e) => `\\(${e.latex}\\)`).join(",   ");
    // (b) an irrational number between two values
    const [lo, hi] = difficulty === "easy" ? [p.lo, p.lo + 1] : difficulty === "medium" ? [p.lo + p.dp / 10, p.lo + p.dp / 10 + 0.1] : [p.lo + p.dp / 10, p.lo + p.dp / 10 + 0.01];
    const loText = String(Number(lo.toFixed(2)));
    const hiText = String(Number(hi.toFixed(2)));
    const example = Math.floor(lo * lo) + 1 < hi * hi ? `\\sqrt{${Math.floor(lo * lo) + 1}}` : `\\sqrt{${Number(((lo + hi) / 2) ** 2).toFixed(5)}}`;
    // (c) the money problem
    const takings = p.adult * p.na + p.child * p.nc;
    const kept = difficulty === "hard" ? takings * (1 - p.pct / 100) : takings;
    const left = kept - p.cost;
    const each = left / p.share;
    const club = WHO[p.who];
    return {
      stem: `Here is a list of numbers:\n${list}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `From the list, write down all ${ask.kind}.`,
          boxes: [{ id: "kind", label: "Numbers:", answer: { type: "set", items: wanted.map((e) => exact(e.value)) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${wanted.map((e) => `\\(${e.latex}\\)`).join(", ")} (all of them and no others)`],
          explanation: `${ask.definition}${notes.length ? ` ${notes.map((n) => `${n[0].toUpperCase()}${n.slice(1)}`).join(". ")}.` : ""}\nSo the answer is ${wanted.map((e) => `\\(${e.latex}\\)`).join(", ")}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Write down an irrational number that is greater than ${loText} and less than ${hiText}`,
          boxes: [{ id: "irr", label: "", answer: { type: "irrational", min: lo, max: hi } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for any irrational number between ${loText} and ${hiText}, e.g. \\(${example}\\)`],
          explanation: `Square the ends: \\(${loText}^{2} = ${Number((lo * lo).toFixed(4))}\\) and \\(${hiText}^{2} = ${Number((hi * hi).toFixed(4))}\\).\nThe square root of any number between those that isn't a square number works, e.g. \\(${example}\\).`
        },
        {
          id: "c",
          label: "(c)",
          stem: `${club}. Adult tickets cost $${p.adult} and child tickets cost $${p.child}.\nThey sell ${p.na} adult tickets and ${p.nc} child tickets.${difficulty === "hard" ? `\nThe ticket website keeps ${p.pct}% of the money from the tickets.` : ""}\nIt costs $${p.cost} to put on. The money left over is shared equally between ${p.share} charities.\nHow much does each charity get?`,
          boxes: [
            { id: "take", label: "Working: the money from the tickets ($)", answer: { type: "number", value: takings } },
            { id: "each", label: "Each charity gets $", answer: { type: "number", value: Math.round(each * 100) / 100 } }
          ],
          rule: { kind: "final", final: "each", marks: 3, method: [{ box: "take", marks: 1 }] },
          markScheme: [`M1 for \\(${p.adult} \\times ${p.na} + ${p.child} \\times ${p.nc}\\) \\((= ${takings})\\)`, `M1 for (${difficulty === "hard" ? `their ${takings} \\(\\times ${(1 - p.pct / 100).toFixed(2)}\\) ` : `their ${takings} `}\\(- ${p.cost}\\)) \\(\\div ${p.share}\\)`, `A1 for ${money(each)}`],
          explanation: `Tickets: \\(${p.adult} \\times ${p.na} + ${p.child} \\times ${p.nc} = ${takings}\\)${difficulty === "hard" ? `\nAfter the website's ${p.pct}%: \\(${takings} \\times ${(1 - p.pct / 100).toFixed(2)} = ${money(kept)}\\)` : ""}\nLeft over: \\(${money(kept)} - ${p.cost} = ${money(left)}\\)\nEach charity: \\(${money(left)} \\div ${p.share} = ${money(each)}\\)`
        }
      ]
    };
  }
});
