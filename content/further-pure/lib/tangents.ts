// Tangents and normals (pattern catalogue: content/further-pure/analysis/patterns/tangents-and-normals.md).
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec, ExpressionSpec, TupleSpec } from "@/features/marking/types";
import { evalQ } from "./applications";
import { constant, derivative, exactSpec, pow, termsL, tidy, type PowTerm, type Term } from "./calculus";
import type { Pattern } from "./logs";
import { add, div, isZero, latex, mul, neg, Q, sub, text, value, type Q as Rat } from "./rational";

const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const sorted = (ts: Term[]) => [...ts].sort((a, b) => value((b as PowTerm).n) - value((a as PowTerm).n));
const polyL = (ts: Term[]) => termsL(sorted(ts));
const ptL = (x: Rat, y: Rat) => `\\left(${latex(x)}, ${latex(y)}\\right)`;
const point = (x: Rat, y: Rat): TupleSpec => ({ type: "tuple", items: [exactSpec(x), exactSpec(y)] });
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** The line y = mx + c as an equation spec. */
export const lineSpec = (m: Rat, c: Rat, integerCoefficients = false): EquationSpec =>
  integerCoefficients ? { type: "equation", value: intFormL(m, c), variables: ["x", "y"], integerCoefficients: true } : { type: "equation", value: `y = (${text(m)})*x + (${text(c)})`, variables: ["x", "y"] };

/** "y = 3x - 4" */
export function lineL(m: Rat, c: Rat): string {
  const mx = isZero(m) ? "" : `${m[0] === m[1] ? "" : m[0] === -m[1] ? "-" : latex(m)}x`;
  if (!mx) return `y = ${latex(c)}`;
  return `y = ${mx}${isZero(c) ? "" : c[0] < 0 ? ` - ${latex(neg(c))}` : ` + ${latex(c)}`}`;
}

/** y = mx + c as ax + by + c = 0 with whole numbers, a > 0 (or b > 0 when a = 0). */
export function intFormL(m: Rat, c: Rat): string {
  const L = (m[1] * c[1]) / gcd(m[1], c[1]);
  let [A, B, C] = [(m[0] * L) / m[1], -L, (c[0] * L) / c[1]];
  const g = gcd(gcd(A, B), C) || 1;
  [A, B, C] = [A / g, B / g, C / g];
  if (A < 0 || (A === 0 && B < 0)) [A, B, C] = [-A, -B, -C];
  const t = (k: number, v: string, first: boolean) => (k === 0 ? "" : `${first ? (k < 0 ? "-" : "") : k < 0 ? " - " : " + "}${Math.abs(k) === 1 && v ? "" : Math.abs(k)}${v}`);
  return `${t(A, "x", true)}${t(B, "y", A === 0)}${t(C, "", false)} = 0`;
}

// ---------------------------------------------------------------------------
// Curves with a point and an exact gradient
// ---------------------------------------------------------------------------

/**
 * easy:   a polynomial
 * medium: √(ax + b), k/(x + d) or (ax + b)³ (chain or quotient rule)
 * hard:   p e^{kx} + qx² at x = 1/k (gradient and point involve e)
 */
type Curve = { kind: "poly" | "root" | "recip" | "cube" | "exp"; a: number; b: number; c: number; d: number; x0: number };

type At = { yL: string; x0: Rat; y0: Rat; m: Rat; dyL: string; work: string };

function pickCurve(rng: { int(a: number, b: number): number; pick<T>(xs: T[]): T; bool(): boolean }, difficulty: string): Curve {
  if (difficulty === "easy") return { kind: "poly", a: rng.int(-2, 2), b: rng.int(-5, 5), c: rng.int(-6, 6), d: rng.int(-9, 9), x0: rng.int(-2, 3) };
  if (difficulty === "medium") {
    const kind = rng.pick(["root", "recip", "cube"] as const);
    if (kind === "root") {
      const a = rng.int(1, 5);
      const u = rng.pick([1, 4, 9, 16]);
      const x0 = rng.int(-2, 4);
      return { kind, a, b: u - a * x0, c: 0, d: 0, x0 };
    }
    if (kind === "recip") {
      const x0 = rng.int(-2, 3);
      return { kind, a: rng.int(1, 8) * sign(rng), b: rng.pick([1, 2, -1, -2]) - x0, c: rng.int(-3, 3), d: 0, x0 };
    }
    const x0 = rng.int(-1, 2);
    const a = rng.int(1, 3) * sign(rng);
    return { kind, a, b: rng.pick([1, 2, -1, -2]) - a * x0, c: 0, d: 0, x0 };
  }
  return { kind: "exp", a: rng.int(1, 4) * sign(rng), b: rng.int(1, 4) * sign(rng), c: rng.pick([1, 2]), d: 0, x0: 0 };
}

function at(cv: Curve): At | null {
  const x0 = Q(cv.x0);
  if (cv.kind === "poly") {
    const f = tidy([pow(cv.a, 3), pow(cv.b, 2), pow(cv.c, 1), pow(cv.d, 0)]);
    if (f.length < 3 || !f.some((t) => value((t as PowTerm).n) >= 2)) return null;
    const d = derivative(f);
    return { yL: polyL(f), x0, y0: evalQ(f, x0), m: evalQ(d, x0), dyL: polyL(d), work: "" };
  }
  if (cv.kind === "root") {
    const u = cv.a * cv.x0 + cv.b;
    const r = Math.sqrt(u);
    const lin = `${cv.a === 1 ? "" : cv.a}x${cv.b === 0 ? "" : cv.b > 0 ? ` + ${cv.b}` : ` - ${-cv.b}`}`;
    return { yL: `\\sqrt{${lin}}`, x0, y0: Q(r), m: Q(cv.a, 2 * r), dyL: `\\frac{${cv.a}}{2\\sqrt{${lin}}}`, work: `chain rule: \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = \\frac{${cv.a}}{2\\sqrt{${lin}}}\\)` };
  }
  if (cv.kind === "recip") {
    const w = cv.x0 + cv.b;
    const den = `x${cv.b > 0 ? ` + ${cv.b}` : cv.b < 0 ? ` - ${-cv.b}` : ""}`;
    const cL = cv.c === 0 ? "" : cv.c > 0 ? ` + ${cv.c}` : ` - ${-cv.c}`;
    return { yL: `${cv.a < 0 ? "-" : ""}\\frac{${Math.abs(cv.a)}}{${den}}${cL}`, x0, y0: add(Q(cv.a, w), Q(cv.c)), m: Q(-cv.a, w * w), dyL: `-\\frac{${cv.a}}{(${den})^{2}}`, work: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = -\\frac{${cv.a}}{(${den})^{2}}\\)` };
  }
  if (cv.kind === "cube") {
    const u = cv.a * cv.x0 + cv.b;
    const lin = `${cv.a === 1 ? "" : cv.a === -1 ? "-" : cv.a}x${cv.b === 0 ? "" : cv.b > 0 ? ` + ${cv.b}` : ` - ${-cv.b}`}`;
    return { yL: `(${lin})^{3}`, x0, y0: Q(u ** 3), m: Q(3 * cv.a * u * u), dyL: `${3 * cv.a}(${lin})^{2}`, work: `chain rule: \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${3 * cv.a}(${lin})^{2}\\)` };
  }
  return null;
}

/** The hard curve p e^{kx} + qx² at x = 1/k: values A·e + B. */
function expAt(cv: Curve) {
  const [p, q, k] = [cv.a, cv.b, cv.c];
  const x0 = Q(1, k);
  const kL = k === 1 ? "" : `${k}`;
  return {
    yL: `${p === 1 ? "" : p === -1 ? "-" : p}\\mathrm{e}^{${kL}x} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}x^{2}`,
    x0,
    // y0 = p e + q/k², m = pk e + 2q/k
    y0: { e: Q(p), r: Q(q, k * k) },
    m: { e: Q(p * k), r: Q(2 * q, k) },
    dyL: `${p * k}\\mathrm{e}^{${kL}x} ${q < 0 ? "-" : "+"} ${Math.abs(2 * q)}x`
  };
}

const eText = (v: { e: Rat; r: Rat }) => `((${text(v.e)})*e + (${text(v.r)}))`;
const eL = (v: { e: Rat; r: Rat }) => `${latex(v.e) === "1" ? "" : latex(v.e) === "-1" ? "-" : latex(v.e)}\\mathrm{e}${isZero(v.r) ? "" : v.r[0] < 0 ? ` - ${latex(neg(v.r))}` : ` + ${latex(v.r)}`}`;

// ---------------------------------------------------------------------------
// TN1 / TN2 · Tangent or normal at a point
// ---------------------------------------------------------------------------

function tangentOrNormal(normal: boolean): Pattern<Curve> {
  return {
    pick: (rng, difficulty) => pickCurve(rng, difficulty),
    accept(cv) {
      if (cv.kind === "exp") return true;
      const r = at(cv);
      if (!r) return false;
      if (isZero(r.m)) return false;
      if (cv.kind === "recip" && cv.x0 + cv.b === 0) return false;
      if (cv.kind === "cube" && cv.a * cv.x0 + cv.b === 0) return false;
      return Math.abs(value(r.m)) <= 60 && Math.abs(value(r.y0)) <= 80;
    },
    build(cv, difficulty): QuestionContent {
      const what = normal ? "normal" : "tangent";
      if (cv.kind === "exp") {
        const r = expAt(cv);
        const gradV = normal ? `-1/${eText(r.m)}` : eText(r.m);
        const gradL = normal ? `-\\frac{1}{${eL(r.m)}}` : eL(r.m);
        const eq: EquationSpec = { type: "equation", value: `y - ${eText(r.y0)} = ${gradV}*(x - ${text(r.x0)})`, variables: ["x", "y"] };
        return {
          stem: `The curve \\(C\\) has equation \\(y = ${r.yL}\\). The point \\(P\\) on \\(C\\) has \\(x\\)-coordinate \\(${latex(r.x0)}\\).`,
          parts: [
            {
              id: "a",
              label: "(a)",
              stem: `Find the exact gradient of the ${normal ? "normal" : "curve"} at \\(P\\).`,
              boxes: [{ id: "m", label: "", answer: constant(gradV) as ExpressionSpec }],
              rule: { kind: "all", marks: 2 },
              markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${r.dyL}\\)`, `A1 for \\(${gradL}\\)`],
              explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${r.dyL}\\); at \\(x = ${latex(r.x0)}\\) this is \\(${eL(r.m)}\\).${normal ? ` The normal's gradient is \\(-\\frac{1}{${eL(r.m)}}\\).` : ""}`
            },
            {
              id: "b",
              label: "(b)",
              stem: `Work out an equation for the ${what} at \\(P\\).`,
              boxes: [{ id: "line", label: "", answer: eq }],
              rule: { kind: "all", marks: 2 },
              markScheme: [`M1 for \\(y - (${eL(r.y0)}) = ${gradL}\\left(x - ${latex(r.x0)}\\right)\\)`, "A1 for a correct equation in any form"],
              explanation: `At \\(P\\), \\(y = ${eL(r.y0)}\\). The ${what}: \\(y - (${eL(r.y0)}) = ${gradL}\\left(x - ${latex(r.x0)}\\right)\\).`
            }
          ]
        };
      }
      const r = at(cv) as At;
      const g = normal ? div(Q(-1), r.m) : r.m;
      const c = sub(r.y0, mul(g, r.x0));
      const integer = difficulty === "medium";
      const formAsk = integer ? ". Give it with whole-number coefficients \\(a\\), \\(b\\) and \\(c\\) in \\(ax + by + c = 0\\)" : ", in the form \\(y = mx + c\\)";
      const wrongNormal = normal ? [{ match: lineSpec(r.m, sub(r.y0, mul(r.m, r.x0))), feedback: "That is the tangent: the normal is perpendicular to it (gradient \\(-\\frac{1}{m}\\))." }] : [];
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${r.yL}\\). The point \\(P\\) on \\(C\\) has \\(x\\)-coordinate \\(${latex(r.x0)}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Find the gradient of the ${normal ? "normal to \\(C\\)" : "curve"} at \\(P\\).`,
            boxes: [{ id: "m", label: "", answer: exactSpec(g), commonErrors: normal ? [{ match: exactSpec(r.m), feedback: "That is the gradient of the curve (the tangent): the normal's is \\(-\\frac{1}{m}\\)." }] : [] }],
            rule: { kind: "all", marks: normal ? 3 : 2 },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${r.dyL}\\)`, `${normal ? "M1 for substituting, " : ""}A1 for the gradient ${normal ? "of the curve " : ""}\\(${latex(r.m)}\\)`, ...(normal ? [`A1 for the normal's gradient \\(${latex(g)}\\)`] : [])],
            explanation: `\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${r.dyL}\\); at \\(x = ${latex(r.x0)}\\) it is \\(${latex(r.m)}\\).${normal ? ` The normal's gradient is \\(-\\frac{1}{${latex(r.m)}} = ${latex(g)}\\).` : ""}`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Work out an equation for the ${what} at \\(P\\)${formAsk}.`,
            boxes: [{ id: "line", label: "", answer: lineSpec(g, c, integer), commonErrors: wrongNormal }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(y - ${latex(r.y0)} = ${latex(g)}\\left(x - ${latex(r.x0)}\\right)\\) (\\(y\\) from the curve, not from \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\))`, `A1 for \\(${integer ? intFormL(g, c) : lineL(g, c)}\\)`],
            explanation: `At \\(P\\), \\(y = ${latex(r.y0)}\\), so \\(P = ${ptL(r.x0, r.y0)}\\). \\(y - ${latex(r.y0)} = ${latex(g)}\\left(x - ${latex(r.x0)}\\right)\\), which is \\(${integer ? intFormL(g, c) : lineL(g, c)}\\).`.replace(/- -/g, "+ ")
          }
        ]
      };
    }
  };
}

export const tn1 = tangentOrNormal(false);
export const tn2 = tangentOrNormal(true);

// ---------------------------------------------------------------------------
// TN3 · Where a tangent or normal meets the curve again
// ---------------------------------------------------------------------------

/**
 * easy:   the normal to y = x² + bx + c
 * medium: the tangent to y = x³ + ax² + bx + c (a double root at the point)
 * hard:   the normal to y = k/x
 */
type TN3 = { a: number; b: number; c: number; x0: number };

function tn3Parts(v: TN3, difficulty: string) {
  if (difficulty === "easy") {
    const f = tidy([pow(1, 2), pow(v.a, 1), pow(v.b, 0)]);
    const x0 = Q(v.x0);
    const m = evalQ(derivative(f), x0);
    const n = div(Q(-1), m);
    const y0 = evalQ(f, x0);
    const c = sub(y0, mul(n, x0));
    const x1 = sub(sub(n, Q(v.a)), x0);
    const y1 = add(mul(n, x1), c);
    return { f, yL: polyL(f), x0, y0, line: { m: n, c }, x1, y1, what: "normal", how: `\\(x^{2} + ${latex(sub(Q(v.a), n))}x + \\ldots = 0\\) has roots \\(${latex(x0)}\\) and \\(x\\); their sum is \\(${latex(sub(n, Q(v.a)))}\\)`.replace("+ -", "- ") };
  }
  if (difficulty === "medium") {
    const f = tidy([pow(1, 3), pow(v.a, 2), pow(v.b, 1), pow(v.c, 0)]);
    const x0 = Q(v.x0);
    const m = evalQ(derivative(f), x0);
    const y0 = evalQ(f, x0);
    const c = sub(y0, mul(m, x0));
    const x1 = Q(-v.a - 2 * v.x0);
    return { f, yL: polyL(f), x0, y0, line: { m, c }, x1, y1: evalQ(f, x1), what: "tangent", how: `the cubic for the meeting points has \\(x = ${v.x0}\\) as a double root, and its roots add to \\(${-v.a}\\), so the other root is \\(${-v.a} - 2(${v.x0})\\)` };
  }
  // hard: y = k/x, normal at x = t: gradient t²/k; meets again at x = −k²/t³
  const [k, t] = [v.a, v.x0];
  const x0 = Q(t);
  const y0 = Q(k, t);
  const n = Q(t * t, k);
  const c = sub(y0, mul(n, x0));
  const x1 = Q(-k * k, t ** 3);
  return { f: [] as Term[], yL: `\\frac{${k}}{x}`, x0, y0, line: { m: n, c }, x1, y1: div(Q(k), x1), what: "normal", how: `\\(\\frac{${k}}{x} = ${latex(n)}x ${c[0] < 0 ? "-" : "+"} ${latex([Math.abs(c[0]), c[1]])}\\) gives a quadratic in \\(x\\) with roots \\(${t}\\) and \\(x\\); their product is \\(-\\frac{${k * k}}{${t * t}}\\)` };
}

export const tn3: Pattern<TN3> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { a: rng.int(1, 12), b: 0, c: 0, x0: rng.pick([1, 2, 3, -1, -2, -3]) };
    if (difficulty === "medium") return { a: rng.int(-4, 4), b: rng.int(-6, 6), c: rng.int(-6, 6), x0: rng.int(-2, 2) };
    return { a: rng.int(-5, 5), b: rng.int(-6, 6), c: 0, x0: rng.int(-3, 3) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy" && 2 * v.x0 + v.a === 0) return false;
    const r = tn3Parts(v, difficulty);
    if (isZero(r.line.m) && difficulty !== "medium") return false;
    if (value(r.x1) === value(r.x0)) return false;
    if (difficulty === "easy" && r.x1[1] > 4) return false;
    return Math.abs(value(r.y1)) <= 200 && Math.abs(value(r.x1)) <= 20;
  },
  build(v, difficulty): QuestionContent {
    const r = tn3Parts(v, difficulty);
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${r.yL}\\)${difficulty === "hard" ? ", \\(x \\neq 0\\)" : ""}. The point \\(P\\) on \\(C\\) has \\(x\\)-coordinate \\(${latex(r.x0)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Work out an equation for the ${r.what} at \\(P\\).`,
          boxes: [{ id: "line", label: "", answer: lineSpec(r.line.m, r.line.c) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for differentiating, M1 for the ${r.what}'s gradient \\(${latex(r.line.m)}\\)`, `A1 for \\(${lineL(r.line.m, r.line.c)}\\)`],
          explanation: `At \\(P\\), \\(y = ${latex(r.y0)}\\); the ${r.what} has gradient \\(${latex(r.line.m)}\\): \\(${lineL(r.line.m, r.line.c)}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The ${r.what} crosses \\(C\\) a second time, at \\(Q\\). Work out the coordinates of \\(Q\\).`,
          boxes: [{ id: "q", label: "\\(Q\\):", answer: point(r.x1, r.y1), commonErrors: [{ match: point(r.x0, r.y0), feedback: "That is \\(P\\): find the other solution." }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: ["M1 for equating the line and the curve", `M1 for solving (one root, \\(x = ${latex(r.x0)}\\), is known)`, `A1 for \\(${ptL(r.x1, r.y1)}\\)`],
          explanation: `Equate: ${r.how}. So \\(x = ${latex(r.x1)}\\) and \\(y = ${latex(r.y1)}\\): \\(Q = ${ptL(r.x1, r.y1)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TN4 · Conditions on tangents and normals
// ---------------------------------------------------------------------------

/**
 * easy:   the point on a parabola where the gradient is m, and the tangent there
 * medium: the other point on a cubic where the tangent is parallel to the tangent at P
 * hard:   y = px² + qx: p and q from the normal at a given point
 */
type TN4 = { a: number; b: number; c: number; x0: number };

export const tn4: Pattern<TN4> = {
  pick(rng, difficulty) {
    if (difficulty === "medium") return { a: 3 * rng.int(-2, 2), b: rng.int(-9, 9), c: rng.int(-6, 6), x0: rng.int(-2, 3) };
    if (difficulty === "hard") return { a: rng.int(1, 4) * sign(rng), b: rng.int(-6, 6), c: 0, x0: rng.pick([1, 2, -1, -2]) };
    return { a: rng.int(1, 3) * sign(rng), b: rng.int(-6, 6), c: rng.int(-6, 6), x0: rng.int(-3, 3) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return -(2 * v.a) / 3 - v.x0 !== v.x0;
    if (difficulty === "hard") return 2 * v.a * v.x0 + v.b !== 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const f = tidy([pow(v.a, 2), pow(v.b, 1), pow(v.c, 0)]);
      const m = 2 * v.a * v.x0 + v.b;
      const x0 = Q(v.x0);
      const y0 = evalQ(f, x0);
      const c = sub(y0, mul(Q(m), x0));
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\). \\(C\\) has gradient \\(${m}\\) at the point \\(P\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the coordinates of \\(P\\).",
            boxes: [{ id: "p", label: "\\(P\\):", answer: point(x0, y0) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${polyL(derivative(f))}\\)`, `M1 for \\(${polyL(derivative(f))} = ${m}\\)`, `A1 for \\(${ptL(x0, y0)}\\)`],
            explanation: `\\(${polyL(derivative(f))} = ${m}\\) gives \\(x = ${v.x0}\\); then \\(y = ${latex(y0)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Work out an equation for the tangent at \\(P\\), in the form \\(y = mx + c\\).",
            boxes: [{ id: "line", label: "", answer: lineSpec(Q(m), c) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1ft for \\(${lineL(Q(m), c)}\\)`],
            explanation: `\\(y - ${latex(y0)} = ${m}\\left(x - ${v.x0}\\right)\\), which is \\(${lineL(Q(m), c)}\\).`.replace(/- -/g, "+ ")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const f = tidy([pow(1, 3), pow(v.a, 2), pow(v.b, 1), pow(v.c, 0)]);
      const d = derivative(f);
      const x0 = Q(v.x0);
      const m = evalQ(d, x0);
      const x1 = Q(-(2 * v.a) / 3 - v.x0);
      const y1 = evalQ(f, x1);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${polyL(f)}\\). The point \\(P\\) on \\(C\\) has \\(x\\)-coordinate \\(${v.x0}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "The tangent to \\(C\\) at the point \\(Q\\) is parallel to the tangent at \\(P\\). Find the gradient of the tangent at \\(P\\) and the coordinates of \\(Q\\).",
            boxes: [
              { id: "m", label: "Gradient at \\(P\\):", answer: exactSpec(m) },
              { id: "q", label: "\\(Q\\):", answer: point(x1, y1), commonErrors: [{ match: point(x0, evalQ(f, x0)), feedback: "That is \\(P\\): solve for the other \\(x\\) with the same gradient." }] }
            ],
            rule: { kind: "each", marks: { m: 2, q: 3 } },
            markScheme: [`M1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${polyL(d)}\\), A1 for \\(${latex(m)}\\)`, `M1 for \\(${polyL(d)} = ${latex(m)}\\), M1 for the other root, A1 for \\(${ptL(x1, y1)}\\)`],
            explanation: `At \\(x = ${v.x0}\\) the gradient is \\(${latex(m)}\\). \\(${polyL(d)} = ${latex(m)}\\) has roots \\(${v.x0}\\) and \\(${latex(x1)}\\) (the roots add to \\(${-(2 * v.a) / 3}\\)). At \\(x = ${latex(x1)}\\), \\(y = ${latex(y1)}\\).`
          }
        ]
      };
    }
    // hard: y = px² + qx, normal at x = x0 given
    const [p, q, t] = [v.a, v.b, v.x0];
    const m = Q(2 * p * t + q);
    const y0 = Q(p * t * t + q * t);
    const n = div(Q(-1), m);
    const c = sub(y0, mul(n, Q(t)));
    return {
      stem: `The curve \\(C\\) has equation \\(y = px^{2} + qx\\), where \\(p\\) and \\(q\\) are constants. The normal to \\(C\\) at the point where \\(x = ${t}\\) has equation \\(${intFormL(n, c)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [
            { id: "m", label: `Gradient of \\(C\\) at \\(x = ${t}\\):`, answer: exactSpec(m), commonErrors: [{ match: exactSpec(n), feedback: "That is the normal's gradient: the curve's is \\(-\\frac{1}{m}\\) of it." }] },
            { id: "p", label: "\\(p =\\)", answer: exactSpec(Q(p)) },
            { id: "q", label: "\\(q =\\)", answer: exactSpec(Q(q)) }
          ],
          rule: { kind: "final", final: ["p", "q"], marks: 5, method: [{ box: "m", marks: 2 }] },
          markScheme: [`M1 for the normal's gradient \\(${latex(n)}\\), so the curve's gradient is \\(${latex(m)}\\)`, `A1 for \\(${2 * t}p + q = ${latex(m)}\\)`, `M1 for \\(y = ${latex(y0)}\\) at \\(x = ${t}\\) (from the normal): \\(${t * t}p ${t < 0 ? "-" : "+"} ${Math.abs(t) === 1 ? "" : Math.abs(t)}q = ${latex(y0)}\\)`, `M1 for solving, A1 for \\(p = ${p}\\), \\(q = ${q}\\)`],
          explanation: `The normal has gradient \\(${latex(n)}\\), so \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2px + q = ${latex(m)}\\) at \\(x = ${t}\\). The point is on the normal: at \\(x = ${t}\\), \\(y = ${latex(y0)}\\), so \\(${t * t}p + ${t}q = ${latex(y0)}\\). Solving: \\(p = ${p}\\), \\(q = ${q}\\).`.replace(/\+ -/g, "- ")
        }
      ]
    };
  }
};
