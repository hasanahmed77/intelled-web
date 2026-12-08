// MM3: converting metric units, written from spec 1G ("standard units of mass, length,
// area, volume and capacity, time and average speed"; no sitting asks it on its own).
// Easy: length, mass, capacity. Medium: area and volume. Hard: speed (km/h ↔ m/s) and a
// tank's capacity in litres.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import { UNITS, fmt, fmtLatex, numberSpec } from "../../../lib/measures";

/** One conversion: value in `from`, answer in `to` = value × factor. */
type Conversion = { value: number; from: string; to: string; factor: number; wrongFactor?: number; units: readonly string[]; why: string };
type Tank = { l: number; w: number; h: number };
type Params = { conversions: Conversion[]; tank?: Tank };

const SIMPLE: Array<Omit<Conversion, "value">> = [
  { from: "km", to: "m", factor: 1000, units: UNITS.m, why: "1 km = 1000 m" },
  { from: "m", to: "km", factor: 0.001, units: UNITS.km, why: "1 km = 1000 m" },
  { from: "cm", to: "mm", factor: 10, units: ["mm"], why: "1 cm = 10 mm" },
  { from: "mm", to: "cm", factor: 0.1, units: ["cm"], why: "1 cm = 10 mm" },
  { from: "m", to: "cm", factor: 100, units: ["cm"], why: "1 m = 100 cm" },
  { from: "cm", to: "m", factor: 0.01, units: UNITS.m, why: "1 m = 100 cm" },
  { from: "kg", to: "g", factor: 1000, units: ["g", "grams"], why: "1 kg = 1000 g" },
  { from: "g", to: "kg", factor: 0.001, units: ["kg"], why: "1 kg = 1000 g" },
  { from: "tonnes", to: "kg", factor: 1000, units: ["kg"], why: "1 tonne = 1000 kg" },
  { from: "litres", to: "ml", factor: 1000, units: ["ml"], why: "1 litre = 1000 ml" },
  { from: "ml", to: "litres", factor: 0.001, units: UNITS.litres, why: "1 litre = 1000 ml" }
];

const AREA_VOLUME: Array<Omit<Conversion, "value">> = [
  { from: "m^2", to: "cm^2", factor: 10_000, wrongFactor: 100, units: ["cm^2"], why: "1 m = 100 cm, so 1 m² = 100 × 100 = 10 000 cm²" },
  { from: "cm^2", to: "m^2", factor: 0.0001, wrongFactor: 0.01, units: ["m^2"], why: "1 m² = 100 × 100 = 10 000 cm²" },
  { from: "cm^2", to: "mm^2", factor: 100, wrongFactor: 10, units: ["mm^2"], why: "1 cm = 10 mm, so 1 cm² = 10 × 10 = 100 mm²" },
  { from: "mm^2", to: "cm^2", factor: 0.01, wrongFactor: 0.1, units: ["cm^2"], why: "1 cm² = 10 × 10 = 100 mm²" },
  { from: "m^3", to: "cm^3", factor: 1_000_000, wrongFactor: 100, units: ["cm^3"], why: "1 m³ = 100 × 100 × 100 = 1 000 000 cm³" },
  { from: "cm^3", to: "m^3", factor: 0.000001, wrongFactor: 0.01, units: ["m^3"], why: "1 m³ = 100 × 100 × 100 = 1 000 000 cm³" },
  { from: "cm^3", to: "litres", factor: 0.001, units: UNITS.litres, why: "1 litre = 1000 cm³" },
  { from: "m^3", to: "litres", factor: 1000, wrongFactor: 1, units: UNITS.litres, why: "1 m³ = 1000 litres" }
];

const SPEED: Array<Omit<Conversion, "value">> = [
  { from: "km/h", to: "m/s", factor: 1 / 3.6, wrongFactor: 3.6, units: UNITS.ms, why: "1 km/h = 1000 m in 3600 s, so divide by 3.6" },
  { from: "m/s", to: "km/h", factor: 3.6, wrongFactor: 1 / 3.6, units: UNITS.kmh, why: "1 m/s = 3600 m in an hour = 3.6 km/h, so multiply by 3.6" }
];

/** "m^2" → \(\text{m}^{2}\); other units stay plain text. */
const unitText = (u: string) => (/\^\d$/.test(u) ? `\\(\\text{${u.slice(0, -2)}}^{${u.slice(-1)}}\\)` : u);
const decimals = (n: number) => (fmt(n).split(".")[1] ?? "").length;

function startValue(rng: Rng, c: Omit<Conversion, "value">): number {
  if (c.from === "km/h") return 18 * rng.int(1, 7);
  if (c.from === "m/s") return rng.int(2, 40);
  if (c.factor >= 1) return rng.pick([rng.int(2, 99) / 10, rng.int(2, 30), rng.int(11, 99) / 100]);
  return rng.pick([rng.int(2, 99) * 10, rng.int(101, 999), rng.int(11, 99) * 100, rng.int(2, 99)]);
}

function conversion(rng: Rng, list: Array<Omit<Conversion, "value">>): Conversion {
  const c = rng.pick(list);
  return { ...c, value: startValue(rng, c) };
}

export default defineTemplate<Params>({
  id: "mb1-measures-and-money-unit-conversions",
  subject: "maths-b",
  paper: 1,
  topic: "measures-and-money",
  specRefs: ["1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MM3: converting metric units (length, mass, capacity, area, volume, speed)",
  pick: (rng, difficulty) => {
    if (difficulty === "easy") return { conversions: [conversion(rng, SIMPLE), conversion(rng, SIMPLE)] };
    if (difficulty === "medium") {
      return { conversions: [conversion(rng, AREA_VOLUME.slice(0, 4)), conversion(rng, AREA_VOLUME.slice(4))] };
    }
    return {
      conversions: [conversion(rng, SPEED)],
      tank: { l: 10 * rng.int(3, 15), w: 10 * rng.int(2, 8), h: 5 * rng.int(4, 16) }
    };
  },
  accept: ({ conversions, tank }) => {
    const ok = conversions.every((c) => {
      const answer = c.value * c.factor;
      return decimals(answer) <= 6 && answer < 10_000_000 && decimals(c.value) <= 2;
    });
    const distinct = conversions.length < 2 || conversions[0].from !== conversions[1].from || conversions[0].to !== conversions[1].to;
    const tankOk = !tank || Number.isInteger((tank.l * tank.w * tank.h) / 100);
    return ok && distinct && tankOk;
  },
  build: ({ conversions, tank }) => {
    const parts: QuestionPart[] = conversions.map((c, i) => {
      const id = String.fromCharCode(97 + i);
      const answer = c.value * c.factor;
      const wrong = c.wrongFactor !== undefined ? c.value * c.wrongFactor : c.value / c.factor;
      const speed = c.from === "km/h" || c.from === "m/s";
      const how = speed
        ? `${c.why}: \\(${fmt(c.value)} ${c.from === "km/h" ? "\\div" : "\\times"} 3.6 = ${fmt(answer)}\\).`
        : `${c.why}. So ${c.factor > 1 ? "multiply" : "divide"} by \\(${fmtLatex(c.factor > 1 ? c.factor : 1 / c.factor)}\\): \\(${fmtLatex(c.value)}\\) ${unitText(c.from)} \\(= ${fmtLatex(answer)}\\) ${unitText(c.to)}.`;
      return {
        id,
        label: `(${id})`,
        stem: `Change ${fmt(c.value)} ${unitText(c.from)} to ${unitText(c.to)}.`,
        boxes: [
          {
            id: "answer",
            label: unitText(c.to),
            answer: numberSpec(answer, c.units),
            commonErrors:
              Math.abs(wrong - answer) > 1e-12
                ? [
                    {
                      match: numberSpec(wrong, [], speed ? { kind: "sf", sf: 3 } : undefined),
                      feedback: speed
                        ? c.from === "km/h"
                          ? "To change km/h to m/s, divide by 3.6 (the answer is smaller)."
                          : "To change m/s to km/h, multiply by 3.6 (the answer is bigger)."
                        : c.wrongFactor !== undefined
                          ? `Area and volume units don't convert like lengths: ${c.why}.`
                          : `Check which way to convert: ${c.why}.`
                    }
                  ]
                : []
          }
        ],
        rule: { kind: "all", marks: speed ? 2 : 1 },
        markScheme: [speed ? `B2 for ${fmt(answer)} ${c.to}, from \\(${fmt(c.value)} ${c.from === "km/h" ? "\\div" : "\\times"} 3.6\\)` : `B1 for ${fmt(answer)}`],
        explanation: how
      };
    });

    if (tank) {
      const cm3 = tank.l * tank.w * tank.h;
      const litres = cm3 / 1000;
      parts.push({
        id: "b",
        label: "(b)",
        stem: `A fish tank is a cuboid ${tank.l} cm long, ${tank.w} cm wide and ${tank.h} cm high.\nWork out how many litres of water the tank holds when it is full.`,
        boxes: [
          { id: "volume", label: `Volume in \\(\\text{cm}^{3}\\)`, answer: numberSpec(cm3, ["cm^3"]) },
          {
            id: "answer",
            label: "Litres",
            answer: numberSpec(litres, UNITS.litres),
            commonErrors: [
              { match: numberSpec(cm3 / 100), feedback: "1 litre is 1000 cm³, so divide by 1000." },
              { match: numberSpec(cm3 / 1_000_000), feedback: "That's the volume in m³. 1 litre is 1000 cm³, so divide by 1000." }
            ]
          }
        ],
        rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "volume", marks: 1 }] },
        markScheme: [`M1 for the volume \\(${tank.l} \\times ${tank.w} \\times ${tank.h} = ${fmtLatex(cm3)}\\) \\(\\text{cm}^{3}\\)`, `A1 for ${fmt(litres)} litres`],
        explanation: `Volume \\(= ${tank.l} \\times ${tank.w} \\times ${tank.h} = ${fmtLatex(cm3)}\\) \\(\\text{cm}^{3}\\). 1 litre = 1000 \\(\\text{cm}^{3}\\), so the tank holds \\(${fmtLatex(cm3)} \\div 1000 = ${fmt(litres)}\\) litres.`
      });
    }
    return { stem: "", parts };
  }
});
