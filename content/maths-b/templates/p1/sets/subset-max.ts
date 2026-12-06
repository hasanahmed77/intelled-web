// S8 · Subset reasoning: D ⊂ B and D ⊂ C (hard: and D ∩ E = ∅), the largest
// possible n(D) (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import { braces, intersect, numberSpec, pickSets, setSpec, setsAreSensible, setsListed, setsStem, type SetsSetup } from "../../../lib/sets";

type Params = SetsSetup & { d: string };

/** Members H may have: in the first two sets and, with three sets, not in the third. */
function allowed(p: Params): number[] {
  const [b, c, e] = p.names;
  const both = intersect(p.sets[b], p.sets[c]);
  return e ? both.filter((n) => !p.sets[e].includes(n)) : both;
}

export default defineTemplate<Params>({
  id: "mb1-sets-subset-max",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2D", "2F"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "S8: a set inside two others (hard: and disjoint from a third); largest possible number of members",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, difficulty === "hard" ? 3 : 2);
    // the new set's letter: one not used by the given sets
    const last = setup.names[setup.names.length - 1];
    const d = String.fromCharCode(last.charCodeAt(0) + (setup.names.length === 2 ? 2 : 1));
    return { ...setup, d };
  },
  accept: (p) => {
    const [b, c, e] = p.names;
    const both = intersect(p.sets[b], p.sets[c]);
    const answer = allowed(p);
    return (
      setsAreSensible(p) &&
      answer.length >= 2 &&
      // ⊂ read as "a proper subset" must not change the answer
      answer.length < p.sets[b].length &&
      answer.length < p.sets[c].length &&
      // neither given set inside the other, or one condition says nothing
      both.length < p.sets[b].length &&
      both.length < p.sets[c].length &&
      // with a third set, its condition has to matter
      (!e || answer.length < both.length) &&
      /^[A-Z]$/.test(p.d) &&
      !["I", "O"].includes(p.d) &&
      !p.names.includes(p.d)
    );
  },
  build: (p) => {
    const [b, c, e] = p.names;
    const both = intersect(p.sets[b], p.sets[c]);
    const answer = allowed(p);
    const union = p.sets[b].length + p.sets[c].length - both.length;
    const where = e ? `${b} \\cap ${c} \\cap ${e}'` : `${b} \\cap ${c}`;
    const conditions = `\\(${p.d} \\subset ${b}\\)${e ? ", " : " and "}\\(${p.d} \\subset ${c}\\)${e ? ` and \\(${p.d} \\cap ${e} = \\varnothing\\)` : ""}`;
    const commonErrors = [
      {
        match: numberSpec(union),
        feedback: `Every member of \\(${p.d}\\) has to be in both \\(${b}\\) and \\(${c}\\), so use \\(${b} \\cap ${c}\\), not \\(${b} \\cup ${c}\\).`
      },
      ...(e
        ? [
            {
              match: numberSpec(both.length),
              feedback: `\\(${p.d} \\cap ${e} = \\varnothing\\) means \\(${p.d}\\) has no members of \\(${e}\\): take those out of \\(${b} \\cap ${c}\\).`
            }
          ]
        : [])
    ].filter((err, i, all) => all.findIndex((o) => o.match.value === err.match.value) === i && err.match.value !== answer.length);
    const explanation = e
      ? `${setsListed(p)}. A set inside both \\(${b}\\) and \\(${c}\\) can only use members of \\(${b} \\cap ${c} = ${braces(both)}\\). It can't share any members with \\(${e}\\), so remove those: \\(${where} = ${braces(answer)}\\). So the largest \\(n(${p.d})\\) is ${answer.length}.`
      : `${setsListed(p)}. A set inside both \\(${b}\\) and \\(${c}\\) can only use members of \\(${b} \\cap ${c} = ${braces(both)}\\). The largest such set is \\(${b} \\cap ${c}\\) itself, so the largest \\(n(${p.d})\\) is ${answer.length}.`;
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: `The set \\(${p.d}\\) is such that ${conditions}. Find the largest possible value of \\(n(${p.d})\\).`,
          boxes: [
            { id: "both", label: `Members that \\(${p.d}\\) could have (working)`, answer: setSpec(answer) },
            { id: "n", label: `\\(n(${p.d}) =\\)`, answer: numberSpec(answer.length), commonErrors }
          ],
          rule: { kind: "final", final: "n", marks: 2, method: [{ box: "both", marks: 1 }] },
          markScheme: [`M1 for realising \\(${p.d}\\) must lie in \\(${where} = ${braces(answer)}\\)`, `A1 for ${answer.length} cao`],
          explanation
        }
      ]
    };
  }
});
