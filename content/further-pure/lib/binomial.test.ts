import { describe, expect, it } from "vitest";
import { binom, series } from "./binomial";

describe("binomial helpers", () => {
  it("gives generalised binomial coefficients", () => {
    expect(binom([1, 2], 2)).toEqual([-1, 8]);
    expect(binom([-2, 1], 3)).toEqual([-4, 1]);
  });
  it("expands (1 + kx)^n", () => {
    expect(series([-1, 3], [-9, 1], 2)).toEqual([[1, 1], [3, 1], [18, 1]]);
  });
});
