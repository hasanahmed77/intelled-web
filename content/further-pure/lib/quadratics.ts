// Quadratics (pattern catalogue: content/further-pure/analysis/patterns/quadratics.md), patterns QD1–QD5.
// Shared by the Paper 1 and Paper 2 templates.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { equation, fracLatex, fracValue, joinTerms, num, reduce, type Pattern } from "./logs";

/** A fraction answer where an equal decimal is also fine (Pearson's "oe"). */
export const fracSpec = (p: number, q = 1): ExactSpec => ({ type: "exact", value: fracValue(p, q), simplestFraction: true, decimalOk: true });

/** Polynomial in LaTeX from coefficients, highest power first: [2, -3, 1] -> "2x^{2} - 3x + 1". */
export function polyL(coeffs: number[], v = "x"): string {
  const n = coeffs.length - 1;
  return joinTerms(coeffs.map((c, i) => [c, n - i === 0 ? "" : n - i === 1 ? v : `${v}^{${n - i}}`] as [number, string]));
}

/** The same as plain text for answer specs: "2x^2 - 3x + 1". */
export const polyText = (coeffs: number[], v = "x") => polyL(coeffs, v).replace(/\^\{(\d+)\}/g, "^$1");

/** A rational number [n, d] (d > 0). */
type Q = [number, number];
const q = (n: number, d = 1): Q => reduce(n, d);
const add = (a: Q, b: Q): Q => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const mul = (a: Q, b: Q): Q => q(a[0] * b[0], a[1] * b[1]);
const neg = (a: Q): Q => [-a[0], a[1]];
const qL = (a: Q) => fracLatex(a[0], a[1]);

/** "(x + \frac{3}{2})^{2}", "(x - 2)^{2}" */
const squareL = (shift: Q) => `(x ${shift[0] < 0 ? "-" : "+"} ${qL([Math.abs(shift[0]), shift[1]])})^{2}`;

// ---------------------------------------------------------------------------
// QD1 + QD2 · Complete the square, then the turning point
// ---------------------------------------------------------------------------

/**
 * f(x) = a(x + s)² + r, written expanded.
 * easy:   a = 1..3, s and r whole: minimum
 * medium: a negative, s a half: maximum, line of symmetry
 * hard:   f = c + bx − ax² in the form A − B(x + C)², C a fraction; tangent at the turning point
 */
type QD1 = { a: number; sn: number; sd: number; c: number };

/** Constant term c and the completed square r = c − a·s². */
function qd1Parts(v: QD1) {
  const s = q(v.sn, v.sd);
  const b = mul(q(2 * v.a), s); // 2as
  const r = add(q(v.c), neg(mul(q(v.a), mul(s, s))));
  return { s, b, r };
}

export const qd1: Pattern<QD1> = {
  pick(rng, difficulty) {
    const sign = () => (rng.bool() ? 1 : -1);
    if (difficulty === "easy") return { a: rng.int(1, 3), sn: rng.int(1, 6) * sign(), sd: 1, c: rng.int(-20, 30) };
    if (difficulty === "medium") return { a: -rng.int(1, 4), sn: rng.pick([1, 3, 5, 7]) * sign(), sd: 2, c: rng.int(-10, 20) };
    return { a: rng.int(2, 9), sn: rng.int(1, 7) * sign(), sd: rng.int(2, 6), c: rng.int(1, 15) };
  },
  accept(v, difficulty) {
    const { b, r } = qd1Parts(v);
    if (b[1] !== 1 || b[0] === 0) return false; // whole-number x coefficient
    if (difficulty === "easy") return v.a === 1 ? r[0] !== 0 : r[1] === 1 && r[0] !== 0;
    if (difficulty === "medium") return r[0] !== 0 && Math.abs(r[0] / r[1]) <= 40;
    return reduce(v.sn, v.sd)[1] > 1 && r[1] > 1 && r[1] <= 40 && Math.abs(r[0] / r[1]) <= 30;
  },
  build(v, difficulty): QuestionContent {
    const { a, c } = v;
    const { s, b, r } = qd1Parts(v);
    if (difficulty === "hard") {
      // f = c + βx − αx² = A − α(x − s')², written as A − B(x + C)²: with f = a'(x + s)² + r and a' = −α
      const alpha = a;
      const beta = -b[0]; // f = c − 2a s x − a x²  → write the x-coefficient positive or negative as it comes
      const fL = joinTerms([[c, ""], [beta, "x"], [-alpha, "x^{2}"]]);
      // −α(x + s)² + R with R = c + α s²
      const R = add(q(c), mul(q(alpha), mul(s, s)));
      const C = s;
      return {
        stem: `\\(f(x) = ${fL}\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Express \\(f(x)\\) as \\(A - B(x + C)^{2}\\) and give the values of the constants.`,
            boxes: [
              { id: "ca", label: "\\(A =\\)", answer: fracSpec(R[0], R[1]) },
              { id: "cb", label: "\\(B =\\)", answer: num(alpha) },
              { id: "cc", label: "\\(C =\\)", answer: fracSpec(C[0], C[1]), commonErrors: [{ match: fracSpec(-C[0], C[1]), feedback: `Check the sign: \\(x ${C[0] < 0 ? "-" : "+"} ${qL([Math.abs(C[0]), C[1]])}\\) means \\(C = ${qL(C)}\\).` }] }
            ],
            rule: { kind: "each", marks: { cb: 1, cc: 1, ca: 1 } },
            markScheme: [`B1 for \\(B = ${alpha}\\)`, `B1 for \\(C = ${qL(C)}\\)`, `B1 for \\(A = ${qL(R)}\\)`],
            explanation: `Take out \\(-${alpha}\\) from the \\(x\\) terms: \\(f(x) = ${c} - ${alpha}\\left(x^{2} ${2 * C[0] * 1 < 0 ? "-" : "+"} ${qL([Math.abs(2 * C[0]), C[1]])}x\\right)\\). Complete the square inside: \\(x^{2} ${C[0] < 0 ? "-" : "+"} ${qL([Math.abs(2 * C[0]), C[1]])}x = ${squareL(C)} - ${qL(mul(C, C))}\\). So \\(f(x) = ${c} + ${alpha} \\times ${qL(mul(C, C))} - ${alpha}${squareL(C)} = ${qL(R)} - ${alpha}${squareL(C)}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Write down the equation of the line of symmetry of the curve \\(y = f(x)\\).",
            boxes: [{ id: "sym", label: "", answer: equation(`x = ${fracValue(-C[0], C[1])}`, ["x", "y"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(x = ${qL(neg(C))}\\)`],
            explanation: `The squared bracket is 0 when \\(x = ${qL(neg(C))}\\); the curve is symmetrical about that vertical line.`
          },
          {
            id: "c",
            label: "(c)",
            stem: "Give the equation of the tangent to \\(y = f(x)\\) at its maximum point.",
            boxes: [{ id: "tan", label: "", answer: equation(`y = ${fracValue(R[0], R[1])}`, ["x", "y"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(y = ${qL(R)}\\)`],
            explanation: `The turning point is the maximum, \\(\\left(${qL(neg(C))}, ${qL(R)}\\right)\\). The tangent there is horizontal: \\(y = ${qL(R)}\\).`
          }
        ]
      };
    }
    const fL = polyL([a, b[0], c]);
    const max = a < 0;
    const turnX = neg(s);
    return {
      stem: `\\(f(x) = ${fL}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Express \\(f(x)\\) as \\(p(x + q)^{2} + r\\) and give the values of the constants.`,
          boxes: [
            { id: "p", label: "\\(p =\\)", answer: num(a) },
            { id: "q", label: "\\(q =\\)", answer: fracSpec(s[0], s[1]) },
            {
              id: "r",
              label: "\\(r =\\)",
              answer: fracSpec(r[0], r[1]),
              commonErrors:
                a !== 1
                  ? [{ match: fracSpec(...add(q(c), neg(mul(s, s)))), feedback: `Multiply the \\(q^{2}\\) you subtract by \\(p\\): \\(r = ${c} - ${a < 0 ? `(${a})` : a} \\times ${qL(mul(s, s))}\\).` }]
                  : []
            }
          ],
          rule: { kind: "each", marks: { p: 1, q: 1, r: 1 } },
          markScheme: [`B1 for \\(p = ${a}\\)`, `B1 for \\(q = ${qL(s)}\\)`, `B1 for \\(r = ${qL(r)}\\)`],
          explanation: `${a === 1 ? "" : `Take out ${a} from the \\(x\\) terms: \\(f(x) = ${a}\\left(x^{2} ${2 * s[0] < 0 ? "-" : "+"} ${qL([Math.abs(2 * s[0]), s[1]])}x\\right) ${c < 0 ? "-" : "+"} ${Math.abs(c)}\\). `}Complete the square: \\(x^{2} ${s[0] < 0 ? "-" : "+"} ${qL([Math.abs(2 * s[0]), s[1]])}x = ${squareL(s)} - ${qL(mul(s, s))}\\). So \\(f(x) = ${a === 1 ? "" : a === -1 ? "-" : a}${squareL(s)} ${c < 0 ? "-" : "+"} ${Math.abs(c)} - ${a === 1 ? "" : `${a < 0 ? `(${a})` : a} \\times `}${qL(mul(s, s))} = ${a === 1 ? "" : a === -1 ? "-" : a}${squareL(s)} ${r[0] < 0 ? "-" : "+"} ${qL([Math.abs(r[0]), r[1]])}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Write down the ${max ? "maximum" : "minimum"} value of \\(f(x)\\) and the value of \\(x\\) at which it occurs.`,
          boxes: [
            { id: "value", label: `${max ? "Maximum" : "Minimum"} value:`, answer: fracSpec(r[0], r[1]) },
            { id: "x", label: "\\(x =\\)", answer: fracSpec(turnX[0], turnX[1]), commonErrors: [{ match: fracSpec(s[0], s[1]), feedback: `The bracket \\(${squareL(s).replace("^{2}", "")}\\) is 0 when \\(x = ${qL(turnX)}\\): the opposite sign to the number in the bracket.` }] }
          ],
          rule: { kind: "each", marks: { value: 1, x: 1 } },
          markScheme: [`B1 for ${max ? "maximum" : "minimum"} value \\(${qL(r)}\\)`, `B1 for \\(x = ${qL(turnX)}\\)`],
          explanation: `\\(${squareL(s)}\\) is never negative and is 0 when \\(x = ${qL(turnX)}\\). ${max ? `It is multiplied by a negative number, so \\(f(x)\\) is largest there: the maximum value is \\(${qL(r)}\\)` : `So \\(f(x)\\) is smallest there: the minimum value is \\(${qL(r)}\\)`}, at \\(x = ${qL(turnX)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// QD3 · Hence: the maximum of 1/f(x), or the minimum of f(x³)
// ---------------------------------------------------------------------------

/** f(x) = x² + 2sx + c = (x + s)² + r. medium: max of k/f(x) (r > 0). hard: min of g(x) = x⁶ + 2s x³ + c, at x = ∛(−s). */
type QD3 = { s: number; c: number; k: number };

export const qd3: Pattern<QD3> = {
  pick(rng, difficulty) {
    return { s: rng.int(1, 6) * (rng.bool() ? 1 : -1), c: rng.int(-10, 45), k: difficulty === "medium" ? rng.int(1, 12) : 1 };
  },
  accept(v, difficulty) {
    const r = v.c - v.s * v.s;
    if (difficulty === "medium") return r > 0 && r !== v.k && v.k % r !== 0;
    const root = Math.cbrt(-v.s);
    return r !== 0 && Math.abs(root - Math.round(root)) > 1e-9;
  },
  build(v, difficulty): QuestionContent {
    const { s, c, k } = v;
    const r = c - s * s;
    const fL = polyL([1, 2 * s, c]);
    const sq = squareL(q(s));
    const partA = {
      id: "a",
      label: "(a)",
      stem: "Write \\(f(x)\\) in the form \\((x + p)^{2} + q\\), where \\(p\\) and \\(q\\) are integers.",
      boxes: [
        { id: "p", label: "\\(p =\\)", answer: num(s) },
        { id: "q", label: "\\(q =\\)", answer: num(r) }
      ],
      rule: { kind: "each" as const, marks: { p: 1, q: 1 } },
      markScheme: [`B1 for \\(p = ${s}\\)`, `B1 for \\(q = ${r}\\)`],
      explanation: `Half the \\(x\\) coefficient is \\(${s}\\): \\(${fL} = ${sq} - ${s * s} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${sq} ${r < 0 ? "-" : "+"} ${Math.abs(r)}\\).`
    };
    if (difficulty === "medium") {
      const [mn, md] = reduce(k, r);
      return {
        stem: `\\(f(x) = ${fL}\\)`,
        parts: [
          partA,
          {
            id: "b",
            label: "(b)",
            stem: `Hence find the maximum value of \\(\\frac{${k}}{f(x)}\\) and the value of \\(x\\) at which it occurs.`,
            boxes: [
              { id: "max", label: "Maximum value:", answer: fracSpec(mn, md), commonErrors: [{ match: fracSpec(r, k), feedback: `\\(\\frac{${k}}{f(x)}\\) is largest when \\(f(x)\\) is smallest, so the maximum is \\(\\frac{${k}}{${r}}\\), not \\(\\frac{${r}}{${k}}\\).` }] },
              { id: "x", label: "\\(x =\\)", answer: num(-s) }
            ],
            rule: { kind: "each", marks: { max: 1, x: 1 } },
            markScheme: [`B1 for the maximum \\(${fracLatex(mn, md)}\\)`, `B1 for \\(x = ${-s}\\)`],
            explanation: `\\(f(x) = ${sq} + ${r}\\) is always positive, with smallest value \\(${r}\\) at \\(x = ${-s}\\). Dividing ${k} by the smallest positive value gives the largest result: the maximum of \\(\\frac{${k}}{f(x)}\\) is \\(${fracLatex(mn, md)}\\), at \\(x = ${-s}\\).`
          }
        ]
      };
    }
    const gL = polyL([1, 0, 0, 2 * s, 0, 0, c]);
    const rootSpec: ExactSpec = { type: "exact", value: `∛${-s}` };
    return {
      stem: `\\(f(x) = ${fL}\\)`,
      parts: [
        partA,
        {
          id: "b",
          label: "(b)",
          stem: `Given that \\(g(x) = ${gL}\\), use your answer to part (a) to find the minimum value of \\(g(x)\\) and the exact value of \\(x\\) at which it occurs.`,
          boxes: [
            { id: "min", label: "Minimum value:", answer: num(r) },
            { id: "x", label: "\\(x =\\)", answer: rootSpec, commonErrors: [{ match: num(-s), feedback: `\\(g(x) = f(x^{3})\\), so the minimum is where \\(x^{3} = ${-s}\\): \\(x = \\sqrt[3]{${-s}}\\).` }] }
          ],
          rule: { kind: "each", marks: { min: 1, x: 1 } },
          markScheme: [`B1 for the minimum \\(${r}\\)`, `B1 for \\(x = \\sqrt[3]{${-s}}\\)`],
          explanation: `\\(g(x) = (x^{3})^{2} ${2 * s < 0 ? "-" : "+"} ${Math.abs(2 * s)}x^{3} ${c < 0 ? "-" : "+"} ${Math.abs(c)} = f(x^{3}) = (x^{3} ${s < 0 ? "-" : "+"} ${Math.abs(s)})^{2} ${r < 0 ? "-" : "+"} ${Math.abs(r)}\\). The minimum is \\(${r}\\), when \\(x^{3} = ${-s}\\), so \\(x = \\sqrt[3]{${-s}}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// QD4 · The discriminant gives conditions on k
// ---------------------------------------------------------------------------

/**
 * easy:   ax² + bx + k = 0 has equal roots: k = b²/4a
 * medium: x² + (k + p)x + (k + t) = 0 has equal roots: two values of k
 * hard:   the same with real distinct / no real roots: a region
 */
type QD4 = { a: number; b: number; k1: number; k2: number; real: boolean };

/** p and t with (k + p)² − 4(k + t) = (k − k1)(k − k2). */
function qd4Coefficients(k1: number, k2: number): { p: number; t: number } | null {
  // k² + (2p − 4)k + p² − 4t: 2p − 4 = −(k1 + k2), p² − 4t = k1·k2
  if ((k1 + k2) % 2 !== 0) return null;
  const p = (4 - k1 - k2) / 2;
  if ((p * p - k1 * k2) % 4 !== 0) return null;
  return { p, t: (p * p - k1 * k2) / 4 };
}

export const qd4: Pattern<QD4> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { a: rng.int(1, 5), b: rng.int(1, 12) * (rng.bool() ? 1 : -1), k1: 0, k2: 0, real: true };
    const k1 = rng.int(-8, 8);
    return { a: 1, b: 0, k1, k2: k1 + rng.int(2, 12), real: rng.bool() };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return reduce(v.b * v.b, 4 * v.a)[1] <= 20;
    const co = qd4Coefficients(v.k1, v.k2);
    return !!co && co.p !== 0 && co.t !== 0 && v.k1 !== 0 && v.k2 !== 0;
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const { a, b } = v;
      const [kn, kd] = reduce(b * b, 4 * a);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `The equation \\(${polyL([a, b, 0])} + k = 0\\), where \\(k\\) is a constant, has equal roots. Find the value of \\(k\\).`,
            boxes: [
              { id: "disc", label: "Working: the discriminant set equal to 0", answer: equation(`${b * b} - ${4 * a}k = 0`, ["k"]) },
              { id: "k", label: "\\(k =\\)", answer: fracSpec(kn, kd), commonErrors: [{ match: fracSpec(-kn, kd), feedback: "Equal roots need \\(b^{2} - 4ac = 0\\), with a minus sign." }] }
            ],
            rule: { kind: "final", final: "k", marks: 2, method: [{ box: "disc", marks: 1 }] },
            markScheme: [`M1 for \\(${b < 0 ? `(${b})` : b}^{2} - 4 \\times ${a} \\times k = 0\\)`, `A1 for \\(k = ${fracLatex(kn, kd)}\\)`],
            explanation: `Equal roots need \\(b^{2} - 4ac = 0\\): \\(${b * b} - ${4 * a}k = 0\\), so \\(k = ${fracLatex(kn, kd)}\\).`
          }
        ]
      };
    }
    const { k1, k2, real } = v;
    const { p, t } = qd4Coefficients(k1, k2) as { p: number; t: number };
    const kp = `k ${p < 0 ? "-" : "+"} ${Math.abs(p)}`;
    const kt = `k ${t < 0 ? "-" : "+"} ${Math.abs(t)}`;
    const eqL = `x^{2} + (${kp})x + ${kt} = 0`;
    const quadK = polyText([1, 2 * p - 4, p * p - 4 * t], "k");
    const quadKL = polyL([1, 2 * p - 4, p * p - 4 * t], "k");
    if (difficulty === "medium") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `The equation \\(${eqL}\\), where \\(k\\) is a constant, has equal roots. Find the possible values of \\(k\\).`,
            boxes: [
              { id: "disc", label: "Working: the discriminant condition as a quadratic in \\(k\\)", answer: equation(`${quadK} = 0`, ["k"]) },
              { id: "k", label: "\\(k =\\)", answer: { type: "set", items: [num(k1), num(k2)] } }
            ],
            rule: { kind: "final", final: "k", marks: 4, method: [{ box: "disc", marks: 2 }] },
            markScheme: [
              `M1 for \\((${kp})^{2} - 4(${kt}) = 0\\)`,
              `A1 for \\(${quadKL} = 0\\)`,
              `M1 for solving their quadratic in \\(k\\)`,
              `A1 for \\(k = ${k1}\\) and \\(k = ${k2}\\)`
            ],
            explanation: `Equal roots need \\(b^{2} - 4ac = 0\\): \\((${kp})^{2} - 4(${kt}) = 0\\). Expanding, \\(${quadKL} = 0\\), which factorises as \\((k ${k1 < 0 ? "+" : "-"} ${Math.abs(k1)})(k ${k2 < 0 ? "+" : "-"} ${Math.abs(k2)}) = 0\\). So \\(k = ${k1}\\) or \\(k = ${k2}\\).`
          }
        ]
      };
    }
    const value = real ? `k < ${k1} or k > ${k2}` : `${k1} < k < ${k2}`;
    const opposite = real ? `${k1} < k < ${k2}` : `k < ${k1} or k > ${k2}`;
    const answerL = real ? `k < ${k1}\\) or \\(k > ${k2}` : `${k1} < k < ${k2}`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `The equation \\(${eqL}\\), where \\(k\\) is a constant, has ${real ? "two distinct real roots" : "no real roots"}. Find the set of possible values of \\(k\\).`,
          boxes: [
            { id: "crit", label: "Working: the critical values of \\(k\\)", answer: { type: "set", items: [num(k1), num(k2)] } },
            { id: "k", label: "", answer: { type: "inequality", variable: "k", value }, commonErrors: [{ match: { type: "inequality", variable: "k", value: opposite }, feedback: `${real ? "Two distinct real roots need \\(b^{2} - 4ac > 0\\)" : "No real roots need \\(b^{2} - 4ac < 0\\)"}: \\(${quadKL}\\) is ${real ? "positive outside" : "negative between"} its roots.` }] }
          ],
          rule: { kind: "final", final: "k", marks: 5, method: [{ box: "crit", marks: 3 }] },
          markScheme: [
            `M1 for \\((${kp})^{2} - 4(${kt}) ${real ? ">" : "<"} 0\\)`,
            `A1 for \\(${quadKL} ${real ? ">" : "<"} 0\\)`,
            `M1 for the critical values \\(${k1}\\) and \\(${k2}\\)`,
            `M1 for choosing the ${real ? "outside" : "inside"} region`,
            `A1 for \\(${answerL}\\)`
          ],
          explanation: `${real ? "Two distinct real roots need" : "No real roots need"} \\(b^{2} - 4ac ${real ? ">" : "<"} 0\\): \\((${kp})^{2} - 4(${kt}) ${real ? ">" : "<"} 0\\), so \\(${quadKL} ${real ? ">" : "<"} 0\\). The critical values are \\(k = ${k1}\\) and \\(k = ${k2}\\). The \\(k^{2}\\) term is positive, so the expression is ${real ? "positive outside" : "negative between"} them: \\(${answerL}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// QD5 · A cubic with a known factor meets the x-axis only once
// ---------------------------------------------------------------------------

/**
 * f(x) = (mx − a)(x² + bx + c) with b² − 4c < 0.
 * easy: m = 1. medium: m = 2 (factor 2x − 1 style). hard: one coefficient of f is unknown; find it first from the factor.
 */
type QD5 = { m: number; a: number; b: number; c: number };

const expandCubic = ({ m, a, b, c }: QD5) => [m, m * b - a, m * c - a * b, -a * c];

export const qd5: Pattern<QD5> = {
  pick(rng, difficulty) {
    const m = difficulty === "medium" ? rng.pick([2, 3]) : 1;
    return { m, a: rng.int(1, 5) * (rng.bool() ? 1 : -1), b: rng.int(-6, 6), c: rng.int(1, 20) };
  },
  accept(v, difficulty) {
    const coeffs = expandCubic(v);
    if (v.b * v.b - 4 * v.c >= 0) return false;
    if (coeffs.slice(1).some((x) => x === 0)) return false;
    if (difficulty === "medium") return reduce(v.a, v.m)[1] === v.m;
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { m, a, b, c } = v;
    const coeffs = expandCubic(v);
    const factorL = m === 1 ? `x ${a < 0 ? "+" : "-"} ${Math.abs(a)}` : `${m}x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`;
    const quadValue = polyText([1, b, c]);
    const quadL = polyL([1, b, c]);
    const disc = b * b - 4 * c;
    const hard = difficulty === "hard";
    const cubicL = hard ? `x^{3} + px^{2} ${coeffs[2] < 0 ? "-" : "+"} ${Math.abs(coeffs[2])}x ${coeffs[3] < 0 ? "-" : "+"} ${Math.abs(coeffs[3])}` : polyL(coeffs);
    const root = fracLatex(a, m);
    return {
      stem: `\\(f(x) = ${cubicL}\\)${hard ? ", where \\(p\\) is a constant." : ""}\nGiven that \\((${factorL})\\) is a factor of \\(f(x)\\),`,
      parts: [
        ...(hard
          ? [
              {
                id: "a",
                label: "(a)",
                stem: "find the value of \\(p\\).",
                boxes: [{ id: "p", label: "\\(p =\\)", answer: num(coeffs[1]) }],
                rule: { kind: "all" as const, marks: 2 },
                markScheme: [`M1 for \\(f(${a}) = 0\\)`, `A1 for \\(p = ${coeffs[1]}\\)`],
                explanation: `By the factor theorem \\(f(${a}) = 0\\): \\(${a ** 3} + ${a * a}p ${coeffs[2] * a < 0 ? "-" : "+"} ${Math.abs(coeffs[2] * a)} ${coeffs[3] < 0 ? "-" : "+"} ${Math.abs(coeffs[3])} = 0\\), so \\(${a * a}p = ${-(a ** 3 + coeffs[2] * a + coeffs[3])}\\) and \\(p = ${coeffs[1]}\\).`
              }
            ]
          : []),
        {
          id: hard ? "b" : "a",
          label: hard ? "(b)" : "(a)",
          stem: `show that the curve \\(y = f(x)\\) crosses the \\(x\\)-axis at only one point. Give the quadratic factor of \\(f(x)\\) and the value of its discriminant.`,
          boxes: [
            { id: "quad", label: `\\(f(x) = (${factorL}) \\times\\)`, answer: { type: "expression", value: quadValue, variables: ["x"], form: "expanded" } },
            { id: "disc", label: "Discriminant of the quadratic factor:", answer: num(disc), commonErrors: [{ match: num(b * b + 4 * c), feedback: "The discriminant is \\(b^{2} - 4ac\\), with a minus sign." }] }
          ],
          rule: { kind: "each", marks: { quad: 2, disc: 2 } },
          markScheme: [
            `M1 for dividing \\(f(x)\\) by \\((${factorL})\\) (or comparing coefficients)`,
            `A1 for the quadratic factor \\(${quadL}\\)`,
            `M1 for its discriminant: \\(${b < 0 ? `(${b})` : b}^{2} - 4 \\times 1 \\times ${c}\\)`,
            `A1 for \\(${disc}\\), which is negative, so the quadratic has no real roots and the only crossing is at \\(x = ${root}\\)`
          ],
          explanation: `Divide \\(f(x)\\) by \\((${factorL})\\): \\(f(x) = (${factorL})(${quadL})\\). The quadratic factor has discriminant \\(${b * b} - ${4 * c} = ${disc}\\), which is negative, so it has no real roots. The only root of \\(f(x) = 0\\) is \\(x = ${root}\\): the curve crosses the \\(x\\)-axis at only one point.`
        }
      ]
    };
  }
};
