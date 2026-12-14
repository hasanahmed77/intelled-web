import { describe, expect, it } from "vitest";
import { intFormL, lineL } from "./tangents";
import { Q } from "./rational";

describe("line forms", () => {
  it("writes y = mx + c", () => {
    expect(lineL(Q(3), Q(-4))).toBe("y = 3x - 4");
    expect(lineL(Q(-1, 2), Q(13, 2))).toBe("y = -\\frac{1}{2}x + \\frac{13}{2}");
    expect(lineL(Q(0), Q(-5))).toBe("y = -5");
  });
  it("writes ax + by + c = 0 with whole numbers", () => {
    expect(intFormL(Q(-4, 5), Q(33, 10))).toBe("8x + 10y - 33 = 0");
    expect(intFormL(Q(24), Q(8))).toBe("24x - y + 8 = 0");
  });
});
