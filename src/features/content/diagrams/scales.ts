import { TINT, finish, line, panels, path, r1, stroke, text, type Drawing } from "./svg";

/** Part of a measuring scale with a level to read: a burette (numbers increase downwards), a thermometer or a measuring cylinder. */
export type Scale = {
  kind: "burette" | "thermometer" | "cylinder";
  /** The numbered marks shown run from `from` to `to` in steps of `major`, each split into `minor` divisions. */
  from: number;
  to: number;
  major: number;
  minor: number;
  reading: number;
};

const num = (v: number) => String(Math.round(v * 1000) / 1000);

export function validateScale(s: Scale): string[] {
  const problems: string[] = [];
  const n = (s.to - s.from) / s.major;
  if (!(n >= 1 && n <= 5) || Math.abs(n - Math.round(n)) > 1e-9) problems.push("show 1 to 5 whole numbered steps");
  if (!(s.reading > s.from && s.reading < s.to)) problems.push("the reading must be between the end marks");
  // a reading may sit on a division or half way between two
  const divisions = (s.reading / s.major) * s.minor * 2;
  if (Math.abs(divisions - Math.round(divisions)) > 1e-6) problems.push("the reading must be on a division or half way between two");
  return problems;
}

export function scaleDrawing(s: Scale): Drawing {
  const problems = validateScale(s);
  if (problems.length) throw new Error(`can't draw scale: ${problems.join("; ")}`);
  const n = Math.round((s.to - s.from) / s.major);
  const STEP = Math.max(56, Math.min(72, 190 / n));
  const h = n * STEP + 28;
  const down = s.kind === "burette";
  const Y = (v: number) => 14 + (down ? (v - s.from) : (s.to - v)) / s.major * STEP;
  const [x0, x1] = s.kind === "thermometer" ? [8, 26] : [4, 46];
  const y = Y(s.reading);
  const marks: string[] = [];
  const body: string[] = [];
  const edge = s.kind === "thermometer" ? x1 + 3 : x1;
  const dir = s.kind === "thermometer" ? 1 : -1;
  for (let i = 0; i <= n * s.minor; i += 1) {
    const long = i % s.minor === 0 ? 18 : i % (s.minor / 2) === 0 ? 13 : 8;
    marks.push(`M${edge} ${r1(14 + (i / s.minor) * STEP)}h${dir * long}`);
    if (i % s.minor === 0) body.push(text(x1 + (dir === 1 ? 26 : 7), 14 + (i / s.minor) * STEP, num(down ? s.from + (i / s.minor) * s.major : s.to - (i / s.minor) * s.major), { anchor: "start", size: 15 }));
  }
  // walls, broken at both ends because only part of the scale is shown
  body.push(stroke(line(x0, 0, x0, h) + line(x1, 0, x1, h)), stroke(marks.join(""), ' stroke-width="1.1"'));
  body.push(stroke(`M${x0 - 4} 0q${(x1 - x0) / 4 + 2} 6 ${(x1 - x0) / 2 + 4} 0t${(x1 - x0) / 2 + 4} 0M${x0 - 4} ${r1(h)}q${(x1 - x0) / 4 + 2} 6 ${(x1 - x0) / 2 + 4} 0t${(x1 - x0) / 2 + 4} 0`, ' stroke-width="1"'));
  if (s.kind === "thermometer") {
    body.push(`<rect x="${x0 + 6}" y="${r1(y)}" width="${x1 - x0 - 12}" height="${r1(h - y)}" fill="currentColor" stroke="none"/>`);
  } else {
    // the bottom of the curved surface is the reading
    body.push(stroke(path("M", x0, y - 5, "Q", (x0 + x1) / 2, y + 5, x1, y - 5, "L", x1, h, "L", x0, h, "Z"), TINT), stroke(path("M", x0, y - 5, "Q", (x0 + x1) / 2, y + 5, x1, y - 5), ' stroke-width="1.8"'));
  }
  return { width: x1 + 46, height: h + 4, body: `<g transform="translate(4 2)">${body.join("")}</g>` };
}

export function describeScale(s: Scale): string {
  const what = { burette: "burette, with numbers increasing downwards", thermometer: "thermometer", cylinder: "measuring cylinder" }[s.kind];
  const size = s.major / s.minor;
  const steps = (s.reading - s.from) / size;
  const whole = Math.floor(steps + 1e-9);
  const lower = s.from + Math.floor(whole / s.minor) * s.major;
  const past = whole % s.minor;
  const half = steps - whole > 0.25;
  // positions counted in divisions, as they are seen; the reading itself is the question
  return `Part of a ${what}. Numbered marks from ${num(s.from)} to ${num(s.to)} in steps of ${num(s.major)}, with ${s.minor} equal divisions between numbers. The level is ${past || half ? `${past}${half ? " and a half" : ""} division${past === 1 && !half ? "" : "s"} past` : "at"} the ${num(lower)} mark, towards ${num(lower + s.major)}.`;
}

export const renderScale = (s: Scale) => finish(scaleDrawing(s));
/** Two or more readings side by side, e.g. "Start" and "End". */
export const renderScales = (items: Array<{ label: string; scale: Scale }>) =>
  finish(panels(items.map((i) => ({ label: i.label, drawing: scaleDrawing(i.scale) })), { columns: items.length, gap: 40 }));
export const describeScales = (items: Array<{ label: string; scale: Scale }>) => items.map((i) => `${i.label}: ${describeScale(i.scale)}`).join(" ");
