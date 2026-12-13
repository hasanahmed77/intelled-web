import { describe, expect, it } from "vitest";
import { project, renderFigure, validateFigure, type Figure } from "@/features/content/diagrams/geometry";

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

describe("Further Pure figures (C-5)", () => {
  it("draws a shaded sector, a segment and an arc inside the canvas", () => {
    const svg = renderFigure({
      points: { O: [0, 0], A: [5, 0], B: [5 * Math.cos(1.2), 5 * Math.sin(1.2)] },
      arcs: [
        { centre: "O", radius: 5, from: 0, to: (1.2 * 180) / Math.PI, kind: "sector", shaded: true },
        { centre: "O", radius: 5, from: 200, to: 300, kind: "segment" },
        { centre: "O", radius: 3, from: 90, to: 400 - 60, dashed: true }
      ]
    });
    expect(svg.match(/<path d="M [^"]+ L [^"]+ A [^"]+ Z" fill="currentColor"/)).not.toBeNull(); // sector, tinted
    expect(svg).toMatch(/<path d="M [\d. ]+ A [\d. ]+ 0 0 0 [\d. ]+ Z"\/>/); // segment closed by its chord
    expect(svg).toMatch(/A [\d.]+ [\d.]+ 0 1 0 [^"]+" stroke-dasharray/); // a reflex arc takes the long way round
    expect(coords(svg).every((n) => n >= 0 && n <= 400)).toBe(true);
    expect(svg).toMatchSnapshot();
  });

  it("puts arrowheads on vectors and tints shaded regions", () => {
    const svg = renderFigure({
      points: { O: [0, 0], A: [4, 1], B: [1, 3] },
      segments: [{ from: "O", to: "A", arrow: "middle" }, { from: "O", to: "B", arrow: "end" }],
      shaded: [["O", "A", "B"]]
    });
    expect(svg.match(/fill="currentColor" stroke-width="1"/g)).toHaveLength(2);
    expect(svg).toContain('fill-opacity="0.15" stroke="none"');
  });

  it("projects a cuboid and draws a cylinder base with its back half hidden", () => {
    const p = project({ A: [0, 0, 0], B: [4, 0, 0], E: [0, 3, 0], H: [0, 0, 2] });
    expect(p.A).toEqual([0, 0]);
    expect(p.B).toEqual([4, 0]);
    expect(p.H).toEqual([0, 2]);
    expect(p.E[0]).toBeCloseTo(1.5 * Math.cos((35 * Math.PI) / 180));
    expect(p.E[1]).toBeCloseTo(1.5 * Math.sin((35 * Math.PI) / 180));
    expect(project({ P: [0, 2, 0] }, { angle: 90, depth: 1 }).P[1]).toBeCloseTo(2);

    const svg = renderFigure({ points: { C: [0, 0], T: [0, 5] }, ellipses: [{ centre: "C", rx: 3, ry: 1, hiddenBack: true }] });
    const halves = svg.match(/<path d="M [^"]+"( stroke-dasharray="6 4")?\/>/g)!;
    expect(halves).toHaveLength(2);
    expect(halves[0]).not.toContain("dasharray");
    expect(halves[1]).toContain("dasharray");
  });

  it("reports bad arcs, ellipses and shaded regions", () => {
    expect(
      validateFigure({
        points: { O: [0, 0], A: [1, 0] },
        arcs: [{ centre: "O", radius: 0, from: 10, to: 10 }],
        ellipses: [{ centre: "Q", rx: 1, ry: 0 }],
        shaded: [["O", "A"]]
      })
    ).toEqual([
      "shaded region 1 needs at least 3 points",
      "arc at O needs a positive radius",
      "arc at O needs 0 < to − from < 360",
      "ellipse: unknown point Q",
      "ellipse at Q needs positive radii"
    ]);
  });
});
