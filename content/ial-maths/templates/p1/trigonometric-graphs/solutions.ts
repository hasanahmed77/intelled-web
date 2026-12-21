// TR3: how many solutions a trig equation has in an interval (pattern catalogue: trigonometric-graphs.md).
// Spec: 1L Graphs of sine, cosine and tangent.
import { defineTemplate } from "@/features/content/template";
import { Q, fracLatex, type Pattern } from "../../../lib/common";

/**
 * a + b·fn(n x) = d on lo ≤ x ≤ hi (degrees).
 * easy: n = 1, one turn (0 to 360). medium: n = 2 or 3, or a wider interval. hard: d at a maximum or minimum (touching), or out of range.
 */
type Params = { fn: "sin" | "cos"; n: number; a: number; b: number; d: number; lo: number; hi: number };

/** Solutions in degrees of fn(n x) = c for lo ≤ x ≤ hi. */
function solve(fn: "sin" | "cos", n: number, c: number, lo: number, hi: number): number[] {
  if (Math.abs(c) > 1 + 1e-12) return [];
  const al = (fn === "sin" ? Math.asin(c) : Math.acos(c)) * (180 / Math.PI);
  const base = fn === "sin" ? [al, 180 - al] : [al, -al];
  const out = new Set<number>();
  for (let m = -10; m <= 10; m++) for (const u of base) {
    const x = (u + 360 * m) / n;
    if (x >= lo - 1e-9 && x <= hi + 1e-9) out.add(Math.round(x * 1e6) / 1e6 + 0);
  }
  return [...out].sort((p, q) => p - q);
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const fn = rng.pick(["sin", "cos"] as const);
    const b = rng.pick([-1, 1]) * rng.int(2, 6);
    const a = rng.int(-4, 4);
    if (difficulty === "easy") return { fn, n: 1, a, b, d: a + rng.int(-Math.abs(b) + 1, Math.abs(b) - 1), lo: 0, hi: 360 };
    if (difficulty === "medium") {
      const [lo, hi] = rng.pick([[0, 360], [-180, 180], [0, 720], [-360, 360]] as const);
      return { fn, n: rng.int(1, 3), a, b, d: a + rng.int(-Math.abs(b) + 1, Math.abs(b) - 1), lo, hi };
    }
    const [lo, hi] = rng.pick([[0, 360], [-180, 180], [0, 720], [0, 540], [-360, 360]] as const);
    return { fn, n: rng.int(1, 3), a, b, d: a + rng.pick([-1, 1]) * Math.abs(b) * rng.pick([1, 1, 1, 2]), lo, hi };
  },
  accept(v, difficulty) {
    if (difficulty === "medium" && v.n === 1 && v.lo === 0 && v.hi === 360) return false;
    if (difficulty !== "hard" && v.d === v.a) return false;
    const sols = solve(v.fn, v.n, (v.d - v.a) / v.b, v.lo, v.hi);
    return difficulty !== "hard" || sols.length !== 2;
  },
  build(v) {
    const c = (v.d - v.a) / v.b;
    const sols = solve(v.fn, v.n, c, v.lo, v.hi);
    const fnL = `\\${v.fn} ${v.n === 1 ? "" : v.n}x`;
    const lhs = `${v.a === 0 ? "" : `${v.a} ${v.b < 0 ? "-" : "+"} `}${v.a === 0 ? v.b : Math.abs(v.b)}${fnL}`;
    const show = (x: number) => (Number.isInteger(x) ? `${x}` : x.toFixed(1));
    const cQ = Q(v.d - v.a, v.b);
    const cL = fracLatex(cQ[0], cQ[1]);
    const out = Math.abs(c) > 1;
    const turns = (v.n * (v.hi - v.lo)) / 360;
    return {
      stem: `Consider the equation \\(${lhs} = ${v.d}\\), for \\(${v.lo}^{\\circ} \\le x \\le ${v.hi}^{\\circ}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Without solving the equation, state how many solutions it has in this interval.",
          boxes: [{ id: "n", label: "Number of solutions:", answer: { type: "number", value: sols.length } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 (2 marks) for \\(${sols.length}\\) (B1 on the paper for a correct reason, e.g. a sketch of \\(y = ${fnL}\\) and the line \\(y = ${cL}\\))`],
          explanation: out
            ? `Rearranged, \\(${fnL} = ${cL}\\). That is outside \\(-1 \\le ${fnL} \\le 1\\), so there are no solutions.`
            : `Rearranged, \\(${fnL} = ${cL}\\). Over the interval, \\(${v.n === 1 ? "x" : `${v.n}x`}\\) runs through ${turns} turn${turns === 1 ? "" : "s"} of \\(360^{\\circ}\\)${Math.abs(c) === 1 ? `, and the line \\(y = ${c}\\) only touches the curve at its ${c > 0 ? "maxima" : "minima"}` : ""}. The line \\(y = ${cL}\\) meets \\(y = ${fnL}\\) at \\(x = ${sols.map(show).join(", ")}\\) (to 1 d.p.): \\(${sols.length}\\) solution${sols.length === 1 ? "" : "s"}.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-trig-graphs-solutions",
  subject: "ial-maths",
  paper: 1,
  topic: "trigonometric-graphs",
  specRefs: ["1L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR3: number of solutions in an interval",
  ...pattern
});
