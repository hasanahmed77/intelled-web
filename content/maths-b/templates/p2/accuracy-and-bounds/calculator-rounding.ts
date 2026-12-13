// AB1 on Paper 2: a formula worked out on a calculator, then rounded (pattern catalogue:
// accuracy-and-bounds.md, from the specification, 1I). B1 per answer; the written form is checked
// (0.0470, not 0.047).
// (a) all the figures on the display (B1, at least 7 figures).
// Easy: (b) to 3 significant figures and (c) to 1 decimal place.
// Medium: (b) to 2 significant figures and (c) to 2 decimal places.
// Hard: (b) to 3 significant figures and (c) to 2 decimal places, where at least one of them must
// keep a zero at the end.
import { defineTemplate } from "@/features/content/template";
import { roundDp, writeDp, writeSf, writtenSpec } from "../../../lib/bounds";

type Params = { ctx: number; x: number; y: number };

type Ctx = { setup: (x: number, y: number) => string; ask: string; latex: string; f: (x: number, y: number) => number; x: [number, number, number]; y: [number, number, number]; unit: string };

// each input is a whole number from lo to hi, divided by `div`
const CONTEXTS: Ctx[] = [
  {
    setup: (x) => `The time, \\(T\\) seconds, for one swing of a pendulum of length \\(l\\) metres is given by \\(T = 2\\pi\\sqrt{\\frac{l}{9.8}}\\)\nA pendulum has length ${x} m.`,
    ask: "Work out the value of \\(T\\)",
    latex: "T",
    f: (x) => 2 * Math.PI * Math.sqrt(x / 9.8),
    x: [25, 240, 100],
    y: [1, 1, 1],
    unit: "s"
  },
  {
    setup: (x, y) => `A cylinder has radius ${x} cm and height ${y} cm.\nIts volume is \\(V = \\pi r^{2}h\\) cm³.`,
    ask: "Work out the value of \\(V\\)",
    latex: "V",
    f: (x, y) => Math.PI * x * x * y,
    x: [12, 95, 10],
    y: [15, 120, 10],
    unit: "cm³"
  },
  {
    setup: (x, y) => `A sum of money, \\(P\\) dollars, earns compound interest of ${y}% a year. After 3 years it is worth \\(P\\left(1 + \\frac{${y}}{100}\\right)^{3}\\) dollars.\n\\(P = ${x}\\)`,
    ask: "Work out how much the money is worth after 3 years, in dollars",
    latex: "A",
    f: (x, y) => x * (1 + y / 100) ** 3,
    x: [150, 4800, 1],
    y: [15, 65, 10],
    unit: "dollars"
  },
  {
    setup: (x, y) => `A ladder ${x} m long leans against a wall. Its foot is ${y} m from the wall.\nThe top of the ladder is \\(h\\) metres above the ground, where \\(h = \\sqrt{${x}^{2} - ${y}^{2}}\\)`,
    ask: "Work out the value of \\(h\\)",
    latex: "h",
    f: (x, y) => Math.sqrt(x * x - y * y),
    x: [35, 95, 10],
    y: [8, 25, 10],
    unit: "m"
  },
  {
    setup: (x, y) => `A car travels ${x} km in ${y} hours.\nIts average speed is \\(v\\) km/h.`,
    ask: "Work out the value of \\(v\\)",
    latex: "v",
    f: (x, y) => x / y,
    x: [1250, 4800, 10],
    y: [17, 65, 10],
    unit: "km/h"
  }
];

const ORD = ["", "1", "2", "3", "4"];
const dpWords = (n: number) => (n === 0 ? "the nearest whole number" : `${ORD[n]} decimal place${n === 1 ? "" : "s"}`);
const sfWords = (n: number) => `${ORD[n]} significant figure${n === 1 ? "" : "s"}`;
const ROUND: Record<string, { sf: number; dp: number }> = { easy: { sf: 3, dp: 1 }, medium: { sf: 2, dp: 2 }, hard: { sf: 3, dp: 2 } };

/** A rounding answer as a box with its common errors (only those that differ from the answer). */
function box(id: string, label: string, written: string, errors: { value: string; feedback: string }[]) {
  const seen = new Set([written]);
  return {
    id,
    label,
    answer: writtenSpec(written),
    commonErrors: errors.filter((e) => (seen.has(e.value) ? false : (seen.add(e.value), true))).map((e) => ({ match: writtenSpec(e.value), feedback: e.feedback }))
  };
}

const valueOf = (ctx: Ctx, x: number, y: number) => ctx.f(x / ctx.x[2], y / ctx.y[2]);

export default defineTemplate<Params>({
  id: "mb2-accuracy-and-bounds-calculator-rounding",
  subject: "maths-b",
  paper: 2,
  topic: "accuracy-and-bounds",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB1 (from the specification): a formula on the calculator, then its value to significant figures and decimal places",
  pick: (rng) => {
    const ctx = rng.int(0, CONTEXTS.length - 1);
    const c = CONTEXTS[ctx];
    return { ctx, x: rng.int(c.x[0], c.x[1]), y: rng.int(c.y[0], c.y[1]) };
  },
  accept: ({ ctx, x, y }, difficulty) => {
    const c = CONTEXTS[ctx];
    if (c.y[2] !== 1 && y % 10 === 0) return false;
    if (c.x[2] !== 1 && x % 10 === 0) return false;
    if (ctx === 3 && x <= y + 5) return false;
    const v = valueOf(c, x, y);
    const { sf, dp } = ROUND[difficulty];
    const s = writeSf(v, sf);
    const d = writeDp(v, dp);
    // not exact, and the two roundings differ
    if (Math.abs(v - roundDp(v, 4)) < 1e-9 || s === d) return false;
    if (difficulty !== "hard") return true;
    const keepsZero = (w: string) => w.includes(".") && w.endsWith("0");
    return keepsZero(s) || keepsZero(d);
  },
  build: ({ ctx, x, y }, difficulty) => {
    const c = CONTEXTS[ctx];
    const [xv, yv] = [x / c.x[2], y / c.y[2]];
    const v = valueOf(c, x, y);
    const display = Number(v.toPrecision(10));
    const { sf, dp } = ROUND[difficulty];
    const s = writeSf(v, sf);
    const d = writeDp(v, dp);
    return {
      stem: c.setup(xv, yv),
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `${c.ask}. Write down all the figures on your calculator display.`,
          boxes: [{ id: "display", label: "Calculator display", answer: { type: "number", value: display, accuracy: { kind: "sf", sf: 7 } } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${display} (at least 7 figures)`],
          explanation: `\\(${c.latex} = ${display}\\ldots\\) ${c.unit}`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Write your answer to part (a) correct to\n(i) ${sfWords(sf)}\n(ii) ${dpWords(dp)}`,
          boxes: [
            box("sf", `(i) to ${sfWords(sf)}`, s, [
              { value: String(Number(s)), feedback: `Keep the zero at the end: ${s} has ${sf} significant figures.` },
              { value: writeDp(v, sf), feedback: `That is ${sf} decimal places. Significant figures count from the first non-zero digit.` }
            ]),
            box("dp", `(ii) to ${dpWords(dp)}`, d, [
              { value: String(roundDp(v, dp)), feedback: `Keep the zero at the end: ${d} shows ${dpWords(dp)}.` },
              { value: writeSf(v, dp), feedback: `That is ${sfWords(dp)}. Decimal places count from the decimal point.` }
            ])
          ],
          rule: { kind: "each", marks: { sf: 1, dp: 1 } },
          markScheme: [`B1 for ${s}`, `B1 for ${d}`],
          explanation: `(i) Count ${sf} figures from the first non-zero digit of ${display} and look at the next digit: ${s}.\n(ii) Keep ${dp} digit${dp === 1 ? "" : "s"} after the decimal point and look at the next digit: ${d}.`
        }
      ]
    };
  }
});
