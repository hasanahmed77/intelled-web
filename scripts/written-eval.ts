/**
 * Marks known answers with the real second-opinion model and compares each verdict with an
 * examiner's (M-12). Run it before changing the model or its instructions:
 *
 *   npm run marking:eval [-- <model>]        with OPENAI_API_KEY and OPENAI_MARKING_MODEL set, or
 *   npx vercel env run -e production -- npm run marking:eval        to use Vercel's without saving them
 *
 * One call per answer. Prints verdicts only, never the key. Exits 1 if a wrong answer
 * is given a mark, or if more than 15% of the verdicts are wrong.
 */
import { pointStatuses } from "@/features/marking/answers/written";
import { askSecondOpinion } from "@/features/written-marking/second-opinion";
import { CASES } from "./lib/written-eval-cases";
import { OPPOSITE_CASES } from "./lib/written-eval-opposites";

async function main() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.argv[2] ?? process.env.OPENAI_MARKING_MODEL;
  if (!apiKey || !model) {
    console.error("Set OPENAI_API_KEY, and OPENAI_MARKING_MODEL or pass a model.");
    process.exit(2);
  }
  console.log(`model: ${model}\n`);
  const rows = await Promise.all(
    [...CASES, ...OPPOSITE_CASES].map(async ({ question, points, answer, met }) => {
      const statuses = pointStatuses({ type: "written", points, modelAnswer: "" }, answer);
      const open = points.filter((p) => statuses[p.id] === "unsure" || statuses[p.id] === "unmatched");
      const verdicts = open.length ? await askSecondOpinion({ apiKey, model, timeoutMs: 30_000 }, { question, points: open, answer }) : {};
      return points.map((p) => {
        const got = statuses[p.id] === "met" || verdicts[p.id]?.met === true;
        return { answer, point: p.text, by: verdicts[p.id] ? "ai" : "rules", got, want: met.includes(p.id) };
      });
    })
  );
  let answer = "";
  for (const r of rows.flat()) {
    if (r.answer !== answer) console.log(`\n"${(answer = r.answer)}"`);
    console.log(`  ${r.got === r.want ? "ok   " : r.got ? "GIVEN" : "MISS "} ${r.got ? "mark" : "no  "} (${r.by}) ${r.point}`);
  }
  const all = rows.flat();
  const given = all.filter((r) => r.got && !r.want).length;
  const missed = all.filter((r) => !r.got && r.want).length;
  console.log(`\n${all.length - given - missed}/${all.length} right. Wrongly given: ${given}. Wrongly refused: ${missed}.`);
  process.exit(given > 0 || given + missed > all.length * 0.15 ? 1 : 0);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
