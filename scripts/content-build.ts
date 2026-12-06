/**
 * npm run content:build -- <subject> <paper> <topic> [--include-drafts]
 * Builds one topic's worksheets and prints a summary (no database).
 */
import { buildTopicWorksheets } from "@/features/content/worksheets";
import { loadTemplates, loadTopics } from "./lib/load-content";

async function main() {
  const [subject, paper, topic] = process.argv.slice(2);
  if (!subject || !paper || !topic) {
    console.error("Usage: npm run content:build -- <subject> <paper> <topic> [--include-drafts]");
    process.exit(2);
  }
  const topics = loadTopics(subject);
  const { templates } = await loadTemplates(subject);
  const { worksheets, problems } = buildTopicWorksheets({
    topics,
    paper: Number(paper),
    topic,
    templates,
    includeDrafts: process.argv.includes("--include-drafts")
  });
  for (const difficulty of ["easy", "medium", "hard"]) {
    const ws = worksheets.filter((w) => w.difficulty === difficulty);
    const marks = ws.map((w) => w.marks);
    const mix = new Map<string, number>();
    for (const w of ws) for (const q of w.questions) mix.set(q.templateId, (mix.get(q.templateId) ?? 0) + 1);
    console.log(`${difficulty}: ${ws.length} worksheets, marks ${Math.min(...marks)}-${Math.max(...marks)}`);
    for (const [id, n] of [...mix].sort()) console.log(`   ${id}: ${n} questions`);
  }
  for (const p of problems) console.log(`problem  ${p}`);
  process.exit(problems.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
