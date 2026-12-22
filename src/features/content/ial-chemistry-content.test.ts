import { describe, expect, it } from "vitest";
import sources from "../../../content/ial-chemistry/sources.json";
import topics from "../../../content/ial-chemistry/topics.json";
import { sourcesSchema } from "@/features/content/sources";
import { subjectTopicsSchema } from "@/features/content/topics";

describe("IAL Chemistry (YCH11) set-up", () => {
  it("has a valid source list", () => {
    expect(sourcesSchema.safeParse(sources).error?.issues ?? []).toEqual([]);
  });

  it("has a valid topic list: six units as papers, every spec point in exactly one topic", () => {
    const parsed = subjectTopicsSchema.safeParse(topics);
    expect(parsed.error?.issues ?? []).toEqual([]);
    const data = parsed.data!;
    expect(data.papers.map((p) => p.short)).toEqual(["U1", "U2", "U3", "U4", "U5", "U6"]);
    const refs = data.sections.flatMap((s) => s.points.map((p) => p.ref));
    const used = data.topics.flatMap((t) => t.specRefs);
    expect([...used].sort()).toEqual([...refs].sort());
    // each topic belongs to its own unit's paper
    for (const t of data.topics) expect(t.papers).toEqual([t.section]);
  });
});
