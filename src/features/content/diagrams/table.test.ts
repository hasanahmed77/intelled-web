import { describe, expect, it } from "vitest";
import { renderValueTable, stackDiagrams } from "./table";

describe("renderValueTable", () => {
  it("draws labelled rows with blank cells", () => {
    const svg = renderValueTable({ rows: [{ label: "x", values: [-2, -1, 0, 1] }, { label: "y", values: [-5, null, 3, null] }] });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain(">−2<");
    expect(svg).toContain(">x<");
    // 4 + 2 cells filled, plus the two labels
    expect(svg.match(/<text/g)).toHaveLength(8);
    expect(svg).toMatchSnapshot();
  });

  it("widens cells for long values and escapes text", () => {
    const svg = renderValueTable({ rows: [{ label: "a<b", values: ["12.345", 1] }] });
    expect(svg).toContain("a&lt;b");
    expect(svg).toContain('width="173"');
  });

  it("refuses ragged or empty tables", () => {
    expect(() => renderValueTable({ rows: [{ label: "x", values: [1, 2] }, { label: "y", values: [1] }] })).toThrow();
    expect(() => renderValueTable({ rows: [] })).toThrow();
  });
});

describe("stackDiagrams", () => {
  it("stacks diagrams vertically, centred", () => {
    const a = '<svg width="100" height="20"></svg>';
    const b = '<svg width="200" height="50"></svg>';
    const svg = stackDiagrams([a, b], 10);
    expect(svg).toContain('width="200" height="80"');
    expect(svg).toContain('translate(50 0)');
    expect(svg).toContain('translate(0 30)');
  });

  it("refuses an svg without a size", () => {
    expect(() => stackDiagrams(["<svg></svg>"])).toThrow();
  });
});
