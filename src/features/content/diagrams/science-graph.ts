import { finish, line, path, r1, stroke, text, type Drawing } from "./svg";

/**
 * Plotted curves on a fine printed grid with titled axes, as in science papers: rate curves,
 * solubility and heating curves (and Physics motion graphs). Curves are told apart by line style and
 * letter, never colour. `renderGraph` (graph.ts) stays the one for coordinate geometry.
 */

export type Axis = { min: number; max: number; /** Units between numbered lines. */ major: number; /** Small squares per numbered line. */ minor: number; title: string };
export type Curve = {
  points: Array<[number, number]>;
  /** Written beside the curve at `labelAt` (an x value; default the last point). */
  label?: string;
  labelAt?: number;
  labelSide?: "above" | "below" | "left" | "right";
  style?: "solid" | "dashed" | "dotted";
};
export type ScienceGraph = {
  x: Axis;
  y: Axis;
  curves: Curve[];
  /** Straight lines such as tangents, end to end. */
  lines?: Array<{ from: [number, number]; to: [number, number] }>;
  /** Plotted results, drawn as crosses. */
  points?: Array<[number, number]>;
  height?: number;
};

const LEFT = 50;
const PLOT = 268;
const STYLES = { solid: "", dashed: ' stroke-dasharray="7 4"', dotted: ' stroke-dasharray="2 3"' };
const show = (v: number) => String(Math.round(v * 1e6) / 1e6).replace("-", "−");

export function validateScienceGraph(g: ScienceGraph): string[] {
  const problems: string[] = [];
  for (const [name, a] of [["x", g.x], ["y", g.y]] as const) {
    const n = (a.max - a.min) / a.major;
    if (!(n > 0) || Math.abs(n - Math.round(n)) > 1e-6) problems.push(`${name} axis must be a whole number of numbered lines`);
    if (n * a.minor > 60) problems.push(`${name} axis has too many small squares to read`);
    if (!a.title.trim()) problems.push(`${name} axis needs a title`);
  }
  const outside = ([x, y]: [number, number]) => x < g.x.min - 1e-9 || x > g.x.max + 1e-9 || y < g.y.min - 1e-9 || y > g.y.max + 1e-9;
  for (const c of g.curves) {
    if (c.points.length < 2) problems.push("a curve needs at least 2 points");
    if (c.points.some(outside)) problems.push(`curve ${c.label ?? ""} leaves the grid`);
  }
  if ((g.points ?? []).some(outside) || (g.lines ?? []).some((l) => outside(l.from) || outside(l.to))) problems.push("a point or line leaves the grid");
  if (g.curves.length > 1 && new Set(g.curves.map((c) => c.label)).size < g.curves.length) problems.push("several curves need different labels");
  return problems;
}

/** A curve's height at x, between its points; null where it isn't drawn. */
function valueAt(c: Curve, x: number): number | null {
  const i = c.points.findIndex((p) => p[0] >= x - 1e-9);
  if (i < 0 || c.points[0][0] > x + 1e-9) return null;
  const [b, a] = [c.points[i], c.points[Math.max(0, i - 1)]];
  return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}

export function scienceGraphDrawing(g: ScienceGraph): Drawing {
  const problems = validateScienceGraph(g);
  if (problems.length) throw new Error(`can't draw graph: ${problems.join("; ")}`);
  const h = g.height ?? 230;
  const top = 10;
  const X = (v: number) => LEFT + ((v - g.x.min) / (g.x.max - g.x.min)) * PLOT;
  const Y = (v: number) => top + h - ((v - g.y.min) / (g.y.max - g.y.min)) * h;
  const minor: string[] = [];
  const major: string[] = [];
  const body: string[] = [];
  const nx = Math.round((g.x.max - g.x.min) / g.x.major);
  const ny = Math.round((g.y.max - g.y.min) / g.y.major);
  for (let i = 0; i <= nx * g.x.minor; i += 1) (i % g.x.minor ? minor : major).push(`M${r1(LEFT + (i / (nx * g.x.minor)) * PLOT)} ${top}v${h}`);
  for (let i = 0; i <= ny * g.y.minor; i += 1) (i % g.y.minor ? minor : major).push(`M${LEFT} ${r1(top + (i / (ny * g.y.minor)) * h)}h${PLOT}`);
  body.push(stroke(minor.join(""), ' stroke-width=".5" stroke-opacity=".3"'), stroke(major.join(""), ' stroke-width=".8" stroke-opacity=".55"'));
  body.push(stroke(`M${LEFT} ${top}v${h}h${PLOT}`, ' stroke-width="1.8"'));
  // numbers on every numbered line, or every other one if they would crowd
  const every = nx > 8 ? 2 : 1;
  for (let i = 0; i <= nx; i += every) body.push(text(X(g.x.min + i * g.x.major), top + h + 13, show(g.x.min + i * g.x.major), { size: 13 }));
  for (let i = 0; i <= ny; i += 1) body.push(text(LEFT - 6, Y(g.y.min + i * g.y.major), show(g.y.min + i * g.y.major), { size: 13, anchor: "end" }));
  body.push(text(LEFT + PLOT / 2, top + h + 32, g.x.title), text(8, top + h / 2, g.y.title, { rotate: -90 }));
  for (const c of g.curves) {
    const pts = c.points.map(([x, y]) => [X(x), Y(y)] as const);
    body.push(stroke(path("M", ...pts[0], "L", ...pts.slice(1).flat()), ` stroke-width="2.2"${STYLES[c.style ?? "solid"]}`));
    if (c.label) {
      const at = c.labelAt ?? c.points[c.points.length - 1][0];
      const near = [at, valueAt(c, at) ?? c.points[0][1]] as const;
      const side = c.labelSide ?? "above";
      body.push(text(X(near[0]) + (side === "right" ? 13 : side === "left" ? -13 : 0), Y(near[1]) + { above: -12, below: 13, left: -5, right: 5 }[side], c.label, { size: 15, bold: true }));
    }
  }
  for (const l of g.lines ?? []) body.push(stroke(line(X(l.from[0]), Y(l.from[1]), X(l.to[0]), Y(l.to[1])), ' stroke-width="1.4"'));
  for (const [x, y] of g.points ?? []) body.push(stroke(`${line(X(x) - 4, Y(y) - 4, X(x) + 4, Y(y) + 4)}${line(X(x) - 4, Y(y) + 4, X(x) + 4, Y(y) - 4)}`, ' stroke-width="1.8"'));
  return { width: LEFT + PLOT + 10, height: top + h + 42, body: body.join("") };
}

/** The axes and the readings at the numbered x lines, so the graph can be used without seeing it. */
export function describeScienceGraph(g: ScienceGraph): string {
  const near = (c: Curve, x: number) => {
    const y = valueAt(c, x);
    if (y === null) return null;
    const step = g.y.major / g.y.minor / 2;
    return show(Math.round(y / step) * step);
  };
  const xs = Array.from({ length: Math.round((g.x.max - g.x.min) / g.x.major) + 1 }, (_, i) => g.x.min + i * g.x.major);
  const curves = g.curves.map((c) => `${c.label ? `Curve ${c.label}` : "The curve"}: ${xs.map((x) => [x, near(c, x)] as const).filter(([, y]) => y !== null).map(([x, y]) => `${y} at ${show(x)}`).join(", ")}.`);
  const lines = (g.lines ?? []).map((l) => `A straight line touches the curve and runs from (${show(l.from[0])}, ${show(l.from[1])}) to (${show(l.to[0])}, ${show(l.to[1])}).`);
  const points = g.points?.length ? [`Plotted crosses: ${g.points.map(([x, y]) => `(${show(x)}, ${show(y)})`).join(", ")}.`] : [];
  return [`Graph of ${g.y.title} (${show(g.y.min)} to ${show(g.y.max)}) against ${g.x.title} (${show(g.x.min)} to ${show(g.x.max)}).`, ...curves, ...lines, ...points].join(" ");
}

export const renderScienceGraph = (g: ScienceGraph) => finish(scienceGraphDrawing(g));
