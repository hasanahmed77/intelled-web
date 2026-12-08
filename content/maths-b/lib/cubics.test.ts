import { describe, expect, it } from "vitest";
import { product, ratLatex, ratValue, rootOf, rootsOf, substitutionLatex, termsLatex, valueAt } from "./cubics";

describe("cubics", () => {
  it("multiplies linear factors", () => {
    expect(product([[1, 5], [1, -2], [2, 3]])).toEqual([2, 9, -11, -30]);
  });

  it("finds reduced roots", () => {
    expect(rootOf([1, 5])).toEqual([-5, 1]);
    expect(rootOf([2, -1])).toEqual([1, 2]);
    expect(rootOf([4, 2])).toEqual([-1, 2]);
    expect(ratValue([-1, 2])).toBe("-1/2");
    expect(ratLatex([-1, 2])).toBe("-\\frac{1}{2}");
  });

  it("lists distinct roots in order", () => {
    expect(rootsOf([[1, 5], [2, -1], [1, 5]])).toEqual([[-5, 1], [1, 2]]);
  });

  it("evaluates at a root to zero", () => {
    const p = product([[1, 5], [1, -2], [2, 3]]);
    expect(valueAt(p, [-5, 1])).toEqual([0, 1]);
    expect(valueAt(p, [-3, 2])).toEqual([0, 1]);
    expect(valueAt(p, [1, 1])).toEqual([-30, 1]);
  });

  it("writes the substitution and its terms", () => {
    const p = [2, 9, -11, -30];
    expect(substitutionLatex(p, [-5, 1])).toBe("2(-5)^{3} + 9(-5)^{2} - 11(-5) - 30");
    expect(termsLatex(p, [-5, 1])).toBe("-250 + 225 + 55 - 30");
    expect(substitutionLatex([1, 0, -1, 1], [1, 2])).toBe("\\left(\\frac{1}{2}\\right)^{3} - \\left(\\frac{1}{2}\\right) + 1");
    expect(termsLatex([1, 0, -1, 1], [1, 2])).toBe("\\frac{1}{8} - \\frac{1}{2} + 1");
  });
});
