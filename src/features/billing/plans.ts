import "server-only";

import { unstable_cache } from "next/cache";
import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import type { BillingPlan } from "@/features/billing/types";
import { FALLBACK_PLANS } from "@/features/billing/fallbacks";
import { PLAN_SELECT, isBillingSchemaUnavailable } from "@/features/billing/internal";

export const listActivePlans = unstable_cache(
  async (): Promise<BillingPlan[]> => {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("billing_plans")
      .select(PLAN_SELECT)
      .eq("active", true)
      .order("price_bdt", { ascending: true });

    if (error) {
      if (isBillingSchemaUnavailable(error.message)) {
        return FALLBACK_PLANS;
      }
      throw new Error(error.message);
    }

    return ((data ?? []) as BillingPlan[]).length > 0 ? ((data ?? []) as BillingPlan[]) : FALLBACK_PLANS;
  },
  // the key changed with the one-plan pricing (2026-12-15) so no older cached list is served
  ["billing-plans-v2"],
  { revalidate: 3600, tags: ["billing-plans"] }
);
