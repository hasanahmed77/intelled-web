import { describe, expect, it } from "vitest";
import { expandedLatex, factorise, gcd, hcfOf, indexLatex, lcm, lcmOf, primesOf, valueOf } from "./number";

describe("number helpers", () => {
  it("factorises and multiplies back", () => {
    expect(factorise(360)).toEqual({ 2: 3, 3: 2, 5: 1 });
    expect(valueOf({ 2: 3, 3: 2, 5: 1 })).toBe(360);
    expect(valueOf({})).toBe(1);
    expect(primesOf({ 7: 1, 2: 2, 5: 0 })).toEqual([2, 7]);
  });

  it("HCF takes the lower power of shared primes, LCM the higher power of all", () => {
    const a = factorise(24); // 2^3 × 3
    const b = factorise(90); // 2 × 3^2 × 5
    expect(hcfOf(a, b)).toEqual({ 2: 1, 3: 1 });
    expect(lcmOf(a, b)).toEqual({ 2: 3, 3: 2, 5: 1 });
    expect(valueOf(hcfOf(a, b))).toBe(gcd(24, 90));
    expect(valueOf(lcmOf(a, b))).toBe(lcm(24, 90));
  });

  it("writes index form and every prime", () => {
    expect(indexLatex({ 2: 3, 3: 1 })).toBe("2^{3} \\times 3");
    expect(indexLatex({})).toBe("1");
    expect(expandedLatex({ 2: 2, 3: 1 })).toBe("2 \\times 2 \\times 3");
  });
});
