// S7 · Probability that a number chosen from ℰ is in a set expression
// (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import {
  braces,
  describe,
  evaluate,
  latex,
  numberSpec,
  pickSets,
  randomExpr,
  setsAreSensible,
  setsListed,
  setsStem,
  type SetExpr,
  type SetsSetup
} from "../../../lib/sets";

type Params = SetsSetup & { expr: SetExpr };

export default defineTemplate<Params>({
  id: "mb1-sets-probability",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2C", "2D", "2E"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "S7: probability a number chosen at random from the universal set is in a set",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, 2);
    return { ...setup, expr: randomExpr(rng, setup.names, difficulty) };
  },
  accept: (p) => {
    const k = evaluate(p.expr, p.universe, p.sets).length;
    return setsAreSensible(p) && p.names.every((n) => latex(p.expr).includes(n)) && k >= 1 && k < p.universe.length;
  },
  build: (p) => {
    const members = evaluate(p.expr, p.universe, p.sets);
    const k = members.length;
    const total = p.universe.length;
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: `A number is chosen at random from ℰ. Find the probability that the number is in \\(${latex(p.expr)}\\).`,
          boxes: [
            { id: "count", label: `How many members does \\(${latex(p.expr)}\\) have? (working)`, answer: numberSpec(k) },
            {
              id: "p",
              label: "Probability",
              answer: { type: "number", value: k / total, accuracy: { kind: "sf", sf: 3 } },
              commonErrors: [
                { match: numberSpec(k), feedback: `That's how many members there are. The probability is ${k} out of the ${total} members of ℰ.` },
                ...(total - k !== k
                  ? [{ match: { type: "number" as const, value: (total - k) / total, accuracy: { kind: "sf" as const, sf: 3 } }, feedback: `That's the probability of not being in the set. Count the members that are ${describe(p.expr)}.` }]
                  : [])
              ]
            }
          ],
          rule: { kind: "final", final: "p", marks: 2, method: [{ box: "count", marks: 1 }] },
          markScheme: [`M1 for ${k} member${k === 1 ? "" : "s"} or a denominator of ${total}`, `A1 for \\(\\frac{${k}}{${total}}\\) oe (decimals to 3 significant figures)`],
          explanation: `List the sets: ${setsListed(p)}. The members that are ${describe(p.expr)} are \\(${braces(members)}\\): ${k} of the ${total} members of ℰ. So the probability is \\(\\frac{${k}}{${total}}\\).`
        }
      ]
    };
  }
});
