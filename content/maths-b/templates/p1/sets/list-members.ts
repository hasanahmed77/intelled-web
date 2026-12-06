// S1 · List the members of a set expression (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import {
  braces,
  describe,
  evaluate,
  latex,
  listed,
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
  id: "mb1-sets-list-members",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2B", "2C", "2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S1: list the members of a union/intersection/complement",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, difficulty === "hard" && rng.bool(0.6) ? 3 : 2);
    return { ...setup, expr: randomExpr(rng, setup.names, difficulty) };
  },
  // every set used, a sensible answer: not empty and not everything
  accept: (p) => {
    const answer = evaluate(p.expr, p.universe, p.sets);
    return (
      setsAreSensible(p) &&
      p.names.every((n) => latex(p.expr).includes(n)) &&
      answer.length >= 1 &&
      answer.length <= 7 &&
      answer.length < p.universe.length
    );
  },
  build: (p) => {
    const answer = evaluate(p.expr, p.universe, p.sets);
    // the usual number-property mistakes (1 as a prime, missing 1 or n from factors)
    const commonErrors = trapAnswers(p, (sets) => evaluate(p.expr, p.universe, sets))
      .filter((t) => t.answer.length > 0)
      .map((t) => ({ match: setSpec(t.answer), feedback: t.feedback }));
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: `List the members of the set \\(${latex(p.expr)}\\).`,
          boxes: [{ id: "members", label: "Members", answer: setSpec(answer), ...(commonErrors.length ? { commonErrors } : {}) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${braces(answer)}\\) cao (brackets optional)`],
          explanation: `First list each set: ${setsListed(p)}. Then keep the members of ℰ that are ${describe(p.expr)}: \\(${braces(answer)}\\), that is ${listed(answer)}.`
        }
      ]
    };
  }
});
