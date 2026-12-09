import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { between, flip, integersBetween, lineInequality, meet, oneSided, oneSidedLatex } from "./inequalities";

describe("inequality helpers", () => {
  it("writes one-sided and double inequalities", () => {
    expect(oneSided("x", "<", 5, 2).value).toBe("x < 5/2");
    expect(oneSidedLatex("x", ">=", -6, 3)).toBe("x \\geqslant -2");
    expect(flip("<=")).toBe(">=");
    expect(between("x", -2, true, 3, false).latex).toBe("-2 \\leqslant x < 3");
    expect(integersBetween(-2, false, 3, true)).toEqual([-1, 0, 1, 2, 3]);
    expect(integersBetween(-1.5, true, 1.5, true)).toEqual([-1, 0, 1]);
  });

  it("writes the inequality for the side of a line containing a point", () => {
    const vertical = lineInequality([1, 0, 4], [1, 1]);
    expect(vertical.latex).toBe("x \\leqslant 4");
    const slope = lineInequality([2, -1, -3], [0, 0]); // 2x − y = −3, i.e. y = 2x + 3; (0,0) is below
    expect(slope.latex).toBe("y \\leqslant 2x + 3");
    const general = lineInequality([2, 3, 12], [0, 0]);
    expect(general.latex).toBe("2x + 3y \\leqslant 12");
    const above = lineInequality([1, 1, 2], [3, 3]);
    expect(above.latex).toBe("y \\geqslant -x + 2");
    for (const l of [vertical, slope, general, above]) expect(checkAnswer(l.spec, l.value).correct).toBe(true);
    expect(checkAnswer(slope.spec, "y - 2x <= 3").correct).toBe(true);
    expect(checkAnswer(slope.spec, "y >= 2x + 3").correct).toBe(false);
    expect(() => lineInequality([1, 0, 4], [4, 0])).toThrow();
  });

  it("finds where lines meet", () => {
    expect(meet([1, 0, 4], [1, -1, 1])).toEqual([4, 3]);
    expect(meet([1, 1, 2], [2, 2, 5])).toBeNull();
  });
});
