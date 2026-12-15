import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run against the local Supabase started with `npm run db:start`.
 * Keys are read from `supabase status` so nothing secret is committed.
 */
function localSupabaseEnv() {
  const raw = execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const status = JSON.parse(raw.slice(raw.indexOf("{")));
  return {
    NEXT_PUBLIC_SUPABASE_URL: status.API_URL as string,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY as string,
    SUPABASE_SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY as string
  };
}

const supabaseEnv = localSupabaseEnv();
Object.assign(process.env, supabaseEnv);

const PORT = 3100;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: isCI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure"
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: isCI ? `npm run build && npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 300_000,
    env: {
      ...supabaseEnv,
      NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${PORT}`,
      // the review page reads and edits a throwaway copy of content/ (see global-setup)
      CONTENT_ROOT: join(tmpdir(), "intelled-e2e-content"),
      ENABLE_CONTENT_REVIEW: "true",
      ADMIN_EMAILS: "e2e-admin@intelled.test",
      // bKash checkout on, with a dummy number (no emails: RESEND_API_KEY is not set here)
      ENABLE_MANUAL_BILLING: "true",
      NEXT_PUBLIC_BKASH_PAYMENT_NUMBER: "01700000000",
      NEXT_TELEMETRY_DISABLED: "1"
    }
  }
});
