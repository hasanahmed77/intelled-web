import { describe, expect, it } from "vitest";
import { UPPER, clearSf, invPhi, phi, quartiles } from "./stats";

describe("S1 statistics helpers", () => {
  it("matches the Normal table", () => {
    expect(phi(0)).toBeCloseTo(0.5, 10);
    expect(phi(1.25)).toBeCloseTo(0.8944, 4);
    expect(phi(2.5)).toBeCloseTo(0.9938, 4);
    expect(phi(-1)).toBeCloseTo(0.1587, 4);
    for (const [p, z] of UPPER) { expect(1 - phi(z)).toBeCloseTo(p, 4); expect(invPhi(1 - p)).toBeCloseTo(z, 3); }
  });
  it("finds quartiles by the S1 rule", () => {
    expect(quartiles([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])).toEqual([3, 6, 9]);
    expect(quartiles([1, 2, 3, 4, 5, 6, 7, 8])).toEqual([2.5, 4.5, 6.5]);
  });
  it("spots values near a rounding edge", () => {
    expect(clearSf(1.235, 3)).toBe(false);
    expect(clearSf(1.232, 3)).toBe(true);
  });
});
