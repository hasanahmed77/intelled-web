import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { MAX, MIN } from "./stationary";

describe("nature answers", () => {
  it("accepts the usual ways of writing max and min", () => {
    for (const a of ["Maximum", "max", "maximum point", "local maximum."]) expect(checkAnswer(MAX, a).correct).toBe(true);
    for (const a of ["minimum", "Min"]) expect(checkAnswer(MIN, a).correct).toBe(true);
    expect(checkAnswer(MAX, "minimum").correct).toBe(false);
  });
});
