/**
 * npm run content:review -- <subject> [--out <dir>]
 *
 * Generates samples of every template for the review page (/admin/review)
 * into <dir>/.content-review/<subject>.json (default: this folder; git-ignored).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { snapshotTemplate, type ReviewSnapshot } from "@/features/content/review-snapshot";
import { loadTemplateFiles } from "./lib/load-content";

async function main() {
  const subject = process.argv[2];
  if (!subject || subject.startsWith("--")) {
    console.error("Usage: npm run content:review -- <subject> [--out <dir>]");
    process.exit(2);
  }
  const outIndex = process.argv.indexOf("--out");
  const outRoot = outIndex === -1 ? process.cwd() : process.argv[outIndex + 1];

  const { files, problems } = await loadTemplateFiles(subject);
  for (const p of problems) console.log(`problem  ${p}`);
  const snapshot: ReviewSnapshot = {
    subject,
    generatedAt: new Date().toISOString(),
    templates: files.map(({ template, file }) => snapshotTemplate(template, relative(process.cwd(), file)))
  };
  const dir = join(outRoot, ".content-review");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${subject}.json`);
  writeFileSync(path, JSON.stringify(snapshot, null, 2));
  const broken = snapshot.templates.filter((t) => t.error);
  console.log(`${snapshot.templates.length} template(s) -> ${relative(process.cwd(), path) || path}${broken.length ? `, ${broken.length} with errors` : ""}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
