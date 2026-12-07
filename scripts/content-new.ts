/**
 * npm run content:new -- <subject> topic <topic>
 *   Starts a topic: content/<subject>/analysis/patterns/<topic>.md with the
 *   catalogue headings and the topic's spec points filled in.
 *
 * npm run content:new -- <subject> template <paper> <topic> <name> ["<pattern>"]
 *   Starts a draft template: content/<subject>/templates/p<paper>/<topic>/<name>.ts
 *   with id, spec refs and status filled in. "<pattern>" is e.g. "S2: count n( )".
 *
 * Never overwrites an existing file.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { findTopic, idPrefix, patternCatalogueSource, templateId, templateSource } from "@/features/content/scaffold";
import { loadTemplates, loadTopics } from "./lib/load-content";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

function create(root: string, path: string, source: string) {
  if (existsSync(path)) throw new Error(`${relative(root, path)} already exists; not overwriting it`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, source);
  console.log(`created ${relative(root, path)}`);
}

async function main() {
  const root = arg("--root") ?? process.cwd();
  const [subject, kind, ...rest] = process.argv.slice(2).filter((a, i, all) => a !== "--root" && all[i - 1] !== "--root");
  const topics = subject ? loadTopics(subject, root) : null;
  if (!topics || (kind !== "topic" && kind !== "template")) {
    console.error('Usage: npm run content:new -- <subject> topic <topic>\n       npm run content:new -- <subject> template <paper> <topic> <name> ["<pattern>"]');
    process.exit(2);
  }

  if (kind === "topic") {
    const topic = findTopic(topics, rest[0] ?? "");
    create(root, join(root, "content", subject, "analysis", "patterns", `${topic.id}.md`), patternCatalogueSource({ topics, topic }));
    return;
  }

  const [paperArg, topicId, name, pattern] = rest;
  const paper = Number(paperArg);
  if (!Number.isInteger(paper) || !topicId || !name) throw new Error("template needs <paper> <topic> <name>");
  const topic = findTopic(topics, topicId, paper);
  const { templates } = await loadTemplates(subject, root);
  const id = templateId(idPrefix(subject, templates.map((t) => t.id)), paper, topic.id, name);
  if (templates.some((t) => t.id === id)) throw new Error(`template id ${id} is already used`);
  create(
    root,
    join(root, "content", subject, "templates", `p${paper}`, topic.id, `${name}.ts`),
    templateSource({ topics, id, paper, topic, pattern: pattern ?? "TODO: pattern id and what it asks" })
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
