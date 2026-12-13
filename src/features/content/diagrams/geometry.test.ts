import { describe, expect, it } from "vitest";
import { renderFigure, validateFigure, type Figure } from "@/features/content/diagrams/geometry";

const triangle: Figure = {
  points: { A: [0, 0], B: [8, 0], C: [0, 6] },
  polygons: [["A", "B", "C"]],
  sideLabels: [
    { from: "A", to: "B", text: "8 cm" },
    { from: "A", to: "C", text: "6 cm" },
    { from: "B", to: "C", text: "x cm" }
  ],
  angles: [
    { at: "A", from: "B", to: "C", right: true },
    { at: "B", from: "A", to: "C", text: "θ" }
  ]
};

/** Every x/y coordinate in the SVG, to check nothing is drawn off the canvas. */
const coords = (svg: string) =>
  [...svg.matchAll(/\b(?:x|y|x1|y1|x2|y2|cx|cy)="(-?[\d.]+)"/g)].map((m) => Number(m[1]));

describe("renderFigure", () => {
  it("draws a right-angled triangle Pearson style", () => {
    const svg = renderFigure(triangle);
    expect(svg).toContain("<polygon");
    expect(svg).toContain("Diagram NOT accurately drawn");
    expect(svg).toContain("<polyline"); // right-angle mark
    expect(svg).toContain("<path"); // angle arc
    for (const label of ["8 cm", "6 cm", "x cm", "θ", ">A<", ">B<", ">C<"]) expect(svg).toContain(label);
    expect(coords(svg).every((n) => n >= 0 && n <= 400)).toBe(true);
    expect(svg).toMatchSnapshot();
  });

  it("keeps side labels outside the shape", () => {
    const svg = renderFigure({ ...triangle, angles: [], showPointNames: false });
    // hypotenuse label sits beyond the hypotenuse, away from the right angle at A (bottom-left)
    const label = svg.match(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>x cm</)!;
    const a = svg.match(/<polygon points="([\d.]+),([\d.]+)/)!;
    expect(Number(label[1])).toBeGreaterThan(Number(a[1]));
    expect(Number(label[2])).toBeLessThan(Number(a[2]));
  });

  it("puts a side label outside its own shape when there are two shapes", () => {
    // left triangle's sloping side CB: the label goes up-right of it, not down into the triangle
    const svg = renderFigure({
      points: { A: [0, 0], B: [4, 0], C: [2, 2], P: [6, 0], Q: [12, 0], R: [9, 3] },
      polygons: [["A", "B", "C"], ["P", "Q", "R"]],
      sideLabels: [{ from: "C", to: "B", text: "side" }],
      showPointNames: false
    });
    const label = svg.match(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>side</)!;
    const tri = svg.match(/<polygon points="([\d.]+),([\d.]+) ([\d.]+),([\d.]+) ([\d.]+),([\d.]+)"/)!.slice(1).map(Number);
    const mid = [(tri[2] + tri[4]) / 2, (tri[3] + tri[5]) / 2];
    expect(Number(label[1])).toBeGreaterThan(mid[0]);
    expect(Number(label[2])).toBeLessThan(mid[1]);
  });

  it("shows only the point names listed", () => {
    const svg = renderFigure({ points: { A: [0, 0], B: [4, 0], M: [2, 0], C: [2, 3] }, polygons: [["A", "B", "C"]], showPointNames: ["A", "B", "C"] });
    expect(svg).toMatch(/>A</);
    expect(svg).toMatch(/>C</);
    expect(svg).not.toMatch(/>M</);
    expect(validateFigure({ points: { A: [0, 0] }, showPointNames: ["Z"] })).toEqual(["point names: unknown point Z"]);
  });

  it("escapes text and can drop the note", () => {
    const svg = renderFigure({ points: { P: [0, 0], Q: [1, 1] }, segments: [{ from: "P", to: "Q", dashed: true }], sideLabels: [{ from: "P", to: "Q", text: "<b>&" }], notAccurate: false });
    expect(svg).toContain("&lt;b&gt;&amp;");
    expect(svg).toContain("stroke-dasharray");
    expect(svg).not.toContain("NOT accurately");
  });

  it("fits circles inside the canvas", () => {
    const svg = renderFigure({ points: { O: [0, 0], A: [5, 0] }, circles: [{ centre: "O", radius: 5 }], segments: [{ from: "O", to: "A" }] });
    const [, cx, cy, r] = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/)!.map(Number);
    expect(cx - r).toBeGreaterThanOrEqual(0);
    expect(cy - r).toBeGreaterThanOrEqual(0);
    expect(cx + r).toBeLessThanOrEqual(400);
    expect(cy + r).toBeLessThanOrEqual(300);
  });

  it("reports broken figures instead of drawing them", () => {
    const bad: Figure = {
      points: { A: [0, 0], B: [Number.NaN, 1] },
      polygons: [["A", "B"]],
      segments: [{ from: "A", to: "Z" }],
      angles: [{ at: "A", from: "B", to: "Z" }],
      circles: [{ centre: "A", radius: 0 }]
    };
    expect(validateFigure(bad)).toEqual([
      "point B isn't a finite position",
      "polygon 1 needs at least 3 points",
      "segment: unknown point Z",
      "angle at A: unknown point Z",
      "angle at A needs text or right: true",
      "circle at A needs a positive radius"
    ]);
    expect(() => renderFigure(bad)).toThrow(/can't draw figure/);
    expect(validateFigure({ points: {} })).toEqual(["a figure needs at least one point"]);
  });
});
