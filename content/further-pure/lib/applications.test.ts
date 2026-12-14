import { describe, expect, it } from "vitest";
import { definite, evalQ, fromRoots } from "./applications";
import { pow } from "./calculus";
import { Q } from "./rational";

describe("polynomial helpers", () => {
  it("expands from roots", () => {
    expect(fromRoots(-2, [1, 6])).toEqual([pow(-2, 2), pow(14, 1), pow(-12, 0)]);
    expect(fromRoots(1, [0, 2, 4])).toEqual([pow(1, 3), pow(-6, 2), pow(8, 1)]);
  });
  it("evaluates and integrates exactly", () => {
    expect(evalQ(fromRoots(1, [1, 2]), Q(1, 2))).toEqual(Q(3, 4));
    expect(definite(fromRoots(-2, [1, 6]), Q(1), Q(6))).toEqual(Q(125, 3));
  });
});
