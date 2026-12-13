import { describe, expect, it } from "vitest";
import { primitive, reduced, signed, solutionLatex, solutionSpec } from "./equations";

describe("equations helpers", () => {
  it("reduces fractions with a positive denominator", () => {
    expect(reduced(6, -4)).toEqual([-3, 2]);
    expect(reduced(8, 4)).toEqual([2, 1]);
  });

  it("makes answer specs and LaTeX", () => {
    expect(solutionSpec(8, 4)).toEqual({ type: "number", value: 2 });
    expect(solutionSpec(-6, 4)).toEqual({ type: "exact", value: "-3/2", simplestFraction: true, decimalOk: true });
    expect(solutionLatex(-6, 4)).toBe("-\\frac{3}{2}");
    expect(signed(-3)).toBe(" - 3");
    expect(signed(3)).toBe(" + 3");
  });

  it("divides a quadratic by its common factor, x² coefficient positive", () => {
    expect(primitive([-4, 8, 12])).toEqual([1, -2, -3]);
    expect(primitive([2, 5, -348])).toEqual([2, 5, -348]);
  });
});
