import { finish, rect, stroke, text, type Drawing } from "./svg";

/** An outline of the Periodic Table (periods 1–4, or 2–4) with a few boxes lettered. */
export type PeriodicPlace = { label: string; /** 1–7, or 0 for the noble gases; "T" for a transition metal column. */ group: number | "T"; period: number; column?: number };

const CELL = 18.5;
/** Column 0–17 of a main-group element, or the given transition column 2–11. */
const column = (p: PeriodicPlace) => (p.group === "T" ? p.column ?? 5 : p.group === 0 ? 17 : p.group <= 2 ? p.group - 1 : p.group + 9);
const exists = (col: number, period: number) => (period === 1 ? col === 17 || col === 0 : period <= 3 ? col < 2 || col > 11 : true);

export function periodicDrawing(places: PeriodicPlace[]): Drawing {
  const taken = new Set<string>();
  const body: string[] = [];
  let grid = "";
  for (let period = 1; period <= 4; period += 1) for (let c = 0; c < 18; c += 1) if (exists(c, period)) grid += `M${c * CELL} ${20 + (period - 1) * 26}h${CELL}v26h-${CELL}z`;
  body.push(stroke(grid, ' stroke-width="1"'));
  ["1", "2"].forEach((g, i) => body.push(text((i + 0.5) * CELL, i ? 37 : 11, g, { size: 13 })));
  ["3", "4", "5", "6", "7"].forEach((g, i) => body.push(text((12.5 + i) * CELL, 37, g, { size: 13 })));
  body.push(text(17.5 * CELL, 11, "0", { size: 13 }));
  for (const p of places) {
    const c = column(p);
    if (!exists(c, p.period) || p.period > 4 || taken.has(`${c}/${p.period}`)) throw new Error(`can't draw Periodic Table: ${p.label} has no box of its own`);
    taken.add(`${c}/${p.period}`);
    const y = 20 + (p.period - 1) * 26;
    body.push(rect(c * CELL, y, CELL, 26, ' fill="currentColor" fill-opacity=".18"'), text((c + 0.5) * CELL, y + 13, p.label, { size: 15, bold: true }));
  }
  return { width: 18 * CELL, height: 126, body: body.join("") };
}

export const describePeriodic = (places: PeriodicPlace[]) =>
  `Outline of the first four rows of the Periodic Table with group numbers 1, 2, 3, 4, 5, 6, 7 and 0 along the top. ${places.map((p) => `${p.label} is in row ${p.period}, ${p.group === "T" ? "in the block between groups 2 and 3" : `in the column headed ${p.group}`}`).join("; ")}.`;

export const renderPeriodic = (places: PeriodicPlace[]) => finish(periodicDrawing(places));
