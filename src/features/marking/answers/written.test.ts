import { describe, expect, it } from "vitest";
import { checkAnswer, canonicalAnswer, validateSpec } from "@/features/marking/check";
import { markQuestion, UNCHECKED_FEEDBACK, validatePart, type MarkablePart } from "@/features/marking/mark";
import { looksLikeAnAnswer, normalizeWritten, pointStatus, sentences } from "@/features/marking/answers/written";
import type { WrittenSpec } from "@/features/marking/types";

const heating: WrittenSpec = {
  type: "written",
  points: [
    {
      id: "faster",
      text: "particles move faster / gain kinetic energy",
      accept: [["particle*|molecule*", "move faster|speed up|more kinetic energy|gain kinetic energy|kinetic energy increase*"]],
      reject: [["particle*|molecule*", "expand*|get bigger"]]
    },
    {
      id: "collisions",
      text: "more frequent collisions with the walls",
      accept: [["collid*|collision*|hit*", "more often|more frequent*|more per second"]]
    },
    {
      id: "pressure",
      text: "so the pressure increases",
      accept: [["pressure", "increase*|rise*|go* up|higher|bigger"]]
    }
  ],
  modelAnswer:
    "The particles move faster. They collide with the walls more often. So the pressure increases."
};

describe("written answers: rules", () => {
  it("normalises and splits into sentences", () => {
    expect(normalizeWritten("  Don’t   STOP ")).toBe("dont stop");
    expect(sentences("Particles speed up; they hit the walls.\nPressure rises!")).toEqual([
      ["particles", "speed", "up"],
      ["they", "hit", "the", "walls"],
      ["pressure", "rises"]
    ]);
  });

  it("meets a point when every concept is in one sentence, with word endings and wildcards", () => {
    expect(pointStatus(heating.points[0], "The molecules moved faster than before")).toBe("met");
    expect(pointStatus(heating.points[1], "they are colliding with the container more frequently")).toBe("met");
    expect(pointStatus(heating.points[2], "the pressure goes up")).toBe("met");
    expect(pointStatus(heating.points[0], "particles have more kinetic energies")).toBe("met");
  });

  it("is unsure when the concepts are in different sentences or negated", () => {
    expect(pointStatus(heating.points[0], "The particles are heated. They move faster.")).toBe("unsure");
    expect(pointStatus(heating.points[2], "The pressure does not increase.")).toBe("unsure");
  });

  it("is unsure for a long answer that uses the point's words another way, and not met for a short one", () => {
    expect(pointStatus(heating.points[2], "this changes the pressure inside the box")).toBe("unsure");
    expect(pointStatus(heating.points[2], "pressure")).toBe("not-met");
    expect(pointStatus(heating.points[2], "")).toBe("not-met");
  });

  it("is unmatched when a genuine answer has none of the point's words, which may be the idea in other words", () => {
    expect(pointStatus(heating.points[2], "the gas gets hotter and hotter")).toBe("unmatched");
    expect(pointStatus(heating.points[1], "they bang into the sides far more")).toBe("unmatched");
    expect(pointStatus(heating.points[1], "bang into sides")).toBe("not-met");
  });

  it("spam never gets a second opinion: repeated words, keyboard mashing, too few different words", () => {
    expect(looksLikeAnAnswer(sentences("The particles move faster so they hit the walls more often"))).toBe(true);
    expect(looksLikeAnAnswer(sentences("It has 3 more joules of energy"))).toBe(true);
    expect(looksLikeAnAnswer(sentences("pressure pressure pressure pressure pressure pressure"))).toBe(false);
    expect(looksLikeAnAnswer(sentences("pressure changes. pressure changes. pressure changes. pressure changes. pressure changes."))).toBe(false);
    expect(looksLikeAnAnswer(sentences("sdfgh jklqw pressure zxcvbn qwrtp"))).toBe(false);
    expect(looksLikeAnAnswer(sentences("pressure thing"))).toBe(false);
    expect(looksLikeAnAnswer(sentences("a b a b"))).toBe(false);
    expect(pointStatus(heating.points[2], "pressure pressure pressure pressure pressure pressure")).toBe("not-met");
    expect(pointStatus(heating.points[0], "particles particles particles particles particles particles")).toBe("not-met");
  });

  it("a rejected idea cancels the point", () => {
    expect(pointStatus(heating.points[0], "The particles move faster and the particles expand.")).toBe("not-met");
  });

  it("a negation word that is part of the phrasing doesn't count", () => {
    const point = { id: "p", text: "no resultant force", accept: [["no resultant force|forces balanced"]] };
    expect(pointStatus(point, "There is no resultant force")).toBe("met");
  });

  it("is unsure, not met, when the sentence may say the opposite of the point", () => {
    const wavelength = { id: "w", text: "Infrared has a longer wavelength", accept: [["wavelength"]] };
    expect(pointStatus(wavelength, "Infrared has a longer wavelength.")).toBe("met");
    expect(pointStatus(wavelength, "Infrared has a shorter wavelength.")).toBe("unsure");
    // the right word is there too, or the opposite is about something else
    expect(pointStatus(wavelength, "It has a longer wavelength and violet has a shorter one.")).toBe("met");
    expect(pointStatus(wavelength, "Its wavelength is easier to measure.")).toBe("met");
  });

  it("is unsure when a point with both sides has them in another order", () => {
    const swing = { id: "s", text: "The gravitational store decreases and the kinetic store increases", accept: [["gravitational", "decreas*|less"], ["kinetic", "increas*|gain*"]] };
    expect(pointStatus(swing, "The gravitational store decreases and the kinetic store increases.")).toBe("met");
    expect(pointStatus(swing, "The gravitational store increases and the kinetic store decreases.")).toBe("unsure");
    expect(pointStatus(swing, "The kinetic store increases.")).toBe("met");
  });

  it("an opposite word the phrasing itself lists doesn't count against it", () => {
    const point = { id: "n", text: "Different numbers of neutrons, so a larger mass", accept: [["neutrons", "more|fewer"]] };
    expect(pointStatus(point, "One of them has fewer neutrons.")).toBe("met");
  });

  it("checkAnswer gives per-point results", () => {
    expect(checkAnswer(heating, heating.modelAnswer)).toEqual({
      correct: true,
      points: { faster: "met", collisions: "met", pressure: "met" }
    });
    const partial = checkAnswer(heating, "The particles speed up.");
    expect(partial.correct).toBe(false);
    expect(partial.points).toEqual({ faster: "met", collisions: "unmatched", pressure: "unmatched" });
    expect(checkAnswer(heating, "   ")).toMatchObject({ correct: false, reason: "empty" });
    expect(checkAnswer(heating, ["a"])).toMatchObject({ correct: false, reason: "unreadable" });
    expect(canonicalAnswer(heating)).toBe(heating.modelAnswer);
  });

  it("validates the spec, including that the model answer meets every point", () => {
    expect(validateSpec(heating)).toEqual([]);
    expect(validateSpec({ ...heating, modelAnswer: "The particles move faster." })).toEqual([
      "the model answer doesn't meet point collisions by the rules",
      "the model answer doesn't meet point pressure by the rules"
    ]);
    expect(validateSpec({ type: "written", points: [], modelAnswer: "x" })).toEqual([
      "a written answer needs at least one mark-scheme point"
    ]);
    const broken = validateSpec({
      type: "written",
      points: [
        { id: "a", text: " ", accept: [] },
        { id: "a", text: "t", accept: [[" | "]] }
      ],
      modelAnswer: "x"
    });
    expect(broken).toEqual(
      expect.arrayContaining([
        "written answer has duplicate point ids",
        "point a has no text",
        "point a has no accepted phrasings",
        "point a has an empty phrasing or concept"
      ])
    );
  });
});

describe("written answers: points rule", () => {
  const part = (marks: number): MarkablePart => ({ id: "a", boxes: [{ id: "x", answer: heating }], rule: { kind: "points", box: "x", marks } });

  it("validates the rule", () => {
    expect(validatePart(part(3))).toEqual([]);
    expect(validatePart(part(4))).toEqual(["part a: 4 marks but only 3 points"]);
    expect(validatePart(part(0))).toContain("part a: marks must be a positive whole number");
    expect(validatePart({ ...part(1), rule: { kind: "points", box: "y", marks: 1 } })).toContain("part a: points box y doesn't exist");
    expect(
      validatePart({ id: "a", boxes: [{ id: "x", answer: { type: "number", value: 1 } }], rule: { kind: "points", box: "x", marks: 1 } })
    ).toContain("part a: points box x isn't a written answer");
    expect(validatePart({ ...part(1), boxes: [{ id: "x", answer: heating }, { id: "y", answer: heating }] })).toContain(
      "part a: a points part has exactly one box"
    );
  });

  it("gives a mark per point met, up to the part's marks", () => {
    expect(markQuestion([part(3)], { "a/x": heating.modelAnswer }).awarded).toBe(3);
    const one = markQuestion([part(3)], { "a/x": "The particles speed up." });
    expect(one.awarded).toBe(1);
    expect(one.parts[0].boxes[0].points).toEqual({
      faster: { met: true, by: "rules" },
      collisions: { met: false, by: "rules" },
      pressure: { met: false, by: "rules" }
    });
  });

  it("any 2 from 3: two points is full marks and a correct box", () => {
    const result = markQuestion([part(2)], { "a/x": "The particles speed up. So the pressure rises." });
    expect(result.awarded).toBe(2);
    expect(result.parts[0].boxes[0]).toMatchObject({ correct: true });
    expect(result.parts[0].boxes[0].feedback).toBeUndefined();
  });

  it("uses second opinions for open points; without one, unsure is unchecked and unmatched is not met, both at 0", () => {
    const answer = "The particles are heated. They move faster. This changes the pressure inside.";
    const unchecked = markQuestion([part(3)], { "a/x": answer });
    expect(unchecked.awarded).toBe(0);
    expect(unchecked.parts[0].boxes[0]).toMatchObject({ feedback: UNCHECKED_FEEDBACK });
    expect(unchecked.parts[0].boxes[0].points).toEqual({
      faster: { met: false, by: "unchecked" },
      collisions: { met: false, by: "rules" },
      pressure: { met: false, by: "unchecked" }
    });

    const judged = markQuestion([part(3)], { "a/x": answer }, {
      "a/x": {
        faster: { met: true, quote: "They move faster" },
        pressure: { met: false },
        collisions: { met: true, quote: "They move faster" }
      }
    });
    expect(judged.awarded).toBe(2);
    expect(judged.parts[0].boxes[0].points).toEqual({
      faster: { met: true, by: "ai", quote: "They move faster" },
      collisions: { met: true, by: "ai", quote: "They move faster" },
      pressure: { met: false, by: "ai" }
    });
    expect(judged.parts[0].boxes[0].feedback).toBeUndefined();
  });

  it("a second opinion can take away a point the rules gave, but not give one they turned down", () => {
    const result = markQuestion([part(3)], { "a/x": "The particles move faster and the particles expand. The pressure rises." }, {
      "a/x": { faster: { met: true, quote: "move faster" }, pressure: { met: false } }
    });
    expect(result.parts[0].boxes[0].points).toMatchObject({
      faster: { met: false, by: "rules" },
      pressure: { met: false, by: "ai" }
    });
  });

  it("an empty answer scores 0 with the empty feedback", () => {
    const result = markQuestion([part(3)], {});
    expect(result.awarded).toBe(0);
    expect(result.parts[0].boxes[0]).toMatchObject({ correct: false, reason: "empty", feedback: "No answer given." });
  });
});
