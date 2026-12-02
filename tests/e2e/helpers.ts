import { createClient } from "@supabase/supabase-js";
import { expect, type Page } from "@playwright/test";

export const TEST_USER = {
  email: "e2e-student@intelled.test",
  password: "e2e-Password-123",
  fullName: "E2E Student"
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

export async function getTestUserId() {
  const { data, error } = await adminClient().auth.admin.listUsers();
  if (error) throw error;
  const user = data.users.find((u) => u.email === TEST_USER.email);
  if (!user) throw new Error("Test user missing; global setup did not run.");
  return user.id;
}

export async function signIn(page: Page, redirect = "/practice") {
  await page.goto(`/auth/sign-in?redirect=${encodeURIComponent(redirect)}`);
  await page.getByPlaceholder("Email address").fill(TEST_USER.email);
  await page.getByPlaceholder("Password").fill(TEST_USER.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${redirect.replace(/\//g, "\\/")}(\\?|$)`));
}
