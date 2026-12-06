// S8 · Subset reasoning: D ⊂ B and D ⊂ C, the largest possible n(D)
// (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import { braces, intersect, numberSpec, pickSets, setSpec, setsAreSensible, setsListed, setsStem, type SetsSetup } from "../../../lib/sets";

type Params = SetsSetup & { d: string };

export default defineTemplate<Params>({
  id: "mb1-sets-subset-max",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2D", "2F"],
  difficulties: ["medium", "hard"],
  status: "draft",
  modelledOn: "S8: a set inside two others; largest possible number of members",
  pick: (rng, difficulty) => {
    const setup = pickSets(rng, difficulty, 2);
    // the new set's letter: the next one after the two given
    const d = String.fromCharCode(setup.names[1].charCodeAt(0) + 2);
    return { ...setup, d };
  },
  accept: (p) => {
    const both = intersect(p.sets[p.names[0]], p.sets[p.names[1]]);
    return setsAreSensible(p) && both.length >= 2 && /^[A-Z]$/.test(p.d) && !p.names.includes(p.d);
  },
  build: (p) => {
    const [b, c] = p.names;
    const both = intersect(p.sets[b], p.sets[c]);
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: `The set \\(${p.d}\\) is such that \\(${p.d} \\subset ${b}\\) and \\(${p.d} \\subset ${c}\\). Find the largest possible value of \\(n(${p.d})\\).`,
          boxes: [
            { id: "both", label: `Members that \\(${p.d}\\) could have (working)`, answer: setSpec(both) },
            {
              id: "n",
              label: `\\(n(${p.d}) =\\)`,
              answer: numberSpec(both.length),
              commonErrors: [
                {
                  match: numberSpec(p.sets[b].length + p.sets[c].length - both.length),
                  feedback: `Every member of \\(${p.d}\\) has to be in both \\(${b}\\) and \\(${c}\\), so use \\(${b} \\cap ${c}\\), not \\(${b} \\cup ${c}\\).`
                }
              ]
            }
          ],
          rule: { kind: "final", final: "n", marks: 2, method: [{ box: "both", marks: 1 }] },
          markScheme: [`M1 for realising \\(${p.d}\\) must lie in \\(${b} \\cap ${c} = ${braces(both)}\\)`, `A1 for ${both.length} cao`],
          explanation: `${setsListed(p)}. A set inside both \\(${b}\\) and \\(${c}\\) can only use members of \\(${b} \\cap ${c} = ${braces(both)}\\). The largest such set is \\(${b} \\cap ${c}\\) itself, so the largest \\(n(${p.d})\\) is ${both.length}.`
        }
      ]
    };
  }
});
