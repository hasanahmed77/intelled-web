// SD3: pie charts (pattern catalogue: statistical-diagrams.md).
// Easy: a frequency table: the angle for one category (M1 360 ÷ total × frequency, A1).
// Medium: a pie chart with its angles and the number in one category: the number in another
// category (M1 A1) and the total (B1).
// Hard: the angles written in terms of x: x (M1 A1), then the number in one category from the total
// (M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderFigure, type Vec } from "@/features/content/diagrams/geometry";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { u: number[]; total: number; c: number; a: number; b: number; x: number };

const CONTEXTS = [
  { what: "how some students travel to school", items: "students", names: ["Bus", "Car", "Walk", "Cycle"] },
  { what: "the favourite sports of some people", items: "people", names: ["Football", "Tennis", "Cricket", "Hockey"] },
  { what: "the colours of some cars in a car park", items: "cars", names: ["Red", "Blue", "Black", "White"] },
  { what: "the drinks sold at a café one morning", items: "drinks", names: ["Tea", "Coffee", "Juice", "Water"] }
];

const rad = (d: number) => (d * Math.PI) / 180;

/** A pie chart (sectors in order, clockwise from the top) with each sector named inside it and, if given, its angle text. */
function pie(names: string[], angles: number[], texts: Array<string | null>): string {
  const points: Record<string, Vec> = { O: [0, 0] };
  const segments: Array<{ from: string; to: string }> = [];
  const shown: string[] = [];
  const marks: Array<{ at: string; from: string; to: string; text?: string }> = [];
  let start = 0;
  angles.forEach((ang, n) => {
    const edge = `E${n}`;
    points[edge] = [Math.sin(rad(start)), Math.cos(rad(start))];
    segments.push({ from: "O", to: edge });
    const mid = start + ang / 2;
    points[names[n]] = [0.62 * Math.sin(rad(mid)), 0.62 * Math.cos(rad(mid))];
    shown.push(names[n]);
    start += ang;
  });
  angles.forEach((_, n) => {
    const t = texts[n];
    if (t) marks.push({ at: "O", from: `E${n}`, to: `E${(n + 1) % angles.length}`, text: t });
  });
  return renderFigure({ points, segments, circles: [{ centre: "O", radius: 1 }], angles: marks, showPointNames: shown });
}

/** Hard: three angles k·x (k from u) and one fixed angle F, with x whole and F between 30° and 150°. */
function hardAngles(u: number[]) {
  const ks = [u[0], u[1], u[2]];
  const ksum = ks[0] + ks[1] + ks[2];
  let xv = Math.floor(300 / ksum);
  while (xv > 1 && 360 - ksum * xv < 30) xv -= 1;
  const F = 360 - ksum * xv;
  return { ks, ksum, xv, F, angles: [ks[0] * xv, ks[1] * xv, ks[2] * xv, F] };
}

export default defineTemplate<Params>({
  id: "mb2-statistical-diagrams-pie-charts",
  subject: "maths-b",
  paper: 2,
  topic: "statistical-diagrams",
  specRefs: ["10A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SD3: pie chart angles from frequencies, frequencies from angles, and angles in terms of x",
  pick: (rng) => ({
    u: [rng.int(2, 12), rng.int(2, 12), rng.int(2, 12), rng.int(2, 12)],
    total: rng.pick([36, 40, 45, 60, 72, 90, 120, 180, 240]),
    c: rng.int(0, CONTEXTS.length - 1),
    a: rng.int(0, 3),
    b: rng.int(0, 3),
    x: rng.int(1, 4)
  }),
  accept: ({ u, total, a, b }, difficulty) => {
    if (a === b) return false;
    const sum = u.reduce((s, v) => s + v, 0);
    if (difficulty === "hard") {
      const h = hardAngles(u);
      const target = a === 3 ? b : a;
      return sum >= 12 && h.F >= 30 && h.F <= 150 && (h.angles[target] * total) % 360 === 0 && h.angles.every((g) => g >= 25);
    }
    // easy and medium: angles 360·u/sum whole numbers of degrees, at least 25°
    if (360 % sum !== 0) return false;
    if (u.some((v) => (360 / sum) * v < 25)) return false;
    // easy: frequencies from the total
    return difficulty !== "easy" || total % sum === 0;
  },
  build: ({ u, total, c, a, b, x }, difficulty) => {
    const ctx = CONTEXTS[c];
    const sum = u.reduce((s, v) => s + v, 0);
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const per = total / sum;
      const f = u.map((v) => v * per);
      const angle = (360 / total) * f[a];
      const svg = renderValueTable({ rows: [{ label: "Category", values: ctx.names }, { label: "Frequency", values: f }] });
      parts.push({
        id: "a",
        label: "",
        stem: `Work out the angle of the sector for ${ctx.names[a]} in the pie chart.`,
        boxes: [{ id: "x", label: "", answer: { type: "number", value: angle, units: ["°", "degrees"] } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{360}{${total}}\\) or \\(\\frac{${f[a]}}{${total}} \\times 360\\)`, `A1 for ${angle}`],
        explanation: `There are \\(${f.join(" + ")} = ${total}\\) ${ctx.items}, so each one gets \\(360 \\div ${total} = ${Math.round((360 / total) * 1000) / 1000}^{\\circ}\\)\n${ctx.names[a]}: \\(${f[a]} \\times \\frac{360}{${total}} = ${angle}^{\\circ}\\)`
      });
      return { stem: `The table shows information about ${ctx.what}.\nThis information is to be shown in a pie chart.`, diagram: { svg, alt: `A table: ${ctx.names.map((n, i) => `${n} ${f[i]}`).join(", ")}.` }, parts };
    }
    if (difficulty === "medium") {
      const angles = u.map((v) => (360 / sum) * v);
      const k = x + 1; // people per unit
      const f = u.map((v) => v * k);
      const n = f.reduce((s, v) => s + v, 0);
      const svg = pie(ctx.names, angles, angles.map((g) => `${g}°`));
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the number of ${ctx.items} in ${ctx.names[b]}.`,
          boxes: [{ id: "n", label: "", answer: { type: "number", value: f[b] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${f[a]}}{${angles[a]}} \\times ${angles[b]}\\)`, `A1 for ${f[b]}`],
          explanation: `${angles[a]}° stands for ${f[a]} ${ctx.items}, so ${angles[b]}° stands for \\(\\frac{${f[a]}}{${angles[a]}} \\times ${angles[b]} = ${f[b]}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the total number of ${ctx.items}.`,
          boxes: [{ id: "t", label: "", answer: { type: "number", value: n } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${n}`],
          explanation: `The whole circle, 360°: \\(\\frac{${f[a]}}{${angles[a]}} \\times 360 = ${n}\\)`
        }
      );
      return {
        stem: `The pie chart shows information about ${ctx.what}.\n${f[a]} of the ${ctx.items} are in ${ctx.names[a]}.`,
        diagram: { svg, alt: `A pie chart: ${ctx.names.map((nm, i) => `${nm} ${angles[i]} degrees`).join(", ")}.` },
        parts
      };
    }
    // hard: three angles k·x and one fixed angle
    const { ks, ksum, xv, F, angles } = hardAngles(u);
    const n = total;
    const target = a === 3 ? b : a;
    const num = (angles[target] / 360) * n;
    const labels = [`${ks[0] === 1 ? "" : ks[0]}x°`, `${ks[1] === 1 ? "" : ks[1]}x°`, `${ks[2] === 1 ? "" : ks[2]}x°`, `${F}°`];
    const svg = pie(ctx.names, angles, labels);
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: xv } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(${ksum}x + ${F} = 360\\)`, `A1 for ${xv}`],
        explanation: `The angles add up to 360°: \\(${ks.map((k) => (k === 1 ? "x" : `${k}x`)).join(" + ")} + ${F} = 360\\)\n\\(${ksum}x = ${360 - F}\\), so \\(x = ${xv}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: `There are ${n} ${ctx.items} altogether. Work out the number in ${ctx.names[target]}.`,
        boxes: [{ id: "n", label: "", answer: { type: "number", value: num } }],
        rule: { kind: "all", marks: 2 },
        markScheme: [`M1 for \\(\\frac{${angles[target]}}{360} \\times ${n}\\) (ft their \\(x\\))`, `A1 for ${num}`],
        explanation: `${ctx.names[target]}'s angle is \\(${ks[target]} \\times ${xv} = ${angles[target]}^{\\circ}\\)\n\\(\\frac{${angles[target]}}{360} \\times ${n} = ${num}\\)`
      }
    );
    return {
      stem: `The pie chart shows information about ${ctx.what}.\nThe angles of the sectors are given in degrees.`,
      diagram: { svg, alt: `A pie chart: ${ctx.names.map((nm, i) => `${nm} ${labels[i]}`).join(", ")}.` },
      parts
    };
  }
});
