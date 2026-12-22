import { describe, expect, it } from "vitest";
import mathsB from "../../../content/maths-b/topics.json";
import { defineTemplate } from "@/features/content/template";
import { commonBase } from "@/features/content/test-fixtures";
import { subjectTopicsSchema } from "@/features/content/topics";
import { buildTopicWorksheets, seedFrom, worksheetId } from "@/features/content/worksheets";

const topics = subjectTopicsSchema.parse(mathsB);
const approved = defineTemplate({ ...commonBase, id: "test-indices-a", status: "approved" });
// A second pattern so worksheets mix templates; adds 100 to the right-hand power.
const second = defineTemplate({
  ...commonBase,
  id: "test-indices-b",
  status: "approved",
  pick: (rng, d) => ({ ...commonBase.pick(rng, d), k: commonBase.pick(rng, d).k + 4 }),
  accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 40
});

const build = (templates = [approved, second], extra: Partial<Parameters<typeof buildTopicWorksheets>[0]> = {}) =>
  buildTopicWorksheets({ topics, paper: 1, topic: "indices-and-surds", templates, ...extra });

describe("buildTopicWorksheets", () => {
  it("builds 10 worksheets per difficulty with the paper's question count", () => {
    const { worksheets, problems } = build();
    expect(problems).toEqual([]);
    expect(worksheets).toHaveLength(30);
    for (const w of worksheets) {
      expect(w.questions).toHaveLength(10);
      expect(w.marks).toBe(30);
    }
    expect(worksheets.map((w) => w.id).slice(0, 2)).toEqual([
      "maths-b-p1-indices-and-surds-easy-01",
      "maths-b-p1-indices-and-surds-easy-02"
    ]);
    expect(worksheets[0].questions[0].id).toBe("maths-b-p1-indices-and-surds-easy-01-q01");
  });

  it("uses Paper 2's smaller worksheets", () => {
    const p2 = [approved, second].map((t) => defineTemplate({ ...t, id: `${t.id}-p2`, paper: 2 }));
    const { worksheets, problems } = buildTopicWorksheets({ topics, paper: 2, topic: "indices-and-surds", templates: p2 });
    expect(problems).toEqual([]);
    expect(worksheets[0].questions).toHaveLength(5);
  });

  it("is deterministic", () => {
    expect(build()).toEqual(build());
    // order of the input doesn't matter
    expect(build([second, approved])).toEqual(build());
  });

  it("never repeats a question within the topic", () => {
    const hashes = build().worksheets.flatMap((w) => w.questions.map((q) => q.hash));
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it("a template from a later release takes over its share and leaves every other question as it was", () => {
    const later = defineTemplate({ ...second, id: "test-indices-later", release: 2, accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 80, pick: (rng, d) => ({ ...second.pick(rng, d), k: second.pick(rng, d).k + 12 }) });
    const before = build().worksheets.flatMap((w) => w.questions);
    const { worksheets, problems } = build([approved, second, later]);
    expect(problems).toEqual([]);
    const after = worksheets.flatMap((w) => w.questions);
    expect(after.map((q) => q.id)).toEqual(before.map((q) => q.id));
    const changed = after.filter((q, i) => q.hash !== before[i].hash);
    expect(changed.every((q) => q.templateId === later.id)).toBe(true);
    // a third of 300, spread over the worksheets, taken evenly from both older templates
    expect(changed).toHaveLength(99);
    for (const w of worksheets) expect(w.questions.filter((q) => q.templateId === later.id).length).toBeGreaterThanOrEqual(3);
    for (const t of [approved, second]) expect(Math.abs(after.filter((q) => q.templateId === t.id).length - 100)).toBeLessThanOrEqual(3);
    expect(new Set(after.map((q) => q.hash)).size).toBe(after.length);
    for (const w of worksheets) expect(w.marks).toBe(w.questions.reduce((s, q) => s + q.marks, 0));
  });

  it("a release 3 takes over its share and leaves the other release 1 and release 2 questions as they were", () => {
    const later = (release: number) =>
      defineTemplate({ ...second, id: `test-indices-release-${release}`, release, accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 110, pick: (rng, d) => ({ ...second.pick(rng, d), k: second.pick(rng, d).k + 12 * (release - 1) }) });
    const [two, three] = [later(2), later(3)];
    const before = build([approved, second, two]).worksheets.flatMap((w) => w.questions);
    const { worksheets, problems } = build([three, approved, second, two]);
    expect(problems).toEqual([]);
    const after = worksheets.flatMap((w) => w.questions);
    expect(after.map((q) => q.id)).toEqual(before.map((q) => q.id));
    const kept = after.filter((q) => q.templateId !== three.id);
    for (const q of kept) expect(q.hash).toBe(before.find((b) => b.id === q.id)!.hash);
    expect(kept.some((q) => q.templateId === two.id)).toBe(true);
    // a quarter of 300
    expect(after.length - kept.length).toBeGreaterThanOrEqual(72);
    expect(after.length - kept.length).toBeLessThanOrEqual(75);
    // before release 3 is approved, nothing changes at all
    const waiting = build([{ ...three, status: "draft" }, approved, second, two]).worksheets.flatMap((w) => w.questions);
    expect(waiting.map((q) => q.hash)).toEqual(before.map((q) => q.hash));
  });

  it("mixes templates within a worksheet", () => {
    const first = build().worksheets[0];
    expect(new Set(first.questions.map((q) => q.templateId)).size).toBe(2);
  });

  it("uses approved templates unless drafts are asked for", () => {
    const draft = defineTemplate({ ...commonBase, id: "test-draft" }); // status: draft
    expect(build([draft]).problems).toEqual([
      "no approved templates for easy",
      "no approved templates for medium",
      "no approved templates for hard"
    ]);
    const withDrafts = build([draft, approved, second], { includeDrafts: true });
    expect(withDrafts.worksheets.some((w) => w.questions.some((q) => q.templateId === "test-draft"))).toBe(true);
  });

  it("ignores templates for other topics, papers or subjects", () => {
    const other = [
      defineTemplate({ ...approved, id: "test-other-topic", topic: "sets", specRefs: ["2A"] }),
      defineTemplate({ ...approved, id: "test-other-paper", paper: 2 }),
      defineTemplate({ ...approved, id: "test-other-subject", subject: "physics" })
    ];
    expect(build(other).worksheets).toEqual([]);
  });

  it("reports when there aren't enough distinct questions", () => {
    const samey = defineTemplate({
      ...approved,
      id: "test-samey",
      pick: () => ({ base: 2, p: 1, q: 1, k: 1, x: 3 })
    });
    const { worksheets, problems } = build([samey]);
    expect(worksheets).toEqual([]);
    expect(problems).toContain("test-samey: ran out of new easy questions");
    expect(problems).toContain("easy worksheet 1: only 1 of 10 questions; add templates or variety");
  });

  it("reports broken templates", () => {
    const broken = defineTemplate({ ...approved, id: "test-broken-build", accept: () => false });
    expect(build([broken]).problems[0]).toMatch(/test-broken-build: no acceptable parameters/);
  });

  it("rejects an unknown paper or a topic not on that paper", () => {
    expect(buildTopicWorksheets({ topics, paper: 9, topic: "sets", templates: [] }).problems).toEqual(["unknown paper 9"]);
    expect(buildTopicWorksheets({ topics, paper: 1, topic: "nope", templates: [] }).problems).toEqual([
      "topic nope isn't listed for paper 1"
    ]);
  });
});

describe("helpers", () => {
  it("derives stable seeds and ids", () => {
    expect(seedFrom("abc")).toBe(seedFrom("abc"));
    expect(seedFrom("abc")).not.toBe(seedFrom("abd"));
    expect(worksheetId("maths-b", 2, "sets", "hard", 7)).toBe("maths-b-p2-sets-hard-07");
  });
});
