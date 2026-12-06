import { describe, expect, it } from "vitest";
import { buildTopicWorksheets } from "@/features/content/worksheets";
import { loadTemplates, loadTopics } from "../../scripts/lib/load-content";

// Guards the Sets Paper 1 pilot: enough distinct questions for every worksheet.
describe("Sets Paper 1 content", () => {
  it("builds 10 worksheets per difficulty with no repeats", async () => {
    const topics = loadTopics("maths-b");
    const { templates, problems: loadProblems } = await loadTemplates("maths-b");
    expect(loadProblems).toEqual([]);
    const { worksheets, problems } = buildTopicWorksheets({ topics, paper: 1, topic: "sets", templates, includeDrafts: true });
    expect(problems).toEqual([]);
    expect(worksheets).toHaveLength(30);
    expect(worksheets.every((w) => w.questions.length === 10)).toBe(true);
    const hashes = worksheets.flatMap((w) => w.questions.map((q) => q.hash));
    expect(new Set(hashes).size).toBe(300);
    // every worksheet mixes at least three question types
    expect(worksheets.every((w) => new Set(w.questions.map((q) => q.templateId)).size >= 3)).toBe(true);
  });
});
