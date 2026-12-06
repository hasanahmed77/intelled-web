// S4 · Complete a three-set Venn diagram of counts from a survey, then count
// from it, ft their diagram (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import { numberSpec } from "../../../lib/sets";
import { categoryTotal, pairTotal, pickContext, randomCounts, regionKeys, totalOf, type Context, type Counts } from "../../../lib/survey";

type Params = { ctx: Context; counts: Counts; givenTotals: boolean[]; askFor: number };

export default defineTemplate<Params>({
  id: "mb1-sets-venn-survey",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2D", "2H"],
  difficulties: ["medium", "hard"],
  status: "draft",
  modelledOn: "S4: counts in every region from survey statements (pairs include the triple; some totals)",
  pick: (rng, difficulty) => {
    const ctx = pickContext(rng);
    const counts = randomCounts(rng, ctx, difficulty === "hard" ? "hard" : "medium");
    // for each category, state either its 'only' count or its total (hard: more totals)
    const givenTotals = ctx.categories.map(() => rng.bool(difficulty === "hard" ? 0.7 : 0.35));
    return { ctx, counts, givenTotals, askFor: rng.int(0, 2) };
  },
  // at least one total to work back from; no zero triple (it's stated)
  accept: ({ givenTotals }) => givenTotals.some(Boolean),
  build: ({ ctx, counts, givenTotals, askFor }) => {
    const keys = regionKeys(ctx);
    const [A, B, C] = ctx.categories;
    const N = totalOf(counts);
    const triple = `${A.letter}${B.letter}${C.letter}`;
    const pairs: Array<[Category2, string]> = [
      [[A, B], `${A.letter}${B.letter}`],
      [[A, C], `${A.letter}${C.letter}`],
      [[B, C], `${B.letter}${C.letter}`]
    ];
    const statements = [
      `${counts[triple]} ${ctx.verb} all three`,
      ...pairs.map(([[x, y], key]) => `${pairTotal(counts, key)} ${ctx.verb} ${x.name} and ${y.name}`),
      ...ctx.categories.map((cat, i) =>
        givenTotals[i] ? `${categoryTotal(counts, cat.letter)} ${ctx.verb} ${cat.name}` : `${counts[cat.letter]} ${ctx.verb} ${cat.name} only`
      ),
      `${counts.none} ${ctx.verb} none of them`
    ];
    const target = ctx.categories[askFor];
    const others = ctx.categories.filter((_, i) => i !== askFor);
    const notTarget = keys.filter((k) => !k.includes(target.letter));
    const notTargetCount = notTarget.reduce((s, k) => s + counts[k], 0);

    const pairOnly = pairs
      .map(([[x, y], key]) => `\\(${x.letter} \\cap ${y.letter}\\) only: \\(${pairTotal(counts, key)} - ${counts[triple]} = ${counts[key]}\\)`)
      .join("; ");
    const singles = ctx.categories
      .map((cat, i) => {
        if (!givenTotals[i]) return `${cat.letter} only: ${counts[cat.letter]} (given)`;
        const inner = keys.filter((k) => k !== cat.letter && k !== "none" && k.includes(cat.letter));
        return `${cat.letter} only: \\(${categoryTotal(counts, cat.letter)} - (${inner.map((k) => counts[k]).join(" + ")}) = ${counts[cat.letter]}\\)`;
      })
      .join("; ");

    return {
      stem: `${N} ${ctx.group} were asked ${ctx.question}: ${ctx.categories.map((c) => `${c.name} (\\(${c.letter}\\))`).join(", ")}.<br/>${statements.join("<br/>")}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Show this information on the Venn diagram, writing the number of ${ctx.group} in each region.`,
          boxes: [
            {
              id: "venn",
              answer: {
                type: "venn",
                sets: ctx.categories.map((c) => c.letter),
                layout: "overlap",
                regions: Object.fromEntries(keys.map((k) => [k, numberSpec(counts[k])]))
              }
            }
          ],
          rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 5, marks: 2 }, { minCorrect: 2, marks: 1 }] },
          markScheme: ["B3 for all 8 regions correct", "(B2 for 5 to 7 regions correct, B1 for 2 to 4)", "A blank region is not accepted as 0"],
          explanation: `Start in the middle: ${counts[triple]} ${ctx.verb} all three. "${A.name} and ${B.name}" includes those in all three, so subtract: ${pairOnly}. Then the single regions: ${singles}. Outside all circles: ${counts.none}. Write 0 in any empty region; don't leave it blank.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `How many of the ${ctx.group} do not ${ctx.verb} ${target.name}?`,
          boxes: [
            {
              id: "n",
              answer: numberSpec(notTargetCount),
              ft: { kind: "venn-count", from: "a/venn", regions: notTarget },
              commonErrors:
                counts.none !== notTargetCount
                  ? [{ match: numberSpec(counts.none), feedback: `That's the number who ${ctx.verb} none of them. "Not ${target.name}" also includes those who ${ctx.verb} only ${others.map((o) => o.name).join(" or ")}.` }]
                  : undefined
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${notTargetCount} (ft their Venn diagram)`],
          explanation: `Add every region outside the ${target.letter} circle: ${notTarget.map((k) => counts[k]).join(" + ")} = ${notTargetCount}.`
        }
      ]
    };
  }
});

type Category2 = [Context["categories"][number], Context["categories"][number]];
