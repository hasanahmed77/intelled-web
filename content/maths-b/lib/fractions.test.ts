import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { fractionValueSpec, gcd, improperLatex, lcm, mixedLatex, mixedValue, multiplier, percentSpec, ratioText, simplestSpec, simplifyRatio } from "./fractions";

describe("fractions helpers", () => {
  it("gcd and lcm", () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(7, 0)).toBe(7);
    expect(lcm(4, 6)).toBe(12);
  });

  it("mixed numbers", () => {
    expect(mixedValue(43, 15)).toBe("2 13/15");
    expect(mixedValue(86, 30)).toBe("2 13/15");
    expect(mixedValue(6, 3)).toBe("2");
    expect(mixedValue(2, 3)).toBe("2/3");
    expect(mixedLatex(43, 15)).toBe("2\\frac{13}{15}");
    expect(mixedLatex(-2, 3)).toBe("-\\frac{2}{3}");
    expect(mixedLatex(4, 2)).toBe("2");
    expect(improperLatex(17, 3)).toBe("\\frac{17}{3}");
    expect(improperLatex(5, 1)).toBe("5");
  });

  it("simplest-form answers take mixed or improper, not unsimplified", () => {
    const spec = simplestSpec(43, 15);
    expect(checkAnswer(spec, "2 13/15").correct).toBe(true);
    expect(checkAnswer(spec, "43/15").correct).toBe(true);
    expect(checkAnswer(spec, "86/30").correct).toBe(false);
    expect(checkAnswer(fractionValueSpec(86, 30), "86/30").correct).toBe(true);
    expect(fractionValueSpec(6, 3).value).toBe("2");
  });

  it("ratios", () => {
    expect(simplifyRatio([30, 5, 45])).toEqual([6, 1, 9]);
    expect(simplifyRatio([0, 0])).toEqual([0, 0]);
    expect(ratioText([3, 2, 1])).toBe("3 : 2 : 1");
  });

  it("percentages accept a % sign", () => {
    const spec = percentSpec(26);
    expect(checkAnswer(spec, "26").correct).toBe(true);
    expect(checkAnswer(spec, "26%").correct).toBe(true);
    expect(checkAnswer(percentSpec(18.857, { kind: "sf", sf: 3 }), "18.9%").correct).toBe(true);
    expect(multiplier(20)).toBe(1.2);
    expect(multiplier(-8)).toBe(0.92);
  });
});
