// S6 · Read a given Venn diagram with one unknown region: find x from a fact,
// then counts in words and notation, ft their x (pattern catalogue: sets.md).
import { describeVenn, renderVenn } from "@/features/content/diagrams/venn";
import { defineTemplate } from "@/features/content/template";
import { S, latex, not, numberSpec, or, regionsIn, type SetExpr } from "../../../lib/sets";
import { categoryTotal, pickContext, randomCounts, regionKeys, totalOf, type Context, type Counts } from "../../../lib/survey";

type Fact = { kind: "total" } | { kind: "more"; k: number } | { kind: "twice" };
type Params = { ctx: Context; counts: Counts; xRegion: string; fact: Fact; zIndex: number; yIndex: number; notation: SetExpr };

/** value of a set of regions as a + b·x (x sits in xRegion) */
function linear(counts: Counts, regions: string[], xRegion: string) {
  return regions.reduce(
    (acc, k) => (k === xRegion ? { a: acc.a, b: acc.b + 1 } : { a: acc.a + counts[k], b: acc.b }),
    { a: 0, b: 0 }
  );
}

const show = ({ a, b }: { a: number; b: number }) => (b === 0 ? String(a) : a === 0 ? "x" : `${a} + x`);

export default defineTemplate<Params>({
  id: "mb1-sets-venn-read",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2C", "2D", "2E", "2H"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "S6: a given diagram with an unknown region; find x from a relation, then counts",
  pick: (rng, difficulty) => {
    const ctx = pickContext(rng);
    const counts = randomCounts(rng, ctx, difficulty === "hard" ? "hard" : "medium");
    const keys = regionKeys(ctx).filter((k) => k !== "none");
    const xRegion = rng.pick(keys);
    const zIndex = rng.int(0, 2);
    const yIndex = (zIndex + rng.int(1, 2)) % 3;
    const fact: Fact = difficulty === "medium" ? rng.pick<Fact>([{ kind: "total" }, { kind: "more", k: rng.int(3, 15) }]) : rng.pick<Fact>([{ kind: "more", k: rng.int(3, 15) }, { kind: "twice" }]);
    const L = ctx.categories.map((c) => c.letter);
    const notation = rng.pick([or(S(L[yIndex]), not(S(L[zIndex]))), not(or(S(L[0]), S(L[1]))), or(S(L[zIndex]), S(L[yIndex]))]);
    const params = { ctx, counts, xRegion, fact, zIndex, yIndex, notation };
    // the unknown region's value is whatever the fact makes it
    return { ...params, counts: { ...counts, [xRegion]: solve(params) } };
  },
  // x a whole number from 1 to 30; for "more"/"twice", x sits in Z's circle but not Y's
  accept: (p) => {
    const L = p.ctx.categories.map((c) => c.letter);
    const z = L[p.zIndex];
    const y = L[p.yIndex];
    if (p.fact.kind !== "total" && (!p.xRegion.includes(z) || p.xRegion.includes(y))) return false;
    const x = p.counts[p.xRegion];
    return Number.isInteger(x) && x >= 1 && x <= 30;
  },
  build: (p) => {
    const { ctx, counts, xRegion, fact } = p;
    const keys = regionKeys(ctx);
    const L = ctx.categories.map((c) => c.letter);
    const [Z, Y] = [ctx.categories[p.zIndex], ctx.categories[p.yIndex]];
    const x = counts[xRegion];
    const N = totalOf(counts);
    const values = Object.fromEntries(keys.map((k) => [k, k === xRegion ? "x" : String(counts[k])]));
    const drawing = { sets: L, layout: "overlap" as const, values };

    const factText =
      fact.kind === "total"
        ? `There are ${N} ${ctx.group} altogether.`
        : fact.kind === "more"
          ? `${fact.k} more ${ctx.group} ${ctx.verb} ${Z.name} than ${ctx.verb} ${Y.name}.`
          : `Twice as many ${ctx.group} ${ctx.verb} ${Z.name} as ${ctx.verb} ${Y.name}.`;

    const zRegions = keys.filter((k) => k !== "none" && k.includes(Z.letter));
    const zLin = linear(counts, zRegions, xRegion);
    const all = linear(counts, keys, xRegion);
    const equation =
      fact.kind === "total"
        ? `${show(all)} = ${N}`
        : fact.kind === "more"
          ? `${show(zLin)} = ${categoryTotal(counts, Y.letter)} + ${fact.k}`
          : `${show(zLin)} = 2 \\times ${categoryTotal(counts, Y.letter)}`;
    const methodExpr = fact.kind === "total" ? show(all) : show(zLin);

    const notZ = keys.filter((k) => !k.includes(Z.letter));
    const notZLin = linear(counts, notZ, xRegion);
    const nRegions = regionsIn(p.notation, keys);
    const nLin = linear(counts, nRegions, xRegion);
    const asFormula = (lin: { a: number; b: number }) => (lin.b === 0 ? String(lin.a) : `${lin.a} + x`);

    return {
      stem: `The Venn diagram shows information about ${ctx.group} and ${ctx.question}: ${ctx.categories.map((c) => `${c.name} (\\(${c.letter}\\))`).join(", ")}. ${factText}`,
      diagram: { svg: renderVenn(drawing), alt: describeVenn(drawing) },
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(x\\).",
          boxes: [
            {
              id: "expr",
              label: fact.kind === "total" ? "Total of all the regions, in terms of \\(x\\) (working)" : `Number who ${ctx.verb} ${Z.name}, in terms of \\(x\\) (working)`,
              answer: { type: "expression", value: methodExpr, variables: ["x"] }
            },
            { id: "x", label: "\\(x =\\)", answer: numberSpec(x) }
          ],
          rule: { kind: "final", final: "x", marks: 2, method: [{ box: "expr", marks: 1 }] },
          markScheme: [`M1 for a correct equation, e.g. \\(${equation}\\)`, `A1 for \\(x = ${x}\\) cao`],
          explanation: `Use the fact: \\(${equation}\\). Solving gives \\(x = ${x}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the number of ${ctx.group} who do not ${ctx.verb} ${Z.name}.`,
          boxes: [
            {
              id: "n",
              answer: numberSpec(notZLin.a + notZLin.b * x),
              ft: notZLin.b === 0 ? undefined : { kind: "expression", value: asFormula(notZLin), inputs: { x: "a/x" } }
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${notZLin.a + notZLin.b * x}${notZLin.b ? " (ft their x)" : " cao"}`],
          explanation: `Add the regions outside the ${Z.letter} circle${notZLin.b ? ` (with \\(x = ${x}\\))` : ""}: ${notZ.map((k) => counts[k]).join(" + ")} = ${notZLin.a + notZLin.b * x}.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Find \\(n(${latex(p.notation)})\\).`,
          boxes: [
            {
              id: "n",
              answer: numberSpec(nLin.a + nLin.b * x),
              ft: nLin.b === 0 ? undefined : { kind: "expression", value: asFormula(nLin), inputs: { x: "a/x" } }
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${nLin.a + nLin.b * x}${nLin.b ? " (ft their x)" : " cao"}`],
          explanation: `\\(${latex(p.notation)}\\) is made up of the regions ${nRegions.map(regionName).join(", ")}${nLin.b ? ` (with \\(x = ${x}\\))` : ""}: ${nRegions
            .map((k) => counts[k])
            .join(" + ")} = ${nLin.a + nLin.b * x}.`
        }
      ]
    };
  }
});

/** "A only", "A and C only", "all three", "outside all circles" for a region key. */
function regionName(key: string): string {
  if (key === "none") return "outside all circles";
  if (key.length === 1) return `${key} only`;
  if (key.length === 2) return `${key[0]} and ${key[1]} only`;
  return "all three";
}

/** x from the stated fact, or NaN if it doesn't give a whole number. */
function solve(p: Omit<Params, "counts"> & { counts: Counts }): number {
  const keys = regionKeys(p.ctx);
  const L = p.ctx.categories.map((c) => c.letter);
  const z = linear(p.counts, keys.filter((k) => k !== "none" && k.includes(L[p.zIndex])), p.xRegion);
  const yTotal = categoryTotal(p.counts, L[p.yIndex]);
  const all = linear(p.counts, keys, p.xRegion);
  if (p.fact.kind === "total") return totalOf(p.counts) - all.a;
  if (p.fact.kind === "more") return yTotal + p.fact.k - z.a;
  return 2 * yTotal - z.a;
}
