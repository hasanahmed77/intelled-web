/**
 * npm run sources:extract -- <subject> [--pages] [--root <dir>]
 *
 * Turns each fetched PDF in sources/<subject>/ into text (pdftotext -layout,
 * saved as .txt next to it) and, with --pages, page images (pdftoppm, PNG at
 * 110 dpi, in <name>-pages/) for reading diagrams. Skips outputs newer than
 * their PDF. Needs poppler (brew install poppler / apt install poppler-utils).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { extractionPlan } from "@/features/content/sources";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

function pdfsUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name.endsWith("-pages") ? [] : pdfsUnder(path);
    return name.endsWith(".pdf") ? [path] : [];
  });
}

function main() {
  const subject = process.argv[2];
  if (!subject || subject.startsWith("--")) {
    console.error("Usage: npm run sources:extract -- <subject> [--pages]");
    process.exit(2);
  }
  const root = arg("--root") ?? process.cwd();
  const dir = join(root, "sources", subject);
  const pdfs = pdfsUnder(dir).sort();
  if (pdfs.length === 0) {
    console.error(`No PDFs in ${relative(root, dir) || dir}. Run npm run sources:fetch -- ${subject} first.`);
    process.exit(1);
  }

  const modified = (path: string) => (existsSync(path) ? statSync(path).mtimeMs : null);
  const plan = extractionPlan(pdfs, modified, { pages: process.argv.includes("--pages") });
  let done = 0;
  let failed = 0;
  for (const step of plan) {
    const name = relative(dir, step.pdf);
    try {
      if (step.needsText) execFileSync("pdftotext", ["-layout", step.pdf, step.text], { stdio: "pipe" });
      if (step.needsPages) {
        mkdirSync(step.pages, { recursive: true });
        execFileSync("pdftoppm", ["-r", "110", "-png", step.pdf, join(step.pages, "page")], { stdio: "pipe" });
      }
      if (step.needsText || step.needsPages) {
        done += 1;
        console.log(`extract ${name}${step.needsText ? " text" : ""}${step.needsPages ? " pages" : ""}`);
      }
    } catch (error) {
      failed += 1;
      const message = (error as NodeJS.ErrnoException).code === "ENOENT" ? "pdftotext/pdftoppm not found (install poppler)" : (error as Error).message.split("\n")[0];
      console.error(`FAIL    ${name}  ${message}`);
    }
  }
  console.log(`\n${pdfs.length} PDFs: ${done} extracted, ${pdfs.length - done - failed} up to date, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main();
