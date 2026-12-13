import { describe, expect, it } from "vitest";
import { exponentOf, joinTerms, linear, logL, powAnswerL, powL, powSpec } from "./logs";
import { il6HardRoots, il7Value } from "./logs-equations";

describe("log helpers", () => {
  it("writes logs, bracketing compound arguments", () => {
    expect(logL(3, "x")).toBe("\\log_{3} x");
    expect(logL(2, "x + 1")).toBe("\\log_{2} (x + 1)");
    expect(logL("b", 25)).toBe("\\log_{b} 25");
    expect(logL(5, "-x")).toBe("\\log_{5} -x");
  });

  it("joins signed terms", () => {
    expect(joinTerms([[2, "a"], [-1, "b"], [3, ""]])).toBe("2a - b + 3");
    expect(joinTerms([[-1, "x"], [0, "y"]])).toBe("-x");
    expect(joinTerms([[0, "x"]])).toBe("0");
    expect(linear(3, -4)).toBe("3x - 4");
  });

  it("writes powers as numbers when they are modest", () => {
    expect(powSpec(3, 4)).toEqual({ type: "exact", value: "81" });
    expect(powSpec(2, -3)).toEqual({ type: "exact", value: "1/8" });
    expect(powSpec(5, 2, 3)).toEqual({ type: "exact", value: "5^(2/3)" });
    expect(powSpec(7, 20)).toEqual({ type: "exact", value: "7^(20)" });
    expect(powAnswerL(2, -3)).toBe("\\frac{1}{8}");
    expect(powAnswerL(3, 1, 2)).toBe("3^{\\frac{1}{2}}");
    expect(powL(2, 6, 4)).toBe("2^{\\frac{3}{2}}");
  });

  it("finds whole exponents", () => {
    expect(exponentOf(125, 5)).toBe(3);
    expect(exponentOf(1, 7)).toBe(0);
    expect(exponentOf(10, 3)).toBeNull();
    expect(exponentOf(0, 3)).toBeNull();
  });
});

describe("pattern arithmetic", () => {
  it("keeps only roots that make every log defined (IL6 hard)", () => {
    // (x + 6)² = 4(x² + 5): 3x² − 12x − 16 = 0
    const { roots, valid } = il6HardRoots(2, 6, 5);
    expect(roots[0]).toBeCloseTo(2 - Math.sqrt(144 + 192) / 6);
    expect(valid).toHaveLength(2);
    // (x + 1)² = 9(x² + 1) has no real roots
    expect(il6HardRoots(3, 1, 1).roots).toEqual([]);
  });

  it("evaluates the constant expression (IL7)", () => {
    // 4^(3x−1) × 2^(2x) ÷ 16^(2x−1) = 2^2
    expect(il7Value({ p: 2, minus: false, top: [{ c: 2, alpha: 3, beta: -1 }, { c: 1, alpha: 2, beta: 0 }], bottom: [{ c: 4, alpha: 2, beta: -1 }] })).toEqual([4, 1]);
    // (3^(8x+3) − 3^(8x+2)) ÷ (9^(3x+2) × 3^(2x+2)) = 18 / 3^6
    expect(il7Value({ p: 3, minus: true, top: [{ c: 1, alpha: 8, beta: 3 }, { c: 1, alpha: 8, beta: 2 }], bottom: [{ c: 2, alpha: 3, beta: 2 }, { c: 1, alpha: 2, beta: 2 }] })).toEqual([2, 81]);
    // a negative power in the denominator multiplies
    expect(il7Value({ p: 2, minus: true, top: [{ c: 1, alpha: 2, beta: 2 }, { c: 1, alpha: 2, beta: 0 }], bottom: [{ c: 2, alpha: 1, beta: -1 }] })).toEqual([12, 1]);
    expect(il7Value({ p: 2, minus: false, top: [{ c: 1, alpha: 1, beta: 0 }, { c: 1, alpha: 1, beta: 0 }], bottom: [{ c: 2, alpha: 1, beta: 1 }] })).toEqual([1, 4]);
  });
});
