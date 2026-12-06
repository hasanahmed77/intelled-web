import { describe, expect, it } from "vitest";
import { countListed } from "@/features/marking/answers/collections";
import { followThroughSpecs, validateFollowThrough, type QuestionContext } from "@/features/marking/follow-through";
import { FOLLOW_THROUGH_FEEDBACK, markQuestion, validateQuestion, type MarkablePart } from "@/features/marking/mark";
import type { AnswerSpec, NumberSpec, VennSpec } from "@/features/marking/types";

const count = (value: number): NumberSpec => ({ type: "number", value });

// 70 children; chocolate (C), strawberry (S), vanilla (V).
const venn: VennSpec = {
  type: "venn",
  sets: ["C", "S", "V"],
  layout: "overlap",
  regions: { C: count(12), S: count(15), V: count(23), CS: count(0), CV: count(6), SV: count(1), CSV: count(5), none: count(8) }
};

const question: MarkablePart[] = [
  {
    id: "a",
    boxes: [{ id: "venn", answer: venn }],
    rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 5, marks: 2 }, { minCorrect: 2, marks: 1 }] }
  },
  {
    // n(C), ft their diagram
    id: "b-i",
    boxes: [{ id: "n", answer: count(23), ft: { kind: "venn-count", from: "a/venn", regions: ["C", "CS", "CV", "CSV"] } }],
    rule: { kind: "all", marks: 1 }
  },
  {
    // n(C ∩ V ∩ S′), ft their diagram
    id: "b-ii",
    boxes: [{ id: "n", answer: count(6), ft: { kind: "venn-count", from: "a/venn", regions: ["CV"] } }],
    rule: { kind: "all", marks: 1 }
  },
  {
    // given they like vanilla, P(also chocolate), ft their diagram
    id: "c",
    boxes: [
      {
        id: "p",
        answer: { type: "exact", value: "11/35" },
        ft: { kind: "venn-probability", from: "a/venn", numerator: ["CV", "CSV"], denominator: ["V", "CV", "SV", "CSV"] }
      }
    ],
    rule: { kind: "all", marks: 2 }
  }
];

const right = { C: "12", S: "15", V: "23", CS: "0", CV: "6", SV: "1", CSV: "5", none: "8" };

describe("follow-through on a Venn diagram", () => {
  it("full marks for a fully correct answer", () => {
    const r = markQuestion(question, { "a/venn": right, "b-i/n": "23", "b-ii/n": "6", "c/p": "11/35" });
    expect(r).toMatchObject({ awarded: 7, available: 7 });
  });

  it("marks later parts against the student's own diagram", () => {
    // V-only written as 35 (the total) instead of 23: the most common mistake
    const theirs = { ...right, V: "35" };
    const r = markQuestion(question, { "a/venn": theirs, "b-i/n": "23", "b-ii/n": "6", "c/p": "11/47" });
    expect(r.parts.map((p) => p.awarded)).toEqual([2, 1, 1, 2]);
    expect(r.parts[3].boxes[0]).toMatchObject({ correct: true, followThrough: true, feedback: FOLLOW_THROUGH_FEEDBACK });
  });

  it("still accepts the right answer when their diagram was wrong", () => {
    const r = markQuestion(question, { "a/venn": { ...right, V: "35" }, "c/p": "11/35" });
    expect(r.parts[3].awarded).toBe(2);
    expect(r.parts[3].boxes[0].followThrough).toBeUndefined();
  });

  it("accepts a follow-through probability to 2 s.f.", () => {
    const r = markQuestion(question, { "a/venn": { ...right, V: "35" }, "c/p": "0.23" });
    expect(r.parts[3].awarded).toBe(2);
  });

  it("gives no follow-through from a blank or unreadable region", () => {
    const blank = markQuestion(question, { "a/venn": { ...right, CV: "", C: "10" }, "b-i/n": "21" });
    expect(blank.parts[1].awarded).toBe(0);
    const unreadable = markQuestion(question, { "a/venn": { ...right, C: "lots" }, "b-i/n": "11" });
    expect(unreadable.parts[1].awarded).toBe(0);
  });

  it("doesn't follow through to an answer that's still wrong", () => {
    const r = markQuestion(question, { "a/venn": { ...right, V: "35" }, "b-ii/n": "7" });
    expect(r.parts[2].awarded).toBe(0);
  });

  it("counts listed elements in element diagrams", () => {
    const elements: VennSpec = {
      type: "venn",
      sets: ["A", "B"],
      layout: "overlap",
      regions: {
        A: { type: "set", items: [count(1), count(5)] },
        B: { type: "set", items: [count(6)] },
        AB: { type: "set", items: [count(3), count(9)] },
        none: { type: "set", items: [count(2), count(4)] }
      }
    };
    const ctx: QuestionContext = {
      specs: new Map<string, AnswerSpec>([["a/v", elements]]),
      responses: { "a/v": { A: "1, 5, 7", B: "", AB: "{3}", none: "∅" } }
    };
    expect(followThroughSpecs({ kind: "venn-count", from: "a/v", regions: ["A", "AB"] }, ctx)).toEqual([count(4)]);
    expect(followThroughSpecs({ kind: "venn-probability", from: "a/v", numerator: ["AB"], denominator: "all" }, ctx)).toEqual([
      { type: "exact", value: "1/4" },
      { type: "number", value: 0.25, accuracy: { kind: "sf", sf: 2 } }
    ]);
  });

  it("gives no follow-through for impossible probabilities or missing diagrams", () => {
    const ctx: QuestionContext = { specs: new Map([["a/venn", venn]]), responses: { "a/venn": { ...right, V: "0", CV: "0", SV: "0", CSV: "0" } } };
    expect(followThroughSpecs({ kind: "venn-probability", from: "a/venn", numerator: ["C"], denominator: ["V", "CV", "SV", "CSV"] }, ctx)).toBeNull();
    expect(followThroughSpecs({ kind: "venn-probability", from: "a/venn", numerator: ["C", "S"], denominator: ["C"] }, ctx)).toBeNull();
    expect(followThroughSpecs({ kind: "venn-count", from: "z/venn", regions: ["C"] }, ctx)).toBeNull();
    expect(followThroughSpecs({ kind: "venn-count", from: "a/venn", regions: ["nope"] }, ctx)).toBeNull();
    const notVenn: QuestionContext = { specs: new Map([["a/venn", count(1)]]), responses: { "a/venn": "1" } };
    expect(followThroughSpecs({ kind: "venn-count", from: "a/venn", regions: ["C"] }, notVenn)).toBeNull();
  });
});

describe("follow-through by formula", () => {
  // (a) x = 34 ; (b) 36 - x, ft their x
  const parts: MarkablePart[] = [
    { id: "a", boxes: [{ id: "x", answer: count(34) }], rule: { kind: "all", marks: 2 } },
    {
      id: "b",
      boxes: [{ id: "v", answer: count(2), ft: { kind: "expression", value: "36 - x", inputs: { x: "a/x" } } }],
      rule: { kind: "all", marks: 1 }
    }
  ];

  it("uses the student's earlier number", () => {
    expect(markQuestion(parts, { "a/x": "30", "b/v": "6" }).parts[1].awarded).toBe(1);
    expect(markQuestion(parts, { "a/x": "30", "b/v": "5" }).parts[1].awarded).toBe(0);
  });

  it("gives no follow-through from an unreadable or missing earlier answer", () => {
    expect(markQuestion(parts, { "a/x": "thirty", "b/v": "6" }).parts[1].awarded).toBe(0);
    expect(markQuestion(parts, { "b/v": "6" }).parts[1].awarded).toBe(0);
  });

  it("honours accuracy and rejects formulas that don't evaluate", () => {
    const ctx: QuestionContext = { specs: new Map([["a/x", count(1)]]), responses: { "a/x": "3" } };
    expect(followThroughSpecs({ kind: "expression", value: "x/7", inputs: { x: "a/x" }, accuracy: { kind: "dp", dp: 2 } }, ctx)).toEqual([
      { type: "number", value: 3 / 7, accuracy: { kind: "dp", dp: 2 } }
    ]);
    expect(followThroughSpecs({ kind: "expression", value: "sqrt(-x)", inputs: { x: "a/x" } }, ctx)).toBeNull();
    expect(followThroughSpecs({ kind: "expression", value: "x +", inputs: { x: "a/x" } }, ctx)).toBeNull();
  });
});

describe("validation", () => {
  it("accepts a well-formed question", () => {
    expect(validateQuestion(question)).toEqual([]);
  });

  it("only allows references to earlier boxes of the right type", () => {
    const earlier = new Map<string, AnswerSpec>([["a/venn", venn], ["a/x", count(1)], ["a/t", { type: "text", accept: ["x"] }]]);
    expect(validateFollowThrough({ kind: "venn-count", from: "z/venn", regions: ["C"] }, earlier)).toEqual([
      "follow-through refers to z/venn, which isn't an earlier box"
    ]);
    expect(validateFollowThrough({ kind: "venn-count", from: "a/x", regions: ["C"] }, earlier)).toEqual([
      "follow-through refers to a/x, which isn't a Venn diagram"
    ]);
    expect(validateFollowThrough({ kind: "venn-probability", from: "a/venn", numerator: ["Q"], denominator: "all" }, earlier)).toEqual([
      "follow-through region Q isn't in a/venn"
    ]);
    expect(
      validateFollowThrough({ kind: "expression", value: "x + y + sqrt(4)", inputs: { x: "a/x", zz: "a/t", q: "b/q" } }, earlier)
    ).toEqual([
      "follow-through variable zz must be one letter",
      "follow-through input a/t must be a number answer",
      "follow-through refers to b/q, which isn't an earlier box",
      "follow-through formula uses y, which isn't an input"
    ]);
    expect(validateFollowThrough({ kind: "expression", value: "x +", inputs: { x: "a/x" } }, earlier)).toEqual([
      'follow-through formula "x +" can\'t be parsed'
    ]);
  });

  it("rejects a follow-through to a later part", () => {
    const backwards: MarkablePart[] = [question[1], question[0]];
    expect(validateQuestion(backwards)).toContain(
      "part b-i box n: follow-through refers to a/venn, which isn't an earlier box"
    );
  });
});

describe("countListed", () => {
  it("counts what the student listed", () => {
    expect(countListed("4, 12")).toBe(2);
    expect(countListed("{4, 12, 7}")).toBe(3);
    expect(countListed("\\{1\\}")).toBe(1);
    expect(countListed("")).toBe(0);
    expect(countListed("∅")).toBe(0);
  });
});
