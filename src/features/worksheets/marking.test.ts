import { describe, expect, it } from "vitest";
import { MAX_WRITTEN_CHARACTERS } from "@/features/worksheets/limits";
import { markWorksheet, overLongAnswer, responsesSchema, writtenBoxesToCheck, type KeyedQuestion } from "@/features/worksheets/marking";
import { questionText } from "@/features/worksheets/question-text";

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
    expect(responsesSchema.safeParse({ q: { "a/x": "1".repeat(MAX_WRITTEN_CHARACTERS + 1) } }).success).toBe(false);
    expect(responsesSchema.safeParse({ q: { "a/x": 5 } }).success).toBe(false);
    expect(responsesSchema.safeParse("nope").success).toBe(false);
  });
});

describe("written answers in a worksheet", () => {
  const written = {
    id: "w-q03",
    key: {
      parts: [
        {
          id: "a",
          rule: { kind: "points", box: "x", marks: 2 },
          boxes: [
            {
              id: "x",
              answer: {
                type: "written",
                points: [
                  { id: "faster", text: "particles move faster", accept: [["particle*", "faster"]] },
                  { id: "pressure", text: "pressure increases", accept: [["pressure", "increase*"]] }
                ],
                modelAnswer: "The particles move faster. The pressure increases."
              }
            }
          ],
          markScheme: ["B1 faster", "B1 pressure"],
          explanation: "Faster particles, more pressure."
        }
      ]
    }
  } as unknown as KeyedQuestion;

  const points = (written.key.parts[0].boxes[0].answer as Extract<KeyedQuestion["key"]["parts"][number]["boxes"][number]["answer"], { type: "written" }>).points;

  it("sends every point the rules didn't turn down, including those they call met", () => {
    const answer = "The particles move faster. This changes the pressure.";
    expect(writtenBoxesToCheck([...questions, written], { "w-q03": { "a/x": answer } })).toEqual([{ questionId: "w-q03", boxKey: "a/x", answer, points }]);
    expect(writtenBoxesToCheck([written], {})).toEqual([]);
  });

  it("leaves out points the rules turned down, and answers too short or spammy to be an attempt", () => {
    const rejecting = structuredClone(written) as typeof written;
    (rejecting.key.parts[0].boxes[0].answer as { points: Array<{ reject?: string[][] }> }).points[0].reject = [["slower"]];
    expect(writtenBoxesToCheck([rejecting], { "w-q03": { "a/x": "The particles move slower. The pressure increases." } }).map((b) => b.points.map((p) => p.id))).toEqual([["pressure"]]);
    expect(writtenBoxesToCheck([written], { "w-q03": { "a/x": "pressure increases" } })).toEqual([]);
    expect(writtenBoxesToCheck([written], { "w-q03": { "a/x": "pressure increases ".repeat(10) } })).toEqual([]);
  });

  it("puts boxes with unsure points first, then unmatched ones, then those with full marks by the rules", () => {
    const again = (id: string) => ({ ...written, id }) as KeyedQuestion;
    const boxes = writtenBoxesToCheck([written, again("w-q04"), again("w-q05")], {
      "w-q03": { "a/x": "The particles move faster. The pressure increases." },
      "w-q04": { "a/x": "It all gets a lot more energetic." },
      "w-q05": { "a/x": "This changes the pressure inside it." }
    });
    expect(boxes.map((b) => b.questionId)).toEqual(["w-q05", "w-q04", "w-q03"]);
  });

  it("marks with the second opinions it is given", () => {
    const responses = { "w-q03": { "a/x": "The particles move faster. This changes the pressure." } };
    expect(markWorksheet([written], responses).awarded).toBe(1);
    expect(markWorksheet([written], responses, { "w-q03": { "a/x": { pressure: { met: true, quote: "changes the pressure" } } } }).awarded).toBe(2);
  });

  it("lets a second opinion take away a mark the rules gave, but not add one they turned down", () => {
    const responses = { "w-q03": { "a/x": "The particles move faster. The pressure increases." } };
    expect(markWorksheet([written], responses).awarded).toBe(2);
    const marked = markWorksheet([written], responses, { "w-q03": { "a/x": { faster: { met: false }, pressure: { met: true, quote: "The pressure increases" } } } });
    expect(marked.awarded).toBe(1);
    expect(marked.result.questions[0].parts[0].boxes[0].points).toEqual({ faster: { met: false, by: "ai" }, pressure: { met: true, by: "ai", quote: "The pressure increases" } });
    const rejecting = structuredClone(written) as typeof written;
    (rejecting.key.parts[0].boxes[0].answer as { points: Array<{ reject?: string[][] }> }).points[0].reject = [["slower"]];
    expect(markWorksheet([rejecting], { "w-q03": { "a/x": "The particles move slower." } }, { "w-q03": { "a/x": { faster: { met: true, quote: "x" } } } }).awarded).toBe(0);
  });

  it("holds boxes other than written answers to the shorter limit", () => {
    expect(overLongAnswer([...questions, written], { "w-q03": { "a/x": "a".repeat(MAX_WRITTEN_CHARACTERS) } })).toBe(false);
    expect(overLongAnswer(questions, { "w-q01": { "a/n": "1".repeat(301) } })).toBe(true);
    expect(overLongAnswer(questions, { "w-q01": { "a/members": ["1", "2".repeat(301)] } })).toBe(true);
    expect(overLongAnswer(questions, { "w-q01": { "a/n": "1".repeat(300), "zz/ignored": "1".repeat(400) } })).toBe(false);
  });

  it("accepts written answers up to the written limit", () => {
    expect(responsesSchema.safeParse({ q: { "a/x": "a".repeat(MAX_WRITTEN_CHARACTERS) } }).success).toBe(true);
    expect(responsesSchema.safeParse({ q: { "a/x": "a".repeat(MAX_WRITTEN_CHARACTERS + 1) } }).success).toBe(false);
  });
});

describe("questionText", () => {
  const content = { stem: "A gas is heated.", parts: [{ id: "a", label: "(a)", stem: "Explain why the pressure rises.", marks: 2, boxes: [] }] };
  it("joins the stem, the part and its marks", () => {
    expect(questionText(content, "a")).toBe("A gas is heated.\n(a) Explain why the pressure rises.\n[2 marks]");
    expect(questionText(content, "z")).toBe("A gas is heated.");
    expect(questionText(undefined, "a")).toBe("");
  });
});
