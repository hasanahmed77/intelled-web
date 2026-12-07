// S6 + S7 · Paper 2: a given Venn diagram with x; find x, counts, then a
// probability (hard: conditional), ft their x (pattern catalogue: sets.md,
// May 2025 P2).
import read from "../../p1/sets/venn-read";
import { eventRegions, eventWords, randomEvent, type SurveyEvent } from "../../../lib/events";
import { conditionalPart, extendTemplate, nextPart, probabilityPart, sumText } from "../../../lib/paper2";
import { regionKeys, totalOf, type Counts } from "../../../lib/survey";

type Extra = { event: SurveyEvent };

/** Total of some regions as a + b·x (x is the unknown region). */
function linear(counts: Counts, regions: string[], xRegion: string) {
  return regions.reduce((acc, k) => (k === xRegion ? { a: acc.a, b: acc.b + 1 } : { a: acc.a + counts[k], b: acc.b }), { a: 0, b: 0 });
}
const formula = ({ a, b }: { a: number; b: number }) => (b === 0 ? String(a) : `${a} + x`);

export default extendTemplate(read, {
  id: "mb2-sets-read-probability",
  status: "approved",
  difficulties: ["medium", "hard"],
  specRefs: ["2C", "2D", "2E", "2H"],
  modelledOn: "S6 + S7: given diagram with x; x, counts, then a probability (hard: conditional), ft their x (May 2025 P2 style)",
  pick: (rng): Extra => ({ event: randomEvent(rng) }),
  accept: (p, { event }, difficulty) => {
    const keys = regionKeys(p.ctx);
    const k = eventRegions(p.ctx, keys, event).reduce((s, r) => s + p.counts[r], 0);
    if (difficulty === "medium") return k > 0 && k < totalOf(p.counts);
    // hard: given Z (which holds x), also Y: some but not all of Z
    const L = p.ctx.categories.map((c) => c.letter);
    const z = keys.filter((r) => r !== "none" && r.includes(L[p.zIndex]));
    const num = z.filter((r) => r.includes(L[p.yIndex])).reduce((s, r) => s + p.counts[r], 0);
    return num > 0 && num < z.reduce((s, r) => s + p.counts[r], 0);
  },
  parts: (p, { event }, difficulty, built) => {
    const { ctx, counts, xRegion } = p;
    const keys = regionKeys(ctx);
    const x = counts[xRegion];
    const N = totalOf(counts);
    const all = linear(counts, keys, xRegion);
    const d = nextPart(built);
    const xFt = (lin: { a: number; b: number }) => (lin.b === 0 ? undefined : ({ kind: "expression", value: formula(lin), inputs: { x: "a/x" } } as const));

    if (difficulty === "medium") {
      const regions = eventRegions(ctx, keys, event);
      const lin = linear(counts, regions, xRegion);
      const k = lin.a + lin.b * x;
      const words = eventWords(ctx, event);
      return [
        probabilityPart({
          id: d.id,
          label: d.label,
          stem: `One of the ${ctx.group} is chosen at random. Find the probability that they ${words}.`,
          countLabel: `How many ${ctx.group} ${words}? (working)`,
          k,
          total: N,
          noun: [ctx.group === "families" ? "family" : "person", ctx.group],
          countFt: xFt(lin),
          pFt: { kind: "expression", value: `(${formula(lin)}) / (${formula(all)})`, inputs: { x: "a/x" }, accuracy: { kind: "sf", sf: 3 } },
          ftNote: "ft their x",
          explanation: `With \\(x = ${x}\\): ${ctx.group} who ${words}: ${sumText(regions.map((r) => counts[r]))}, out of ${N} altogether. So the probability is \\(\\frac{${k}}{${N}}\\).`
        })
      ];
    }

    const L = ctx.categories.map((c) => c.letter);
    const [Z, Y] = [ctx.categories[p.zIndex], ctx.categories[p.yIndex]];
    const denRegions = keys.filter((r) => r !== "none" && r.includes(L[p.zIndex]));
    const numRegions = denRegions.filter((r) => r.includes(L[p.yIndex]));
    const denLin = linear(counts, denRegions, xRegion);
    const numLin = linear(counts, numRegions, xRegion);
    const [num, den] = [numLin.a + numLin.b * x, denLin.a + denLin.b * x];
    return [
      conditionalPart({
        id: d.id,
        label: d.label,
        stem: `One of the ${ctx.group} who ${ctx.verb} ${Z.name} is chosen at random. Find the probability that they also ${ctx.verb} ${Y.name}.`,
        numLabel: `How many ${ctx.verb} both ${Z.name} and ${Y.name}? (working)`,
        denLabel: `How many ${ctx.verb} ${Z.name}? (working)`,
        num,
        den,
        total: N,
        numFt: xFt(numLin),
        denFt: xFt(denLin),
        pFt: { kind: "expression", value: `(${formula(numLin)}) / (${formula(denLin)})`, inputs: { x: "a/x" }, accuracy: { kind: "sf", sf: 3 } },
        ftNote: "ft their x",
        givenGroup: `the ${ctx.group} who ${ctx.verb} ${Z.name}`,
        explanation: `With \\(x = ${x}\\): the ${Z.letter} circle is ${denRegions.map((r) => counts[r]).join(" + ")} = ${den}. The part of it inside ${Y.letter} is ${numRegions.map((r) => counts[r]).join(" + ")} = ${num}. So the probability is \\(\\frac{${num}}{${den}}\\).`
      })
    ];
  }
});
