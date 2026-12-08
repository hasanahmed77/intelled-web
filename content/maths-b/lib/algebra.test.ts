import { describe, expect, it } from "vitest";
import { add, bracket, gcd, monoLatex, monoValue, mul, polyLatex, polyValue, trim } from "./algebra";

describe("algebra helpers", () => {
  it("multiplies and adds polynomials", () => {
    expect(mul([2, 3], [3, -4])).toEqual([6, 1, -12]);
    expect(add([1, 2, 3], [5, 1], -1)).toEqual([1, -3, 2]);
    expect(trim([0, 0, 2, 1])).toEqual([2, 1]);
    expect(trim([0, 0])).toEqual([0]);
  });

  it("writes polynomials", () => {
    expect(polyLatex([6, 1, -12])).toBe("6x^{2} + x - 12");
    expect(polyLatex([-1, 0, 4], "c")).toBe("-c^{2} + 4");
    expect(polyLatex([0])).toBe("0");
    expect(polyValue([1, -3, 0, 2])).toBe("x^3 - 3x^2 + 2");
    expect(bracket(2, -3)).toBe("(2x - 3)");
    expect(bracket(1, 4, "p")).toBe("(p + 4)");
  });

  it("writes monomials", () => {
    expect(monoLatex(8, [["x", 6], ["y", 9]])).toBe("8x^{6}y^{9}");
    expect(monoLatex(1, [["w", -2]])).toBe("w^{-2}");
    expect(monoLatex(-1, [["a", 1]])).toBe("-a");
    expect(monoLatex(5, [["x", 0]])).toBe("5");
    expect(monoValue(2, [["c", 7], ["d", -2]])).toBe("2*c^(7)*d^(-2)");
    expect(monoValue(3, [["a", 1]])).toBe("3*a");
    expect(gcd(28, -21)).toBe(7);
  });
});
