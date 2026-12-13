import Link from "next/link";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { getUser } from "@/features/auth/server";
import { isManualBillingEnabled } from "@/features/billing/config";
import { getCurrentSubscription, listActivePlans } from "@/features/billing/data";
import { canPractisePaidSets } from "@/features/billing/access";
import type { BillingPlanId } from "@/features/billing/types";

type Tier = {
  id: Exclude<BillingPlanId, "free">;
  name: string;
  family: "Curated";
  cadence: "/ month";
  primaryAllowance: string;
  secondaryAllowance: string;
  description: string;
  badge: string | null;
  highlighted: boolean;
  features: string[];
};

const tierGroups: {
  title: string;
  subtitle: string;
  tiers: Tier[];
}[] = [
  {
    title: "Curated Only",
    subtitle: "Built for O Level learners who want structured, syllabus-aligned practice for board exam preparation.",
    tiers: [
      {
        id: "curated_essential",
        name: "Essential",
        family: "Curated",
        cadence: "/ month",
        primaryAllowance: "Easy, Medium and Hard sets in every topic",
        secondaryAllowance: "Guided mode from Easy to Hard, with instant marking",
        description: "A focused monthly plan for consistent syllabus-based practice at the most accessible paid entry point.",
        badge: null,
        highlighted: false,
        features: [
          "Every Medium and Hard set in all 40 Maths B topics",
          "Guided mode picks your next set and moves you up",
          "A step up from the free Easy sets"
        ]
      },
      {
        id: "curated_focus",
        name: "Focus",
        family: "Curated",
        cadence: "/ month",
        primaryAllowance: "Easy, Medium and Hard sets in every topic",
        secondaryAllowance: "Guided mode from Easy to Hard, with instant marking",
        description: "A stronger curated plan for learners who want more volume, more revision, and noticeably better value than the entry tier.",
        badge: "Best For Revision",
        highlighted: false,
        features: [
          "Every Medium and Hard set in all 40 Maths B topics",
          "Guided mode picks your next set and moves you up",
          "Ideal during mocks, exam season or catch-up"
        ]
      },
      {
        id: "curated_scholar",
        name: "Scholar",
        family: "Curated",
        cadence: "/ month",
        primaryAllowance: "Easy, Medium and Hard sets in every topic",
        secondaryAllowance: "Guided mode from Easy to Hard, with instant marking",
        description: "Our highest curated tier for learners who want large-volume syllabus practice with no compromise on pace.",
        badge: null,
        highlighted: false,
        features: [
          "Every Medium and Hard set in all 40 Maths B topics",
          "Guided mode picks your next set and moves you up",
          "Best for high-frequency learners and academic centres"
        ]
      }
    ]
  }
];

const PLAN_DISPLAY_NAME: Partial<Record<BillingPlanId, string>> = {
  free: "FREE",
  curated_essential: "ESSENTIAL",
  curated_focus: "FOCUS",
  curated_scholar: "SCHOLAR",
  ai_spark: "AI SPARK",
  ai_flow: "AI FLOW",
  ai_master: "AI MASTER",
  hybrid_plus: "PLUS",
  hybrid_pro: "PRO",
  hybrid_elite: "ELITE"
};

function getPlanDisplayName(planId: BillingPlanId, fallbackName?: string | null) {
  return PLAN_DISPLAY_NAME[planId] ?? fallbackName?.toUpperCase() ?? "PLAN";
}

export default async function PricingPage() {
  const user = await getUser();
  const paymentsEnabled = isManualBillingEnabled();
  const plans = await listActivePlans().catch(() => []);
  const billing = user
    ? await getCurrentSubscription(user.id).catch(() => ({ subscription: null, usage: null }))
    : { subscription: null, usage: null };

  const currentPlanId = (billing.subscription?.plan_id ?? "free") as BillingPlanId;
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const currentPlan = planById.get(currentPlanId) ?? planById.get("free") ?? null;

  const paid = user ? await canPractisePaidSets(user) : false;

  return (
    <ViewportSection center>
      <div className="w-full space-y-12">
        <div className="space-y-4 text-center">
          <h1 className="text-4xl font-semibold">Choose the practice plan that fits how you learn.</h1>
          <p className="mx-auto max-w-3xl text-muted">
            Easy sets are free in every topic. Upgrade for Medium and Hard sets and Guided mode.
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
            <p className="mt-3 text-2xl font-semibold">{paid ? "Every set, and Guided mode" : "Every Easy set"}</p>
            {paid ? null : <p className="mt-1 text-sm text-muted">Medium and Hard sets and Guided mode come with a paid plan.</p>}
          </div>
        </div>

        {tierGroups.map((group) => (
          <section key={group.title} className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm uppercase tracking-[0.22em] text-accent">{group.title}</p>
              <p className="max-w-3xl text-sm text-muted">{group.subtitle}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {group.tiers.map((tier) => {
                const plan = planById.get(tier.id);
                const isCurrent = currentPlanId === tier.id;

                return (
                  <div
                    key={tier.id}
                    className={`card relative flex flex-col gap-6 border-accent p-6 shadow-[0_0_40px_rgba(255,214,10,0.18)] ${
                      isCurrent ? "ring-1 ring-accent/70" : ""
                    }`}
                  >
                    {tier.badge ? (
                      <span
                        className="absolute -top-3 right-4 rounded-full bg-accent px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-950"
                      >
                        {tier.badge}
                      </span>
                    ) : null}

                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-accent/80">{tier.family}</p>
                      <h2 className="mt-2 text-2xl font-semibold uppercase">{tier.name}</h2>
                      <p className="mt-2 text-muted">{tier.description}</p>
                    </div>

                    <div>
                      <p className="text-3xl font-semibold">
                        ৳{plan?.price_bdt ?? 0}{" "}
                        <span className="text-base font-normal text-muted">{tier.cadence}</span>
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
                        <button type="button" className="button mt-auto cursor-default opacity-80" disabled>
                          Current plan
                        </button>
                      ) : (
                        <div className="mt-auto space-y-3">
                          <Link
                            href={`/billing/manual?planId=${tier.id}`}
                            className="button button-primary w-full"
                          >
                            Pay with bKash
                          </Link>
                          <p className="text-center text-xs text-muted">
                            Access is activated after payment approval.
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
                    )) : (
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
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </ViewportSection>
  );
}
