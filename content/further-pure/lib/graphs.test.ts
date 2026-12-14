import { describe, expect, it } from "vitest";
import { roots } from "./graphs";

describe("roots", () => {
  it("finds every sign change in the range", () => {
    const rs = roots((x) => x ** 3 - 4 * x - 1, [-3, 3]);
    expect(rs).toHaveLength(3);
    for (const r of rs) expect(Math.abs(r ** 3 - 4 * r - 1)).toBeLessThan(1e-9);
  });
  it("finds none when the curve misses the line", () => {
    expect(roots((x) => x * x + 1, [-3, 3])).toEqual([]);
  });
});
