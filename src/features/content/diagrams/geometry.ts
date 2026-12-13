/**
 * Geometry diagrams for questions, as SVG strings (backlog C-4): points,
 * segments, polygons, side and angle labels, right-angle marks, circles.
 * Drawn from the question's own numbers, scaled to fit, and labelled
 * "Diagram NOT accurately drawn" as on Pearson papers. Uses currentColor so
 * it follows the page's text colour. All text is escaped.
 */

export type Vec = [number, number];

export type Figure = {
  /** Named points in the figure's own units (y up, like a coordinate grid). */
  points: Record<string, Vec>;
  /** Closed shapes, by point names. */
  polygons?: string[][];
  /** Lines between two points; `dashed` for construction lines. */
  segments?: Array<{ from: string; to: string; dashed?: boolean }>;
  /** Text beside a side, on the outside of the figure. */
  sideLabels?: Array<{ from: string; to: string; text: string }>;
  /** Angle at `at` between rays to `from` and `to`: an arc with text, or a square for a right angle. */
  angles?: Array<{ at: string; from: string; to: string; text?: string; right?: boolean }>;
  circles?: Array<{ centre: string; radius: number }>;
  /** Point names shown next to their points: all (default), none (false), or only those listed. */
  showPointNames?: boolean | string[];
  /** Default true. */
  notAccurate?: boolean;
};

const WIDTH = 400;
const HEIGHT = 300;
const PAD = 36;

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const round = (n: number) => Math.round(n * 10) / 10;
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]];
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];
const length = (a: Vec) => Math.hypot(a[0], a[1]);
const unit = (a: Vec): Vec => {
  const l = length(a);
  return l === 0 ? [0, 0] : [a[0] / l, a[1] / l];
};

/** Problems with a figure (unknown point names, degenerate angles). Empty if drawable. */
export function validateFigure(figure: Figure): string[] {
  const problems: string[] = [];
  const known = (name: string, where: string) => {
    if (!(name in figure.points)) problems.push(`${where}: unknown point ${name}`);
  };
  if (Object.keys(figure.points).length === 0) problems.push("a figure needs at least one point");
  for (const [name, p] of Object.entries(figure.points)) {
    if (!p.every(Number.isFinite)) problems.push(`point ${name} isn't a finite position`);
  }
  figure.polygons?.forEach((poly, i) => {
    if (poly.length < 3) problems.push(`polygon ${i + 1} needs at least 3 points`);
    poly.forEach((n) => known(n, `polygon ${i + 1}`));
  });
  figure.segments?.forEach((s) => [s.from, s.to].forEach((n) => known(n, "segment")));
  figure.sideLabels?.forEach((s) => [s.from, s.to].forEach((n) => known(n, `side label "${s.text}"`)));
  figure.angles?.forEach((a) => {
    [a.at, a.from, a.to].forEach((n) => known(n, `angle at ${a.at}`));
    if (!a.text && !a.right) problems.push(`angle at ${a.at} needs text or right: true`);
  });
  if (Array.isArray(figure.showPointNames)) figure.showPointNames.forEach((n) => known(n, "point names"));
  figure.circles?.forEach((c) => {
    known(c.centre, "circle");
    if (!(c.radius > 0)) problems.push(`circle at ${c.centre} needs a positive radius`);
  });
  return problems;
}

export function renderFigure(figure: Figure): string {
  const problems = validateFigure(figure);
  if (problems.length) throw new Error(`can't draw figure: ${problems.join("; ")}`);

  // fit everything (points and circles) into the drawing area, same scale on both axes
  const extents: Vec[] = Object.values(figure.points);
  for (const c of figure.circles ?? []) {
    const [x, y] = figure.points[c.centre];
    extents.push([x - c.radius, y - c.radius], [x + c.radius, y + c.radius]);
  }
  const xs = extents.map((p) => p[0]);
  const ys = extents.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const bottom = figure.notAccurate === false ? 0 : 22;
  // side labels sit outside the shape: leave room for a label like "24.6 cm" beside a vertical side
  const padX = figure.sideLabels?.length ? 64 : PAD;
  const k = Math.min((WIDTH - 2 * padX) / (maxX - minX || 1), (HEIGHT - 2 * PAD - bottom) / (maxY - minY || 1));
  const offX = (WIDTH - (maxX - minX) * k) / 2;
  const offY = (HEIGHT - bottom - (maxY - minY) * k) / 2;
  // screen position (y down)
  const at = (name: string): Vec => {
    const [x, y] = figure.points[name];
    return [offX + (x - minX) * k, HEIGHT - bottom - offY - (y - minY) * k];
  };
  const centroid: Vec = (() => {
    const all = Object.keys(figure.points).map(at);
    return scale(all.reduce(add, [0, 0]), 1 / all.length);
  })();
  const text = (p: Vec, value: string, extra = "") =>
    `<text x="${round(p[0])}" y="${round(p[1])}"${extra.includes("font-size") ? "" : ' font-size="16"'} text-anchor="middle" dominant-baseline="middle" fill="currentColor" stroke="none"${extra}>${escapeXml(value)}</text>`;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" font-family="serif" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">`
  ];

  for (const poly of figure.polygons ?? []) {
    parts.push(`<polygon points="${poly.map((n) => at(n).map(round).join(",")).join(" ")}"/>`);
  }
  for (const s of figure.segments ?? []) {
    const [a, b] = [at(s.from), at(s.to)];
    parts.push(`<line x1="${round(a[0])}" y1="${round(a[1])}" x2="${round(b[0])}" y2="${round(b[1])}"${s.dashed ? ' stroke-dasharray="6 4"' : ""}/>`);
  }
  for (const c of figure.circles ?? []) {
    const [x, y] = at(c.centre);
    parts.push(`<circle cx="${round(x)}" cy="${round(y)}" r="${round(c.radius * k)}"/>`);
  }
  for (const a of figure.angles ?? []) {
    const o = at(a.at);
    const u = unit(sub(at(a.from), o));
    const v = unit(sub(at(a.to), o));
    if (a.right) {
      const s = 12;
      const p1 = add(o, scale(u, s));
      const p2 = add(p1, scale(v, s));
      const p3 = add(o, scale(v, s));
      parts.push(`<polyline points="${[p1, p2, p3].map((p) => p.map(round).join(",")).join(" ")}" stroke-width="1"/>`);
    } else {
      const r = 22;
      const p1 = add(o, scale(u, r));
      const p2 = add(o, scale(v, r));
      // the smaller angle: sweep direction from the cross product
      const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
      parts.push(`<path d="M ${round(p1[0])} ${round(p1[1])} A ${r} ${r} 0 0 ${sweep} ${round(p2[0])} ${round(p2[1])}" stroke-width="1"/>`);
    }
    if (a.text) {
      const bisector = unit(add(u, v));
      parts.push(text(add(o, scale(bisector, a.right ? 30 : 38)), a.text, ' font-size="14"'));
    }
  }
  for (const s of figure.sideLabels ?? []) {
    const [a, b] = [at(s.from), at(s.to)];
    const mid = scale(add(a, b), 0.5);
    const d = unit(sub(b, a));
    let normal: Vec = [-d[1], d[0]];
    // put the label on the side away from the middle of the shape the side belongs to (else of the figure)
    const own = figure.polygons?.find((poly) => poly.includes(s.from) && poly.includes(s.to));
    const c = own ? scale(own.map(at).reduce(add, [0, 0] as Vec), 1 / own.length) : centroid;
    if ((mid[0] - c[0]) * normal[0] + (mid[1] - c[1]) * normal[1] < 0) normal = scale(normal, -1);
    // clear the line by half the text's box in the normal direction (about 7px per character at size 14)
    const halfWidth = (s.text.length * 7) / 2;
    const clearance = 6 + Math.abs(normal[0]) * halfWidth + Math.abs(normal[1]) * 8;
    parts.push(text(add(mid, scale(normal, clearance)), s.text, ' font-size="14"'));
  }
  if (figure.showPointNames !== false) {
    const shown = Array.isArray(figure.showPointNames) ? figure.showPointNames : Object.keys(figure.points);
    for (const name of shown) {
      const p = at(name);
      const away = unit(sub(p, centroid));
      parts.push(text(add(p, scale(length(away) ? away : [0, -1], 14)), name, ' font-style="italic"'));
    }
  }
  if (figure.notAccurate !== false) {
    parts.push(
      `<text x="${WIDTH - 8}" y="${HEIGHT - 8}" font-size="12" text-anchor="end" fill="currentColor" stroke="none">Diagram NOT accurately drawn</text>`
    );
  }
  parts.push("</svg>");
  return parts.join("");
}
