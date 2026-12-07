import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import type { Template } from "@/features/content/template";
import { publishLogSchema, type PublishLogEntry } from "@/features/content/status";
import { subjectTopicsSchema, type SubjectTopics } from "@/features/content/topics";

function walk(dir: string, match: (file: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, match);
    return match(path) ? [path] : [];
  });
}

export function loadTopics(subject: string, root = process.cwd()): SubjectTopics {
  const path = join(root, "content", subject, "topics.json");
  return subjectTopicsSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

/** Every template file under content/<subject>/templates, with its path; each must `export default` a template. */
export async function loadTemplateFiles(
  subject: string,
  root = process.cwd()
): Promise<{ files: Array<{ template: Template<unknown>; file: string }>; problems: string[] }> {
  const dir = join(root, "content", subject, "templates");
  const paths = walk(dir, (f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).sort();
  const files: Array<{ template: Template<unknown>; file: string }> = [];
  const problems: string[] = [];
  for (const file of paths) {
    const mod = (await import(pathToFileURL(file).href)) as { default?: Template<unknown> };
    const t = mod.default;
    if (!t || typeof t.build !== "function" || typeof t.pick !== "function") {
      problems.push(`${relative(root, file)}: no default-exported template`);
      continue;
    }
    files.push({ template: t, file });
  }
  return { files, problems };
}

/** Every template under content/<subject>/templates. */
export async function loadTemplates(
  subject: string,
  root = process.cwd()
): Promise<{ templates: Template<unknown>[]; problems: string[] }> {
  const { files, problems } = await loadTemplateFiles(subject, root);
  return { templates: files.map((f) => f.template), problems };
}

/**
 * Text of the past question papers in sources/<subject>, if they've been fetched:
 * the .txt from `sources:extract` where there is one, else pdftotext on the fly.
 */
export function loadPastPaperText(subject: string, root = process.cwd()): string[] | null {
  const dir = join(root, "sources", subject);
  const pdfs = walk(dir, (f) => /_qp\.pdf$/.test(f));
  if (pdfs.length === 0) return null;
  try {
    return pdfs.map((pdf) => {
      const txt = pdf.replace(/\.pdf$/, ".txt");
      if (existsSync(txt) && statSync(txt).mtimeMs >= statSync(pdf).mtimeMs) return readFileSync(txt, "utf8");
      return execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    });
  } catch {
    return null; // pdftotext not installed
  }
}

/** Topics with a pattern catalogue (content/<subject>/analysis/patterns/<topic>.md). */
export function loadPatternTopics(subject: string, root = process.cwd()): Set<string> {
  const dir = join(root, "content", subject, "analysis", "patterns");
  return new Set(walk(dir, (f) => f.endsWith(".md")).map((f) => f.split("/").pop()!.replace(/\.md$/, "")));
}

export function publishLogPath(subject: string, root = process.cwd()): string {
  return join(root, "content", subject, "publish-log.json");
}

/** Publishes to non-local databases (content/<subject>/publish-log.json); empty if none yet. */
export function loadPublishLog(subject: string, root = process.cwd()): PublishLogEntry[] {
  const path = publishLogPath(subject, root);
  return existsSync(path) ? publishLogSchema.parse(JSON.parse(readFileSync(path, "utf8"))) : [];
}
