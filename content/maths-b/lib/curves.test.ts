import { describe, expect, it } from "vitest";
import { drawCurve, rootsOf, roundTo, xValues, yAxis } from "./curves";

describe("curves", () => {
  it("makes x values without floating-point noise", () => {
    expect(xValues(0.5, 2, 0.5)).toEqual([0.5, 1, 1.5, 2]);
    expect(xValues(-0.3, 0.3, 0.1)).toEqual([-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]);
  });

  it("rounds without −0", () => {
    expect(Object.is(roundTo(-0.0001, 2), 0)).toBe(true);
    expect(roundTo(2.345, 1)).toBe(2.3);
  });

  it("finds real roots", () => {
    const r = rootsOf((x) => x * x - 2, -3, 3);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(-Math.SQRT2, 9);
    expect(r[1]).toBeCloseTo(Math.SQRT2, 9);
    expect(rootsOf((x) => x, 0, 1)).toEqual([0]);
    expect(rootsOf((x) => x * x + 1, -3, 3)).toEqual([]);
  });

  it("chooses a y axis that includes 0 with at most 20 grid lines", () => {
    expect(yAxis(-4, 10)).toEqual({ y: [-4, 10], step: 1 });
    expect(yAxis(-16, 30)).toEqual({ y: [-20, 30], step: 5 });
    expect(yAxis(3, 8)).toEqual({ y: [0, 8], step: 1 });
    expect(yAxis(0, 0)).toEqual({ y: [-1, 0], step: 1 });
    expect(() => yAxis(0, 5000)).toThrow();
  });

  it("draws the curve with the y-axis at x = 0", () => {
    const svg = drawCurve((x) => x + 1 / x, 0.5, 4, 0.5);
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain("<polyline");
    expect(svg).toContain(">y<");
  });
});
