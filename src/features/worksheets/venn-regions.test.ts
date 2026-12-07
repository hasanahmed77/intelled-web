import { describe, expect, it } from "vitest";
import { regionLabel } from "@/features/worksheets/venn-regions";

describe("regionLabel", () => {
  it("names regions in words", () => {
    expect(regionLabel("A", ["A", "B"], "overlap")).toBe("A only");
    expect(regionLabel("AB", ["A", "B"], "overlap")).toBe("In both A and B");
    expect(regionLabel("AC", ["A", "B", "C"], "overlap")).toBe("A and C only");
    expect(regionLabel("ABC", ["A", "B", "C"], "overlap")).toBe("In all three");
    expect(regionLabel("none", ["A", "B"], "overlap")).toBe("Outside the circles");
    expect(regionLabel("BC", ["A", "B", "C"], "row")).toBe("B and C only");
    expect(regionLabel("AB", ["A", "B"], "nested")).toBe("Inside B");
  });
});
