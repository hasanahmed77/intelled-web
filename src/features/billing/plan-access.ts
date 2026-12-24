/**
 * Who can practise what (E14, owner decision 2026-12-13): Easy sets are free for everyone
 * signed in; Medium and Hard sets need an active paid plan. Pure, so pages, actions and tests
 * share one rule.
 */
import type { Difficulty } from "@/features/content/template";

export const FREE_DIFFICULTIES: readonly Difficulty[] = ["easy"];

export const isFreeDifficulty = (difficulty: Difficulty) => FREE_DIFFICULTIES.includes(difficulty);

/** When a plan bought now ends, continuing from `from`; null for a plan that's paid once. */
export function planEnd(plan: { interval: string; duration_days: number }, from: Date): string | null {
  if (plan.interval === "once") return null;
  const end = new Date(from);
  end.setUTCDate(end.getUTCDate() + plan.duration_days);
  return end.toISOString();
}

/** An active plan other than Free that has no end date or whose period hasn't ended. */
export function hasPaidPlan(subscription: { plan_id: string; status: string; period_end: string | null } | null, now = Date.now()): boolean {
  if (!subscription || subscription.plan_id === "free" || subscription.status !== "active") return false;
  return !subscription.period_end || new Date(subscription.period_end).getTime() > now;
}

/**
 * The curated paid plans. AI practice was removed, so the AI-only and hybrid plans are retired;
 * since 2026-12-15 only Essential is sold (Focus and Scholar gave the same access). Retired plans
 * stay valid for anyone on one until their period ends.
 */
export const PAID_PLAN_IDS = ["curated_essential", "curated_focus", "curated_scholar"] as const;

/** The one paid plan on sale: Full access, paid once and kept for good (owner decision 2026-12-25). */
export const PLANS_ON_SALE = ["curated_essential"] as const;
