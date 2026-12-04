import { execSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type LocalSupabase = { url: string; anonKey: string; serviceKey: string };

let cached: LocalSupabase | null = null;

/** Keys for the local Supabase. Refuses anything that isn't local. */
export function localSupabase(): LocalSupabase {
  if (cached) return cached;
  const raw = execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const status = JSON.parse(raw.slice(raw.indexOf("{")));
  const url = status.API_URL as string;
  if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(url)) throw new Error(`not a local Supabase: ${url}`);
  cached = { url, anonKey: status.ANON_KEY, serviceKey: status.SERVICE_ROLE_KEY };
  return cached;
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };

export function serviceClient(): SupabaseClient {
  const { url, serviceKey } = localSupabase();
  return createClient(url, serviceKey, options);
}

export function anonClient(): SupabaseClient {
  const { url, anonKey } = localSupabase();
  return createClient(url, anonKey, options);
}

/** Creates (or recreates) a confirmed user and returns a client signed in as them. */
export async function signedInClient(email: string, password = "integration-Password-1") {
  const admin = serviceClient();
  const { data } = await admin.auth.admin.listUsers();
  const existing = data.users.find((u) => u.email === email);
  if (existing) await admin.auth.admin.deleteUser(existing.id);
  const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const client = anonClient();
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { client, userId: created.user!.id };
}

/** Removes every practice_* row (catalogue, keys, attempts). Local only. */
export async function clearPractice() {
  const admin = serviceClient();
  // children first; each table filtered on a column it always has
  const tables: Array<[string, string]> = [
    ["practice_attempts", "id"],
    ["practice_answer_keys", "question_id"],
    ["practice_questions", "id"],
    ["practice_worksheets", "id"],
    ["practice_topics", "id"],
    ["practice_papers", "subject_id"],
    ["practice_subjects", "id"]
  ];
  for (const [table, column] of tables) {
    const { error } = await admin.from(table).delete().not(column, "is", null);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}
