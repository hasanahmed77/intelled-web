/**
 * Shared pieces for the science diagrams: a drawing is a size and some SVG markup, so drawings can
 * be put side by side, in lettered panels, or finished as one <svg>. Lines and text use
 * currentColor (the page's text colour), nothing relies on colour, and all text is escaped.
 * Markup is kept short because it is stored with every published question.
 */

export type Drawing = { width: number; height: number; body: string };

/** Diagrams are shown about 300px wide on a phone, so canvases are this wide and text is 13 or more. */
export const CANVAS = 340;
export const MIN_TEXT = 13;

export function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** One decimal place is plenty at this size, and keeps the markup short. */
export const r1 = (n: number) => {
  const v = Math.round(n * 10) / 10;
  return v === 0 ? 0 : v;
};

type TextOptions = { size?: number; anchor?: "start" | "middle" | "end"; bold?: boolean; italic?: boolean; rotate?: number };

/** Text centred on its point (or starting/ending there). */
export function text(x: number, y: number, value: string, { size = 14, anchor = "middle", bold, italic, rotate }: TextOptions = {}): string {
  if (size < MIN_TEXT) throw new Error(`diagram text "${value}" is too small to read on a phone`);
  // a third of the size below the middle centres capitals and digits, without relying on dominant-baseline
  const attrs = [
    anchor === "middle" ? "" : ` text-anchor="${anchor}"`,
    size === 14 ? "" : ` font-size="${size}"`,
    bold ? ' font-weight="bold"' : "",
    italic ? ' font-style="italic"' : "",
    rotate ? ` transform="rotate(${rotate} ${r1(x)} ${r1(y)})"` : ""
  ].join("");
  return `<text x="${r1(x)}" y="${r1(y + size * 0.35)}" fill="currentColor" stroke="none"${attrs}>${raised(value, size)}</text>`;
}

/** Superscript and subscript characters as real raised and lowered digits: many fonts draw them too small or not at all. */
function raised(value: string, size: number): string {
  const [UP, DOWN] = ["⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", "₀₁₂₃₄₅₆₇₈₉"];
  const runs = value.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+|[₀-₉]+|[^⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀-₉]+/g) ?? [];
  let shift = 0;
  return runs
    .map((run) => {
      const set = UP.includes(run[0]) ? UP : DOWN.includes(run[0]) ? DOWN : null;
      const to = set === UP ? -r1(size * 0.36) : set === DOWN ? 4 : 0;
      const dy = r1(to - shift);
      shift = to;
      if (!set && !dy) return escapeXml(run);
      return `<tspan${dy ? ` dy="${dy}"` : ""}${set ? ` font-size="${r1(size * 0.78)}"` : ""}>${set ? [...run].map((ch) => "0123456789+−"[set.indexOf(ch)]).join("") : escapeXml(run)}</tspan>`;
    })
    .join("");
}

/** A formula with its numbers as subscripts ("C6H5"), its first letter centred on the point. */
export function formulaText(x: number, y: number, formula: string, size = 16): string {
  const runs = formula.split(/(\d+)/).filter(Boolean);
  const body = runs.map((r, i) => (/\d/.test(r) ? `<tspan dy="4" font-size="12">${r}</tspan>` : i ? `<tspan dy="-4">${escapeXml(r)}</tspan>` : escapeXml(r)));
  return text(x - size * 0.36, y, "", { size, anchor: "start" }).replace("></text>", `>${body.join("")}</text>`);
}

/** A path from plain commands, numbers rounded: path("M", 1, 2, "L", 3, 4). */
export function path(...parts: Array<string | number>): string {
  return parts.map((p) => (typeof p === "number" ? r1(p) : p)).join(" ").replace(/ ?([A-Za-z]) ?/g, "$1");
}
export const line = (x1: number, y1: number, x2: number, y2: number) => path("M", x1, y1, "L", x2, y2);
export const stroke = (d: string, attrs = "") => `<path d="${d}"${attrs}/>`;
export const circle = (x: number, y: number, r: number, attrs = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${attrs}/>`;
export const rect = (x: number, y: number, w: number, h: number, attrs = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${attrs}/>`;

export const DASH = ' stroke-dasharray="6 4"';
export const SOLID = ' fill="currentColor"';
/** A light tint, for liquids and shaded areas. */
export const TINT = ' fill="currentColor" fill-opacity=".18" stroke="none"';
export const THIN = ' stroke-width=".8"';

/** An arrow from one point to another, with a filled head. */
export function arrow(x1: number, y1: number, x2: number, y2: number, head = 8): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const wing = (s: number) => [x2 - head * Math.cos(a + s * 0.42), y2 - head * Math.sin(a + s * 0.42)];
  const [p, q] = [wing(1), wing(-1)];
  return stroke(line(x1, y1, x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8)) + stroke(path("M", x2, y2, "L", ...p, "L", ...q, "Z"), SOLID);
}

/** A label joined to the part it names by a thin line. */
export function pointer(label: string, from: [number, number], to: [number, number], options: TextOptions = {}): string {
  const gap = from[0] === to[0] ? 0 : from[0] < to[0] ? 6 : -6;
  const anchor = options.anchor ?? (gap > 0 ? "end" : gap < 0 ? "start" : "middle");
  return text(from[0], from[1], label, { ...options, anchor }) + stroke(line(from[0] + gap, from[1], to[0], to[1]), THIN);
}

export function move(d: Drawing, x: number, y: number): string {
  return x || y ? `<g transform="translate(${r1(x)} ${r1(y)})">${d.body}</g>` : d.body;
}

/** Centres a drawing on a wider canvas, so small drawings aren't blown up to the page's width. */
export function onCanvas(d: Drawing, width = CANVAS): Drawing {
  return d.width >= width ? d : { width, height: d.height, body: move(d, (width - d.width) / 2, 0) };
}

/** Drawings side by side, centred vertically. */
export function row(drawings: Drawing[], gap = 20): Drawing {
  const height = Math.max(...drawings.map((d) => d.height));
  let x = 0;
  const body = drawings.map((d) => {
    const out = move(d, x, (height - d.height) / 2);
    x += d.width + gap;
    return out;
  });
  return { width: x - gap, height, body: body.join("") };
}

/** Drawings with a caption under (or a letter over) each, in a grid whose cells share one size. */
export function panels(items: Array<{ label: string; drawing: Drawing }>, { columns = 2, gap = 14, under = false }: { columns?: number; gap?: number; under?: boolean } = {}): Drawing {
  const w = Math.max(...items.map((i) => i.drawing.width));
  const rows = Math.ceil(items.length / columns);
  const heights = Array.from({ length: rows }, (_, r) => Math.max(...items.slice(r * columns, (r + 1) * columns).map((i) => i.drawing.height)));
  const LABEL = 24;
  let y = 0;
  const body: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    items.slice(r * columns, (r + 1) * columns).forEach((item, c) => {
      const x = c * (w + gap);
      const d = item.drawing;
      const top = under ? y : y + LABEL;
      body.push(move(d, x + (w - d.width) / 2, top + (heights[r] - d.height) / 2));
      body.push(text(x + w / 2, under ? y + heights[r] + 13 : y + 10, item.label, { size: 15, bold: !under }));
    });
    y += heights[r] + LABEL + gap;
  }
  return { width: columns * w + (columns - 1) * gap, height: y - gap, body: body.join("") };
}

/** The finished SVG, on a canvas at least CANVAS wide with a small margin. */
export function finish(d: Drawing, margin = 6): string {
  const c = onCanvas(d, CANVAS - 2 * margin);
  const [w, h] = [Math.ceil(c.width + 2 * margin), Math.ceil(c.height + 2 * margin)];
  // the font and anchor set here are inherited, so each <text> stays short
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margin} ${-margin} ${w} ${h}" width="${w}" height="${h}" role="img" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" font-family="sans-serif" font-size="14" text-anchor="middle">` +
    `${c.body}</svg>`
  );
}
