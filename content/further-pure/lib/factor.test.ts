import { describe, expect, it } from "vitest";
import { evalAt, polyMul } from "./factor";

describe("factor helpers", () => {
  it("multiplies polynomials", () => {
    expect(polyMul([1, -2], [1, 3, 5])).toEqual([1, 1, -1, -10]);
  });
  it("evaluates exactly at a fraction", () => {
    expect(evalAt([2, 1, -1], [1, 2])).toEqual([0, 1]);
    expect(evalAt([1, 0, 0, 1], [-1, 3])).toEqual([26, 27]);
  });
});
