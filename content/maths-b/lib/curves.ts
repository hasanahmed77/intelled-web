// Helpers for graphs-of-functions templates: tables of values, real roots, axes that fit a curve,
// and the drawn graph.
import { renderGraph, type Pt } from "@/features/content/diagrams/graph";

export type Fn = (x: number) => number;

/** x values from a to b in steps of h (rounded to avoid 0.30000000000000004). */
export function xValues(a: number, b: number, h: number): number[] {
  const out: number[] = [];
  for (let i = 0; a + i * h <= b + 1e-9; i++) out.push(Math.round((a + i * h) * 1e6) / 1e6);
  return out;
}

/** Rounds to d decimal places, without −0. */
export const roundTo = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d + 0;

/** Real roots of f on [a, b], by sign changes on a fine grid then bisection. */
export function rootsOf(f: Fn, a: number, b: number, n = 2000): number[] {
  const roots: number[] = [];
  let x0 = a;
  let y0 = f(a);
  if (y0 === 0) roots.push(a);
  for (let i = 1; i <= n; i++) {
    const x1 = a + ((b - a) * i) / n;
    const y1 = f(x1);
    if (y1 === 0) roots.push(x1);
    else if (y0 !== 0 && Math.sign(y0) !== Math.sign(y1)) {
      let [lo, hi] = [x0, x1];
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid;
        else hi = mid;
      }
      roots.push((lo + hi) / 2);
    }
    [x0, y0] = [x1, y1];
  }
  return roots;
}

/** A y range and grid step that fit [min, max] with at most 30 grid lines (step 1, 2, 5, 10 or 20). */
export function yAxis(min: number, max: number): { y: [number, number]; step: number } {
  for (const step of [1, 2, 5, 10, 20, 50]) {
    const lo = Math.floor(Math.min(0, min) / step) * step;
    const hi = Math.ceil(Math.max(0, max) / step) * step;
    if ((hi - lo) / step <= 20) return { y: [lo === hi ? lo - step : lo, hi], step };
  }
  throw new Error("y range too large to draw");
}

/** The curve y = f(x) on [a, b] (x grid step h), with any straight lines, as an SVG graph. */
export function drawCurve(f: Fn, a: number, b: number, h: number, extra: { lines?: Array<{ a: number; b: number; c: number; dashed?: boolean; label?: string }> } = {}): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= 400; i++) {
    const x = a + ((b - a) * i) / 400;
    pts.push([x, f(x)]);
  }
  const ys = pts.map(([, y]) => y);
  const { y, step } = yAxis(Math.min(...ys), Math.max(...ys));
  // half-unit x grid lines when the step is 1, so solutions can be read to 1 d.p.; numbers on whole units
  const sx = h === 1 ? 0.5 : h;
  // the y-axis is drawn at x = 0, so the graph starts there even when the curve starts later
  return renderGraph({ x: [Math.min(0, a), b], y, step: { x: sx, y: step }, labelEvery: { x: 1 }, cells: "fill", curves: [{ points: pts }], lines: extra.lines });
}
