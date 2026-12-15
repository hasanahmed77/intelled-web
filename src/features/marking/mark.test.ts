import { describe, expect, it } from "vitest";
import {
  REASON_FEEDBACK,
  markPart,
  markQuestion,
  marksAvailable,
  validatePart,
  type MarkablePart
} from "@/features/marking/mark";

// Given that 9^x × 3^(x+1) = 3^10, find x.  (M1 3^(2x), M1 3x + 1 = 10, A1 x = 3)
const indices: MarkablePart = {
  id: "a",
  boxes: [
    { id: "exponent", label: "Power of 3 on the left", answer: { type: "expression", value: "3x+1", variables: ["x"] } },
    {
      id: "x",
      label: "x =",
      answer: { type: "number", value: 3 },
      commonErrors: [
        { match: { type: "number", value: 4.5 }, feedback: "9^x is 3^(2x), so the left side is 3^(3x+1), not 3^(2x+1)." }
      ]
    }
  ],
  rule: { kind: "final", final: "x", marks: 3, method: [{ box: "exponent", marks: 2 }] }
};

describe("markPart: final answer or method", () => {
  it("gives full marks for a correct final answer, even without working", () => {
    const r = markPart(indices, { x: "3" });
    expect(r.awarded).toBe(3);
    expect(r.available).toBe(3);
  });

  it("gives method marks when the final answer is wrong", () => {
    const r = markPart(indices, { exponent: "3x + 1", x: "4" });
    expect(r.awarded).toBe(2);
    expect(r.boxes.find((b) => b.boxId === "x")).toEqual({ boxId: "x", correct: false, reason: "wrong" });
  });

  it("gives known-mistake feedback", () => {
    const r = markPart(indices, { exponent: "2x+1", x: "4.5" });
    expect(r.awarded).toBe(0);
    expect(r.boxes.find((b) => b.boxId === "x")?.feedback).toMatch(/3\^\(2x\)/);
  });

  it("caps method marks below full marks", () => {
    const greedy: MarkablePart = {
      ...indices,
      rule: { kind: "final", final: "x", marks: 2, method: [{ box: "exponent", marks: 1 }] }
    };
    expect(markPart(greedy, { exponent: "3x+1", x: "0" }).awarded).toBe(1);
  });

  it("gives B1 for a numerator or a denominator, never more than marks − 1", () => {
    // conditional probability 5/12: B2, or B1 for 5 or 12
    const conditional: MarkablePart = {
      id: "d",
      boxes: [
        { id: "num", answer: { type: "number", value: 5 } },
        { id: "den", answer: { type: "number", value: 12 } },
        { id: "p", answer: { type: "exact", value: "5/12" } }
      ],
      rule: { kind: "final", final: "p", marks: 2, method: [{ box: "num", marks: 1 }, { box: "den", marks: 1 }] }
    };
    expect(validatePart(conditional)).toEqual([]);
    expect(markPart(conditional, { num: "5", den: "12", p: "5/30" }).awarded).toBe(1);
    expect(markPart(conditional, { num: "4", den: "12", p: "4/12" }).awarded).toBe(1);
    expect(markPart(conditional, { num: "4", den: "13", p: "4/13" }).awarded).toBe(0);
    expect(markPart(conditional, { p: "5/12" }).awarded).toBe(2);
  });

  it("treats missing answers as empty", () => {
    const r = markPart(indices, {});
    expect(r.awarded).toBe(0);
    expect(r.boxes.every((b) => b.reason === "empty" && b.feedback === REASON_FEEDBACK.empty)).toBe(true);
  });

  it("works without method boxes", () => {
    const simple: MarkablePart = { id: "b", boxes: [indices.boxes[1]], rule: { kind: "final", final: "x", marks: 2 } };
    expect(markPart(simple, { x: "3" }).awarded).toBe(2);
    expect(markPart(simple, { x: "2" }).awarded).toBe(0);
  });

  it("can need several final boxes (minutes and seconds)", () => {
    const time: MarkablePart = {
      id: "t",
      boxes: [
        { id: "working", answer: { type: "number", value: 2.4 } },
        { id: "minutes", answer: { type: "number", value: 2 } },
        { id: "seconds", answer: { type: "number", value: 24 } }
      ],
      rule: { kind: "final", final: ["minutes", "seconds"], marks: 2, method: [{ box: "working", marks: 1 }] }
    };
    expect(validatePart(time)).toEqual([]);
    expect(markPart(time, { minutes: "2", seconds: "24" }).awarded).toBe(2);
    expect(markPart(time, { working: "2.4", minutes: "2", seconds: "40" }).awarded).toBe(1);
    expect(markPart(time, { minutes: "2", seconds: "40" }).awarded).toBe(0);
    expect(validatePart({ ...time, rule: { kind: "final", final: [], marks: 2 } })).toContain("part t: no final box");
    expect(
      validatePart({ ...time, rule: { kind: "final", final: ["minutes", "working"], marks: 2, method: [{ box: "working", marks: 1 }] } })
    ).toEqual(["part t: the final box can't also be a method box", "part t: box seconds earns no marks"]);
  });
});

describe("markPart: all and each", () => {
  const point: MarkablePart = {
    id: "c",
    boxes: [
      { id: "x", answer: { type: "number", value: 3 } },
      { id: "y", answer: { type: "number", value: -2 } }
    ],
    rule: { kind: "all", marks: 1 }
  };

  it("all: needs every box", () => {
    expect(markPart(point, { x: "3", y: "-2" }).awarded).toBe(1);
    expect(markPart(point, { x: "3", y: "2" }).awarded).toBe(0);
  });

  it("each: marks boxes independently", () => {
    const each: MarkablePart = { ...point, rule: { kind: "each", marks: { x: 1, y: 2 } } };
    expect(markPart(each, { x: "3", y: "-2" }).awarded).toBe(3);
    expect(markPart(each, { x: "0", y: "-2" }).awarded).toBe(2);
    expect(marksAvailable(each.rule)).toBe(3);
  });

  it("count: partial marks by how many boxes are right (B1 for 2 of 3)", () => {
    // (2x^2y^3)^3 = 8x^6y^9 in the form a x^m y^n
    const count: MarkablePart = {
      id: "e",
      boxes: [
        { id: "a", answer: { type: "number", value: 8 } },
        { id: "m", answer: { type: "number", value: 6 } },
        { id: "n", answer: { type: "number", value: 9 } }
      ],
      rule: { kind: "count", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }
    };
    expect(validatePart(count)).toEqual([]);
    expect(markPart(count, { a: "8", m: "6", n: "9" }).awarded).toBe(2);
    expect(markPart(count, { a: "2", m: "6", n: "9" }).awarded).toBe(1);
    expect(markPart(count, { a: "2", m: "5", n: "9" }).awarded).toBe(0);
    expect(marksAvailable(count.rule)).toBe(2);
    expect(validatePart({ ...count, rule: { kind: "count", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] } })).toEqual([
      "part e: partial steps must go down in both boxes and marks"
    ]);
    expect(validatePart({ ...count, boxes: count.boxes.slice(0, 1), rule: { kind: "count", marks: 0, partial: [{ minCorrect: 0, marks: 0 }] } }).length).toBe(4);
  });

  it("gives general feedback by reason", () => {
    const surd: MarkablePart = {
      id: "d",
      boxes: [{ id: "v", answer: { type: "exact", value: "2sqrt(3)" } }],
      rule: { kind: "all", marks: 1 }
    };
    expect(markPart(surd, { v: "3.4641" }).boxes[0].feedback).toBe(REASON_FEEDBACK["not-exact"]);
  });
});

describe("markQuestion", () => {
  it("adds up parts using part/box keys", () => {
    const second: MarkablePart = {
      id: "b",
      boxes: [{ id: "v", answer: { type: "number", value: 9 } }],
      rule: { kind: "all", marks: 1 }
    };
    const r = markQuestion([indices, second], { "a/x": "3", "b/v": "8" });
    expect(r.awarded).toBe(3);
    expect(r.available).toBe(4);
    expect(r.parts.map((p) => p.awarded)).toEqual([3, 0]);
  });
});

describe("validatePart", () => {
  it("accepts a well-formed part", () => {
    expect(validatePart(indices)).toEqual([]);
  });

  it("reports setup errors", () => {
    expect(validatePart({ id: "e", boxes: [], rule: { kind: "all", marks: 0 } })).toEqual([
      "part e has no answer boxes",
      "part e: marks must be a positive whole number"
    ]);
    const box = { id: "x", answer: { type: "number", value: 1 } as const };
    expect(validatePart({ id: "f", boxes: [box, box], rule: { kind: "all", marks: 1 } })).toContain(
      "part f has duplicate box ids"
    );
    expect(validatePart({ id: "g", boxes: [box], rule: { kind: "each", marks: { y: 1.5 } } })).toEqual([
      "part g: box x has no marks",
      "part g: marks for unknown box y",
      "part g: box y marks must be a positive whole number"
    ]);
    expect(
      validatePart({
        id: "h",
        boxes: [box, { id: "spare", answer: box.answer }],
        rule: { kind: "final", final: "z", marks: 2, method: [{ box: "z", marks: 2 }, { box: "q", marks: 0 }] }
      })
    ).toEqual([
      "part h: final box z doesn't exist",
      "part h: method box z doesn't exist",
      "part h: the final box can't also be a method box",
      "part h: method box z must be worth less than the part's marks",
      "part h: method box q doesn't exist",
      "part h: method box q marks must be a positive whole number",
      "part h: box x earns no marks",
      "part h: box spare earns no marks"
    ]);
    expect(validatePart({ id: "i", boxes: [box], rule: { kind: "final", final: "x", marks: 0 } })).toContain(
      "part i: marks must be a positive whole number"
    );
  });
});

describe("power of ten and unit boxes (M-17)", () => {
  // Calculate the energy. M1 substitution, A1 answer; −1 POT
  const energy: MarkablePart = {
    id: "a",
    boxes: [
      { id: "working", answer: { type: "number", value: 2500 } },
      { id: "e", answer: { type: "number", value: 25, unit: { accept: ["kJ"] }, pot: true } }
    ],
    rule: { kind: "final", final: "e", marks: 3, method: [{ box: "working", marks: 1 }] }
  };

  it("takes one mark off for a power-of-ten slip", () => {
    expect(markPart(energy, { e: "25 kJ" }).awarded).toBe(3);
    const pot = markPart(energy, { e: "25 J" });
    expect(pot.awarded).toBe(2);
    expect(pot.boxes[1]).toMatchObject({ correct: false, reason: "power-of-ten", feedback: REASON_FEEDBACK["power-of-ten"] });
    expect(markPart(energy, { e: "26 kJ", working: "2500" }).awarded).toBe(1);
  });

  it("applies POT under all and each", () => {
    const box = { id: "v", answer: { type: "number" as const, value: 3, pot: true } };
    expect(markPart({ id: "a", boxes: [box], rule: { kind: "all", marks: 2 } }, { v: "0.3" }).awarded).toBe(1);
    expect(markPart({ id: "a", boxes: [box], rule: { kind: "all", marks: 2 } }, { v: "4" }).awarded).toBe(0);
    expect(markPart({ id: "a", boxes: [box], rule: { kind: "each", marks: { v: 2 } } }, { v: "30" }).awarded).toBe(1);
  });

  const withUnitBox: MarkablePart = {
    id: "b",
    boxes: [
      { id: "value", answer: { type: "number", value: 25000, unit: { accept: ["J"], box: "unit" } } },
      { id: "unit", answer: { type: "unit", accept: ["J"] } }
    ],
    rule: { kind: "each", marks: { value: 2, unit: 1 } }
  };

  it("reads the value in the student's own unit from the unit box", () => {
    expect(markPart(withUnitBox, { value: "25", unit: "kJ" }).awarded).toBe(3);
    expect(markPart(withUnitBox, { value: "25000", unit: "J" }).awarded).toBe(3);
    expect(markPart(withUnitBox, { value: "25000", unit: "N" }).awarded).toBe(2);
    expect(markPart(withUnitBox, { value: "25", unit: "N" }).awarded).toBe(0);
    expect(validatePart(withUnitBox)).toEqual([]);
  });

  it("ignores a unit box answer that isn't text", () => {
    expect(markPart(withUnitBox, { value: "25000", unit: ["kJ"] }).awarded).toBe(2);
  });

  it("checks the unit box exists and is a unit box", () => {
    const missing = { ...withUnitBox, boxes: [{ ...withUnitBox.boxes[0], answer: { type: "number" as const, value: 1, unit: { accept: ["J"], box: "nope" } } }, withUnitBox.boxes[1]] };
    expect(validatePart(missing).join()).toMatch(/nope, which doesn't exist/);
    const notUnit = { ...withUnitBox, boxes: [withUnitBox.boxes[0], { id: "unit", answer: { type: "text" as const, accept: ["J"] } }] };
    expect(validatePart(notUnit).join()).toMatch(/isn't a unit box/);
  });
});
