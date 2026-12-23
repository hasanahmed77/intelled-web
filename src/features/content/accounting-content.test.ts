import { describe, expect, it } from "vitest";
import sources from "../../../content/accounting/sources.json";
import topics from "../../../content/accounting/topics.json";
import { sourcesSchema } from "@/features/content/sources";
import { subjectTopicsSchema } from "@/features/content/topics";

describe("Accounting (4AC1) set-up", () => {
  it("has a valid source list", () => {
    expect(sourcesSchema.safeParse(sources).error?.issues ?? []).toEqual([]);
  });

  it("has a valid topic list: five sections, every spec point in exactly one topic", () => {
    const parsed = subjectTopicsSchema.safeParse(topics);
    expect(parsed.error?.issues ?? []).toEqual([]);
    const data = parsed.data!;
    const refs = data.sections.flatMap((s) => s.points.map((p) => p.ref));
    const used = data.topics.flatMap((t) => t.specRefs);
    expect([...used].sort()).toEqual([...refs].sort());
    // Paper 1 draws only on specification topics 1-3; Paper 2 examines 4 and 5
    for (const t of data.topics) expect(t.papers).toEqual([t.section <= 3 ? 1 : 2]);
  });
});
