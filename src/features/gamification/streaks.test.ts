import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateStreakStats } from "@/features/gamification/streaks";

describe("calculateStreakStats", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns zeros when there are no attempts", () => {
    expect(calculateStreakStats([], "UTC")).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null
    });
  });

  it("counts several attempts on one day as one day", () => {
    const stats = calculateStreakStats(
      ["2026-12-02T01:00:00Z", "2026-12-02T09:00:00Z"],
      "UTC"
    );
    expect(stats.currentStreak).toBe(1);
    expect(stats.longestStreak).toBe(1);
  });

  it("counts consecutive days ending today", () => {
    const stats = calculateStreakStats(
      ["2026-11-30T12:00:00Z", "2026-12-01T12:00:00Z", "2026-12-02T08:00:00Z"],
      "UTC"
    );
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
    expect(stats.lastActivityDate).toBe("2026-12-02");
  });

  it("keeps the streak alive if the last activity was yesterday", () => {
    const stats = calculateStreakStats(["2026-11-30T12:00:00Z", "2026-12-01T12:00:00Z"], "UTC");
    expect(stats.currentStreak).toBe(2);
  });

  it("drops the current streak after a missed day but keeps the longest", () => {
    const stats = calculateStreakStats(
      ["2026-11-20T12:00:00Z", "2026-11-21T12:00:00Z", "2026-11-22T12:00:00Z", "2026-11-29T12:00:00Z"],
      "UTC"
    );
    expect(stats.currentStreak).toBe(0);
    expect(stats.longestStreak).toBe(3);
  });

  it("uses the given time zone to decide the calendar day", () => {
    // 20:00 UTC on 1 Dec is 02:00 on 2 Dec in Dhaka (UTC+6).
    const stats = calculateStreakStats(["2026-12-01T20:00:00Z"], "Asia/Dhaka");
    expect(stats.lastActivityDate).toBe("2026-12-02");
  });

  it("accepts attempt rows and skips null dates", () => {
    const stats = calculateStreakStats(
      [{ created_at: "2026-12-02T08:00:00Z" }, { created_at: null }],
      "UTC"
    );
    expect(stats.currentStreak).toBe(1);
  });
});
