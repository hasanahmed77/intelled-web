/**
 * Events on a three-category survey Venn diagram ("exactly one", "A only",
 * "at least two", "A and B but not C"), as words and region keys.
 */
import type { Rng } from "@/shared/lib/rng";
import type { Context } from "./survey";

export type SurveyEvent = { kind: "only"; i: number } | { kind: "exactly-one" } | { kind: "at-least-two" } | { kind: "pair"; i: number; j: number };

export function randomEvent(rng: Rng): SurveyEvent {
  const i = rng.int(0, 2);
  return rng.pick<SurveyEvent>([{ kind: "only", i }, { kind: "exactly-one" }, { kind: "at-least-two" }, { kind: "pair", i, j: (i + rng.int(1, 2)) % 3 }]);
}

/** Region keys (overlap layout, letters in category order) that make up the event. */
export function eventRegions(ctx: Context, keys: string[], e: SurveyEvent): string[] {
  const L = ctx.categories.map((c) => c.letter);
  const inside = keys.filter((k) => k !== "none");
  switch (e.kind) {
    case "only":
      return [L[e.i]];
    case "exactly-one":
      return inside.filter((k) => k.length === 1);
    case "at-least-two":
      return inside.filter((k) => k.length >= 2);
    case "pair":
      return inside.filter((k) => k.length === 2 && k.includes(L[e.i]) && k.includes(L[e.j]));
  }
}

/** "learn Arabic only", "learn exactly one of these languages", ... */
export function eventWords(ctx: Context, e: SurveyEvent): string {
  const c = ctx.categories;
  switch (e.kind) {
    case "only":
      return `${ctx.verb} ${c[e.i].name} only`;
    case "exactly-one":
      return `${ctx.verb} exactly one of the three`;
    case "at-least-two":
      return `${ctx.verb} at least two of the three`;
    case "pair": {
      const k = 3 - e.i - e.j;
      return `${ctx.verb} ${c[e.i].name} and ${c[e.j].name} but not ${c[k].name}`;
    }
  }
}
