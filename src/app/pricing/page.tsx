import Link from "next/link";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { getUser } from "@/features/auth/server";
import { isManualBillingEnabled } from "@/features/billing/config";
import {
  getCurrentSubscription,
  listActivePlans,
} from "@/features/billing/data";
import { canPractisePaidSets } from "@/features/billing/access";
import { paymentQr } from "@/features/billing/payment-qr";
import type { BillingPlanId } from "@/features/billing/types";

type Tier = {
  id: Exclude<BillingPlanId, "free">;
  name: string;
  family: string;
  cadence: string;
  primaryAllowance: string;
  secondaryAllowance: string;
  description: string;
  badge: string | null;
  highlighted: boolean;
  features: string[];
};

/** The one paid plan on sale, paid once (owner decision 2026-12-25); its price comes from billing_plans. */
const tier: Tier = {
  id: "curated_essential",
  name: "Full access",
  family: "One payment",
  cadence: "paid once",
  primaryAllowance:
    "Easy, Medium and Hard sets in every maths topic",
  secondaryAllowance: "Guided mode from Easy to Hard, with instant marking",
  description: "Pay once and keep it. No monthly fee.",
  badge: null,
  highlighted: true,
  features: [
    "33,000 questions across 120 topics",
    "Mathematics B, Further Pure Mathematics and A Level Mathematics, all included",
    "Guided mode picks your next set and moves you up",
    "Marks for your working, with a note on every mistake",
  ],
};

const FREE_FEATURES = [
  "Every Easy set in every topic",
  "Instant marking with worked explanations",
  "XP, streaks and badges",
];

const PLAN_DISPLAY_NAME: Partial<Record<BillingPlanId, string>> = {
  free: "FREE",
  curated_essential: "FULL ACCESS",
  curated_focus: "FOCUS",
  curated_scholar: "SCHOLAR",
  ai_spark: "AI SPARK",
  ai_flow: "AI FLOW",
  ai_master: "AI MASTER",
  hybrid_plus: "PLUS",
  hybrid_pro: "PRO",
  hybrid_elite: "ELITE",
};

function getPlanDisplayName(
  planId: BillingPlanId,
  fallbackName?: string | null,
) {
  return PLAN_DISPLAY_NAME[planId] ?? fallbackName?.toUpperCase() ?? "PLAN";
}

export default async function PricingPage() {
  const user = await getUser();
  const paymentsEnabled = isManualBillingEnabled();
  const plans = await listActivePlans().catch((error) => {
    console.error("pricing: couldn't load plans", error);
    return [];
  });
  const billing = user
    ? await getCurrentSubscription(user.id).catch(() => ({
        subscription: null,
        usage: null,
      }))
    : { subscription: null, usage: null };

  const currentPlanId = (billing.subscription?.plan_id ??
    "free") as BillingPlanId;
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const currentPlan =
    planById.get(currentPlanId) ?? planById.get("free") ?? null;

  const paid = user ? await canPractisePaidSets(user) : false;
  const plan = planById.get(tier.id);
  // the QR is offered only when there is one for this exact price
  const hasQr = Boolean(plan && paymentQr(plan.price_bdt));
  const isCurrent = currentPlanId === tier.id;

  return (
    <ViewportSection center>
      <div className="w-full space-y-12">
        <div className="space-y-4 text-center">
          <h1 className="text-4xl font-semibold">
            All of maths. One payment.
          </h1>
          <p className="mx-auto max-w-3xl text-muted">
            Easy sets are free in every topic. Pay once for Medium and Hard sets
            and Guided mode.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-6">
            <p className="text-sm text-muted">Current plan</p>
            <p className="mt-3 text-2xl font-semibold uppercase">
              {getPlanDisplayName(currentPlanId, currentPlan?.name)}
            </p>
          </div>
          <div className="card p-6" data-testid="plan-access">
            <p className="text-sm text-muted">What you can practise</p>
            <p className="mt-3 text-2xl font-semibold">
              {paid ? "Every set, and Guided mode" : "Every Easy set"}
            </p>
            {paid ? null : (
              <p className="mt-1 text-sm text-muted">
                Medium and Hard sets and Guided mode come with full access.
              </p>
            )}
          </div>
        </div>

        <section className="grid gap-6 md:mx-auto md:max-w-4xl md:grid-cols-2">
          <div className="card flex flex-col gap-6 p-6" data-testid="plan-free">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                Free
              </p>
              <h2 className="mt-2 text-2xl font-semibold uppercase">Free</h2>
              <p className="mt-2 text-muted">Start practising straight away.</p>
            </div>
            <p className="text-3xl font-semibold">
              ৳0
            </p>
            <ul className="space-y-2 text-sm text-muted">
              {FREE_FEATURES.map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>
          </div>
          <div
            data-testid="plan-paid"
            className={`card relative flex flex-col gap-6 border-accent p-6 shadow-[0_0_40px_rgba(255,214,10,0.18)] ${
              isCurrent ? "ring-1 ring-accent/70" : ""
            }`}
          >
            {tier.badge ? (
              <span className="absolute -top-3 right-4 rounded-full bg-accent px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-950">
                {tier.badge}
              </span>
            ) : null}

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent/80">
                {tier.family}
              </p>
              <h2 className="mt-2 text-2xl font-semibold uppercase">
                {tier.name}
              </h2>
              <p className="mt-2 text-muted">{tier.description}</p>
            </div>

            <div>
              <p className="text-3xl font-semibold">
                ৳{plan?.price_bdt ?? 0}{" "}
                <span className="text-base font-normal text-muted">
                  {tier.cadence}
                </span>
              </p>
              <div className="mt-3 space-y-1 text-sm text-zinc-300">
                <p>{tier.primaryAllowance}</p>
                <p>{tier.secondaryAllowance}</p>
              </div>
            </div>

            <ul className="space-y-2 text-sm text-muted">
              {tier.features.map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>

            {paymentsEnabled ? (
              user ? (
                isCurrent ? (
                  <button
                    type="button"
                    className="button mt-auto cursor-default opacity-80"
                    disabled
                  >
                    Current plan
                  </button>
                ) : (
                  <div className="mt-auto space-y-3">
                    <Link
                      href={`/billing/manual?planId=${tier.id}`}
                      className="button button-primary w-full"
                    >
                      {hasQr ? "Pay with Bangla QR" : "Pay with bKash"}
                    </Link>
                    <p className="text-center text-xs text-muted">
                      {hasQr ? "Use bKash or your bank app. " : ""}Full access starts once we approve the payment.
                    </p>
                  </div>
                )
              ) : (
                <Link
                  href={`/auth/sign-in?redirect=${encodeURIComponent(`/billing/manual?planId=${tier.id}`)}`}
                  className="mt-auto inline-flex items-center justify-center rounded-full border border-transparent bg-accent px-5 py-2.5 text-sm font-medium text-ink-950"
                >
                  Sign in to pay
                </Link>
              )
            ) : (
              <div className="mt-auto space-y-3">
                <button
                  type="button"
                  className="button w-full cursor-not-allowed border-ink-700/60 bg-ink-900/80 text-zinc-400 opacity-80"
                  disabled
                >
                  Payments temporarily unavailable
                </button>
                <p className="text-center text-xs text-muted">
                  Plan checkout is currently disabled.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </ViewportSection>
  );
}
