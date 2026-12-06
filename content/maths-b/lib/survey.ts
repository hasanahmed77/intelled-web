/**
 * Survey contexts for Venn word problems: a group of people and three
 * overlapping categories, with region counts and the statements that pin
 * them down (in our own words).
 */
import type { Rng } from "@/shared/lib/rng";
import { vennRegionKeys } from "@/features/marking/answers/venn";

export type Category = { name: string; letter: string };
export type Context = { group: string; verb: string; categories: [Category, Category, Category]; question: string };

const CONTEXTS: Context[] = [
  {
    group: "students",
    verb: "play",
    question: "which of these sports they play",
    categories: [{ name: "football", letter: "F" }, { name: "cricket", letter: "C" }, { name: "badminton", letter: "B" }]
  },
  {
    group: "members of a youth club",
    verb: "belong to",
    question: "which of these groups they belong to",
    categories: [{ name: "the art group", letter: "A" }, { name: "the drama group", letter: "D" }, { name: "the music group", letter: "M" }]
  },
  {
    group: "families",
    verb: "own",
    question: "which of these pets they own",
    categories: [{ name: "a rabbit", letter: "R" }, { name: "a cat", letter: "C" }, { name: "a parrot", letter: "P" }]
  },
  {
    group: "pupils",
    verb: "learn",
    question: "which of these languages they learn",
    categories: [{ name: "Arabic", letter: "A" }, { name: "Bangla", letter: "B" }, { name: "Chinese", letter: "C" }]
  },
  {
    group: "people at a concert",
    verb: "like",
    question: "which of these kinds of music they like",
    categories: [{ name: "jazz", letter: "J" }, { name: "pop", letter: "P" }, { name: "classical", letter: "C" }]
  },
  {
    group: "workers",
    verb: "use",
    question: "which of these ways they travel to work",
    categories: [{ name: "the bus", letter: "B" }, { name: "the train", letter: "T" }, { name: "a bicycle", letter: "C" }]
  },
  {
    group: "shoppers",
    verb: "buy",
    question: "which of these fruits they buy",
    categories: [{ name: "mangoes", letter: "M" }, { name: "guavas", letter: "G" }, { name: "lychees", letter: "L" }]
  }
];

export function pickContext(rng: Rng): Context {
  const c = rng.pick(CONTEXTS);
  return { ...c, categories: rng.shuffle(c.categories) as Context["categories"] };
}

/** Region counts for three categories, keyed like Venn regions (letters in category order). */
export type Counts = Record<string, number>;

export function regionKeys(ctx: Context): string[] {
  return vennRegionKeys(ctx.categories.map((c) => c.letter), "overlap");
}

export function randomCounts(rng: Rng, ctx: Context, difficulty: "medium" | "hard"): Counts {
  const [a, b, c] = ctx.categories.map((x) => x.letter);
  const big = difficulty === "hard" ? 25 : 18;
  return {
    [a]: rng.int(4, big),
    [b]: rng.int(4, big),
    [c]: rng.int(4, big),
    [`${a}${b}`]: rng.int(0, 9),
    [`${a}${c}`]: rng.int(0, 9),
    [`${b}${c}`]: rng.int(0, 9),
    [`${a}${b}${c}`]: rng.int(1, 7),
    none: rng.int(2, 12)
  };
}

export const totalOf = (counts: Counts) => Object.values(counts).reduce((s, n) => s + n, 0);

/** Everyone in a category: its only-region, its pair regions and the triple region. */
export function categoryTotal(counts: Counts, letter: string): number {
  return Object.entries(counts)
    .filter(([key]) => key !== "none" && key.includes(letter))
    .reduce((s, [, n]) => s + n, 0);
}

/** "X and Y" as people say it, which includes those in all three. */
export function pairTotal(counts: Counts, key: string): number {
  return Object.entries(counts)
    .filter(([k]) => k !== "none" && key.split("").every((l) => k.includes(l)))
    .reduce((s, [, n]) => s + n, 0);
}
