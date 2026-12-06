// S3 · Complete a two-set Venn diagram with listed elements (pattern catalogue: sets.md).
import { defineTemplate } from "@/features/content/template";
import { vennRegionKeys } from "@/features/marking/answers/venn";
import { elementVenn, listed, pickSets, regionsOf, setsAreSensible, setsListed, setsStem, type SetsSetup } from "../../../lib/sets";

export default defineTemplate<SetsSetup>({
  id: "mb1-sets-venn-two-sets",
  subject: "maths-b",
  paper: 1,
  topic: "sets",
  specRefs: ["2A", "2G", "2H"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "S3: show the information on a two-set Venn diagram (elements)",
  pick: (rng, difficulty) => pickSets(rng, difficulty, 2),
  // all four regions used, so the diagram isn't trivially empty anywhere but one place
  accept: (p) => {
    const regions = regionsOf(p.universe, p.sets);
    const filled = vennRegionKeys(p.names, "overlap").filter((k) => (regions[k] ?? []).length > 0).length;
    return setsAreSensible(p) && filled >= 3 && p.universe.length <= 13;
  },
  build: (p) => {
    const keys = vennRegionKeys(p.names, "overlap");
    const venn = elementVenn(p.universe, p.sets, "overlap", keys);
    const regions = regionsOf(p.universe, p.sets);
    const [a, b] = p.names;
    const where = (k: string) => (regions[k]?.length ? listed(regions[k]) : "nothing");
    return {
      stem: setsStem(p),
      parts: [
        {
          id: "a",
          label: "",
          stem: "Show all this information on the Venn diagram: write each member of ℰ in the correct region.",
          boxes: [{ id: "venn", answer: venn }],
          rule: { kind: "regions", box: "venn", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
          markScheme: ["B2 for all four regions correct", "(B1 for 2 or 3 regions correct)"],
          explanation: `List the sets: ${setsListed(p)}. In both \\(${a}\\) and \\(${b}\\): ${where(`${a}${b}`)}. In \\(${a}\\) only: ${where(a)}. In \\(${b}\\) only: ${where(b)}. In neither (outside both circles): ${where("none")}. Check every member of ℰ appears exactly once.`
        }
      ]
    };
  }
});
