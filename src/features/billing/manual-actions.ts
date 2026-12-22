"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PLANS_ON_SALE } from "@/features/billing/plan-access";
import { requireAdminUser, requireUser } from "@/features/auth/server";
import { assertRateLimit } from "@/shared/lib/rate-limit";
import { isManualBillingEnabled } from "@/features/billing/config";
import { normalizeReferralCode } from "@/features/billing/referral-code";
import {
  approveManualPaymentRequest,
  rejectManualPaymentRequest,
  submitManualPaymentRequest
} from "@/features/billing/manual-payments";

const createManualPaymentSchema = z.object({
  planId: z.enum(PLANS_ON_SALE),
  payerNumber: z
    .string()
    .trim()
    .min(11, "Enter the bKash number you paid from.")
    .max(20, "Use a valid bKash number."),
  transactionId: z
    .string()
    .trim()
    .min(6, "Enter the transaction ID.")
    .max(64, "Transaction ID is too long."),
  notes: z.string().trim().max(400, "Notes must be 400 characters or fewer.").optional(),
  code: z.string().trim().max(40).optional(),
  shownPriceBdt: z.coerce.number().int().positive()
});

const reviewManualPaymentSchema = z.object({
  requestId: z.string().uuid("Invalid payment request."),
  adminNotes: z.string().trim().max(400, "Notes must be 400 characters or fewer.").optional()
});

export async function submitManualPaymentRequestAction(formData: FormData) {
  const user = await requireUser("/pricing");

  if (!isManualBillingEnabled()) {
    redirect("/billing/manual?error=Payments%20are%20temporarily%20unavailable.");
  }
  // a handful of payment requests an hour is plenty; this stops a script flooding the review queue and emails
  try {
    await assertRateLimit({
      key: `payment-request:${user.id}`,
      limit: 5,
      windowMs: 60 * 60_000,
      message: "Too many payment requests. Please wait an hour, or contact support@intelled.org."
    });
  } catch (error) {
    redirect(`/billing/manual?error=${encodeURIComponent((error as Error).message)}`);
  }

  const parsed = createManualPaymentSchema.safeParse({
    planId: formData.get("planId"),
    payerNumber: formData.get("payerNumber"),
    transactionId: formData.get("transactionId"),
    notes: formData.get("notes"),
    code: formData.get("code") ?? undefined,
    shownPriceBdt: formData.get("shownPriceBdt")
  });

  // keep the code the student was using when an error sends them back to the form
  const usedCode = normalizeReferralCode(String(formData.get("code") ?? ""));
  const keepCode = usedCode ? `&code=${usedCode}` : "";

  if (!parsed.success) {
    const planId = String(formData.get("planId") ?? "");
    const message = encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid payment request.");
    redirect(`/billing/manual?planId=${encodeURIComponent(planId)}${keepCode}&error=${message}`);
  }

  try {
    await submitManualPaymentRequest({
      userId: user.id,
      userEmail: user.email ?? "",
      planId: parsed.data.planId,
      payerNumber: parsed.data.payerNumber,
      transactionId: parsed.data.transactionId,
      notes: parsed.data.notes,
      code: parsed.data.code,
      shownPriceBdt: parsed.data.shownPriceBdt
    });
  } catch (error) {
    const message = encodeURIComponent(
      error instanceof Error ? error.message : "Could not submit payment request."
    );
    redirect(`/billing/manual?planId=${parsed.data.planId}${keepCode}&error=${message}`);
  }

  revalidatePath("/billing/manual");
  revalidatePath("/pricing");
  revalidatePath("/profile");
  redirect(`/billing/manual?planId=${parsed.data.planId}&status=submitted`);
}

/** Payment reviews per admin per minute: plenty by hand, a stop on a runaway script or stolen session. */
async function adminReviewLimit(adminId: string) {
  try {
    await assertRateLimit({
      key: `admin-payment-review:${adminId}`,
      limit: 30,
      windowMs: 60_000,
      message: "Too many payment reviews in a minute. Wait a moment and try again."
    });
  } catch (error) {
    redirect(`/admin/payments?error=${encodeURIComponent((error as Error).message)}`);
  }
}

export async function approveManualPaymentRequestAction(formData: FormData) {
  const admin = await requireAdminUser("/admin/payments");
  await adminReviewLimit(admin.id);
  const parsed = reviewManualPaymentSchema.safeParse({
    requestId: formData.get("requestId"),
    adminNotes: formData.get("adminNotes")
  });

  if (!parsed.success) {
    redirect("/admin/payments?error=invalid_request");
  }

  try {
    await approveManualPaymentRequest({
      requestId: parsed.data.requestId,
      adminUserId: admin.id,
      adminEmail: admin.email ?? "",
      adminNotes: parsed.data.adminNotes
    });
  } catch (error) {
    const message = encodeURIComponent(
      error instanceof Error ? error.message : "Could not approve payment request."
    );
    redirect(`/admin/payments?error=${message}`);
  }

  revalidatePath("/admin/payments");
  revalidatePath("/pricing");
  revalidatePath("/profile");
  redirect("/admin/payments?status=approved");
}

export async function rejectManualPaymentRequestAction(formData: FormData) {
  const admin = await requireAdminUser("/admin/payments");
  await adminReviewLimit(admin.id);
  const parsed = reviewManualPaymentSchema.safeParse({
    requestId: formData.get("requestId"),
    adminNotes: formData.get("adminNotes")
  });

  if (!parsed.success) {
    redirect("/admin/payments?error=invalid_request");
  }

  try {
    await rejectManualPaymentRequest({
      requestId: parsed.data.requestId,
      adminUserId: admin.id,
      adminEmail: admin.email ?? "",
      adminNotes: parsed.data.adminNotes
    });
  } catch (error) {
    const message = encodeURIComponent(
      error instanceof Error ? error.message : "Could not reject payment request."
    );
    redirect(`/admin/payments?error=${message}`);
  }

  revalidatePath("/admin/payments");
  revalidatePath("/pricing");
  revalidatePath("/profile");
  redirect("/admin/payments?status=rejected");
}
