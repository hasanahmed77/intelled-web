import { describe, expect, it } from "vitest";
import chemistry from "../../../content/chemistry/sources.json";
import furtherPure from "../../../content/further-pure/sources.json";
import ialMaths from "../../../content/ial-maths/sources.json";
import mathsB from "../../../content/maths-b/sources.json";
import { extractionPlan, sourcesSchema } from "@/features/content/sources";

describe("sources.json", () => {
  it("Maths B's list is valid", () => {
    expect(sourcesSchema.safeParse(mathsB).error?.issues ?? []).toEqual([]);
  });

  it("Further Pure's list is valid", () => {
    expect(sourcesSchema.safeParse(furtherPure).error?.issues ?? []).toEqual([]);
  });

  it("IAL Mathematics' list is valid (units P1-P4, S1, M1)", () => {
    expect(sourcesSchema.safeParse(ialMaths).error?.issues ?? []).toEqual([]);
  });

  it("Chemistry's list is valid", () => {
    expect(sourcesSchema.safeParse(chemistry).error?.issues ?? []).toEqual([]);
  });

  it("rejects duplicate paths and badly named files", () => {
    const file = { path: "2026-11/p1_qp.pdf", kind: "qp", url: "https://example.com/a.pdf" };
    expect(sourcesSchema.safeParse({ ...mathsB, files: [file, file] }).success).toBe(false);
    expect(sourcesSchema.safeParse({ ...mathsB, files: [{ ...file, path: "Nov 2026/P1 QP.pdf" }] }).success).toBe(false);
  });
});

describe("extractionPlan", () => {
  const times: Record<string, number> = { "a.pdf": 100, "a.txt": 200, "b.pdf": 300, "b.txt": 200, "c.pdf": 100 };
  const modified = (p: string) => times[p] ?? null;

  it("extracts text that's missing or older than its PDF, and skips the rest", () => {
    const plan = extractionPlan(["a.pdf", "b.pdf", "c.pdf"], modified, { pages: false });
    expect(plan.map((s) => [s.pdf, s.needsText])).toEqual([
      ["a.pdf", false],
      ["b.pdf", true],
      ["c.pdf", true]
    ]);
    expect(plan.every((s) => !s.needsPages)).toBe(true);
  });

  it("plans page images only when asked, next to the PDF", () => {
    const [step] = extractionPlan(["2026-11/p1_qp.pdf"], () => null, { pages: true });
    expect(step).toEqual({ pdf: "2026-11/p1_qp.pdf", text: "2026-11/p1_qp.txt", pages: "2026-11/p1_qp-pages", needsText: true, needsPages: true });
  });
});
