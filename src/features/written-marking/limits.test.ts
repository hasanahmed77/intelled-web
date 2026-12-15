import { describe, expect, it, vi } from "vitest";
import { callLimits, globalBudget, SECOND_OPINION_LIMITS } from "@/features/written-marking/limits";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/supabase/admin", () => ({ createSupabaseAdminClient: () => ({}) }));

describe("second-opinion limits", () => {
  it("free students get far fewer calls than paid ones, and everyone shares a burst and a global limit", () => {
    const free = callLimits("u1", false);
    const paid = callLimits("u1", true);
    expect(free.map((l) => l.key)).toEqual(["written-ai-burst:u1", "written-ai:u1", "written-ai-global"]);
    expect(free[1].limit).toBe(SECOND_OPINION_LIMITS.freePerDay);
    expect(paid[1].limit).toBe(SECOND_OPINION_LIMITS.paidPerDay);
    expect(SECOND_OPINION_LIMITS.freePerDay).toBeLessThan(SECOND_OPINION_LIMITS.paidPerDay);
    expect(free[0]).toEqual({ key: "written-ai-burst:u1", limit: SECOND_OPINION_LIMITS.perTenMinutes, windowMs: 600_000 });
    expect(callLimits("u1", true, 10)[2]).toEqual({ key: "written-ai-global", limit: 10, windowMs: 86_400_000 });
  });

  it("reads the global budget from the environment, ignoring nonsense", () => {
    expect(globalBudget(undefined)).toBe(SECOND_OPINION_LIMITS.globalPerDay);
    expect(globalBudget(" ")).toBe(SECOND_OPINION_LIMITS.globalPerDay);
    expect(globalBudget("250")).toBe(250);
    expect(globalBudget("0")).toBe(0);
    expect(globalBudget("-5")).toBe(SECOND_OPINION_LIMITS.globalPerDay);
    expect(globalBudget("lots")).toBe(SECOND_OPINION_LIMITS.globalPerDay);
  });
});

describe("passesLimits", () => {
  it("passes only when every counter allows the call, stops at the first refusal, and fails closed", async () => {
    const { passesLimits } = await import("@/features/written-marking/server");
    const limits = callLimits("u1", false);
    const seen: string[] = [];
    await expect(passesLimits(limits, async (l) => (seen.push(l.key), true))).resolves.toBe(true);
    expect(seen).toHaveLength(3);

    const refused: string[] = [];
    await expect(passesLimits(limits, async (l) => (refused.push(l.key), l.key !== "written-ai:u1"))).resolves.toBe(false);
    expect(refused).toEqual(["written-ai-burst:u1", "written-ai:u1"]);

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      passesLimits(limits, async () => {
        throw new Error("database down");
      })
    ).resolves.toBe(false);
    spy.mockRestore();
  });
});
