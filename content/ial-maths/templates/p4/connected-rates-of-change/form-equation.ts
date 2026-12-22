// CR2: forming a differential equation from words (pattern catalogue: connected-rates-of-change.md).
// Spec: 4F Connected rates of change; forming simple differential equations.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, type Pattern } from "../../../lib/common";
import { konst } from "../../../lib/models";

/**
 * easy: a rate proportional to a quantity (or to a difference): the constant from one reading.
 * medium: a rate inversely proportional to a power: the constant, then the rate later.
 * hard: a volume rate turned into a radius or depth rate of the form k/rⁿ.
 */
type Params = { ctx: number; x: number; rate: number; T: number; y: number; n: number };

const EASY = [
  { what: "The mass \\(m\\) grams of a radioactive sample falls", v: "m", unit: "grams per year", neg: true, amb: false },
  { what: "The number \\(N\\) of cells in a dish grows", v: "N", unit: "cells per hour", neg: false, amb: false },
  { what: "The temperature \\(\\theta\\)°C of a hot pan falls", v: "\\theta", unit: "°C per minute", neg: true, amb: true },
  { what: "The depth \\(d\\) cm of water in a leaking tank falls", v: "d", unit: "cm per minute", neg: true, amb: false }
];
const MED = [
  { what: "The radius \\(r\\) cm of a patch of damp", v: "r", unit: "cm per day" },
  { what: "The length \\(l\\) cm of a crack in a wall", v: "l", unit: "cm per month" },
  { what: "The height \\(h\\) metres of a tree", v: "h", unit: "metres per year" }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ ctx: rng.int(0, 3), x: rng.int(2, 12), rate: rng.int(1, 9), T: rng.int(15, 25), y: rng.int(2, 12), n: rng.int(1, 3) }),
  accept: (v, difficulty) => (difficulty === "medium" ? v.x !== v.y && v.x <= 10 : true),
  build(v, difficulty) {
    if (difficulty === "easy") {
      const c = EASY[v.ctx], X = 10 * v.x + (c.amb ? v.T : 0), k = Q(v.rate, 10 * v.x);
      const letter = c.v === "\\theta" ? "y" : c.v;
      const base = c.amb ? `the difference between \\(\\theta\\) and the room temperature, ${v.T}°C` : `\\(${c.v}\\)`;
      const body = c.amb ? `(\\theta - ${v.T})` : c.v;
      const val = c.amb ? `(y - ${v.T})` : letter;
      return {
        stem: `${c.what} at a rate proportional to ${base}. ${c.amb ? "Use \\(y\\) for \\(\\theta\\) in your answer. " : ""}When \\(${c.v} = ${X}\\), the rate is ${v.rate} ${c.unit}.`,
        parts: [{
          id: "a", label: "", stem: `Find \\(\\frac{d${c.v}}{dt}\\) in terms of \\(${letter}\\), where \\(t\\) is the time.`,
          boxes: [{ id: "k", label: "Constant of proportionality (positive):", answer: { type: "exact", value: `${k[0]}/${k[1]}`, decimalOk: true } }, { id: "e", label: `\\(\\frac{d${c.v}}{dt} =\\)`, answer: expr(`${c.neg ? "-" : ""}(${k[0]}/${k[1]})*${val}`, [letter]), commonErrors: c.neg ? [{ match: expr(`(${k[0]}/${k[1]})*${val}`, [letter]), feedback: "The quantity is falling, so its rate of change is negative." }] : [] }],
          rule: { kind: "final", final: "e", marks: 3, method: [{ box: "k", marks: 2 }] },
          markScheme: [`B1 (on the paper) for \\(\\frac{d${c.v}}{dt} = ${c.neg ? "-" : ""}k${body}\\)`, `M1 (2 marks) for \\(k = \\frac{${v.rate}}{${10 * v.x}}\\)`, `A1 (3 in all) for \\(${c.neg ? "-" : ""}${k[0] === 1 && k[1] === 1 ? "" : fracLatex(k[0], k[1])}${body}\\)`],
          explanation: `"Proportional to" means \\(\\frac{d${c.v}}{dt} = ${c.neg ? "-" : ""}k${body}\\)${c.neg ? ", with a minus sign because it is falling" : ""}. The rate ${v.rate} when \\(${c.v} = ${X}\\) gives \\(${v.rate} = ${10 * v.x}k\\), so \\(k = ${fracLatex(k[0], k[1])}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const c = MED[v.ctx % 3], p = v.n, K = Q(v.rate * v.x ** p, 10), later = Q(v.rate * v.x ** p, 10 * v.y ** p);
      const den = p === 1 ? c.v : `${c.v}^{${p}}`;
      const pw = p === 1 ? `\\(${c.v}\\)` : p === 2 ? `the square of \\(${c.v}\\)` : `the cube of \\(${c.v}\\)`;
      const eqL = K[1] === 1 ? `\\frac{${K[0]}}{${den}}` : `\\frac{${K[0]}}{${K[1]}${den}}`;
      return {
        stem: `${c.what} increases at a rate inversely proportional to ${pw}. When \\(${c.v} = ${v.x}\\), the rate is ${v.rate / 10} ${c.unit}.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Find \\(\\frac{d${c.v}}{dt}\\) in terms of \\(${c.v}\\).`,
            boxes: [{ id: "e", label: `\\(\\frac{d${c.v}}{dt} =\\)`, answer: expr(`${K[0]}/(${K[1]}*${c.v}^${p})`, [c.v]), commonErrors: [{ match: expr(`(${v.rate}/${10 * v.x ** p})*${c.v}^${p}`, [c.v]), feedback: `That is directly proportional. Inversely proportional means \\(\\frac{k}{${den}}\\).` }] }],
            rule: { kind: "all", marks: 3 }, markScheme: [`B1 (on the paper) for \\(\\frac{k}{${den}}\\)`, `M1 (on the paper) for \\(${v.rate / 10} = \\frac{k}{${v.x ** p}}\\)`, `A1 (3 marks) for \\(${eqL}\\)`],
            explanation: `\\(\\frac{d${c.v}}{dt} = \\frac{k}{${den}}\\). When \\(${c.v} = ${v.x}\\): \\(${v.rate / 10} = \\frac{k}{${v.x ** p}}\\), so \\(k = ${fracLatex(K[0], K[1])}\\). So \\(\\frac{d${c.v}}{dt} = ${eqL}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the rate when \\(${c.v} = ${v.y}\\), as an exact value.`,
            boxes: [{ id: "r", label: `Rate (${c.unit}):`, answer: { type: "exact", value: `${later[0]}/${later[1]}`, decimalOk: true } }], rule: { kind: "all", marks: 1 }, markScheme: [`A1 (1 mark) for \\(${fracLatex(later[0], later[1])}\\)`],
            explanation: `Put \\(${c.v} = ${v.y}\\) into the equation: the rate is \\(${fracLatex(later[0], later[1])}\\).`
          }
        ]
      };
    }
    // hard: sphere dV/dt = R → dr/dt = R/(4π r²); hemisphere bowl? cube side; cylinder radius fixed; cone
    const R = v.rate * v.x;
    const h = [
      { stem: `A balloon stays spherical as air is pumped in at ${R} cm³ per second. Its volume is \\(V = \\frac{4}{3}\\pi r^{3}\\), where \\(r\\) cm is its radius.`, l: "r", k: Q(R, 4), pow: 2, dV: "4\\pi r^{2}", dv: "4*pi*r^2", pi: true },
      { stem: `A cube of ice of side \\(x\\) cm melts, and its volume decreases at ${R} cm³ per hour. It stays a cube.`, l: "x", k: Q(-R, 3), pow: 2, dV: "3x^{2}", dv: "3*x^2", pi: false },
      { stem: `A hemispherical loaf of dough of radius \\(r\\) cm has volume \\(V = \\frac{2}{3}\\pi r^{3}\\). It rises so that its volume increases at ${R} cm³ per minute.`, l: "r", k: Q(R, 2), pow: 2, dV: "2\\pi r^{2}", dv: "2*pi*r^2", pi: true },
      { stem: `Water runs into a cone with its point at the bottom at ${R} cm³ per second. When the depth is \\(h\\) cm, the volume is \\(V = \\frac{\\pi h^{3}}{${3 * v.y}}\\).`, l: "h", k: Q(R * v.y), pow: 2, dV: `\\frac{\\pi h^{2}}{${v.y}}`, dv: `pi*h^2/${v.y}`, pi: true }
    ][v.ctx];
    const kL = h.pi ? (h.k[1] === 1 ? `\\frac{${h.k[0]}}{\\pi}` : `\\frac{${h.k[0]}}{${h.k[1]}\\pi}`) : fracLatex(h.k[0], h.k[1]);
    return {
      stem: h.stem,
      parts: [
        {
          id: "a", label: "(a)", stem: `Find \\(\\frac{dV}{d${h.l}}\\).`,
          boxes: [{ id: "d", label: "", answer: expr(h.dv, [h.l]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${h.dV}\\)`],
          explanation: `Differentiate ${v.ctx === 1 ? "\\(V = x^{3}\\)" : "the volume"}: \\(\\frac{dV}{d${h.l}} = ${h.dV}\\).`
        },
        {
          id: "b", label: "(b)", stem: `\\(\\frac{d${h.l}}{dt} = \\frac{k}{${h.l}^{2}}\\), where \\(k\\) is a constant. Find the exact value of \\(k\\).`,
          boxes: [{ id: "k", label: "\\(k =\\)", answer: konst(`${h.k[0]}/${h.k[1]}${h.pi ? "/pi" : ""}`), commonErrors: v.ctx === 1 ? [{ match: konst(`${-h.k[0]}/${h.k[1]}`), feedback: "The volume is decreasing, so \\(\\frac{dV}{dt}\\) is negative." }] : [] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`B1 (on the paper) for \\(\\frac{dV}{dt} = ${v.ctx === 1 ? -R : R}\\)`, `M1 (on the paper) for \\(\\frac{d${h.l}}{dt} = \\frac{dV}{dt} \\div \\frac{dV}{d${h.l}}\\)`, `A1 (3 marks) for \\(k = ${kL}\\)`],
          explanation: `\\(\\frac{dV}{dt} = ${v.ctx === 1 ? -R : R}\\). By the chain rule, \\(\\frac{d${h.l}}{dt} = ${v.ctx === 1 ? -R : R} \\div ${h.dV}\\), which is \\(\\frac{k}{${h.l}^{2}}\\) with \\(k = ${kL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-connected-rates-form-equation",
  subject: "ial-maths", paper: 4, topic: "connected-rates-of-change", specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CR2: forming a differential equation",
  ...pattern
});
