import { describe, expect, it } from "vitest";
import { paperLabels, sectionTitles } from "@/features/worksheets/sections";

describe("catalogue layout", () => {
  it("titles each subject's sections", () => {
    expect(sectionTitles()["ial-maths"][5]).toBe("Statistics 1 (S1)");
    expect(sectionTitles()["physics"][4]).toBe("Energy resources and energy transfers");
  });

  it("labels an A Level's units and leaves numbered papers to the default", () => {
    expect(paperLabels()["ial-maths"]).toEqual({ 1: "P1", 2: "P2", 3: "P3", 4: "P4", 5: "S1", 6: "M1" });
    expect(paperLabels()["maths-b"]).toEqual({});
  });
});
