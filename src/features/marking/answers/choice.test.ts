import { describe, expect, it } from "vitest";
import { checkChoice, choiceFeedback, validateChoice, validateOptions } from "@/features/marking/answers/choice";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markPart } from "@/features/marking/mark";
import type { ChoiceSpec } from "@/features/marking/types";

const transformer: ChoiceSpec = {
  type: "choice",
  answer: "step-up",
  options: [
    { id: "step-up", text: "a step-up transformer" },
    { id: "step-down", text: "a step-down transformer", feedback: "The output voltage is higher than the input, so it steps up." },
    { id: "isolating", text: "an isolating transformer" },
    { id: "symbol", svg: "<svg></svg>", alt: "a fuse symbol" }
  ]
};

describe("checkChoice (M-13)", () => {
  it("marks the option id", () => {
    expect(checkChoice(transformer, "step-up")).toEqual({ correct: true });
    expect(checkChoice(transformer, " step-up ")).toEqual({ correct: true });
    expect(checkChoice(transformer, "step-down")).toEqual({ correct: false, reason: "wrong" });
    expect(checkChoice(transformer, "")).toEqual({ correct: false, reason: "empty" });
    expect(checkChoice(transformer, "nonsense")).toEqual({ correct: false, reason: "unreadable" });
  });

  it("goes through checkAnswer", () => {
    expect(checkAnswer(transformer, "step-up")).toEqual({ correct: true });
    expect(checkAnswer(transformer, ["step-up"])).toEqual({ correct: false, reason: "unreadable" });
    expect(canonicalAnswer(transformer)).toBe("step-up");
    expect(validateSpec(transformer)).toEqual([]);
  });

  it("gives the template's note for a wrong option", () => {
    expect(choiceFeedback(transformer, "step-down")).toMatch(/steps up/);
    expect(choiceFeedback(transformer, "step-up")).toBeUndefined();
    expect(choiceFeedback(transformer, "isolating")).toBeUndefined();
    const part = { id: "a", boxes: [{ id: "x", answer: transformer }], rule: { kind: "all" as const, marks: 1 } };
    expect(markPart(part, { x: "step-down" }).boxes[0]).toMatchObject({ correct: false, reason: "wrong", feedback: expect.stringMatching(/steps up/) });
    expect(markPart(part, { x: "isolating" }).boxes[0].feedback).toBeUndefined();
    expect(markPart(part, { x: "step-up" }).awarded).toBe(1);
  });

  it("finds broken options", () => {
    expect(validateChoice({ ...transformer, answer: "missing" })).toEqual(["the answer missing isn't one of the options"]);
    expect(validateOptions([{ id: "a-b", text: "x" }], 2, 6)).toEqual(["needs 2 to 6 options, has 1"]);
    expect(validateOptions([{ id: "x", text: "one" }, { id: "x", text: "two" }], 2, 6)).toEqual(["option ids must be different"]);
    expect(validateOptions([{ id: "Bad id", text: "one" }, { id: "y", text: "two" }], 2, 6)).toEqual([
      'option id "Bad id" must be lowercase words joined by -'
    ]);
    expect(validateOptions([{ id: "correct", text: "one" }, { id: "y", text: "two" }], 2, 6)[0]).toMatch(/gives the answer away/);
    expect(validateOptions([{ id: "x" }, { id: "y", svg: "<svg/>" }], 2, 6)).toEqual([
      "option x needs text or a picture",
      "option y's picture needs alt text"
    ]);
    expect(validateOptions([{ id: "x", text: "Same" }, { id: "y", text: "same " }], 2, 6)).toEqual(["two options have the same text"]);
  });
});
