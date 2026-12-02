import "server-only";

import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import type { BillingPlanId } from "@/features/billing/types";
import { FALLBACK_SUBSCRIPTION, FALLBACK_USAGE } from "@/features/billing/fallbacks";
import {
  PLAN_SELECT,
  buildOrderId,
  ensureBillingRows,
  isBillingSchemaUnavailable,
  isDummyBillingEnabled,
  logSubscriptionEvent,
  refreshSubscriptionStateDirect
} from "@/features/billing/internal";

export async function getCurrentSubscription(userId: string) {
  try {
    return await refreshSubscriptionStateDirect(userId);
  } catch (error) {
    if (
      error instanceof Error &&
      isBillingSchemaUnavailable(error.message)
    ) {
      return {
        subscription: { ...FALLBACK_SUBSCRIPTION, user_id: userId },
        usage: { ...FALLBACK_USAGE, user_id: userId }
      };
    }

    throw error;
  }
}

export async function activateDummySubscription(
  userId: string,
  planId: Exclude<BillingPlanId, "free">
) {
  if (!isDummyBillingEnabled()) {
    throw new Error("Dummy billing is disabled in production.");
  }

  const supabase = createSupabaseAdminClient();

  await ensureBillingRows(userId);
  const current = await refreshSubscriptionStateDirect(userId);
  const { data: plan, error: planError } = await supabase
    .from("billing_plans")
    .select(PLAN_SELECT)
    .eq("id", planId)
    .eq("active", true)
    .single();

  if (planError || !plan) {
    throw new Error(planError?.message ?? "Selected plan is not available.");
  }

  const now = new Date();
  const currentPeriodEnd = current.subscription.period_end
    ? new Date(current.subscription.period_end)
    : null;
  const shouldExtend =
    current.subscription.plan_id === planId &&
    currentPeriodEnd !== null &&
    currentPeriodEnd.getTime() > now.getTime() &&
    !current.subscription.cancel_at_period_end;

  const periodStart = shouldExtend
    ? current.subscription.period_start ?? now.toISOString()
    : now.toISOString();
  const periodEndDate = shouldExtend ? new Date(currentPeriodEnd as Date) : new Date(now);
  periodEndDate.setUTCDate(periodEndDate.getUTCDate() + plan.duration_days);

  const orderId = buildOrderId("DUMMY");
  const paymentResult = await supabase.from("payment_transactions").insert({
    user_id: userId,
    plan_id: plan.id,
    order_id: orderId,
    provider: "dummy",
    provider_txn_id: orderId,
    amount_bdt: plan.price_bdt,
    currency: "BDT",
    status: "paid",
    paid_at: now.toISOString(),
    raw_payload: { kind: "dummy_purchase" }
  });

  if (paymentResult.error) {
    throw new Error(paymentResult.error.message);
  }

  const updateSubscriptionResult = await supabase
    .from("user_subscriptions")
    .update({
      plan_id: plan.id,
      status: "active",
      period_start: periodStart,
      period_end: periodEndDate.toISOString(),
      cancel_at_period_end: false,
      auto_renew: true,
      provider: "dummy"
    })
    .eq("user_id", userId);

  if (updateSubscriptionResult.error) {
    throw new Error(updateSubscriptionResult.error.message);
  }

  const updateUsageResult = await supabase
    .from("usage_counters")
      .update({
        period_anchor: periodStart,
        period_static_problem_sets_used: 0,
      period_ai_problem_sets_used: 0
    })
    .eq("user_id", userId);

  if (updateUsageResult.error) {
    throw new Error(updateUsageResult.error.message);
  }

  await logSubscriptionEvent(userId, plan.id as BillingPlanId, "activated", {
    provider: "dummy",
    orderId
  });

  return {
    ok: true,
    plan: plan.id,
    period_start: periodStart,
    period_end: periodEndDate.toISOString()
  };
}

export async function activateManualSubscription(
  userId: string,
  planId: Exclude<BillingPlanId, "free">,
  transactionId: string,
  metadata: Record<string, unknown> = {}
) {
  const supabase = createSupabaseAdminClient();

  await ensureBillingRows(userId);
  const current = await refreshSubscriptionStateDirect(userId);
  const { data: plan, error: planError } = await supabase
    .from("billing_plans")
    .select(PLAN_SELECT)
    .eq("id", planId)
    .eq("active", true)
    .single();

  if (planError || !plan) {
    throw new Error(planError?.message ?? "Selected plan is not available.");
  }

  const now = new Date();
  const currentPeriodEnd = current.subscription.period_end
    ? new Date(current.subscription.period_end)
    : null;
  const shouldExtend =
    current.subscription.plan_id === planId &&
    currentPeriodEnd !== null &&
    currentPeriodEnd.getTime() > now.getTime() &&
    !current.subscription.cancel_at_period_end;

  const periodStart = shouldExtend
    ? current.subscription.period_start ?? now.toISOString()
    : now.toISOString();
  const periodEndDate = shouldExtend ? new Date(currentPeriodEnd as Date) : new Date(now);
  periodEndDate.setUTCDate(periodEndDate.getUTCDate() + plan.duration_days);

  const orderId = buildOrderId("BKASH");
  const paymentResult = await supabase.from("payment_transactions").insert({
    user_id: userId,
    plan_id: plan.id,
    order_id: orderId,
    provider: "bkash_manual",
    provider_txn_id: transactionId,
    amount_bdt: plan.price_bdt,
    currency: "BDT",
    status: "paid",
    paid_at: now.toISOString(),
    raw_payload: { kind: "manual_bkash", ...metadata }
  });

  if (paymentResult.error) {
    throw new Error(paymentResult.error.message);
  }

  const updateSubscriptionResult = await supabase
    .from("user_subscriptions")
    .update({
      plan_id: plan.id,
      status: "active",
      period_start: periodStart,
      period_end: periodEndDate.toISOString(),
      cancel_at_period_end: false,
      auto_renew: false,
      provider: "bkash_manual"
    })
    .eq("user_id", userId);

  if (updateSubscriptionResult.error) {
    throw new Error(updateSubscriptionResult.error.message);
  }

  const updateUsageResult = await supabase
    .from("usage_counters")
    .update({
      period_anchor: periodStart,
      period_static_problem_sets_used: 0,
      period_ai_problem_sets_used: 0
    })
    .eq("user_id", userId);

  if (updateUsageResult.error) {
    throw new Error(updateUsageResult.error.message);
  }

  await logSubscriptionEvent(userId, plan.id as BillingPlanId, "activated", {
    provider: "bkash_manual",
    orderId,
    transactionId
  });

  return {
    ok: true,
    plan: plan.id,
    planName: plan.name,
    period_start: periodStart,
    period_end: periodEndDate.toISOString()
  };
}

export async function cancelCurrentSubscription(userId: string) {
  const supabase = createSupabaseAdminClient();

  await ensureBillingRows(userId);
  const current = await refreshSubscriptionStateDirect(userId);

  if (current.subscription.plan_id === "free") {
    throw new Error("No paid subscription to cancel.");
  }

  const { error } = await supabase
    .from("user_subscriptions")
    .update({
      cancel_at_period_end: true,
      auto_renew: false
    })
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  await logSubscriptionEvent(
    userId,
    current.subscription.plan_id as BillingPlanId,
    "cancel_scheduled"
  );

  return {
    ok: true,
    period_end: current.subscription.period_end
  };
}

