import { vennRegionKeys } from "@/features/marking/answers/venn";
import type { VennLayout } from "@/features/marking/types";

/**
 * Draws a Venn diagram as an SVG string, Pearson style: a rectangle for the
 * universal set (ℰ), labelled circles, and optional values in each region.
 * Uses currentColor so it follows the page's text colour (light or dark).
 */

type Point = { x: number; y: number };
type Circle = Point & { r: number; label: Point };
type Geometry = { circles: Circle[]; regions: Record<string, Point> };

const WIDTH = 400;
const HEIGHT = 260;

/** Circle positions and a label point inside each region, per layout. */
function geometry(sets: readonly string[], layout: VennLayout): Geometry {
  const [a, b, c] = sets;
  if (layout === "nested") {
    return {
      circles: [
        { x: 195, y: 135, r: 105, label: { x: 105, y: 50 } },
        { x: 230, y: 145, r: 55, label: { x: 255, y: 82 } }
      ],
      regions: { [a]: { x: 135, y: 135 }, [`${a}${b}`]: { x: 230, y: 150 }, none: { x: 360, y: 235 } }
    };
  }
  if (layout === "row") {
    return {
      circles: [
        { x: 95, y: 125, r: 75, label: { x: 40, y: 50 } },
        { x: 205, y: 125, r: 75, label: { x: 205, y: 38 } },
        { x: 315, y: 125, r: 75, label: { x: 370, y: 50 } }
      ],
      regions: {
        [a]: { x: 70, y: 130 },
        [`${a}${b}`]: { x: 150, y: 130 },
        [b]: { x: 205, y: 130 },
        [`${b}${c}`]: { x: 260, y: 130 },
        [c]: { x: 340, y: 130 },
        none: { x: 365, y: 240 }
      }
    };
  }
  if (sets.length === 2) {
    return {
      circles: [
        { x: 160, y: 130, r: 85, label: { x: 95, y: 55 } },
        { x: 240, y: 130, r: 85, label: { x: 305, y: 55 } }
      ],
      regions: { [a]: { x: 118, y: 135 }, [b]: { x: 282, y: 135 }, [`${a}${b}`]: { x: 200, y: 135 }, none: { x: 365, y: 240 } }
    };
  }
  return {
    circles: [
      { x: 165, y: 102, r: 72, label: { x: 105, y: 38 } },
      { x: 235, y: 102, r: 72, label: { x: 295, y: 38 } },
      { x: 200, y: 165, r: 72, label: { x: 200, y: 252 } }
    ],
    regions: {
      [a]: { x: 128, y: 88 },
      [b]: { x: 272, y: 88 },
      [c]: { x: 200, y: 205 },
      [`${a}${b}`]: { x: 200, y: 72 },
      [`${a}${c}`]: { x: 155, y: 150 },
      [`${b}${c}`]: { x: 245, y: 150 },
      [`${a}${b}${c}`]: { x: 200, y: 123 },
      none: { x: 365, y: 240 }
    }
  };
}

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Splits a long list of elements into lines of at most `perLine` items. */
function lines(value: string, perLine = 3): string[] {
  const items = value.split(",").map((s) => s.trim()).filter(Boolean);
  if (items.length <= perLine) return [items.join(", ")];
  const out: string[] = [];
  for (let i = 0; i < items.length; i += perLine) out.push(items.slice(i, i + perLine).join(", "));
  return out;
}

export type VennDrawing = {
  sets: string[];
  layout: VennLayout;
  /** Text to show in regions, keyed like answer regions ("A", "AB", "none"). */
  values?: Record<string, string>;
};

export function renderVenn(drawing: VennDrawing): string {
  const { sets, layout } = drawing;
  const keys = vennRegionKeys(sets, layout);
  if (keys.length === 0) throw new Error(`can't draw ${sets.length} sets as ${layout}`);
  const g = geometry(sets, layout);
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" font-family="serif" fill="none" stroke="currentColor">`,
    `<rect x="4" y="4" width="${WIDTH - 8}" height="${HEIGHT - 8}" stroke-width="1.5"/>`,
    `<text x="16" y="28" font-size="18" font-style="italic" fill="currentColor" stroke="none">ℰ</text>`
  ];
  g.circles.forEach((circle, i) => {
    parts.push(`<circle cx="${circle.x}" cy="${circle.y}" r="${circle.r}" stroke-width="1.5"/>`);
    parts.push(
      `<text x="${circle.label.x}" y="${circle.label.y}" font-size="18" font-style="italic" text-anchor="middle" fill="currentColor" stroke="none">${escapeXml(sets[i])}</text>`
    );
  });
  for (const key of keys) {
    const value = drawing.values?.[key];
    if (!value) continue;
    const at = g.regions[key];
    // overlap regions are narrow: at most 2 items per line there
    const rows = lines(value, key.length > 1 && key !== "none" ? 2 : 3);
    const top = at.y - ((rows.length - 1) * 16) / 2;
    const tspans = rows
      .map((row, i) => `<tspan x="${at.x}" y="${top + i * 16}">${escapeXml(row)}</tspan>`)
      .join("");
    parts.push(
      `<text font-size="15" text-anchor="middle" dominant-baseline="middle" fill="currentColor" stroke="none" data-region="${escapeXml(key)}">${tspans}</text>`
    );
  }
  parts.push("</svg>");
  return parts.join("");
}

/** Plain-language description for screen readers (the alt text). */
export function describeVenn(drawing: VennDrawing): string {
  const names = drawing.sets.join(", ");
  const shape =
    drawing.layout === "nested"
      ? `${drawing.sets[1]} is inside ${drawing.sets[0]}`
      : drawing.layout === "row"
        ? `${drawing.sets[0]} and ${drawing.sets[2]} don't overlap`
        : "all sets overlap";
  const values = drawing.values
    ? Object.entries(drawing.values)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k === "none" ? "outside all sets" : `region ${k}`}: ${v}`)
        .join("; ")
    : "";
  return `Venn diagram of sets ${names} in the universal set; ${shape}.${values ? ` ${values}.` : ""}`;
}
