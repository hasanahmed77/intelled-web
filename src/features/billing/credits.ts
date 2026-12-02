import "server-only";

import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import { getCurrentSubscription } from "@/features/billing/subscriptions";
import {
  PLAN_SELECT,
  billingSetupError,
  refreshSubscriptionStateDirect
} from "@/features/billing/internal";

export async function consumeWorksheetCredit(
  userId: string,
  source: "static" | "ai"
) {
  const supabase = createSupabaseAdminClient();
  const current = await refreshSubscriptionStateDirect(userId);
  const { data: plan, error: planError } = await supabase
    .from("billing_plans")
    .select(PLAN_SELECT)
    .eq("id", current.subscription.plan_id)
    .single();

  if (planError || !plan) {
    throw new Error(planError?.message ?? billingSetupError().message);
  }

  if (current.subscription.plan_id === "free") {
    const lifetimeLimitForSource =
      source === "static"
        ? (plan.free_static_problem_sets_lifetime_limit ?? 0)
        : (plan.free_ai_problem_sets_lifetime_limit ?? 0);
    const usedLifetimeForSource =
      source === "static"
        ? current.usage.free_static_problem_sets_used_lifetime
        : current.usage.free_ai_problem_sets_used_lifetime;

    if (usedLifetimeForSource >= lifetimeLimitForSource) {
      return {
        ok: false,
        code: "FREE_LIMIT_REACHED",
        message:
          source === "static"
            ? "Your free curated practice limit has been reached. Upgrade to continue."
            : "Your free AI practice limit has been reached. Upgrade to continue."
      };
    }

    const { error } = await supabase
      .from("usage_counters")
      .update({
        free_worksheets_used_lifetime: current.usage.free_worksheets_used_lifetime + 1,
        ...(source === "static"
          ? {
              free_static_problem_sets_used_lifetime:
                current.usage.free_static_problem_sets_used_lifetime + 1
            }
          : {
              free_ai_problem_sets_used_lifetime:
                current.usage.free_ai_problem_sets_used_lifetime + 1
            })
      })
      .eq("user_id", userId);

    if (error) {
      throw new Error(error.message);
    }

    return {
      ok: true,
      plan: "free",
      remaining: Math.max(lifetimeLimitForSource - (usedLifetimeForSource + 1), 0)
    };
  }

  const shouldResetUsage =
    current.usage.period_anchor !== current.subscription.period_start;

  let staticUsed = current.usage.period_static_problem_sets_used;
  let aiUsed = current.usage.period_ai_problem_sets_used;
  if (shouldResetUsage) {
    const resetResult = await supabase
      .from("usage_counters")
      .update({
        period_anchor: current.subscription.period_start,
        period_static_problem_sets_used: 0,
        period_ai_problem_sets_used: 0
      })
      .eq("user_id", userId);

    if (resetResult.error) {
      throw new Error(resetResult.error.message);
    }

    staticUsed = 0;
    aiUsed = 0;
  }

  const limitForSource =
    source === "static"
      ? plan.static_problem_sets_per_period
      : plan.ai_problem_sets_per_period;
  const usedForSource = source === "static" ? staticUsed : aiUsed;

  if (
    limitForSource !== null &&
    usedForSource >= limitForSource
  ) {
    return {
      ok: false,
      code: "PLAN_LIMIT_REACHED",
      message:
        source === "static"
          ? "Your curated problem set limit is reached for the current billing period."
          : "Your AI problem set limit is reached for the current billing period."
    };
  }

  const updateResult = await supabase
    .from("usage_counters")
    .update({
      period_anchor: current.subscription.period_start,
      ...(source === "static"
        ? { period_static_problem_sets_used: staticUsed + 1 }
        : { period_ai_problem_sets_used: aiUsed + 1 })
    })
    .eq("user_id", userId);

  if (updateResult.error) {
    throw new Error(updateResult.error.message);
  }

    return {
      ok: true,
      plan: current.subscription.plan_id,
      remaining:
        limitForSource === null ? null : Math.max(limitForSource - (usedForSource + 1), 0)
    };
}

export async function refundWorksheetCredit(
  userId: string,
  source: "static" | "ai"
) {
  const supabase = createSupabaseAdminClient();
  const current = await getCurrentSubscription(userId);

  if (current.subscription.plan_id === "free") {
    const { error } = await supabase
      .from("usage_counters")
      .update({
        free_worksheets_used_lifetime: Math.max(current.usage.free_worksheets_used_lifetime - 1, 0),
        ...(source === "static"
          ? {
              free_static_problem_sets_used_lifetime: Math.max(
                current.usage.free_static_problem_sets_used_lifetime - 1,
                0
              )
            }
          : {
              free_ai_problem_sets_used_lifetime: Math.max(
                current.usage.free_ai_problem_sets_used_lifetime - 1,
                0
              )
            })
      })
      .eq("user_id", userId);

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { error } = await supabase
    .from("usage_counters")
    .update({
      ...(source === "static"
        ? {
            period_static_problem_sets_used: Math.max(
              current.usage.period_static_problem_sets_used - 1,
              0
            )
          }
        : {
            period_ai_problem_sets_used: Math.max(
              current.usage.period_ai_problem_sets_used - 1,
              0
            )
          })
    })
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
}
