import { describe, expect, it } from "vitest";
import {
  applyAliases,
  canonicalInequality,
  checkInequality,
  parseInequality,
  parseLinearInequality,
  sameIntervals
} from "@/features/marking/answers/inequality";
import type { InequalitySpec } from "@/features/marking/types";

describe("parseInequality", () => {
  it("reads simple and chained inequalities", () => {
    expect(parseInequality("x > 3", "x")).toEqual([{ lo: 3, loIn: false, hi: Infinity, hiIn: false }]);
    expect(parseInequality("3 < x", "x")).toEqual([{ lo: 3, loIn: false, hi: Infinity, hiIn: false }]);
    expect(parseInequality("x ≤ -1", "x")).toEqual([{ lo: -Infinity, loIn: false, hi: -1, hiIn: true }]);
    expect(parseInequality("-2 < x <= 5", "x")).toEqual([{ lo: -2, loIn: false, hi: 5, hiIn: true }]);
    expect(parseInequality("5 >= x > -2", "x")).toEqual([{ lo: -2, loIn: false, hi: 5, hiIn: true }]);
    expect(parseInequality("x \\geq \\frac{3}{2}", "x")).toEqual([{ lo: 1.5, loIn: true, hi: Infinity, hiIn: false }]);
    expect(parseInequality("x =< 4", "x")?.[0].hiIn).toBe(true);
  });

  it("reads unions and merges overlaps", () => {
    expect(parseInequality("x < -1 or x >= 4", "x")).toEqual([
      { lo: -Infinity, loIn: false, hi: -1, hiIn: false },
      { lo: 4, loIn: true, hi: Infinity, hiIn: false }
    ]);
    expect(parseInequality("x >= 4, x < -1", "x")).toHaveLength(2);
    expect(parseInequality("x < 3 or x > 1", "x")).toEqual([{ lo: -Infinity, loIn: false, hi: Infinity, hiIn: false }]);
    expect(parseInequality("1 < x < 3 or 2 < x <= 3", "x")).toEqual([{ lo: 1, loIn: false, hi: 3, hiIn: true }]);
    expect(parseInequality("1 < x < 3 or 3 <= x < 5", "x")).toEqual([{ lo: 1, loIn: false, hi: 5, hiIn: false }]);
    expect(parseInequality("1 < x < 5 or 2 < x < 3", "x")).toEqual([{ lo: 1, loIn: false, hi: 5, hiIn: false }]);
  });

  it("rejects malformed answers", () => {
    expect(parseInequality("", "x")).toBeNull();
    expect(parseInequality("x", "x")).toBeNull();
    expect(parseInequality("y > 3", "x")).toBeNull();
    expect(parseInequality("x > y", "x")).toBeNull();
    expect(parseInequality("x > 3 > x", "x")).toBeNull();
    expect(parseInequality("1 < x > 3", "x")).toBeNull();
    expect(parseInequality("x < 1 < 3", "x")).toBeNull();
    expect(parseInequality("5 < x < 2", "x")).toBeNull();
    expect(parseInequality("2 < 3 < 4 < x", "x")).toBeNull();
    expect(parseInequality("x > \\frac{1}", "x")).toBeNull();
  });
});

describe("sameIntervals", () => {
  it("compares endpoints and inclusivity", () => {
    const a = parseInequality("x > 3", "x")!;
    expect(sameIntervals(a, parseInequality("3 < x", "x")!)).toBe(true);
    expect(sameIntervals(a, parseInequality("x >= 3", "x")!)).toBe(false);
    expect(sameIntervals(a, parseInequality("x > 3 or x < 0", "x")!)).toBe(false);
  });
});

describe("checkInequality", () => {
  const spec: InequalitySpec = { type: "inequality", variable: "x", value: "x < -1 or x >= 4" };

  it("marks answers", () => {
    expect(checkInequality(spec, "x >= 4 or x < -1")).toEqual({ correct: true });
    expect(checkInequality(spec, "x ⩾ 4, x < −1")).toEqual({ correct: true });
    expect(checkInequality(spec, "x > 4 or x < -1")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "-1 < x < 4")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "x = 4")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkInequality(spec, "")).toEqual({ correct: false, reason: "empty" });
    expect(checkInequality(spec, canonicalInequality(spec))).toEqual({ correct: true });
  });

  it("throws on a broken spec", () => {
    expect(() => checkInequality({ type: "inequality", variable: "x", value: "x ? 3" }, "x > 3")).toThrow();
  });
});

describe("linear inequalities in two letters (regions)", () => {
  const spec: InequalitySpec = { type: "inequality", variable: "y", value: "y <= x + 3", variables: ["x", "y"] };

  it("accepts any rearrangement or positive multiple", () => {
    expect(checkInequality(spec, "y <= x + 3")).toEqual({ correct: true });
    expect(checkInequality(spec, "y - x ≤ 3")).toEqual({ correct: true });
    expect(checkInequality(spec, "x + 3 >= y")).toEqual({ correct: true });
    expect(checkInequality(spec, "2y <= 2x + 6")).toEqual({ correct: true });
    expect(checkInequality(spec, "y \\le x + 3")).toEqual({ correct: true });
  });

  it("rejects the wrong side, the wrong line and strictness unless condoned", () => {
    expect(checkInequality(spec, "y >= x + 3")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "-y <= -x - 3")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "y <= x + 4")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "y < x + 3")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality({ ...spec, condoneStrict: true }, "y < x + 3")).toEqual({ correct: true });
  });

  it("works for one letter in a region too", () => {
    const xOnly: InequalitySpec = { type: "inequality", variable: "x", value: "x <= 4", variables: ["x", "y"] };
    expect(checkInequality(xOnly, "4 >= x")).toEqual({ correct: true });
    expect(checkInequality(xOnly, "x - 4 <= 0")).toEqual({ correct: true });
    expect(checkInequality(xOnly, "x >= 4")).toEqual({ correct: false, reason: "wrong" });
  });

  it("rejects unreadable answers and other letters", () => {
    expect(checkInequality(spec, "y <= x + z")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkInequality(spec, "y = x + 3")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkInequality(spec, "x < y < 3")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkInequality(spec, "y <= (x")).toEqual({ correct: false, reason: "unreadable" });
    expect(parseLinearInequality("y <= x + 3", ["x", "y"])?.strict).toBe(false);
  });

  it("throws on a broken spec", () => {
    expect(() => checkInequality({ ...spec, value: "y = x" }, "y <= x")).toThrow();
  });
});

describe("inequality aliases (a range written with f(x))", () => {
  const spec: InequalitySpec = { type: "inequality", variable: "y", value: "-2 < y <= 7", aliases: ["f(x)", "f^{-1}(x)"] };
  it("reads the alias as the variable", () => {
    expect(checkInequality(spec, "-2 < f(x) <= 7").correct).toBe(true);
    expect(checkInequality(spec, "-2<f\\left(x\\right)\\le7").correct).toBe(true);
    expect(checkInequality(spec, "-2 < f ( x ) <= 7").correct).toBe(true);
    expect(checkInequality(spec, "-2 < f^{-1}(x) <= 7").correct).toBe(true);
    expect(checkInequality(spec, "-2 < y <= 7").correct).toBe(true);
  });
  it("still marks the interval", () => {
    expect(checkInequality(spec, "-2 <= f(x) <= 7")).toEqual({ correct: false, reason: "wrong" });
    expect(checkInequality(spec, "-2 < g(x) <= 7").correct).toBe(false);
  });
  it("rewrites only the aliases", () => {
    expect(applyAliases("f(x) >= 3", ["f(x)"], "y")).toBe(" y  >= 3");
    expect(applyAliases("x < 1", ["f(x)"], "y")).toBe("x < 1");
  });
});
