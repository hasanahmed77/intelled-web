import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

// A workflow GitHub can't parse never runs, so CI can't report its own
// syntax errors. Parse them here so `npm test` catches it before a push.
const dir = ".github/workflows";

describe("GitHub workflows", () => {
  for (const file of readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))) {
    it(`${file} is valid YAML with jobs and steps`, () => {
      const workflow = parse(readFileSync(join(dir, file), "utf8"), { strict: true, uniqueKeys: true });
      expect(Object.keys(workflow.jobs ?? {}).length).toBeGreaterThan(0);
      for (const [name, job] of Object.entries(workflow.jobs as Record<string, { steps?: unknown[] }>)) {
        expect(job.steps?.length ?? 0, `job ${name} has steps`).toBeGreaterThan(0);
      }
    });
  }
});
