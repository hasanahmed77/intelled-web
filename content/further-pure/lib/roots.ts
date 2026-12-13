// Roots of quadratic equations (pattern catalogue: content/further-pure/analysis/patterns/roots-of-quadratics.md),
// patterns RQ1–RQ3 (RQ4's identities are the method in RQ1). Shared by Paper 1 and Paper 2.
import type { QuestionContent } from "@/features/content/template";
import type { EquationSpec, ExactSpec } from "@/features/marking/types";
import { simplifyRoot } from "../../maths-b/lib/surds";
import { equation, joinTerms, type Pattern } from "./logs";
import { polyL, polyText } from "./quadratics";
import { add, div, eq, integerQuadratic, isZero, latex, mul, neg, pow, Q, sub, text } from "./rational";

const fracSpec = (a: Q): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });

/** ax² + bx + c = 0 with real, distinct roots α and β. */
type Quad = { a: number; b: number; c: number };

const sumOf = (v: Quad) => Q(-v.b, v.a);
const productOf = (v: Quad) => Q(v.c, v.a);
const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));
/** Real, distinct roots and no common factor in the coefficients. */
const realDistinct = (v: Quad) => v.b * v.b - 4 * v.a * v.c > 0 && hcf(hcf(v.a, v.b), v.c) === 1;

function pickQuad(rng: { int(a: number, b: number): number; bool(): boolean }, maxA: number): Quad {
  const sign = () => (rng.bool() ? 1 : -1);
  return { a: rng.int(1, maxA), b: rng.int(1, 12) * sign(), c: rng.int(1, 12) * sign() };
}

const givenL = (v: Quad) => `The roots of the equation \\(${polyL([v.a, v.b, v.c])} = 0\\) are \\(\\alpha\\) and \\(\\beta\\).`;

const sumBox = (v: Quad) => ({
  id: "sum",
  label: "\\(\\alpha + \\beta =\\)",
  answer: fracSpec(sumOf(v)),
  commonErrors: v.b !== 0 ? [{ match: fracSpec(neg(sumOf(v))), feedback: "\\(\\alpha + \\beta = -\\frac{b}{a}\\): watch the minus sign." }] : []
});
const productBox = (v: Quad) => ({ id: "prod", label: "\\(\\alpha\\beta =\\)", answer: fracSpec(productOf(v)) });

// ---------------------------------------------------------------------------
// RQ1 · The value of an expression in α and β, without solving
// ---------------------------------------------------------------------------

type ExprKind = "squares" | "reciprocals" | "cubes" | "difference" | "fourth" | "quotients";
type RQ1 = Quad & { kind: ExprKind };

const EXPRESSIONS: Record<ExprKind, { latex: string; identity: string; value(S: Q, P: Q): Q | null }> = {
  squares: { latex: "\\alpha^{2} + \\beta^{2}", identity: "(\\alpha + \\beta)^{2} - 2\\alpha\\beta", value: (S, P) => sub(pow(S, 2), mul(Q(2), P)) },
  reciprocals: { latex: "\\frac{1}{\\alpha} + \\frac{1}{\\beta}", identity: "\\frac{\\alpha + \\beta}{\\alpha\\beta}", value: (S, P) => div(S, P) },
  cubes: { latex: "\\alpha^{3} + \\beta^{3}", identity: "(\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)", value: (S, P) => sub(pow(S, 3), mul(Q(3), mul(P, S))) },
  difference: { latex: "\\alpha - \\beta", identity: "\\sqrt{(\\alpha + \\beta)^{2} - 4\\alpha\\beta}", value: () => null },
  fourth: { latex: "\\alpha^{4} + \\beta^{4}", identity: "(\\alpha^{2} + \\beta^{2})^{2} - 2\\alpha^{2}\\beta^{2}", value: (S, P) => sub(pow(sub(pow(S, 2), mul(Q(2), P)), 2), mul(Q(2), pow(P, 2))) },
  quotients: { latex: "\\frac{\\alpha^{2}}{\\beta} + \\frac{\\beta^{2}}{\\alpha}", identity: "\\frac{\\alpha^{3} + \\beta^{3}}{\\alpha\\beta}", value: (S, P) => div(sub(pow(S, 3), mul(Q(3), mul(P, S))), P) }
};

/** α − β (α > β) = √(b² − 4ac)/a, simplified: [k, m, a] meaning k√m / a. */
function difference(v: Quad): { k: number; m: number; d: number } {
  const { k, m } = simplifyRoot(v.b * v.b - 4 * v.a * v.c);
  return { k, m, d: v.a };
}

export const rq1: Pattern<RQ1> = {
  pick(rng, difficulty) {
    const kinds: ExprKind[] = difficulty === "easy" ? ["squares", "reciprocals"] : difficulty === "medium" ? ["cubes", "difference"] : ["fourth", "quotients"];
    return { ...pickQuad(rng, difficulty === "easy" ? 3 : 5), kind: rng.pick(kinds) };
  },
  accept(v) {
    if (!realDistinct(v) || v.b === 0) return false;
    if (v.kind === "difference") {
      const { k, m, d } = difference(v);
      return m > 1 && k % d !== 0 && simplifyRoot(v.b * v.b - 4 * v.a * v.c).k <= 12;
    }
    const val = EXPRESSIONS[v.kind].value(sumOf(v), productOf(v)) as Q;
    return val[1] <= 81 && Math.abs(val[0]) <= 5000;
  },
  build(v): QuestionContent {
    const S = sumOf(v);
    const P = productOf(v);
    const e = EXPRESSIONS[v.kind];
    let answer: ExactSpec;
    let answerL: string;
    let working: string;
    if (v.kind === "difference") {
      const { k, m, d } = difference(v);
      const g = Q(k, d);
      const top = `${g[0] === 1 ? "" : g[0]}√${m}`;
      answer = { type: "exact", value: g[1] === 1 ? top : `(${top})/${g[1]}`, simplestSurd: true };
      answerL = g[1] === 1 ? `${g[0] === 1 ? "" : g[0]}\\sqrt{${m}}` : `\\frac{${g[0] === 1 ? "" : g[0]}\\sqrt{${m}}}{${g[1]}}`;
      const sq = sub(pow(S, 2), mul(Q(4), P));
      working = `\\((\\alpha - \\beta)^{2} = (\\alpha + \\beta)^{2} - 4\\alpha\\beta = ${latex(pow(S, 2))} - ${latex(mul(Q(4), P))} = ${latex(sq)}\\). As \\(\\alpha > \\beta\\), take the positive root: \\(\\alpha - \\beta = \\sqrt{${latex(sq)}} = ${answerL}\\).`;
    } else {
      const val = e.value(S, P) as Q;
      answer = fracSpec(val);
      answerL = latex(val);
      working = `Use \\(${e.latex} = ${e.identity}\\) with \\(\\alpha + \\beta = ${latex(S)}\\) and \\(\\alpha\\beta = ${latex(P)}\\): the value is \\(${answerL}\\).`;
    }
    const wrongSquares = add(pow(S, 2), mul(Q(2), P));
    const errors = v.kind === "squares" ? [{ match: fracSpec(wrongSquares), feedback: "\\(\\alpha^{2} + \\beta^{2} = (\\alpha + \\beta)^{2} - 2\\alpha\\beta\\): subtract \\(2\\alpha\\beta\\), don't add it." }] : [];
    return {
      stem: givenL(v),
      parts: [
        {
          id: "a",
          label: "",
          stem: `Without solving the equation, find the exact value of \\(${e.latex}\\)${v.kind === "difference" ? ", given that \\(\\alpha > \\beta\\)" : ""}.`,
          boxes: [sumBox(v), productBox(v), { id: "value", label: `\\(${e.latex} =\\)`, answer, commonErrors: errors }],
          rule: { kind: "each", marks: { sum: 1, prod: 1, value: 2 } },
          markScheme: [
            `B1 for \\(\\alpha + \\beta = ${latex(S)}\\)`,
            `B1 for \\(\\alpha\\beta = ${latex(P)}\\)`,
            `M1 for using \\(${e.latex} = ${e.identity}\\)`,
            `A1 for \\(${answerL}\\) (any equal exact value)`
          ],
          explanation: `For \\(ax^{2} + bx + c = 0\\), \\(\\alpha + \\beta = -\\frac{b}{a} = ${latex(S)}\\) and \\(\\alpha\\beta = \\frac{c}{a} = ${latex(P)}\\). ${working}`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RQ2 · A quadratic equation with integer coefficients and new roots
// ---------------------------------------------------------------------------

type RootsKind = "scale" | "shift" | "reciprocal" | "square" | "overSquare" | "plusReciprocal";
type RQ2 = Quad & { kind: RootsKind; m: number };

const NEW_ROOTS: Record<RootsKind, { roots(m: number): [string, string]; sum(S: Q, P: Q, m: number): Q; product(S: Q, P: Q, m: number): Q; how(m: number): string }> = {
  scale: {
    roots: (m) => [`${m}\\alpha`, `${m}\\beta`],
    sum: (S, _P, m) => mul(Q(m), S),
    product: (_S, P, m) => mul(Q(m * m), P),
    how: (m) => `sum \\(= ${m}(\\alpha + \\beta)\\), product \\(= ${m * m}\\alpha\\beta\\)`
  },
  shift: {
    roots: (m) => [`\\alpha ${m < 0 ? "-" : "+"} ${Math.abs(m)}`, `\\beta ${m < 0 ? "-" : "+"} ${Math.abs(m)}`],
    sum: (S, _P, m) => add(S, Q(2 * m)),
    product: (S, P, m) => add(add(P, mul(Q(m), S)), Q(m * m)),
    how: (m) => `sum \\(= (\\alpha + \\beta) ${m < 0 ? "-" : "+"} ${Math.abs(2 * m)}\\), product \\(= \\alpha\\beta ${m < 0 ? "-" : "+"} ${Math.abs(m)}(\\alpha + \\beta) + ${m * m}\\)`
  },
  reciprocal: {
    roots: () => ["\\frac{1}{\\alpha}", "\\frac{1}{\\beta}"],
    sum: (S, P) => div(S, P),
    product: (_S, P) => div(Q(1), P),
    how: () => "sum \\(= \\frac{\\alpha + \\beta}{\\alpha\\beta}\\), product \\(= \\frac{1}{\\alpha\\beta}\\)"
  },
  square: {
    roots: () => ["\\alpha^{2}", "\\beta^{2}"],
    sum: (S, P) => sub(pow(S, 2), mul(Q(2), P)),
    product: (_S, P) => pow(P, 2),
    how: () => "sum \\(= (\\alpha + \\beta)^{2} - 2\\alpha\\beta\\), product \\(= (\\alpha\\beta)^{2}\\)"
  },
  overSquare: {
    roots: () => ["\\frac{\\alpha}{\\beta^{2}}", "\\frac{\\beta}{\\alpha^{2}}"],
    sum: (S, P) => div(sub(pow(S, 3), mul(Q(3), mul(P, S))), pow(P, 2)),
    product: (_S, P) => div(Q(1), P),
    how: () => "sum \\(= \\frac{\\alpha^{3} + \\beta^{3}}{(\\alpha\\beta)^{2}}\\) with \\(\\alpha^{3} + \\beta^{3} = (\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)\\), product \\(= \\frac{1}{\\alpha\\beta}\\)"
  },
  plusReciprocal: {
    roots: () => ["\\alpha + \\frac{1}{\\beta}", "\\beta + \\frac{1}{\\alpha}"],
    sum: (S, P) => add(S, div(S, P)),
    product: (_S, P) => add(add(P, Q(2)), div(Q(1), P)),
    how: () => "sum \\(= (\\alpha + \\beta) + \\frac{\\alpha + \\beta}{\\alpha\\beta}\\), product \\(= \\alpha\\beta + 2 + \\frac{1}{\\alpha\\beta}\\)"
  }
};

export const rq2: Pattern<RQ2> = {
  pick(rng, difficulty) {
    const kinds: RootsKind[] = difficulty === "easy" ? ["scale", "shift"] : difficulty === "medium" ? ["reciprocal", "square"] : ["overSquare", "plusReciprocal"];
    const kind = rng.pick(kinds);
    return { ...pickQuad(rng, 4), kind, m: kind === "scale" ? rng.int(2, 4) : rng.pick([-3, -2, -1, 1, 2, 3]) };
  },
  accept(v) {
    if (!realDistinct(v) || v.b === 0) return false;
    const S = sumOf(v);
    const P = productOf(v);
    const r = NEW_ROOTS[v.kind];
    const [a, b, c] = integerQuadratic(r.sum(S, P, v.m), r.product(S, P, v.m));
    return b !== 0 && c !== 0 && Math.max(a, Math.abs(b), Math.abs(c)) <= 400 && !(a === v.a && b === v.b && c === v.c);
  },
  build(v): QuestionContent {
    const S = sumOf(v);
    const P = productOf(v);
    const r = NEW_ROOTS[v.kind];
    const [r1, r2] = r.roots(v.m);
    const newS = r.sum(S, P, v.m);
    const newP = r.product(S, P, v.m);
    const [a, b, c] = integerQuadratic(newS, newP);
    const eqL = `${polyL([a, b, c])} = 0`;
    const spec: EquationSpec = { ...equation(`${polyText([a, b, c])} = 0`, ["x"]), integerCoefficients: true };
    const flipped: EquationSpec = { ...equation(`${polyText([a, -b, c])} = 0`, ["x"]), integerCoefficients: true };
    return {
      stem: givenL(v),
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find a quadratic equation whose roots are \\(${r1}\\) and \\(${r2}\\). Do not solve the given equation, and give your answer with integer coefficients.`,
          boxes: [
            { id: "nsum", label: `Working: the sum of the new roots`, answer: fracSpec(newS) },
            { id: "nprod", label: `Working: the product of the new roots`, answer: fracSpec(newP) },
            {
              id: "eq",
              label: "Equation:",
              answer: spec,
              commonErrors: isZero(newS) ? [] : [{ match: flipped, feedback: "The equation is \\(x^{2} - (\\text{sum})x + \\text{product} = 0\\): the sum goes in with a minus sign." }]
            }
          ],
          rule: { kind: "final", final: "eq", marks: 6, method: [{ box: "nsum", marks: 2 }, { box: "nprod", marks: 2 }] },
          markScheme: [
            `M1 for using \\(\\alpha + \\beta = ${latex(S)}\\) and \\(\\alpha\\beta = ${latex(P)}\\) in the sum of the new roots`,
            `A1 for the sum \\(${latex(newS)}\\)`,
            `M1 for the product of the new roots`,
            `A1 for the product \\(${latex(newP)}\\)`,
            `M1 for \\(x^{2} - (\\text{sum})x + \\text{product} = 0\\)`,
            `A1 for \\(${eqL}\\) (any integer multiple, with "= 0")`
          ],
          explanation: `\\(\\alpha + \\beta = ${latex(S)}\\) and \\(\\alpha\\beta = ${latex(P)}\\). For the new roots, ${r.how(v.m)}: the sum is \\(${latex(newS)}\\) and the product is \\(${latex(newP)}\\). The equation is \\(x^{2} - (${latex(newS)})x + ${eq(newP, Q(0)) ? "0" : `(${latex(newP)})`} = 0\\); multiply by ${a} to clear the fractions: \\(${eqL}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RQ3 · Find an unknown coefficient from a condition on the roots
// ---------------------------------------------------------------------------

/**
 * easy:   ax² + bx + k = 0 with α² + β² = V
 * medium: ax² + bx + k = 0 with α³ + β³ = V
 * hard:   kx² + bx + c = 0 with α² + β² = V: a quadratic in k, two values
 */
type RQ3 = { a: number; b: number; k: number; c: number };

export const rq3: Pattern<RQ3> = {
  pick(rng, difficulty) {
    const sign = () => (rng.bool() ? 1 : -1);
    if (difficulty === "hard") return { a: 0, b: rng.int(1, 10) * sign(), k: rng.int(1, 6) * sign(), c: rng.int(1, 9) * sign() };
    return { a: rng.int(1, 4), b: rng.int(1, 12) * sign(), k: rng.int(1, 15) * sign(), c: 0 };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const V = Q(v.b * v.b - 2 * v.c * v.k, v.k * v.k);
      if (isZero(V)) return false;
      // V k² + 2ck − b² = 0: the other root
      const other = Q(-v.b * v.b, V[0] * v.k);
      const k2 = mul(other, Q(V[1]));
      // both values of k give real roots, and α² + β² is positive
      const real = (kk: Q) => v.b * v.b * kk[1] - 4 * v.c * kk[0] >= 0;
      return V[0] > 0 && k2[1] <= 12 && !eq(k2, Q(v.k)) && Math.abs(V[0]) <= 400 && real(Q(v.k)) && real(k2) && hcf(Math.abs(v.b), Math.abs(v.c)) === 1;
    }
    if (v.b * v.b - 4 * v.a * v.k <= 0 || hcf(hcf(v.a, v.b), v.k) !== 1) return false;
    const S = Q(-v.b, v.a);
    const P = Q(v.k, v.a);
    const V = difficulty === "easy" ? sub(pow(S, 2), mul(Q(2), P)) : sub(pow(S, 3), mul(Q(3), mul(P, S)));
    return V[1] <= 27 && !isZero(V);
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const { b, k, c } = v;
      const V = Q(b * b - 2 * c * k, k * k);
      const k2 = mul(Q(-b * b, V[0] * k), Q(V[1]));
      const eqL = `kx^{2} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x ${c < 0 ? "-" : "+"} ${Math.abs(c)} = 0`;
      // V k² + 2c k − b² = 0, times V's denominator
      const quad = [V[0], 2 * c * V[1], -b * b * V[1]];
      return {
        stem: `The roots of the equation \\(${eqL}\\), where \\(k\\) is a non-zero constant, are \\(\\alpha\\) and \\(\\beta\\).\nGiven that \\(\\alpha^{2} + \\beta^{2} = ${latex(V)}\\),`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "find the possible values of \\(k\\).",
            boxes: [
              { id: "quad", label: "Working: the condition as an equation in \\(k\\)", answer: equation(`${polyText(quad, "k")} = 0`, ["k"]) },
              { id: "k", label: "\\(k =\\)", answer: { type: "set", items: [fracSpec(Q(k)), fracSpec(k2)] } }
            ],
            rule: { kind: "final", final: "k", marks: 5, method: [{ box: "quad", marks: 3 }] },
            markScheme: [
              `B1 for \\(\\alpha + \\beta = ${latex(Q(-b))}/k\\) and \\(\\alpha\\beta = ${c}/k\\)`,
              `M1 for \\((\\alpha + \\beta)^{2} - 2\\alpha\\beta = ${latex(V)}\\) with these`,
              `A1 for \\(${polyL(quad, "k")} = 0\\)`,
              `M1 for solving their quadratic in \\(k\\)`,
              `A1 for \\(k = ${k}\\) and \\(k = ${latex(k2)}\\)`
            ],
            explanation: `\\(\\alpha + \\beta = -\\frac{${b}}{k}\\) and \\(\\alpha\\beta = \\frac{${c}}{k}\\). So \\(\\alpha^{2} + \\beta^{2} = \\frac{${b * b}}{k^{2}} - \\frac{${2 * c}}{k} = ${latex(V)}\\). Multiply by \\(${V[1] === 1 ? "" : V[1]}k^{2}\\): \\(${polyL(quad, "k")} = 0\\), so \\(k = ${k}\\) or \\(k = ${latex(k2)}\\).`
          }
        ]
      };
    }
    const { a, b, k } = v;
    const S = Q(-b, a);
    const cubes = difficulty === "medium";
    const P = Q(k, a);
    const V = cubes ? sub(pow(S, 3), mul(Q(3), mul(P, S))) : sub(pow(S, 2), mul(Q(2), P));
    const exprL = cubes ? "\\alpha^{3} + \\beta^{3}" : "\\alpha^{2} + \\beta^{2}";
    const identity = cubes ? "(\\alpha + \\beta)^{3} - 3\\alpha\\beta(\\alpha + \\beta)" : "(\\alpha + \\beta)^{2} - 2\\alpha\\beta";
    // the condition, linear in k:  cubes: S³ − 3(k/a)S = V;  squares: S² − 2k/a = V
    const kOverA = a === 1 ? "k" : `(k/${a})`;
    const condition = cubes ? `${text(pow(S, 3))} - 3${kOverA}(${text(S)}) = ${text(V)}` : `${text(pow(S, 2))} - 2${kOverA} = ${text(V)}`;
    const eqL = `${joinTerms([[a, "x^{2}"], [b, "x"]])} + k = 0`;
    return {
      stem: `The roots of the equation \\(${eqL}\\), where \\(k\\) is a constant, are \\(\\alpha\\) and \\(\\beta\\).\nGiven that \\(${exprL} = ${latex(V)}\\),`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "find the value of \\(k\\).",
          boxes: [
            { id: "cond", label: "Working: the condition as an equation in \\(k\\)", answer: equation(condition, ["k"]) },
            { id: "k", label: "\\(k =\\)", answer: fracSpec(Q(k)) }
          ],
          rule: { kind: "final", final: "k", marks: 3, method: [{ box: "cond", marks: 2 }] },
          markScheme: [
            `M1 for \\(${exprL} = ${identity}\\) with \\(\\alpha + \\beta = ${latex(S)}\\) and \\(\\alpha\\beta = \\frac{k}{${a}}\\)`,
            `M1 for an equation in \\(k\\): ${cubes ? `\\(${latex(pow(S, 3))} - 3 \\times \\frac{k}{${a}} \\times ${latex(S)} = ${latex(V)}\\)` : `\\(${latex(pow(S, 2))} - \\frac{2k}{${a}} = ${latex(V)}\\)`}`,
            `A1 for \\(k = ${k}\\)`
          ],
          explanation: `\\(\\alpha + \\beta = ${latex(S)}\\) and \\(\\alpha\\beta = \\frac{k}{${a}}\\). Using \\(${exprL} = ${identity}\\): ${cubes ? `\\(${latex(pow(S, 3))} - 3 \\times \\frac{k}{${a}} \\times ${latex(S)} = ${latex(V)}\\)` : `\\(${latex(pow(S, 2))} - \\frac{2k}{${a}} = ${latex(V)}\\)`}. Solving this linear equation gives \\(k = ${k}\\).`
        }
      ]
    };
  }
};
