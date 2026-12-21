import { describe, expect, it } from "vitest";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { itemValue } from "@/features/marking/answers/collections";
import { checkInequality } from "@/features/marking/answers/inequality";
import { answerSpecSchema } from "@/features/marking/schema";
import type { TupleSpec } from "@/features/marking/types";

const n = (value: number) => ({ type: "number" as const, value });

describe("vector tuples (a line's direction and a point on it)", () => {
  const direction: TupleSpec = { type: "tuple", items: [n(2), n(-1), n(4)], vector: "parallel" };
  const point: TupleSpec = { type: "tuple", items: [n(1), n(3), n(0)], vector: { along: ["2", "-1", "4"] } };

  it("accepts any non-zero multiple of the direction", () => {
    expect(checkAnswer(direction, "(2, -1, 4)")).toEqual({ correct: true });
    expect(checkAnswer(direction, ["-4", "2", "-8"])).toEqual({ correct: true });
    expect(checkAnswer(direction, "(1, -1/2, 2)")).toEqual({ correct: true });
    expect(checkAnswer(direction, canonicalAnswer(direction))).toEqual({ correct: true });
  });

  it("refuses other directions, the zero vector and unreadable items", () => {
    expect(checkAnswer(direction, "(2, 1, 4)")).toEqual({ correct: false, reason: "wrong" });
    expect(checkAnswer(direction, "(0, 0, 0)")).toEqual({ correct: false, reason: "wrong" });
    expect(checkAnswer(direction, "(2, a, 4)")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkAnswer(direction, "(2, -1)")).toEqual({ correct: false, reason: "count" });
  });

  it("accepts any point on the line", () => {
    expect(checkAnswer(point, "(1, 3, 0)")).toEqual({ correct: true });
    expect(checkAnswer(point, "(3, 2, 4)")).toEqual({ correct: true });
    expect(checkAnswer(point, "(-3, 5, -8)")).toEqual({ correct: true });
    expect(checkAnswer(point, "(3, 2, 5)")).toEqual({ correct: false, reason: "wrong" });
  });

  it("reads exact items and validates the spec", () => {
    const exact: TupleSpec = { type: "tuple", items: [{ type: "exact", value: "sqrt(2)" }, n(1)], vector: "parallel" };
    expect(checkAnswer(exact, "(2\\sqrt{2}, 2)")).toEqual({ correct: true });
    expect(itemValue("\\frac{1}{2}")).toBe(0.5);
    expect(validateSpec(direction)).toEqual([]);
    expect(validateSpec({ ...point, vector: { along: ["1"] } })).toEqual(["vector direction must have one value per item"]);
    expect(validateSpec({ type: "tuple", items: [{ type: "text", accept: ["a"] }], vector: "parallel" })).toContain(
      "vector tuples need number or exact items"
    );
    expect(answerSpecSchema.safeParse(point).success).toBe(true);
    expect(() => checkAnswer({ type: "tuple", items: [{ type: "text", accept: ["a"] }], vector: "parallel" }, "(1)")).toThrow();
    expect(() => checkAnswer({ ...point, vector: { along: ["q", "1", "1"] } }, "(1, 3, 0)")).toThrow();
  });
});

describe("regions with a curved boundary", () => {
  const spec = { type: "inequality" as const, variable: "y", value: "y <= 2x^2 - 3x + 1", variables: ["x", "y"] };

  it("accepts any rearrangement or positive multiple, and refuses the other side or another curve", () => {
    for (const a of ["y <= 2x^2 - 3x + 1", "2x^2 - 3x + 1 >= y", "y \\le 2x^{2}-3x+1", "2y <= 4x^2 - 6x + 2"]) {
      expect(checkInequality(spec, a), a).toEqual({ correct: true });
    }
    expect(checkInequality(spec, "y >= 2x^2 - 3x + 1")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "y <= 2x^2 + 3x + 1")).toEqual({ correct: false, reason: "wrong" });
  });
});
