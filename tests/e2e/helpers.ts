import { createClient } from "@supabase/supabase-js";
import { expect, type Page } from "@playwright/test";

import { tmpdir } from "node:os";
import { join } from "node:path";

/** Content copy the review page edits during tests (never the real content/). */
export const E2E_CONTENT_ROOT = join(tmpdir(), "intelled-e2e-content");

export const ADMIN_USER = {
  email: "e2e-admin@intelled.test",
  password: "e2e-Admin-Password-123",
  fullName: "E2E Admin"
};

export const TEST_USER = {
  email: "e2e-student@intelled.test",
  password: "e2e-Password-123",
  fullName: "E2E Student"
};

/** A student on the Free plan: Easy sets only, no Guided mode. */
export const FREE_USER = {
  email: "e2e-free@intelled.test",
  password: "e2e-Free-Password-123",
  fullName: "E2E Free Student"
};

/** Service-role client for test setup and assertions. Local Supabase only. */
export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Local Supabase env not loaded; is `npm run db:start` running?");
  }
  if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url)) {
    throw new Error(`Refusing to run e2e helpers against a non-local Supabase: ${url}`);
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Clears the test user's worksheet-submit counter (10 a minute in production). The suite
 * submits far more often than a student: the spot check alone submits once per published topic.
 */
export async function resetSubmitLimit() {
  const { error } = await adminClient().from("rate_limits").delete().eq("key", `worksheet-submit:${await getTestUserId()}`);
  if (error) throw error;
}

export async function getTestUserId() {
  const { data, error } = await adminClient().auth.admin.listUsers();
  if (error) throw error;
  const user = data.users.find((u) => u.email === TEST_USER.email);
  if (!user) throw new Error("Test user missing; global setup did not run.");
  return user.id;
}

export async function signIn(page: Page, redirect = "/practice", user: { email: string; password: string } = TEST_USER) {
  await page.goto(`/auth/sign-in?redirect=${encodeURIComponent(redirect)}`);
  await page.getByPlaceholder("Email address").fill(user.email);
  await page.getByPlaceholder("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${redirect.replace(/\//g, "\\/")}(\\?|$)`));
}

/** Puts a user on an active paid plan for a month (the main test student practises every difficulty). */
export async function givePaidPlan(email: string) {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  const user = data.users.find((u) => u.email === email);
  if (!user) throw new Error(`${email} missing`);
  const now = new Date();
  const end = new Date(now.getTime() + 30 * 24 * 3600 * 1000);
  const { error: upsertError } = await admin
    .from("user_subscriptions")
    .upsert({ user_id: user.id, plan_id: "curated_essential", status: "active", period_start: now.toISOString(), period_end: end.toISOString(), provider: "internal" }, { onConflict: "user_id" });
  if (upsertError) throw upsertError;
}
