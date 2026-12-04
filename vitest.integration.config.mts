import { defineConfig } from "vitest/config";

// Integration tests run against the local Supabase (npm run db:start).
export default defineConfig({
  resolve: {
    tsconfigPaths: true
  },
  test: {
    include: ["tests/integration/**/*.test.ts"],
    environment: "node",
    // tests share one database
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000
  }
});
