// S3 + S2 + S7 · Paper 2: three-set Venn diagram with elements, counts, a
// probability, then "exactly one" (medium) or a conditional probability
// (hard), all ft their diagram (pattern catalogue: sets.md).
import { vennRegionKeys } from "@/features/marking/answers/venn";
import threeSets from "../../p1/sets/venn-three-sets";
import { conditionalPart, extendTemplate, nextPart } from "../../../lib/paper2";
import { braces, layoutFor, listed, numberSpec, regionsOf, type SetsSetup } from "../../../lib/sets";

type Extra = { given: number; also: number };

const keysFor = (p: SetsSetup) => vennRegionKeys(p.names, layoutFor(p.sets));
const sum = (regions: Record<string, number[]>, keys: string[]) => keys.reduce((s, k) => s + (regions[k]?.length ?? 0), 0);

export default extendTemplate(threeSets, {
  id: "mb2-sets-venn-elements",
  status: "approved",
  difficulties: ["medium", "hard"],
  specRefs: ["2C", "2D", "2E", "2H"],
  modelledOn: "S3/S2/S7: three-set element Venn, counts, probability; then exactly one (medium) or conditional (hard), ft their diagram",
  pick: (rng): Extra => {
    const given = rng.int(0, 2);
    return { given, also: (given + rng.int(1, 2)) % 3 };
  },
  accept: (p, { given, also }, difficulty) => {
    const keys = keysFor(p);
    const regions = regionsOf(p.universe, p.sets);
    if (difficulty === "medium") {
      const one = sum(regions, keys.filter((k) => k !== "none" && k.length === 1));
      return one > 0;
    }
    const den = keys.filter((k) => k !== "none" && k.includes(p.names[given]));
    const num = den.filter((k) => k.includes(p.names[also]));
    const n = sum(regions, num);
    return n > 0 && n < sum(regions, den);
  },
  parts: (p, { given, also }, difficulty, built) => {
    const keys = keysFor(p);
    const regions = regionsOf(p.universe, p.sets);
    const e = nextPart(built);
    if (difficulty === "medium") {
      const ones = keys.filter((k) => k !== "none" && k.length === 1);
      const members = ones.flatMap((k) => regions[k] ?? []).sort((a, b) => a - b);
      return [
        {
          id: e.id,
          label: e.label,
          stem: "How many members of ℰ are in exactly one of the three sets?",
          boxes: [{ id: "n", answer: numberSpec(members.length), ft: { kind: "venn-count", from: "a/venn", regions: ones } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${members.length} (ft their Venn diagram)`],
          explanation: `Exactly one set means the "only" regions (${ones.join(", ")}): \\(${braces(members)}\\), so ${members.length}.`
        }
      ];
    }
    const [G, A] = [p.names[given], p.names[also]];
    const denKeys = keys.filter((k) => k !== "none" && k.includes(G));
    const numKeys = denKeys.filter((k) => k.includes(A));
    const den = denKeys.flatMap((k) => regions[k] ?? []).sort((a, b) => a - b);
    const num = numKeys.flatMap((k) => regions[k] ?? []).sort((a, b) => a - b);
    return [
      conditionalPart({
        id: e.id,
        label: e.label,
        stem: `A number is chosen at random from the set \\(${G}\\). Find the probability that it is also in \\(${A}\\).`,
        numLabel: `How many members of \\(${G}\\) are also in \\(${A}\\)? (working)`,
        denLabel: `How many members does \\(${G}\\) have? (working)`,
        num: num.length,
        den: den.length,
        total: p.universe.length,
        numFt: { kind: "venn-count", from: "a/venn", regions: numKeys },
        denFt: { kind: "venn-count", from: "a/venn", regions: denKeys },
        pFt: { kind: "venn-probability", from: "a/venn", numerator: numKeys, denominator: denKeys },
        ftNote: "ft their Venn diagram",
        givenGroup: `the members of \\(${G}\\)`,
        explanation: `The number comes from \\(${G} = ${braces(den)}\\), which has ${den.length} members. Of those, ${num.length === 0 ? "none" : listed(num)} ${num.length === 1 ? "is" : "are"} also in \\(${A}\\). So the probability is \\(\\frac{${num.length}}{${den.length}}\\).`
      })
    ];
  }
});
