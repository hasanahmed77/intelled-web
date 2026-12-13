import "server-only";

import { isAdminEmail, type SessionUser } from "@/features/auth/server";
import { getCurrentSubscription } from "@/features/billing/subscriptions";
import { hasPaidPlan } from "@/features/billing/plan-access";

export { FREE_DIFFICULTIES, hasPaidPlan, isFreeDifficulty } from "@/features/billing/plan-access";

/**
 * Whether this user can practise Medium and Hard sets: an active paid plan, or an admin.
 * Reads the subscription fresh every time (never cached), so an approval or expiry applies at once.
 * If the billing tables can't be read, the student keeps Easy and is told the paid sets are locked.
 */
export async function canPractisePaidSets(user: SessionUser): Promise<boolean> {
  if (isAdminEmail(user.email)) return true;
  try {
    const { subscription } = await getCurrentSubscription(user.id);
    return hasPaidPlan(subscription);
  } catch (error) {
    console.error("couldn't read the subscription for practice access", error);
    return false;
  }
}
