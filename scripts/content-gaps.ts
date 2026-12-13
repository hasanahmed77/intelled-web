/**
 * npm run content:gaps -- <subject>
 *
 * Reads every pattern catalogue (content/<subject>/analysis/patterns/*.md) and lists the answer
 * types the patterns use and every need they flag (new answer types, diagrams, inputs). Run after
 * analysing all topics, before writing templates. Read-only.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { formatGapReport, gapReport } from "@/features/content/gaps";

const subject = process.argv[2];
if (!subject) {
  console.error("Usage: npm run content:gaps -- <subject>");
  process.exit(2);
}
const dir = join(process.cwd(), "content", subject, "analysis", "patterns");
const catalogues = existsSync(dir)
  ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => ({ topic: f.replace(/\.md$/, ""), markdown: readFileSync(join(dir, f), "utf8") }))
  : [];
console.log(formatGapReport(subject, gapReport(catalogues)));
