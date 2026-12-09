/**
 * Coordinate-grid diagrams for questions, as SVG strings: axes with a 1-unit grid, straight lines
 * ax + by = c clipped to the grid, curves through sampled points, a shaded region, labelled points;
 * and number lines with open or closed circles. Uses currentColor so it follows the page's text
 * colour. All text is escaped.
 */

export type Pt = [number, number];

export type Graph = {
  /** Axis ranges in grid units; whole numbers, min < 0 < max not required. */
  x: [number, number];
  y: [number, number];
  /** Lines ax + by = c; `label` is written near the end of the line inside the grid. */
  lines?: Array<{ a: number; b: number; c: number; dashed?: boolean; label?: string }>;
  /** Curves as polylines through points in grid units (sample them finely). */
  curves?: Array<{ points: Pt[]; label?: string }>;
  /** A shaded region (polygon in grid units) and an optional label at its centre, e.g. "R". */
  region?: { polygon: Pt[]; label?: string };
  points?: Array<{ at: Pt; label?: string }>;
};

const SIZE = 360;
const PAD = 30;

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const round = (n: number) => Math.round(n * 10) / 10;

/** Problems that stop the graph being drawn. Empty if drawable. */
export function validateGraph(graph: Graph): string[] {
  const problems: string[] = [];
  for (const [name, [lo, hi]] of [["x", graph.x], ["y", graph.y]] as const) {
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo >= hi) problems.push(`${name} range must be whole numbers, min < max`);
    if (hi - lo > 30) problems.push(`${name} range too wide for a 1-unit grid`);
  }
  for (const l of graph.lines ?? []) if (l.a === 0 && l.b === 0) problems.push("a line needs a or b");
  if (graph.region && graph.region.polygon.length < 3) problems.push("a region needs at least 3 corners");
  return problems;
}

/** Clips the line ax + by = c to the box; the two ends, or null if it misses the box. */
function clipLine(a: number, b: number, c: number, [x0, x1]: [number, number], [y0, y1]: [number, number]): [Pt, Pt] | null {
  const hits: Pt[] = [];
  const add = (p: Pt) => {
    if (p[0] < x0 - 1e-9 || p[0] > x1 + 1e-9 || p[1] < y0 - 1e-9 || p[1] > y1 + 1e-9) return;
    if (!hits.some((h) => Math.abs(h[0] - p[0]) < 1e-9 && Math.abs(h[1] - p[1]) < 1e-9)) hits.push(p);
  };
  if (b !== 0) {
    add([x0, (c - a * x0) / b]);
    add([x1, (c - a * x1) / b]);
  }
  if (a !== 0) {
    add([(c - b * y0) / a, y0]);
    add([(c - b * y1) / a, y1]);
  }
  return hits.length >= 2 ? [hits[0], hits[hits.length - 1]] : null;
}

export function renderGraph(graph: Graph): string {
  const problems = validateGraph(graph);
  if (problems.length) throw new Error(`can't draw graph: ${problems.join("; ")}`);
  const [x0, x1] = graph.x;
  const [y0, y1] = graph.y;
  // labelled lines need room outside the grid for their labels
  const side = (graph.lines ?? []).some((l) => l.label) ? 80 : PAD;
  const k = Math.min((SIZE - 2 * PAD) / (x1 - x0), (SIZE - 2 * PAD) / (y1 - y0));
  const width = Math.round((x1 - x0) * k + 2 * side);
  const top = (graph.lines ?? []).some((l) => l.label) ? PAD + 16 : PAD;
  const height = Math.round((y1 - y0) * k + PAD + top);
  const at = ([x, y]: Pt): Pt => [side + (x - x0) * k, height - PAD - (y - y0) * k];
  const pts = (ps: Pt[]) => ps.map((p) => at(p).map(round).join(",")).join(" ");
  const text = (p: Pt, value: string, extra = "") =>
    `<text x="${round(p[0])}" y="${round(p[1])}"${extra.includes("font-size") ? "" : ' font-size="13"'}${extra.includes("text-anchor") ? "" : ' text-anchor="middle"'} dominant-baseline="middle" fill="currentColor" stroke="none"${extra}>${escapeXml(value)}</text>`;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" font-family="serif" fill="none" stroke="currentColor" stroke-width="1.5">`
  ];
  // shaded region first, under everything
  if (graph.region) {
    parts.push(`<polygon points="${pts(graph.region.polygon)}" fill="currentColor" fill-opacity="0.15" stroke="none"/>`);
  }
  // grid
  for (let x = x0; x <= x1; x++) {
    const [a, b] = [at([x, y0]), at([x, y1])];
    parts.push(`<line x1="${round(a[0])}" y1="${round(a[1])}" x2="${round(b[0])}" y2="${round(b[1])}" stroke-width="0.4" stroke-opacity="0.5"/>`);
  }
  for (let y = y0; y <= y1; y++) {
    const [a, b] = [at([x0, y]), at([x1, y])];
    parts.push(`<line x1="${round(a[0])}" y1="${round(a[1])}" x2="${round(b[0])}" y2="${round(b[1])}" stroke-width="0.4" stroke-opacity="0.5"/>`);
  }
  // axes (where 0 is in range), with numbers every unit (every 2 when the range is wide)
  const step = (lo: number, hi: number) => (hi - lo > 14 ? 2 : 1);
  if (y0 <= 0 && 0 <= y1) {
    const [a, b] = [at([x0, 0]), at([x1, 0])];
    parts.push(`<line x1="${round(a[0])}" y1="${round(a[1])}" x2="${round(b[0])}" y2="${round(b[1])}" stroke-width="1.5"/>`);
    parts.push(text([b[0] + 12, b[1]], "x", ' font-style="italic"'));
    for (let x = x0; x <= x1; x++) if (x !== 0 && x % step(x0, x1) === 0) parts.push(text([at([x, 0])[0], at([x, 0])[1] + 12], String(x), ' font-size="11"'));
  }
  if (x0 <= 0 && 0 <= x1) {
    const [a, b] = [at([0, y0]), at([0, y1])];
    parts.push(`<line x1="${round(a[0])}" y1="${round(a[1])}" x2="${round(b[0])}" y2="${round(b[1])}" stroke-width="1.5"/>`);
    parts.push(text([b[0], b[1] - 12], "y", ' font-style="italic"'));
    for (let y = y0; y <= y1; y++) if (y !== 0 && y % step(y0, y1) === 0) parts.push(text([at([0, y])[0] - 12, at([0, y])[1]], String(y), ' font-size="11"'));
    if (y0 <= 0 && 0 <= y1) parts.push(text([at([0, 0])[0] - 10, at([0, 0])[1] + 12], "O", ' font-size="11" font-style="italic"'));
  }
  const topLabels: Array<{ x: number; half: number; row: number }> = [];
  for (const l of graph.lines ?? []) {
    const ends = clipLine(l.a, l.b, l.c, graph.x, graph.y);
    if (!ends) continue;
    const [p, q] = ends.map(at);
    parts.push(`<line x1="${round(p[0])}" y1="${round(p[1])}" x2="${round(q[0])}" y2="${round(q[1])}" stroke-width="2"${l.dashed ? ' stroke-dasharray="7 5"' : ""}/>`);
    if (l.label) {
      // just outside the grid, at the end that is higher (or, for a horizontal line, further right)
      const [e1, e2] = ends;
      const end = e1[1] !== e2[1] ? (e1[1] > e2[1] ? e1 : e2) : e1[0] > e2[0] ? e1 : e2;
      const s2 = at(end);
      if (Math.abs(end[1] - y1) < 1e-9) {
        // stack labels above the grid when they would overlap (about 6.5px per character)
        let row = 0;
        const half = (l.label.length * 6.5) / 2;
        while (topLabels.some((t) => t.row === row && Math.abs(t.x - s2[0]) < t.half + half + 4)) row += 1;
        topLabels.push({ x: s2[0], half, row });
        parts.push(text([s2[0], s2[1] - 10 - row * 14], l.label, ' font-size="12"'));
      }
      else if (Math.abs(end[0] - x1) < 1e-9) parts.push(text([s2[0] + 6, s2[1]], l.label, ' font-size="12" text-anchor="start"'));
      else if (Math.abs(end[0] - x0) < 1e-9) parts.push(text([s2[0] - 6, s2[1]], l.label, ' font-size="12" text-anchor="end"'));
      else parts.push(text([s2[0], s2[1] + 12], l.label, ' font-size="12"'));
    }
  }
  for (const c of graph.curves ?? []) {
    const inside = c.points.filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    if (inside.length < 2) continue;
    parts.push(`<polyline points="${pts(inside)}" stroke-width="2"/>`);
    if (c.label) {
      const last = at(inside[inside.length - 1]);
      parts.push(text([last[0] - 8, last[1] + (last[1] < height / 2 ? 14 : -14)], c.label, ' font-size="12"'));
    }
  }
  if (graph.region?.label) {
    const poly = graph.region.polygon;
    const centre: Pt = [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
    parts.push(text(at(centre), graph.region.label, ' font-size="16" font-weight="bold"'));
  }
  for (const p of graph.points ?? []) {
    const [x, y] = at(p.at);
    parts.push(`<circle cx="${round(x)}" cy="${round(y)}" r="3" fill="currentColor"/>`);
    if (p.label) parts.push(text([x + 10, y - 10], p.label, ' font-style="italic"'));
  }
  parts.push("</svg>");
  return parts.join("");
}

export type NumberLine = {
  min: number;
  max: number;
  /** Ends: a circle (closed = filled) at `at`, or an arrow to the edge with `at` = ±Infinity. */
  segments: Array<{ from: number; fromClosed?: boolean; to: number; toClosed?: boolean }>;
};

/** A number line from min to max (whole numbers marked) with solution segments drawn above it. */
export function renderNumberLine(line: NumberLine): string {
  if (!Number.isInteger(line.min) || !Number.isInteger(line.max) || line.min >= line.max || line.max - line.min > 20) {
    throw new Error("can't draw number line: min and max must be whole numbers, at most 20 apart");
  }
  const width = 400;
  const height = 80;
  const pad = 24;
  const k = (width - 2 * pad) / (line.max - line.min);
  const X = (v: number) => round(pad + (Math.max(line.min - 0.4, Math.min(line.max + 0.4, v)) - line.min) * k);
  const base = 55;
  const lift = 28;
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" font-family="serif" fill="none" stroke="currentColor" stroke-width="1.5">`,
    `<line x1="${pad - 10}" y1="${base}" x2="${width - pad + 10}" y2="${base}"/>`
  ];
  for (let v = line.min; v <= line.max; v++) {
    parts.push(`<line x1="${X(v)}" y1="${base - 5}" x2="${X(v)}" y2="${base + 5}"/>`);
    parts.push(`<text x="${X(v)}" y="${base + 18}" font-size="12" text-anchor="middle" fill="currentColor" stroke="none">${v}</text>`);
  }
  for (const s of line.segments) {
    const y = base - lift;
    const ends: Array<[number, boolean | undefined]> = [[s.from, s.fromClosed], [s.to, s.toClosed]];
    // the segment stops at the edge of each circle, so an open circle stays hollow
    const inset = (v: number, toward: number) => (Number.isFinite(v) ? X(v) + Math.sign(toward - v) * 5 : X(v));
    parts.push(`<line x1="${inset(s.from, s.to)}" y1="${y}" x2="${inset(s.to, s.from)}" y2="${y}" stroke-width="2"/>`);
    for (const [v, closed] of ends) {
      if (Number.isFinite(v)) {
        parts.push(`<line x1="${X(v)}" y1="${y}" x2="${X(v)}" y2="${base}" stroke-width="0.8" stroke-dasharray="2 2"/>`);
        parts.push(`<circle cx="${X(v)}" cy="${y}" r="5" fill="${closed ? "currentColor" : "none"}"/>`);
      } else {
        const tip = X(v);
        const dir = v > 0 ? -1 : 1;
        parts.push(`<polyline points="${tip + dir * 8},${y - 5} ${tip},${y} ${tip + dir * 8},${y + 5}" stroke-width="2"/>`);
      }
    }
  }
  parts.push("</svg>");
  return parts.join("");
}
