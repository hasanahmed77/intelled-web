import { redirect } from "next/navigation";
import { cache } from "react";
import { createSupabaseServerClient } from "@/shared/supabase/server";

import { isAdminEmail } from "@/features/auth/admin-emails";

export { isAdminEmail };

/** The signed-in user: just what pages need. */
export type SessionUser = { id: string; email: string | null };

/**
 * The signed-in user for this request, or null. Verifies the session JWT
 * locally (getClaims, ES256 keys cached across requests) instead of asking
 * the auth server each time, and runs once per request however many
 * layouts, pages and actions ask. A session revoked elsewhere stays valid
 * until its access token expires (1 hour).
 */
const currentUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
});

export async function requireUser(redirectTo?: string): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) {
    const target = redirectTo ? `/auth/sign-in?redirect=${encodeURIComponent(redirectTo)}` : "/auth/sign-in";
    redirect(target);
  }
  return user;
}

export async function getUser(): Promise<SessionUser | null> {
  return currentUser();
}

/**
 * Admin pages and actions. Beyond the local JWT check, asks the Auth server for the user
 * (once per request), so a revoked session or an unconfirmed email never gets admin access,
 * even within the hour an access token stays valid.
 */
const confirmedAdmin = cache(async (): Promise<boolean> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  const user = data?.user;
  return !error && !!user && !!user.email_confirmed_at && isAdminEmail(user.email);
});

export async function requireAdminUser(redirectTo = "/") {
  const user = await requireUser(redirectTo);

  if (!isAdminEmail(user.email) || !(await confirmedAdmin())) {
    redirect("/");
  }

  return user;
}
