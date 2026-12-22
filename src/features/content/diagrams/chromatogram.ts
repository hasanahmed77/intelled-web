import { DASH, SOLID, finish, line, r1, rect, stroke, text, type Drawing } from "./svg";

/** A paper chromatogram with a ruler from the start line, so distances (and Rf values) can be read. */
export type Chromatogram = {
  /** Distance moved by the solvent, in cm (a multiple of 0.5). */
  front: number;
  /** One lane per sample, with the distances its spots moved, in cm (multiples of 0.5). */
  lanes: Array<{ label: string; spots: number[] }>;
  /** Leave the ruler out when only positions are compared. */
  ruler?: boolean;
};

const CM = 26;

export function validateChromatogram(c: Chromatogram): string[] {
  const problems: string[] = [];
  const half = (v: number) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9;
  if (!half(c.front) || c.front < 4 || c.front > 10) problems.push("the solvent front must be 4 to 10 cm, to the nearest 0.5 cm");
  if (!c.lanes.length || c.lanes.length > 6) problems.push("1 to 6 lanes");
  for (const l of c.lanes) {
    if (!l.spots.every((s) => half(s) && s >= 0 && s < c.front)) problems.push(`lane ${l.label}: spots must be on the paper below the solvent front, to the nearest 0.5 cm`);
    const sorted = [...l.spots].sort((a, b) => a - b);
    if (sorted.some((s, i) => i > 0 && s - sorted[i - 1] < 0.5 - 1e-9)) problems.push(`lane ${l.label}: two spots would overlap`);
  }
  return problems;
}

export function chromatogramDrawing(c: Chromatogram): Drawing {
  const problems = validateChromatogram(c);
  if (problems.length) throw new Error(`can't draw chromatogram: ${problems.join("; ")}`);
  const ruler = c.ruler !== false;
  const left = ruler ? 52 : 4;
  const w = 176;
  const Y = (cm: number) => 18 + (c.front - cm) * CM;
  const bottom = Y(0) + 34;
  const body = [rect(left, 4, w, bottom - 4), stroke(line(left, Y(0), left + w, Y(0))), stroke(line(left, Y(c.front), left + w, Y(c.front)), DASH)];
  body.push(text(left + w + 6, Y(0), "start line", { size: 13, anchor: "start" }), text(left + w + 6, Y(c.front), "solvent front", { size: 13, anchor: "start" }));
  c.lanes.forEach((l, i) => {
    const x = left + ((i + 0.5) * w) / c.lanes.length;
    body.push(text(x, Y(0) + 18, l.label, { bold: true }));
    for (const s of l.spots) body.push(`<ellipse cx="${r1(x)}" cy="${r1(Y(s))}" rx="7" ry="4.5"${SOLID}/>`);
  });
  if (ruler) {
    const marks: string[] = [];
    const guides: string[] = [];
    for (let k = 0; k <= Math.floor(c.front * 2); k += 1) {
      const y = r1(Y(k / 2));
      marks.push(`M${left - 8} ${y}h-${k % 2 ? 7 : 12}`);
      if (k) guides.push(`M${left} ${y}h${w}`);
      if (k % 2 === 0) body.push(text(left - 24, y, String(k / 2), { size: 13, anchor: "end" }));
    }
    body.push(stroke(guides.join(""), ' stroke-width=".5" stroke-opacity=".35"'), stroke(`M${left - 8} ${r1(Y(c.front))}V${r1(Y(0))}${marks.join("")}`, ' stroke-width="1"'), text(left - 26, bottom - 8, "cm", { size: 13 }));
  }
  return { width: left + w + 86, height: bottom + 2, body: body.join("") };
}

export function describeChromatogram(c: Chromatogram): string {
  const ruler = c.ruler !== false;
  const spots = (l: Chromatogram["lanes"][number]) =>
    l.spots.length === 0 ? "no spots" : `${l.spots.length} spot${l.spots.length > 1 ? "s" : ""}, at ${[...l.spots].sort((a, b) => a - b).map((s) => (s === 0 ? "the start line" : ruler ? `${s} cm` : `height ${s}`)).join(", ")}`;
  return `Paper chromatogram. ${ruler ? `A ruler starts at the start line; the solvent front is at ${c.front} cm.` : `Heights above the start line are out of ${c.front}, where the solvent front is.`} ${c.lanes.map((l) => `${l.label}: ${spots(l)}`).join(". ")}.`;
}

export const renderChromatogram = (c: Chromatogram) => finish(chromatogramDrawing(c));
