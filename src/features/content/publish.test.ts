import { describe, expect, it } from "vitest";
import mathsB from "../../../content/maths-b/topics.json";
import { answerKey, boxShape, diffQuestions, hasChanges, planPublish, publicContent, summarizeDiff } from "@/features/content/publish";
import { defineTemplate, generateQuestion } from "@/features/content/template";
import { commonBase } from "@/features/content/test-fixtures";
import { subjectTopicsSchema } from "@/features/content/topics";

const topics = subjectTopicsSchema.parse(mathsB);
const approved = defineTemplate({ ...commonBase, id: "test-pub-a", status: "approved" });
const second = defineTemplate({
  ...commonBase,
  id: "test-pub-b",
  status: "approved",
  pick: (rng, d) => ({ ...commonBase.pick(rng, d), k: commonBase.pick(rng, d).k + 4 }),
  accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 40
});

describe("publicContent", () => {
  it("never contains answers, mark schemes or explanations", () => {
    const q = generateQuestion(approved, { seed: 4, difficulty: "hard" });
    const visible = JSON.stringify(publicContent(q.content));
    for (const secret of ['"answer"', '"value"', "commonErrors", "markScheme", "explanation", '"rule"']) {
      expect(visible).not.toContain(secret);
    }
    expect(publicContent(q.content).parts[0]).toMatchObject({ id: "a", marks: 3, boxes: [{ id: "power" }, { id: "x" }] });
  });

  it("keeps a diagram if there is one", () => {
    const q = generateQuestion(approved, { seed: 4, difficulty: "easy" });
    const diagram = { svg: "<svg></svg>", alt: "A Venn diagram" };
    expect(publicContent({ ...q.content, diagram }).diagram).toEqual(diagram);
  });

  it("puts everything needed to mark in the answer key", () => {
    const q = generateQuestion(approved, { seed: 4, difficulty: "hard" });
    const key = answerKey(q.content);
    expect(key.parts[0].rule).toEqual(q.content.parts[0].rule);
    expect(key.parts[0].boxes).toEqual(q.content.parts[0].boxes);
    expect(key.parts[0].markScheme.length).toBeGreaterThan(0);
  });
});

describe("boxShape", () => {
  it("describes boxes without values", () => {
    expect(boxShape({ type: "number", value: 3 })).toEqual({ type: "number" });
    expect(boxShape({ type: "number", value: 3, unit: { accept: ["J"] } })).toEqual({ type: "number" });
    expect(boxShape({ type: "number", value: 3, unit: { accept: ["J"], required: true } })).toEqual({ type: "number", withUnit: true });
    expect(boxShape({ type: "unit", accept: ["J"] })).toEqual({ type: "unit" });
    expect(boxShape({ type: "text", accept: ["∈", "is a member of"] })).toEqual({ type: "text", palette: "sets" });
    expect(boxShape({ type: "text", accept: ["north"] })).toEqual({ type: "text" });
    expect(boxShape({ type: "tuple", items: [{ type: "number", value: 1 }, { type: "number", value: 2 }] })).toEqual({
      type: "tuple",
      length: 2
    });
    expect(
      boxShape({ type: "matrix", rows: [[{ type: "number", value: 1 }, { type: "number", value: 2 }], [{ type: "number", value: 3 }, { type: "number", value: 4 }]] })
    ).toEqual({ type: "matrix", rows: 2, columns: 2 });
    expect(boxShape({ type: "matrix", rows: [] })).toEqual({ type: "matrix", rows: 0, columns: 0 });
  });
});

describe("planPublish", () => {
  it("builds rows for the catalogue and every worksheet", () => {
    const plan = planPublish(topics, [approved, second]);
    expect(plan.problems).toEqual([]);
    expect(plan.subject).toEqual({ id: "maths-b", name: "Mathematics B", qualification: "O Level", code: "4MB1" });
    expect(plan.papers).toHaveLength(2);
    expect(plan.topics).toHaveLength(40);
    expect(planPublish({ ...topics, sortOrder: 100 }, [approved]).subject.sort_order).toBe(100);
    expect(plan.worksheets).toHaveLength(30);
    expect(plan.questions).toHaveLength(300);
    expect(plan.answerKeys).toHaveLength(300);
    expect(plan.questions.every((q) => plan.answerKeys.some((k) => k.question_id === q.id))).toBe(true);
  });

  it("only builds topics that have templates, and reports gaps", () => {
    const draft = defineTemplate({ ...commonBase, id: "test-pub-draft" });
    const plan = planPublish(topics, [draft]);
    expect(plan.worksheets).toEqual([]);
    expect(plan.problems[0]).toBe("paper 1 indices-and-surds: no approved templates for easy");
    expect(planPublish(topics, [draft], { includeDrafts: true }).problems.join()).toMatch(/ran out of new/);
  });

  it("is deterministic", () => {
    expect(planPublish(topics, [approved, second])).toEqual(planPublish(topics, [second, approved]));
  });
});

describe("summarizeDiff", () => {
  it("describes changes", () => {
    const empty = { insert: [], update: [], retire: [], unchanged: 3 };
    const diff = { worksheets: empty, questions: { insert: ["a"], update: [], retire: ["b"], unchanged: 0 } };
    expect(summarizeDiff(diff)).toBe(
      "worksheets: +0 new, 0 changed, 0 retired, 3 unchanged\nquestions: +1 new, 0 changed, 1 retired, 0 unchanged"
    );
    expect(hasChanges(diff)).toBe(true);
    expect(hasChanges({ worksheets: empty, questions: empty })).toBe(false);
  });
});

describe("diffQuestions", () => {
  const q = (id: string, position: number, content_hash: string) => ({ id, worksheet_id: "w", position, content_hash });
  const live = (id: string, position: number, content_hash: string, active = true) => ({ ...q(id, position, content_hash), active });

  it("keeps unchanged questions and publishes new ones under their plain id", () => {
    const { diff, questionIds } = diffQuestions([q("w-q01", 1, "a"), q("w-q02", 2, "b")], [live("w-q01", 1, "a")]);
    expect(diff).toEqual({ insert: ["w-q02"], update: [], retire: [], unchanged: 1 });
    expect(questionIds).toEqual({ "w-q01": "w-q01", "w-q02": "w-q02" });
  });

  it("never rewrites a published question: a change is a new row and the old one is retired", () => {
    const { diff, questionIds } = diffQuestions([q("w-q01", 1, "new-hash-123")], [live("w-q01", 1, "old")]);
    expect(diff).toEqual({ insert: ["w-q01-new-hash-1"], update: [], retire: ["w-q01"], unchanged: 0 });
    expect(questionIds).toEqual({ "w-q01": "w-q01-new-hash-1" });
  });

  it("switches a retired copy with the same content back on instead of adding another", () => {
    const rows = [live("w-q01", 1, "old", false), live("w-q01-new", 1, "new")];
    const { diff, questionIds } = diffQuestions([q("w-q01", 1, "old")], rows);
    expect(diff).toEqual({ insert: [], update: ["w-q01"], retire: ["w-q01-new"], unchanged: 0 });
    expect(questionIds).toEqual({ "w-q01": "w-q01" });
  });

  it("retires questions no longer produced", () => {
    const { diff } = diffQuestions([], [live("w-q01", 1, "a"), live("w-q02", 2, "b", false)]);
    expect(diff.retire).toEqual(["w-q01"]);
  });
});

describe("choice shapes (M-13)", () => {
  it("shows the options, never the answer or the feedback", () => {
    const shape = boxShape({
      type: "choice",
      answer: "lamp",
      options: [
        { id: "lamp", text: "lamp" },
        { id: "fuse", svg: "<svg/>", alt: "fuse symbol", feedback: "That is a fuse." }
      ]
    });
    expect(shape).toEqual({ type: "choice", options: [{ id: "lamp", text: "lamp" }, { id: "fuse", svg: "<svg/>", alt: "fuse symbol" }] });
    expect(JSON.stringify(shape)).not.toMatch(/answer|That is a fuse/);
  });
});

describe("table, matching and ordering shapes (M-14)", () => {
  it("shows the items, never the ticks, links or order", () => {
    const table = boxShape({
      type: "tick-table",
      mode: "one",
      columns: [{ id: "fission", text: "fission" }, { id: "fusion", text: "fusion" }],
      rows: [{ id: "sun", text: "happens in the Sun", ticks: ["fusion"] }]
    });
    expect(table).toEqual({ type: "tick-table", mode: "one", columns: [{ id: "fission", text: "fission" }, { id: "fusion", text: "fusion" }], rows: [{ id: "sun", text: "happens in the Sun" }] });
    const match = boxShape({ type: "match", left: [{ id: "a", text: "A" }], right: [{ id: "b", text: "B" }], answer: { a: "b" } });
    expect(match).toEqual({ type: "match", left: [{ id: "a", text: "A" }], right: [{ id: "b", text: "B" }] });
    const order = boxShape({ type: "order", items: [{ id: "a", text: "A" }, { id: "b", text: "B" }], answer: ["a", "b"] });
    expect(order).toEqual({ type: "order", items: [{ id: "a", text: "A" }, { id: "b", text: "B" }] });
    const select = boxShape({ type: "select", options: [{ id: "a", text: "A", feedback: "no" }], answers: ["a"] });
    expect(select).toEqual({ type: "select", options: [{ id: "a", text: "A" }] });
  });
});

describe("gap shapes (M-15)", () => {
  it("shows the text, word lists and which list each gap uses, never the answers", () => {
    const shape = boxShape({
      type: "gaps",
      text: "The [[pole]] pole.",
      words: { poles: ["north", "south"] },
      gaps: [{ id: "pole", words: "poles", answer: ["south"] }]
    });
    expect(shape).toEqual({ type: "gaps", text: "The [[pole]] pole.", words: { poles: ["north", "south"] }, gaps: [{ id: "pole", words: "poles" }] });
    expect(JSON.stringify(shape)).not.toMatch(/answer/);
  });
});

describe("formula shapes (M-16)", () => {
  it("is a plain box: no formula or quantity names", () => {
    expect(boxShape({ type: "formula", value: "v = s/t", quantities: { v: ["speed"], s: ["distance"], t: ["time"] } })).toEqual({ type: "formula" });
  });
});
