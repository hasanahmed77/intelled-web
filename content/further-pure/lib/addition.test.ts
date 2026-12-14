import { describe, expect, it } from "vitest";
import { ex, exAdd, exL, exMul, exT, exValue, tanExact, trigEx } from "./addition";
import { Q } from "./rational";

describe("exact values", () => {
  it("sin 75° = sin 45° cos 30° + cos 45° sin 30°", () => {
    const v = exAdd(exMul(trigEx("sin", 45), trigEx("cos", 30)), exMul(trigEx("cos", 45), trigEx("sin", 30)));
    expect(exValue(v)).toBeCloseTo(Math.sin((75 * Math.PI) / 180), 12);
    expect(exL(v)).toBe("\\frac{\\sqrt{2}}{4} + \\frac{\\sqrt{6}}{4}");
  });
  it("signs by quadrant", () => {
    expect(exValue(trigEx("cos", 120))).toBeCloseTo(-0.5, 12);
    expect(exValue(trigEx("sin", 270))).toBeCloseTo(-1, 12);
    expect(exValue(trigEx("sin", 360))).toBeCloseTo(0, 12);
  });
  it("text for marking", () => {
    expect(exT(ex(Q(-1), Q(0), Q(1, 2), Q(1, 6)))).toBe("1/6*pi - 1 + 1/2*sqrt(3)");
    expect(exValue(tanExact(15))).toBeCloseTo(Math.tan((15 * Math.PI) / 180), 12);
  });
});
