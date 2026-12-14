// Stationary points, maxima and minima (pattern catalogue:
// content/further-pure/analysis/patterns/stationary-points.md).
import type { QuestionContent } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec, TextSpec, TupleSpec } from "@/features/marking/types";
import { evalQ } from "./applications";
import { constant, derivative, exactSpec, pow, termsL, tidy, type PowTerm, type Term } from "./calculus";
import type { Pattern } from "./logs";
import { latex, mul, Q, text, value, type Q as Rat } from "./rational";

const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const num = (n: number): NumberSpec => ({ type: "number", value: n });
const sorted = (ts: Term[]) => [...ts].sort((a, b) => value((b as PowTerm).n) - value((a as PowTerm).n));
const polyL = (ts: Term[], v = "x") => termsL(sorted(ts), v);
const polyText = (ts: Term[], v = "x") => ts.map((t) => `(${text(t.c)})*${v}^(${text((t as PowTerm).n)})`).join(" + ") || "0";
const polyExpr = (ts: Term[], v = "x"): ExpressionSpec => ({ type: "expression", value: polyText(ts, v), variables: [v] });
const ptL = (x: Rat, y: Rat) => `\\left(${latex(x)}, ${latex(y)}\\right)`;
const point = (x: Rat, y: Rat): TupleSpec => ({ type: "tuple", items: [exactSpec(x), exactSpec(y)] });

export const MAX: TextSpec = { type: "text", accept: ["maximum", "max", "maximum point", "a maximum", "local maximum", "maximum turning point"] };
export const MIN: TextSpec = { type: "text", accept: ["minimum", "min", "minimum point", "a minimum", "local minimum", "minimum turning point"] };
const nature = (isMax: boolean) => (isMax ? MAX : MIN);
/** "(x - 3)", "(x + 2)" */
const fac = (r: number) => (r < 0 ? `(x + ${-r})` : `(x - ${r})`);
/** " + 5x", " - 3x", "" for a signed term after the first. */
const sg = (n: number, body: string) => (n === 0 ? "" : ` ${n < 0 ? "-" : "+"} ${Math.abs(n) === 1 && body ? "" : Math.abs(n)}${body}`);

// ---------------------------------------------------------------------------
// SP1 · Find and classify stationary points
// ---------------------------------------------------------------------------

/**
 * easy:   a cubic with whole-number turning points
 * medium: a cubic with one fractional turning point
 * hard:   y = (ax + b)e^{kx}: one stationary point, its y-value with e
 */
type SP1 = { k: number; p: number; q: number; d: number; a: number; b: number };

export const sp1: Pattern<SP1> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { k: rng.pick([1, 2, -1, -2]), p: 0, q: 0, d: 0, a: rng.pick([1, 2, 3]), b: rng.int(-5, 5) };
    const r = rng.int(-3, 3);
    // f'(x) = 3k(x − r)(x − s) (easy) or k(3x − p)(x − q) (medium), with whole coefficients in f
    if (difficulty === "easy") return { k: sign(rng), p: r, q: r + 2 * rng.int(1, 3), d: rng.int(-9, 9), a: 0, b: 0 };
    return { k: sign(rng), p: rng.pick([1, 2, 4, 5, 7, -1, -2, -4]), q: rng.int(-3, 3), d: rng.int(-9, 9), a: 0, b: 0 };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.a + v.b * v.k !== 0;
    if (difficulty === "medium") return (v.p + 3 * v.q) % 2 === 0 && v.p !== 3 * v.q;
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const { a, b, k } = v;
      const x0 = Q(-(a + b * k), a * k);
      const kx0 = mul(Q(k), x0);
      const yc = Q(-a, k);
      const yV = `(${text(yc)})*e^(${text(kx0)})`;
      const eL = `\\mathrm{e}^{${latex(kx0)}}`;
      const yL = `${latex(yc) === "1" ? "" : latex(yc) === "-1" ? "-" : latex(yc)}${eL}`;
      const isMax = a * k < 0;
      const kL = k === 1 ? "" : k === -1 ? "-" : `${k}`;
      const lin = `${a === 1 ? "" : a}x${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
      const dyV = `e^(${k}*x)*(${a * k}*x + (${a + b * k}))`;
      return {
        stem: `The curve \\(C\\) has equation \\(y = (${lin})\\mathrm{e}^{${kL}x}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\).",
            boxes: [{ id: "dy", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: { type: "expression", value: dyV, variables: ["x"] } }],
            rule: { kind: "all", marks: 2 },
            markScheme: ["M1 for the product rule", `A1 for \\(\\mathrm{e}^{${kL}x}(${a * k}x ${a + b * k < 0 ? "-" : "+"} ${Math.abs(a + b * k)})\\) or equivalent`],
            explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${a}\\mathrm{e}^{${kL}x} + ${k}(${lin})\\mathrm{e}^{${kL}x} = \\mathrm{e}^{${kL}x}(${a * k}x ${a + b * k < 0 ? "-" : "+"} ${Math.abs(a + b * k)})\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find the exact coordinates of the stationary point of \\(C\\), and state whether it is a maximum or a minimum.",
            boxes: [
              { id: "pt", label: "Stationary point:", answer: { type: "tuple", items: [exactSpec(x0), constant(yV)] } },
              { id: "nat", label: "Maximum or minimum:", answer: nature(isMax) }
            ],
            rule: { kind: "each", marks: { pt: 3, nat: 2 } },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 0\\) (\\(\\mathrm{e}^{${kL}x} \\neq 0\\))`, `A1 for \\(x = ${latex(x0)}\\), A1 for \\(y = ${yL}\\)`, `M1 A1 for ${isMax ? "maximum" : "minimum"} (\\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}}\\) is ${isMax ? "negative" : "positive"} there)`],
            explanation: `\\(\\mathrm{e}^{${kL}x} > 0\\), so \\(${a * k}x + ${a + b * k} = 0\\), \\(x = ${latex(x0)}\\), and \\(y = ${yL}\\). At this point \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${a * k}${eL}\\), which is ${isMax ? "negative: a maximum" : "positive: a minimum"}.`
          }
        ]
      };
    }
    // f'(x) = c₂x² + c₁x + c₀ with roots x1 < x2
    let x1: Rat;
    let x2: Rat;
    let f: Term[];
    if (difficulty === "easy") {
      const [r, s] = [v.p, v.q];
      f = tidy([pow(v.k, 3), pow((-3 * v.k * (r + s)) / 2, 2), pow(3 * v.k * r * s, 1), pow(v.d, 0)]);
      [x1, x2] = [Q(r), Q(s)];
    } else {
      // f' = k(3x − p)(x − q) = k(3x² − (p + 3q)x + pq)
      f = tidy([pow(v.k, 3), pow((-v.k * (v.p + 3 * v.q)) / 2, 2), pow(v.k * v.p * v.q, 1), pow(v.d, 0)]);
      const roots = [Q(v.p, 3), Q(v.q)].sort((m, n) => value(m) - value(n));
      [x1, x2] = roots;
    }
    const d = derivative(f);
    const d2 = derivative(d);
    const [y1, y2] = [evalQ(f, x1), evalQ(f, x2)];
    const max1 = value(evalQ(d2, x1)) < 0;
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\).",
          boxes: [{ id: "dy", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: polyExpr(d) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${polyL(d)}\\)`],
          explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${polyL(d)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the coordinates of the stationary points of \\(C\\), and state the nature of each.",
          boxes: [
            { id: "p1", label: "Point with the smaller \\(x\\):", answer: point(x1, y1) },
            { id: "n1", label: "Its nature:", answer: nature(max1) },
            { id: "p2", label: "Point with the larger \\(x\\):", answer: point(x2, y2) },
            { id: "n2", label: "Its nature:", answer: nature(!max1) }
          ],
          rule: { kind: "each", marks: { p1: 2, n1: 1, p2: 2, n2: 1 } },
          markScheme: [`M1 for solving \\(${polyL(d)} = 0\\)`, `A1 for \\(${ptL(x1, y1)}\\) and \\(${ptL(x2, y2)}\\) (one mark each point)`, `B1 each for the nature: \\(${ptL(x1, y1)}\\) ${max1 ? "maximum" : "minimum"}, \\(${ptL(x2, y2)}\\) ${max1 ? "minimum" : "maximum"} (from \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${polyL(d2)}\\))`],
          explanation: `\\(${polyL(d)} = 0\\) gives \\(x = ${latex(x1)}\\) or \\(x = ${latex(x2)}\\); substitute into \\(y\\): \\(${ptL(x1, y1)}\\), \\(${ptL(x2, y2)}\\). \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${polyL(d2)}\\) is \\(${latex(evalQ(d2, x1))}\\) at \\(x = ${latex(x1)}\\) (${max1 ? "maximum" : "minimum"}) and \\(${latex(evalQ(d2, x2))}\\) at \\(x = ${latex(x2)}\\) (${max1 ? "minimum" : "maximum"}).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP2 · Optimise an expression
// ---------------------------------------------------------------------------

/**
 * easy:   x + y = n, S = x² + my²: the least S
 * medium: x + y = n, P = xy² (or 2x + y = n, P = x²y): the greatest P
 * hard:   y = ax + k/√x, x > 0: the least value
 */
type SP2 = { n: number; m: number; form: number; a: number; p: number };

export const sp2: Pattern<SP2> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const m = rng.int(2, 5);
      const p = rng.int(1, 3);
      return { n: (m + p) * rng.int(2, 6), m, form: 0, a: 0, p };
    }
    if (difficulty === "medium") return { n: 3 * rng.int(2, 15), m: 0, form: rng.int(0, 2), a: 0, p: 0 };
    return { n: rng.int(1, 6), m: 0, form: 0, a: rng.int(1, 5), p: 0 };
  },
  accept: (v, difficulty) => difficulty !== "easy" || v.p !== v.m,
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const { n: m, a } = v;
      const k = 2 * a * m ** 3;
      const x0 = m * m;
      const yMin = 3 * a * m * m;
      const f = tidy([pow(a, 1), pow(k, Q(-1, 2))]);
      const d = derivative(f);
      return {
        stem: `\\(y = ${termsL(f, "x", true)}\\), \\(x > 0\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the least value of \\(y\\), and the value of \\(x\\) where it occurs.",
            boxes: [
              { id: "dy", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: polyExpr(d) },
              { id: "x", label: "\\(x =\\)", answer: num(x0) },
              { id: "ymin", label: "Least value of \\(y\\):", answer: num(yMin) }
            ],
            rule: { kind: "each", marks: { dy: 2, x: 2, ymin: 1 } },
            markScheme: [`M1 A1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${termsL(d, "x", true)}\\)`, `M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${x0}\\)`, `A1 for \\(${yMin}\\)`],
            explanation: `Write \\(\\frac{${k}}{\\sqrt{x}} = ${k}x^{-\\frac{1}{2}}\\). \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${termsL(d, "x", true)} = 0\\) gives \\(x^{\\frac{3}{2}} = ${m ** 3}\\), so \\(x = ${x0}\\), and \\(y = ${a * x0} + \\frac{${k}}{${m}} = ${yMin}\\). (\\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} > 0\\), so this is a minimum.)`
          }
        ]
      };
    }
    if (difficulty === "easy") {
      const { n, m, p } = v;
      const S = tidy([pow(p + m, 2), pow(-2 * m * n, 1), pow(m * n * n, 0)]);
      const x0 = (m * n) / (m + p);
      const Smin = p * x0 * x0 + m * (n - x0) ** 2;
      return {
        stem: `The numbers \\(x\\) and \\(y\\) are such that \\(x + y = ${n}\\), and \\(S = ${p === 1 ? "" : p}x^{2} + ${m}y^{2}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write \\(S\\) in terms of \\(x\\) only, then find the value of \\(x\\) that makes \\(S\\) least, and the least value of \\(S\\).",
            boxes: [
              { id: "s", label: "\\(S =\\)", answer: polyExpr(S) },
              { id: "x", label: "\\(x =\\)", answer: num(x0) },
              { id: "smin", label: "Least \\(S\\):", answer: num(Smin) }
            ],
            rule: { kind: "each", marks: { s: 1, x: 2, smin: 1 } },
            markScheme: [`B1 for \\(S = ${p === 1 ? "" : p}x^{2} + ${m}(${n} - x)^{2}\\) or \\(${polyL(S)}\\)`, `M1 for \\(\\frac{\\mathrm{d}S}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${x0}\\)`, `A1 for \\(${Smin}\\)`],
            explanation: `\\(y = ${n} - x\\), so \\(S = ${polyL(S)}\\). \\(\\frac{\\mathrm{d}S}{\\mathrm{d}x} = ${polyL(derivative(S))} = 0\\) gives \\(x = ${x0}\\) (\\(\\frac{\\mathrm{d}^{2}S}{\\mathrm{d}x^{2}} = ${2 * p + 2 * m} > 0\\): a minimum). Least \\(S = ${Smin}\\).`
          }
        ]
      };
    }
    const n = v.n;
    // form 0: x + y = n, P = x y²  → P = x(n − x)²; form 1: 2x + y = n, P = x² y → P = x²(n − 2x)
    // form 2: x + y = n, P = x²y → x²(n − x), greatest at x = 2n/3
    const P = v.form === 0 ? tidy([pow(1, 3), pow(-2 * n, 2), pow(n * n, 1)]) : v.form === 1 ? tidy([pow(-2, 3), pow(n, 2)]) : tidy([pow(-1, 3), pow(n, 2)]);
    const x0 = v.form === 2 ? (2 * n) / 3 : n / 3;
    const Pmax = v.form === 0 ? x0 * (n - x0) ** 2 : v.form === 1 ? x0 * x0 * (n - 2 * x0) : x0 * x0 * (n - x0);
    const wrong = v.form === 0 ? n : 0;
    return {
      stem: `The positive numbers \\(x\\) and \\(y\\) are such that \\(${v.form === 1 ? "2x + y" : "x + y"} = ${n}\\), and \\(P = ${v.form === 0 ? "xy^{2}" : "x^{2}y"}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Write \\(P\\) in terms of \\(x\\) only, then find the greatest value of \\(P\\).",
          boxes: [
            { id: "p", label: "\\(P =\\)", answer: polyExpr(P) },
            { id: "x", label: "\\(x\\) for the greatest \\(P\\):", answer: num(x0), commonErrors: wrong ? [{ match: num(wrong), feedback: "That gives \\(P = 0\\), the least value: take the other root." }] : [] },
            { id: "pmax", label: "Greatest \\(P\\):", answer: num(Pmax) }
          ],
          rule: { kind: "each", marks: { p: 1, x: 2, pmax: 2 } },
          markScheme: [`B1 for \\(P = ${polyL(P)}\\) (any equivalent)`, `M1 for \\(\\frac{\\mathrm{d}P}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${x0}\\)`, `M1 for substituting, A1 for \\(${Pmax}\\)`],
          explanation: `\\(y = ${v.form === 1 ? `${n} - 2x` : `${n} - x`}\\), so \\(P = ${polyL(P)}\\). \\(\\frac{\\mathrm{d}P}{\\mathrm{d}x} = ${polyL(derivative(P))} = 0\\) gives \\(x = ${x0}\\) or \\(x = ${wrong}\\); \\(x = ${wrong}\\) gives \\(P = 0\\). At \\(x = ${x0}\\), \\(P = ${Pmax}\\) (the greatest value: \\(\\frac{\\mathrm{d}^{2}P}{\\mathrm{d}x^{2}} < 0\\)).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP3 · A shape with a fixed measure
// ---------------------------------------------------------------------------

/**
 * easy:   a rectangular pen against a wall, fixed fence length: the greatest area
 * medium: a square-based box (open or closed), fixed volume: the least surface area
 * hard:   a cylinder (open or closed), fixed volume in terms of π: the least surface area (exact)
 */
type SP3 = { m: number; open: boolean };

export const sp3: Pattern<SP3> = {
  pick(rng, difficulty) {
    return { m: rng.int(difficulty === "easy" ? 2 : 1, difficulty === "easy" ? 15 : difficulty === "medium" ? 10 : 8), open: rng.bool() };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      // open: one pen, two x sides; else: two equal pens side by side, three x sides
      const sides = v.open ? 2 : 3;
      const L = 2 * sides * v.m;
      const A = tidy([pow(-sides, 2), pow(L, 1)]);
      const x0 = v.m;
      const Amax = x0 * (L - sides * x0);
      return {
        stem: v.open
          ? `A farmer has ${L} m of fencing to make a rectangular pen against a long straight wall. The fence forms three sides of the rectangle and the wall the fourth. The two sides that meet the wall are each \\(x\\) m long.`
          : `A farmer uses ${L} m of fencing to make a rectangular enclosure against a long straight wall, split into two equal pens by a fence at right angles to the wall. The three fences that meet the wall are each \\(x\\) m long; the wall forms one long side.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write the area \\(A\\) m² in terms of \\(x\\), then find the value of \\(x\\) that gives the greatest area, and the greatest area.",
            boxes: [
              { id: "a", label: "\\(A =\\)", answer: polyExpr(A) },
              { id: "x", label: "\\(x =\\)", answer: num(x0) },
              { id: "amax", label: "Greatest area (m²):", answer: num(Amax) }
            ],
            rule: { kind: "each", marks: { a: 2, x: 2, amax: 1 } },
            markScheme: [`M1 A1 for \\(A = x(${L} - ${sides}x)\\)`, `M1 for \\(\\frac{\\mathrm{d}A}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${x0}\\)`, `A1 for \\(${Amax}\\)`],
            explanation: `The side parallel to the wall is \\(${L} - ${sides}x\\), so \\(A = ${polyL(A)}\\). \\(\\frac{\\mathrm{d}A}{\\mathrm{d}x} = ${L} - ${2 * sides}x = 0\\) gives \\(x = ${x0}\\) (\\(\\frac{\\mathrm{d}^{2}A}{\\mathrm{d}x^{2}} = -${2 * sides} < 0\\): a maximum). Greatest area \\(${Amax}\\) m².`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // open: S = x² + 4V/x, x³ = 2V; closed: S = 2x² + 4V/x, x³ = V
      const x0 = v.open ? 2 * v.m : v.m + 1;
      const V = v.open ? x0 ** 3 / 2 : x0 ** 3;
      const S = tidy([pow(v.open ? 1 : 2, 2), pow(4 * V, -1)]);
      const Smin = (v.open ? 1 : 2) * x0 * x0 + (4 * V) / x0;
      return {
        stem: `A box is a cuboid with a square base of side \\(x\\) cm${v.open ? " and no lid" : " and a lid"}. Its volume is ${V} cm³.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Write the total surface area \\(S\\) cm² in terms of \\(x\\), then find the value of \\(x\\) that makes \\(S\\) least, and the least value of \\(S\\).",
            boxes: [
              { id: "s", label: "\\(S =\\)", answer: polyExpr(S) },
              { id: "x", label: "\\(x =\\)", answer: num(x0) },
              { id: "smin", label: "Least \\(S\\) (cm²):", answer: num(Smin) }
            ],
            rule: { kind: "each", marks: { s: 2, x: 2, smin: 1 } },
            markScheme: [`M1 for the height \\(\\frac{${V}}{x^{2}}\\), A1 for \\(S = ${termsL(S, "x", true)}\\)`, `M1 for \\(\\frac{\\mathrm{d}S}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${x0}\\)`, `A1 for \\(${Smin}\\)`],
            explanation: `Height \\(h = \\frac{${V}}{x^{2}}\\). ${v.open ? "Base" : "Base and lid"} \\(${v.open ? "x^{2}" : "2x^{2}"}\\), four sides \\(4xh = \\frac{${4 * V}}{x}\\): \\(S = ${termsL(S, "x", true)}\\). \\(\\frac{\\mathrm{d}S}{\\mathrm{d}x} = ${termsL(derivative(S), "x", true)} = 0\\) gives \\(x^{3} = ${x0 ** 3}\\), \\(x = ${x0}\\) (a minimum: \\(\\frac{\\mathrm{d}^{2}S}{\\mathrm{d}x^{2}} > 0\\)). \\(S = ${Smin}\\).`
          }
        ]
      };
    }
    // hard: cylinder, V = π r0³ (open: S = πr² + 2V/r, r³ = V/π) or V = 2π r0³ (closed: S = 2πr² + 2V/r, r³ = V/(2π))
    const r0 = v.m + 1;
    const Vk = v.open ? r0 ** 3 : 2 * r0 ** 3; // V = Vk π
    const SminK = v.open ? 3 * r0 * r0 : 6 * r0 * r0;
    const Sv = `${v.open ? 1 : 2}*pi*r^2 + ${2 * Vk}*pi/r`;
    return {
      stem: `A cylinder${v.open ? " is open at the top. It" : ", closed at both ends,"} has radius \\(r\\) cm and volume \\(${Vk}\\pi\\) cm³.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Write the total surface area \\(S\\) cm² in terms of \\(r\\), then find the value of \\(r\\) that makes \\(S\\) least, and the exact least value of \\(S\\).",
          boxes: [
            { id: "s", label: "\\(S =\\)", answer: { type: "expression", value: Sv, variables: ["r"] } },
            { id: "r", label: "\\(r =\\)", answer: num(r0) },
            { id: "smin", label: "Least \\(S\\) (cm²):", answer: constant(`${SminK}*pi`) }
          ],
          rule: { kind: "each", marks: { s: 2, r: 2, smin: 1 } },
          markScheme: [`M1 for \\(h = \\frac{${Vk}}{r^{2}}\\), A1 for \\(S = ${v.open ? "" : "2"}\\pi r^{2} + \\frac{${2 * Vk}\\pi}{r}\\)`, `M1 for \\(\\frac{\\mathrm{d}S}{\\mathrm{d}r} = 0\\), A1 for \\(r = ${r0}\\)`, `A1 for \\(${SminK}\\pi\\)`],
          explanation: `\\(\\pi r^{2}h = ${Vk}\\pi\\), so \\(h = \\frac{${Vk}}{r^{2}}\\). ${v.open ? "Base" : "Two ends"} \\(${v.open ? "" : "2"}\\pi r^{2}\\), curved surface \\(2\\pi rh = \\frac{${2 * Vk}\\pi}{r}\\). \\(\\frac{\\mathrm{d}S}{\\mathrm{d}r} = ${v.open ? 2 : 4}\\pi r - \\frac{${2 * Vk}\\pi}{r^{2}} = 0\\) gives \\(r^{3} = ${r0 ** 3}\\), \\(r = ${r0}\\) (a minimum). \\(S = ${SminK}\\pi\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP4 · Unknown coefficients from turning points
// ---------------------------------------------------------------------------

/**
 * f(x) = x³ + ax² + bx + c.
 * easy:   b, c given; a from one turning point, then the other turning point's x
 * medium: a and b from the two turning points
 * hard:   a, b and c from the two turning points and the y-value at one
 */
type SP4 = { r: number; s: number; c: number };

export const sp4: Pattern<SP4> = {
  pick(rng) {
    const r = rng.int(-4, 4);
    return { r, s: r + 2 * rng.int(1, 3) * sign(rng), c: rng.int(-9, 9) };
  },
  accept: (v) => v.r !== 0 && v.s !== 0,
  build(v, difficulty): QuestionContent {
    const { r, s, c } = v;
    const a = (-3 * (r + s)) / 2;
    const b = 3 * r * s;
    const f = tidy([pow(1, 3), pow(a, 2), pow(b, 1), pow(c, 0)]);
    const Y = value(evalQ(f, Q(r)));
    const exp = (shown: { a?: boolean; b?: boolean; c?: boolean }) =>
      `x^{3} ${shown.a ? (a < 0 ? `- ${-a}x^{2}` : a === 0 ? "" : `+ ${a}x^{2}`) : "+ ax^{2}"} ${shown.b ? (b < 0 ? `- ${-b}x` : `+ ${b}x`) : "+ bx"} ${shown.c ? (c < 0 ? `- ${-c}` : c === 0 ? "" : `+ ${c}`) : "+ c"}`.replace(/\s+/g, " ");
    if (difficulty === "easy") {
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${exp({ b: true, c: true })}\\), where \\(a\\) is a constant. \\(C\\) has a turning point where \\(x = ${r}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(a\\), and the \\(x\\)-coordinate of the other turning point of \\(C\\).",
            boxes: [
              { id: "a", label: "\\(a =\\)", answer: exactSpec(Q(a)) },
              { id: "x2", label: "Other turning point, \\(x =\\)", answer: exactSpec(Q(s)) }
            ],
            rule: { kind: "each", marks: { a: 2, x2: 2 } },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 3x^{2} + 2ax${sg(b, "")} = 0\\) at \\(x = ${r}\\), A1 for \\(a = ${latex(Q(a))}\\)`, `M1 for solving \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 0\\), A1 for \\(x = ${s}\\)`],
            explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 3x^{2} + 2ax${sg(b, "")}\\). At \\(x = ${r}\\): \\(${3 * r * r}${sg(2 * r, "a")}${sg(b, "")} = 0\\), so \\(a = ${latex(Q(a))}\\). Then \\(3x^{2}${sg(-3 * (r + s), "x")}${sg(b, "")} = 3${fac(r)}${fac(s)} = 0\\), so the other turning point is at \\(x = ${s}\\).`
          }
        ]
      };
    }
    const shownC = difficulty === "medium";
    const boxes = [
      { id: "a", label: "\\(a =\\)", answer: exactSpec(Q(a)) },
      { id: "b", label: "\\(b =\\)", answer: exactSpec(Q(b)) },
      ...(shownC ? [] : [{ id: "c", label: "\\(c =\\)", answer: exactSpec(Q(c)) }])
    ];
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${shownC ? exp({ c: true }) : exp({})}\\), where ${shownC ? "\\(a\\) and \\(b\\) are constants" : "\\(a\\), \\(b\\) and \\(c\\) are constants"}. \\(C\\) has turning points where \\(x = ${Math.min(r, s)}\\) and \\(x = ${Math.max(r, s)}\\)${shownC ? "" : `, and passes through \\((${r}, ${Y})\\)`}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the value${shownC ? "s of \\(a\\) and \\(b\\)" : "s of \\(a\\), \\(b\\) and \\(c\\)"}.`,
          boxes,
          rule: { kind: "each", marks: Object.fromEntries(boxes.map((x) => [x.id, 2])) },
          markScheme: [`M1 for \\(3x^{2} + 2ax + b = 0\\) at both turning points (or \\(3${fac(r)}${fac(s)}\\))`, `A1 for \\(a = ${latex(Q(a))}\\), A1 for \\(b = ${b}\\)`, ...(shownC ? [] : [`M1 for substituting \\((${r}, ${Y})\\), A1 for \\(c = ${c}\\)`])],
          explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 3x^{2} + 2ax + b\\) is zero at \\(x = ${r}\\) and \\(x = ${s}\\), so it equals \\(3${fac(r)}${fac(s)} = 3x^{2}${sg(-3 * (r + s), "x")}${sg(b, "")}\\): \\(a = ${latex(Q(a))}\\), \\(b = ${b}\\).${shownC ? "" : ` At \\(x = ${r}\\): \\(y = ${Y}\\) gives \\(c = ${c}\\).`}`
        }
      ]
    };
  }
};

