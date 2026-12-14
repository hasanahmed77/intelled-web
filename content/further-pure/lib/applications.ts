// Kinematics, areas and volumes of revolution (pattern catalogue:
// content/further-pure/analysis/patterns/calculus-applications.md). Polynomials are sums of whole
// powers (Term[] from calculus.ts), evaluated exactly with rationals.
import type { QuestionContent } from "@/features/content/template";
import { renderGraph } from "@/features/content/diagrams/graph";
import type { ExpressionSpec, InequalitySpec, NumberSpec, TupleSpec } from "@/features/marking/types";
import { constant, derivative, evaluate, exactSpec, integral, pow, termsL, tidy, type PowTerm, type Term } from "./calculus";
import type { Pattern } from "./logs";
import { add, latex, mul, neg, Q, sub, text, value, type Q as Rat } from "./rational";

const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const num = (n: number): NumberSpec => ({ type: "number", value: n });
const absQ = (r: Rat): Rat => [Math.abs(r[0]), r[1]];

/** A polynomial's exact value at a rational point (whole non-negative powers only). */
export function evalQ(ts: Term[], x: Rat): Rat {
  return ts.reduce<Rat>((s, t) => {
    const p = t as PowTerm;
    if (p.f !== "pow" || p.n[1] !== 1 || p.n[0] < 0) throw new Error("evalQ: whole powers only");
    let xn: Rat = Q(1);
    for (let i = 0; i < p.n[0]; i++) xn = mul(xn, x);
    return add(s, mul(p.c, xn));
  }, Q(0));
}

/** ∫ₐᵇ of a polynomial, exactly. */
export const definite = (ts: Term[], a: Rat, b: Rat): Rat => {
  const F = integral(ts);
  return sub(evalQ(F, b), evalQ(F, a));
};

/** Product of linear factors k(x − r₁)(x − r₂)…, expanded. */
export function fromRoots(k: number, roots: number[]): Term[] {
  let coeffs = [k]; // highest power first
  for (const r of roots) {
    const next = [...coeffs, 0];
    for (let i = 1; i < next.length; i++) next[i] -= r * coeffs[i - 1];
    coeffs = next;
  }
  const deg = coeffs.length - 1;
  return tidy(coeffs.map((c, i) => pow(c, deg - i)));
}

/** Highest power first. */
const polyL = (ts: Term[], v = "x") => termsL([...ts].sort((a, b) => value((b as PowTerm).n) - value((a as PowTerm).n)), v);
const polyText = (ts: Term[], v: string) => ts.map((t) => `(${text(t.c)})*${v}^(${text((t as PowTerm).n)})`).join(" + ") || "0";
const piSpec = (r: Rat) => constant(`(${text(r)})*pi`);
const piL = (r: Rat) => (r[1] === 1 ? `${r[0] === 1 ? "" : r[0]}\\pi` : `\\frac{${r[0] === 1 ? "" : r[0]}\\pi}{${r[1]}}`);

/** A figure: curve(s) and lines over x-range, with a shaded region. */
function figure(curves: Array<(x: number) => number>, xRange: [number, number], region: Array<[number, number]>, lines: Array<{ a: number; b: number; c: number }> = []) {
  // always show the y-axis
  const x: [number, number] = [Math.min(xRange[0], -1), Math.max(xRange[1], 1)];
  const xs: number[] = [];
  for (let t = x[0]; t <= x[1] + 1e-9; t += (x[1] - x[0]) / 200) xs.push(t);
  const ys = curves.flatMap((f) => xs.map(f)).concat(region.map((p) => p[1]), [0]);
  const span = Math.max(...ys) - Math.min(...ys);
  const step = [1, 2, 5, 10, 20, 50, 100].find((s) => span / s <= 16) ?? 200;
  const y: [number, number] = [Math.floor(Math.min(...ys) / step) * step - step, Math.ceil(Math.max(...ys) / step) * step + step];
  return renderGraph({
    x,
    y,
    step: { y: step },
    cells: "fill",
    curves: curves.map((f) => ({ points: xs.map((t) => [Math.round(t * 1000) / 1000, Math.round(f(t) * 1000) / 1000] as [number, number]) })),
    lines,
    region: { polygon: region }
  });
}

/** The region under a curve between a and b, down (or up) to the x-axis or another curve. */
function band(top: (x: number) => number, bottom: (x: number) => number, a: number, b: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 60; i++) {
    const t = a + ((b - a) * i) / 60;
    pts.push([t, top(t)]);
  }
  for (let i = 60; i >= 0; i--) {
    const t = a + ((b - a) * i) / 60;
    pts.push([t, bottom(t)]);
  }
  return pts.map(([u, w]) => [Math.round(u * 1000) / 1000, Math.round(w * 1000) / 1000]);
}

// ---------------------------------------------------------------------------
// CA1 · Kinematics
// ---------------------------------------------------------------------------

/**
 * A particle moves on a straight line from O; v m/s at time t seconds.
 * easy:   v = k(t − p)(t − q): times at rest, acceleration at a time, displacement at a time
 * medium: v = k(t − r)(t + m): the time at rest, then the distance travelled in the first T seconds
 * hard:   v = at² − bt + c, never at rest: the discriminant, when acceleration is positive, least speed
 */
type CA1 = { k: number; p: number; q: number; T: number; a: number; b: number; c: number };

export const ca1: Pattern<CA1> = {
  pick(rng, difficulty) {
    const k = rng.int(1, 3) * sign(rng);
    if (difficulty === "easy") {
      const p = rng.int(1, 4);
      return { k, p, q: p + rng.int(1, 4), T: rng.int(1, 7), a: 0, b: 0, c: 0 };
    }
    if (difficulty === "medium") {
      const r = rng.int(1, 4);
      return { k, p: r, q: -rng.int(1, 5), T: r + rng.int(1, 3), a: 0, b: 0, c: 0 };
    }
    return { k: 0, p: 0, q: 0, T: rng.int(2, 5), a: rng.int(1, 3), b: rng.int(2, 12), c: rng.int(2, 30) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.b * v.b < 4 * v.a * v.c;
    if (difficulty === "easy") return 2 * v.T !== v.p + v.q && v.T !== v.p && v.T !== v.q;
    // the displacement at T differs from the distance (a turn inside [0, T])
    const vt = fromRoots(v.k, [v.p, v.q]);
    const sR = definite(vt, Q(0), Q(v.p));
    return value(definite(vt, Q(v.p), Q(v.T))) !== 0 && value(sR) !== 0;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const vt = tidy([pow(v.a, 2), pow(-v.b, 1), pow(v.c, 0)]);
      const disc = v.b * v.b - 4 * v.a * v.c;
      const tMin = Q(v.b, 2 * v.a);
      const least = evalQ(vt, tMin);
      const ineq: InequalitySpec = { type: "inequality", variable: "t", value: `t > ${text(tMin)}` };
      return {
        stem: `A particle \\(P\\) moves along a straight line. At time \\(t\\) seconds, \\(t \\geqslant 0\\), its velocity is \\(v\\) m/s, where \\(v = ${polyL(vt, "t")}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Show that \\(P\\) is never at rest by working out the discriminant of \\(v\\).",
            boxes: [{ id: "disc", label: "Discriminant:", answer: num(disc) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(b^{2} - 4ac\\) with \\(a = ${v.a}\\), \\(b = ${-v.b}\\), \\(c = ${v.c}\\)`, `A1 for \\(${disc}\\) (negative, so \\(v \\neq 0\\))`],
            explanation: `\\((${-v.b})^{2} - 4(${v.a})(${v.c}) = ${disc} < 0\\), so \\(v = 0\\) has no real roots: \\(P\\) is never at rest.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the values of \\(t\\) for which the acceleration of \\(P\\) is positive.",
            boxes: [{ id: "acc", label: "", answer: ineq }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(a = \\frac{\\mathrm{d}v}{\\mathrm{d}t} = ${polyL(derivative(vt), "t")}\\)`, `A1 for \\(t > ${latex(tMin)}\\)`],
            explanation: `\\(\\frac{\\mathrm{d}v}{\\mathrm{d}t} = ${polyL(derivative(vt), "t")} > 0\\) when \\(t > ${latex(tMin)}\\).`
          },
          {
            id: "c",
            label: "(c)",
            stem: "Find the least speed of \\(P\\).",
            boxes: [{ id: "least", label: "Least speed (m/s):", answer: exactSpec(least) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}v}{\\mathrm{d}t} = 0\\) at \\(t = ${latex(tMin)}\\)`, `A1 for \\(${latex(least)}\\)`],
            explanation: `\\(v\\) is always positive, so the speed is least when \\(v\\) is least: at \\(t = ${latex(tMin)}\\), \\(v = ${latex(least)}\\).`
          }
        ]
      };
    }
    const vt = fromRoots(v.k, [v.p, v.q]);
    const at = derivative(vt);
    const st = integral(vt);
    if (difficulty === "easy") {
      const acc = value(evalQ(at, Q(v.T)));
      const T2 = v.q + 1;
      const disp = evalQ(st, Q(T2));
      return {
        stem: `A particle \\(P\\) moves along a straight line through the fixed point \\(O\\). At time \\(t\\) seconds, \\(t \\geqslant 0\\), its velocity is \\(v\\) m/s, where \\(v = ${polyL(vt, "t")}\\). When \\(t = 0\\), \\(P\\) is at \\(O\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the values of \\(t\\) when \\(P\\) is at rest.",
            boxes: [{ id: "rest", label: "\\(t =\\)", answer: { type: "set", items: [num(v.p), num(v.q)] } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for solving \\(v = 0\\)`, `A1 for \\(t = ${v.p}\\) and \\(t = ${v.q}\\)`],
            explanation: `\\(${polyL(vt, "t")} = ${v.k === 1 ? "" : v.k === -1 ? "-" : v.k}(t - ${v.p})(t - ${v.q}) = 0\\), so \\(t = ${v.p}\\) or \\(t = ${v.q}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the acceleration of \\(P\\) when \\(t = ${v.T}\\).`,
            boxes: [{ id: "acc", label: "Acceleration (m/s²):", answer: num(acc) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(a = \\frac{\\mathrm{d}v}{\\mathrm{d}t} = ${polyL(at, "t")}\\)`, `A1 for \\(${acc}\\)`],
            explanation: `\\(a = \\frac{\\mathrm{d}v}{\\mathrm{d}t} = ${polyL(at, "t")}\\); at \\(t = ${v.T}\\), \\(a = ${acc}\\).`
          },
          {
            id: "c",
            label: "(c)",
            stem: `Find the displacement of \\(P\\) from \\(O\\) when \\(t = ${T2}\\).`,
            boxes: [{ id: "disp", label: "Displacement (m):", answer: exactSpec(disp) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for integrating: \\(s = ${polyL(st, "t")} + c\\)`, `M1 for \\(c = 0\\) (at \\(O\\) when \\(t = 0\\))`, `A1 for \\(${latex(disp)}\\)`],
            explanation: `\\(s = \\int v\\,\\mathrm{d}t = ${polyL(st, "t")} + c\\) and \\(s = 0\\) when \\(t = 0\\), so \\(c = 0\\). At \\(t = ${T2}\\): \\(s = ${latex(disp)}\\).`
          }
        ]
      };
    }
    // medium: distance with a change of direction at t = p
    const s1 = evalQ(st, Q(v.p));
    const sT = evalQ(st, Q(v.T));
    const dist = add(absQ(s1), absQ(sub(sT, s1)));
    return {
      stem: `A particle \\(P\\) moves along a straight line. At time \\(t\\) seconds, \\(t \\geqslant 0\\), its velocity is \\(v\\) m/s, where \\(v = ${polyL(vt, "t")}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the time at which \\(P\\) is at rest.",
          boxes: [{ id: "rest", label: "\\(t =\\)", answer: num(v.p), commonErrors: [{ match: num(v.q), feedback: "\\(t\\) cannot be negative here." }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for solving \\(v = 0\\)`, `A1 for \\(t = ${v.p}\\) only`],
          explanation: `\\(v = ${v.k === 1 ? "" : v.k === -1 ? "-" : v.k}(t - ${v.p})(t + ${-v.q}) = 0\\) gives \\(t = ${v.p}\\) or \\(t = ${v.q}\\); \\(t \\geqslant 0\\), so \\(t = ${v.p}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the total distance travelled by \\(P\\) in the first ${v.T} seconds.`,
          boxes: [
            { id: "s1", label: `Displacement from \\(t = 0\\) to \\(t = ${v.p}\\) (m):`, answer: exactSpec(s1) },
            { id: "dist", label: "Total distance (m):", answer: exactSpec(dist), commonErrors: [{ match: exactSpec(absQ(sT)), feedback: `That is the displacement: \\(P\\) changes direction at \\(t = ${v.p}\\), so add the distances before and after.` }] }
          ],
          rule: { kind: "final", final: "dist", marks: 4, method: [{ box: "s1", marks: 2 }] },
          markScheme: [`M1 for integrating: \\(${polyL(st, "t")}\\)`, `M1 for splitting at \\(t = ${v.p}\\): \\(${latex(s1)}\\)`, `M1 for adding the two distances`, `A1 for \\(${latex(dist)}\\)`],
          explanation: `\\(s = ${polyL(st, "t")}\\). From \\(0\\) to \\(${v.p}\\): \\(${latex(s1)}\\); from \\(${v.p}\\) to \\(${v.T}\\): \\(${latex(sub(sT, s1))}\\). Distance \\(= ${latex(absQ(s1))} + ${latex(absQ(sub(sT, s1)))} = ${latex(dist)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CA2 · Areas
// ---------------------------------------------------------------------------

/**
 * easy:   y = k(x − p)(x − q) and the x-axis
 * medium: a quadratic curve and a straight line (whole-number meeting points)
 * hard:   y = kx(x − p)(x − q): the two regions between the curve and the x-axis
 */
type CA2 = { k: number; p: number; q: number; m: number; n: number };

export const ca2: Pattern<CA2> = {
  pick(rng, difficulty) {
    const k = rng.int(1, 3) * sign(rng);
    if (difficulty === "hard") {
      const p = rng.int(1, 4);
      return { k: rng.int(1, 2) * sign(rng), p, q: p + rng.int(1, 3), m: 0, n: 0 };
    }
    const p = rng.int(-3, 2);
    return { k: difficulty === "medium" ? sign(rng) : k, p, q: p + rng.int(2, 5), m: rng.int(-3, 3), n: rng.int(-4, 4) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.m !== 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { k, p, q } = v;
    if (difficulty === "hard") {
      const f = fromRoots(k, [0, p, q]);
      const A1 = absQ(definite(f, Q(0), Q(p)));
      const A2 = absQ(definite(f, Q(p), Q(q)));
      const total = add(A1, A2);
      const fn = (x: number) => evaluate(f, x);
      const svg = figure([fn], [-1, q + 1], [...band(fn, () => 0, 0, p), ...band(fn, () => 0, p, q)]);
      const net = absQ(definite(f, Q(0), Q(q)));
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\). The shaded regions are bounded by \\(C\\) and the \\(x\\)-axis.`,
        diagram: { svg, alt: "A cubic curve crossing the x-axis three times, with the two regions between it and the x-axis shaded." },
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the total area of the shaded regions.",
            boxes: [
              { id: "a1", label: `Area from \\(x = 0\\) to \\(x = ${p}\\):`, answer: exactSpec(A1) },
              { id: "a2", label: `Area from \\(x = ${p}\\) to \\(x = ${q}\\):`, answer: exactSpec(A2) },
              { id: "total", label: "Total area:", answer: exactSpec(total), commonErrors: [{ match: exactSpec(net), feedback: "One region is below the \\(x\\)-axis: find each area separately and add their sizes." }] }
            ],
            rule: { kind: "final", final: "total", marks: 5, method: [{ box: "a1", marks: 2 }, { box: "a2", marks: 2 }] },
            markScheme: [`M1 for the limits \\(0\\), \\(${p}\\), \\(${q}\\) (where \\(C\\) meets the axis)`, `M1 A1 for integrating: \\(${polyL(integral(f))}\\)`, `M1 for adding the sizes of the two areas`, `A1 for \\(${latex(total)}\\)`],
            explanation: `\\(y = ${k === 1 ? "" : "-"}x(x - ${p})(x - ${q})\\) meets the axis at \\(0\\), \\(${p}\\), \\(${q}\\). \\(\\int y\\,\\mathrm{d}x = ${polyL(integral(f))}\\). From \\(0\\) to \\(${p}\\) the area is \\(${latex(A1)}\\), from \\(${p}\\) to \\(${q}\\) it is \\(${latex(A2)}\\) (one integral is negative). Total \\(${latex(total)}\\).`
          }
        ]
      };
    }
    if (difficulty === "easy") {
      const f = fromRoots(k, [p, q]);
      const area = absQ(definite(f, Q(p), Q(q)));
      const fn = (x: number) => evaluate(f, x);
      const svg = figure([fn], [p - 1, q + 1], band(fn, () => 0, p, q));
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\). The shaded region \\(R\\) is bounded by \\(C\\) and the \\(x\\)-axis.`,
        diagram: { svg, alt: "A parabola crossing the x-axis at two points, with the region between it and the x-axis shaded." },
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the area of \\(R\\).",
            boxes: [
              { id: "xa", label: "Smaller \\(x\\) where \\(C\\) meets the \\(x\\)-axis:", answer: num(p) },
              { id: "xb", label: "Larger \\(x\\):", answer: num(q) },
              { id: "area", label: "Area of \\(R\\):", answer: exactSpec(area) }
            ],
            rule: { kind: "final", final: "area", marks: 4, method: [{ box: "xa", marks: 1 }, { box: "xb", marks: 1 }] },
            markScheme: [`M1 for the limits \\(${p}\\) and \\(${q}\\)`, `M1 for integrating: \\(${polyL(integral(f))}\\)`, `M1 for substituting the limits`, `A1 for \\(${latex(area)}\\)`],
            explanation: `\\(y = 0\\) at \\(x = ${p}\\) and \\(x = ${q}\\). \\(\\int_{${p}}^{${q}} y\\,\\mathrm{d}x = ${latex(definite(f, Q(p), Q(q)))}\\)${k > 0 ? ", negative because \\(R\\) is below the axis" : ""}, so the area is \\(${latex(area)}\\).`
          }
        ]
      };
    }
    // medium: curve = line + k(x − p)(x − q)
    const line = tidy([pow(v.m, 1), pow(v.n, 0)]);
    const f = tidy([...line, ...fromRoots(k, [p, q])]);
    const diff = fromRoots(-k, [p, q]); // line − curve, ≥ 0 between p and q when k > 0
    const area = absQ(definite(diff, Q(p), Q(q)));
    const fn = (x: number) => evaluate(f, x);
    const ln = (x: number) => evaluate(line, x);
    const svg = figure([fn], [p - 1, q + 1], k > 0 ? band(ln, fn, p, q) : band(fn, ln, p, q), [{ a: -v.m, b: 1, c: v.n }]);
    const P = (x: number): TupleSpec => ({ type: "tuple", items: [num(x), num(value(evalQ(line, Q(x))))] });
    const lineL = `y = ${polyL(line)}`;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\) and the line \\(L\\) has equation \\(${lineL}\\). The shaded region \\(R\\) is bounded by \\(C\\) and \\(L\\).`,
      diagram: { svg, alt: "A parabola and a straight line crossing it at two points, with the region between them shaded." },
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the area of \\(R\\).",
          boxes: [
            { id: "p1", label: "Meeting point with the smaller \\(x\\):", answer: P(p) },
            { id: "p2", label: "Meeting point with the larger \\(x\\):", answer: P(q) },
            { id: "area", label: "Area of \\(R\\):", answer: exactSpec(area) }
          ],
          rule: { kind: "final", final: "area", marks: 5, method: [{ box: "p1", marks: 1 }, { box: "p2", marks: 1 }] },
          markScheme: [`M1 A1 for the meeting points \\((${p}, ${value(evalQ(line, Q(p)))})\\) and \\((${q}, ${value(evalQ(line, Q(q)))})\\)`, `M1 for \\(\\int (\\text{upper} - \\text{lower})\\,\\mathrm{d}x\\) (or the area under \\(L\\) minus the area under \\(C\\))`, `M1 for substituting the limits`, `A1 for \\(${latex(area)}\\)`],
          explanation: `Solve \\(${polyL(f)} = ${polyL(line)}\\): \\(${polyL(fromRoots(k, [p, q]))} = 0\\), so \\(x = ${p}\\) or \\(x = ${q}\\). Area \\(= \\int_{${p}}^{${q}} \\left(${polyL(k > 0 ? diff : fromRoots(k, [p, q]))}\\right)\\mathrm{d}x = ${latex(area)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CA3 · Volumes of revolution
// ---------------------------------------------------------------------------

/**
 * easy:   y² = kx(n − x), the region above the x-axis rotated 360°
 * medium: y = ax² + c from x = 0 to x = h (squaring a sum)
 * hard:   y² = ax + b from x = 0 to x = h; the volume given, h to find
 */
type CA3 = { k: number; n: number; a: number; c: number; h: number };

export const ca3: Pattern<CA3> = {
  pick(rng, difficulty) {
    return { k: rng.int(1, 4), n: rng.int(2, 8), a: rng.int(1, 3) * (difficulty === "hard" ? 2 : 1), c: rng.int(1, 6), h: rng.int(1, difficulty === "hard" ? 6 : 3) };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const y2 = fromRoots(-v.k, [0, v.n]);
      const vol = definite(y2, Q(0), Q(v.n));
      const fn = (x: number) => Math.sqrt(Math.max(0, evaluate(y2, x)));
      const svg = figure([fn], [-1, v.n + 1], band(fn, () => 0, 0, v.n));
      return {
        stem: `The curve \\(C\\) has equation \\(y^{2} = ${polyL(y2)}\\), \\(y \\geqslant 0\\). The shaded region \\(R\\) is bounded by \\(C\\) and the \\(x\\)-axis.`,
        diagram: { svg, alt: "An arch-shaped curve above the x-axis, with the region under it shaded." },
        parts: [
          {
            id: "a",
            label: "",
            stem: "\\(R\\) is rotated through \\(360^{\\circ}\\) about the \\(x\\)-axis. Find the exact volume of the solid formed.",
            boxes: [{ id: "vol", label: "Volume:", answer: piSpec(vol) }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 for \\(\\pi\\int_{0}^{${v.n}} y^{2}\\,\\mathrm{d}x\\) with \\(y^{2}\\) as given`, `M1 for integrating: \\(${polyL(integral(y2))}\\)`, `M1 for substituting the limits`, `A1 for \\(${piL(vol)}\\)`],
            explanation: `\\(C\\) meets the axis at \\(x = 0\\) and \\(x = ${v.n}\\). Volume \\(= \\pi\\int_{0}^{${v.n}} \\left(${polyL(y2)}\\right)\\mathrm{d}x = \\pi\\left[${polyL(integral(y2))}\\right]_{0}^{${v.n}} = ${piL(vol)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const y = tidy([pow(v.a, 2), pow(v.c, 0)]);
      const y2 = tidy([pow(v.a * v.a, 4), pow(2 * v.a * v.c, 2), pow(v.c * v.c, 0)]);
      const vol = definite(y2, Q(0), Q(v.h));
      const wrong = definite(tidy([pow(v.a * v.a, 4), pow(v.c * v.c, 0)]), Q(0), Q(v.h));
      const fn = (x: number) => evaluate(y, x);
      const svg = figure([fn], [-1, v.h + 1], band(fn, () => 0, 0, v.h), [{ a: 1, b: 0, c: v.h }]);
      const y2spec: ExpressionSpec = { type: "expression", value: polyText(y2, "x"), variables: ["x"] };
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${polyL(y)}\\). The shaded region \\(R\\) is bounded by \\(C\\), the \\(y\\)-axis, the \\(x\\)-axis and the line \\(x = ${v.h}\\).`,
        diagram: { svg, alt: `A curve above the x-axis, with the region under it from x = 0 to x = ${v.h} shaded.` },
        parts: [
          {
            id: "a",
            label: "",
            stem: "\\(R\\) is rotated through \\(360^{\\circ}\\) about the \\(x\\)-axis. Find the exact volume of the solid formed.",
            boxes: [
              { id: "y2", label: "\\(y^{2} =\\)", answer: y2spec, commonErrors: [{ match: { type: "expression", value: polyText(tidy([pow(v.a * v.a, 4), pow(v.c * v.c, 0)]), "x"), variables: ["x"] }, feedback: "Square the whole bracket: there is a middle term." }] },
              { id: "vol", label: "Volume:", answer: piSpec(vol), commonErrors: [{ match: piSpec(wrong), feedback: "Square the whole bracket: there is a middle term." }] }
            ],
            rule: { kind: "final", final: "vol", marks: 4, method: [{ box: "y2", marks: 1 }] },
            markScheme: [`M1 for \\(\\pi\\int y^{2}\\,\\mathrm{d}x\\) with \\(y^{2} = ${polyL(y2)}\\)`, `M1 for integrating: \\(${polyL(integral(y2))}\\)`, `M1 for the limits \\(0\\) and \\(${v.h}\\)`, `A1 for \\(${piL(vol)}\\)`],
            explanation: `\\(y^{2} = ${polyL(y2)}\\). Volume \\(= \\pi\\left[${polyL(integral(y2))}\\right]_{0}^{${v.h}} = ${piL(vol)}\\).`
          }
        ]
      };
    }
    // hard: y² = ax + b on [0, h]; V = π(a h²/2 + b h)
    const y2 = tidy([pow(v.a, 1), pow(v.c, 0)]);
    const vol = definite(y2, Q(0), Q(v.h));
    const work: ExpressionSpec = { type: "expression", value: `pi*(${v.a / 2}*h^2 + ${v.c}*h)`, variables: ["h"] };
    const neg2 = neg(add(Q(2 * v.c, v.a), Q(v.h)));
    return {
      stem: `The curve \\(C\\) has equation \\(y = \\sqrt{${polyL(y2)}}\\). The region bounded by \\(C\\), the coordinate axes and the line \\(x = h\\), where \\(h > 0\\), is rotated through \\(360^{\\circ}\\) about the \\(x\\)-axis. The volume of the solid formed is \\(${piL(vol)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the value of \\(h\\).",
          boxes: [
            { id: "work", label: "Volume in terms of \\(h\\):", answer: work },
            { id: "h", label: "\\(h =\\)", answer: num(v.h), commonErrors: [{ match: exactSpec(neg2), feedback: "\\(h > 0\\): reject the negative root." }] }
          ],
          rule: { kind: "final", final: "h", marks: 4, method: [{ box: "work", marks: 2 }] },
          markScheme: [`M1 for \\(\\pi\\int_{0}^{h} \\left(${polyL(y2)}\\right)\\mathrm{d}x\\)`, `A1 for \\(\\pi\\left(${latex(Q(v.a, 2))}h^{2} + ${v.c}h\\right)\\)`, `M1 for solving the quadratic in \\(h\\)`, `A1 for \\(h = ${v.h}\\) (rejecting \\(${latex(neg2)}\\))`],
          explanation: `\\(V = \\pi\\int_{0}^{h} \\left(${polyL(y2)}\\right)\\mathrm{d}x = \\pi\\left(${latex(Q(v.a, 2))}h^{2} + ${v.c}h\\right)\\). Set equal to \\(${piL(vol)}\\): the roots are \\(h = ${v.h}\\) and \\(h = ${latex(neg2)}\\); \\(h > 0\\), so \\(h = ${v.h}\\).`
        }
      ]
    };
  }
};
