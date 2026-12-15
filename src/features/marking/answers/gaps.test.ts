import { describe, expect, it } from "vitest";
import { canonicalGaps, checkGaps, gapPieces, validateGaps } from "@/features/marking/answers/gaps";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markPart, validatePart, type MarkablePart } from "@/features/marking/mark";
import type { GapsSpec } from "@/features/marking/types";

const static_: GapsSpec = {
  type: "gaps",
  text: "When the cloth rubs the rod, [[particle]] move from the [[from]] to the [[to]].",
  words: {
    particles: ["electrons", "protons", "neutrons"],
    objects: ["cloth", "rod"]
  },
  gaps: [
    { id: "particle", words: "particles", answer: ["electrons"] },
    { id: "from", words: "objects", answer: ["cloth"] },
    { id: "to", words: "objects", answer: ["rod"] }
  ]
};

const force: GapsSpec = {
  type: "gaps",
  text: "The force on the wire is [[direction]].",
  words: { direction: ["up", "down", "left", "right", "into the page", "out of the page"] },
  gaps: [{ id: "direction", words: "direction", answer: ["into the page"] }]
};

describe("gaps (M-15)", () => {
  it("splits the text at the gaps", () => {
    expect(gapPieces("a [[x]] b [[y-z]]")).toEqual([{ text: "a " }, { gap: "x" }, { text: " b " }, { gap: "y-z" }]);
    expect(gapPieces("[[x]]")).toEqual([{ gap: "x" }]);
  });

  it("marks gap by gap, with a shared word list used twice", () => {
    expect(canonicalGaps(static_)).toEqual({ particle: "electrons", from: "cloth", to: "rod" });
    expect(checkAnswer(static_, canonicalAnswer(static_))).toMatchObject({ correct: true });
    expect(checkGaps(static_, { particle: "Electrons ", from: "rod", to: "rod" })).toEqual({
      correct: false,
      reason: "wrong",
      regions: { particle: true, from: false, to: true }
    });
    expect(checkGaps(static_, {})).toMatchObject({ correct: false, reason: "empty" });
    expect(checkGaps(force, { direction: "into the page" }).correct).toBe(true);
    expect(checkAnswer(force, "into the page")).toEqual({ correct: false, reason: "unreadable" });
  });

  it("gives a mark per gap through the regions rule", () => {
    const part: MarkablePart = {
      id: "a",
      boxes: [{ id: "g", answer: static_ }],
      rule: { kind: "regions", box: "g", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] }
    };
    expect(validatePart(part)).toEqual([]);
    expect(markPart(part, { g: { particle: "electrons", from: "rod", to: "rod" } }).awarded).toBe(2);
    expect(markPart(part, { g: { particle: "protons" } }).awarded).toBe(0);
  });

  it("finds broken gap questions", () => {
    expect(validateSpec(static_)).toEqual([]);
    expect(validateGaps({ ...static_, text: "no gaps here [[x]] [[x]] [[Bad]]", gaps: [] })).toEqual([
      "needs at least one gap",
      "each gap may appear in the text only once",
      "the text has [[x]] but there is no such gap",
      "the text has [[x]] but there is no such gap",
      "gap markers look like [[id]], with id lowercase words joined by -"
    ]);
    expect(
      validateGaps({
        ...static_,
        words: { particles: ["electrons"], objects: ["rod", "Rod"] },
        gaps: [
          { id: "particle", words: "particles", answer: ["ions"] },
          { id: "from", words: "missing", answer: ["cloth"] },
          { id: "to", words: "objects", answer: [] },
          { id: "to", words: "objects", answer: ["rod"] }
        ]
      })
    ).toEqual([
      "gap ids must be different",
      "word list particles needs at least two words",
      "word list objects has a word twice",
      'gap particle\'s answer "ions" isn\'t in list particles',
      "gap from uses word list missing, which doesn't exist",
      "gap to needs an answer"
    ]);
    expect(validateGaps({ ...static_, text: "[[particle]] [[from]]" })).toEqual(["gap to isn't in the text as [[to]]"]);
  });
});
