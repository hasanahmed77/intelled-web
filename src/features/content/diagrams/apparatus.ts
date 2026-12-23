import { SOLID, THIN, TINT, arrow, circle, finish, line, path, pointer, r1, rect, stroke, text, type Drawing } from "./svg";

/**
 * Line drawings of laboratory apparatus. Each takes the words or letters to print beside its parts
 * (a part with no label is drawn without one), so the same drawing can ask for any of them.
 * Liquids are tinted; nothing depends on colour.
 */

type Labels<K extends string> = Partial<Record<K, string>>;
const small = { size: 13 } as const;
/** A label with a line to its part. The side it is read from follows from the positions. */
const tag = (label: string | undefined, x: number, y: number, px: number, py: number) => (label ? pointer(label, [x, y], [px, py], label.length <= 2 ? { size: 15, bold: true } : small) : "");
const flame = (x: number, y: number) => stroke(path("M", x, y, "C", x - 10, y + 12, x - 7, y + 22, x, y + 22, "C", x + 7, y + 22, x + 10, y + 12, x, y, "Z"), ' stroke-width="1.3"');
const heat = (x: number, y: number) => arrow(x, y + 24, x, y) + text(x, y + 34, "heat", small);
const beaker = (x: number, y: number, w: number, h: number, level: number) => rect(x, y + h - level, w, level, TINT) + stroke(path("M", x - 3, y, "L", x, y + 3, "L", x, y + h, "L", x + w, y + h, "L", x + w, y + 3, "L", x + w + 3, y));

export type DistillationParts = "thermometer" | "column" | "condenser" | "flask" | "beaker" | "waterIn" | "waterOut" | "mixture";

/** Simple distillation, or fractional with a packed column. */
export function distillation(fractional: boolean, labels: Labels<DistillationParts>): Drawing {
  const top = fractional ? 26 : 70; // where the side arm leaves
  const b: string[] = [];
  const [cx, cy, r] = [90, 194, 32];
  // flask and neck (or column), open at the side arm
  b.push(stroke(path("M", cx - 7, cy - r + 1, "L", cx - 7, top - 8, "M", cx + 7, cy - r + 1, "L", cx + 7, top + 12, "M", cx + 7, top + 2, "L", cx + 7, top - 8)));
  b.push(stroke(`M${cx - 7} ${cy - r + 1}A${r} ${r} 0 1 0 ${cx + 7} ${cy - r + 1}`), stroke(`M${cx - r} ${cy + 2}A${r} ${r} 0 0 0 ${cx + r} ${cy + 2}Z`, TINT), stroke(line(cx - r, cy + 2, cx + r, cy + 2), THIN));
  if (fractional) {
    b.push(stroke(path("M", cx - 7, 60, "L", cx - 14, 66, "L", cx - 14, 136, "L", cx - 7, 142, "M", cx + 7, 60, "L", cx + 14, 66, "L", cx + 14, 136, "L", cx + 7, 142)));
    let beads = "";
    for (let i = 0; i < 24; i += 1) beads += circle(cx - 8.5 + (i % 3) * 8.5, 71 + Math.floor(i / 3) * 8.6, 3.6, THIN);
    b.push(beads);
  }
  // bung and thermometer, its bulb level with the side arm
  b.push(rect(cx - 7, top - 14, 14, 7, SOLID), rect(cx - 2, top - 44 < -14 ? -14 : top - 44, 4, top + 6 - Math.max(-14, top - 44), ' stroke-width="1"'), circle(cx, top + 7, 3, SOLID));
  // side arm into a sloping condenser, dripping into the beaker
  const [x1, y1, x2, y2] = [cx + 7, top + 7, 262, top + 70];
  const slope = (y2 - y1) / (x2 - x1);
  const at = (x: number) => y1 + slope * (x - x1);
  b.push(stroke(line(x1, y1 - 5, x2, at(x2) - 5) + line(x1, y1 + 5, x2 - 6, at(x2 - 6) + 5)));
  b.push(stroke(path("M", 136, at(136) - 15, "L", 236, at(236) - 15, "L", 236, at(236) + 15, "L", 136, at(136) + 15, "Z")));
  b.push(arrow(218, at(218) + 40, 218, at(218) + 15), arrow(152, at(152) - 15, 152, at(152) - 38));
  b.push(stroke(path("M", x2, at(x2) - 5, "Q", x2 + 8, at(x2) - 2, x2 + 8, at(x2) + 14, "M", x2 - 6, at(x2 - 6) + 5, "L", x2 - 4, at(x2) + 14)));
  b.push(beaker(238, 170, 52, 52, 16), stroke(line(x2 + 2, at(x2) + 20, x2 + 2, 200), ' stroke-dasharray="3 6"'), heat(cx, cy + r + 4));
  b.push(tag(labels.thermometer, 40, Math.max(-6, top - 34), cx - 2, Math.max(-6, top - 34)), tag(labels.column, 44, 100, cx - 14, 100), tag(labels.flask, 34, 186, cx - r + 1, 190), tag(labels.mixture, 34, 216, cx - 20, 212));
  b.push(tag(labels.condenser, 226, at(200) - 44, 200, at(200) - 14), tag(labels.beaker, 314, 190, 290, 194));
  if (labels.waterIn) b.push(text(214, at(218) + 47, labels.waterIn, { ...small, anchor: "middle" }));
  if (labels.waterOut) b.push(text(152, at(152) - 45, labels.waterOut, small));
  // words need more room on the left than letters do
  const pad = Math.max(0, ...[labels.thermometer, labels.column, labels.flask, labels.mixture].map((l) => (l ? l.length * 6.8 - 34 : 0)));
  return { width: 326 + pad, height: 286, body: `<g transform="translate(${r1(pad)} 20)">${b.join("")}</g>` };
}

/** Filter paper in a funnel over a conical flask. */
export function filtration(labels: Labels<"residue" | "filtrate" | "paper"> = {}): Drawing {
  const b = [
    stroke(path("M", 36, 8, "L", 72, 50, "L", 72, 84, "M", 116, 8, "L", 80, 50, "L", 80, 84)),
    stroke(path("M", 46, 14, "L", 76, 49, "L", 106, 14), ' stroke-dasharray="4 3"'),
    stroke(path("M", 60, 30, "L", 92, 30, "L", 76, 49, "Z"), TINT),
    [[70, 41], [76, 44], [81, 40], [75, 37]].map(([x, y]) => circle(x, y, 2, SOLID)).join(""),
    stroke(path("M", 64, 64, "L", 64, 86, "L", 36, 134, "L", 116, 134, "L", 88, 86, "L", 88, 64)),
    stroke(path("M", 45, 119, "L", 107, 119, "L", 116, 134, "L", 36, 134, "Z"), TINT)
  ];
  b.push(tag(labels.residue, 124, 40, 80, 41), tag(labels.filtrate, 124, 112, 100, 126), tag(labels.paper, 124, 14, 104, 16));
  return { width: labels.residue || labels.filtrate || labels.paper ? 190 : 152, height: 138, body: b.join("") };
}

/** A solution heated in an evaporating basin on a tripod and gauze. */
export function evaporation(): Drawing {
  return {
    width: 152,
    height: 138,
    body: [
      stroke(path("M", 34, 34, "Q", 76, 92, 118, 34, "Z"), ' stroke-width="1.6"'),
      stroke(path("M", 43, 44, "Q", 76, 82, 109, 44, "Z"), TINT),
      stroke(line(24, 66, 128, 66), DASHED),
      stroke(line(32, 68, 22, 134) + line(120, 68, 130, 134)),
      flame(76, 76),
      stroke(path("M", 71, 100, "L", 71, 130, "L", 60, 134, "L", 92, 134, "L", 81, 130, "L", 81, 100, "Z")),
      [60, 76, 92].map((x) => stroke(`M${x} 26q-5 -5 0 -10t0 -10`, THIN)).join("")
    ].join("")
  };
}
const DASHED = ' stroke-dasharray="4 3"';

/** Paper dipping into solvent in a beaker. */
export function chromatographyTank(): Drawing {
  const spots = [[64, 96], [76, 96], [88, 96], [64, 70], [76, 52], [88, 60]];
  return {
    width: 152,
    height: 138,
    body: [beaker(38, 18, 76, 116, 28), rect(54, 14, 44, 106), stroke(line(30, 12, 122, 12), ' stroke-width="3"'), stroke(line(54, 96, 98, 96), THIN), ...spots.map(([x, y]) => circle(x, y, 2.6, SOLID))].join("")
  };
}

/** A simple distillation small enough for a lettered panel. */
export function smallDistillation(): Drawing {
  return {
    width: 152,
    height: 138,
    body: [
      stroke("M33 73V30M41 73V48M41 40V30M33 73A21 21 0 1 0 41 73"),
      stroke("M16 94A21 21 0 0 0 58 94Z", TINT),
      rect(33, 24, 8, 6, SOLID),
      rect(35.5, 8, 3, 34, ' stroke-width="1"'),
      stroke("M41 40L120 66M41 48L116 73"),
      stroke("M56 37L108 54V79L56 62Z"),
      beaker(104, 92, 34, 40, 12),
      stroke("M120 66Q124 68 124 78M116 73V78", THIN),
      arrow(37, 135, 37, 118)
    ].join("")
  };
}

/** A gas syringe with its plunger at `reading` out of `max` cm³. (x, y) is the left end of the barrel. */
function syringe(x: number, y: number, reading: number, max: number, length = 130, flip = false, numbers = 5): string {
  const k = length / max;
  const X = (v: number) => (flip ? x + length - v * k : x + v * k);
  const marks: string[] = [];
  const b: string[] = [];
  for (let i = 0; i <= 20; i += 1) {
    // long marks carry the numbers, with a middle-sized one half way between
    const v = (i * max) / 20, between = 20 / numbers;
    const numbered = i % between === 0;
    marks.push(`M${r1(X(v))} ${y}v${numbered ? 11 : i % between === between / 2 ? 8 : 5}`);
    if (numbered) b.push(text(X(v), y - 9, String(v), small));
  }
  const p = X(reading);
  const out = flip ? x - 26 : x + length + 26;
  b.push(rect(x, y, length, 26), stroke(marks.join(""), ' stroke-width="1"'), rect(p - (flip ? 7 : 0), y + 1, 7, 24, SOLID), stroke(line(p + (flip ? -7 : 7), y + 13, out, y + 13), ' stroke-width="2.5"'), stroke(line(out, y + 3, out, y + 23), ' stroke-width="2.5"'));
  return b.join("");
}

function checkReading(reading: number, max: number) {
  if (reading < 0 || reading > max || Math.abs((reading / max) * 40 - Math.round((reading / max) * 40)) > 1e-9) throw new Error("a syringe reading must be on the scale, on a mark or half way between two");
}
/** The reading as seen: marks past the last number. */
const syringeWords = (reading: number, max: number, numbers = 5) => {
  const step = max / 20;
  const base = Math.min(Math.floor(reading / (max / numbers) + 1e-9) * (max / numbers), max);
  const past = (reading - base) / step;
  return `numbered every ${max / numbers} cm³ with ${20 / numbers} equal divisions between numbers; the front of the plunger is ${past < 1e-9 ? `at ${base}` : `${past % 1 ? `${Math.floor(past)} and a half` : past} division${past === 1 ? "" : "s"} past ${base}`}`;
};

export type GasParts = "flask" | "syringe" | "solid" | "acid" | "gas";
/** A conical flask with a gas syringe. */
export function flaskAndSyringe(reading: number, max: number, labels: Labels<GasParts>): Drawing {
  checkReading(reading, max);
  const b = [
    stroke("M52 58V88L18 146Q16 150 22 150H102Q108 150 106 146L72 88V58"),
    stroke("M36 116H88L106 146Q108 150 102 150H22Q16 150 18 146Z", TINT),
    [[40, 144], [50, 146], [60, 143], [70, 146], [82, 144]].map(([x, y]) => circle(x, y, 3.4, SOLID)).join(""),
    [[46, 132], [62, 126], [74, 134], [58, 136]].map(([x, y]) => circle(x, y, 2, THIN)).join(""),
    rect(50, 52, 24, 12, ' fill="currentColor" fill-opacity=".5"'),
    stroke("M59 70V31H132M65 70V37H132"),
    syringe(132, 21, reading, max),
    text(282, 60, "cm³", small),
    tag(labels.syringe, 210, 74, 190, 47),
    tag(labels.gas, 162, 74, 148, 40),
    tag(labels.flask, 126, 98, 79, 100),
    tag(labels.acid, 126, 122, 92, 126),
    tag(labels.solid, 126, 146, 85, 144)
  ];
  return { width: 296, height: 154, body: b.join("") };
}
export const describeFlaskAndSyringe = (reading: number, max: number, labels: Labels<GasParts>) =>
  `A stoppered conical flask with bubbles in a liquid over small solid pieces, joined by a tube to a barrel with a plunger and a scale ${syringeWords(reading, max)}.${labelWords(labels, { flask: "the flask", syringe: "the barrel", solid: "the solid pieces", acid: "the liquid", gas: "the space inside the barrel" })}`;

/** Gas led under water into an upturned measuring cylinder. */
export function overWater(labels: Labels<"flask" | "cylinder" | "trough" | "tube">): Drawing {
  const b = [
    stroke("M52 38V68L18 126Q16 130 22 130H102Q108 130 106 126L72 68V38"),
    stroke("M36 96H88L106 126Q108 130 102 130H22Q16 130 18 126Z", TINT),
    [[42, 124], [54, 126], [66, 123], [80, 125]].map(([x, y]) => circle(x, y, 3.4, SOLID)).join(""),
    rect(50, 32, 24, 12, ' fill="currentColor" fill-opacity=".5"'),
    stroke("M59 50V16H140V126H200M65 50V22H134V132H206V118M200 126V118"),
    rect(120, 84, 160, 62, TINT),
    stroke("M120 74V146H280V74M120 84H188M224 84H280"),
    stroke("M188 112V14H224V112"),
    stroke("M188 50h9M188 62h9M188 74h9M188 38h9M188 26h9M188 86h9", ' stroke-width="1"'),
    rect(189, 58, 34, 26, TINT),
    stroke("M188 58H224", THIN),
    [[203, 106], [208, 94], [202, 78], [209, 68]].map(([x, y]) => circle(x, y, 2.4, THIN)).join(""),
    tag(labels.flask, 100, 66, 76, 74),
    tag(labels.tube, 104, 6, 100, 16),
    tag(labels.cylinder, 246, 30, 224, 36),
    tag(labels.trough, 296, 112, 262, 112)
  ];
  return { width: 326, height: 150, body: b.join("") };
}

export type CalorimeterParts = "thermometer" | "can" | "water" | "burner" | "fuel" | "lid";
/** A spirit burner under a metal can of water. */
export function calorimeter(labels: Labels<CalorimeterParts>, shielded = false): Drawing {
  const b = [
    rect(102, 60, 86, 44, TINT),
    stroke("M99 34L102 37V104H188V37L191 34"),
    stroke("M102 60H188", THIN),
    rect(152, 0, 5, 84, ' stroke-width="1"'),
    circle(154.5, 87, 4, SOLID),
    flame(145, 114),
    stroke("M139 142V136H151V142M130 142H160V150Q176 154 174 172Q173 180 164 180H126Q117 180 116 172Q114 154 130 150Z"),
    stroke("M116 164H174Q176 180 164 180H126Q117 180 116 172Z", TINT),
    stroke("M145 136V174", ' stroke-width="1" stroke-dasharray="2 2"'),
    shielded ? stroke("M84 60V180M206 60V180", ' stroke-width="4"') : "",
    tag(labels.thermometer, 206, 10, 157, 12),
    tag(labels.can, 74, 50, 102, 54),
    tag(labels.water, 216, 82, 176, 82),
    tag(labels.burner, 74, 158, 118, 160),
    tag(labels.fuel, 216, 172, 164, 172)
  ];
  return { width: 300, height: 184, body: b.join("") };
}

/** Copper heated in a tube between two gas syringes; `left` and `right` are the volumes of gas in them, in cm³. */
export function copperAndAir(left: number, right: number, labels: Labels<"copper" | "syringe">, max = 100, heated = true): Drawing {
  checkReading(left, max);
  checkReading(right, max);
  const b = [
    syringe(27, 24, left, max, 92, true, 2),
    syringe(215, 24, right, max, 92, false, 2),
    stroke("M119 33H132M119 41H132M202 33H215M202 41H215"),
    rect(132, 28, 70, 18),
    Array.from({ length: 18 }, (_, i) => circle(141 + (i % 9) * 6.5, 34 + Math.floor(i / 9) * 6, 2.6, SOLID)).join(""),
    heated ? heat(167, 52) : "",
    labels.copper ? text(167, 12, labels.copper, labels.copper.length <= 2 ? { size: 15, bold: true } : small) + stroke("M167 20V31", THIN) : "",
    tag(labels.syringe, 60, 74, 72, 50)
  ];
  return { width: 334, height: heated ? 98 : labels.syringe ? 84 : 52, body: b.join("") };
}
export const describeCopperAndAir = (left: number, right: number, max = 100, heated = true) =>
  `Two gas syringes joined by a ${heated ? "heated " : ""}tube of small pieces. Left syringe: ${syringeWords(left, max, 2)}. Right syringe: ${syringeWords(right, max, 2)}.`;

export type CellParts = "positive" | "negative" | "electrolyte" | "supply";
/** An electrolysis cell. The supply shows + and − unless `signs` is false; ions can be shown in the liquid. */
export function electrolysisCell(labels: Labels<CellParts>, options: { ions?: Array<{ text: string; toward?: "left" | "right" }>; positiveOnLeft?: boolean; bubbles?: { left?: boolean; right?: boolean }; heated?: boolean } = {}): Drawing {
  const plusLeft = options.positiveOnLeft !== false;
  const [lx, rx] = [118, 206];
  const b = [
    // a cell symbol: the long thin line is the positive side
    stroke(`M${lx + 6} 60V16H${plusLeft ? 157 : 155}M${rx + 6} 60V16H${plusLeft ? 169 : 167}`),
    stroke(plusLeft ? "M157 4V28" : "M167 4V28", ' stroke-width="1.5"'),
    stroke(plusLeft ? "M168 9V23" : "M156 9V23", ' stroke-width="4"'),
    text(plusLeft ? 146 : 179, 5, "+", { size: 16, bold: true }),
    text(plusLeft ? 180 : 145, 5, "−", { size: 16, bold: true }),
    beaker(84, 74, 160, 106, 76),
    rect(lx, 60, 12, 92, ' fill="currentColor" fill-opacity=".55"'),
    rect(rx, 60, 12, 92, ' fill="currentColor" fill-opacity=".55"')
  ];
  const bubble = (x: number) => [[0, 112], [6, 124], [1, 136], [7, 146], [5, 104]].map(([dx, y]) => circle(x + dx, y, 2.4, THIN)).join("");
  if (options.bubbles?.left) b.push(bubble(lx + 17));
  if (options.bubbles?.right) b.push(bubble(rx - 22));
  const places: Array<[number, number]> = [[162, 118], [170, 146], [152, 168], [104, 160], [222, 166], [190, 168]];
  (options.ions ?? []).forEach((ion, i) => {
    const [x, y] = places[i];
    b.push(text(x, y, ion.text, { size: 14 }));
    if (ion.toward) b.push(ion.toward === "left" ? arrow(x - 13, y, x - 27, y, 6) : arrow(x + 13, y, x + 27, y, 6));
  });
  const [pos, neg] = plusLeft ? [lx, rx] : [rx, lx];
  for (const [label, x] of [[labels.positive, pos], [labels.negative, neg]] as const) b.push(x === lx ? tag(label, 74, 66, lx, 68) : tag(label, 254, 66, rx + 12, 68));
  b.push(tag(labels.electrolyte, 262, 150, 236, 150));
  if (options.heated) b.push(heat(164, 186));
  return { width: 328, height: options.heated ? 228 : 184, body: b.join("") };
}

/** The fractionating column with its outlets from top to bottom; a label "" leaves an outlet bare. */
export function fractionatingColumn(outlets: string[], feed: string): Drawing {
  if (outlets.length < 4 || outlets.length > 7) throw new Error("4 to 7 outlets");
  const [x, w, top, h] = [104, 62, 16, 212];
  const gap = (h - 30) / (outlets.length - 1);
  const ys = outlets.map((_, i) => (i === 0 ? top - 6 : i === outlets.length - 1 ? top + h + 8 : top + 15 + gap * i));
  const b = [
    stroke(path("M", x, top + 14, "Q", x, top, x + 16, top, "L", x + w - 16, top, "Q", x + w, top, x + w, top + 14, "L", x + w, top + h - 14, "Q", x + w, top + h, x + w - 16, top + h, "L", x + 16, top + h, "Q", x, top + h, x, top + h - 14, "Z"), ' stroke-width="1.8"'),
    // trays part way across, with gaps for the vapour
    stroke(outlets.slice(1, -1).map((_, i) => `M${i % 2 ? x : x + 20} ${r1(ys[i + 1] + 6)}h${w - 20}`).join(""), ' stroke-width="1" stroke-dasharray="8 4"'),
    arrow(x - 34, top + h - 34, x, top + h - 34),
    text(x - 40, top + h - 34, feed, { ...small, anchor: "end" })
  ];
  outlets.forEach((label, i) => {
    const y = ys[i];
    if (i === 0) b.push(stroke(`M${x + w / 2} ${top}V${top - 6}`));
    if (i === outlets.length - 1) b.push(stroke(`M${x + w / 2} ${top + h}V${top + h + 8}`));
    b.push(arrow(i === 0 || i === outlets.length - 1 ? x + w / 2 : x + w, y, x + w + 40, y));
    if (label) b.push(text(x + w + 46, y, label, { ...(label.length <= 2 ? { size: 15, bold: true } : small), anchor: "start" }));
  });
  return { width: 330, height: top + h + 18, body: b.join("") };
}

export type Tube = { label: string; water: boolean; oil?: boolean; drying?: boolean; stopper: boolean };
/** Iron nails in test tubes, with or without water, a layer of oil, or a drying agent. */
export function nailTubes(tubes: Tube[]): Drawing {
  const pitch = 78;
  const b = tubes.map((t, i) => {
    const x = 20 + i * pitch;
    const out = [stroke(`M${x} 14V118A18 18 0 0 0 ${x + 36} 118V14`), stroke(`M${x + 9} 50L${x + 26} 122M${x + 4} 51L${x + 14} 48`, ' stroke-width="3.5"')];
    if (t.water) out.push(stroke(`M${x} 78V118A18 18 0 0 0 ${x + 36} 118V78Z`, TINT), stroke(`M${x} 78H${x + 36}`, THIN));
    if (t.oil) out.push(rect(x + 0.8, 68, 34.4, 10, ' fill="currentColor" fill-opacity=".6" stroke="none"'));
    if (t.drying) out.push([0, 1, 2, 3, 4, 5, 6, 7].map((k) => rect(x + 6 + (k % 4) * 7, 122 + Math.floor(k / 4) * 6 - (k % 4 === 0 || k % 4 === 3 ? 4 : 0), 5, 4, THIN)).join(""));
    if (t.stopper) out.push(rect(x - 1, 4, 38, 14, ' fill="currentColor" fill-opacity=".5"'));
    out.push(text(x + 18, 152, t.label, { size: 15, bold: true }));
    return out.join("");
  });
  return { width: tubes.length * pitch, height: 162, body: b.join("") };
}
export const describeNailTubes = (tubes: Tube[]) =>
  tubes
    .map((t) => `Tube ${t.label}: an iron nail, ${t.water ? `half under water${t.oil ? " with a dark layer floating on top" : ""}` : "no water"}${t.drying ? ", white lumps at the bottom" : ""}, ${t.stopper ? "a stopper" : "open at the top"}`)
    .join(". ") + ".";

/** "Labels: X points to the flask." for the parts that carry a letter or a name. */
export function labelWords<K extends string>(labels: Labels<K>, names: Record<K, string>): string {
  const list = (Object.keys(names) as K[]).filter((k) => labels[k]).map((k) => `${labels[k]} points to ${names[k]}`);
  return list.length ? ` Labels: ${list.join("; ")}.` : "";
}

export const renderApparatus = (d: Drawing) => finish(d);
