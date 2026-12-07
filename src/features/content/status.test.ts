import { describe, expect, it } from "vitest";
import mathsB from "../../../content/maths-b/topics.json";
import { contentStatus, formatStatus, stageCounts, type PublishLogEntry } from "@/features/content/status";
import type { TemplateMeta } from "@/features/content/template";
import { subjectTopicsSchema } from "@/features/content/topics";

const topics = subjectTopicsSchema.parse(mathsB);

function template(over: Partial<TemplateMeta>): TemplateMeta {
  return { id: "t", subject: "maths-b", paper: 1, topic: "sets", specRefs: ["2A"], difficulties: ["easy", "medium", "hard"], status: "approved", ...over };
}

function row(rows: ReturnType<typeof contentStatus>, paper: number, topic: string) {
  const r = rows.find((x) => x.paper === paper && x.topic === topic);
  if (!r) throw new Error(`no row for ${paper}/${topic}`);
  return r;
}

const none = { templates: [], patternTopics: new Set<string>(), publishLog: [] };

describe("contentStatus", () => {
  it("has one row per paper/topic in the topic list", () => {
    const rows = contentStatus({ topics, ...none });
    const expected = topics.papers.reduce((n, p) => n + topics.topics.filter((t) => t.papers.includes(p.id)).length, 0);
    expect(rows).toHaveLength(expected);
    expect(stageCounts(rows)["not started"]).toBe(expected);
  });

  it("moves through the stages: patterns, drafts, approved, published", () => {
    const patternTopics = new Set(["sets"]);
    expect(row(contentStatus({ topics, ...none, patternTopics }), 1, "sets").stage).toBe("patterns");

    const draft = [template({ status: "draft" })];
    expect(row(contentStatus({ topics, ...none, patternTopics, templates: draft }), 1, "sets")).toMatchObject({ stage: "drafts", drafts: 1, approved: 0 });

    const approved = [template({})];
    expect(row(contentStatus({ topics, ...none, patternTopics, templates: approved }), 1, "sets").stage).toBe("approved");

    const publishLog: PublishLogEntry[] = [{ at: "2026-12-07T10:00:00Z", target: "production", worksheets: { "1/sets": 30 } }];
    expect(row(contentStatus({ topics, patternTopics, templates: approved, publishLog }), 1, "sets")).toMatchObject({
      stage: "published",
      published: { target: "production", worksheets: 30 }
    });
  });

  it("isn't approved until every difficulty has an approved template", () => {
    const rows = contentStatus({ topics, ...none, templates: [template({ difficulties: ["easy", "medium"] }), template({ status: "draft", difficulties: ["hard"] })] });
    expect(row(rows, 1, "sets")).toMatchObject({ stage: "drafts", missingDifficulties: ["hard"] });
  });

  it("lists spec points no approved template covers", () => {
    const sets = topics.topics.find((t) => t.id === "sets")!;
    const rows = contentStatus({ topics, ...none, templates: [template({ specRefs: sets.specRefs.slice(1) })] });
    expect(row(rows, 1, "sets").uncoveredSpecRefs).toEqual([sets.specRefs[0]]);
  });

  it("uses the latest publish, and a retired topic (0 worksheets) isn't published", () => {
    const publishLog: PublishLogEntry[] = [
      { at: "2026-12-07T10:00:00Z", target: "production", worksheets: { "1/sets": 30 } },
      { at: "2026-12-08T10:00:00Z", target: "production", worksheets: { "1/sets": 0 } }
    ];
    expect(row(contentStatus({ topics, ...none, templates: [template({})], publishLog }), 1, "sets").stage).toBe("approved");
  });

  it("keeps papers apart", () => {
    const rows = contentStatus({ topics, ...none, templates: [template({ paper: 2 })] });
    expect(row(rows, 1, "sets").stage).toBe("not started");
    expect(row(rows, 2, "sets").stage).toBe("approved");
  });
});

describe("formatStatus", () => {
  it("prints a line per topic and a summary", () => {
    const rows = contentStatus({ topics, ...none, templates: [template({})], patternTopics: new Set(["sets"]) });
    const text = formatStatus("maths-b", rows);
    expect(text).toMatch(/approved\s+sets\s+patterns ✓ · templates 1 approved/);
    expect(text).toMatch(/paper\/topics: .*1 approved/);
  });
});
