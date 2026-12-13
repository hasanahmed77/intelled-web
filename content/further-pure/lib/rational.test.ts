import { describe, expect, it } from "vitest";
import { add, div, integerQuadratic, mul, pow, Q, sub, text } from "./rational";

describe("rational", () => {
  it("does exact arithmetic in lowest terms", () => {
    expect(add(Q(1, 2), Q(1, 3))).toEqual([5, 6]);
    expect(sub(Q(1, 2), Q(1, 2))[0]).toBe(0);
    expect(mul(Q(2, 3), Q(3, 4))).toEqual([1, 2]);
    expect(div(Q(1, 2), Q(-1, 4))).toEqual([-2, 1]);
    expect(pow(Q(-3, 2), 3)).toEqual([-27, 8]);
    expect(text(Q(6, 4))).toBe("3/2");
  });
  it("scales x² − Sx + P = 0 to integer coefficients", () => {
    expect(integerQuadratic(Q(-99, 32), Q(-1, 2))).toEqual([32, 99, -16]);
    expect(integerQuadratic(Q(4), Q(6))).toEqual([1, -4, 6]);
  });
});
