import { describe, expect, it } from "vitest";
import { formatGapReport, gapReport, topicGaps } from "@/features/content/gaps";

const catalogue = `# Topic

## Patterns

### T1 · Something
- **Answer type:** \`exact\` with \`simplestFraction\`.

### T2 · A drawing
- **Answer type:** a drawing. Not markable yet (backlog M-9).

## What this means for the build

1. **A balanced-equation answer type is needed** for chemical equations,
   with state symbols.
2. Typical marks: 2–4.

## Spec coverage
`;

describe("gap report", () => {
  it("reads answer types and build notes from a catalogue", () => {
    expect(topicGaps("t", catalogue)).toEqual({
      topic: "t",
      answerTypes: ["exact"],
      buildNotes: ["**A balanced-equation answer type is needed** for chemical equations, with state symbols.", "Typical marks: 2–4."]
    });
  });

  it("collects flagged needs across topics", () => {
    const report = gapReport([{ topic: "t", markdown: catalogue }, { topic: "empty", markdown: "# nothing" }]);
    expect(report.answerTypeCounts).toEqual({ exact: 1 });
    expect(report.unsupported.map((u) => u.line)).toEqual([
      "**Answer type:** a drawing. Not markable yet (backlog M-9).",
      "**A balanced-equation answer type is needed** for chemical equations, with state symbols."
    ]);
    const text = formatGapReport("x", report);
    expect(text).toContain("Needs flagged (2):");
    expect(text).toContain("Build these");
    expect(formatGapReport("x", gapReport([]))).toContain("Nothing flagged");
  });
});
