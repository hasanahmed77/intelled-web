/**
 * npm run content:approve -- <subject> <notes.json> [--reviewer claude]
 *
 * Approves reviewed templates and logs why, in one step. notes.json:
 *   { "base": "text that starts every note", "notes": { "<template id>": "what was checked for it" } }
 * Every listed template must be a draft, pass a 300-seed stress check (no failing seed, enough
 * variety) and have a note. Nothing is written unless every template passes.
 */
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { z } from "zod";
import { fileStatus, recordDecision } from "@/features/content/review-files";
import { stressProblems, stressTemplate } from "@/features/content/stress";
import { parseArgs } from "./lib/args";
import { loadTemplateFiles } from "./lib/load-content";

const notesSchema = z.object({ base: z.string(), notes: z.record(z.string(), z.string().min(20)) });

async function main() {
  const { positional, options } = parseArgs();
  const [subject, notesPath] = positional;
  if (!subject || !notesPath) {
    console.error("Usage: npm run content:approve -- <subject> <notes.json> [--reviewer claude]");
    process.exit(2);
  }
  const { base, notes } = notesSchema.parse(JSON.parse(readFileSync(notesPath, "utf8")));
  const root = process.cwd();
  const { files } = await loadTemplateFiles(subject);
  const byId = new Map(files.map((f) => [f.template.id, f]));

  const problems: string[] = [];
  const chosen = Object.keys(notes).map((id) => ({ id, entry: byId.get(id) }));
  for (const { id, entry } of chosen) {
    if (!entry) { problems.push(`${id}: no template with this id`); continue; }
    const status = fileStatus(root, subject, entry.file);
    if (status !== "draft") problems.push(`${id}: status is ${status ?? "missing"}, not draft`);
    problems.push(...stressProblems(id, stressTemplate(entry.template)));
  }
  if (problems.length) {
    for (const p of problems) console.log(`problem  ${p}`);
    console.log("Nothing approved.");
    process.exit(1);
  }
  const reviewer = options.reviewer ?? "claude";
  let at = Date.now();
  for (const { id, entry } of chosen) {
    recordDecision(root, subject, relative(root, entry!.file), { templateId: id, decision: "approved", note: base + notes[id], reviewer }, new Date(at));
    at += 1000;
    console.log(`approved ${id}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
