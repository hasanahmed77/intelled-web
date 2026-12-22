import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serviceClient, signedInClient } from "./helpers";

// Promoter codes: commission is added by the database when a payment is approved.

const admin = serviceClient();
const code = `INT${Date.now().toString(36).toUpperCase()}`;
let student: SupabaseClient;
let studentId: string;
let promoterId: string;
let n = 0;

async function pay(amount: number, options: { withCode?: boolean; status?: "approved" | "rejected" } = {}) {
  const { data, error } = await admin
    .from("manual_payment_requests")
    .insert({
      user_id: studentId, plan_id: "curated_essential", amount_bdt: amount, payer_number: "01800000000",
      transaction_id: `${code}${(n += 1)}`, promoter_id: options.withCode ? promoterId : null, discount_bdt: options.withCode ? 50 : 0
    })
    .select("id")
    .single();
  if (error) throw error;
  const reviewed = await admin.from("manual_payment_requests").update({ status: options.status ?? "approved" }).eq("id", data.id);
  if (reviewed.error) throw reviewed.error;
  return data.id as string;
}
const balance = async () =>
  (await admin.from("promoter_balances").select("students, earned_bdt, paid_bdt, owed_bdt").eq("id", promoterId).single()).data;

beforeAll(async () => {
  ({ client: student, userId: studentId } = await signedInClient("promoter-student@intelled.test"));
  const { data, error } = await admin.from("promoters").insert({ code, name: "Integration", max_payments: 3 }).select("id").single();
  if (error) throw error;
  promoterId = data.id;
});

afterAll(async () => {
  await admin.from("promoter_commissions").delete().eq("promoter_id", promoterId);
  await admin.from("promoter_payouts").delete().eq("promoter_id", promoterId);
  if (studentId) await admin.auth.admin.deleteUser(studentId);
  await admin.from("promoters").delete().eq("id", promoterId);
});

describe("promoter commissions", () => {
  it("a rejected payment earns nothing", async () => {
    await pay(249, { withCode: true, status: "rejected" });
    expect(await balance()).toEqual({ students: 0, earned_bdt: 0, paid_bdt: 0, owed_bdt: 0 });
  });

  it("the first approved payment earns 20% of what was paid, once", async () => {
    const id = await pay(249, { withCode: true });
    expect(await balance()).toMatchObject({ students: 1, earned_bdt: 50 });
    await admin.from("manual_payment_requests").update({ status: "pending" }).eq("id", id);
    await admin.from("manual_payment_requests").update({ status: "approved" }).eq("id", id);
    expect(await balance()).toMatchObject({ students: 1, earned_bdt: 50 });
  });

  it("later payments earn without the code, even with it turned off, up to the limit", async () => {
    await admin.from("promoters").update({ active: false }).eq("id", promoterId);
    await pay(299);
    await pay(299);
    expect(await balance()).toMatchObject({ students: 1, earned_bdt: 170 });
    await pay(299);
    expect(await balance()).toMatchObject({ earned_bdt: 170 });
  });

  it("payouts come off what's owed", async () => {
    await admin.from("promoter_payouts").insert({ promoter_id: promoterId, amount_bdt: 100 });
    expect(await balance()).toEqual({ students: 1, earned_bdt: 170, paid_bdt: 100, owed_bdt: 70 });
  });

  it("students can't read or write any of it", async () => {
    for (const table of ["promoters", "promoter_commissions", "promoter_payouts", "promoter_balances"]) {
      expect((await student.from(table).select("*")).error?.message, table).toMatch(/permission denied/);
    }
    expect((await student.from("promoters").insert({ code: "HACK", name: "x" })).error?.message).toMatch(/permission denied/);
  });

  it("a deleted student's commissions stay", async () => {
    await admin.auth.admin.deleteUser(studentId);
    studentId = "";
    expect(await balance()).toMatchObject({ students: 1, owed_bdt: 70 });
  });
});
