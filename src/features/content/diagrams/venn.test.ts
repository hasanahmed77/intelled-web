import { describe, expect, it } from "vitest";
import { describeVenn, renderVenn } from "@/features/content/diagrams/venn";

describe("renderVenn", () => {
  // Snapshots catch accidental layout changes; the layouts were checked by eye
  // (rendered to PNG) when written.
  it.each([
    ["two overlapping sets", { sets: ["A", "B"], layout: "overlap" as const, values: { A: "1, 5, 7", B: "6", AB: "3, 9", none: "2, 4, 8, 10" } }],
    ["three overlapping sets", { sets: ["C", "S", "V"], layout: "overlap" as const, values: { C: "12", S: "15", V: "23", CS: "0", CV: "6", SV: "1", CSV: "5", none: "8" } }],
    ["three sets in a row", { sets: ["A", "B", "C"], layout: "row" as const, values: { A: "8", AB: "4, 12", B: "1, 6", BC: "2, 3, 13", C: "5, 7, 11", none: "9, 10" } }],
    ["nested sets", { sets: ["A", "B"], layout: "nested" as const, values: { A: "25", AB: "10", none: "15" } }],
    ["an empty diagram", { sets: ["P", "Q", "R"], layout: "overlap" as const }]
  ])("draws %s", (_name, drawing) => {
    expect(renderVenn(drawing)).toMatchSnapshot();
  });

  it("draws every set label and region value", () => {
    const svg = renderVenn({ sets: ["C", "D", "H"], layout: "overlap", values: { C: "x", DH: "39 − x", none: "6" } });
    for (const text of [">C<", ">D<", ">H<", ">x<", ">39 − x<", ">6<", "ℰ"]) expect(svg).toContain(text);
    expect(svg.match(/<circle/g)).toHaveLength(3);
    expect(svg).toContain('data-region="DH"');
  });

  it("splits long lists over lines (2 per line in overlaps)", () => {
    const svg = renderVenn({ sets: ["A", "B"], layout: "overlap", values: { A: "1, 2, 3, 4, 5", AB: "6, 7, 8" } });
    expect(svg).toContain(">1, 2, 3</tspan>");
    expect(svg).toContain(">4, 5</tspan>");
    expect(svg).toContain(">6, 7</tspan>");
    expect(svg).toContain(">8</tspan>");
  });

  it("escapes text", () => {
    expect(renderVenn({ sets: ["A", "B"], layout: "overlap", values: { A: "x < 3 & y > \"2\"" } })).toContain(
      "x &lt; 3 &amp; y &gt; &quot;2&quot;"
    );
  });

  it("is deterministic and valid-looking SVG", () => {
    const drawing = { sets: ["A", "B"], layout: "overlap" as const, values: { A: "1" } };
    expect(renderVenn(drawing)).toBe(renderVenn(drawing));
    expect(renderVenn(drawing)).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*>.*<\/svg>$/);
  });

  it("rejects layouts that don't fit the number of sets", () => {
    expect(() => renderVenn({ sets: ["A", "B"], layout: "row" })).toThrow(/can't draw 2 sets as row/);
    expect(() => renderVenn({ sets: ["A", "B", "C"], layout: "nested" })).toThrow();
  });
});

describe("describeVenn", () => {
  it("describes the diagram for screen readers", () => {
    expect(describeVenn({ sets: ["A", "B"], layout: "overlap" })).toBe(
      "Venn diagram of sets A, B in the universal set; all sets overlap."
    );
    expect(describeVenn({ sets: ["A", "B", "C"], layout: "row", values: { A: "8", AB: "", none: "9, 10" } })).toBe(
      "Venn diagram of sets A, B, C in the universal set; A and C don't overlap. region A: 8; outside all sets: 9, 10."
    );
    expect(describeVenn({ sets: ["A", "B"], layout: "nested" })).toContain("B is inside A");
  });
});
