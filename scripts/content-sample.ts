/**
 * npm run content:sample -- <template file> <difficulty> [seed] [count]
 * Prints generated questions with answers, for authoring and review.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { canonicalAnswer } from "@/features/marking/check";
import { generateQuestion, type Difficulty, type Template } from "@/features/content/template";

async function main() {
  const [file, difficulty, seedArg = "0", countArg = "1"] = process.argv.slice(2);
  if (!file || !difficulty) {
    console.error("Usage: npm run content:sample -- <template file> <easy|medium|hard> [seed] [count]");
    process.exit(2);
  }
  const t = (await import(pathToFileURL(resolve(file)).href)).default as Template<unknown>;
  for (let i = 0; i < Number(countArg); i += 1) {
    const seed = Number(seedArg) + i;
    const q = generateQuestion(t, { seed, difficulty: difficulty as Difficulty });
    console.log(`\n=== ${q.templateId} · ${difficulty} · seed ${seed} · ${q.marks} marks`);
    if (q.content.stem) console.log(q.content.stem.replace(/<br\/>/g, "\n"));
    for (const p of q.content.parts) {
      console.log(`\n${p.label} ${p.stem}`);
      for (const b of p.boxes) {
        console.log(`   [${b.id}${b.label ? ` · ${b.label}` : ""}] ${JSON.stringify(canonicalAnswer(b.answer))}`);
        for (const e of b.commonErrors ?? []) console.log(`      mistake ${JSON.stringify(canonicalAnswer(e.match))}: ${e.feedback}`);
        if (b.ft) console.log(`      ft ${JSON.stringify(b.ft)}`);
      }
      console.log(`   rule ${JSON.stringify(p.rule)}`);
      for (const m of p.markScheme) console.log(`   MS  ${m}`);
      console.log(`   EXPLANATION ${p.explanation}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
