import { describe, expect, it } from "vitest";
import { hasPaidPlan, isFreeDifficulty } from "./plan-access";

const now = Date.parse("2026-12-13T12:00:00Z");

describe("practice access", () => {
  it("makes only Easy free", () => {
    expect(isFreeDifficulty("easy")).toBe(true);
    expect(isFreeDifficulty("medium")).toBe(false);
    expect(isFreeDifficulty("hard")).toBe(false);
  });

  it("counts an active paid plan whose period hasn't ended", () => {
    expect(hasPaidPlan({ plan_id: "curated_focus", status: "active", period_end: "2027-01-13T00:00:00Z" }, now)).toBe(true);
    expect(hasPaidPlan({ plan_id: "curated_focus", status: "active", period_end: null }, now)).toBe(true);
  });

  it("doesn't count Free, a lapsed plan or an ended period", () => {
    expect(hasPaidPlan(null, now)).toBe(false);
    expect(hasPaidPlan({ plan_id: "free", status: "active", period_end: null }, now)).toBe(false);
    expect(hasPaidPlan({ plan_id: "curated_essential", status: "expired", period_end: "2027-01-13T00:00:00Z" }, now)).toBe(false);
    expect(hasPaidPlan({ plan_id: "curated_essential", status: "canceled", period_end: "2027-01-13T00:00:00Z" }, now)).toBe(false);
    expect(hasPaidPlan({ plan_id: "curated_essential", status: "active", period_end: "2026-12-01T00:00:00Z" }, now)).toBe(false);
  });
});
