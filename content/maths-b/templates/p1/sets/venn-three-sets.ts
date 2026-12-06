// S3 + S2 + S7 · Three-set Venn diagram with elements, then counts and a
// probability marked "ft their diagram" (pattern catalogue: sets.md).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { vennRegionKeys } from "@/features/marking/answers/venn";
import type { MarkRule } from "@/features/marking/mark";
import {
  S,
  and,
  braces,
  describe,
  elementVenn,
  evaluate,
  latex,
  layoutFor,
  listed,
  not,
  numberSpec,
  or,
  pickSets,
  randomExpr,
  regionsIn,
  regionsOf,
  setsAreSensible,
  setsListed,
  setsStem,
  type SetExpr,
  type SetsSetup
} from "../../../lib/sets";

type Params = SetsSetup & { countA: SetExpr; countB: SetExpr; probability: SetExpr };

export default defineTemplate<Params>({
  id: "mb1-sets-venn-three-sets",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2C", "2D", "2E", "2H"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "S3/S2/S7: three-set element Venn, then n( ) and a probability, ft their diagram",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty === "hard" ? "hard" : "medium", 3);
    const [a, b, c] = setup.names;
    const countA = difficulty === "hard" ? randomExpr(rng, setup.names, "hard") : and(and(not(S(a)), not(S(b))), not(S(c)));
    const countB = randomExpr(rng, setup.names, difficulty === "hard" ? "hard" : "medium");
    const probability = rng.pick([or(S(a), S(c)), or(S(a), S(b)), and(S(b), not(S(c)))]);
    return { ...setup, countA, countB, probability };
  },
  accept: (p) => {
    const layout = layoutFor(p.sets);
    const regions = regionsOf(p.universe, p.sets);
    const keys = vennRegionKeys(p.names, layout);
    const filled = keys.filter((k) => (regions[k] ?? []).length > 0).length;
    const sizes = [p.countA, p.countB, p.probability].map((e) => evaluate(e, p.universe, p.sets).length);
    return (
      setsAreSensible(p) &&
      p.universe.length <= 13 &&
      filled >= keys.length - 2 &&
      sizes.every((n) => n >= 1 && n < p.universe.length) &&
      // (b) and (c) must ask about different regions, not just different notation
      regionsIn(p.countA, keys).join() !== regionsIn(p.countB, keys).join()
    );
  },
  build: (p, difficulty) => {
    const layout = layoutFor(p.sets);
    const keys = vennRegionKeys(p.names, layout);
    const venn = elementVenn(p.universe, p.sets, layout, keys);
    const regions = regionsOf(p.universe, p.sets);
    const total = p.universe.length;
    const where = (k: string) => (regions[k]?.length ? listed(regions[k]) : "nothing");
    // Pearson: 8 regions B3 / B2 for 5-7 / B1 for 2-4; 6 regions B3 / B2 for 4-5 / B1 for 3
    const rule: MarkRule =
      keys.length === 8
        ? { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 5, marks: 2 }, { minCorrect: 2, marks: 1 }] }
        : { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: keys.length - 2, marks: 2 }, { minCorrect: 3, marks: 1 }] };
    const [a, , c] = p.names;
    const layoutNote = layout === "row" ? ` \\(${a}\\) and \\(${c}\\) have no members in common, so their circles don't overlap.` : "";

    const countPart = (id: string, label: string, expr: SetExpr): QuestionPart => {
      const members = evaluate(expr, p.universe, p.sets);
      return {
        id,
        label,
        stem: `Find \\(n(${latex(expr)})\\).`,
        boxes: [
          {
            id: "n",
            label: `\\(n(${latex(expr)}) =\\)`,
            answer: numberSpec(members.length),
            ft: { kind: "venn-count", from: "a/venn", regions: regionsIn(expr, keys) }
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${members.length} (ft their Venn diagram)`],
        explanation: `The members that are ${describe(expr)} are \\(${braces(members)}\\), so the answer is ${members.length}.`
      };
    };

    const inP = evaluate(p.probability, p.universe, p.sets);
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Complete the Venn diagram, writing each member of ℰ in the correct region.",
          boxes: [{ id: "venn", answer: venn }],
          rule,
          markScheme: [
            `B3 for all ${keys.length} regions correct`,
            keys.length === 8 ? "(B2 for 5 to 7 regions correct, B1 for 2 to 4)" : `(B2 for ${keys.length - 2} or ${keys.length - 1} regions correct, B1 for 3)`
          ],
          explanation: `List the sets: ${setsListed(p)}.${layoutNote} Then place each number: ${keys
            .map((k) => `${k === "none" ? "outside all circles" : `region ${k}`}: ${where(k)}`)
            .join("; ")}.`
        },
        countPart("b", "(b)", p.countA),
        countPart("c", "(c)", p.countB),
        {
          id: "d",
          label: "(d)",
          stem: `A number is picked at random from ℰ. Find the probability that it is in the set \\(${latex(p.probability)}\\).`,
          boxes: [
            {
              id: "count",
              label: `How many members are in \\(${latex(p.probability)}\\)? (working)`,
              answer: numberSpec(inP.length),
              ft: { kind: "venn-count", from: "a/venn", regions: regionsIn(p.probability, keys) }
            },
            {
              id: "p",
              label: "Probability",
              answer: { type: "number", value: inP.length / total, accuracy: { kind: "sf", sf: 3 } },
              ft: { kind: "venn-probability", from: "a/venn", numerator: regionsIn(p.probability, keys), denominator: "all" },
              commonErrors: [
                { match: numberSpec(inP.length), feedback: `That's how many numbers are in the set. The probability is that number out of ${total}.` }
              ]
            }
          ],
          rule: { kind: "final", final: "p", marks: 2, method: [{ box: "count", marks: 1 }] },
          markScheme: [
            `M1 for ${inP.length} member${inP.length === 1 ? "" : "s"} (ft their Venn diagram)`,
            `A1 for \\(\\frac{${inP.length}}{${total}}\\) oe (decimals to 3 significant figures; ft their diagram)`
          ],
          explanation: `\\(${latex(p.probability)} = ${braces(inP)}\\), which has ${inP.length} member${inP.length === 1 ? "" : "s"} out of ${total} in ℰ. So the probability is \\(\\frac{${inP.length}}{${total}}\\).`
        }
      ]
    };
  }
});
