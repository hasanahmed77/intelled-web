// TG1 + TG3: the image of a marked point, and the roots, after a transformation (pattern catalogue: transformations-of-graphs.md).
// Spec: 1H Transformations of graphs: y = af(x), y = f(x) + a, y = f(x + a), y = f(ax).
import { defineTemplate } from "@/features/content/template";
import type { SetSpec } from "@/features/marking/types";
import { Q, div, exactQ, fracLatex, mul, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

type Rat = [number, number];
/** "shiftx": f(x + a); "shifty": f(x) + a; "stretchy": a f(x); "stretchx": f(a x) (a may be a fraction p/q). */
type Kind = "shiftx" | "shifty" | "stretchy" | "stretchx";
type Params = { kind: Kind; a: Rat; px: number; py: number; r1: number; r2: number; max: boolean };

const rl = (r: Rat) => fracLatex(r[0], r[1]);
function image(kind: Kind, a: Rat, [x, y]: [Rat, Rat]): [Rat, Rat] {
  if (kind === "shiftx") return [[x[0] * a[1] - a[0] * x[1], x[1] * a[1]], y];
  if (kind === "shifty") return [x, [y[0] * a[1] + a[0] * y[1], y[1] * a[1]]];
  if (kind === "stretchy") return [x, mul(a, y)];
  return [div(x, a), y];
}
function eqL(kind: Kind, a: Rat) {
  const aL = rl(a);
  const signed = a[0] < 0 ? ` - ${rl([-a[0], a[1]])}` : ` + ${aL}`;
  if (kind === "shiftx") return `y = f(x${signed})`;
  if (kind === "shifty") return `y = f(x)${signed}`;
  if (kind === "stretchy") return `y = ${a[0] === -1 && a[1] === 1 ? "-" : aL}f(x)`;
  return `y = f(${a[0] === -1 && a[1] === 1 ? "-" : a[1] === 1 ? aL : `\\frac{${a[0] < 0 ? "-" : ""}x}{${a[1]}}`}${a[1] === 1 ? "x" : ""})`.replace("\\frac{-x}", "-\\frac{x}");
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const base = { px: rng.int(-5, 6), py: rng.pick([-1, 1]) * rng.int(2, 9), r1: rng.int(-6, -1), r2: rng.int(1, 7), max: rng.bool() };
    if (difficulty === "easy") return { ...base, kind: rng.pick(["shiftx", "shifty"] as const), a: Q(rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) };
    if (difficulty === "medium") return { ...base, kind: rng.pick(["stretchy", "stretchx"] as const), a: Q(rng.pick([-3, -2, -1, 2, 3, 4])) };
    return { ...base, kind: rng.pick(["stretchx", "stretchx", "stretchy"] as const), a: rng.pick([Q(1, 2), Q(1, 3), Q(-1, 2), Q(1, 4), Q(-2), Q(3)]) };
  },
  accept(v) {
    // the marked point is a turning point that lies between the roots
    if (v.kind === "stretchx" && v.px === 0) return false;
    return v.px > v.r1 && v.px < v.r2 && (v.max ? v.py > 0 : v.py < 0);
  },
  build(v) {
    const P: [Rat, Rat] = [Q(v.px), Q(v.py)];
    const [ix, iy] = image(v.kind, v.a, P);
    const roots = [v.r1, v.r2].map((r) => image(v.kind, v.a, [Q(r), Q(0)])[0]);
    const rootsShifty = v.kind === "shifty";
    const tL = eqL(v.kind, v.a);
    const wrongShift: [Rat, Rat] = v.kind === "shiftx" ? image("shiftx", [-v.a[0], v.a[1]], P) : v.kind === "stretchx" ? [mul(P[0], v.a), P[1]] : [ix, iy];
    const turning = v.max ? "maximum" : "minimum";
    const m = (r: Rat) => `\\(${rl(r)}\\)`;
    const negA: Rat = [-v.a[0], v.a[1]];
    const rule = {
      shiftx: `the graph moves ${v.a[0] < 0 ? "right" : "left"} by ${m([Math.abs(v.a[0]), v.a[1]])}: add ${m(negA)} to every \\(x\\) coordinate`,
      shifty: `the graph moves ${v.a[0] < 0 ? "down" : "up"} by ${m([Math.abs(v.a[0]), v.a[1]])}: add ${m(v.a)} to every \\(y\\) coordinate`,
      stretchy: `multiplying \\(f(x)\\) by ${m(v.a)} is a stretch parallel to the \\(y\\)-axis${v.a[0] < 0 ? " combined with a reflection in the \\(x\\)-axis" : ""}: multiply every \\(y\\) coordinate by ${m(v.a)}`,
      stretchx: `replacing \\(x\\) by \\(${rl(v.a)}x\\) is a stretch parallel to the \\(x\\)-axis${v.a[0] < 0 ? " combined with a reflection in the \\(y\\)-axis" : ""}: divide every \\(x\\) coordinate by ${m(v.a)}`
    }[v.kind];
    const xErr = wrongShift[0][0] * ix[1] !== ix[0] * wrongShift[0][1] ? [{ match: exactQ(wrongShift[0]), feedback: v.kind === "shiftx" ? "\\(f(x + a)\\) moves the graph by \\(-a\\) in the \\(x\\) direction: the opposite way to the sign." : "Inside the bracket the effect is the inverse: \\(f(ax)\\) divides the \\(x\\) coordinates by \\(a\\)." }] : [];
    const rootsSpec: SetSpec = { type: "set", items: roots.map(exactQ) };
    return {
      stem: `The curve \\(y = f(x)\\) has a ${turning} point at \\(P(${v.px}, ${v.py})\\) and meets the \\(x\\)-axis only at \\((${v.r1}, 0)\\) and \\((${v.r2}, 0)\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Give the coordinates of the point that \\(P\\) is mapped to on the curve with equation \\(${tL}\\).`,
          boxes: [
            { id: "x", label: "\\(x\\)-coordinate:", answer: exactQ(ix), commonErrors: xErr },
            { id: "y", label: "\\(y\\)-coordinate:", answer: exactQ(iy) }
          ],
          rule: { kind: "each", marks: { x: 1, y: 1 } },
          markScheme: [`B1 for \\(x = ${rl(ix)}\\)`, `B1 for \\(y = ${rl(iy)}\\)`],
          explanation: `For \\(${tL}\\), ${rule}. So \\(P(${v.px}, ${v.py})\\) maps to \\((${rl(ix)}, ${rl(iy)})\\).`
        },
        rootsShifty
          ? {
              id: "b",
              label: "(b)",
              stem: `Find the \\(y\\) coordinate of the point where the curve with equation \\(${tL}\\) crosses the vertical line \\(x = ${v.r1}\\).`,
              boxes: [{ id: "y", label: "\\(y =\\)", answer: exactQ(v.a) }],
              rule: { kind: "all", marks: 1 },
              markScheme: [`B1 for \\(y = ${rl(v.a)}\\)`],
              explanation: `\\(f(${v.r1}) = 0\\), so on the new curve \\(y = 0 ${v.a[0] < 0 ? "-" : "+"} ${rl([Math.abs(v.a[0]), v.a[1]])} = ${rl(v.a)}\\).`
            }
          : {
              id: "b",
              label: "(b)",
              stem: `Write down the solutions of the equation \\(${tL.replace("y = ", "")} = 0\\).`,
              boxes: [{ id: "roots", label: "\\(x =\\)", answer: rootsSpec }],
              rule: { kind: "all", marks: 2 },
              markScheme: [`2 marks for \\(x = ${roots.map(rl).join("\\) and \\(x = ")}\\) (B1 B1 on the paper)`],
              explanation: `The roots of \\(f(x) = 0\\) are \\(${v.r1}\\) and \\(${v.r2}\\). ${v.kind === "stretchy" ? `Multiplying \\(f(x)\\) by a constant doesn't move the roots: \\(x = ${roots.map(rl).join("\\) and \\(x = ")}\\).` : `The same rule moves them: \\(x = ${roots.map(rl).join("\\) and \\(x = ")}\\).`}`
            }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-transformations-of-graphs-images",
  subject: "ial-maths",
  paper: 1,
  topic: "transformations-of-graphs",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TG1 and TG3: the image of a point and the roots after a transformation",
  ...neatly(pattern)
});
