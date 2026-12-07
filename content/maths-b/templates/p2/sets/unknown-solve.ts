// S5 + S7 · Paper 2: regions in terms of x, solve for x, then a count and a
// conditional probability that follow through their x (pattern catalogue:
// sets.md, May 2025 P2R).
import unknown from "../../p1/sets/venn-unknown";
import { conditionalPart, extendTemplate, nextPart } from "../../../lib/paper2";
import { categoryTotal, pairTotal, regionKeys } from "../../../lib/survey";
import { numberSpec } from "../../../lib/sets";

type Extra = { given: number };

/** "A only" as a + x, where x is the centre (all three). */
function onlyConstant(counts: Record<string, number>, letters: string[], i: number): number {
  const l = letters[i];
  const pairs = letters.filter((m) => m !== l).map((m) => [l, m].sort((p, q) => letters.indexOf(p) - letters.indexOf(q)).join(""));
  return categoryTotal(counts, l) - pairs.reduce((s, k) => s + pairTotal(counts, k), 0);
}

const plusX = (a: number) => (a === 0 ? "x" : a > 0 ? `${a} + x` : `x - ${-a}`);

export default extendTemplate(unknown, {
  id: "mb2-sets-unknown-solve",
  status: "approved",
  difficulties: ["hard"],
  specRefs: ["2D", "2H"],
  modelledOn: "S5 + S7: regions in x, solve, then a count and a conditional probability ft their x (May 2025 P2R style)",
  pick: (rng): Extra => ({ given: rng.int(0, 2) }),
  accept: ({ ctx, counts }, { given }) => {
    const letters = ctx.categories.map((c) => c.letter);
    // "G only" mustn't be all of G or none of it
    const only = counts[letters[given]];
    return only > 0 && only < categoryTotal(counts, letters[given]);
  },
  parts: ({ ctx, counts }, { given }, _difficulty, built) => {
    const letters = ctx.categories.map((c) => c.letter);
    const keys = regionKeys(ctx);
    const x = counts[letters.join("")];
    const pairKeys = keys.filter((k) => k.length === 2);
    const pairSum = pairKeys.reduce((s, k) => s + pairTotal(counts, k), 0);
    const exactlyTwo = pairKeys.reduce((s, k) => s + counts[k], 0); // = pairSum - 3x
    const c = nextPart(built);
    const d = nextPart(built, 1);
    const G = ctx.categories[given];
    const a = onlyConstant(counts, letters, given);
    const den = categoryTotal(counts, G.letter);
    const num = counts[G.letter]; // = a + x
    return [
      {
        id: c.id,
        label: c.label,
        stem: `Find the number of ${ctx.group} who ${ctx.verb} exactly two of the three.`,
        boxes: [{ id: "n", answer: numberSpec(exactlyTwo), ft: { kind: "expression", value: `${pairSum} - 3*x`, inputs: { x: "b/x" } } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${exactlyTwo} (ft their x)`],
        explanation: `Exactly two is the three pair-only regions: \\((${pairKeys.map((k) => pairTotal(counts, k)).join(" - x) + (")} - x) = ${pairSum} - 3x\\). With \\(x = ${x}\\) that's ${exactlyTwo}.`
      },
      conditionalPart({
        id: d.id,
        label: d.label,
        stem: `One of the ${ctx.group} who ${ctx.verb} ${G.name} is chosen at random. Find the probability that they ${ctx.verb} ${G.name} only.`,
        numLabel: `How many ${ctx.verb} ${G.name} only? (working)`,
        denLabel: `How many ${ctx.verb} ${G.name}? (working)`,
        num,
        den,
        total: Object.values(counts).reduce((s, n) => s + n, 0),
        numFt: { kind: "expression", value: plusX(a), inputs: { x: "b/x" } },
        pFt: { kind: "expression", value: `(${a} + x) / ${den}`, inputs: { x: "b/x" }, accuracy: { kind: "sf", sf: 3 } },
        ftNote: "ft their x",
        givenGroup: `the ${ctx.group} who ${ctx.verb} ${G.name}`,
        explanation: `${den} ${ctx.verb} ${G.name} (given). ${G.name.charAt(0).toUpperCase()}${G.name.slice(1)} only is \\(${plusX(a)}\\) = ${num} with \\(x = ${x}\\). So the probability is \\(\\frac{${num}}{${den}}\\).`
      })
    ];
  }
});
