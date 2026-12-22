import { describe, expect, it } from "vitest";
import { discountedPrice, normalizeReferralCode } from "./referral-code";

describe("promoter codes", () => {
  it("reads a code however it's typed", () => {
    expect(normalizeReferralCode(" rafi20 ")).toBe("RAFI20");
    expect(normalizeReferralCode("rafi-20")).toBe("RAFI20");
  });

  it("refuses anything that can't be a code", () => {
    for (const bad of [null, undefined, "", "ab", "A".repeat(21), "RAFI;x=1", "<b>"]) expect(normalizeReferralCode(bad)).toBeNull();
  });

  it("takes the discount off, never below ৳1", () => {
    expect(discountedPrice(299, 50)).toBe(249);
    expect(discountedPrice(40, 50)).toBe(1);
    expect(discountedPrice(299, -10)).toBe(299);
  });
});
