import { describe, expect, it } from "vitest";
import { angleIn, quadL, radL, ratioValue, surd, tidyT } from "./trig-identities";

describe("trig identities helpers", () => {
  it("signs by quadrant", () => {
    expect(angleIn(30, 1)).toBe(150);
    expect(ratioValue("cos", 30, 1).t).toBe("-sqrt(3)/2");
    expect(ratioValue("tan", 45, 2).t).toBe("1");
    expect(ratioValue("sin", 60, 3).l).toBe("-\\frac{\\sqrt{3}}{2}");
  });
  it("radians", () => {
    expect(radL(150)).toBe("\\frac{5\\pi}{6}");
    expect(radL(180)).toBe("\\pi");
  });
  it("surds and quadratics", () => {
    expect(surd(8)).toMatchObject({ k: 2, m: 2, l: "2\\sqrt{2}" });
    expect(surd(64)).toMatchObject({ k: 8, m: 1, l: "8" });
    expect(quadL(4, -1, 0, "x", "x^{2}")).toBe("4x^{2} - x");
    expect(quadL(0, -3, 2, "x", "x^{2}")).toBe("-3x + 2");
    expect(tidyT("4*x^2 + (-15)*x + (9) = 0")).toBe("4*x^2 - 15*x + 9 = 0");
  });
});
