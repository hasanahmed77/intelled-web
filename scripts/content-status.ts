/**
 * npm run content:status -- <subject>
 *
 * Where every paper/topic is: pattern catalogue, draft/approved templates,
 * missing difficulties, spec points not covered, and the latest publish to a
 * non-local database (from content/<subject>/publish-log.json). Read-only.
 */
import { contentStatus, formatStatus } from "@/features/content/status";
import { loadPatternTopics, loadPublishLog, loadTemplates, loadTopics } from "./lib/load-content";

async function main() {
  const subject = process.argv[2];
  if (!subject) {
    console.error("Usage: npm run content:status -- <subject>");
    process.exit(2);
  }
  const { templates, problems } = await loadTemplates(subject);
  const rows = contentStatus({
    topics: loadTopics(subject),
    templates,
    patternTopics: loadPatternTopics(subject),
    publishLog: loadPublishLog(subject)
  });
  console.log(formatStatus(subject, rows));
  for (const p of problems) console.log(`problem  ${p}`);
  process.exit(problems.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
