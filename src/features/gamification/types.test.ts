import { afterEach, describe, expect, it, vi } from "vitest";
import { getCurrentWeekChallenge, getLevelInfo, LEVELS, WEEKLY_CHALLENGES } from "@/features/gamification/types";

describe("getLevelInfo", () => {
  it("starts at level 1 with 0 XP", () => {
    const info = getLevelInfo(0);
    expect(info.current.level).toBe(1);
    expect(info.next?.level).toBe(2);
    expect(info.progressPct).toBe(0);
  });

  it("moves up exactly at a level's minimum XP", () => {
    expect(getLevelInfo(99).current.level).toBe(1);
    expect(getLevelInfo(100).current.level).toBe(2);
  });

  it("reports progress within a level", () => {
    // Level 2 spans 100–249 (150 XP).
    expect(getLevelInfo(175).progressPct).toBe(50);
  });

  it("caps at the top level with 100% progress", () => {
    const top = LEVELS[LEVELS.length - 1];
    const info = getLevelInfo(top.minXp + 10_000);
    expect(info.current.level).toBe(top.level);
    expect(info.next).toBeNull();
    expect(info.progressPct).toBe(100);
  });

  it("has contiguous level ranges", () => {
    for (let i = 1; i < LEVELS.length; i += 1) {
      expect(LEVELS[i].minXp).toBe((LEVELS[i - 1].maxXp ?? -1) + 1);
    }
  });
});

describe("getCurrentWeekChallenge", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("picks challenge 0 for the reference week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-03T12:00:00Z"));
    expect(getCurrentWeekChallenge().index).toBe(0);
  });

  it("is the same all week and changes on Monday", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T00:00:00Z")); // Monday
    const monday = getCurrentWeekChallenge();
    vi.setSystemTime(new Date("2026-12-06T23:59:00Z")); // Sunday
    expect(getCurrentWeekChallenge()).toBe(monday);
    vi.setSystemTime(new Date("2026-12-07T00:00:00Z")); // next Monday
    expect(getCurrentWeekChallenge().index).toBe((monday.index + 1) % WEEKLY_CHALLENGES.length);
  });
});
