import { describe, expect, it } from "vitest";
import { DAILY_GOALS, dailyProgress, goalFor, goalJustMet, todayUtc } from "./daily-goal";

describe("daily goal", () => {
  it("offers four goals, Regular by default", () => {
    expect(DAILY_GOALS.map((g) => g.xp)).toEqual([15, 30, 50, 80]);
    expect(goalFor(50).label).toBe("Serious");
    expect(goalFor(999).label).toBe("Regular");
  });

  it("measures progress and caps the ring at full", () => {
    expect(dailyProgress(12, 30)).toEqual({ xp: 12, goal: 30, met: false, ratio: 0.4 });
    expect(dailyProgress(45, 30)).toMatchObject({ met: true, ratio: 1 });
    expect(dailyProgress(-3, 0)).toEqual({ xp: 0, goal: 30, met: false, ratio: 0 });
  });

  it("knows when an attempt met the goal", () => {
    expect(goalJustMet(20, 31, 30)).toBe(true);
    expect(goalJustMet(30, 45, 30)).toBe(false);
    expect(goalJustMet(5, 20, 30)).toBe(false);
  });

  it("counts days in UTC", () => {
    expect(todayUtc(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-20");
  });
});
