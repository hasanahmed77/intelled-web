import { describe, expect, it } from "vitest";
import { cg4, cg5, cg5Valid } from "./coordinates";

describe("coordinate geometry", () => {
  it("perpendicular through a ratio point, then where it meets the x-axis", () => {
    const c = cg4.build({ x1: -1, y1: 1, a: 2, b: -1, s: 7, m: 4, n: 3, px: 0, py: 0 }, "hard");
    const exp = c.parts[1].explanation;
    expect(exp).toContain("D = (\\frac{17}{2}, 0)");
    expect(exp).toContain("CD = \\frac{3\\sqrt{5}}{2}");
  });
  it("a point from an area keeps only the positive root", () => {
    const v = { x1: 0, y1: 5, u: 3, w: 2, tr: 0, sg: 1, k: 1, m: -3, c: -5, t1: 6, t2: 0 };
    expect(cg5Valid(v)).toBe(true);
    const c = cg5.build(v, "hard");
    expect(c.stem).toContain("is \\(48\\)");
  });
});
