// S5 · Venn diagram with an unknown: regions in terms of x, then solve for x
// from the total (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import { numberSpec } from "../../../lib/sets";
import { categoryTotal, pairTotal, pickContext, randomCounts, regionKeys, totalOf, type Context, type Counts } from "../../../lib/survey";

type Params = { ctx: Context; counts: Counts };

/** Region value as an expression in x when the triple region is x: "x", "8 - x", "30 - 2x + ..." */
function regionExpr(key: string, counts: Counts, triple: string, letters: string[]): { text: string; a: number; b: number } {
  // value = a + b*x, where x is the triple count
  if (key === triple) return { text: "x", a: 0, b: 1 };
  if (key === "none") return { text: String(counts.none), a: counts.none, b: 0 };
  if (key.length === 2) {
    const total = pairTotal(counts, key);
    return { text: `${total} - x`, a: total, b: -1 };
  }
  // single region: total - (two pair-only regions) - x
  //   = total - (pairTotal1 - x) - (pairTotal2 - x) - x = total - p1 - p2 + x
  const letter = key;
  const total = categoryTotal(counts, letter);
  const pairKeys = letters.filter((l) => l !== letter).map((l) => [letter, l].sort((p, q) => letters.indexOf(p) - letters.indexOf(q)).join(""));
  const a = total - pairKeys.reduce((s, k) => s + pairTotal(counts, k), 0);
  return { text: a === 0 ? "x" : a > 0 ? `${a} + x` : `x - ${-a}`, a, b: 1 };
}

export default defineTemplate<Params>({
  id: "mb1-sets-venn-unknown",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2D", "2H"],
  difficulties: ["hard"],
  status: "draft",
  modelledOn: "S5: regions in terms of x (x in all three), then solve for x from the total",
  pick: (rng) => {
    const ctx = pickContext(rng);
    return { ctx, counts: randomCounts(rng, ctx, "hard") };
  },
  // a single-region expression shouldn't collapse to just "x" (too easy to confuse with the centre)
  accept: ({ ctx, counts }) => {
    const letters = ctx.categories.map((c) => c.letter);
    const triple = letters.join("");
    return letters.every((l) => regionExpr(l, counts, triple, letters).a !== 0);
  },
  build: ({ ctx, counts }) => {
    const letters = ctx.categories.map((c) => c.letter);
    const triple = letters.join("");
    const keys = regionKeys(ctx);
    const N = totalOf(counts);
    const x = counts[triple];
    const exprs = Object.fromEntries(keys.map((k) => [k, regionExpr(k, counts, triple, letters)]));
    const constant = keys.reduce((s, k) => s + exprs[k].a, 0);
    const coefficient = keys.reduce((s, k) => s + exprs[k].b, 0); // b in total = constant + b x
    const xTerm = `${Math.abs(coefficient) === 1 ? "" : Math.abs(coefficient)}x`;
    const totalText = coefficient === 0 ? String(constant) : `${constant} ${coefficient > 0 ? "+" : "-"} ${xTerm}`;

    const statements = [
      ...letters.flatMap((l, i) =>
        letters.slice(i + 1).map((m) => `${pairTotal(counts, `${l}${m}`)} ${ctx.verb} ${ctx.categories[i].name} and ${ctx.categories[letters.indexOf(m)].name}`)
      ),
      ...ctx.categories.map((cat) => `${categoryTotal(counts, cat.letter)} ${ctx.verb} ${cat.name}`),
      `${counts.none} ${ctx.verb} none of them`
    ];

    return {
      stem: `${N} ${ctx.group} were asked ${ctx.question}: ${ctx.categories.map((c) => `${c.name} (\\(${c.letter}\\))`).join(", ")}.<br/>${statements.join("<br/>")}<br/>Let \\(x\\) be the number of ${ctx.group} who ${ctx.verb} all three.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Show all this information on the Venn diagram, giving the number in each region in terms of \\(x\\) where necessary.`,
          boxes: [
            {
              id: "venn",
              answer: {
                type: "venn",
                sets: letters,
                layout: "overlap",
                regions: Object.fromEntries(
                  keys.map((k) => [
                    k,
                    exprs[k].b === 0 ? numberSpec(exprs[k].a) : { type: "expression", value: exprs[k].text, variables: ["x"] }
                  ])
                )
              }
            }
          ],
          rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 5, marks: 2 }, { minCorrect: 2, marks: 1 }] },
          markScheme: ["B3 for all 8 regions correct (equivalent expressions accepted)", "(B2 for 5 to 7 regions correct, B1 for 2 to 4)"],
          explanation: `Put \\(x\\) in the centre. Each "and" total includes the centre, so the pair-only regions are ${letters
            .flatMap((l, i) => letters.slice(i + 1).map((m) => `\\(${exprs[`${l}${m}`].text}\\)`))
            .join(", ")}. Each single region is the set's total minus its pair regions and the centre: ${letters
            .map((l) => `${l} only \\(= ${exprs[l].text}\\)`)
            .join(", ")}. Outside: ${counts.none}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `There are ${N} ${ctx.group} altogether. Find the value of \\(x\\).`,
          boxes: [
            {
              id: "total",
              label: "Total of all the regions, in terms of \\(x\\) (working)",
              answer: { type: "expression", value: totalText, variables: ["x"] }
            },
            { id: "x", label: "\\(x =\\)", answer: numberSpec(x) }
          ],
          rule: { kind: "final", final: "x", marks: 2, method: [{ box: "total", marks: 1 }] },
          markScheme: [`M1 for a correct equation, e.g. \\(${totalText} = ${N}\\)`, `A1 for \\(x = ${x}\\) cao`],
          explanation:
            coefficient === 1
              ? `Add all eight regions: \\(${totalText} = ${N}\\), so \\(x = ${N} - ${constant} = ${x}\\).`
              : `Add all eight regions: \\(${totalText} = ${N}\\), so \\(${coefficient}x = ${N - constant}\\) and \\(x = ${x}\\).`
        }
      ]
    };
  }
});
