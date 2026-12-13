import { describe, expect, it } from "vitest";
import { renderGraph, renderNumberLine, validateGraph } from "./graph";

describe("renderGraph", () => {
  it("draws labelled shapes", () => {
    const svg = renderGraph({ x: [-4, 4], y: [-4, 4], shapes: [{ polygon: [[1, 1], [3, 1], [1, 2]], label: "A" }, { polygon: [[-1, -1], [-3, -1], [-1, -2]] }] });
    expect(svg.match(/<polygon /g)).toHaveLength(2);
    expect(svg).toMatch(/font-weight="bold"[^>]*>A</);
  });

  it("draws axes, a grid, clipped lines, a curve, a shaded region and points", () => {
    const svg = renderGraph({
      x: [-2, 6],
      y: [-2, 8],
      lines: [
        { a: 1, b: 0, c: 4, label: "x = 4" },
        { a: -1, b: 1, c: 3, dashed: true, label: "y = x + 3" },
        { a: 1, b: 1, c: 40 } // misses the grid
      ],
      curves: [{ points: [[0, 0], [1, 1], [2, 4], [3, 9]], label: "y = x²" }, { points: [[10, 10]] }],
      region: { polygon: [[0, 3], [4, 7], [4, 0], [0, 0]], label: "R" },
      points: [{ at: [1, 2], label: "A" }, { at: [2, 2] }]
    });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain("x = 4");
    expect(svg).toContain("stroke-dasharray");
    expect(svg).toContain("fill-opacity");
    expect(svg).toContain(">R<");
    expect(svg).toContain(">A<");
    expect(svg).toContain("y = x²");
    expect(svg).toMatchSnapshot();
  });

  it("draws a graph without the origin and with a wide range", () => {
    const svg = renderGraph({ x: [2, 20], y: [3, 9], lines: [{ a: 0, b: 1, c: 5 }] });
    expect(svg).not.toContain(">O<");
    const both = renderGraph({ x: [-15, 15], y: [-1, 20] });
    expect(both).toContain(">O<");
  });

  it("draws grid steps and axis names", () => {
    const svg = renderGraph({ x: [0, 280], y: [0, 25], step: { x: 20, y: 5 }, axisNames: { x: "t", y: "v" }, lines: [{ a: 1, b: -10, c: 0 }] });
    expect(svg).toContain(">280<");
    expect(svg).toContain(">20<");
    expect(svg).toContain(">t<");
    expect(svg).toContain(">v<");
    // 14 cells across and 5 up: 15 + 6 grid lines
    expect(svg.match(/stroke-width="0.4"/g)).toHaveLength(21);
    // more than 14 cells: numbers on every other line
    const wide = renderGraph({ x: [0, 300], y: [0, 25], step: { x: 20, y: 5 } });
    expect(wide).toContain(">40<");
    expect(wide).not.toContain(">60<");
    expect(validateGraph({ x: [0, 35], y: [0, 10], step: { x: 10 } })).toEqual(["x range must be multiples of the step, min < max"]);
    expect(validateGraph({ x: [0, 400], y: [0, 10], step: { x: 10 } })).toEqual(["x range too wide: at most 30 grid lines"]);
    expect(validateGraph({ x: [0, 4], y: [0, 10], step: { y: 0 } })).toEqual(["y step must be positive"]);
  });

  it("stretches cells to fill the plot and labels every n units", () => {
    const svg = renderGraph({ x: [-3, 3], y: [-10, 30], step: { x: 0.5, y: 5 }, cells: "fill", labelEvery: { x: 1 } });
    expect(svg).toContain('viewBox="0 0 360 360"');
    expect(svg).toContain(">2<");
    expect(svg).not.toContain(">2.5<");
    expect(svg).toContain(">25<");
  });

  it("refuses graphs it can't draw", () => {
    expect(validateGraph({ x: [3, 3], y: [0, 40], lines: [{ a: 0, b: 0, c: 1 }], region: { polygon: [[0, 0]] } })).toHaveLength(4);
    expect(validateGraph({ x: [0, 4], y: [0, 4], shapes: [{ polygon: [[0, 0], [1, 1]] }] })).toEqual(["a shape needs at least 3 corners"]);
    expect(() => renderGraph({ x: [0.5, 3], y: [0, 3] })).toThrow();
  });
});

describe("renderNumberLine", () => {
  it("draws closed and open circles and arrows", () => {
    const svg = renderNumberLine({
      min: -5,
      max: 5,
      segments: [
        { from: -Infinity, to: -2, toClosed: true },
        { from: 3, fromClosed: false, to: Infinity }
      ]
    });
    expect(svg).toContain('fill="currentColor"');
    expect(svg).toContain('fill="none"');
    expect(svg).toContain("polyline");
    expect(svg).toMatchSnapshot();
    expect(() => renderNumberLine({ min: 0, max: 30, segments: [] })).toThrow();
  });
  it("accepts decimal steps that don't divide exactly in floating point", () => {
    const graph = { x: [0, 60] as [number, number], y: [0, 0.35] as [number, number], step: { x: 10, y: 0.05 } };
    expect(validateGraph(graph)).toEqual([]);
    const svg = renderGraph(graph);
    // 7 + 1 horizontal grid lines and 6 + 1 vertical ones
    expect((svg.match(/stroke-width="0.4"/g) ?? []).length).toBe(15);
  });
});
