import { adminClient, TEST_USER } from "./helpers";

/** Recreates the test student so every run starts from a clean account. */
export default async function globalSetup() {
  const admin = adminClient();

  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  const existing = data.users.find((u) => u.email === TEST_USER.email);
  if (existing) {
    const { error: deleteError } = await admin.auth.admin.deleteUser(existing.id);
    if (deleteError) throw deleteError;
  }

  const { error: createError } = await admin.auth.admin.createUser({
    email: TEST_USER.email,
    password: TEST_USER.password,
    email_confirm: true,
    user_metadata: { full_name: TEST_USER.fullName }
  });
  if (createError) throw createError;
}
