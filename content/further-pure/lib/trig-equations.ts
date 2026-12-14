// Trigonometric equations in an interval (pattern catalogue:
// content/further-pure/analysis/patterns/trig-equations.md). The solver is
// shared with addition-formulae.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, NumberSpec, SetSpec } from "@/features/marking/types";
import type { Pattern } from "./logs";
import { latex, Q, type Q as Rat } from "./rational";
import { f1, dp1 } from "./triangles";

export type Fn = "sin" | "cos" | "tan";
const RAD = Math.PI / 180;
const inv = { sin: Math.asin, cos: Math.acos, tan: Math.atan };

/**
 * All x (degrees) with lo ≤ x ≤ hi (or < hi) such that fn(a·x + b) = k.
 * Values are rounded to 1e-9 so exact angles stay whole numbers.
 */
export function solveDeg(fn: Fn, k: number, a: number, b: number, lo: number, hi: number, hiIncluded = false): number[] {
  const p = inv[fn](k) / RAD;
  const base = fn === "sin" ? [p, 180 - p] : fn === "cos" ? [p, -p] : [p];
  const period = fn === "tan" ? 180 : 360;
  const out: number[] = [];
  const minT = a * lo + b;
  const maxT = a * hi + b;
  for (const t0 of base) {
    for (let n = Math.floor((minT - t0) / period) - 1; t0 + n * period <= maxT + period; n += 1) {
      const t = t0 + n * period;
      const x = Math.round(((t - b) / a) * 1e9) / 1e9;
      if (x >= lo - 1e-9 && (hiIncluded ? x <= hi + 1e-9 : x < hi - 1e-9) && !out.some((y) => Math.abs(y - x) < 1e-6)) out.push(x === 0 ? 0 : x);
    }
  }
  return out.sort((u, v) => u - v);
}

/** Degrees as an exact multiple of π: "\frac{7\pi}{12}", text "7*pi/12". */
export function piOf(deg: number): { l: string; t: string } {
  if (Math.abs(deg) < 1e-9) return { l: "0", t: "0" };
  const r = Q(Math.round(deg * 1000), 180000);
  const num = r[0] === 1 ? "\\pi" : r[0] === -1 ? "-\\pi" : `${r[0]}\\pi`;
  const numT = r[0] === 1 ? "pi" : r[0] === -1 ? "-pi" : `${r[0]}*pi`;
  return { l: r[1] === 1 ? num : `\\frac{${num}}{${r[1]}}`, t: r[1] === 1 ? numT : `${numT}/${r[1]}` };
}

export const degSet = (xs: number[]): SetSpec => ({ type: "set", items: xs.map(dp1) });
export const intSet = (xs: number[]): SetSpec => ({ type: "set", items: xs.map((x): NumberSpec => ({ type: "number", value: x })) });
export const piSet = (xs: number[]): SetSpec => ({ type: "set", items: xs.map((x): ExactSpec => ({ type: "exact", value: piOf(x).t })) });
export const degList = (xs: number[]) => xs.map((x) => `${f1(x)}^{\\circ}`).join(", ");
export const intList = (xs: number[]) => xs.map((x) => `${x}^{\\circ}`).join(", ");
export const piList = (xs: number[]) => xs.map((x) => piOf(x).l).join(", ");
/** A decimal for display: 0.35, -0.6. */
export const dec = (n: number) => String(Number(n.toFixed(4)));

/** Special values: sin/cos/tan = value at a principal angle (degrees). */
export const SPECIAL: Record<Fn, Array<{ k: number; l: string; t: string }>> = {
  sin: [
    { k: 0.5, l: "\\frac{1}{2}", t: "1/2" },
    { k: -0.5, l: "-\\frac{1}{2}", t: "-1/2" },
    { k: Math.SQRT2 / 2, l: "\\frac{\\sqrt{2}}{2}", t: "sqrt(2)/2" },
    { k: Math.sqrt(3) / 2, l: "\\frac{\\sqrt{3}}{2}", t: "sqrt(3)/2" },
    { k: -Math.sqrt(3) / 2, l: "-\\frac{\\sqrt{3}}{2}", t: "-sqrt(3)/2" }
  ],
  cos: [
    { k: 0.5, l: "\\frac{1}{2}", t: "1/2" },
    { k: -0.5, l: "-\\frac{1}{2}", t: "-1/2" },
    { k: Math.SQRT2 / 2, l: "\\frac{\\sqrt{2}}{2}", t: "sqrt(2)/2" },
    { k: -Math.SQRT2 / 2, l: "-\\frac{\\sqrt{2}}{2}", t: "-sqrt(2)/2" },
    { k: Math.sqrt(3) / 2, l: "\\frac{\\sqrt{3}}{2}", t: "sqrt(3)/2" }
  ],
  tan: [
    { k: 1, l: "1", t: "1" },
    { k: -1, l: "-1", t: "-1" },
    { k: Math.sqrt(3), l: "\\sqrt{3}", t: "sqrt(3)" },
    { k: -Math.sqrt(3), l: "-\\sqrt{3}", t: "-sqrt(3)" },
    { k: Math.sqrt(3) / 3, l: "\\frac{\\sqrt{3}}{3}", t: "sqrt(3)/3" }
  ]
};

const argL = (a: number, b: number, v: string, radians: boolean) => {
  const ax = a === 1 ? v : `${a}${v}`;
  if (b === 0) return ax;
  if (radians) {
    const p = piOf(Math.abs(b));
    return `\\left(${ax} ${b < 0 ? "-" : "+"} ${p.l}\\right)`;
  }
  return `(${ax} ${b < 0 ? "-" : "+"} ${Math.abs(b)}^{\\circ})`;
};

// ---------------------------------------------------------------------------
// TE1 · sin, cos or tan of a multiple or shifted angle = k
// ---------------------------------------------------------------------------

/**
 * easy:   fn x = k (k a decimal), 0° ≤ x < 360°, 1 dp
 * medium: fn(a x) = k, a = 2 or 3, 0° ≤ x < 360° (or 180°), 1 dp
 * hard:   fn(a x + b) = special value, radians, exact multiples of π
 */
type TE1 = { fn: Fn; k: number; a: number; b: number; sp: number; hi: number };

export const te1: Pattern<TE1> = {
  pick(rng, difficulty) {
    const fn = rng.pick(["sin", "cos", "tan"] as Fn[]);
    const k = fn === "tan" ? rng.int(-30, 30) / 10 : rng.int(-19, 19) / 20;
    if (difficulty === "hard") return { fn, k, a: rng.int(1, 3), b: rng.pick([30, 45, 60, -30, -45, -60, 90]), sp: rng.int(0, 4), hi: rng.pick([180, 360]) };
    return { fn, k, a: difficulty === "easy" ? 1 : rng.int(2, 3), b: 0, sp: 0, hi: difficulty === "medium" ? rng.pick([180, 360]) : 360 };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const n = solveDeg(v.fn, SPECIAL[v.fn][v.sp].k, v.a, v.b, 0, v.hi).length;
      return n >= 2 && n <= 6 && !(v.a === 1 && Math.abs(v.b) === 90);
    }
    return Math.abs(v.k) > 0.04 && solveDeg(v.fn, v.k, v.a, v.b, 0, v.hi).length >= 2;
  },
  build(v, difficulty): QuestionContent {
    const radians = difficulty === "hard";
    const sp = SPECIAL[v.fn][v.sp];
    const k = radians ? sp.k : v.k;
    const kL = radians ? sp.l : dec(v.k);
    const xs = solveDeg(v.fn, k, v.a, v.b, 0, v.hi);
    const eq = `\\${v.fn} ${argL(v.a, v.b, "x", radians)} = ${kL}`;
    const range = radians ? `\\(0 \\leq x < ${piOf(v.hi).l}\\)` : `\\(0^{\\circ} \\leq x < ${v.hi}^{\\circ}\\)`;
    const p = inv[v.fn](k) / RAD;
    const principal = radians ? piOf(p).l : `${f1(p)}^{\\circ}`;
    const answer = radians ? piSet(xs) : degSet(xs);
    const list = radians ? piList(xs) : degList(xs);
    const second = v.fn === "sin" ? `${radians ? "\\pi" : "180^{\\circ}"} - ${principal}` : v.fn === "cos" ? `-${principal}` : `${principal} + ${radians ? "\\pi" : "180^{\\circ}"}`;
    const argRange = v.a === 1 && v.b === 0 ? "" : ` Work in the range for \\(${argL(v.a, v.b, "x", radians).replace(/^\\left\(|\\right\)$/g, "")}\\) first, then ${v.b !== 0 ? `${v.b < 0 ? "add" : "subtract"} ${radians ? piOf(Math.abs(v.b)).l : `${Math.abs(v.b)}^{\\circ}`} and ` : ""}divide by \\(${v.a}\\).`;
    return {
      stem: `Solve \\(${eq}\\) for ${range}.${radians ? " Give your answers as exact multiples of \\(\\pi\\)." : " Give your answers to 1 decimal place."}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "List every solution in the interval.",
          boxes: [
            {
              id: "x",
              label: "\\(x =\\)",
              answer,
              commonErrors: xs.length > 1 ? [{ match: radians ? piSet([xs[0]]) : degSet([xs[0]]), feedback: "There is more than one solution: find every angle in the interval, not just the first." }] : []
            }
          ],
          rule: { kind: "all", marks: v.a === 1 && v.b === 0 ? 3 : 4 },
          markScheme: [`M1 for the principal value \\(${principal}\\)`, `M1 for a second value (\\(${second}\\), or adding a period)`, ...(v.a === 1 && v.b === 0 ? [] : ["M1 for undoing the multiple and shift"]), `A1 for all of \\(${list}\\) and no others`],
          explanation: `The principal value is \\(${principal}\\); the other solution in a cycle is \\(${second}\\), and the pattern repeats every \\(${v.fn === "tan" ? (radians ? "\\pi" : "180^{\\circ}") : radians ? "2\\pi" : "360^{\\circ}"}\\).${argRange} Solutions: \\(x = ${list}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TE2 · Equations that factorise or become a quadratic
// ---------------------------------------------------------------------------

/**
 * easy:   p sin x cos x = q sin x → sin x = 0 or cos x = q/p (0° ≤ x ≤ 360°)
 * medium: N sin²x = B cos x + R → quadratic in cos x (one root valid or both), 0° ≤ x < 360°
 * hard:   N cos²x + B sin x + C = 0 with special roots, 0 ≤ x < 2π exact
 */
type TE2 = { p: number; q: number; r1: Rat; r2: Rat; pair: number; swap: boolean; k: number };
const HARD_PAIRS: Array<[Rat, Rat]> = [
  [Q(1, 2), Q(-1)],
  [Q(-1, 2), Q(1)],
  [Q(1, 2), Q(1)],
  [Q(-1, 2), Q(-1)],
  [Q(0), Q(1, 2)],
  [Q(0), Q(-1, 2)],
  [Q(1, 2), Q(2)],
  [Q(-1, 2), Q(-2)],
  [Q(1, 2), Q(-1, 2)]
];
const MED_ROOTS: Rat[] = [Q(1, 3), Q(2, 3), Q(-1, 3), Q(-2, 3), Q(1, 4), Q(3, 4), Q(-1, 4), Q(-3, 4), Q(2, 5), Q(-2, 5), Q(3, 5), Q(-3, 5), Q(1, 5), Q(4, 5)];

/** Integer quadratic with roots r1, r2: (d1 x − n1)(d2 x − n2). */
export function fromRoots(r1: Rat, r2: Rat): [number, number, number] {
  return [r1[1] * r2[1], -(r1[1] * r2[0] + r2[1] * r1[0]), r1[0] * r2[0]];
}
const coefL = (k: number, s: string, first: boolean) => (k === 0 ? "" : `${first ? (k < 0 ? "-" : "") : k < 0 ? " - " : " + "}${Math.abs(k) === 1 && s ? "" : Math.abs(k)}${s}`);

export const te2: Pattern<TE2> = {
  pick(rng, difficulty) {
    if (difficulty === "medium") return { p: 0, q: 0, r1: rng.pick(MED_ROOTS), r2: rng.bool() ? rng.pick(MED_ROOTS) : Q(rng.pick([2, 3, -2, -3])), pair: 0, swap: false, k: 1 };
    return { p: rng.int(2, 9), q: rng.int(-8, 8), r1: Q(0), r2: Q(0), pair: rng.int(0, HARD_PAIRS.length - 1), swap: rng.bool(), k: rng.int(1, 3) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.q !== 0 && Math.abs(v.q) < v.p;
    if (difficulty === "medium") return v.r1[0] * v.r2[1] !== v.r2[0] * v.r1[1] && v.r1[0] * v.r2[1] !== -v.r2[0] * v.r1[1];
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const c = v.q / v.p;
      const zeros = [0, 180, 360];
      const others = solveDeg("cos", c, 1, 0, 0, 360, true);
      const all = [...zeros, ...others].sort((a, b) => a - b);
      return {
        stem: `Solve \\(${v.p}\\sin x\\cos x = ${coefL(v.q, "\\sin x", true)}\\) for \\(0^{\\circ} \\leq x \\leq 360^{\\circ}\\). Give non-exact answers to 1 decimal place.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "List every solution in the interval.",
            boxes: [{ id: "x", label: "\\(x =\\)", answer: degSet(all), commonErrors: [{ match: degSet(others), feedback: "Dividing by \\(\\sin x\\) loses the solutions of \\(\\sin x = 0\\). Factorise instead." }] }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 for \\(\\sin x(${v.p}\\cos x ${v.q < 0 ? "+" : "-"} ${Math.abs(v.q)}) = 0\\)`, "B1 for \\(0^{\\circ}, 180^{\\circ}, 360^{\\circ}\\)", `M1 for \\(\\cos x = ${latex(Q(v.q, v.p))}\\)`, `A1 for \\(${degList(others)}\\) and no others`],
            explanation: `Factorise: \\(\\sin x(${v.p}\\cos x ${v.q < 0 ? "+" : "-"} ${Math.abs(v.q)}) = 0\\). \\(\\sin x = 0\\) gives \\(0^{\\circ}, 180^{\\circ}, 360^{\\circ}\\). \\(\\cos x = ${latex(Q(v.q, v.p))}\\) gives \\(${degList(others)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const [N, B, C0] = fromRoots(v.r1, v.r2); // N c² + B c + C0 = 0;  N sin² = N − N c²  ⇒  N sin²x = B c + (C0 + N)
      const R = C0 + N;
      const roots = [v.r1, v.r2].filter((r) => Math.abs(r[0] / r[1]) <= 1);
      const xs = roots.flatMap((r) => solveDeg("cos", r[0] / r[1], 1, 0, 0, 360)).sort((a, b) => a - b);
      const rhs = `${coefL(B, "\\cos x", true)}${R === 0 ? "" : coefL(R, "", B === 0)}`;
      const factor = (r: Rat) => `(${r[1] === 1 ? "" : r[1]}\\cos x ${r[0] < 0 ? "+" : "-"} ${Math.abs(r[0])})`;
      return {
        stem: `Solve \\(${N}\\sin^{2} x = ${rhs}\\) for \\(0^{\\circ} \\leq x < 360^{\\circ}\\). Give your answers to 1 decimal place.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Use \\(\\sin^{2} x + \\cos^{2} x = 1\\) to form a quadratic in \\(\\cos x\\), then list every solution.",
            boxes: [{ id: "x", label: "\\(x =\\)", answer: degSet(xs) }],
            rule: { kind: "all", marks: 5 },
            markScheme: [`M1 for \\(${N}(1 - \\cos^{2} x) = ${rhs}\\)`, `M1 for \\(${coefL(N, "\\cos^{2} x", true)}${coefL(B, "\\cos x", false)}${coefL(C0, "", false)} = 0\\) and factorising`, `A1 for \\(\\cos x = ${roots.map((r) => latex(r)).join("\\) or \\(")}\\)${roots.length < 2 ? " (the other root is outside \\(-1 \\leq \\cos x \\leq 1\\))" : ""}`, "M1 for a second angle from each value", `A1 for \\(${degList(xs)}\\)`],
            explanation: `\\(${N} - ${N}\\cos^{2} x = ${rhs}\\), so \\(${coefL(N, "\\cos^{2} x", true)}${coefL(B, "\\cos x", false)}${coefL(C0, "", false)} = 0\\), which factorises as \\(${factor(v.r1)}${factor(v.r2)} = 0\\). \\(\\cos x = ${latex(v.r1)}\\) or \\(${latex(v.r2)}\\)${roots.length < 2 ? `; only \\(${latex(roots[0])}\\) is possible` : ""}. Solutions: \\(${degList(xs)}\\).`
          }
        ]
      };
    }
    // hard: special roots; N c² + B c + C0 = 0 in s = sin x (or cos x): written with the other squared ratio
    const [r1, r2] = HARD_PAIRS[v.pair];
    const [N, B, C0] = fromRoots(r1, r2).map((c) => c * v.k);
    const main: Fn = v.swap ? "cos" : "sin";
    const other = v.swap ? "sin" : "cos";
    // N m² + B m + C0 = 0, m² = 1 − o²  ⇒  −N o² + B m + (C0 + N) = 0  ⇒  N o² = B m + (C0 + N)
    const R = C0 + N;
    const rhs = `${coefL(B, `\\${main} x`, true)}${R === 0 ? "" : coefL(R, "", B === 0)}`;
    const roots = [r1, r2].filter((r) => Math.abs(r[0] / r[1]) <= 1);
    const xs = [...new Set(roots.flatMap((r) => solveDeg(main, r[0] / r[1], 1, 0, 0, 360)))].sort((a, b) => a - b);
    return {
      stem: `Solve \\(${N}\\${other}^{2} x = ${rhs || "0"}\\) for \\(0 \\leq x < 2\\pi\\). Give your answers as exact multiples of \\(\\pi\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Form a quadratic in \\(\\${main} x\\), then list every solution.`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: piSet(xs) }],
          rule: { kind: "all", marks: 6 },
          markScheme: [`M1 for \\(\\${other}^{2} x = 1 - \\${main}^{2} x\\)`, `M1 for \\(${coefL(N, `\\${main}^{2} x`, true)}${coefL(B, `\\${main} x`, false)}${coefL(C0, "", false)} = 0\\)`, `A1 for \\(\\${main} x = ${roots.map((r) => latex(r)).join("\\) or \\(")}\\)`, "M1 for exact angles from each value", `A2 for \\(${piList(xs)}\\) (A1 for at least half of them)`],
          explanation: `\\(${N}(1 - \\${main}^{2} x) = ${rhs || "0"}\\) gives \\(${coefL(N, `\\${main}^{2} x`, true)}${coefL(B, `\\${main} x`, false)}${coefL(C0, "", false)} = 0\\), so \\(\\${main} x = ${latex(r1)}\\) or \\(${latex(r2)}\\)${roots.length < 2 ? ` (only \\(${latex(roots[0])}\\) is possible)` : ""}. Solutions: \\(${piList(xs)}\\).`
        }
      ]
    };
  }
};
