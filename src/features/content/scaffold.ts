import type { SubjectTopics, Topic } from "@/features/content/topics";

// AU-4: starter files for new topics and templates, so every one has the same structure.

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Template id prefix for a subject: from its existing templates ("mb1-…" → "mb"), else its initials. */
export function idPrefix(subject: string, existingIds: string[]): string {
  const fromIds = existingIds.map((id) => id.match(/^([a-z]+)\d+-/)?.[1]).find(Boolean);
  return fromIds ?? subject.split("-").map((w) => w[0]).join("");
}

export function templateId(prefix: string, paper: number, topic: string, slug: string): string {
  if (!SLUG.test(slug)) throw new Error(`template name "${slug}" must be lower-case words joined by hyphens`);
  return `${prefix}${paper}-${topic}-${slug}`;
}

export function findTopic(topics: SubjectTopics, topicId: string, paper?: number): Topic {
  const topic = topics.topics.find((t) => t.id === topicId);
  if (!topic) throw new Error(`unknown topic "${topicId}"; see content/${topics.subject}/topics.json`);
  if (paper !== undefined && !topic.papers.includes(paper)) {
    throw new Error(`topic "${topicId}" isn't on paper ${paper} (papers: ${topic.papers.join(", ")})`);
  }
  return topic;
}

function specTitles(topics: SubjectTopics, topic: Topic): string[] {
  const points = topics.sections.flatMap((s) => s.points);
  return topic.specRefs.map((ref) => `${ref} ${points.find((p) => p.ref === ref)?.title ?? ""}`.trim());
}

/** content/<subject>/templates/p<paper>/<topic>/<slug>.ts: a draft template with every field stubbed. */
export function templateSource(input: { topics: SubjectTopics; id: string; paper: number; topic: Topic; pattern: string }): string {
  const { topics, id, paper, topic, pattern } = input;
  return `// ${pattern} (pattern catalogue: ${topic.id}.md).
// Spec: ${specTitles(topics, topic).join("; ")}.
// Starter from \`npm run content:new\`. Write pick and build, then run content:check and content:sample.
import { defineTemplate } from "@/features/content/template";

type Params = {
  // the numbers and choices that make one question
};

export default defineTemplate<Params>({
  id: ${JSON.stringify(id)},
  subject: ${JSON.stringify(topics.subject)},
  paper: ${paper},
  topic: ${JSON.stringify(topic.id)},
  // keep only the spec points this pattern tests
  specRefs: ${JSON.stringify(topic.specRefs)},
  difficulties: ["easy", "medium", "hard"],
  status: "draft",
  modelledOn: ${JSON.stringify(pattern)},
  pick: (rng, difficulty) => {
    throw new Error(\`TODO: pick parameters for \${difficulty} with rng (\${typeof rng})\`);
  },
  // optional: reject degenerate parameter sets (pick is retried)
  accept: () => true,
  build: (p, difficulty) => {
    throw new Error(\`TODO: build the \${difficulty} question from \${JSON.stringify(p)}\`);
  }
});
`;
}

/** content/<subject>/analysis/patterns/<topic>.md: the catalogue headings, in the Sets format. */
export function patternCatalogueSource(input: { topics: SubjectTopics; topic: Topic }): string {
  const { topics, topic } = input;
  const refs = topic.specRefs;
  const range = refs.length > 1 ? `${refs[0]}–${refs[refs.length - 1]}` : refs[0];
  return `# Pattern catalogue: ${topic.label} (${topics.code}, spec ${range})

Written YYYY-MM-DD from the Pearson papers, mark schemes and examiner reports in \`sources/${topics.subject}/\`. Patterns and examples are in our own words; the past-paper questions themselves are not reproduced. References are for our review only and are never shown to students.

## Where ${topic.label} appears

| Sitting | Paper | Question | Marks | Patterns |
|---|---|---|---|---|
| | | | | |

Not found: (sittings with no ${topic.label} question)

## Patterns

### ${patternLetter(topic)}1 · (what the student is asked to do)
- **Setup:**
- **Asked:**
- **Marks:** (Pearson's mark scheme: B/M/A marks, ft, cao, isw)
- **Answer type:** (number, exact, expression, equation, inequality, set, tuple, matrix, text, venn)
- **Common mistakes** (examiner reports):
- **Difficulty:**
  - Easy:
  - Medium:
  - Hard:

## What this means for the build

1. (new answer types, mark rules, diagrams or input the patterns need)

## Spec coverage

| Spec point | Patterns |
|---|---|
${specTitles(topics, topic).map((t) => `| ${t} | |`).join("\n")}
`;
}

/** One or two capital letters for pattern ids (Sets → S, Simultaneous equations → SE). */
export function patternLetter(topic: Topic): string {
  return topic.label
    .split(/[\s-]+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !["and", "of", "the"].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}
