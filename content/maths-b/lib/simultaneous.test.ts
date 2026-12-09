import { describe, expect, it } from "vitest";
import { curveLatex, lineLatex, lineThrough, onCurve, substituted } from "./simultaneous";

describe("simultaneous helpers", () => {
  it("finds the line through two points", () => {
    expect(lineThrough([2, 4], [3, 7])).toEqual([3, -1, 2]);
    expect(lineLatex([3, -1, 2])).toBe("3x - y = 2");
    expect(lineLatex([1, 4, -17])).toBe("x + 4y = -17");
  });

  it("substitutes a line into each kind of curve", () => {
    // y = x² − 2x + 4 and 3x − y = 2 meet at x = 2, 3
    expect(substituted({ kind: "parabola", p: -2, q: 4 }, [3, -1, 2])).toEqual([1, -5, 6]);
    // x² + y² = 85 and x + 4y = −17 meet at x = −9, 7
    expect(substituted({ kind: "circle", R: 85 }, [1, 4, -17])).toEqual([1, 2, -63]);
    // xy = 24 and 4x + y = 20 meet at x = 2, 3
    expect(substituted({ kind: "hyperbola", k: 24 }, [4, 1, 20])).toEqual([1, -5, 6]);
    // 2x² − y² = −9 and 3x − 2y = 0 meet at x = ±6
    expect(substituted({ kind: "difference", A: 2, K: -9 }, [3, -2, 0])).toEqual([1, 0, -36]);
  });

  it("writes curves and tests points", () => {
    expect(curveLatex({ kind: "parabola", p: -1, q: 0 })).toBe("y = x^{2} - x");
    expect(curveLatex({ kind: "difference", A: 1, K: 5 })).toBe("x^{2} - y^{2} = 5");
    expect(onCurve({ kind: "circle", R: 25 }, [3, -4])).toBe(true);
    expect(onCurve({ kind: "hyperbola", k: 6 }, [2, 4])).toBe(false);
  });
});
