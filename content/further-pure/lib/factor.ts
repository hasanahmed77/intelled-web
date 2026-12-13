// Algebraic division, factor and remainder theorems (pattern catalogue:
// content/further-pure/analysis/patterns/factor-theorem.md), patterns FT1, FT2, FT3, FT5.
// FT4 (only one real root) is the same question as quadratics QD5, published there.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, ExpressionSpec } from "@/features/marking/types";
import { simplifyRoot } from "../../maths-b/lib/surds";
import { equation, joinTerms, num, type Pattern } from "./logs";
import { polyL, polyText } from "./quadratics";
import { latex, Q, text } from "./rational";
import { quotient, quotientExpr, quotientLatex } from "./surds";

/** A linear factor bx − a (b > 0), root a/b. */
type Lin = { b: number; a: number };

const linL = ({ b, a }: Lin) => `${b === 1 ? "" : b}x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`;
const rootQ = ({ b, a }: Lin) => Q(a, b);

/** Multiply polynomials (coefficients highest power first). */
export function polyMul(p: number[], q: number[]): number[] {
  const out = new Array(p.length + q.length - 1).fill(0);
  p.forEach((x, i) => q.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** p(t) for a rational t, exactly. */
export function evalAt(coeffs: number[], t: Q): Q {
  let acc: Q = [0, 1];
  for (const c of coeffs) acc = Q(acc[0] * t[0] + c * acc[1] * t[1], acc[1] * t[1]);
  return acc;
}

const linCoeffs = ({ b, a }: Lin) => [b, -a];
const factorised = (value: string): ExpressionSpec => ({ type: "expression", value, variables: ["x"], form: "factorised" });
const exact = (a: Q): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const nonZero = (cs: number[]) => cs.every((c) => c !== 0);
const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));
/** bx − a with no common factor. */
const primitive = ({ b, a }: Lin) => hcf(b, a) === 1;
/** "3/4*k - 5/2" as plain text for an equation spec. */
const kText = (coef: Q, rest: Q) => `${text(coef)}*k ${rest[0] < 0 ? "-" : "+"} ${text([Math.abs(rest[0]), rest[1]])}`;

/** "a + b k" as LaTeX, for an equation linear in k. */
const linearInK = (coef: Q, rest: Q) => {
  const k = coef[1] === 1 ? `${coef[0] === 1 ? "" : coef[0] === -1 ? "-" : coef[0]}k` : `${coef[0] < 0 ? "-" : ""}\\frac{${Math.abs(coef[0])}}{${coef[1]}}k`;
  return `${k} ${rest[0] < 0 ? "-" : "+"} ${latex([Math.abs(rest[0]), rest[1]])} = 0`;
};

// ---------------------------------------------------------------------------
// FT1 · Use the factor theorem to find an unknown coefficient
// ---------------------------------------------------------------------------

/**
 * f(x) = (bx − a)(px² + qx + r), one coefficient written as k.
 * easy:   b = 1, monic, k is the x or constant coefficient
 * medium: b = 2 or 3, a fractional root
 * hard:   k appears twice: x² coefficient k and constant n·k
 */
type FT1 = { lin: Lin; p: number; q: number; r: number; slot: 1 | 2 | 3; n: number };

function ft1Coeffs(v: FT1) {
  return polyMul(linCoeffs(v.lin), [v.p, v.q, v.r]);
}

export const ft1: Pattern<FT1> = {
  pick(rng, difficulty) {
    const b = difficulty === "easy" ? 1 : difficulty === "medium" ? rng.pick([2, 3]) : rng.pick([1, 2]);
    if (difficulty === "hard") {
      // the constant −a·r must be n times the x² coefficient bq − ap, which fixes r
      const lin = { b, a: rng.int(1, 4) * sign(rng) };
      const p = rng.int(1, 3);
      const q = rng.int(-7, 7);
      const n = rng.pick([-3, -2, 2, 3, 4]);
      return { lin, p, q, r: (-n * (b * q - lin.a * p)) / lin.a, slot: 1, n };
    }
    return {
      lin: { b, a: rng.int(1, 4) * sign(rng) },
      p: difficulty === "easy" ? 1 : rng.int(1, 3),
      q: rng.int(-7, 7),
      r: rng.int(1, 9) * sign(rng),
      slot: rng.pick([2, 3] as const),
      n: rng.pick([-3, -2, 2, 3, 4])
    };

  },
  accept(v, difficulty) {
    const c = ft1Coeffs(v);
    if (!nonZero(c) || !primitive(v.lin)) return false;
    if (difficulty === "medium" && Q(v.lin.a, v.lin.b)[1] === 1) return false;
    if (difficulty === "hard") {
      // the x² coefficient is k, the constant must be n·k
      return Number.isInteger(v.r) && c[3] === v.n * c[1] && Math.abs(c[1]) <= 15 && Math.abs(c[3]) <= 60;
    }
    return Math.abs(c[v.slot]) <= 60;
  },
  build(v, difficulty): QuestionContent {
    const c = ft1Coeffs(v);
    const t = rootQ(v.lin);
    const hard = difficulty === "hard";
    const k = c[hard ? 1 : v.slot];
    // f(t) = coef·k + rest = 0
    const known = c.map((x, i) => (hard ? (i === 1 || i === 3 ? 0 : x) : i === v.slot ? 0 : x));
    const rest = evalAt(known, t);
    const powers = [3, 2, 1, 0];
    const coef: Q = hard ? Q(t[0] ** 2 * t[1] + v.n * t[1] ** 3, t[1] ** 3) : Q(t[0] ** powers[v.slot], t[1] ** powers[v.slot]);
    const terms: Array<[number, string]> = [];
    const fParts = c.map((x, i) => {
      const xs = ["x^{3}", "x^{2}", "x", ""][i];
      if (hard && i === 1) return `+ k${xs}`;
      if (hard && i === 3) return `${v.n < 0 ? "-" : "+"} ${Math.abs(v.n)}k`;
      if (!hard && i === v.slot) return `+ k${xs}`;
      terms.push([x, xs]);
      return joinTerms([[x, xs]]).replace(/^(-?)/, (m) => (m === "-" ? "- " : "+ "));
    });
    const fL = fParts.join(" ").replace(/^\+ /, "");
    const tL = latex(t);
    const sub = `f\\left(${tL}\\right)`;
    const wrongRoot = Q(-t[0], t[1]);
    const wrongK = (() => {
      const r2 = evalAt(known, wrongRoot);
      const c2: Q = hard ? Q(wrongRoot[0] ** 2 * wrongRoot[1] + v.n * wrongRoot[1] ** 3, wrongRoot[1] ** 3) : Q(wrongRoot[0] ** powers[v.slot], wrongRoot[1] ** powers[v.slot]);
      return c2[0] === 0 ? null : Q(-r2[0] * c2[1], r2[1] * c2[0]);
    })();
    const kErrors = wrongK && !(wrongK[0] === k && wrongK[1] === 1) ? [{ match: exact(wrongK), feedback: `If \\((${linL(v.lin)})\\) is a factor, \\(f(x) = 0\\) when \\(${linL(v.lin)} = 0\\), so substitute \\(x = ${tL}\\), not \\(x = ${latex(wrongRoot)}\\).` }] : [];
    return {
      stem: `\\(f(x) = ${fL}\\), where \\(k\\) is a constant.\nGiven that \\((${linL(v.lin)})\\) is a factor of \\(f(x)\\),`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "use the factor theorem to find the value of \\(k\\).",
          boxes: [
            { id: "eq", label: `Working: \\(${sub} = 0\\) as an equation in \\(k\\)`, answer: equation(`${kText(coef, rest)} = 0`, ["k"]) },
            { id: "k", label: "\\(k =\\)", answer: num(k), commonErrors: kErrors }
          ],
          rule: { kind: "final", final: "k", marks: 3, method: [{ box: "eq", marks: 2 }] },
          markScheme: [`M1 for substituting \\(x = ${tL}\\) into \\(f(x)\\)`, `M1 for \\(${sub} = 0\\) simplified: \\(${linearInK(coef, rest)}\\)`, `A1 for \\(k = ${k}\\)`],
          explanation: `By the factor theorem, \\((${linL(v.lin)})\\) is a factor when \\(${sub} = 0\\). Substituting \\(x = ${tL}\\) and collecting terms: \\(${linearInK(coef, rest)}\\), so \\(k = ${k}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FT2 · Factorise fully and solve f(x) = 0
// ---------------------------------------------------------------------------

/**
 * easy:   (x − r1)(x − r2)(x − r3), factor (x − r1) given
 * medium: (bx − a)(x − r2)(x − r3) with b = 2 or 3, factor (x − r2) given
 * hard:   (x − r1)(x² + dx + e) with surd roots
 */
type FT2 = { lead: Lin; r2: number; r3: number; d: number; e: number };

export const ft2: Pattern<FT2> = {
  pick(rng, difficulty) {
    const b = difficulty === "medium" ? rng.pick([2, 3]) : 1;
    return { lead: { b, a: rng.int(1, 5) * sign(rng) }, r2: rng.int(1, 6) * sign(rng), r3: rng.int(0, 6) * sign(rng), d: rng.int(-6, 6), e: rng.int(-9, 9) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const D = v.d * v.d - 4 * v.e;
      if (D <= 0 || Number.isInteger(Math.sqrt(D)) || v.e === 0) return false;
      return nonZero(polyMul(linCoeffs(v.lead), [1, v.d, v.e]).slice(1)) && simplifyRoot(D).k <= 6;
    }
    const roots = [v.lead.a / v.lead.b, v.r2, v.r3];
    if (new Set(roots).size < 3) return false;
    if (difficulty === "medium" && Number.isInteger(roots[0])) return false;
    const c = polyMul(polyMul(linCoeffs(v.lead), [1, -v.r2]), [1, -v.r3]);
    return c[3] !== 0 && Math.max(...c.map(Math.abs)) <= 80;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const { lead, d, e } = v;
      const c = polyMul(linCoeffs(lead), [1, d, e]);
      const D = d * d - 4 * e;
      const { k, m } = simplifyRoot(D);
      const plus = quotient(-d, k, m, 2);
      const minus = quotient(-d, -k, m, 2);
      const quadL = polyL([1, d, e]);
      return {
        stem: `\\(f(x) = ${polyL(c)}\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Show that \\((${linL(lead)})\\) is a factor of \\(f(x)\\) and find the quadratic factor.`,
            boxes: [
              { id: "fa", label: `\\(f(${lead.a}) =\\)`, answer: num(0) },
              { id: "quad", label: `\\(f(x) = (${linL(lead)}) \\times\\)`, answer: { type: "expression", value: polyText([1, d, e]), variables: ["x"], form: "expanded" } }
            ],
            rule: { kind: "each", marks: { fa: 1, quad: 2 } },
            markScheme: [`B1 for \\(f(${lead.a}) = 0\\), so \\((${linL(lead)})\\) is a factor`, "M1 for dividing (or comparing coefficients)", `A1 for \\(${quadL}\\)`],
            explanation: `\\(f(${lead.a}) = ${polyL(c).replace(/x/g, `(${lead.a})`)} = 0\\), so \\((${linL(lead)})\\) is a factor. Dividing \\(f(x)\\) by \\((${linL(lead)})\\) gives \\(${quadL}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Hence solve \\(f(x) = 0\\), giving your answers in exact form.",
            boxes: [
              {
                id: "roots",
                label: "\\(x =\\)",
                answer: { type: "set", items: [num(lead.a), { type: "exact", value: quotientExpr(plus) }, { type: "exact", value: quotientExpr(minus) }] }
              }
            ],
            rule: { kind: "all", marks: 3 },
            markScheme: [`B1 for \\(x = ${lead.a}\\)`, `M1 for the quadratic formula on \\(${quadL} = 0\\)`, `A1 for \\(x = ${quotientLatex(plus)}\\) and \\(x = ${quotientLatex(minus)}\\)`],
            explanation: `One root is \\(x = ${lead.a}\\). For \\(${quadL} = 0\\), \\(x = \\frac{${-d} \\pm \\sqrt{${D}}}{2}\\), and \\(\\sqrt{${D}} = ${k === 1 ? "" : k}\\sqrt{${m}}\\). So \\(x = ${lead.a}\\), \\(x = ${quotientLatex(plus)}\\) or \\(x = ${quotientLatex(minus)}\\).`
          }
        ]
      };
    }
    const { lead, r2, r3 } = v;
    const given: Lin = difficulty === "medium" ? { b: 1, a: r2 } : lead;
    const c = polyMul(polyMul(linCoeffs(lead), [1, -r2]), [1, -r3]);
    const fac = (l: Lin) => `(${l.b === 1 ? "" : l.b}x ${l.a < 0 ? "+" : "-"} ${Math.abs(l.a)})`;
    const all = [lead, { b: 1, a: r2 }, { b: 1, a: r3 }].map((l) => (l.a === 0 ? `${l.b === 1 ? "" : l.b}x` : fac(l)));
    const value = all.join("");
    const others = [lead, { b: 1, a: r2 }, { b: 1, a: r3 }].filter((l) => !(l.b === given.b && l.a === given.a));
    const quad = polyMul(linCoeffs(others[0]), linCoeffs(others[1]));
    const roots = [Q(lead.a, lead.b), Q(r2), Q(r3)];
    return {
      stem: `\\(f(x) = ${polyL(c)}\\)\nGiven that \\(${fac(given)}\\) is a factor of \\(f(x)\\),`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "factorise \\(f(x)\\) completely.",
          boxes: [
            { id: "quad", label: `Working: \\(f(x) = ${fac(given)} \\times\\)`, answer: { type: "expression", value: polyText(quad), variables: ["x"], form: "expanded" } },
            { id: "fact", label: "\\(f(x) =\\)", answer: factorised(value) }
          ],
          rule: { kind: "final", final: "fact", marks: 3, method: [{ box: "quad", marks: 2 }] },
          markScheme: [`M1 for dividing by \\(${fac(given)}\\) (or comparing coefficients)`, `A1 for the quadratic factor \\(${polyL(quad)}\\)`, `A1 for \\(${all.join("")}\\)`],
          explanation: `Divide \\(f(x)\\) by \\(${fac(given)}\\): the quotient is \\(${polyL(quad)}\\), which factorises as \\(${others.map((l) => (l.a === 0 ? "x" : fac(l))).join("")}\\). So \\(f(x) = ${all.join("")}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Hence solve \\(f(x) = 0\\).",
          boxes: [{ id: "roots", label: "\\(x =\\)", answer: { type: "set", items: roots.map(exact) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(x = ${roots.map(latex).join(", ")}\\)`],
          explanation: `Each factor gives a root: \\(x = ${roots.map(latex).join("\\), \\(x = ")}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FT3 · Conditions from factors and remainders give the unknowns
// ---------------------------------------------------------------------------

/**
 * f(x) = m x³ + p x² + q x + c.
 * easy:   p unknown; the remainder on dividing by (x − w) is R
 * medium: p and q unknown; (x − a) is a factor and the remainder on dividing by (x − w) is R
 * hard:   p and q unknown; (x − a) is a factor and the remainder on dividing f′(x) by (x − w) is R
 */
type FT3 = { m: number; p: number; q: number; c: number; a: number; w: number };

const divisorL = (w: number) => `x ${w < 0 ? "+" : "-"} ${Math.abs(w)}`;

export const ft3: Pattern<FT3> = {
  pick(rng, difficulty) {
    return { m: difficulty === "easy" ? 1 : rng.int(1, 3), p: rng.int(1, 9) * sign(rng), q: rng.int(1, 12) * sign(rng), c: rng.int(-20, 20), a: rng.int(1, 3) * sign(rng), w: rng.int(1, 3) * sign(rng) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.c !== 0 && v.m * v.w ** 2 + v.q !== 0;
    if (v.a === v.w) return false;
    // (x − a) is a factor: c is fixed by p and q
    const c = -(v.m * v.a ** 3 + v.p * v.a ** 2 + v.q * v.a);
    if (c === 0 || Math.abs(c) > 60) return false;
    if (difficulty === "hard") return v.a !== 2 * v.w;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { m, p, q, a, w } = v;
    if (difficulty === "easy") {
      const { c } = v;
      const R = m * w ** 3 + p * w ** 2 + q * w + c;
      const fL = `${m === 1 ? "" : m}x^{3} + px^{2} ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}x ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
      const known = m * w ** 3 + q * w + c;
      return {
        stem: `\\(f(x) = ${fL}\\), with \\(p\\) constant.\nDividing \\(f(x)\\) by \\((${divisorL(w)})\\) leaves a remainder of \\(${R}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(p\\).",
            boxes: [
              { id: "eq", label: `Working: \\(f(${w}) = ${R}\\) as an equation in \\(p\\)`, answer: equation(`${joinTerms([[w * w, "p"], [known, ""]])} = ${R}`, ["p"]) },
              { id: "p", label: "\\(p =\\)", answer: num(p), commonErrors: [{ match: num((R - (m * -(w ** 3) - q * w + c)) / (w * w)), feedback: `Dividing by \\((${divisorL(w)})\\) gives remainder \\(f(${w})\\), not \\(f(${-w})\\).` }] }
            ],
            rule: { kind: "final", final: "p", marks: 3, method: [{ box: "eq", marks: 2 }] },
            markScheme: [`M1 for \\(f(${w}) = ${R}\\)`, `M1 for \\(${w * w}p ${known < 0 ? "-" : "+"} ${Math.abs(known)} = ${R}\\)`, `A1 for \\(p = ${p}\\)`],
            explanation: `By the remainder theorem the remainder is \\(f(${w})\\): \\(${m === 1 ? "" : `${m} \\times `}(${w})^{3} + p(${w})^{2} ${q < 0 ? "-" : "+"} ${Math.abs(q)}(${w}) ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${R}\\), so \\(${w * w}p ${known < 0 ? "-" : "+"} ${Math.abs(known)} = ${R}\\) and \\(p = ${p}\\).`
          }
        ]
      };
    }
    const c = -(m * a ** 3 + p * a ** 2 + q * a);
    const hard = difficulty === "hard";
    // condition 1: a²p + aq = −(m a³ + c)
    const r1 = -(m * a ** 3 + c);
    // condition 2: f(w) = R  →  w²p + wq = R − m w³ − c;  f′(w) = R  →  2w p + q = R − 3m w²
    const R = hard ? 3 * m * w * w + 2 * p * w + q : m * w ** 3 + p * w * w + q * w + c;
    const eq1L = joinTerms([[a * a, "p"], [a, "q"]]) + ` = ${r1}`;
    const eq2L = (hard ? joinTerms([[2 * w, "p"], [1, "q"]]) + ` = ${R - 3 * m * w * w}` : joinTerms([[w * w, "p"], [w, "q"]]) + ` = ${R - m * w ** 3 - c}`);
    const fL = `${m === 1 ? "" : m}x^{3} + px^{2} + qx ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
    const cond2 = `Dividing \\(${hard ? "f'(x)" : "f(x)"}\\) by \\((${divisorL(w)})\\) leaves a remainder of \\(${R}\\).`;
    return {
      stem: `\\(f(x) = ${fL}\\), with \\(p\\) and \\(q\\) constant.\n\\(f(x)\\) has \\((${divisorL(a)})\\) as a factor. ${cond2}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Work out \\(p\\) and \\(q\\).",
          boxes: [
            { id: "eq1", label: "Working: the equation from the factor", answer: equation(eq1L, ["p", "q"]) },
            { id: "eq2", label: "Working: the equation from the remainder", answer: equation(eq2L, ["p", "q"]) },
            { id: "p", label: "\\(p =\\)", answer: num(p) },
            { id: "q", label: "\\(q =\\)", answer: num(q) }
          ],
          rule: { kind: "final", final: ["p", "q"], marks: hard ? 7 : 6, method: [{ box: "eq1", marks: 2 }, { box: "eq2", marks: hard ? 3 : 2 }] },
          markScheme: [
            `M1 for \\(f(${a}) = 0\\)`,
            `A1 for \\(${eq1L}\\)`,
            ...(hard ? [`M1 for \\(f'(x) = ${m * 3}x^{2} + 2px + q\\)`] : []),
            hard ? `M1 for \\(f'(${w}) = ${R}\\)` : `M1 for \\(f(${w}) = ${R}\\)`,
            `A1 for \\(${eq2L}\\)`,
            `A1 for \\(p = ${p}\\) and \\(q = ${q}\\) (solving the two equations)`
          ],
          explanation: `Factor theorem: \\(f(${a}) = 0\\) gives \\(${eq1L}\\). ${hard ? `\\(f'(x) = ${3 * m}x^{2} + 2px + q\\), and the remainder theorem gives \\(f'(${w}) = ${R}\\)` : `Remainder theorem: \\(f(${w}) = ${R}\\)`}, so \\(${eq2L}\\). Solving these simultaneously: \\(p = ${p}\\), \\(q = ${q}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FT5 · A quadratic factor of a cubic
// ---------------------------------------------------------------------------

/**
 * g(x) = (b1x − a1)(x − a2), f(x) = g(x)(b3x − a3).
 * easy: g monic. medium: g non-monic. hard: then solve f(x) = 0.
 */
type FT5 = { l1: Lin; a2: number; l3: Lin };

export const ft5: Pattern<FT5> = {
  pick(rng, difficulty) {
    return { l1: { b: difficulty === "easy" ? 1 : rng.pick([2, 3]), a: rng.int(1, 5) * sign(rng) }, a2: rng.int(1, 6) * sign(rng), l3: { b: difficulty === "hard" ? rng.pick([2, 3]) : rng.pick([1, 2]), a: rng.int(1, 5) * sign(rng) } };
  },
  accept(v) {
    const roots = [v.l1.a / v.l1.b, v.a2, v.l3.a / v.l3.b];
    if (new Set(roots).size < 3) return false;
    if (!primitive(v.l1) || !primitive(v.l3)) return false;
    const g = polyMul(linCoeffs(v.l1), [1, -v.a2]);
    const f = polyMul(g, linCoeffs(v.l3));
    return nonZero(g) && nonZero(f) && Math.max(...f.map(Math.abs)) <= 120;
  },
  build(v, difficulty): QuestionContent {
    const { l1, a2, l3 } = v;
    const g = polyMul(linCoeffs(l1), [1, -a2]);
    const f = polyMul(g, linCoeffs(l3));
    const gFact = `(${linL(l1)})(${linL({ b: 1, a: a2 })})`;
    const hard = difficulty === "hard";
    const roots = [rootQ(l1), Q(a2), rootQ(l3)];
    return {
      stem: `\\(g(x) = ${polyL(g)}\\) and \\(f(x) = ${polyL(f)}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Factorise \\(g(x)\\).",
          boxes: [{ id: "g", label: "\\(g(x) =\\)", answer: factorised(gFact) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(${gFact}\\)`],
          explanation: `\\(${polyL(g)} = ${gFact}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Show that \\(g(x)\\) is a factor of \\(f(x)\\) and find the other factor.",
          boxes: [
            { id: "f1", label: `\\(f\\left(${latex(rootQ(l1))}\\right) =\\)`, answer: num(0) },
            { id: "f2", label: `\\(f(${a2}) =\\)`, answer: num(0) },
            { id: "other", label: "Other factor:", answer: { type: "expression", value: polyText(linCoeffs(l3)), variables: ["x"], form: "expanded" } }
          ],
          rule: { kind: "each", marks: { f1: 1, f2: 1, other: 1 } },
          markScheme: [`M1 for \\(f\\left(${latex(rootQ(l1))}\\right) = 0\\)`, `M1 for \\(f(${a2}) = 0\\): both linear factors of \\(g(x)\\) divide \\(f(x)\\)`, `A1 for the other factor \\(${linL(l3)}\\)`],
          explanation: `Both factors of \\(g(x)\\) are factors of \\(f(x)\\): \\(f\\left(${latex(rootQ(l1))}\\right) = 0\\) and \\(f(${a2}) = 0\\). So \\(g(x)\\) divides \\(f(x)\\). Comparing the \\(x^{3}\\) terms and the constants, \\(f(x) = (${polyL(g)})(${linL(l3)})\\).`
        },
        ...(hard
          ? [
              {
                id: "c",
                label: "(c)",
                stem: "Hence solve \\(f(x) = 0\\).",
                boxes: [{ id: "roots", label: "\\(x =\\)", answer: { type: "set" as const, items: roots.map(exact) } }],
                rule: { kind: "all" as const, marks: 1 },
                markScheme: [`B1 for \\(x = ${roots.map(latex).join(", ")}\\)`],
                explanation: `\\(f(x) = ${gFact}(${linL(l3)})\\), so \\(x = ${roots.map(latex).join("\\), \\(x = ")}\\).`
              }
            ]
          : [])
      ]
    };
  }
};
