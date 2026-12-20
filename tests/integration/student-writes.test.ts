import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, serviceClient, signedInClient } from "./helpers";

// Students and visitors get no direct writes: every write goes through the server (service role).
// Before this, a student could make their own plan paid, call activate_dummy_subscription,
// set their own XP and award badges straight through the public API.

const admin = serviceClient();
let student: SupabaseClient;
let studentId: string;

beforeAll(async () => {
  ({ client: student, userId: studentId } = await signedInClient("writes-student@intelled.test"));
  await admin.from("user_badges").insert({ user_id: studentId, badge_id: "first_step" });
});

afterAll(async () => {
  if (studentId) await admin.auth.admin.deleteUser(studentId);
});

const denied = (result: { error: { message: string } | null }) => expect(result.error?.message ?? "allowed").toMatch(/permission denied/);

describe("student writes", () => {
  it("can't give themselves a paid plan", async () => {
    denied(await student.from("user_subscriptions").update({ plan_id: "curated_essential", status: "active", period_end: "2099-01-01" }).eq("user_id", studentId));
    denied(await student.rpc("activate_dummy_subscription", { p_plan_id: "curated_essential" }));
    const { data } = await admin.from("user_subscriptions").select("plan_id").eq("user_id", studentId).single();
    expect(data?.plan_id).toBe("free");
  });

  it("can't change their XP, level or streak", async () => {
    denied(await student.from("profiles").update({ total_xp: 99999, level: 9, current_streak: 365 }).eq("id", studentId));
  });

  it("can't award badges or touch billing, payment or notification rows", async () => {
    denied(await student.from("user_badges").insert({ user_id: studentId, badge_id: "century" }));
    denied(await student.from("user_challenge_progress").insert({ user_id: studentId, week_start: "2026-12-14", challenge_index: 0, progress: 99 }));
    denied(await student.from("payment_transactions").insert({ user_id: studentId, plan_id: "curated_essential" }));
    denied(await student.from("subscription_events").insert({ user_id: studentId, plan_id: "free", event_type: "x" }));
    denied(await student.from("usage_counters").update({ period_anchor: null }).eq("user_id", studentId));
    denied(await student.from("user_notifications").update({ read_at: null }).eq("user_id", studentId));
    denied(
      await student.from("manual_payment_requests").insert({
        user_id: studentId, plan_id: "curated_essential", payment_method: "bkash_manual", amount_bdt: 1,
        payer_number: "01800000000", transaction_id: `WRITES${Date.now()}`, status: "pending"
      })
    );
  });

  it("still reads their own rows, and visitors can't read anyone's badges", async () => {
    expect((await student.from("user_subscriptions").select("plan_id").eq("user_id", studentId)).data).toHaveLength(1);
    expect((await student.from("profiles").select("level").eq("id", studentId)).data).toHaveLength(1);
    expect((await student.from("user_badges").select("badge_id")).data).toEqual([{ badge_id: "first_step" }]);
    denied(await anonClient().from("user_badges").select("user_id"));
  });
});
