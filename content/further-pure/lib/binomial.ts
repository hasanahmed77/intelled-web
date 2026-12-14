// The binomial series for rational n (pattern catalogue: content/further-pure/analysis/patterns/binomial.md),
// patterns BN1 + BN4 (expand, then the range of validity), BN2, BN3 and BN5. Shared by Paper 1 and Paper 2.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec, NumberSpec } from "@/features/marking/types";
import { joinTerms, type Pattern } from "./logs";
import { add, div, latex, mul, pow, Q, sub, text, type Q as Rat } from "./rational";

const exact = (a: Rat): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const dp = (value: number, places: number): NumberSpec => ({ type: "number", value: Number(value.toFixed(places)), accuracy: { kind: "dp", dp: places } });
const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
const eqQ = (a: Rat, b: Rat) => a[0] === b[0] && a[1] === b[1];

/** n(n − 1)…(n − r + 1) / r! for a rational n. */
export function binom(n: Rat, r: number): Rat {
  let c: Rat = [1, 1];
  for (let i = 0; i < r; i += 1) c = div(mul(c, sub(n, Q(i))), Q(i + 1));
  return c;
}

/** Coefficients of (1 + kx)^n up to x^terms: [1, c1, c2, …]. */
export function series(n: Rat, k: Rat, terms: number): Rat[] {
  return Array.from({ length: terms + 1 }, (_, r) => mul(binom(n, r), pow(k, r)));
}

/** "(1 + 3x)^{-2}", "(1 - \frac{1}{2}x^{2})^{\frac{1}{2}}" */
function powerL(inner: string, n: Rat) {
  return `\\left(${inner}\\right)^{${latex(n)}}`;
}
const termL = (k: Rat, v: string) => (eqQ(k, Q(1)) ? v : eqQ(k, Q(-1)) ? `-${v}` : `${latex(k)}${v}`);
const innerL = (a: number, k: Rat, v: string) => `${a} ${k[0] < 0 ? "-" : "+"} ${termL([Math.abs(k[0]), k[1]], v)}`;

/** The polynomial c0 + c1 x^p + c2 x^2p + … in LaTeX. */
function polyL(cs: Rat[], p = 1): string {
  const parts = cs
    .map((c, i) => ({ c, v: i === 0 ? "" : i * p === 1 ? "x" : `x^{${i * p}}` }))
    .filter(({ c }) => c[0] !== 0)
    .map(({ c, v }, j) => {
      const abs: Rat = [Math.abs(c[0]), c[1]];
      const body = v && eqQ(abs, Q(1)) ? v : `${latex(abs)}${v}`;
      return j === 0 ? (c[0] < 0 ? `-${body}` : body) : `${c[0] < 0 ? "-" : "+"} ${body}`;
    });
  return parts.join(" ");
}

const N_EASY: Rat[] = [Q(-1), Q(-2), Q(-3)];
const N_FRAC: Rat[] = [Q(1, 2), Q(-1, 2), Q(1, 3), Q(-1, 3), Q(3, 2), Q(-3, 2), Q(2, 3)];

// ---------------------------------------------------------------------------
// BN1 + BN4 · Expand, then the range of validity
// ---------------------------------------------------------------------------

/**
 * easy:   (1 + kx)^n, n = −1, −2 or −3
 * medium: (1 + kx²)^n, fractional n, k = ±1, ±4 or ±9 (to x⁶)
 * hard:   (a + bx)^n with a = 4, 9, 8 or 27 to match n: take out aⁿ first
 */
type BN1 = { n: Rat; k: Rat; a: number; b: number };

const HARD_BASES: Array<[number, Rat]> = [
  [4, Q(1, 2)],
  [4, Q(-1, 2)],
  [9, Q(1, 2)],
  [9, Q(-1, 2)],
  [8, Q(1, 3)],
  [8, Q(-1, 3)],
  [27, Q(1, 3)],
  [4, Q(3, 2)],
  [8, Q(2, 3)]
];

/** aⁿ for the hard bases (all exact). */
function rootPower(a: number, n: Rat): Rat {
  const root = Math.round(a ** (1 / n[1]));
  return n[0] < 0 ? Q(1, root ** -n[0]) : Q(root ** n[0]);
}

export const bn1: Pattern<BN1> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { n: rng.pick(N_EASY), k: Q(rng.int(1, 5) * sign(rng), rng.pick([1, 1, 2, 3])), a: 1, b: 0 };
    if (difficulty === "medium") return { n: rng.pick(N_FRAC), k: Q(rng.pick([1, 4, 9]) * sign(rng)), a: 1, b: 0 };
    const [a, n] = rng.pick(HARD_BASES);
    return { n, k: Q(0), a, b: rng.int(1, 5) * sign(rng) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.b % v.a !== 0;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const hard = difficulty === "hard";
    const medium = difficulty === "medium";
    const p = medium ? 2 : 1;
    const k = hard ? Q(v.b, v.a) : v.k;
    const scale = hard ? rootPower(v.a, v.n) : Q(1);
    const cs = series(v.n, k, 3).map((c) => mul(c, scale));
    const v1 = medium ? "x^{2}" : "x";
    const exprL = hard ? powerL(`${v.a} ${v.b < 0 ? "-" : "+"} ${Math.abs(v.b) === 1 ? "" : Math.abs(v.b)}x`, v.n) : powerL(innerL(1, k, v1), v.n);
    const pw = (i: number) => (i * p === 1 ? "x" : `x^{${i * p}}`);
    // a common slip: (kx)² taken as kx² (k not squared), from the x² term on
    const slip = mul(mul(binom(v.n, 2), k), scale);
    const limit = hard ? Q(v.a, Math.abs(v.b)) : Q(v.k[1], Math.abs(v.k[0]));
    const limitText = medium ? text(Q(1, Math.round(Math.sqrt(Math.abs(v.k[0]))))) : text(limit);
    const limitL = medium ? latex(Q(1, Math.round(Math.sqrt(Math.abs(v.k[0]))))) : latex(limit);
    const wrongLimit = hard ? Q(Math.abs(v.b), v.a) : medium ? Q(Math.abs(v.k[0])) : Q(Math.abs(v.k[0]), v.k[1]);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Give the binomial series for \\(${exprL}\\) as far as the \\(${pw(3)}\\) term, with each coefficient simplified.`,
          boxes: [
            ...(hard ? [{ id: "c0", label: "Constant term:", answer: exact(cs[0]), commonErrors: [{ match: exact(Q(v.a)), feedback: `Take out \\(${v.a}^{${latex(v.n)}}\\), not \\(${v.a}\\).` }] }] : []),
            { id: "c1", label: `Coefficient of \\(${pw(1)}\\):`, answer: exact(cs[1]) },
            {
              id: "c2",
              label: `Coefficient of \\(${pw(2)}\\):`,
              answer: exact(cs[2]),
              commonErrors: !eqQ(slip, cs[2]) && Math.abs(k[0]) !== k[1] ? [{ match: exact(slip), feedback: `Square all of \\(${termL(k, v1)}\\): the term is \\(\\frac{n(n - 1)}{2!}\\left(${termL(k, v1)}\\right)^{2}\\).` }] : []
            },
            { id: "c3", label: `Coefficient of \\(${pw(3)}\\):`, answer: exact(cs[3]) }
          ],
          rule: { kind: "each", marks: hard ? { c0: 1, c1: 1, c2: 1, c3: 1 } : { c1: 1, c2: 1, c3: 1 } },
          markScheme: [
            ...(hard ? [`B1 for taking out \\(${v.a}^{${latex(v.n)}} = ${latex(scale)}\\): \\(${latex(scale)}\\left(1 ${k[0] < 0 ? "-" : "+"} ${latex([Math.abs(k[0]), k[1]])}x\\right)^{${latex(v.n)}}\\)`] : []),
            `B1 for \\(${latex(cs[1])}${pw(1)}\\)`,
            `B1 for \\(${latex(cs[2])}${pw(2)}\\)`,
            `B1 for \\(${latex(cs[3])}${pw(3)}\\)`
          ],
          explanation: `${hard ? `First take out \\(${v.a}^{${latex(v.n)}} = ${latex(scale)}\\): \\(${exprL} = ${latex(scale)}\\left(1 ${k[0] < 0 ? "-" : "+"} ${latex([Math.abs(k[0]), k[1]])}x\\right)^{${latex(v.n)}}\\). ` : ""}Use \\((1 + y)^{n} = 1 + ny + \\frac{n(n - 1)}{2!}y^{2} + \\frac{n(n - 1)(n - 2)}{3!}y^{3} + \\ldots\\) with \\(n = ${latex(v.n)}\\) and \\(y = ${termL(k, v1)}\\). The expansion is \\(${polyL(cs, p)} + \\ldots\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "For which values of \\(x\\) is this series valid?",
          boxes: [
            {
              id: "range",
              label: "",
              answer: { type: "inequality", variable: "x", value: `-${limitText} < x < ${limitText}` },
              commonErrors: eqQ(wrongLimit, medium ? Q(1, Math.round(Math.sqrt(Math.abs(v.k[0])))) : limit) ? [] : [{ match: { type: "inequality", variable: "x", value: `-${text(wrongLimit)} < x < ${text(wrongLimit)}` }, feedback: `The expansion is valid when \\(|${hard ? latex(k) + "x" : termL([Math.abs(k[0]), k[1]], v1)}| < 1\\): divide by the coefficient, don't multiply.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(-${limitL} < x < ${limitL}\\)`],
          explanation: `The series for \\((1 + y)^{n}\\) is valid for \\(|y| < 1\\): \\(\\left|${hard ? `${latex([Math.abs(k[0]), k[1]])}x` : termL([Math.abs(k[0]), k[1]], v1)}\\right| < 1\\), so \\(-${limitL} < x < ${limitL}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// BN2 · Find n and k from the coefficients
// ---------------------------------------------------------------------------

/**
 * (1 + kx)^n = 1 + Ax + Bx² + Cx³ + …
 * easy:   k given and A given: find n, then B
 * medium: A and B given: find n and k, then C
 * hard:   n given and C = λB: find k, then A
 */
type BN2 = { n: Rat; k: Rat };

export const bn2: Pattern<BN2> = {
  pick(rng, difficulty) {
    const n = difficulty === "easy" ? rng.pick([...N_FRAC, Q(-2), Q(-3), Q(-4)]) : rng.pick([...N_FRAC, Q(-2), Q(-3)]);
    const k = difficulty === "hard" ? Q(rng.int(1, 8) * sign(rng), rng.pick([1, 2, 3])) : Q(rng.int(1, 6) * sign(rng), rng.pick([1, 1, 2]));
    return { n, k };
  },
  accept(v, difficulty) {
    const [, A, B, C] = series(v.n, v.k, 3);
    if (B[0] === 0 || C[0] === 0) return false;
    const big = (x: Rat) => Math.abs(x[0]) > 500 || x[1] > 64;
    if (big(A) || big(B) || big(C)) return false;
    if (difficulty === "hard") {
      const lambda = div(C, B);
      return lambda[1] <= 9 && !eqQ(sub(v.n, Q(2)), Q(0));
    }
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { n, k } = v;
    const [, A, B, C] = series(n, k, 3);
    const expansionL = (known: Array<[string, Rat | null]>) =>
      known.map(([pw, c], i) => (c ? `${i === 0 ? "" : c[0] < 0 ? "- " : "+ "}${latex([Math.abs(c[0]), c[1]])}${pw}` : `${i === 0 ? "" : "+ "}${pw === "x" ? "a" : "b"}${pw}`)).join(" ");
    if (difficulty === "easy") {
      return {
        stem: `In the binomial expansion of \\(\\left(1 ${k[0] < 0 ? "-" : "+"} ${termL([Math.abs(k[0]), k[1]], "x")}\\right)^{n}\\), the coefficient of \\(x\\) is \\(${latex(A)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(n\\) and the coefficient of \\(x^{2}\\).",
            boxes: [
              { id: "n", label: "\\(n =\\)", answer: exact(n) },
              { id: "cb", label: "Coefficient of \\(x^{2}\\):", answer: exact(B), commonErrors: [{ match: exact(mul(B, Q(2))), feedback: "Divide by \\(2!\\): the \\(x^{2}\\) term is \\(\\frac{n(n - 1)}{2}k^{2}x^{2}\\)." }] }
            ],
            rule: { kind: "each", marks: { n: 2, cb: 2 } },
            markScheme: [`M1 for \\(${latex(k)}n = ${latex(A)}\\)`, `A1 for \\(n = ${latex(n)}\\)`, `M1 for \\(\\frac{n(n - 1)}{2} \\times (${latex(k)})^{2}\\)`, `A1 for \\(${latex(B)}\\)`],
            explanation: `The \\(x\\) term is \\(n \\times ${latex(k)}x\\), so \\(${latex(k)}n = ${latex(A)}\\) and \\(n = ${latex(n)}\\). The \\(x^{2}\\) coefficient is \\(\\frac{n(n - 1)}{2}(${latex(k)})^{2} = ${latex(B)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `The binomial expansion of \\((1 + kx)^{n}\\) begins \\(1 + ${polyL([Q(0), A, B])} + \\ldots\\)`.replace("+ -", "- "),
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(n\\), the value of \\(k\\) and the coefficient of \\(x^{3}\\).",
            boxes: [
              { id: "n", label: "\\(n =\\)", answer: exact(n) },
              { id: "k", label: "\\(k =\\)", answer: exact(k) },
              { id: "cc", label: "Coefficient of \\(x^{3}\\):", answer: exact(C) }
            ],
            rule: { kind: "each", marks: { n: 2, k: 2, cc: 1 } },
            markScheme: [`M1 for \\(nk = ${latex(A)}\\) and \\(\\frac{n(n - 1)}{2}k^{2} = ${latex(B)}\\)`, `A1 for \\(k = ${latex(k)}\\)`, `M1 for eliminating to find \\(n\\)`, `A1 for \\(n = ${latex(n)}\\)`, `B1ft for the \\(x^{3}\\) coefficient \\(${latex(C)}\\)`],
            explanation: `\\(nk = ${latex(A)}\\) and \\(\\frac{n(n - 1)}{2}k^{2} = ${latex(B)}\\). Writing the second as \\(\\frac{nk(nk - k)}{2} = ${latex(B)}\\): \\(${latex(A)}(${latex(A)} - k) = ${latex(mul(Q(2), B))}\\), so \\(k = ${latex(k)}\\) and \\(n = ${latex(n)}\\). Then the \\(x^{3}\\) coefficient is \\(\\frac{n(n - 1)(n - 2)}{6}k^{3} = ${latex(C)}\\).`
          }
        ]
      };
    }
    const lambda = div(C, B);
    return {
      stem: `In the binomial expansion of \\((1 + kx)^{${latex(n)}}\\), where \\(k\\) is a non-zero constant, the coefficient of \\(x^{3}\\) is \\(${latex(lambda)}\\) times the coefficient of \\(x^{2}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the value of \\(k\\) and the coefficient of \\(x\\).",
          boxes: [
            { id: "k", label: "\\(k =\\)", answer: exact(k) },
            { id: "ca", label: "Coefficient of \\(x\\):", answer: exact(A) }
          ],
          rule: { kind: "each", marks: { k: 3, ca: 1 } },
          markScheme: [`M1 for the \\(x^{2}\\) and \\(x^{3}\\) coefficients with \\(n = ${latex(n)}\\)`, `M1 for \\(\\frac{n(n - 1)(n - 2)}{6}k^{3} = ${latex(lambda)} \\times \\frac{n(n - 1)}{2}k^{2}\\)`, `A1 for \\(k = ${latex(k)}\\)`, `B1ft for the coefficient of \\(x\\), \\(${latex(A)}\\)`],
          explanation: `Dividing the \\(x^{3}\\) coefficient by the \\(x^{2}\\) coefficient leaves \\(\\frac{(n - 2)k}{3} = ${latex(lambda)}\\). With \\(n - 2 = ${latex(sub(n, Q(2)))}\\): \\(k = ${latex(k)}\\). The coefficient of \\(x\\) is \\(nk = ${latex(A)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// BN3 · Multiply by a linear factor and match coefficients
// ---------------------------------------------------------------------------

/**
 * (p + qx)(1 + kx)^n.
 * easy:   p, q given: the expansion to x²
 * medium: p given, q unknown; the x² coefficient given
 * hard:   p and q unknown; the x and x² coefficients given
 */
type BN3 = { n: Rat; k: number; p: number; q: number };

export const bn3: Pattern<BN3> = {
  pick(rng, difficulty) {
    return { n: rng.pick([...N_FRAC, Q(-1), Q(-2)]), k: rng.int(1, 4) * sign(rng), p: difficulty === "easy" ? 1 : rng.int(1, 6) * sign(rng), q: rng.int(1, 6) * sign(rng) };
  },
  accept(v, difficulty) {
    const [, A, B] = series(v.n, Q(v.k), 2);
    const c1 = add(mul(Q(v.p), A), Q(v.q));
    const c2 = add(mul(Q(v.p), B), mul(Q(v.q), A));
    if (c1[0] === 0 || c2[0] === 0) return false;
    if (difficulty === "hard") return !eqQ(mul(A, A), B);
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { n, k, p, q } = v;
    const [, A, B] = series(n, Q(k), 2);
    const c1 = add(mul(Q(p), A), Q(q));
    const c2 = add(mul(Q(p), B), mul(Q(q), A));
    const factorL = (pp: string | number, qq: string | number) => `(${pp} ${typeof qq === "number" && qq < 0 ? "-" : "+"} ${typeof qq === "number" ? (Math.abs(qq) === 1 ? "" : Math.abs(qq)) : qq}x)`;
    const powL = powerL(innerL(1, Q(k), "x"), n);
    const expansionBoxes = [
      { id: "ca", label: `Working: in \\(${powL}\\), the coefficient of \\(x\\)`, answer: exact(A) },
      { id: "cb", label: `Working: in \\(${powL}\\), the coefficient of \\(x^{2}\\)`, answer: exact(B) }
    ];
    if (difficulty === "easy") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the first three terms, in ascending powers of \\(x\\), of the expansion of \\(${factorL(p, q)}${powL}\\).`,
            boxes: [
              ...expansionBoxes,
              { id: "c1", label: "Coefficient of \\(x\\):", answer: exact(c1) },
              { id: "c2", label: "Coefficient of \\(x^{2}\\):", answer: exact(c2), commonErrors: eqQ(mul(Q(p), B), c2) ? [] : [{ match: exact(mul(Q(p), B)), feedback: `Include the cross term: \\(${q}x\\) times the \\(x\\) term of the expansion.` }] }
            ],
            rule: { kind: "final", final: ["c1", "c2"], marks: 4, method: [{ box: "ca", marks: 1 }, { box: "cb", marks: 1 }] },
            markScheme: [`B1 for \\(1 + ${latex(A)}x\\)`, `B1 for \\(${latex(B)}x^{2}\\)`, `M1 for multiplying by \\(${factorL(p, q)}\\) and collecting terms`, `A1 for \\(1 ${c1[0] < 0 ? "-" : "+"} ${latex([Math.abs(c1[0]), c1[1]])}x ${c2[0] < 0 ? "-" : "+"} ${latex([Math.abs(c2[0]), c2[1]])}x^{2}\\)`],
            explanation: `\\(${powL} = 1 + ${latex(A)}x + ${latex(B)}x^{2} + \\ldots\\) Multiply by \\(${factorL(p, q)}\\): the \\(x\\) coefficient is \\(${latex(A)} + ${q} = ${latex(c1)}\\), and the \\(x^{2}\\) coefficient is \\(${latex(B)} + ${q} \\times ${latex(A)} = ${latex(c2)}\\).`.replace(/\+ -/g, "- ")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `In the expansion of \\(${factorL(p, "q")}${powL}\\), where \\(q\\) is a constant, the coefficient of \\(x^{2}\\) is \\(${latex(c2)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the value of \\(q\\).",
            boxes: [...expansionBoxes, { id: "q", label: "\\(q =\\)", answer: exact(Q(q)) }],
            rule: { kind: "final", final: "q", marks: 4, method: [{ box: "ca", marks: 1 }, { box: "cb", marks: 1 }] },
            markScheme: [`B1 for the \\(x\\) and \\(x^{2}\\) terms of \\(${powL}\\): \\(${latex(A)}x\\), \\(${latex(B)}x^{2}\\)`, `M1 for \\(${p} \\times ${latex(B)} + q \\times ${latex(A)} = ${latex(c2)}\\)`, `M1 for solving for \\(q\\)`, `A1 for \\(q = ${q}\\)`],
            explanation: `\\(${powL} = 1 + ${latex(A)}x + ${latex(B)}x^{2} + \\ldots\\) The \\(x^{2}\\) term of the product comes from \\(${p} \\times ${latex(B)}x^{2}\\) and \\(qx \\times ${latex(A)}x\\): \\(${latex(mul(Q(p), B))} + ${latex(A)}q = ${latex(c2)}\\), so \\(q = ${q}\\).`.replace(/\+ -/g, "- ")
          }
        ]
      };
    }
    return {
      stem: `\\(p\\) and \\(q\\) are constants. When \\((p + qx)${powL}\\) is expanded, the \\(x\\) term is \\(${termL(c1, "x")}\\) and the \\(x^{2}\\) term is \\(${termL(c2, "x^{2}")}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Work out \\(p\\) and \\(q\\).",
          boxes: [...expansionBoxes, { id: "p", label: "\\(p =\\)", answer: exact(Q(p)) }, { id: "q", label: "\\(q =\\)", answer: exact(Q(q)) }],
          rule: { kind: "final", final: ["p", "q"], marks: 6, method: [{ box: "ca", marks: 1 }, { box: "cb", marks: 1 }] },
          markScheme: [
            `B1 for the \\(x\\) and \\(x^{2}\\) terms of \\(${powL}\\)`,
            `M1 for \\(${latex(A)}p + q = ${latex(c1)}\\)`,
            `M1 for \\(${latex(B)}p + ${latex(A)}q = ${latex(c2)}\\)`,
            `M1 for solving simultaneously`,
            `A1 for \\(p = ${p}\\) and \\(q = ${q}\\)`
          ],
          explanation: `\\(${powL} = 1 + ${latex(A)}x + ${latex(B)}x^{2} + \\ldots\\) Matching coefficients: \\(x\\): \\(${latex(A)}p + q = ${latex(c1)}\\); \\(x^{2}\\): \\(${latex(B)}p + ${latex(A)}q = ${latex(c2)}\\). Solving: \\(p = ${p}\\), \\(q = ${q}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// BN5 · Use the series: approximate a value, or integrate
// ---------------------------------------------------------------------------

/**
 * f(x) = (1 + kx)^n to x³.
 * easy:   substitute a given x to estimate a power
 * medium: choose x to estimate (1 + kx₀)^n written as a number
 * hard:   estimate ∫₀^c (1 + kx)^n dx from the series
 */
type BN5 = { n: Rat; k: number; x: number; c: number };

export const bn5: Pattern<BN5> = {
  pick(rng) {
    return { n: rng.pick([Q(1, 2), Q(-1, 2), Q(1, 3), Q(-1), Q(-2), Q(3, 2)]), k: rng.int(1, 5) * sign(rng), x: rng.pick([0.01, 0.02, 0.03, 0.05]), c: rng.pick([0.1, 0.2]) };
  },
  accept(v, difficulty) {
    if (Math.abs(v.k * v.x) >= 0.25) return false;
    if (difficulty === "hard") return Math.abs(v.k * v.c) < 0.6;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { n, k, x, c } = v;
    const cs = series(n, Q(k), 3);
    const val = (t: number) => cs.reduce((s, ci, i) => s + (ci[0] / ci[1]) * t ** i, 0);
    const powL = powerL(innerL(1, Q(k), "x"), n);
    const partA = {
      id: "a",
      label: "(a)",
      stem: `Give the binomial series for \\(${powL}\\) as far as the \\(x^{3}\\) term.`,
      boxes: [
        { id: "c1", label: "Coefficient of \\(x\\):", answer: exact(cs[1]) },
        { id: "c2", label: "Coefficient of \\(x^{2}\\):", answer: exact(cs[2]) },
        { id: "c3", label: "Coefficient of \\(x^{3}\\):", answer: exact(cs[3]) }
      ],
      rule: { kind: "each" as const, marks: { c1: 1, c2: 1, c3: 1 } },
      markScheme: [`B1 for \\(${latex(cs[1])}x\\)`, `B1 for \\(${latex(cs[2])}x^{2}\\)`, `B1 for \\(${latex(cs[3])}x^{3}\\)`],
      explanation: `\\((1 + y)^{n} = 1 + ny + \\frac{n(n - 1)}{2!}y^{2} + \\frac{n(n - 1)(n - 2)}{3!}y^{3} + \\ldots\\) with \\(n = ${latex(n)}\\), \\(y = ${termL(Q(k), "x")}\\): \\(${polyL(cs)} + \\ldots\\)`
    };
    const base = Number((1 + k * x).toFixed(4));
    if (difficulty !== "hard") {
      const est = val(x);
      const medium = difficulty === "medium";
      return {
        stem: "",
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: medium
              ? `Choose a value of \\(x\\) so that your series estimates \\(${base}^{${latex(n)}}\\). Give the estimate to 5 decimal places.`
              : `Use your expansion with \\(x = ${x}\\) to estimate \\(${base}^{${latex(n)}}\\), giving your answer to 5 decimal places.`,
            boxes: [...(medium ? [{ id: "x", label: "Working: the value of \\(x\\)", answer: { type: "number" as const, value: x } }] : []), { id: "est", label: "Estimate:", answer: dp(est, 5) }],
            rule: medium ? { kind: "final" as const, final: "est", marks: 3, method: [{ box: "x", marks: 1 }] } : { kind: "all" as const, marks: 2 },
            markScheme: [...(medium ? [`B1 for \\(x = ${x}\\) (from \\(1 ${k < 0 ? "-" : "+"} ${Math.abs(k)}x = ${base}\\))`] : []), `M1 for substituting \\(x = ${x}\\) into their expansion`, `A1 for \\(${est.toFixed(5)}\\)`],
            explanation: `${medium ? `\\(1 ${k < 0 ? "-" : "+"} ${Math.abs(k)}x = ${base}\\) when \\(x = ${x}\\), which is inside the range of validity. ` : ""}Substitute \\(x = ${x}\\): \\(${polyL(cs).replace(/x/g, `(${x})`)} = ${est.toFixed(5)}\\) to 5 decimal places.`
          }
        ]
      };
    }
    // ∫₀^c Σ cᵢ xⁱ dx = Σ cᵢ c^(i+1)/(i+1)
    const integral = cs.reduce((s, ci, i) => s + ((ci[0] / ci[1]) * c ** (i + 1)) / (i + 1), 0);
    const intCs = cs.map((ci, i) => div(ci, Q(i + 1)));
    return {
      stem: "",
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem: `Use your expansion to find an estimate of \\(\\int_{0}^{${c}} ${powL} \\, dx\\), giving your answer to 4 decimal places.`,
          boxes: [{ id: "int", label: "Estimate:", answer: dp(integral, 4) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 for integrating their expansion term by term`, `M1 for substituting the limits \\(${c}\\) and \\(0\\)`, `A1 for \\(${integral.toFixed(4)}\\)`],
          explanation: `Integrate the series term by term, raising each power by one: \\(\\left[${joinTerms([[1, "x"]])} + ${latex(intCs[1])}x^{2} + ${latex(intCs[2])}x^{3} + ${latex(intCs[3])}x^{4}\\right]_{0}^{${c}} = ${integral.toFixed(4)}\\) to 4 decimal places.`.replace(/\+ -/g, "- ")
        }
      ]
    };
  }
};
