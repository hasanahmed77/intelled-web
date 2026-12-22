"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminUser } from "@/features/auth/server";
import { createPromoter, recordPayout, setPromoterActive } from "@/features/billing/promoters";
import { normalizeReferralCode } from "@/features/billing/referral-code";

const PAGE = "/admin/promoters";

const promoterSchema = z.object({
  name: z.string().trim().min(1, "Enter the promoter's name.").max(80, "Use a shorter name."),
  code: z.string().transform((value, ctx) => {
    const code = normalizeReferralCode(value);
    if (code) return code;
    ctx.addIssue({ code: "custom", message: "Use 3 to 20 letters and numbers for the code." });
    return z.NEVER;
  }),
  payoutNumber: z.string().trim().max(20, "Use a valid bKash number.").optional()
});
const activeSchema = z.object({ promoterId: z.string().uuid(), active: z.enum(["true", "false"]) });
const payoutSchema = z.object({
  promoterId: z.string().uuid(),
  amountBdt: z.coerce.number().int("Use whole taka.").min(1, "Enter the amount you sent."),
  reference: z.string().trim().max(64, "Use a shorter reference.").optional()
});

/** Checks the form, does the work, and returns to the page with the result. */
async function run<T>(schema: z.ZodType<T>, formData: FormData, done: string, work: (input: T, adminId: string) => Promise<void>) {
  const admin = await requireAdminUser(PAGE);
  const parsed = schema.safeParse(Object.fromEntries(formData));
  let problem = parsed.success ? null : (parsed.error.issues[0]?.message ?? "Check the form.");
  if (parsed.success) {
    try {
      await work(parsed.data, admin.id);
    } catch (error) {
      problem = error instanceof Error ? error.message : "Something went wrong.";
    }
  }
  if (problem) redirect(`${PAGE}?error=${encodeURIComponent(problem)}`);
  revalidatePath(PAGE);
  redirect(`${PAGE}?status=${done}`);
}

export async function createPromoterAction(formData: FormData) {
  await run(promoterSchema, formData, "created", (input) => createPromoter(input));
}

export async function setPromoterActiveAction(formData: FormData) {
  await run(activeSchema, formData, "updated", (input) => setPromoterActive(input.promoterId, input.active === "true"));
}

export async function recordPayoutAction(formData: FormData) {
  await run(payoutSchema, formData, "paid", (input, adminUserId) => recordPayout({ ...input, adminUserId }));
}
