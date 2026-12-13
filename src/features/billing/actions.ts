"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { PAID_PLAN_IDS } from "@/features/billing/plan-access";
import { activateDummySubscription, cancelCurrentSubscription } from "@/features/billing/data";
import { requireUser } from "@/features/auth/server";

const planSchema = z.object({
  planId: z.enum(PAID_PLAN_IDS)
});

export async function subscribeToPlanAction(formData: FormData) {
  const user = await requireUser("/pricing");

  const parsed = planSchema.safeParse({
    planId: formData.get("planId")
  });

  if (!parsed.success) {
    redirect("/pricing?billing=invalid_plan");
  }

  await activateDummySubscription(user.id, parsed.data.planId);
  redirect("/profile?billing=activated");
}

export async function cancelSubscriptionAction() {
  const user = await requireUser("/profile");
  await cancelCurrentSubscription(user.id);
  redirect("/profile?billing=cancel_scheduled");
}
