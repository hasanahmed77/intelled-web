import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadPastPaperText, loadTemplates, loadTopics } from "../../scripts/lib/load-content";

let root: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "intelled-content-"));
  mkdirSync(join(root, "content/maths-b/templates/p1"), { recursive: true });
  cpSync("content/maths-b/topics.json", join(root, "content/maths-b/topics.json"));
  const fixtures = join(process.cwd(), "src/features/content/test-fixtures.ts");
  writeFileSync(
    join(root, "content/maths-b/templates/p1/good.ts"),
    `export { commonBase as default } from ${JSON.stringify(fixtures)};\n`
  );
  writeFileSync(join(root, "content/maths-b/templates/p1/not-a-template.ts"), "export const x = 1;\n");
  writeFileSync(join(root, "content/maths-b/templates/p1/ignored.test.ts"), "throw new Error('should not load');\n");
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("load-content", () => {
  it("loads and validates the topic list", () => {
    expect(loadTopics("maths-b", root).topics.length).toBe(40);
  });

  it("loads default-exported templates and reports files without one", async () => {
    const { templates, problems } = await loadTemplates("maths-b", root);
    expect(templates.map((t) => t.id)).toEqual(["test-indices-common-base"]);
    expect(problems).toEqual(["content/maths-b/templates/p1/not-a-template.ts: no default-exported template"]);
  });

  it("returns no templates for a subject without a templates folder", async () => {
    expect(await loadTemplates("physics", root)).toEqual({ templates: [], problems: [] });
  });

  it("returns null when past papers haven't been fetched", () => {
    expect(loadPastPaperText("maths-b", root)).toBeNull();
  });
});
