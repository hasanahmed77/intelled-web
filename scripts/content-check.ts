/**
 * npm run content:check -- <subject>
 *
 * Checks every template for a subject: metadata against the topic list,
 * generation and self-checks across seeds and difficulties, LaTeX, variety,
 * and (where the past papers have been fetched) copying. Exits 1 on errors.
 */
import { checkTemplates } from "@/features/content/check-content";
import { loadPastPaperText, loadTemplates, loadTopics } from "./lib/load-content";

async function main() {
  const subject = process.argv[2];
  if (!subject) {
    console.error("Usage: npm run content:check -- <subject>");
    process.exit(2);
  }

  const topics = loadTopics(subject);
  const { templates, problems } = await loadTemplates(subject);
  const pastPapers = loadPastPaperText(subject);

  console.log(`${subject}: ${templates.length} template(s)`);
  console.log(
    pastPapers
      ? `copying check: against ${pastPapers.length} past paper(s)`
      : "copying check: skipped (past papers not fetched; run npm run sources:fetch first)"
  );

  const report = checkTemplates(topics, templates, { pastPaperText: pastPapers ?? undefined });
  for (const t of report.templates) {
    const variety = Object.entries(t.variety).map(([d, n]) => `${d} ${n}`).join(", ");
    console.log(`  ${t.templateId}: ${variety || "no difficulties checked"}`);
  }

  const errors = [...problems, ...report.findings.filter((f) => f.level === "error").map((f) => `${f.templateId}: ${f.message}`)];
  const warnings = report.findings.filter((f) => f.level === "warning").map((f) => `${f.templateId}: ${f.message}`);
  for (const w of warnings) console.log(`warning  ${w}`);
  for (const e of errors) console.log(`ERROR    ${e}`);
  console.log(`\n${errors.length} error(s), ${warnings.length} warning(s)`);
  process.exit(errors.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
