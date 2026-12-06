// S2 · Count the elements of a set expression, n( … ) (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import {
  braces,
  describe,
  evaluate,
  latex,
  numberSpec,
  pickSets,
  randomExpr,
  setSpec,
  setsAreSensible,
  setsListed,
  setsStem,
  trapAnswers,
  type SetExpr,
  type SetsSetup
} from "../../../lib/sets";

type Params = SetsSetup & { expr: SetExpr };

export default defineTemplate<Params>({
  id: "mb1-sets-count-elements",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2C", "2D", "2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S2: find n( ) of a union/intersection/complement",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, difficulty === "hard" && rng.bool(0.6) ? 3 : 2);
    return { ...setup, expr: randomExpr(rng, setup.names, difficulty) };
  },
  accept: (p) => {
    const answer = evaluate(p.expr, p.universe, p.sets);
    return setsAreSensible(p) && p.names.every((n) => latex(p.expr).includes(n)) && answer.length >= 2 && answer.length < p.universe.length;
  },
  build: (p, difficulty) => {
    const members = evaluate(p.expr, p.universe, p.sets);
    const n = members.length;
    // writing the members instead of how many there are, and number-property slips
    const commonErrors = [
      ...(members.length > 1 ? [{ match: setSpec(members), feedback: "n( ) means how many members, not the members themselves." }] : []),
      ...trapAnswers(p, (sets) => evaluate(p.expr, p.universe, sets)).map((t) => ({
        match: numberSpec(t.answer.length),
        feedback: t.feedback
      }))
    ].filter((e, i, all) => all.findIndex((x) => JSON.stringify(x.match) === JSON.stringify(e.match)) === i && !(e.match.type === "number" && e.match.value === n));

    const twoMarks = difficulty === "hard";
    const explanation = `List each set: ${setsListed(p)}. The members of ℰ that are ${describe(p.expr)} are \\(${braces(members)}\\), so \\(n(${latex(p.expr)}) = ${n}\\).`;
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(n(${latex(p.expr)})\\).`,
          boxes: [
            ...(twoMarks
              ? [{ id: "members", label: `Members of \\(${latex(p.expr)}\\) (working)`, answer: setSpec(members) }]
              : []),
            { id: "n", label: `\\(n(${latex(p.expr)}) =\\)`, answer: numberSpec(n), ...(commonErrors.length ? { commonErrors } : {}) }
          ],
          rule: twoMarks
            ? { kind: "final", final: "n", marks: 2, method: [{ box: "members", marks: 1 }] }
            : { kind: "all", marks: 1 },
          markScheme: twoMarks
            ? [`M1 for listing the members \\(${braces(members)}\\)`, `A1 for ${n} cao`]
            : [`B1 for ${n} cao`],
          explanation
        }
      ]
    };
  }
});
