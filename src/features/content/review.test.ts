import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { fileStatus, readReviewSnapshot, recordDecision, reviewEnabled, reviewLog } = await import("@/features/content/review");
const { displayAnswer } = await import("@/features/content/review-snapshot");

let root: string;
const file = "content/maths-b/templates/p1/sets/example.ts";

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "intelled-review-"));
  mkdirSync(join(root, "content/maths-b/templates/p1/sets"), { recursive: true });
  writeFileSync(join(root, file), 'export default defineTemplate({ id: "x", status: "draft" });\n');
  vi.stubEnv("CONTENT_ROOT", root);
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

describe("content review", () => {
  it("reads the status from the template file", () => {
    expect(fileStatus("maths-b", file)).toBe("draft");
    expect(fileStatus("maths-b", "content/maths-b/templates/missing.ts")).toBeNull();
  });

  it("approves and rejects by editing the status line, logging each decision", () => {
    recordDecision("maths-b", file, { templateId: "x", decision: "approved", note: "", reviewer: "a@b.c" });
    expect(readFileSync(join(root, file), "utf8")).toContain('status: "approved"');
    recordDecision("maths-b", file, { templateId: "x", decision: "rejected", note: "fix (c)", reviewer: "a@b.c" });
    expect(fileStatus("maths-b", file)).toBe("draft");
    expect(reviewLog("maths-b").map((e) => [e.decision, e.note])).toEqual([
      ["approved", ""],
      ["rejected", "fix (c)"]
    ]);
  });

  it("refuses to touch files outside the subject's templates", () => {
    writeFileSync(join(root, "package.json"), '{ "status": "draft" }');
    for (const bad of ["package.json", "content/maths-b/templates/../../../package.json", "content/physics/templates/a.ts", "content/maths-b/templates/p1/x.json"]) {
      expect(() => recordDecision("maths-b", bad, { templateId: "x", decision: "approved", note: "", reviewer: "a" })).toThrow(/not a template file/);
    }
  });

  it("refuses a file without a status line", () => {
    writeFileSync(join(root, file), "export default {};\n");
    expect(() => recordDecision("maths-b", file, { templateId: "x", decision: "approved", note: "", reviewer: "a" })).toThrow(/no status line/);
  });

  it("returns null when no snapshot has been generated", () => {
    expect(readReviewSnapshot("maths-b")).toBeNull();
    mkdirSync(join(root, ".content-review"));
    writeFileSync(join(root, ".content-review/maths-b.json"), JSON.stringify({ subject: "maths-b", generatedAt: "t", templates: [] }));
    expect(readReviewSnapshot("maths-b")?.templates).toEqual([]);
  });

  it("is on in development and off in production unless enabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(reviewEnabled()).toBe(false);
    vi.stubEnv("ENABLE_CONTENT_REVIEW", "true");
    expect(reviewEnabled()).toBe(true);
  });
});

describe("displayAnswer", () => {
  it("shows text answers, lists, grids and Venn diagrams", () => {
    expect(displayAnswer({ type: "number", value: 7 })).toEqual({ text: "7" });
    expect(displayAnswer({ type: "set", items: [{ type: "number", value: 1 }, { type: "number", value: 2 }] })).toEqual({ text: "{1, 2}" });
    expect(
      displayAnswer({ type: "matrix", rows: [[{ type: "number", value: 1 }, { type: "number", value: 2 }], [{ type: "number", value: 3 }, { type: "number", value: 4 }]] })
    ).toEqual({ text: "[1, 2]; [3, 4]" });
    const venn = displayAnswer({
      type: "venn",
      sets: ["A", "B"],
      layout: "overlap",
      regions: {
        A: { type: "set", items: [{ type: "number", value: 1 }] },
        B: { type: "set", items: [] },
        AB: { type: "set", items: [{ type: "number", value: 3 }] },
        none: { type: "set", items: [] }
      }
    });
    expect("diagram" in venn && venn.diagram.svg).toContain('data-region="AB"');
    expect("diagram" in venn && venn.diagram.alt).toContain("region A: 1");
  });
});
