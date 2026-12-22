import "server-only";

import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import { discountedPrice, normalizeReferralCode } from "@/features/billing/referral-code";

/** A promoter with what they earned, were paid and are owed (promoter_balances view). */
export type PromoterBalance = {
  id: string;
  code: string;
  name: string;
  payout_number: string | null;
  commission_percent: number;
  discount_bdt: number;
  max_payments: number;
  active: boolean;
  students: number;
  earned_bdt: number;
  paid_bdt: number;
  owed_bdt: number;
};

export type CheckoutPrice = {
  priceBdt: number;
  discountBdt: number;
  promoterId: string | null;
  code: string | null;
  /** Why a code the student typed wasn't used. */
  problem: string | null;
};

/**
 * What this student pays. A code counts only on a first payment (no approved payment yet).
 * A typed code that can't be used says why; one remembered from a link is just ignored.
 */
export async function priceForStudent(input: {
  userId: string;
  priceBdt: number;
  typedCode?: string | null;
  linkCode?: string | null;
}): Promise<CheckoutPrice> {
  const typed = input.typedCode?.trim() ? input.typedCode : null;
  const full = (problem: string | null = null): CheckoutPrice => ({
    priceBdt: input.priceBdt, discountBdt: 0, promoterId: null, code: null, problem: typed ? problem : null
  });
  const code = normalizeReferralCode(typed ?? input.linkCode);
  if (!code) return full("That code doesn't look right. Check it and try again.");

  const supabase = createSupabaseAdminClient();
  const [promoter, paid] = await Promise.all([
    supabase.from("promoters").select("id, discount_bdt").eq("code", code).eq("active", true).maybeSingle(),
    supabase.from("manual_payment_requests").select("id", { count: "exact", head: true }).eq("user_id", input.userId).eq("status", "approved")
  ]);
  if (promoter.error || paid.error) throw new Error((promoter.error ?? paid.error)?.message);
  if (!promoter.data) return full("We don't know that code, or it has ended.");
  if ((paid.count ?? 0) > 0) return full("Codes are only for your first payment.");

  const priceBdt = discountedPrice(input.priceBdt, promoter.data.discount_bdt);
  return { priceBdt, discountBdt: input.priceBdt - priceBdt, promoterId: promoter.data.id, code, problem: null };
}

export async function listPromoters(): Promise<PromoterBalance[]> {
  const { data, error } = await createSupabaseAdminClient()
    .from("promoter_balances")
    .select("id, code, name, payout_number, commission_percent, discount_bdt, max_payments, active, students, earned_bdt, paid_bdt, owed_bdt")
    .order("owed_bdt", { ascending: false })
    .order("code");
  if (error) throw new Error(error.message);
  return (data ?? []) as PromoterBalance[];
}

export async function createPromoter(input: { code: string; name: string; payoutNumber?: string }) {
  const { error } = await createSupabaseAdminClient()
    .from("promoters")
    .insert({ code: input.code, name: input.name, payout_number: input.payoutNumber || null });
  if (error) throw new Error(error.code === "23505" ? `The code ${input.code} is already taken.` : error.message);
}

export async function setPromoterActive(id: string, active: boolean) {
  const { error } = await createSupabaseAdminClient().from("promoters").update({ active }).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Records money the owner has already sent; it doesn't send anything. */
export async function recordPayout(input: { promoterId: string; amountBdt: number; reference?: string; adminUserId: string }) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("promoter_balances").select("owed_bdt").eq("id", input.promoterId).single();
  if (error) throw new Error(error.message);
  if (input.amountBdt > data.owed_bdt) throw new Error(`That's more than you owe them (৳${data.owed_bdt}).`);
  const { error: insertError } = await supabase.from("promoter_payouts").insert({
    promoter_id: input.promoterId, amount_bdt: input.amountBdt, reference: input.reference || null, created_by: input.adminUserId
  });
  if (insertError) throw new Error(insertError.message);
}

/** Of these numbers, the ones an approved payment from another account already used. */
export async function numbersUsedByOthers(payments: Array<{ user_id: string; payer_number: string }>): Promise<Set<string>> {
  if (payments.length === 0) return new Set();
  const { data, error } = await createSupabaseAdminClient()
    .from("manual_payment_requests")
    .select("user_id, payer_number")
    .eq("status", "approved")
    .in("payer_number", [...new Set(payments.map((p) => p.payer_number))]);
  if (error) throw new Error(error.message);
  return new Set(
    payments.filter((p) => data.some((d) => d.payer_number === p.payer_number && d.user_id !== p.user_id)).map((p) => p.payer_number)
  );
}
