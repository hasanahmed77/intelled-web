// Equations and inequalities (pattern catalogue: content/further-pure/analysis/patterns/equations-and-inequalities.md),
// patterns EI1, EI2 and EI4. EI3 (surd coefficients) is surds S3.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, InequalitySpec, ItemSpec, TupleSpec } from "@/features/marking/types";
import { simplifyRoot } from "../../maths-b/lib/surds";
import { equation, joinTerms, type Pattern } from "./logs";
import { polyL, polyText } from "./quadratics";
import { latex, Q, text, type Q as Rat } from "./rational";
import { quotient, quotientExpr, quotientLatex } from "./surds";

const exact = (a: Rat): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const ineq = (value: string, variable = "x"): InequalitySpec => ({ type: "inequality", variable, value });
const lt = (a: Rat, b: Rat) => a[0] * b[1] < b[0] * a[1];
const OPS = { "<": "<", ">": ">", "<=": "\\leq", ">=": "\\geq" } as const;
type Op = keyof typeof OPS;
/** Inequality text in LaTeX: "x < 3" → "x < 3", "<=" → "\leq". */
const ineqL = (s: string) => s.replace(/<=/g, "\\leq").replace(/>=/g, "\\geq").replace(/ or /g, "\\) or \\(").replace(/(-?\d+)\/(\d+)/g, (_m, n: string, d: string) => (n.startsWith("-") ? `-\\frac{${n.slice(1)}}{${d}}` : `\\frac{${n}}{${d}}`));

// ---------------------------------------------------------------------------
// EI1 · Where a line meets a curve
// ---------------------------------------------------------------------------

/**
 * Curve y = x² + Bx + C. The line meets it at x1 (integer) and x2.
 * easy:   line y = mx + c, x2 an integer
 * medium: line written ax + by = d, x2 an integer
 * hard:   line written as ax + by = d with b = 2 or 3, x2 = s/b a fraction
 */
type EI1 = { B: number; C: number; x1: number; x2n: number; x2d: number };

function ei1Points(v: EI1): [Rat, Rat][] {
  const y = (x: Rat): Rat => Q(x[0] * x[0] + v.B * x[0] * x[1] + v.C * x[1] * x[1], x[1] * x[1]);
  const xs = [Q(v.x1), Q(v.x2n, v.x2d)].sort((a, b) => a[0] * b[1] - b[0] * a[1]);
  return xs.map((x) => [x, y(x)]);
}

/** The line through two points as a·x + b·y = d with integers, b > 0, no common factor. */
function lineThrough([[x1, y1], [x2, y2]]: [Rat, Rat][]) {
  // (y2 − y1)(x − x1) = (x2 − x1)(y − y1)
  const dy = Q(y2[0] * y1[1] - y1[0] * y2[1], y2[1] * y1[1]);
  const dx = Q(x2[0] * x1[1] - x1[0] * x2[1], x2[1] * x1[1]);
  // dy·x − dx·y = dy·x1 − dx·y1, scaled to integers
  const L = dy[1] * dx[1] * x1[1] * y1[1];
  let a = (dy[0] * L) / dy[1];
  let b = (-dx[0] * L) / dx[1];
  let d = (dy[0] * L * x1[0]) / (dy[1] * x1[1]) - (dx[0] * L * y1[0]) / (dx[1] * y1[1]);
  const g = [a, b, d].reduce((p, c) => hcf(p, Math.round(c)), 0) || 1;
  [a, b, d] = [a / g, b / g, d / g].map(Math.round);
  if (b < 0) [a, b, d] = [-a, -b, -d];
  return { a, b, d };
}

const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));

export const ei1: Pattern<EI1> = {
  pick(rng, difficulty) {
    const x2d = difficulty === "hard" ? rng.pick([2, 3]) : 1;
    return { B: rng.int(-6, 6), C: rng.int(-9, 9), x1: rng.int(-4, 4), x2n: rng.int(-12, 12), x2d };
  },
  accept(v, difficulty) {
    const pts = ei1Points(v);
    if (pts[0][0][0] * pts[1][0][1] === pts[1][0][0] * pts[0][0][1]) return false;
    if (difficulty === "hard" && Q(v.x2n, v.x2d)[1] === 1) return false;
    if (difficulty !== "hard" && Math.abs(v.x2n) > 5) return false;
    const { a, b, d } = lineThrough(pts);
    if (a === 0 || Math.abs(a) > 20 || Math.abs(d) > 40) return false;
    // integer points give an integer gradient (b = 1); a fractional point gives b > 1
    if (difficulty === "hard") return b > 1 && d !== 0;
    return b === 1 && (difficulty === "easy" || d !== 0);
  },
  build(v, difficulty): QuestionContent {
    const pts = ei1Points(v);
    const { a, b, d } = lineThrough(pts);
    const curveL = `y = ${polyL([1, v.B, v.C])}`;
    let lineL: string;
    let m = 0;
    let c = 0;
    if (difficulty === "easy") {
      // a x + b y = d → y = (d − a x)/b with b | a and b | d
      m = -a / b;
      c = d / b;
      lineL = `y = ${joinTerms([[m, "x"], [c, ""]])}`;
    } else lineL = b === 1 ? `${joinTerms([[1, "y"], [a, "x"]])} = ${d}` : `${joinTerms([[a, "x"], [b, "y"]])} = ${d}`;
    // substituting: b(x² + Bx + C) = d − a x → b x² + (bB + a)x + (bC − d) = 0
    const quad = difficulty === "easy" ? [1, v.B - m, v.C - c] : [b, b * v.B + a, b * v.C - d];
    const g = quad.reduce((p, x) => hcf(p, x), 0) || 1;
    const qd = quad.map((x) => x / g);
    const tuple = (p: [Rat, Rat]): TupleSpec => ({ type: "tuple", items: [exact(p[0]), exact(p[1])] });
    const ptL = (p: [Rat, Rat]) => `\\left(${latex(p[0])}, ${latex(p[1])}\\right)`;
    return {
      stem: `The line \\(l\\) has equation \\(${lineL}\\) and the curve \\(C\\) has equation \\(${curveL}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the coordinates of the points where \\(l\\) and \\(C\\) meet.",
          boxes: [
            { id: "quad", label: "Working: the equation in \\(x\\) after substituting", answer: equation(`${polyText(qd)} = 0`, ["x"]) },
            { id: "p1", label: "Point with the smaller \\(x\\): \\((x, y) =\\)", answer: tuple(pts[0]) },
            { id: "p2", label: "Point with the larger \\(x\\): \\((x, y) =\\)", answer: tuple(pts[1]) }
          ],
          rule: { kind: "final", final: ["p1", "p2"], marks: 5, method: [{ box: "quad", marks: 2 }] },
          markScheme: [
            `M1 for substituting to get one equation in \\(x\\)`,
            `A1 for \\(${polyL(qd)} = 0\\)`,
            `M1 for solving their quadratic`,
            `A1 for \\(x = ${latex(pts[0][0])}\\) and \\(x = ${latex(pts[1][0])}\\)`,
            `A1 for \\(${ptL(pts[0])}\\) and \\(${ptL(pts[1])}\\)`
          ],
          explanation: `${difficulty === "easy" ? "Set the two expressions for \\(y\\) equal" : `From the line, \\(y = ${b === 1 ? joinTerms([[d, ""], [-a, "x"]]) : `\\frac{${joinTerms([[d, ""], [-a, "x"]])}}{${b}}`}\\); substitute into the curve`}: \\(${polyL(qd)} = 0\\). Its roots are \\(x = ${latex(pts[0][0])}\\) and \\(x = ${latex(pts[1][0])}\\). Substitute each into the curve (or the line) for \\(y\\): the points are \\(${ptL(pts[0])}\\) and \\(${ptL(pts[1])}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EI2 · Quadratic and linear inequalities
// ---------------------------------------------------------------------------

/**
 * Quadratic (px − r)(x − s) with p = 1..3, critical values r/p < s.
 * easy:   the quadratic inequality alone
 * medium: a linear inequality and the quadratic; both together
 * hard:   a double linear inequality and a quadratic that needs rearranging; both together
 */
type EI2 = { p: number; r: number; s: number; op: Op; L: number; k: number; t: number };

function ei2Parts(v: EI2) {
  const lo = Q(v.r, v.p);
  const hi = Q(v.s);
  const quad = [v.p, -(v.r + v.p * v.s), v.r * v.s];
  return { lo, hi, quad };
}

const quadRegion = (lo: Rat, hi: Rat, op: Op) => {
  const loT = text(lo);
  const hiT = text(hi);
  const strict = op === "<" || op === ">";
  const rel = strict ? "<" : "<=";
  return op === "<" || op === "<="
    ? { value: `${loT} ${rel} x ${rel} ${hiT}`, opposite: `x ${strict ? "<" : "<="} ${loT} or x ${strict ? ">" : ">="} ${hiT}`, inside: true }
    : { value: `x ${strict ? "<" : "<="} ${loT} or x ${strict ? ">" : ">="} ${hiT}`, opposite: `${loT} ${rel} x ${rel} ${hiT}`, inside: false };
};

export const ei2: Pattern<EI2> = {
  pick(rng, difficulty) {
    const p = difficulty === "easy" ? rng.pick([1, 2, 3]) : rng.pick([1, 1, 2]);
    return {
      p,
      r: rng.int(-9, 9),
      s: rng.int(-5, 6),
      op: difficulty === "easy" ? rng.pick(["<", ">", "<=", ">="] as Op[]) : difficulty === "medium" ? rng.pick(["<", "<="] as Op[]) : rng.pick(["<", "<="] as Op[]),
      L: rng.int(-6, 6),
      k: rng.int(2, 5),
      t: rng.int(1, 6)
    };
  },
  accept(v, difficulty) {
    const { lo, hi } = ei2Parts(v);
    if (!lt(lo, hi) || hcf(v.p, v.r) !== 1 && v.r !== 0) return false;
    if (v.r === 0 && v.p > 1) return false;
    if (difficulty === "easy") return true;
    // the linear bound L lies strictly between the critical values
    return lt(lo, Q(v.L)) && lt(Q(v.L), hi);
  },
  build(v, difficulty): QuestionContent {
    const { lo, hi, quad } = ei2Parts(v);
    const region = quadRegion(lo, hi, v.op);
    const quadL = `${polyL(quad)} ${OPS[v.op]} 0`;
    const crit = { id: "crit", label: "Working: the critical values", answer: { type: "set" as const, items: [exact(lo), exact(hi)] } };
    const regionError = [{ match: ineq(region.opposite), feedback: `The \\(x^{2}\\) term is positive, so the quadratic is negative between its roots and positive outside them.` }];
    if (difficulty === "easy") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the set of values of \\(x\\) for which \\(${quadL}\\).`,
            boxes: [crit, { id: "x", label: "", answer: ineq(region.value), commonErrors: regionError }],
            rule: { kind: "final", final: "x", marks: 3, method: [{ box: "crit", marks: 1 }] },
            markScheme: [`M1 for the critical values \\(${latex(lo)}\\) and \\(${latex(hi)}\\)`, `M1 for choosing the ${region.inside ? "inside" : "outside"} region`, `A1 for \\(${ineqL(region.value)}\\)`],
            explanation: `Factorise: \\(${polyL(quad)} = (${v.p === 1 ? "" : v.p}x ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)})(x ${v.s < 0 ? "+" : "-"} ${Math.abs(v.s)})\\), so the critical values are \\(${latex(lo)}\\) and \\(${latex(hi)}\\). The graph is a ∪ shape, ${region.inside ? "below" : "above"} the axis ${region.inside ? "between" : "outside"} the roots: \\(${ineqL(region.value)}\\).`
          }
        ]
      };
    }
    const hard = difficulty === "hard";
    const { L, k, t } = v;
    // linear: k x + t > k L + t (medium);  hard: −t < k x + t·? ... a double inequality whose lower bound is L
    // medium: (k + 1)x − t > x + kL − t  ⇔  x > L
    // hard:   kL + t < kx + t ≤ k·U + t with U ≥ hi, so L < x ≤ U
    const U = Math.ceil(hi[0] / hi[1]) + v.t;
    const linL = hard ? `${k * L + t} < ${joinTerms([[k, "x"], [t, ""]])} \\leq ${k * U + t}` : `${joinTerms([[k + 1, "x"], [-t, ""]])} > ${joinTerms([[1, "x"], [k * L - t, ""]])}`;
    const linValue = hard ? `${L} < x <= ${U}` : `x > ${L}`;
    // hard: the quadratic is given as x(px + B) op C, rearranged to quad op 0
    const quadGivenL = hard ? `${v.p === 1 ? "" : v.p}x^{2} ${OPS[v.op]} ${joinTerms([[-quad[1], "x"], [-quad[2], ""]])}` : quadL;
    const both = `${L} ${v.op === "<" ? "<" : "<"} x ${v.op === "<" ? "<" : "<="} ${text(hi)}`;
    return {
      stem: `Solve \\(${linL}\\) and solve \\(${quadGivenL}\\). Hence give the values of \\(x\\) that satisfy both inequalities.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "lin", label: "Working: the linear inequality solved", answer: ineq(linValue) },
            crit,
            { id: "quad", label: "Working: the quadratic inequality solved", answer: ineq(region.value), commonErrors: regionError },
            { id: "x", label: "Both:", answer: ineq(both) }
          ],
          rule: { kind: "final", final: "x", marks: 6, method: [{ box: "lin", marks: 1 }, { box: "crit", marks: 1 }, { box: "quad", marks: 2 }] },
          markScheme: [
            `B1 for \\(${ineqL(linValue)}\\)`,
            `M1 for the critical values \\(${latex(lo)}\\) and \\(${latex(hi)}\\)${hard ? " (after rearranging to \\(" + quadL + "\\))" : ""}`,
            `M1 for the inside region`,
            `A1 for \\(${ineqL(region.value)}\\)`,
            `M1 for combining the two (the overlap)`,
            `A1 for \\(${ineqL(both)}\\)`
          ],
          explanation: `Linear: ${hard ? `subtract ${t} and divide by ${k}` : "collect the \\(x\\) terms"}: \\(${ineqL(linValue)}\\). Quadratic: ${hard ? `rearrange to \\(${quadL}\\); ` : ""}the critical values are \\(${latex(lo)}\\) and \\(${latex(hi)}\\), and the quadratic is ${v.op === "<" ? "negative" : "not positive"} between them: \\(${ineqL(region.value)}\\). Both hold where the ranges overlap: \\(${ineqL(both)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EI4 · A rectangle's perimeter and area give two inequalities
// ---------------------------------------------------------------------------

/**
 * Sides x and kx + d (cm). Perimeter > P and area < A.
 * easy:   k = 1, the area's critical value an integer
 * medium: k = 2, a fractional critical value
 * hard:   k = 1, a surd critical value
 */
type EI4 = { k: number; d: number; top: number; den: number; P: number; A: number };

export const ei4: Pattern<EI4> = {
  pick(rng, difficulty) {
    const k = difficulty === "medium" ? 2 : 1;
    const d = rng.int(1, 9);
    // easy: the larger root is `top`; medium: top/2; hard: A picked directly
    const top = rng.int(3, 12);
    const den = difficulty === "medium" ? 2 : 1;
    const A = difficulty === "hard" ? rng.int(10, 90) : (top * (k * top + d * den)) / (den * den);
    return { k, d, top, den, P: rng.int(8, 60), A };
  },
  accept(v, difficulty) {
    if (!Number.isInteger(v.A) || v.A <= 0) return false;
    const hi = difficulty === "hard" ? (-v.d + Math.sqrt(v.d * v.d + 4 * v.A)) / 2 : v.top / v.den;
    if (difficulty === "hard") {
      const D = v.d * v.d + 4 * v.A;
      if (Number.isInteger(Math.sqrt(D)) || simplifyRoot(D).k > 5) return false;
    }
    if (difficulty === "medium" && v.top % 2 === 0) return false;
    const lo = (v.P - 2 * v.d) / (2 * (v.k + 1));
    return lo > 0 && lo < hi - 0.5;
  },
  build(v, difficulty): QuestionContent {
    const { k, d, P, A } = v;
    const sideL = `${k === 1 ? "" : k}x + ${d}`;
    const lo = Q(P - 2 * d, 2 * (k + 1));
    const quad = [k, d, -A];
    let hiText: string;
    let hiL: string;
    let critLo: ItemSpec;
    let critHi: ItemSpec;
    if (difficulty === "hard") {
      const D = d * d + 4 * A;
      const { k: sk, m } = simplifyRoot(D);
      const hi = quotient(-d, sk, m, 2);
      hiText = quotientExpr(hi);
      hiL = quotientLatex(hi);
      critHi = { type: "exact", value: hiText };
      critLo = { type: "exact", value: quotientExpr(quotient(-d, -sk, m, 2)) };
    } else {
      const hi = Q(v.top, v.den);
      hiText = text(hi);
      hiL = latex(hi);
      critHi = exact(hi);
      // k x² + d x − A = (den x − top)(… ) : the other root is −A / (k · hi)
      critLo = exact(Q(-A * v.den, k * v.top));
    }
    const value = `${text(lo)} < x < ${hiText}`;
    return {
      stem: `A rectangle is \\(x\\) cm wide and \\((${sideL})\\) cm long. Its perimeter is more than \\(${P}\\) cm and its area is less than \\(${A}\\) cm\\(^{2}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the set of possible values of \\(x\\)${difficulty === "hard" ? ", giving any surds exactly" : ""}.`,
          boxes: [
            { id: "per", label: "Working: the perimeter condition solved for \\(x\\)", answer: ineq(`x > ${text(lo)}`) },
            { id: "area", label: `Working: the critical values of \\(${polyL(quad)} < 0\\)`, answer: { type: "set", items: [critLo, critHi] } },
            {
              id: "x",
              label: "",
              answer: ineq(value),
              commonErrors: [{ match: ineq(`x > ${text(lo)}`), feedback: "The area condition also limits \\(x\\): combine both conditions." }]
            }
          ],
          rule: { kind: "final", final: "x", marks: 6, method: [{ box: "per", marks: 2 }, { box: "area", marks: 1 }] },
          markScheme: [
            `M1 for \\(2(x + ${sideL}) > ${P}\\)`,
            `A1 for \\(x > ${latex(lo)}\\)`,
            `M1 for \\(x(${sideL}) < ${A}\\), i.e. \\(${polyL(quad)} < 0\\)`,
            `M1 for the critical values (the positive one is \\(${hiL}\\))`,
            `M1 for the region between the critical values, with \\(x > 0\\)`,
            `A1 for \\(${latex(lo)} < x < ${hiL}\\)`
          ],
          explanation: `Perimeter: \\(2(x + ${sideL}) > ${P}\\), so \\(${2 * (k + 1)}x > ${P - 2 * d}\\) and \\(x > ${latex(lo)}\\). Area: \\(x(${sideL}) < ${A}\\), so \\(${polyL(quad)} < 0\\). ${difficulty === "hard" ? `By the formula the critical values are \\(\\frac{${-d} \\pm \\sqrt{${d * d + 4 * A}}}{2}\\)` : "Its critical values are one negative and one positive"}; the quadratic is negative between them, and \\(x\\) must be positive, so \\(0 < x < ${hiL}\\). Both conditions: \\(${latex(lo)} < x < ${hiL}\\).`
        }
      ]
    };
  }
};
