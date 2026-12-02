import "server-only";

import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import type { BillingPlanId, UsageCounter, UserSubscription } from "@/features/billing/types";

// Helpers shared by plans, subscriptions and credits. Not for use outside billing.

export const PLAN_SELECT =
  "id, name, interval, price_bdt, duration_days, free_static_problem_sets_lifetime_limit, free_ai_problem_sets_lifetime_limit, static_problem_sets_per_period, ai_problem_sets_per_period, lifetime_worksheet_limit, active";

export function isBillingSchemaUnavailable(message: string | undefined) {
  if (!message) {
    return false;
  }

  const normalized = message.toLowerCase();
  return (
    normalized.includes("schema cache") ||
    normalized.includes("could not find the table") ||
    normalized.includes("could not find the function") ||
    normalized.includes("does not exist")
  );
}

export function billingSetupError() {
  return new Error(
    "Billing schema is not ready in Supabase yet. Apply the migrations in supabase/migrations, then wait a few seconds and refresh."
  );
}

export function buildOrderId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().replaceAll("-", "").toUpperCase()}`;
}

export function isDummyBillingEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DUMMY_BILLING === "true";
}

export async function ensureBillingRows(userId: string) {
  const supabase = createSupabaseAdminClient();

  const [
    { data: subscription, error: subscriptionReadError },
    { data: usage, error: usageReadError }
  ] = await Promise.all([
    supabase
      .from("user_subscriptions")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("usage_counters")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
  ]);

  if (subscriptionReadError) {
    if (isBillingSchemaUnavailable(subscriptionReadError.message)) {
      throw billingSetupError();
    }
    throw new Error(subscriptionReadError.message);
  }

  if (usageReadError) {
    if (isBillingSchemaUnavailable(usageReadError.message)) {
      throw billingSetupError();
    }
    throw new Error(usageReadError.message);
  }

  if (!subscription) {
    const { error } = await supabase.from("user_subscriptions").insert({
      user_id: userId,
      plan_id: "free",
      status: "active",
      cancel_at_period_end: false,
      auto_renew: false,
      provider: "internal"
    });

    if (error && !error.message.toLowerCase().includes("duplicate")) {
      throw new Error(error.message);
    }
  }

  if (!usage) {
    const { error } = await supabase.from("usage_counters").insert({
      user_id: userId,
      free_worksheets_used_lifetime: 0,
      free_static_problem_sets_used_lifetime: 0,
      free_ai_problem_sets_used_lifetime: 0,
      period_static_problem_sets_used: 0,
      period_ai_problem_sets_used: 0,
      period_anchor: null
    });

    if (error && !error.message.toLowerCase().includes("duplicate")) {
      throw new Error(error.message);
    }
  }
}

export async function logSubscriptionEvent(userId: string, planId: BillingPlanId, eventType: string, metadata: Record<string, unknown> = {}) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("subscription_events").insert({
    user_id: userId,
    plan_id: planId,
    event_type: eventType,
    metadata
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function refreshSubscriptionStateDirect(userId: string) {
  const supabase = createSupabaseAdminClient();
  await ensureBillingRows(userId);

  const [{ data: subscription, error: subscriptionError }, { data: usage, error: usageError }] =
    await Promise.all([
      supabase
        .from("user_subscriptions")
        .select(
          "user_id, plan_id, status, period_start, period_end, cancel_at_period_end, auto_renew, provider"
        )
        .eq("user_id", userId)
        .single(),
      supabase
        .from("usage_counters")
        .select(
          "user_id, free_worksheets_used_lifetime, free_static_problem_sets_used_lifetime, free_ai_problem_sets_used_lifetime, period_static_problem_sets_used, period_ai_problem_sets_used, period_anchor"
        )
        .eq("user_id", userId)
        .single()
    ]);

  if (subscriptionError) {
    throw new Error(subscriptionError.message);
  }

  if (usageError) {
    throw new Error(usageError.message);
  }

  const currentSubscription = subscription as UserSubscription;
  const currentUsage = usage as UsageCounter;

  if (
    currentSubscription.plan_id === "free" ||
    !currentSubscription.period_end ||
    new Date(currentSubscription.period_end).getTime() > Date.now()
  ) {
    return { subscription: currentSubscription, usage: currentUsage };
  }

  const { data: plan, error: planError } = await supabase
    .from("billing_plans")
    .select(PLAN_SELECT)
    .eq("id", currentSubscription.plan_id)
    .single();

  if (planError || !plan || !plan.active) {
    const { error } = await supabase
      .from("user_subscriptions")
      .update({
        plan_id: "free",
        status: "expired",
        period_start: null,
        period_end: null,
        cancel_at_period_end: false,
        auto_renew: false,
        provider: "internal"
      })
      .eq("user_id", userId);

    if (error) {
      throw new Error(error.message);
    }

    await logSubscriptionEvent(userId, "free", "downgraded_invalid_plan");

    return {
      subscription: {
        ...currentSubscription,
        plan_id: "free",
        status: "expired",
        period_start: null,
        period_end: null,
        cancel_at_period_end: false,
        auto_renew: false,
        provider: "internal"
      },
      usage: currentUsage
    };
  }

  if (
    currentSubscription.auto_renew &&
    !currentSubscription.cancel_at_period_end &&
    currentSubscription.provider === "dummy"
  ) {
    const renewalStart = new Date(currentSubscription.period_end);
    const renewalEnd = new Date(renewalStart);
    renewalEnd.setUTCDate(renewalEnd.getUTCDate() + plan.duration_days);
    const renewalOrderId = buildOrderId("DUMMYRENEW");

    const paymentResult = await supabase.from("payment_transactions").insert({
      user_id: userId,
      plan_id: plan.id,
      order_id: renewalOrderId,
      provider: "dummy",
      provider_txn_id: renewalOrderId,
      amount_bdt: plan.price_bdt,
      currency: "BDT",
      status: "paid",
      paid_at: new Date().toISOString(),
      raw_payload: { kind: "dummy_renewal" }
    });

    if (paymentResult.error) {
      throw new Error(paymentResult.error.message);
    }

    const updateSubResult = await supabase
      .from("user_subscriptions")
      .update({
        status: "active",
        period_start: renewalStart.toISOString(),
        period_end: renewalEnd.toISOString()
      })
      .eq("user_id", userId);

    if (updateSubResult.error) {
      throw new Error(updateSubResult.error.message);
    }

    const updateUsageResult = await supabase
      .from("usage_counters")
      .update({
        period_anchor: renewalStart.toISOString(),
        period_static_problem_sets_used: 0,
        period_ai_problem_sets_used: 0
      })
      .eq("user_id", userId);

    if (updateUsageResult.error) {
      throw new Error(updateUsageResult.error.message);
    }

    await logSubscriptionEvent(userId, plan.id as BillingPlanId, "renewed", {
      provider: "dummy",
      orderId: renewalOrderId
    });

    return {
      subscription: {
        ...currentSubscription,
        status: "active",
        period_start: renewalStart.toISOString(),
        period_end: renewalEnd.toISOString()
      },
      usage: {
        ...currentUsage,
        period_anchor: renewalStart.toISOString(),
        period_static_problem_sets_used: 0,
        period_ai_problem_sets_used: 0
      }
    };
  }

  const downgradeResult = await supabase
    .from("user_subscriptions")
    .update({
      plan_id: "free",
      status: currentSubscription.cancel_at_period_end ? "canceled" : "expired",
      period_start: null,
      period_end: null,
      cancel_at_period_end: false,
      auto_renew: false,
      provider: "internal"
    })
    .eq("user_id", userId);

  if (downgradeResult.error) {
    throw new Error(downgradeResult.error.message);
  }

  await logSubscriptionEvent(
    userId,
    "free",
    currentSubscription.cancel_at_period_end
      ? "downgraded_after_cancel"
      : "downgraded_after_expiry"
  );

  return {
    subscription: {
      ...currentSubscription,
      plan_id: "free",
      status: currentSubscription.cancel_at_period_end ? "canceled" : "expired",
      period_start: null,
      period_end: null,
      cancel_at_period_end: false,
      auto_renew: false,
      provider: "internal"
    },
    usage: currentUsage
  };
}

