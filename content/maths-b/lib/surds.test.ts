import { describe, expect, it } from "vitest";
import { checkExact } from "@/features/marking/answers/exact";
import {
  fracLatex,
  fractionSpec,
  fracValue,
  isSquareFree,
  powerLatex,
  reduce,
  rootFormLatex,
  rootFormSpec,
  simplifyRoot,
  surdLatex,
  surdSpec,
  surdValue
} from "./surds";

describe("surd helpers", () => {
  it("simplifies roots", () => {
    expect(simplifyRoot(72)).toEqual({ k: 6, m: 2 });
    expect(simplifyRoot(675)).toEqual({ k: 15, m: 3 });
    expect(simplifyRoot(49)).toEqual({ k: 7, m: 1 });
    expect(simplifyRoot(15)).toEqual({ k: 1, m: 15 });
    expect(isSquareFree(15)).toBe(true);
    expect(isSquareFree(12)).toBe(false);
    expect(isSquareFree(1)).toBe(false);
  });

  it("writes a + b√c", () => {
    expect(surdLatex(1, 2, 2)).toBe("1 + 2\\sqrt{2}");
    expect(surdLatex(-4, 1, 15)).toBe("-4 + \\sqrt{15}");
    expect(surdLatex(3, -1, 5)).toBe("3 - \\sqrt{5}");
    expect(surdLatex(0, -1, 2)).toBe("-\\sqrt{2}");
    expect(surdLatex(0, 3, 5)).toBe("3\\sqrt{5}");
    expect(surdLatex(7, 0, 5)).toBe("7");
    expect(surdValue(1, 2, 2)).toBe("1 + 2√2");
    expect(surdValue(3, -1, 5)).toBe("3 - √5");
    expect(surdValue(0, -1, 5)).toBe("-√5");
    expect(surdValue(0, 3, 5)).toBe("3√5");
    expect(surdValue(7, 0, 5)).toBe("7");
    expect(rootFormLatex(13, 175)).toBe("13 + \\sqrt{175}");
    expect(rootFormLatex(0, 8)).toBe("\\sqrt{8}");
  });

  it("makes specs the marking engine accepts", () => {
    expect(checkExact(surdSpec(1, 2, 2), "1 + 2√2").correct).toBe(true);
    expect(checkExact(surdSpec(-4, 1, 15), "√15 - 4").correct).toBe(true);
    expect(checkExact(rootFormSpec(13, 175), "13 + √175").correct).toBe(true);
    expect(checkExact(rootFormSpec(0, 8), "√8").correct).toBe(true);
    expect(checkExact(rootFormSpec(13, 175), "13 + 5√7")).toEqual({ correct: false, reason: "form" });
    expect(checkExact(fractionSpec(6, 8), "3/4").correct).toBe(true);
    expect(checkExact(fractionSpec(6, 8), "6/8")).toEqual({ correct: false, reason: "form" });
  });

  it("writes fractions and powers", () => {
    expect(reduce(6, -8)).toEqual([-3, 4]);
    expect(() => reduce(1, 0)).toThrow();
    expect(fracLatex(6, 8)).toBe("\\frac{3}{4}");
    expect(fracLatex(-2, 4)).toBe("-\\frac{1}{2}");
    expect(fracLatex(8, 4)).toBe("2");
    expect(fracValue(-2, 4)).toBe("-1/2");
    expect(fracValue(0, 3)).toBe("0");
    expect(powerLatex(8, 2, 3)).toBe("8^{\\frac{2}{3}}");
    expect(powerLatex(2, -3)).toBe("2^{-3}");
  });
});
