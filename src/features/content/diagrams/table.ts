/**
 * Tables of values for questions, as SVG strings (e.g. x and y rows with some y cells blank), and a
 * helper that stacks two diagrams vertically (a table above a graph). Uses currentColor so it
 * follows the page's text colour. All text is escaped.
 */

export type ValueTable = {
  /** Rows, each with a label (e.g. "x", "y") and its cells; null is a blank cell. */
  rows: Array<{ label: string; values: Array<number | string | null> }>;
};

function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const cellText = (v: number | string) => (typeof v === "number" ? String(v).replace("-", "−") : v);

export function renderValueTable(table: ValueTable): string {
  const n = table.rows[0]?.values.length ?? 0;
  if (n === 0 || table.rows.some((r) => r.values.length !== n)) throw new Error("can't draw table: rows need the same, non-zero number of cells");
  const longest = Math.max(...table.rows.flatMap((r) => r.values.map((v) => (v === null ? 0 : cellText(v).length))));
  const cw = Math.max(36, 9 * longest + 12);
  const lw = Math.max(36, 9 * Math.max(...table.rows.map((r) => r.label.length)) + 12);
  const rh = 30;
  const width = lw + n * cw + 2;
  const height = table.rows.length * rh + 2;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" font-family="serif" fill="none" stroke="currentColor" stroke-width="1">`,
    `<rect x="1" y="1" width="${width - 2}" height="${height - 2}"/>`
  ];
  for (let r = 1; r < table.rows.length; r++) parts.push(`<line x1="1" y1="${1 + r * rh}" x2="${width - 1}" y2="${1 + r * rh}"/>`);
  for (let c = 0; c < n; c++) parts.push(`<line x1="${1 + lw + c * cw}" y1="1" x2="${1 + lw + c * cw}" y2="${height - 1}"/>`);
  table.rows.forEach((row, r) => {
    const y = 1 + r * rh + rh / 2;
    parts.push(`<text x="${1 + lw / 2}" y="${y}" font-size="14" font-style="italic" text-anchor="middle" dominant-baseline="middle" fill="currentColor" stroke="none">${escapeXml(row.label)}</text>`);
    row.values.forEach((v, c) => {
      if (v === null) return;
      parts.push(`<text x="${1 + lw + c * cw + cw / 2}" y="${y}" font-size="14" text-anchor="middle" dominant-baseline="middle" fill="currentColor" stroke="none">${escapeXml(cellText(v))}</text>`);
    });
  });
  parts.push("</svg>");
  return parts.join("");
}

const size = (svg: string): [number, number] => {
  const w = Number(/width="([\d.]+)"/.exec(svg)?.[1]);
  const h = Number(/height="([\d.]+)"/.exec(svg)?.[1]);
  if (!(w > 0 && h > 0)) throw new Error("can't stack: an svg has no width and height");
  return [w, h];
};

/** Diagrams one above the other, each centred, with a gap between them. */
export function stackDiagrams(svgs: string[], gap = 16): string {
  const sizes = svgs.map(size);
  const width = Math.max(...sizes.map(([w]) => w));
  const height = sizes.reduce((s, [, h]) => s + h, 0) + gap * (svgs.length - 1);
  let y = 0;
  const inner = svgs.map((svg, i) => {
    const [w, h] = sizes[i];
    const out = `<g transform="translate(${(width - w) / 2} ${y})">${svg}</g>`;
    y += h + gap;
    return out;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">${inner.join("")}</svg>`;
}
