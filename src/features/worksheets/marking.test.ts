import { describe, expect, it } from "vitest";
import { markWorksheet, responsesSchema, type KeyedQuestion } from "@/features/worksheets/marking";

const questions: KeyedQuestion[] = [
  {
    id: "w-q01",
    key: {
      parts: [
        {
          id: "a",
          rule: { kind: "final", final: "n", marks: 2, method: [{ box: "members", marks: 1 }] },
          boxes: [
            { id: "members", answer: { type: "set", items: [{ type: "number", value: 3 }, { type: "number", value: 9 }] } },
            { id: "n", answer: { type: "number", value: 2 } }
          ],
          markScheme: ["M1 for {3, 9}", "A1 for 2 cao"],
          explanation: "Two members."
        },
        {
          id: "b",
          rule: { kind: "all", marks: 1 },
          boxes: [{ id: "p", answer: { type: "exact", value: "1/5" }, ft: undefined }],
          markScheme: ["B1"],
          explanation: "One fifth."
        }
      ]
    }
  } as unknown as KeyedQuestion,
  {
    id: "w-q02",
    key: {
      parts: [{ id: "a", rule: { kind: "all", marks: 1 }, boxes: [{ id: "s", answer: { type: "text", accept: ["∈"] } }], markScheme: ["B1"], explanation: "Member." }]
    }
  } as unknown as KeyedQuestion
];

describe("markWorksheet", () => {
  it("marks every question and totals the marks", () => {
    const marked = markWorksheet(questions, {
      "w-q01": { "a/members": "3, 9", "a/n": "3", "b/p": "0.2" },
      "w-q02": { "a/s": "∈" }
    });
    // method mark only on (a), (b) right, q02 right
    expect(marked.result.questions.map((q) => q.awarded)).toEqual([2, 1]);
    expect(marked.awarded).toBe(3);
    expect(marked.available).toBe(4);
  });

  it("treats missing questions and boxes as blank", () => {
    const marked = markWorksheet(questions, {});
    expect(marked.awarded).toBe(0);
    expect(marked.available).toBe(4);
    expect(marked.result.questions[0].parts[0].boxes[1]).toMatchObject({ correct: false, reason: "empty" });
  });

  it("keeps only boxes the question has", () => {
    const marked = markWorksheet(questions, { "w-q01": { "a/n": "2", "z/hack": "1" }, "w-other": { "a/x": "1" } });
    expect(marked.responses).toEqual({ "w-q01": { "a/n": "2" }, "w-q02": {} });
    expect(marked.result.questions[0].awarded).toBe(2);
  });
});

describe("responsesSchema", () => {
  it("accepts every input shape", () => {
    expect(
      responsesSchema.safeParse({ q: { "a/x": "1", "b/t": ["1", "2"], "c/m": [["1", "0"], ["0", "1"]], "d/venn": { A: "1, 2", none: "" } } }).success
    ).toBe(true);
  });

  it("rejects bad keys, huge answers and wrong types", () => {
    expect(responsesSchema.safeParse({ q: { "not a key": "1" } }).success).toBe(false);
    expect(responsesSchema.safeParse({ q: { "a/x": "1".repeat(301) } }).success).toBe(false);
    expect(responsesSchema.safeParse({ q: { "a/x": 5 } }).success).toBe(false);
    expect(responsesSchema.safeParse("nope").success).toBe(false);
  });
});
