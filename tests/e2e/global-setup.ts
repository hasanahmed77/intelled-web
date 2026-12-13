import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ADMIN_USER, E2E_CONTENT_ROOT, FREE_USER, adminClient, givePaidPlan, TEST_USER } from "./helpers";

/** Recreates a user so every run starts from a clean account. */
async function recreateUser(user: { email: string; password: string; fullName: string }) {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  const existing = data.users.find((u) => u.email === user.email);
  if (existing) {
    const { error: deleteError } = await admin.auth.admin.deleteUser(existing.id);
    if (deleteError) throw deleteError;
  }
  const { error: createError } = await admin.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true,
    user_metadata: { full_name: user.fullName }
  });
  if (createError) throw createError;
}

/** A throwaway copy of content/ plus review samples, for the review page to read and edit. */
function prepareContentCopy() {
  rmSync(E2E_CONTENT_ROOT, { recursive: true, force: true });
  mkdirSync(E2E_CONTENT_ROOT, { recursive: true });
  cpSync("content", join(E2E_CONTENT_ROOT, "content"), { recursive: true });
  // the review test approves this template, so it starts as a draft in the copy
  const reviewed = join(E2E_CONTENT_ROOT, "content/maths-b/templates/p1/sets/venn-three-sets.ts");
  writeFileSync(reviewed, readFileSync(reviewed, "utf8").replace(/status: "approved"/, 'status: "draft"'));
  execFileSync("npx", ["tsx", "scripts/content-review.ts", "maths-b", "--out", E2E_CONTENT_ROOT], { stdio: "ignore" });
}

/** Publishes the approved content to the local database (a no-op when it is already there). */
function publishContent() {
  execFileSync("npx", ["tsx", "scripts/content-publish.ts", "maths-b", "--apply"], { stdio: "ignore" });
}

export default async function globalSetup() {
  publishContent();
  await recreateUser(TEST_USER);
  await givePaidPlan(TEST_USER.email);
  await recreateUser(FREE_USER);
  await recreateUser(ADMIN_USER);
  prepareContentCopy();
}
