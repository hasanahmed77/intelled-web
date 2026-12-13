import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { divide, quotient, quotientExpr, quotientLatex, quotientValue, sumText } from "./surds";

describe("surd quotients", () => {
  it("rationalises (p + q√c)/(r + s√c)", () => {
    // (5 + 3√2)/(2 − 2√2) = (−11 − 8√2)/2
    const v = divide(5, 3, 2, -2, 2);
    expect(v).toEqual({ A: -11, B: -8, c: 2, D: 2 });
    expect(quotientValue(v)).toBeCloseTo((5 + 3 * Math.sqrt(2)) / (2 - 2 * Math.sqrt(2)));
    expect(quotientLatex(v)).toBe("\\frac{-11 - 8\\sqrt{2}}{2}");
    expect(quotientExpr(v)).toBe("(-11 - 8√2)/2");
  });

  it("reduces and keeps the denominator positive", () => {
    expect(quotient(4, 6, 3, -8)).toEqual({ A: -2, B: -3, c: 3, D: 4 });
    expect(quotientExpr(quotient(0, 18, 7, 7))).toBe("(18√7)/7");
    expect(quotientExpr(quotient(2, -1, 5, 1))).toBe("2 - √5");
    expect(() => quotient(1, 1, 2, 0)).toThrow();
  });

  it("writes answers the marking engine reads", () => {
    for (const text of [sumText(0, -1, 7), sumText(3, 2, 5), quotientExpr(quotient(-5, -5, 2, 2))]) {
      expect(checkAnswer({ type: "exact", value: text }, text).correct).toBe(true);
    }
    expect(sumText(4, 0, 3)).toBe("4");
  });
});
