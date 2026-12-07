import { z } from "zod";
import { DIFFICULTIES, type Difficulty, type TemplateMeta } from "@/features/content/template";
import type { SubjectTopics } from "@/features/content/topics";

/**
 * One publish to a non-local database, appended by `content:publish --apply`
 * to content/<subject>/publish-log.json. `worksheets` counts active worksheets
 * per "paper/topic" after the publish.
 */
export const publishLogSchema = z.array(
  z.object({
    at: z.string().datetime({ offset: true }),
    target: z.string().min(1),
    worksheets: z.record(z.string().regex(/^\d+\/[a-z0-9-]+$/), z.number().int().min(0))
  })
);
export type PublishLogEntry = z.infer<typeof publishLogSchema>[number];

/** Active worksheets per "paper/topic", for a publish log entry. */
export function worksheetCounts(worksheets: Array<{ paper: number; topic_id: string }>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const w of worksheets) counts[`${w.paper}/${w.topic_id}`] = (counts[`${w.paper}/${w.topic_id}`] ?? 0) + 1;
  return counts;
}

export type Stage = "not started" | "patterns" | "drafts" | "approved" | "published";

export type TopicStatus = {
  paper: number;
  topic: string;
  label: string;
  stage: Stage;
  /** The topic's pattern catalogue exists (content/<subject>/analysis/patterns/<topic>.md). */
  patterns: boolean;
  drafts: number;
  approved: number;
  /** Difficulties no approved template covers (worksheets can't be built at these). */
  missingDifficulties: Difficulty[];
  /** The topic's spec points no approved template on this paper lists. */
  uncoveredSpecRefs: string[];
  /** Latest publish of this paper/topic to a non-local database. */
  published: { target: string; at: string; worksheets: number } | null;
};

/** Where every paper/topic is in the content pipeline, in topic-list order. */
export function contentStatus(input: {
  topics: SubjectTopics;
  templates: TemplateMeta[];
  patternTopics: ReadonlySet<string>;
  publishLog: PublishLogEntry[];
}): TopicStatus[] {
  const latest = [...input.publishLog].sort((a, b) => b.at.localeCompare(a.at));
  const rows: TopicStatus[] = [];
  for (const paper of input.topics.papers) {
    for (const topic of input.topics.topics) {
      if (!topic.papers.includes(paper.id)) continue;
      const own = input.templates.filter((t) => t.paper === paper.id && t.topic === topic.id);
      const approved = own.filter((t) => t.status === "approved");
      const covered = new Set(approved.flatMap((t) => t.specRefs));
      const key = `${paper.id}/${topic.id}`;
      const entry = latest.find((e) => key in e.worksheets);
      const published = entry && entry.worksheets[key] > 0 ? { target: entry.target, at: entry.at, worksheets: entry.worksheets[key] } : null;
      const missingDifficulties = DIFFICULTIES.filter((d) => !approved.some((t) => t.difficulties.includes(d)));
      const patterns = input.patternTopics.has(topic.id);

      const stage: Stage = published
        ? "published"
        : approved.length > 0 && missingDifficulties.length === 0
          ? "approved"
          : own.length > 0
            ? "drafts"
            : patterns
              ? "patterns"
              : "not started";

      rows.push({
        paper: paper.id,
        topic: topic.id,
        label: topic.label,
        stage,
        patterns,
        drafts: own.length - approved.length,
        approved: approved.length,
        missingDifficulties,
        uncoveredSpecRefs: topic.specRefs.filter((r) => !covered.has(r)),
        published
      });
    }
  }
  return rows;
}

/** Topic counts per stage, for the report's summary line. */
export function stageCounts(rows: TopicStatus[]): Record<Stage, number> {
  const counts: Record<Stage, number> = { "not started": 0, patterns: 0, drafts: 0, approved: 0, published: 0 };
  for (const r of rows) counts[r.stage] += 1;
  return counts;
}

/** Plain-text report: one line per paper/topic, then a summary. */
export function formatStatus(subject: string, rows: TopicStatus[]): string {
  const lines = [`${subject}: content status`, ""];
  for (const paper of [...new Set(rows.map((r) => r.paper))]) {
    lines.push(`Paper ${paper}`);
    for (const r of rows.filter((x) => x.paper === paper)) {
      const notes = [
        r.patterns ? "patterns ✓" : "no patterns",
        `templates ${r.approved} approved${r.drafts ? `, ${r.drafts} draft` : ""}`,
        r.approved > 0 && r.missingDifficulties.length ? `missing ${r.missingDifficulties.join("/")}` : "",
        r.approved > 0 && r.uncoveredSpecRefs.length ? `spec not covered: ${r.uncoveredSpecRefs.join(", ")}` : "",
        r.published ? `published ${r.published.worksheets} worksheets (${r.published.at.slice(0, 10)})` : ""
      ].filter(Boolean);
      lines.push(`  ${r.stage.padEnd(12)} ${r.topic.padEnd(28)} ${notes.join(" · ")}`);
    }
    lines.push("");
  }
  const counts = stageCounts(rows);
  lines.push(
    `${rows.length} paper/topics: ` +
      (Object.entries(counts) as Array<[Stage, number]>)
        .filter(([, n]) => n > 0)
        .map(([stage, n]) => `${n} ${stage}`)
        .join(", ")
  );
  return lines.join("\n");
}
