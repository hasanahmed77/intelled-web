import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fileStatus, recordDecision, reviewLog, templatePath } from "@/features/content/review-files";

function setup() {
  const root = mkdtempSync(join(tmpdir(), "review-files-"));
  mkdirSync(join(root, "content", "s", "templates", "p1"), { recursive: true });
  writeFileSync(join(root, "content", "s", "templates", "p1", "a.ts"), 'export default defineTemplate({ status: "draft" });\n');
  return root;
}

describe("review files", () => {
  it("approves a draft and logs the decision", () => {
    const root = setup();
    const file = "content/s/templates/p1/a.ts";
    expect(fileStatus(root, "s", file)).toBe("draft");
    expect(reviewLog(root, "s")).toEqual([]);
    recordDecision(root, "s", file, { templateId: "a", decision: "approved", note: "checked", reviewer: "claude" }, new Date(0));
    expect(fileStatus(root, "s", file)).toBe("approved");
    expect(reviewLog(root, "s")).toEqual([{ templateId: "a", decision: "approved", note: "checked", reviewer: "claude", at: "1970-01-01T00:00:00.000Z" }]);
    recordDecision(root, "s", join(root, file), { templateId: "a", decision: "rejected", note: "no", reviewer: "owner" });
    expect(readFileSync(join(root, file), "utf8")).toContain('status: "draft"');
    expect(reviewLog(root, "s")).toHaveLength(2);
  });

  it("refuses files outside the subject's templates, and files with no status", () => {
    const root = setup();
    expect(() => templatePath(root, "s", "content/s/topics.json")).toThrow(/not a template/);
    expect(() => templatePath(root, "s", "content/s/templates/../../x.ts")).toThrow(/not a template/);
    expect(fileStatus(root, "s", "content/s/templates/p1/missing.ts")).toBeNull();
    writeFileSync(join(root, "content", "s", "templates", "p1", "b.ts"), "export default {};\n");
    expect(fileStatus(root, "s", "content/s/templates/p1/b.ts")).toBeNull();
    expect(() => recordDecision(root, "s", "content/s/templates/p1/b.ts", { templateId: "b", decision: "approved", note: "", reviewer: "c" })).toThrow(/no status/);
  });
});
