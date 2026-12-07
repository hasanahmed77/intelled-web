// S4 + S7 · Paper 2: survey Venn diagram of counts, a count, then a
// probability; hard adds a conditional probability. Later parts ft their
// diagram (pattern catalogue: sets.md, Nov 2024 P2).
import survey from "../../p1/sets/venn-survey";
import { eventRegions, eventWords, randomEvent, type SurveyEvent } from "../../../lib/events";
import { conditionalPart, extendTemplate, nextPart, probabilityPart, sumText } from "../../../lib/paper2";
import { categoryTotal, pairTotal, regionKeys, totalOf } from "../../../lib/survey";

type Extra = { event: SurveyEvent; given: number; also: number };

export default extendTemplate(survey, {
  id: "mb2-sets-survey-probability",
  status: "approved",
  difficulties: ["medium", "hard"],
  specRefs: ["2D", "2H"],
  modelledOn: "S4 + S7: survey Venn of counts, a count, a probability; hard: conditional (Nov 2024 P2 style)",
  pick: (rng): Extra => {
    const given = rng.int(0, 2);
    return { event: randomEvent(rng), given, also: (given + rng.int(1, 2)) % 3 };
  },
  accept: ({ ctx, counts }, { event, given, also }) => {
    const k = eventRegions(ctx, regionKeys(ctx), event).reduce((s, r) => s + counts[r], 0);
    const L = ctx.categories.map((c) => c.letter);
    const num = pairTotal(counts, [L[given], L[also]].sort((a, b) => L.indexOf(a) - L.indexOf(b)).join(""));
    // no certain or impossible events; the conditional needs a real "given"
    return k > 0 && k < totalOf(counts) && num > 0 && num < categoryTotal(counts, L[given]);
  },
  parts: ({ ctx, counts }, { event, given, also }, difficulty, built) => {
    const keys = regionKeys(ctx);
    const N = totalOf(counts);
    const regions = eventRegions(ctx, keys, event);
    const k = regions.reduce((s, r) => s + counts[r], 0);
    const words = eventWords(ctx, event);
    const c = nextPart(built);
    const parts = [
      probabilityPart({
        id: c.id,
        label: c.label,
        stem: `One of the ${N} ${ctx.group} is chosen at random. Find the probability that they ${words}.`,
        countLabel: `How many ${ctx.group} ${words}? (working)`,
        k,
        total: N,
        noun: [ctx.group === "families" ? "family" : "person", ctx.group],
        countFt: { kind: "venn-count", from: "a/venn", regions },
        pFt: { kind: "venn-probability", from: "a/venn", numerator: regions, denominator: "all" },
        ftNote: "ft their Venn diagram",
        explanation: `${regions.length === 1 ? "The region" : "Add the regions"} for ${ctx.group} who ${words}: ${sumText(regions.map((r) => counts[r]))}. Out of all ${N} ${ctx.group}, the probability is \\(\\frac{${k}}{${N}}\\).`
      })
    ];
    if (difficulty === "hard") {
      const d = nextPart(built, 1);
      const [G, A] = [ctx.categories[given], ctx.categories[also]];
      const denRegions = keys.filter((r) => r !== "none" && r.includes(G.letter));
      const numRegions = denRegions.filter((r) => r.includes(A.letter));
      const num = numRegions.reduce((s, r) => s + counts[r], 0);
      const den = categoryTotal(counts, G.letter);
      parts.push(
        conditionalPart({
          id: d.id,
          label: d.label,
          stem: `One of the ${ctx.group} who ${ctx.verb} ${G.name} is chosen at random. Find the probability that they also ${ctx.verb} ${A.name}.`,
          numLabel: `How many ${ctx.verb} both ${G.name} and ${A.name}? (working)`,
          denLabel: `How many ${ctx.verb} ${G.name}? (working)`,
          num,
          den,
          total: N,
          numFt: { kind: "venn-count", from: "a/venn", regions: numRegions },
          denFt: { kind: "venn-count", from: "a/venn", regions: denRegions },
          pFt: { kind: "venn-probability", from: "a/venn", numerator: numRegions, denominator: denRegions },
          ftNote: "ft their Venn diagram",
          givenGroup: `the ${ctx.group} who ${ctx.verb} ${G.name}`,
          explanation: `Only the ${ctx.group} who ${ctx.verb} ${G.name} count: the ${G.letter} circle, ${denRegions.map((r) => counts[r]).join(" + ")} = ${den}. Of those, ${numRegions.map((r) => counts[r]).join(" + ")} = ${num} also ${ctx.verb} ${A.name} (the part of the ${G.letter} circle inside ${A.letter}). So the probability is \\(\\frac{${num}}{${den}}\\).`
        })
      );
    }
    return parts;
  }
});
