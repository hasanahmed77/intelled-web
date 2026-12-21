// SP3: optimisation problems (pattern catalogue: stationary-points.md).
// Spec: 2J Stationary points; maxima and minima in problems.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { expr, sf, type Pattern } from "../../../lib/common";

/**
 * easy: a rectangular pen against a wall, fencing L: area A = x(L − 2x); x for the greatest area and that area.
 * medium: an open or closed box with base x by mx and a fixed volume: S in terms of x; x for least S and that S.
 * hard: a closed cylinder of volume V cm³: S = 2πr² + 2V/r; r for least S (3 s.f.), least S (3 s.f.), nature.
 */
type Params = { L: number; k: number; m: number; V: number; ctx: number };

const nature = (answer: "max" | "min"): ChoiceSpec => ({ type: "choice", options: [{ id: "max", text: "Maximum" }, { id: "min", text: "Minimum" }], answer, fixedOrder: true });

/** Base x by m x: an open box is least at x = k when V = m²k³/(1 + m); a closed one when V = 2m²k³/(1 + m). */
const boxVolume = (v: Params) => ((v.ctx === 0 ? 1 : 2) * v.m * v.m * v.k ** 3) / (1 + v.m);

const pattern: Pattern<Params> = {
  pick(rng) {
    return { L: 4 * rng.int(5, 60), k: rng.int(2, 12), m: rng.int(1, 3), V: 50 * rng.int(4, 40), ctx: rng.int(0, 1) };
  },
  accept: (v, difficulty) => difficulty !== "medium" || Number.isInteger(boxVolume(v)),
  build(v, difficulty) {
    if (difficulty === "easy") {
      const x = v.L / 4, A = x * (v.L - 2 * x);
      const what = v.ctx ? "pen for goats" : "vegetable plot";
      return {
        stem: `A rectangular ${what} is built against a long straight wall, so fencing is needed on three sides only. \\(${v.L}\\) m of fencing is used. The two sides at right angles to the wall are each \\(x\\) m long.`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Write the area \\(A\\) m² in terms of \\(x\\).",
            boxes: [{ id: "a", label: "\\(A =\\)", answer: expr(`x*(${v.L} - 2*x)`) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(A = x(${v.L} - 2x)\\) or \\(${v.L}x - 2x^{2}\\)`],
            explanation: `The side along the wall is \\(${v.L} - 2x\\), so \\(A = x(${v.L} - 2x) = ${v.L}x - 2x^{2}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Use calculus to find the value of \\(x\\) that gives the greatest area, and that area.",
            boxes: [
              { id: "d", label: "\\(\\frac{dA}{dx} =\\)", answer: expr(`${v.L} - 4*x`) },
              { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } },
              { id: "m", label: "Greatest area (m²):", answer: { type: "number", value: A } }
            ],
            rule: { kind: "final", final: ["x", "m"], marks: 4, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\frac{dA}{dx} = ${v.L} - 4x\\)`, `M1 A1 (on the paper) for \\(x = ${x}\\)`, `A1 (4 in all) for \\(A = ${A}\\)`],
            explanation: `\\(\\frac{dA}{dx} = ${v.L} - 4x = 0\\) when \\(x = ${x}\\). Then \\(A = ${x} \\times ${v.L - 2 * x} = ${A}\\) m². \\(\\frac{d^{2}A}{dx^{2}} = -4 < 0\\), so this is a maximum.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // open: S = m x² + 2(1 + m)V/(m x), least S = 3m k²; closed: S = 2m x² + 2(1 + m)V/(m x), least S = 6m k²
      const open = v.ctx === 0, m = v.m, V = boxVolume(v), x = v.k, lids = open ? 1 : 2;
      const S = 3 * lids * m * x * x, side = (2 * (1 + m) * V) / m;
      const co = (n: number) => (n === 1 ? "" : `${n}`);
      const base = `${co(lids * m)}x^{2}`, baseV = `${lids * m}*x^2`, dBase = `${2 * lids * m}x`, ddBase = 2 * lids * m;
      const area = `${co(m)}x^{2}`;
      const baseText = m === 1 ? "a square base of side \\(x\\) cm" : `a rectangular base \\(x\\) cm wide and \\(${m}x\\) cm long`;
      return {
        stem: `${open ? "An open box (no lid)" : "A closed box"} has ${baseText} and a volume of \\(${V}\\) cm³. Its ${open ? "outside" : "total"} surface area is \\(S\\) cm².`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Write \\(S\\) in terms of \\(x\\).",
            boxes: [{ id: "s", label: "\\(S =\\)", answer: expr(`${baseV} + ${side}/x`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for the height \\(h = \\frac{${V}}{${area}}\\)`, `A1 (2 marks) for \\(S = ${base} + \\frac{${side}}{x}\\)`],
            explanation: `The height is \\(h = \\frac{${V}}{${area}}\\). ${open ? "The base is" : "The base and lid are"} \\(${base}\\) and the four sides are \\(${2 * (1 + m)}xh = \\frac{${side}}{x}\\), so \\(S = ${base} + \\frac{${side}}{x}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Use calculus to find the value of \\(x\\) for which \\(S\\) is least, and the least value of \\(S\\).",
            boxes: [
              { id: "x", label: "\\(x =\\)", answer: { type: "number", value: x } },
              { id: "m", label: "Least \\(S\\):", answer: { type: "number", value: S } }
            ],
            rule: { kind: "each", marks: { x: 3, m: 1 } },
            markScheme: [`M1 (on the paper) for \\(\\frac{dS}{dx} = ${dBase} - \\frac{${side}}{x^{2}}\\)`, `M1 A1 (3 marks) for \\(x^{3} = ${x ** 3}\\), \\(x = ${x}\\)`, `A1 (1 mark) for \\(S = ${S}\\)`],
            explanation: `\\(\\frac{dS}{dx} = ${dBase} - \\frac{${side}}{x^{2}} = 0\\) gives \\(x^{3} = ${x ** 3}\\), so \\(x = ${x}\\). Then \\(S = ${lids * m * x * x} + \\frac{${side}}{${x}} = ${S}\\).`
          },
          {
            id: "c", label: "(c)", stem: "Use the second derivative to decide whether this is a maximum or a minimum.",
            boxes: [{ id: "n", label: "Nature:", answer: nature("min") }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(\\frac{d^{2}S}{dx^{2}} = ${ddBase} + \\frac{${2 * side}}{x^{3}} > 0\\): a minimum`],
            explanation: `\\(\\frac{d^{2}S}{dx^{2}} = ${ddBase} + \\frac{${2 * side}}{x^{3}} = ${ddBase + (2 * side) / x ** 3}\\) at \\(x = ${x}\\), positive: a minimum.`
          }
        ]
      };
    }
    const r = Math.cbrt(v.V / (2 * Math.PI));
    const S = 2 * Math.PI * r * r + (2 * v.V) / r;
    return {
      stem: `A closed cylindrical can has radius \\(r\\) cm and volume \\(${v.V}\\) cm³. Its total surface area is \\(S\\) cm².`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Write \\(S\\) in terms of \\(r\\).",
          boxes: [{ id: "s", label: "\\(S =\\)", answer: expr(`2*pi*r^2 + ${2 * v.V}/r`, ["r"]) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(h = \\frac{${v.V}}{\\pi r^{2}}\\)`, `A1 (2 marks) for \\(S = 2\\pi r^{2} + \\frac{${2 * v.V}}{r}\\)`],
          explanation: `\\(\\pi r^{2}h = ${v.V}\\), so \\(h = \\frac{${v.V}}{\\pi r^{2}}\\). \\(S = 2\\pi r^{2} + 2\\pi r h = 2\\pi r^{2} + \\frac{${2 * v.V}}{r}\\).`
        },
        {
          id: "b", label: "(b)", stem: "Use calculus to find the value of \\(r\\) for which \\(S\\) is least, and the least value of \\(S\\), each to 3 significant figures.",
          boxes: [
            { id: "r", label: "\\(r =\\)", answer: sf(r, 3) },
            { id: "m", label: "Least \\(S\\):", answer: sf(S, 3) }
          ],
          rule: { kind: "each", marks: { r: 3, m: 2 } },
          markScheme: [`M1 (on the paper) for \\(\\frac{dS}{dr} = 4\\pi r - \\frac{${2 * v.V}}{r^{2}}\\)`, `M1 A1 (3 marks) for \\(r^{3} = \\frac{${v.V}}{2\\pi}\\), \\(r = ${sf(r, 3).value}\\)`, `M1 A1 (2 marks) for \\(S = ${sf(S, 3).value}\\)`],
          explanation: `\\(\\frac{dS}{dr} = 4\\pi r - \\frac{${2 * v.V}}{r^{2}} = 0\\) gives \\(r^{3} = \\frac{${v.V}}{2\\pi}\\), so \\(r = ${r.toFixed(4)}\\ldots \\approx ${sf(r, 3).value}\\). Then \\(S = 2\\pi r^{2} + \\frac{${2 * v.V}}{r} = ${S.toFixed(2)}\\ldots \\approx ${sf(S, 3).value}\\) (use the unrounded \\(r\\)).`
        },
        {
          id: "c", label: "(c)", stem: "Justify that this value of \\(S\\) is a minimum.",
          boxes: [{ id: "n", label: "Nature:", answer: nature("min") }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 (1 mark) for \\(\\frac{d^{2}S}{dr^{2}} = 4\\pi + \\frac{${4 * v.V}}{r^{3}} > 0\\): a minimum`],
          explanation: `\\(\\frac{d^{2}S}{dr^{2}} = 4\\pi + \\frac{${4 * v.V}}{r^{3}}\\), which is positive for \\(r > 0\\): a minimum.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-stationary-points-optimisation",
  subject: "ial-maths",
  paper: 2,
  topic: "stationary-points",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP3: optimisation",
  ...pattern
});
