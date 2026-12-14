import { describe, expect, it } from "vitest";
import { fromRoots, piOf, solveDeg } from "./trig-equations";
import { Q } from "./rational";

describe("trig equation solver", () => {
  it("multiple and shifted angles", () => {
    expect(solveDeg("cos", Math.SQRT2 / 2, 3, -60, 0, 180)).toEqual([5, 35, 125, 155]);
    expect(solveDeg("tan", Math.sqrt(3), 2, 60, 0, 180)).toEqual([0, 90]);
    expect(solveDeg("sin", 0, 1, 0, 0, 360, true)).toEqual([0, 180, 360]);
  });
  it("exact multiples of π", () => {
    expect(piOf(5)).toEqual({ l: "\\frac{\\pi}{36}", t: "pi/36" });
    expect(piOf(180)).toEqual({ l: "\\pi", t: "pi" });
    expect(piOf(210).t).toBe("7*pi/6");
  });
  it("integer quadratic from its roots", () => {
    expect(fromRoots(Q(-3, 4), Q(-2))).toEqual([4, 11, 6]);
  });
});
