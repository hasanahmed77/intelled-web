// S1 + S2 + S8 / S7 · Paper 2: list the members of one set, count another,
// then the largest possible subset (medium, hard) or a probability (easy)
// (pattern catalogue: sets.md, May 2026 P2 and Nov 2026 P2).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { probabilityPart } from "../../../lib/paper2";
import {
  braces,
  describe,
  evaluate,
  intersect,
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

type Params = SetsSetup & { list: SetExpr; count: SetExpr; d: string };

/** Members a set inside the first two (and, with three sets, outside the third) may have. */
function allowed(p: Params): number[] {
  const [b, c, e] = p.names;
  const both = intersect(p.sets[b], p.sets[c]);
  return e ? both.filter((n) => !p.sets[e].includes(n)) : both;
}

export default defineTemplate<Params>({
  id: "mb2-sets-list-count",
  subject: "maths-b",
  paper: 2,
  topic: "sets",
  specRefs: ["2A", "2B", "2C", "2D", "2E", "2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "S1 + S2 + S8/S7: list, n( ), then largest subset or a probability (May 2026 P2, Nov 2026 P2 style)",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, difficulty === "hard" ? 3 : 2);
    const last = setup.names[setup.names.length - 1];
    const next = String.fromCharCode(last.charCodeAt(0) + (setup.names.length === 2 ? 2 : 1));
    const d = [next, "S", "T", "H", "K"].find((l) => /^[A-HJ-NP-Z]$/.test(l) && !setup.names.includes(l)) ?? "H";
    // (a) and (b) mustn't give away the set (c) asks for, so re-draw them a few times
    const target = difficulty === "easy" ? "" : braces(allowed({ ...setup, list: { op: "set", name: last }, count: { op: "set", name: last }, d }));
    const draw = () => {
      for (let i = 0; i < 8; i++) {
        const e = randomExpr(rng, setup.names, difficulty);
        if (braces(evaluate(e, setup.universe, setup.sets)) !== target) return e;
      }
      return randomExpr(rng, setup.names, difficulty);
    };
    return { ...setup, list: draw(), count: draw(), d };
  },
  accept: (p, difficulty) => {
    const listed = evaluate(p.list, p.universe, p.sets);
    const counted = evaluate(p.count, p.universe, p.sets);
    const same = (x: number[], y: number[]) => x.length === y.length && x.every((n, i) => n === y[i]);
    const ok =
      setsAreSensible(p) &&
      latex(p.list) !== latex(p.count) &&
      listed.length >= 1 &&
      listed.length <= 7 &&
      counted.length >= 1 &&
      counted.length < p.universe.length &&
      !same(listed, counted);
    if (!ok || difficulty === "easy") return ok;
    const [b, c] = p.names;
    const both = intersect(p.sets[b], p.sets[c]);
    const answer = allowed(p);
    return (
      answer.length >= 2 &&
      !same(listed, answer) &&
      !same(counted, answer) &&
      both.length < p.sets[b].length &&
      both.length < p.sets[c].length &&
      (p.names.length === 2 || answer.length < both.length) &&
      /^[A-Z]$/.test(p.d) &&
      !["I", "O"].includes(p.d) &&
      !p.names.includes(p.d)
    );
  },
  build: (p, difficulty) => {
    const listedAnswer = evaluate(p.list, p.universe, p.sets);
    const counted = evaluate(p.count, p.universe, p.sets);
    const traps = trapAnswers(p, (sets) => evaluate(p.list, p.universe, sets))
      .filter((t) => t.answer.length > 0)
      .map((t) => ({ match: setSpec(t.answer), feedback: t.feedback }));
    const hard = difficulty === "hard";

    const a: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `List the members of the set \\(${latex(p.list)}\\).`,
      boxes: [{ id: "members", label: "Members", answer: setSpec(listedAnswer), ...(traps.length ? { commonErrors: traps } : {}) }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for \\(${braces(listedAnswer)}\\) cao (brackets optional)`],
      explanation: `List each set: ${setsListed(p)}. The members of ℰ that are ${describe(p.list)}: \\(${braces(listedAnswer)}\\).`
    };

    const countErrors = counted.length > 1 ? [{ match: setSpec(counted), feedback: "n( ) means how many members, not the members themselves." }] : [];
    const b: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Find \\(n(${latex(p.count)})\\).`,
      boxes: [
        ...(hard ? [{ id: "workings", label: `Members of \\(${latex(p.count)}\\) (working)`, answer: setSpec(counted) }] : []),
        { id: "n", label: `\\(n(${latex(p.count)}) =\\)`, answer: numberSpec(counted.length), ...(countErrors.length ? { commonErrors: countErrors } : {}) }
      ],
      rule: hard ? { kind: "final", final: "n", marks: 2, method: [{ box: "workings", marks: 1 }] } : { kind: "all", marks: 1 },
      markScheme: hard ? [`M1 for listing the members \\(${braces(counted)}\\)`, `A1 for ${counted.length} cao`] : [`B1 for ${counted.length} cao`],
      explanation: `The members that are ${describe(p.count)} are \\(${braces(counted)}\\), so \\(n(${latex(p.count)}) = ${counted.length}\\).`
    };

    let c: QuestionPart;
    if (difficulty === "easy") {
      const k = counted.length;
      c = probabilityPart({
        id: "c",
        label: "(c)",
        stem: `A number is chosen at random from ℰ. Find the probability that it is in \\(${latex(p.count)}\\).`,
        countLabel: `How many members are in \\(${latex(p.count)}\\)? (working)`,
        k,
        total: p.universe.length,
        noun: ["member", "members"],
        explanation: `From (b), ${k} of the ${p.universe.length} members of ℰ are in \\(${latex(p.count)}\\). So the probability is \\(\\frac{${k}}{${p.universe.length}}\\).`
      });
    } else {
      const [s1, s2, s3] = p.names;
      const both = intersect(p.sets[s1], p.sets[s2]);
      const answer = allowed(p);
      const where = s3 ? `${s1} \\cap ${s2} \\cap ${s3}'` : `${s1} \\cap ${s2}`;
      const conditions = `\\(${p.d} \\subset ${s1}\\)${s3 ? ", " : " and "}\\(${p.d} \\subset ${s2}\\)${s3 ? ` and \\(${p.d} \\cap ${s3} = \\varnothing\\)` : ""}`;
      const union = p.sets[s1].length + p.sets[s2].length - both.length;
      const errors = [
        { match: numberSpec(union), feedback: `Every member of \\(${p.d}\\) has to be in both \\(${s1}\\) and \\(${s2}\\), so use \\(${s1} \\cap ${s2}\\), not \\(${s1} \\cup ${s2}\\).` },
        ...(s3 ? [{ match: numberSpec(both.length), feedback: `\\(${p.d} \\cap ${s3} = \\varnothing\\) means \\(${p.d}\\) has no members of \\(${s3}\\): take those out of \\(${s1} \\cap ${s2}\\).` }] : [])
      ].filter((err, i, all) => all.findIndex((o) => o.match.value === err.match.value) === i && err.match.value !== answer.length);
      c = {
        id: "c",
        label: "(c)",
        stem: `The set \\(${p.d}\\) is such that ${conditions}. Find the largest possible value of \\(n(${p.d})\\).`,
        boxes: [
          { id: "allowed", label: `Members that \\(${p.d}\\) could have (working)`, answer: setSpec(answer) },
          { id: "n", label: `\\(n(${p.d}) =\\)`, answer: numberSpec(answer.length), commonErrors: errors }
        ],
        rule: { kind: "final", final: "n", marks: 2, method: [{ box: "allowed", marks: 1 }] },
        markScheme: [`M1 for realising \\(${p.d}\\) must lie in \\(${where} = ${braces(answer)}\\)`, `A1 for ${answer.length} cao`],
        explanation: s3
          ? `\\(${p.d}\\) can only use members of \\(${s1} \\cap ${s2} = ${braces(both)}\\) that aren't in \\(${s3}\\): \\(${where} = ${braces(answer)}\\). So the largest \\(n(${p.d})\\) is ${answer.length}.`
          : `\\(${p.d}\\) can only use members of \\(${s1} \\cap ${s2} = ${braces(both)}\\), so the largest \\(n(${p.d})\\) is ${answer.length}.`
      };
    }

    return { stem: setsStem(p), parts: [a, b, c] };
  }
});
