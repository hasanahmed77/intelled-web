/**
 * Who can practise what (E14, owner decision 2026-12-13): Easy sets are free for everyone
 * signed in; Medium and Hard sets need an active paid plan. Pure, so pages, actions and tests
 * share one rule.
 */
import type { Difficulty } from "@/features/content/template";

export const FREE_DIFFICULTIES: readonly Difficulty[] = ["easy"];

export const isFreeDifficulty = (difficulty: Difficulty) => FREE_DIFFICULTIES.includes(difficulty);

/** An active plan other than Free whose period hasn't ended. */
export function hasPaidPlan(subscription: { plan_id: string; status: string; period_end: string | null } | null, now = Date.now()): boolean {
  if (!subscription || subscription.plan_id === "free" || subscription.status !== "active") return false;
  return !subscription.period_end || new Date(subscription.period_end).getTime() > now;
}

/**
 * The paid plans on sale. AI practice was removed, so the AI-only and hybrid plans are retired
 * (inactive, kept for anyone still on one until their period ends).
 */
export const PAID_PLAN_IDS = ["curated_essential", "curated_focus", "curated_scholar"] as const;
