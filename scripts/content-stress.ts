/**
 * npm run content:stress -- <subject> [topic] [--seeds 300]
 *
 * Generates many seeds per difficulty for every template (or one topic's) and reports failing seeds
 * and difficulties with too little variety. Exits 1 if any template has a problem. Read-only.
 */
import { relative } from "node:path";
import { stressProblems, stressTemplate } from "@/features/content/stress";
import { parseArgs } from "./lib/args";
import { loadTemplateFiles } from "./lib/load-content";

async function main() {
  const { positional, options } = parseArgs();
  const [subject, topic] = positional;
  const seeds = Number(options.seeds ?? 300);
  if (!subject) {
    console.error("Usage: npm run content:stress -- <subject> [topic] [--seeds 300]");
    process.exit(2);
  }
  const { files, problems } = await loadTemplateFiles(subject);
  const chosen = files.filter(({ template }) => !topic || template.topic === topic);
  for (const { template, file } of chosen) {
    const results = stressTemplate(template, seeds);
    const line = results.map((r) => `${r.difficulty} ${r.distinct}${r.errors ? ` (${r.errors} failing)` : ""}`).join(", ");
    console.log(`${template.id.padEnd(52)} ${line}  ${relative(process.cwd(), file)}`);
    problems.push(...stressProblems(template.id, results));
  }
  console.log(`\n${chosen.length} template(s), ${seeds} seeds per difficulty, ${problems.length} problem(s)`);
  for (const p of problems) console.log(`problem  ${p}`);
  process.exit(problems.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
