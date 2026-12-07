// S3 + S2 + S7 · Paper 2: two-set Venn diagram with elements, a count and a
// probability, ft their diagram (pattern catalogue: sets.md).
import { vennRegionKeys } from "@/features/marking/answers/venn";
import twoSets from "../../p1/sets/venn-two-sets";
import { extendTemplate, nextPart, probabilityPart } from "../../../lib/paper2";
import { S, and, braces, describe, evaluate, latex, not, numberSpec, or, regionsIn, type SetExpr } from "../../../lib/sets";

type Extra = { count: SetExpr; chance: SetExpr };

export default extendTemplate(twoSets, {
  id: "mb2-sets-two-set-probability",
  status: "approved",
  difficulties: ["easy", "medium"],
  specRefs: ["2C", "2D", "2E", "2H"],
  modelledOn: "S3/S2/S7: two-set element Venn, n( ) and a probability, ft their diagram",
  pick: (rng, difficulty, p): Extra => {
    const [a, b] = rng.shuffle(p.names);
    const counts =
      difficulty === "easy" ? [or(S(a), S(b)), S(a)] : [not(or(S(a), S(b))), and(S(a), not(S(b))), or(not(S(a)), S(b))];
    const chances = difficulty === "easy" ? [and(S(a), S(b)), S(b)] : [not(S(a)), and(not(S(a)), S(b)), not(and(S(a), S(b)))];
    return { count: rng.pick(counts), chance: rng.pick(chances) };
  },
  accept: (p, { count, chance }) => {
    const n = evaluate(chance, p.universe, p.sets).length;
    return latex(count) !== latex(chance) && evaluate(count, p.universe, p.sets).length > 0 && n > 0 && n < p.universe.length;
  },
  parts: (p, { count, chance }, _difficulty, built) => {
    const keys = vennRegionKeys(p.names, "overlap");
    const b = nextPart(built);
    const c = nextPart(built, 1);
    const inCount = evaluate(count, p.universe, p.sets);
    const inChance = evaluate(chance, p.universe, p.sets);
    const total = p.universe.length;
    return [
      {
        id: b.id,
        label: b.label,
        stem: `Find \\(n(${latex(count)})\\).`,
        boxes: [
          {
            id: "n",
            label: `\\(n(${latex(count)}) =\\)`,
            answer: numberSpec(inCount.length),
            ft: { kind: "venn-count", from: "a/venn", regions: regionsIn(count, keys) },
            ...(inCount.length > 1 ? { commonErrors: [{ match: { type: "set", items: inCount.map(numberSpec) }, feedback: "n( ) means how many members, not the members themselves." }] } : {})
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${inCount.length} (ft their Venn diagram)`],
        explanation: `The members that are ${describe(count)} are \\(${braces(inCount)}\\), so \\(n(${latex(count)}) = ${inCount.length}\\).`
      },
      probabilityPart({
        id: c.id,
        label: c.label,
        stem: `A number is chosen at random from ℰ. Find the probability that it is in \\(${latex(chance)}\\).`,
        countLabel: `How many members are in \\(${latex(chance)}\\)? (working)`,
        k: inChance.length,
        total,
        noun: ["member", "members"],
        countFt: { kind: "venn-count", from: "a/venn", regions: regionsIn(chance, keys) },
        pFt: { kind: "venn-probability", from: "a/venn", numerator: regionsIn(chance, keys), denominator: "all" },
        ftNote: "ft their Venn diagram",
        explanation: `\\(${latex(chance)} = ${braces(inChance)}\\): ${inChance.length} of the ${total} members of ℰ. So the probability is \\(\\frac{${inChance.length}}{${total}}\\).`
      })
    ];
  }
});
