import type { BillingPlan, UsageCounter, UserSubscription } from "@/features/billing/types";

/** Used when the billing tables aren't reachable (e.g. schema not migrated yet). */
export const FALLBACK_PLANS: BillingPlan[] = [
  {
    id: "free",
    name: "Free",
    interval: "free",
    price_bdt: 0,
    duration_days: 0,
    free_static_problem_sets_lifetime_limit: 5,
    free_ai_problem_sets_lifetime_limit: 2,
    static_problem_sets_per_period: null,
    ai_problem_sets_per_period: null,
    lifetime_worksheet_limit: 7,
    active: true
  },
  {
    id: "curated_essential",
    name: "Essential",
    interval: "monthly",
    price_bdt: 299,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 80,
    ai_problem_sets_per_period: 0,
    lifetime_worksheet_limit: null,
    active: true
  },
  {
    id: "curated_focus",
    name: "Focus",
    interval: "monthly",
    price_bdt: 249,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 200,
    ai_problem_sets_per_period: 0,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "curated_scholar",
    name: "Scholar",
    interval: "monthly",
    price_bdt: 449,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 360,
    ai_problem_sets_per_period: 0,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "ai_spark",
    name: "AI Spark",
    interval: "monthly",
    price_bdt: 149,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 0,
    ai_problem_sets_per_period: 20,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "ai_flow",
    name: "AI Flow",
    interval: "monthly",
    price_bdt: 299,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 0,
    ai_problem_sets_per_period: 45,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "ai_master",
    name: "AI Master",
    interval: "monthly",
    price_bdt: 499,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 0,
    ai_problem_sets_per_period: 90,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "hybrid_plus",
    name: "Plus",
    interval: "monthly",
    price_bdt: 249,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 90,
    ai_problem_sets_per_period: 15,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "hybrid_pro",
    name: "Pro",
    interval: "monthly",
    price_bdt: 399,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 220,
    ai_problem_sets_per_period: 40,
    lifetime_worksheet_limit: null,
    active: false
  },
  {
    id: "hybrid_elite",
    name: "Elite",
    interval: "monthly",
    price_bdt: 699,
    duration_days: 30,
    free_static_problem_sets_lifetime_limit: null,
    free_ai_problem_sets_lifetime_limit: null,
    static_problem_sets_per_period: 420,
    ai_problem_sets_per_period: 75,
    lifetime_worksheet_limit: null,
    active: false
  }
];

export const FALLBACK_SUBSCRIPTION: UserSubscription = {
  user_id: "",
  plan_id: "free",
  status: "active",
  period_start: null,
  period_end: null,
  cancel_at_period_end: false,
  auto_renew: false,
  provider: "internal"
};

export const FALLBACK_USAGE: UsageCounter = {
  user_id: "",
  free_worksheets_used_lifetime: 0,
  free_static_problem_sets_used_lifetime: 0,
  free_ai_problem_sets_used_lifetime: 0,
  period_static_problem_sets_used: 0,
  period_ai_problem_sets_used: 0,
  period_anchor: null
};
