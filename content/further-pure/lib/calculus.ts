// Differentiation and integration (pattern catalogue:
// content/further-pure/analysis/patterns/differentiation-and-integration.md), and the term algebra
// the later calculus topics share: sums of c·xⁿ, c·sin ax, c·cos ax and c·e^{ax}.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, ExpressionSpec, NumberSpec } from "@/features/marking/types";
import type { Pattern } from "./logs";
import { add, div, eq, isZero, latex, mul, neg, Q, sub, text, value, type Q as Rat } from "./rational";

// ---------------------------------------------------------------------------
// Terms
// ---------------------------------------------------------------------------

export type PowTerm = { f: "pow"; c: Rat; n: Rat };
export type FnTerm = { f: "sin" | "cos" | "exp"; c: Rat; a: number };
export type Term = PowTerm | FnTerm;

export const pow = (c: Rat | number, n: Rat | number): Term => ({ f: "pow", c: typeof c === "number" ? Q(c) : c, n: typeof n === "number" ? Q(n) : n });
export const trig = (f: "sin" | "cos" | "exp", c: Rat | number, a: number): Term => ({ f, c: typeof c === "number" ? Q(c) : c, a });

/** Collect like terms and drop zeros. */
export function tidy(ts: Term[]): Term[] {
  const out: Term[] = [];
  for (const t of ts) {
    const same = out.find((o) => o.f === t.f && (o.f === "pow" && t.f === "pow" ? eq(o.n, t.n) : o.f !== "pow" && t.f !== "pow" && o.a === t.a));
    if (same) same.c = add(same.c, t.c);
    else out.push({ ...t });
  }
  return out.filter((t) => !isZero(t.c));
}

export function derivative(ts: Term[]): Term[] {
  return tidy(
    ts.map((t): Term => {
      if (t.f === "pow") return pow(mul(t.c, t.n), sub(t.n, Q(1)));
      if (t.f === "sin") return trig("cos", mul(t.c, Q(t.a)), t.a);
      if (t.f === "cos") return trig("sin", neg(mul(t.c, Q(t.a))), t.a);
      return trig("exp", mul(t.c, Q(t.a)), t.a);
    })
  );
}

/** An antiderivative (no constant). Not for x^{-1}. */
export function integral(ts: Term[]): Term[] {
  return tidy(
    ts.map((t): Term => {
      if (t.f === "pow") {
        if (eq(t.n, Q(-1))) throw new Error("can't integrate 1/x here");
        const n1 = add(t.n, Q(1));
        return pow(div(t.c, n1), n1);
      }
      if (t.f === "sin") return trig("cos", neg(div(t.c, Q(t.a))), t.a);
      if (t.f === "cos") return trig("sin", div(t.c, Q(t.a)), t.a);
      return trig("exp", div(t.c, Q(t.a)), t.a);
    })
  );
}

export function evaluate(ts: Term[], x: number): number {
  return ts.reduce((s, t) => {
    const c = value(t.c);
    if (t.f === "pow") return s + c * x ** value(t.n);
    if (t.f === "sin") return s + c * Math.sin(t.a * x);
    if (t.f === "cos") return s + c * Math.cos(t.a * x);
    return s + c * Math.exp(t.a * x);
  }, 0);
}

/** The value string the marking engine reads, e.g. "(3/2)*x^(1/2) + (-2)*sin(3*x)". */
export function exprText(ts: Term[], v = "x"): string {
  if (!ts.length) return "0";
  return ts
    .map((t) => {
      const c = `(${text(t.c)})`;
      if (t.f === "pow") return isZero(t.n) ? c : `${c}*${v}^(${text(t.n)})`;
      if (t.f === "exp") return `${c}*e^(${t.a}*${v})`;
      return `${c}*${t.f}(${t.a}*${v})`;
    })
    .join(" + ");
}

/** "x^{3}", "\sqrt{x}", "\frac{1}{x^{2}}"-style power of x with coefficient c, sign handled by the caller. */
function powBody(c: Rat, n: Rat, v: string, nice: boolean): string {
  const [p, q] = n;
  const coef = (r: Rat) => (r[0] === 1 && r[1] === 1 ? "" : latex(r));
  if (p === 0) return latex(c);
  if (nice && p < 0) {
    // c / x^k, c / √x
    const k: Rat = [-p, q];
    const den = q === 1 ? (k[0] === 1 ? v : `${v}^{${k[0]}}`) : q === 2 && k[0] === 1 ? `\\sqrt{${v}}` : `${v}^{${latex(k)}}`;
    return c[1] === 1 ? `\\frac{${c[0]}}{${den}}` : `\\frac{${c[0]}}{${c[1]}${den}}`;
  }
  if (nice && q === 2 && p === 1) return `${coef(c)}\\sqrt{${v}}`;
  const pw = q === 1 ? (p === 1 ? v : `${v}^{${p}}`) : `${v}^{${latex(n)}}`;
  return `${coef(c)}${pw}`;
}

/** LaTeX for a sum of terms. `nice` writes negative and half powers as fractions and roots (question style). */
export function termsL(ts: Term[], v = "x", nice = false): string {
  if (!ts.length) return "0";
  return ts
    .map((t, i) => {
      const negC = t.c[0] < 0;
      const c: Rat = [Math.abs(t.c[0]), t.c[1]];
      const coef = c[0] === 1 && c[1] === 1 ? "" : latex(c);
      let body: string;
      if (t.f === "pow") body = powBody(c, t.n, v, nice);
      else if (t.f === "exp") body = `${coef}\\mathrm{e}^{${t.a === 1 ? "" : t.a === -1 ? "-" : t.a}${v}}`;
      else body = `${coef}\\${t.f} ${t.a === 1 ? "" : t.a}${v}`;
      return `${i === 0 ? (negC ? "-" : "") : negC ? " - " : " + "}${body}`;
    })
    .join("");
}

export const expr = (ts: Term[], extra: Partial<ExpressionSpec> = {}): ExpressionSpec => ({ type: "expression", value: exprText(ts), variables: ["x"], ...extra });
export const exactSpec = (r: Rat): ExactSpec => ({ type: "exact", value: text(r), simplestFraction: true, decimalOk: true });
export const numSpec = (n: number): NumberSpec => ({ type: "number", value: n });
/** An exact constant written as an expression with no variables (e, π allowed). */
export const constant = (value: string): ExpressionSpec => ({ type: "expression", value, variables: [] });

const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
type Rng = { int(a: number, b: number): number; bool(): boolean; pick<T>(xs: T[]): T };

/** Simpson's rule, for checking exact definite integrals. */
export function simpson(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

// ---------------------------------------------------------------------------
// DI1 · Differentiate and integrate sums of terms
// ---------------------------------------------------------------------------

/**
 * easy:   three powers of x (negative and half powers, written as fractions and roots)
 * medium: a power with sin ax, cos ax or e^{ax}
 * hard:   differentiate, then an exact definite integral (e or π in the answer)
 */
type DI1 = { terms: Term[]; lim: "e" | "pi" | null; a: number };

const POWERS: Rat[] = [Q(3), Q(2), Q(4), Q(-1, 1), Q(-2), Q(1, 2), Q(-1, 2), Q(3, 2), Q(-3)];

function pickPowers(rng: Rng, k: number): Term[] {
  const ns: Rat[] = [];
  while (ns.length < k) {
    const n = rng.pick(POWERS);
    if (!ns.some((m) => eq(m, n))) ns.push(n);
  }
  return ns.sort((a, b) => value(b) - value(a)).map((n) => pow(rng.int(1, 6) * sign(rng), n));
}

export const di1: Pattern<DI1> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { terms: pickPowers(rng, 3), lim: null, a: 0 };
    const f = rng.pick(["sin", "cos", "exp"] as const);
    const a = rng.int(2, 5) * (f === "exp" ? sign(rng) : 1);
    if (difficulty === "medium") {
      const p = pickPowers(rng, 1)[0];
      return { terms: [pow(rng.int(1, 6) * sign(rng), rng.int(2, 4)), trig(f, rng.int(1, 9) * sign(rng), a), ...(rng.bool() ? [p] : [])], lim: null, a };
    }
    // hard: k e^{ax} + c xⁿ on [0, 1], or k cos ax + c x on [0, π/(2a)]
    if (rng.bool()) {
      const k = rng.int(1, 3);
      return { terms: [trig("exp", rng.int(1, 6) * k, k), pow(rng.int(1, 6) * sign(rng), rng.int(1, 3))], lim: "e", a: k };
    }
    return { terms: [trig(rng.bool() ? "cos" : "sin", rng.int(1, 6) * sign(rng), a), pow(rng.int(1, 4), 1)], lim: "pi", a };
  },
  accept(v) {
    if (v.terms.some((t) => t.f === "pow" && eq(t.n, Q(-1)))) return false;
    if (v.terms.some((t) => t.f === "pow" && isZero(t.n))) return false;
    return tidy(v.terms).length === v.terms.length;
  },
  build(v, difficulty): QuestionContent {
    const f = v.terms;
    const fL = termsL(f, "x", true);
    const d = derivative(f);
    const I = integral(f);
    const wrongCos = tidy(f.flatMap((t) => (t.f === "cos" ? [trig("sin", mul(t.c, Q(t.a)), t.a)] : derivative([t]))));
    const partA: QuestionContent["parts"][number] = {
      id: "a",
      label: "(a)",
      stem: "Find \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\).",
      boxes: [
        {
          id: "dy",
          label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)",
          answer: expr(d),
          commonErrors: f.some((t) => t.f === "cos") ? [{ match: expr(wrongCos), feedback: "The derivative of \\(\\cos ax\\) is \\(-a\\sin ax\\): check the sign." }] : []
        }
      ],
      rule: { kind: "all", marks: 2 },
      markScheme: [`B2 for \\(${termsL(d)}\\) (on the paper: M1 for one term right)`],
      explanation: `Differentiate term by term (${f.some((t) => t.f === "pow" && t.n[1] !== 1) || f.some((t) => t.f === "pow" && t.n[0] < 0) ? "write roots and fractions as powers of x first, " : ""}\\(\\frac{\\mathrm{d}}{\\mathrm{d}x}x^{n} = nx^{n-1}\\)${f.some((t) => t.f !== "pow") ? ", \\(\\frac{\\mathrm{d}}{\\mathrm{d}x}\\sin ax = a\\cos ax\\), \\(\\frac{\\mathrm{d}}{\\mathrm{d}x}\\cos ax = -a\\sin ax\\), \\(\\frac{\\mathrm{d}}{\\mathrm{d}x}\\mathrm{e}^{ax} = a\\mathrm{e}^{ax}\\)" : ""}): \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${termsL(d)}\\).`
    };
    if (difficulty !== "hard") {
      return {
        stem: `\\(y = ${fL}\\)`,
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: "Find \\(\\int y \\, \\mathrm{d}x\\).",
            boxes: [{ id: "iy", label: "", answer: expr(I, { plusConstant: true }) }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`B3 for \\(${termsL(I)} + c\\) (on the paper: M1 one term right, A1 all, B1 \\(+ c\\)); a missing \\(+ c\\) is marked wrong`],
            explanation: `Integrate term by term (\\(\\int x^{n}\\,\\mathrm{d}x = \\frac{x^{n+1}}{n+1}\\)${f.some((t) => t.f !== "pow") ? ", \\(\\int \\cos ax\\,\\mathrm{d}x = \\frac{1}{a}\\sin ax\\), \\(\\int \\sin ax\\,\\mathrm{d}x = -\\frac{1}{a}\\cos ax\\), \\(\\int \\mathrm{e}^{ax}\\,\\mathrm{d}x = \\frac{1}{a}\\mathrm{e}^{ax}\\)" : ""}) and add the constant: \\(${termsL(I)} + c\\).`
          }
        ]
      };
    }
    // hard: exact definite integral
    let hi: number;
    let hiL: string;
    let exactV: string;
    let exactL: string;
    if (v.lim === "e") {
      // terms: k e^{at} … but the limit is 1/v.a·… keep limits 0 and 1
      hi = 1;
      hiL = "1";
      const [e, p] = f as [FnTerm, PowTerm];
      const k = div(e.c, Q(e.a)); // k/a (e^{a} − 1)
      const pc = div(p.c, add(p.n, Q(1)));
      exactV = `(${text(k)})*(e^(${e.a}) - 1) + (${text(pc)})`;
      const ea = e.a === 1 ? "\\mathrm{e}" : `\\mathrm{e}^{${e.a}}`;
      const rest = sub(pc, k);
      exactL = `${latex(k) === "1" ? "" : latex(k) === "-1" ? "-" : latex(k)}${ea}${isZero(rest) ? "" : rest[0] < 0 ? ` - ${latex(neg(rest))}` : ` + ${latex(rest)}`}`;
    } else {
      const [t, p] = f as [FnTerm, PowTerm];
      hi = Math.PI / (2 * t.a);
      hiL = `\\frac{\\pi}{${2 * t.a}}`;
      // ∫ cos = c/a·sin(π/2) = c/a; ∫ sin = c/a(1 − cos(π/2)) = c/a; ∫ px = p/2 · π²/(4a²)
      const tc = div(t.c, Q(t.a));
      const pc = div(p.c, Q(8 * t.a * t.a));
      exactV = `(${text(tc)}) + (${text(pc)})*pi^2`;
      const piL = pc[0] === 1 ? `\\frac{\\pi^{2}}{${pc[1]}}` : `\\frac{${pc[0]}\\pi^{2}}{${pc[1]}}`;
      exactL = `${latex(tc)} + ${piL}`;
    }
    return {
      stem: `\\(y = ${fL}\\)`,
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem: `Find the exact value of \\(\\int_{0}^{${hiL}} y \\, \\mathrm{d}x\\).`,
          boxes: [
            { id: "work", label: "\\(\\int y\\,\\mathrm{d}x =\\)", answer: expr(I, { plusConstant: false }) },
            { id: "val", label: "Exact value:", answer: constant(exactV) }
          ],
          rule: { kind: "final", final: "val", marks: 4, method: [{ box: "work", marks: 2 }] },
          markScheme: [`M1 A1 for integrating: \\(${termsL(I)}\\)`, `M1 for substituting both limits and subtracting`, `A1 for \\(${exactL}\\) (any exact equivalent)`],
          explanation: `\\(\\int y\\,\\mathrm{d}x = ${termsL(I)}\\). Substitute \\(x = ${hiL}\\) and \\(x = 0\\) and subtract: \\(${exactL}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DI2 · Chain, product and quotient rules
// ---------------------------------------------------------------------------

/**
 * easy:   y = (ax + b)ⁿ or y = e^{ax + b}: dy/dx, then the gradient where x = x₀
 * medium: y = (px + q)e^{ax} → e^{ax}(Ax + B), or y = e^{ax}/x^k → e^{ax}(Ax + B)/x^{C}
 * hard:   y = e^{ax}cos bx → e^{ax}(A cos bx + B sin bx), or y = x√(ax + b) → (Mx + N)/(2√(ax + b))
 */
type DI2 = { kind: "chainPow" | "chainExp" | "product" | "quotient" | "expTrig" | "root"; a: number; b: number; n: Rat; p: number; q: number; trig: "sin" | "cos"; x0: number };

const lin = (a: number, b: number, v = "x") => `${a === 1 ? "" : a === -1 ? "-" : a}${v}${b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
const linT = (a: number, b: number) => `(${a}*x + (${b}))`;

export const di2: Pattern<DI2> = {
  pick(rng, difficulty) {
    const base = { a: rng.int(2, 5), b: rng.int(1, 7) * sign(rng), n: Q(1), p: rng.int(1, 5) * sign(rng), q: rng.int(1, 6) * sign(rng), trig: rng.pick(["sin", "cos"] as const), x0: rng.int(0, 2) };
    if (difficulty === "easy") return rng.bool() ? { ...base, kind: "chainPow", n: rng.pick([Q(3), Q(4), Q(5), Q(-2), Q(1, 2), Q(-1, 2), Q(3, 2)]) } : { ...base, kind: "chainExp", a: rng.int(2, 5) * sign(rng) };
    if (difficulty === "medium") return { ...base, kind: rng.bool() ? "product" : "quotient", a: rng.int(2, 5) * sign(rng), q: rng.int(1, 2) };
    return rng.bool() ? { ...base, kind: "expTrig", a: rng.int(1, 4) * sign(rng), b: rng.int(2, 5) } : { ...base, kind: "root" };
  },
  accept(v) {
    if (v.kind === "chainPow") {
      // the gradient point keeps ax + b positive for roots, and the value small
      const u = v.a * v.x0 + v.b;
      if (u <= 0 && v.n[1] !== 1) return false;
      if (u === 0) return false;
      const g = value(v.n) * v.a * Math.abs(u) ** (value(v.n) - 1);
      if (v.n[1] !== 1 && !Number.isInteger(Math.sqrt(u))) return false;
      return Math.abs(g) < 5000;
    }
    if (v.kind === "chainExp") return Math.abs(v.a * v.x0 + v.b) <= 3;
    if (v.kind === "product") return v.a * v.q + v.p !== 0;
    if (v.kind === "root") return v.b > 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      let yL: string;
      let dText: string;
      let dL: string;
      let gSpec: ExactSpec | ExpressionSpec;
      let gL: string;
      let wrong: string;
      const u = v.a * v.x0 + v.b;
      if (v.kind === "chainPow") {
        const n = v.n;
        const k = mul(n, Q(v.a));
        const n1 = sub(n, Q(1));
        yL = n[1] === 2 && n[0] === 1 ? `\\sqrt{${lin(v.a, v.b)}}` : `\\left(${lin(v.a, v.b)}\\right)^{${latex(n)}}`;
        dText = `(${text(k)})*${linT(v.a, v.b)}^(${text(n1)})`;
        wrong = `(${text(n)})*${linT(v.a, v.b)}^(${text(n1)})`;
        dL = `${latex(k)}\\left(${lin(v.a, v.b)}\\right)^{${latex(n1)}}`;
        // gradient: k·u^{n−1}, exact (u a perfect square when n is a half)
        const root = n[1] === 2 ? Math.round(Math.sqrt(u)) : u;
        const pw = n1[0];
        const g: Rat = pw >= 0 ? mul(k, Q(root ** pw)) : div(k, Q(root ** -pw));
        gSpec = exactSpec(g);
        gL = latex(g);
      } else {
        yL = `\\mathrm{e}^{${lin(v.a, v.b)}}`;
        dText = `${v.a}*e^(${v.a}*x + (${v.b}))`;
        wrong = `e^(${v.a}*x + (${v.b}))`;
        dL = `${v.a}\\mathrm{e}^{${lin(v.a, v.b)}}`;
        gSpec = constant(`${v.a}*e^(${u})`);
        gL = u === 0 ? `${v.a}` : u === 1 ? `${v.a}\\mathrm{e}` : `${v.a}\\mathrm{e}^{${u}}`;
      }
      return {
        stem: `\\(y = ${yL}\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\).",
            boxes: [{ id: "dy", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: { type: "expression", value: dText, variables: ["x"] }, commonErrors: [{ match: { type: "expression", value: wrong, variables: ["x"] }, feedback: `Chain rule: multiply by the derivative of the inside, \\(${v.a}\\).` }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for the chain rule (a multiple of the bracket to one power lower, or of the exponential)`, `A1 for \\(${dL}\\)`],
            explanation: `Chain rule: differentiate the outside, keep the inside, then multiply by the derivative of the inside (\\(${v.a}\\)): \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${dL}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Find the exact gradient of the curve at the point where \\(x = ${v.x0}\\).`,
            boxes: [{ id: "g", label: "", answer: gSpec }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1ft for \\(${gL}\\)`],
            explanation: `Substitute \\(x = ${v.x0}\\) into \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\): \\(${lin(v.a, v.b)} = ${u}\\), gradient \\(${gL}\\).`
          }
        ]
      };
    }
    // the given form, constants to find
    let yL: string;
    let dText: string;
    let formL: string;
    let consts: Array<{ id: string; name: string; value: number }>;
    let how: string;
    if (v.kind === "product") {
      yL = `(${lin(v.p, v.q)})\\mathrm{e}^{${v.a}x}`;
      const [A, B] = [v.a * v.p, v.a * v.q + v.p];
      dText = `e^(${v.a}*x)*(${A}*x + (${B}))`;
      formL = `\\mathrm{e}^{${v.a}x}(Ax + B)`;
      consts = [{ id: "ca", name: "A", value: A }, { id: "cb", name: "B", value: B }];
      how = `Product rule with \\(u = ${lin(v.p, v.q)}\\), \\(v = \\mathrm{e}^{${v.a}x}\\): \\(${v.p}\\mathrm{e}^{${v.a}x} + ${v.a}(${lin(v.p, v.q)})\\mathrm{e}^{${v.a}x} = \\mathrm{e}^{${v.a}x}(${lin(A, B)})\\).`;
    } else if (v.kind === "quotient") {
      const k = v.q;
      yL = `\\frac{\\mathrm{e}^{${v.a}x}}{${k === 1 ? "x" : `x^{${k}}`}}`;
      dText = `e^(${v.a}*x)*(${v.a}*x - ${k})/x^(${k + 1})`;
      formL = `\\frac{\\mathrm{e}^{${v.a}x}(Ax + B)}{x^{C}}`;
      consts = [{ id: "ca", name: "A", value: v.a }, { id: "cb", name: "B", value: -k }, { id: "cc", name: "C", value: k + 1 }];
      how = `Quotient rule: \\(\\frac{${v.a}\\mathrm{e}^{${v.a}x}\\cdot ${k === 1 ? "x" : `x^{${k}}`} - \\mathrm{e}^{${v.a}x}\\cdot ${k === 1 ? "1" : `${k}x`}}{x^{${2 * k}}} = \\frac{\\mathrm{e}^{${v.a}x}(${lin(v.a, -k)})}{x^{${k + 1}}}\\).`;
    } else if (v.kind === "expTrig") {
      const t = v.trig;
      const other = t === "cos" ? "sin" : "cos";
      yL = `\\mathrm{e}^{${v.a === 1 ? "" : v.a === -1 ? "-" : v.a}x}\\${t} ${v.b}x`;
      // d/dx e^{ax}cos bx = e^{ax}(a cos bx − b sin bx); e^{ax}sin bx → e^{ax}(a sin bx + b cos bx)
      const [A, B] = t === "cos" ? [v.a, -v.b] : [v.a, v.b];
      dText = `e^(${v.a}*x)*(${A}*${t}(${v.b}*x) + (${B})*${other}(${v.b}*x))`;
      formL = `\\mathrm{e}^{${v.a === 1 ? "" : v.a === -1 ? "-" : v.a}x}(A\\${t} ${v.b}x + B\\${other} ${v.b}x)`;
      consts = [{ id: "ca", name: "A", value: A }, { id: "cb", name: "B", value: B }];
      how = `Product rule: \\(${v.a}\\mathrm{e}^{${v.a}x}\\${t} ${v.b}x ${t === "cos" ? "-" : "+"} ${v.b}\\mathrm{e}^{${v.a}x}\\${other} ${v.b}x\\), so \\(A = ${A}\\), \\(B = ${B}\\).`;
    } else {
      yL = `x\\sqrt{${lin(v.a, v.b)}}`;
      dText = `(${3 * v.a}*x + ${2 * v.b})/(2*(${v.a}*x + ${v.b})^(1/2))`;
      formL = `\\frac{Mx + N}{2\\sqrt{${lin(v.a, v.b)}}}`;
      consts = [{ id: "ca", name: "M", value: 3 * v.a }, { id: "cb", name: "N", value: 2 * v.b }];
      how = `Product rule: \\(\\sqrt{${lin(v.a, v.b)}} + \\frac{${v.a}x}{2\\sqrt{${lin(v.a, v.b)}}} = \\frac{2(${lin(v.a, v.b)}) + ${v.a}x}{2\\sqrt{${lin(v.a, v.b)}}} = \\frac{${lin(3 * v.a, 2 * v.b)}}{2\\sqrt{${lin(v.a, v.b)}}}\\).`;
    }
    const names = consts.map((c) => `\\(${c.name}\\)`);
    return {
      stem: `\\(y = ${yL}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Show that \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\) can be written as \\(${formL}\\), and find the value${consts.length > 1 ? "s" : ""} of ${names.slice(0, -1).join(", ")}${consts.length > 1 ? " and " : ""}${names[names.length - 1]}.`,
          boxes: [
            { id: "work", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: { type: "expression", value: dText, variables: ["x"] } },
            ...consts.map((c) => ({ id: c.id, label: `\\(${c.name} =\\)`, answer: numSpec(c.value) }))
          ],
          rule: { kind: "final", final: consts.map((c) => c.id), marks: 4, method: [{ box: "work", marks: 2 }] },
          markScheme: [`M1 for the ${v.kind === "quotient" ? "quotient" : "product"} rule with the right structure`, "A1 for a correct derivative", `M1 for writing it in the given form`, `A1 for ${consts.map((c) => `\\(${c.name} = ${c.value}\\)`).join(", ")}`],
          explanation: how
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DI3 · y″ + My′ + Ny = 0
// ---------------------------------------------------------------------------

/**
 * easy:   y = p e^{ax} + q e^{−ax}: y″ + Ny = 0 (N = −a²)
 * medium: y = (px + q)e^{ax}: M = −2a, N = a²
 * hard:   y = e^{ax}cos bx (or sin): M = −2a, N = a² + b²
 */
type DI3 = { a: number; b: number; p: number; q: number; trig: "sin" | "cos" };

export const di3: Pattern<DI3> = {
  pick(rng) {
    return { a: rng.int(1, 4) * sign(rng), b: rng.int(2, 4), p: rng.int(1, 5) * sign(rng), q: rng.int(1, 5) * sign(rng), trig: rng.pick(["sin", "cos"] as const) };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    const { a, b, p, q } = v;
    const eaL = `\\mathrm{e}^{${a === 1 ? "" : a === -1 ? "-" : a}x}`;
    const ea = `e^(${a}*x)`;
    let yL: string;
    let d1: string;
    let d2: string;
    let d1L: string;
    let d2L: string;
    let M: number | null;
    let N: number;
    if (difficulty === "easy") {
      const k = Math.abs(a) + 1;
      yL = `${p === 1 ? "" : p === -1 ? "-" : p}\\mathrm{e}^{${k}x} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}\\mathrm{e}^{-${k}x}`;
      d1 = `${p * k}*e^(${k}*x) + (${-q * k})*e^(${-k}*x)`;
      d2 = `${p * k * k}*e^(${k}*x) + (${q * k * k})*e^(${-k}*x)`;
      d1L = `${p * k}\\mathrm{e}^{${k}x} ${-q * k < 0 ? "-" : "+"} ${Math.abs(q * k)}\\mathrm{e}^{-${k}x}`;
      d2L = `${p * k * k}\\mathrm{e}^{${k}x} ${q < 0 ? "-" : "+"} ${Math.abs(q * k * k)}\\mathrm{e}^{-${k}x}`;
      M = null;
      N = -k * k;
    } else if (difficulty === "medium") {
      yL = `(${lin(p, q)})${eaL}`;
      d1 = `${ea}*(${a * p}*x + (${a * q + p}))`;
      d2 = `${ea}*(${a * a * p}*x + (${a * a * q + 2 * a * p}))`;
      d1L = `${eaL}(${lin(a * p, a * q + p)})`;
      d2L = `${eaL}(${lin(a * a * p, a * a * q + 2 * a * p)})`;
      M = -2 * a;
      N = a * a;
    } else {
      const t = v.trig;
      const o = t === "cos" ? "sin" : "cos";
      const s = t === "cos" ? -1 : 1; // d/dx trig(bx) = s·b·other(bx)
      yL = `${eaL}\\${t} ${b}x`;
      // y' = e^{ax}(a t + s b o); y'' = e^{ax}((a² − b²) t + 2 s a b o)
      d1 = `${ea}*(${a}*${t}(${b}*x) + (${s * b})*${o}(${b}*x))`;
      d2 = `${ea}*(${a * a - b * b}*${t}(${b}*x) + (${2 * s * a * b})*${o}(${b}*x))`;
      const tl = (c: number, f: string, first: boolean) => `${first ? (c < 0 ? "-" : "") : c < 0 ? " - " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}\\${f} ${b}x`;
      d1L = `${eaL}(${tl(a, t, true)}${tl(s * b, o, false)})`;
      d2L = `${eaL}(${a * a - b * b === 0 ? tl(2 * s * a * b, o, true) : tl(a * a - b * b, t, true) + tl(2 * s * a * b, o, false)})`;
      M = -2 * a;
      N = a * a + b * b;
    }
    const relation = M === null ? "\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} + Ny = 0" : "\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} + M\\frac{\\mathrm{d}y}{\\mathrm{d}x} + Ny = 0";
    const constBoxes = [...(M === null ? [] : [{ id: "m", label: "\\(M =\\)", answer: numSpec(M) }]), { id: "n", label: "\\(N =\\)", answer: numSpec(N) }];
    return {
      stem: `\\(y = ${yL}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x}\\) and \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}}\\).",
          boxes: [
            { id: "d1", label: "\\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} =\\)", answer: { type: "expression", value: d1, variables: ["x"] } },
            { id: "d2", label: "\\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} =\\)", answer: { type: "expression", value: d2, variables: ["x"] } }
          ],
          rule: { kind: "each", marks: { d1: 2, d2: 2 } },
          markScheme: [`M1 A1 for \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${d1L}\\)`, `M1 A1 for \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${d2L}\\)`],
          explanation: `${difficulty === "easy" ? "Differentiate each exponential: \\(\\frac{\\mathrm{d}}{\\mathrm{d}x}\\mathrm{e}^{kx} = k\\mathrm{e}^{kx}\\)." : "Use the product rule, then again on the result."} \\(\\frac{\\mathrm{d}y}{\\mathrm{d}x} = ${d1L}\\), \\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${d2L}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Given that \\(${relation}\\) for all \\(x\\), find the value${M === null ? "" : "s"} of ${M === null ? "the constant \\(N\\)" : "the constants \\(M\\) and \\(N\\)"}.`,
          boxes: constBoxes,
          rule: { kind: "each", marks: Object.fromEntries(constBoxes.map((c) => [c.id, M === null ? 2 : 1])) },
          markScheme: [`M1 for substituting and comparing coefficients${M === null ? "" : ` (or two values of \\(x\\))`}`, M === null ? `A1 for \\(N = ${N}\\)` : `A1 for \\(M = ${M}\\), A1 for \\(N = ${N}\\) (on the paper: M1 is folded into these marks)`],
          explanation:
            M === null
              ? `\\(\\frac{\\mathrm{d}^{2}y}{\\mathrm{d}x^{2}} = ${-N}y\\), so \\(N = ${N}\\).`
              : `Substitute and compare coefficients ${difficulty === "medium" ? "of \\(x\\mathrm{e}^{ax}\\) and \\(\\mathrm{e}^{ax}\\)" : `of \\(\\mathrm{e}^{ax}\\cos ${b}x\\) and \\(\\mathrm{e}^{ax}\\sin ${b}x\\)`}: \\(M = ${M}\\), \\(N = ${N}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DI4 · f(x) from f′(x) and a point
// ---------------------------------------------------------------------------

/**
 * easy:   f′ quadratic
 * medium: f′ with a negative power of x
 * hard:   f′ with sin ax, cos ax or e^{ax}; the point at x = 0
 */
type DI4 = { f: Term[]; d: number; x0: number };

export const di4: Pattern<DI4> = {
  pick(rng, difficulty) {
    const d = rng.int(-9, 9);
    if (difficulty === "easy") return { f: [pow(rng.int(1, 3) * sign(rng), 3), pow(rng.int(-5, 5), 2), pow(rng.int(-9, 9), 1)], d, x0: rng.int(-2, 3) };
    if (difficulty === "medium") return { f: [pow(rng.int(1, 4) * sign(rng), 2), pow(rng.int(1, 8) * sign(rng), rng.pick([-1, -2])), pow(rng.int(-6, 6), 1)], d, x0: rng.pick([1, 2, -1, -2]) };
    const g = rng.pick(["sin", "cos", "exp"] as const);
    const a = rng.int(2, 4);
    return { f: [trig(g, rng.int(1, 4) * sign(rng), g === "exp" ? a * sign(rng) : a), pow(rng.int(1, 4) * sign(rng), 2), pow(rng.int(-5, 5), 1)], d, x0: 0 };
  },
  accept(v) {
    const fx = tidy(v.f);
    if (fx.length < 2) return false;
    const y0 = evaluate([...fx, pow(v.d, 0)], v.x0);
    return Number.isInteger(Math.round(y0 * 1e9) / 1e9) && Math.abs(y0) < 100 && v.d !== 0;
  },
  build(v): QuestionContent {
    const fx = tidy(v.f);
    const whole = tidy([...fx, pow(v.d, 0)]);
    const d = derivative(fx);
    const y0 = Math.round(evaluate(whole, v.x0));
    // the constant: d, unless a term contributes at x = 0 (cos, e)
    const naive = evaluate(fx, v.x0);
    const c = Math.round(y0 - naive);
    return {
      stem: `The curve \\(C\\) has gradient function \\(f'(x) = ${termsL(d, "x", true)}\\) and passes through the point \\((${v.x0}, ${y0})\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find \\(f(x)\\).",
          boxes: [
            { id: "work", label: "\\(\\int f'(x)\\,\\mathrm{d}x =\\)", answer: expr(fx, { plusConstant: true }) },
            { id: "f", label: "\\(f(x) =\\)", answer: expr(whole), commonErrors: [{ match: expr(fx), feedback: "Use the point to find the constant of integration." }] }
          ],
          rule: { kind: "final", final: "f", marks: 4, method: [{ box: "work", marks: 2 }] },
          markScheme: [`M1 A1 for integrating: \\(${termsL(fx)} + c\\)`, `M1 for substituting \\((${v.x0}, ${y0})\\) to find \\(c\\)`, `A1 for \\(f(x) = ${termsL(whole)}\\)`],
          explanation: `\\(f(x) = ${termsL(fx)} + c\\). At \\(x = ${v.x0}\\): \\(${Math.round(naive * 1e6) / 1e6} + c = ${y0}\\), so \\(c = ${c}\\) and \\(f(x) = ${termsL(whole)}\\).`
        }
      ]
    };
  }
};
