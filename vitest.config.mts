import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true
  },
  test: {
    include: ["src/**/*.test.ts", "tests/unit/**/*.test.ts", "content/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      reporter: ["text-summary", "html"],
      // The marking engine decides students' marks: keep it thoroughly tested.
      thresholds: {
        "src/features/marking/**": { statements: 95, branches: 95, functions: 95, lines: 95 }
      }
    }
  }
});
