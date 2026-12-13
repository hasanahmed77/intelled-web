// Surds (pattern catalogue: content/further-pure/analysis/patterns/surds.md), patterns S1–S4.
// Shared by the Paper 1 and Paper 2 templates.
import type { InequalitySpec } from "@/features/marking/types";
import { gcd } from "../../maths-b/lib/number";
import { simplifyRoot, surdLatex } from "../../maths-b/lib/surds";
import { num, type Pattern } from "./logs";

export { simplifyRoot, surdLatex };

/** (A + B√c)/D with D > 0 and no common factor. */
export type Quotient = { A: number; B: number; c: number; D: number };

export function quotient(A: number, B: number, c: number, D: number): Quotient {
  if (D === 0) throw new Error("zero denominator");
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(D)) || 1;
  const s = D < 0 ? -1 : 1;
  return { A: (s * A) / g, B: (s * B) / g, c, D: (s * D) / g };
}

/** (p + q√c) / (r + s√c), rationalised. */
export function divide(p: number, q: number, r: number, s: number, c: number): Quotient {
  // multiply top and bottom by r − s√c
  return quotient(p * r - q * s * c, q * r - p * s, c, r * r - s * s * c);
}

export const quotientValue = (v: Quotient) => (v.A + v.B * Math.sqrt(v.c)) / v.D;

/** "\frac{3 + 2\sqrt{5}}{11}", "4 - \sqrt{3}" */
export function quotientLatex(v: Quotient): string {
  const top = surdLatex(v.A, v.B, v.c);
  return v.D === 1 ? top : `\\frac{${top}}{${v.D}}`;
}

/** As a value string the marking engine reads: "(3 + 2sqrt(5))/11". */
export function quotientExpr(v: Quotient): string {
  const top = sumText(v.A, v.B, v.c);
  return v.D === 1 ? top : `(${top})/${v.D}`;
}

/** p + q√c as plain text the marking engine reads (also shown as the answer): "3 - 2√5", "-√7", "4√3". */
export function sumText(p: number, q: number, c: number): string {
  const root = (k: number) => `${Math.abs(k) === 1 ? "" : Math.abs(k)}√${c}`;
  if (q === 0) return `${p}`;
  if (p === 0) return `${q < 0 ? "-" : ""}${root(q)}`;
  return `${p} ${q < 0 ? "-" : "+"} ${root(q)}`;
}

/** "\sqrt{50}" for k√c written unsimplified (k = 1 gives \sqrt{c}). */
export const rootOf = (k: number, c: number) => `\\sqrt{${k * k * c}}`;

/** k√c in LaTeX: "\sqrt{3}", "-2\sqrt{5}". */
export const surdTerm = (k: number, c: number) => surdLatex(0, k, c);

/** p + q√c as a bracket-free sum in LaTeX: "3 + 2\sqrt{5}", "-1 - \sqrt{2}". */
export const sumLatex = (p: number, q: number, c: number) => surdLatex(p, q, c);

const NON_SQUARES = [2, 3, 5, 6, 7, 10, 11, 13];
const PRIMES = [2, 3, 5, 7];

// ---------------------------------------------------------------------------
// S1 · Rationalise and write in a given form
// ---------------------------------------------------------------------------

/**
 * easy:   k/(r + s√c) = P + Q√c (integers)
 * medium: (p + q√c)/(r + s√c) = (A + B√c)/D
 * hard:   (√(m²c) + p)/(√(n²c) + r), c prime: (A + B√c)/D, also find c
 */
type S1 = { p: number; q: number; r: number; s: number; c: number; m: number; n: number };

export const s1: Pattern<S1> = {
  pick(rng, difficulty) {
    const sign = () => (rng.bool() ? 1 : -1);
    if (difficulty === "easy") return { p: rng.int(1, 12), q: 0, r: rng.int(1, 6), s: sign(), c: rng.pick(NON_SQUARES), m: 1, n: 1 };
    if (difficulty === "medium") return { p: rng.int(1, 9) * sign(), q: rng.int(1, 5) * sign(), r: rng.int(1, 6), s: rng.int(1, 3) * sign(), c: rng.pick(NON_SQUARES), m: 1, n: 1 };
    return { p: rng.int(1, 9) * sign(), q: 1, r: rng.int(1, 9) * sign(), s: 1, c: rng.pick(PRIMES), m: rng.int(1, 5), n: rng.int(2, 5) };
  },
  accept(v, difficulty) {
    const den = v.r * v.r - v.s * v.s * v.c;
    if (den === 0) return false;
    if (difficulty === "easy") {
      // a whole-number answer: the denominator divides k
      return v.p % den === 0 && v.p / Math.abs(den) <= 6 && Math.abs(den) > 1;
    }
    const res = difficulty === "hard" ? divide(v.p, v.m, v.r, v.n, v.c) : divide(v.p, v.q, v.r, v.s, v.c);
    // a real fraction, not something that cancels to a whole number or loses the surd
    return res.D > 1 && res.B !== 0 && res.A !== 0 && res.D <= 60 && Math.abs(res.A) <= 120 && (difficulty !== "hard" || v.m * v.m * v.c > 4);
  },
  build(v, difficulty) {
    const { c } = v;
    if (difficulty === "easy") {
      const { p: k, r, s } = v;
      const den = r * r - s * s * c;
      const res = divide(k, 0, r, s, c);
      const denomL = sumLatex(r, s, c);
      const conjL = sumLatex(r, -s, c);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Without using a calculator, write \\(\\frac{${k}}{${denomL}}\\) in the form \\(a + b\\sqrt{${c}}\\), where \\(a\\) and \\(b\\) are integers.\nShow your working clearly.`,
            boxes: [
              { id: "den", label: `Working: \\((${denomL})(${conjL}) =\\)`, answer: num(den) },
              { id: "a", label: "\\(a =\\)", answer: num(res.A) },
              { id: "b", label: "\\(b =\\)", answer: num(res.B) }
            ],
            rule: { kind: "final", final: ["a", "b"], marks: 3, method: [{ box: "den", marks: 1 }] },
            markScheme: [
              `M1 for multiplying top and bottom by \\(${conjL}\\)`,
              `M1 for the denominator \\(${r * r} - ${s * s * c} = ${den}\\)`,
              `A1 for \\(a = ${res.A}\\) and \\(b = ${res.B}\\)`
            ],
            explanation: `Multiply top and bottom by \\(${conjL}\\). The denominator is \\((${denomL})(${conjL}) = ${r * r} - ${s * s * c} = ${den}\\), with no surd left. So the fraction is \\(\\frac{${k}(${conjL})}{${den}} = ${surdLatex(res.A, res.B, c)}\\): \\(a = ${res.A}\\), \\(b = ${res.B}\\).`
          }
        ]
      };
    }
    const hard = difficulty === "hard";
    const [p, q, r, s] = hard ? [v.p, v.m, v.r, v.n] : [v.p, v.q, v.r, v.s];
    const res = divide(p, q, r, s, c);
    const den = r * r - s * s * c;
    const topL = hard ? `${rootOf(v.m, c)} ${p < 0 ? "-" : "+"} ${Math.abs(p)}` : sumLatex(p, q, c);
    const bottomL = hard ? `${rootOf(v.n, c)} ${r < 0 ? "-" : "+"} ${Math.abs(r)}` : sumLatex(r, s, c);
    const simpleTop = sumLatex(p, q, c);
    const simpleBottom = sumLatex(r, s, c);
    const conjL = sumLatex(r, -s, c);
    const numA = p * r - q * s * c;
    const numB = q * r - p * s;
    // a sign slip: the numerator multiplied by r + s√c while the denominator used the conjugate
    const slipRes = quotient(p * r + q * s * c, q * r + p * s, c, r * r - s * s * c);
    const errors =
      slipRes.A !== res.A
        ? [{ match: num(slipRes.A), feedback: `Multiply the top by the same conjugate as the bottom, \\(${conjL}\\), and take care with the signs: \\(${simpleTop}\\) times \\(${conjL}\\).` }]
        : [];
    const form = hard ? `\\frac{a + b\\sqrt{c}}{d}` : `\\frac{a + b\\sqrt{${c}}}{d}`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Without using a calculator, write \\(\\frac{${topL}}{${bottomL}}\\) in the form \\(${form}\\), where ${hard ? "\\(a\\), \\(b\\) and \\(d\\) are integers with no common factor, \\(d > 0\\), and \\(c\\) is prime" : "\\(a\\), \\(b\\) and \\(d\\) are integers with no common factor and \\(d > 0\\)"}.\nShow your working clearly.`,
          boxes: [
            { id: "den", label: `Working: \\((${simpleBottom})(${conjL}) =\\)`, answer: num(den) },
            { id: "a", label: "\\(a =\\)", answer: num(res.A), commonErrors: errors },
            { id: "b", label: "\\(b =\\)", answer: num(res.B) },
            ...(hard ? [{ id: "c", label: "\\(c =\\)", answer: num(c) }] : []),
            { id: "d", label: "\\(d =\\)", answer: num(res.D) }
          ],
          rule: { kind: "final", final: hard ? ["a", "b", "c", "d"] : ["a", "b", "d"], marks: hard ? 5 : 4, method: [{ box: "den", marks: hard ? 2 : 1 }] },
          markScheme: [
            ...(hard ? [`B1 for simplifying the surds: \\(${rootOf(v.m, c)} = ${surdTerm(v.m, c)}\\) and \\(${rootOf(v.n, c)} = ${surdTerm(v.n, c)}\\)`] : []),
            `M1 for multiplying top and bottom by \\(${conjL}\\), giving the denominator \\(${den}\\)`,
            `M1 for expanding the numerator: \\(${surdLatex(numA, numB, c)}\\) (allow one slip)`,
            `A1 for \\(a = ${res.A}\\), \\(b = ${res.B}\\)${hard ? `, \\(c = ${c}\\)` : ""}, \\(d = ${res.D}\\)`,
            ...(hard ? [`A1 for the fraction fully simplified (no common factor)`] : [])
          ],
          explanation: `${hard ? `First simplify the surds: \\(${rootOf(v.m, c)} = ${surdTerm(v.m, c)}\\) and \\(${rootOf(v.n, c)} = ${surdTerm(v.n, c)}\\), so the fraction is \\(\\frac{${simpleTop}}{${simpleBottom}}\\). ` : ""}Multiply top and bottom by \\(${conjL}\\). Bottom: \\(${r * r} - ${s * s * c} = ${den}\\). Top: \\((${simpleTop})(${conjL}) = ${surdLatex(numA, numB, c)}\\). So the fraction is \\(\\frac{${surdLatex(numA, numB, c)}}{${den}} = ${quotientLatex(res)}\\): \\(a = ${res.A}\\), \\(b = ${res.B}\\)${hard ? `, \\(c = ${c}\\)` : ""}, \\(d = ${res.D}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// S2 · A length from an area, with surds
// ---------------------------------------------------------------------------

/**
 * easy:   rectangle, length r + s√c, area given: width x + y√c
 * medium: triangle, base r + s√c, area given: height x + y√c
 * hard:   rectangle, length s√3 + t√2, area P + Q√6: width x√3 + y√2
 */
type S2 = { r: number; s: number; c: number; x: number; y: number };

export const s2: Pattern<S2> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { r: rng.int(1, 3), s: rng.int(1, 3), c: 6, x: rng.int(1, 6), y: rng.int(-4, 6) };
    return { r: rng.int(1, 9), s: rng.pick([-2, -1, 1, 2, 3]), c: rng.pick(NON_SQUARES.slice(0, 6)), x: rng.int(1, 9), y: rng.pick([-3, -2, -1, 1, 2, 3, 4]) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const D = 3 * v.r * v.r - 2 * v.s * v.s;
      const width = v.x * Math.sqrt(3) + v.y * Math.sqrt(2);
      const P = 3 * v.r * v.x + 2 * v.s * v.y;
      const Q = v.r * v.y + v.s * v.x;
      return D !== 0 && v.y !== 0 && width > 0 && P !== 0 && Q !== 0 && !(v.r === v.x && v.s === v.y);
    }
    const length = v.r + v.s * Math.sqrt(v.c);
    const other = v.x + v.y * Math.sqrt(v.c);
    if (length <= 0 || other <= 0 || v.r * v.r === v.s * v.s * v.c) return false;
    if (difficulty === "medium") {
      // the area ½(r + s√c)(x + y√c) has whole-number parts
      return (v.r * v.x + v.s * v.y * v.c) % 2 === 0 && (v.r * v.y + v.s * v.x) % 2 === 0 && v.r * v.y + v.s * v.x !== 0;
    }
    return v.r * v.y + v.s * v.x !== 0;
  },
  build(v, difficulty) {
    if (difficulty === "hard") {
      const { r: s3, s: t2, x, y } = v;
      // (s3√3 + t2√2)(x√3 + y√2) = 3·s3·x + 2·t2·y + (s3·y + t2·x)√6
      const P = 3 * s3 * x + 2 * t2 * y;
      const Q = s3 * y + t2 * x;
      const D = 3 * s3 * s3 - 2 * t2 * t2;
      const lengthL = `${s3 === 1 ? "" : s3}\\sqrt{3} + ${t2 === 1 ? "" : t2}\\sqrt{2}`;
      const conjL = `${s3 === 1 ? "" : s3}\\sqrt{3} - ${t2 === 1 ? "" : t2}\\sqrt{2}`;
      const areaL = surdLatex(P, Q, 6);
      const widthL = `${x === 1 ? "" : x}\\sqrt{3} ${y < 0 ? "-" : "+"} ${Math.abs(y) === 1 ? "" : Math.abs(y)}\\sqrt{2}`;
      return {
        stem: `A rectangle has length \\((${lengthL})\\) cm and area \\((${areaL})\\) cm².`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Without using a calculator, find the width of the rectangle in the form \\((a\\sqrt{3} + b\\sqrt{2})\\) cm, where \\(a\\) and \\(b\\) are integers.\nShow your working clearly.`,
            boxes: [
              { id: "den", label: `Working: \\((${lengthL})(${conjL}) =\\)`, answer: num(D) },
              { id: "a", label: "\\(a =\\)", answer: num(x) },
              { id: "b", label: "\\(b =\\)", answer: num(y) }
            ],
            rule: { kind: "final", final: ["a", "b"], marks: 4, method: [{ box: "den", marks: 2 }] },
            markScheme: [
              `M1 for width = area ÷ length: \\(\\frac{${areaL}}{${lengthL}}\\)`,
              `M1 for multiplying top and bottom by \\(${conjL}\\), giving the denominator \\(${D}\\)`,
              `M1 for expanding the numerator, using \\(\\sqrt{6} \\times \\sqrt{3} = 3\\sqrt{2}\\) and \\(\\sqrt{6} \\times \\sqrt{2} = 2\\sqrt{3}\\)`,
              `A1 for \\(a = ${x}\\), \\(b = ${y}\\)`
            ],
            explanation: `Width = area ÷ length = \\(\\frac{${areaL}}{${lengthL}}\\). Multiply top and bottom by \\(${conjL}\\): the bottom is \\(${3 * s3 * s3} - ${2 * t2 * t2} = ${D}\\). In the top, \\(\\sqrt{6} \\times \\sqrt{3} = \\sqrt{18} = 3\\sqrt{2}\\) and \\(\\sqrt{6} \\times \\sqrt{2} = \\sqrt{12} = 2\\sqrt{3}\\). Collecting the \\(\\sqrt{3}\\) and \\(\\sqrt{2}\\) terms and dividing by \\(${D}\\) gives \\(${widthL}\\): \\(a = ${x}\\), \\(b = ${y}\\). Check: \\((${lengthL})(${widthL}) = ${areaL}\\).`
          }
        ]
      };
    }
    const { r, s, c, x, y } = v;
    const triangle = difficulty === "medium";
    const P = r * x + s * y * c;
    const Q = r * y + s * x;
    const [areaA, areaB] = triangle ? [P / 2, Q / 2] : [P, Q];
    const D = r * r - s * s * c;
    const baseL = sumLatex(r, s, c);
    const conjL = sumLatex(r, -s, c);
    const areaL = sumLatex(areaA, areaB, c);
    const answerL = sumLatex(x, y, c);
    const halfSlip = divide(areaA, areaB, r, s, c);
    const errors =
      triangle && halfSlip.D === 1
        ? [{ match: num(halfSlip.A), feedback: "The area of a triangle is \\(\\frac{1}{2} \\times\\) base \\(\\times\\) height: the height is \\(\\frac{2 \\times \\text{area}}{\\text{base}}\\)." }]
        : [];
    return {
      stem: triangle
        ? `A triangle has base \\((${baseL})\\) cm and area \\((${areaL})\\) cm².`
        : `A rectangle has length \\((${baseL})\\) cm and area \\((${areaL})\\) cm².`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Without using a calculator, find the ${triangle ? "perpendicular height of the triangle" : "width of the rectangle"} in the form \\((a + b\\sqrt{${c}})\\) cm, where \\(a\\) and \\(b\\) are integers.\nShow your working clearly.`,
          boxes: [
            { id: "den", label: `Working: \\((${baseL})(${conjL}) =\\)`, answer: num(D) },
            { id: "a", label: "\\(a =\\)", answer: num(x), commonErrors: errors },
            { id: "b", label: "\\(b =\\)", answer: num(y) }
          ],
          rule: { kind: "final", final: ["a", "b"], marks: triangle ? 4 : 3, method: [{ box: "den", marks: triangle ? 2 : 1 }] },
          markScheme: [
            triangle
              ? `M1 for \\(\\frac{1}{2}(${baseL})h = ${areaL}\\), so \\(h = \\frac{${sumLatex(P, Q, c)}}{${baseL}}\\)`
              : `M1 for width = area ÷ length: \\(\\frac{${areaL}}{${baseL}}\\)`,
            `M1 for multiplying top and bottom by \\(${conjL}\\), giving the denominator \\(${D}\\)`,
            ...(triangle ? [`M1 for expanding the numerator (allow one slip)`] : []),
            `A1 for \\(a = ${x}\\), \\(b = ${y}\\)`
          ],
          explanation: `${triangle ? `Area = \\(\\frac{1}{2}\\) × base × height, so height = \\(\\frac{2 \\times (${areaL})}{${baseL}} = \\frac{${sumLatex(P, Q, c)}}{${baseL}}\\)` : `Width = area ÷ length = \\(\\frac{${areaL}}{${baseL}}\\)`}. Multiply top and bottom by \\(${conjL}\\): the bottom is \\(${r * r} - ${s * s * c} = ${D}\\), and the top is \\((${sumLatex(P, Q, c)})(${conjL}) = ${sumLatex(P * r - Q * s * c, Q * r - P * s, c)}\\). Dividing by \\(${D}\\) gives \\(${answerL}\\): \\(a = ${x}\\), \\(b = ${y}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// S3 · A linear inequality with surd coefficients
// ---------------------------------------------------------------------------

/**
 * easy:   √c·x − p > q          → x > (p + q)/√c
 * medium: √(m²c)·x − √(n²c) > kx + d with m√c > k
 * hard:   the same with m√c < k: dividing by a negative number reverses the inequality
 */
type S3 = { c: number; m: number; n: number; k: number; d: number; strict: boolean; greater: boolean };

export const s3: Pattern<S3> = {
  pick(rng, difficulty) {
    const c = rng.pick(difficulty === "easy" ? NON_SQUARES : [2, 3, 5]);
    if (difficulty === "easy") return { c, m: 1, n: rng.int(1, 9), k: 0, d: rng.int(1, 12), strict: rng.bool(), greater: rng.bool() };
    return { c, m: rng.int(1, 5), n: rng.int(1, 4), k: rng.int(1, 9), d: rng.int(-6, 9), strict: rng.bool(), greater: rng.bool() };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return (v.n + v.d) % v.c !== 0;
    const coef = v.m * Math.sqrt(v.c) - v.k;
    if (Math.abs(coef) < 0.2) return false;
    if (difficulty === "medium" ? coef <= 0 : coef >= 0) return false;
    const res = divide(v.d, v.n, -v.k, v.m, v.c);
    return v.m * v.m * v.c > 4 && res.B !== 0 && res.D <= 30 && v.d !== 0;
  },
  build(v, difficulty) {
    const { c, strict, greater } = v;
    const op = (g: boolean) => (g ? (strict ? ">" : ">=") : strict ? "<" : "<=");
    const opL = (g: boolean) => (g ? (strict ? ">" : "\\geqslant") : strict ? "<" : "\\leqslant");
    if (difficulty === "easy") {
      const N = v.n + v.d;
      const res = quotient(0, N, c, c);
      const exact = quotientExpr(res);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Solve the inequality \\(\\sqrt{${c}}x - ${v.n} ${opL(greater)} ${v.d}\\).\nGive your answer with a rational denominator.`,
            boxes: [
              {
                id: "x",
                label: "",
                answer: { type: "inequality", variable: "x", value: `x ${op(greater)} ${exact}` },
                commonErrors: [{ match: { type: "inequality", variable: "x", value: `x ${op(greater)} ${N - c}` }, feedback: `\\(\\sqrt{${c}}x\\) means \\(\\sqrt{${c}}\\) multiplied by \\(x\\): divide by \\(\\sqrt{${c}}\\), don't subtract it.` }]
              }
            ],
            rule: { kind: "all", marks: 2 },
            markScheme: [
              `M1 for \\(x ${opL(greater)} \\frac{${N}}{\\sqrt{${c}}}\\)`,
              `A1 for \\(x ${opL(greater)} ${quotientLatex(res)}\\) (any equal exact value)`
            ],
            explanation: `Add ${v.n} to both sides: \\(\\sqrt{${c}}x ${opL(greater)} ${N}\\). \\(\\sqrt{${c}}\\) is positive, so dividing by it keeps the sign: \\(x ${opL(greater)} \\frac{${N}}{\\sqrt{${c}}}\\). Multiply top and bottom by \\(\\sqrt{${c}}\\): \\(x ${opL(greater)} ${quotientLatex(res)}\\).`
          }
        ]
      };
    }
    const { m, n, k, d } = v;
    // (m√c − k)x  >  d + n√c
    const res = divide(d, n, -k, m, c);
    const negative = m * Math.sqrt(c) < k;
    const finalGreater = negative ? !greater : greater;
    const lhsL = `${rootOf(m, c)}x - ${rootOf(n, c)}`;
    const rhsL = `${k === 1 ? "" : k}x ${d < 0 ? "-" : "+"} ${Math.abs(d)}`;
    const coefL = `${surdTerm(m, c)} - ${k}`;
    const rightL = sumLatex(d, n, c);
    const D = m * m * c - k * k;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Without using a calculator, solve the inequality\n\\(${lhsL} ${opL(greater)} ${rhsL}\\)\nGive your answer in the form \\(x ${negative ? "\\ldots" : opL(greater)} \\frac{a + b\\sqrt{${c}}}{d}\\), where \\(a\\), \\(b\\) and \\(d\\) are integers.`,
          boxes: [
            { id: "coef", label: "Working: the coefficient of \\(x\\) after collecting the \\(x\\) terms on the left, with the surds simplified", answer: { type: "exact", value: `${m === 1 ? "" : m}√${c} - ${k}` } },
            {
              id: "x",
              label: "",
              answer: { type: "inequality", variable: "x", value: `x ${op(finalGreater)} ${quotientExpr(res)}` },
              commonErrors: negative
                ? [{ match: { type: "inequality", variable: "x", value: `x ${op(greater)} ${quotientExpr(res)}` }, feedback: `\\(${coefL}\\) is negative (\\(${surdTerm(m, c)} \\approx ${(m * Math.sqrt(c)).toFixed(2)}\\)), so dividing by it reverses the inequality sign.` }]
                : []
            }
          ],
          rule: { kind: "final", final: "x", marks: negative ? 5 : 4, method: [{ box: "coef", marks: 2 }] },
          markScheme: [
            `M1 for simplifying the surds: \\(${rootOf(m, c)} = ${surdTerm(m, c)}\\), \\(${rootOf(n, c)} = ${surdTerm(n, c)}\\)`,
            `M1 for collecting terms: \\((${coefL})x ${opL(greater)} ${rightL}\\)`,
            `M1 for dividing and rationalising: multiplying top and bottom by \\(${surdTerm(m, c)} + ${k}\\)`,
            ...(negative ? [`B1 for reversing the inequality because \\(${coefL} < 0\\)`] : []),
            `A1 for \\(x ${opL(finalGreater)} ${quotientLatex(res)}\\) (any equal exact value)`
          ],
          explanation: `Simplify the surds: \\(${rootOf(m, c)} = ${surdTerm(m, c)}\\) and \\(${rootOf(n, c)} = ${surdTerm(n, c)}\\). Collect the \\(x\\) terms: \\((${coefL})x ${opL(greater)} ${rightL}\\). ${negative ? `\\(${coefL}\\) is negative, so dividing by it reverses the sign: \\(x ${opL(finalGreater)} \\frac{${rightL}}{${coefL}}\\)` : `\\(${coefL}\\) is positive, so dividing keeps the sign: \\(x ${opL(finalGreater)} \\frac{${rightL}}{${coefL}}\\)`}. Multiply top and bottom by \\(${surdTerm(m, c)} + ${k}\\): the bottom is \\(${m * m * c} - ${k * k} = ${D}\\), giving \\(x ${opL(finalGreater)} ${quotientLatex(res)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// S4 · The range of k from a discriminant, in exact surd form
// ---------------------------------------------------------------------------

/**
 * easy/medium: ax² + kx + c = 0 has two distinct real roots (or no real roots): k² > 4ac.
 *   easy: 4ac a perfect square; medium: k = ±2√(ac) simplified.
 * hard: kx² + mx + (k + n) = 0 has two distinct real roots: 4k² + 4nk − m² < 0, k ≠ 0.
 */
type S4 = { a: number; c: number; m: number; n: number; real: boolean };

export const s4: Pattern<S4> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") return { a: 0, c: 0, m: rng.int(1, 8), n: rng.int(-6, 6), real: true };
    return { a: rng.int(1, 6), c: rng.int(1, 12), m: 0, n: 0, real: rng.bool() };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") {
      const disc = v.n * v.n + v.m * v.m;
      return v.n !== 0 && simplifyRoot(disc).m > 1;
    }
    const { k, m } = simplifyRoot(4 * v.a * v.c);
    return difficulty === "easy" ? m === 1 && v.a > 1 : m > 1 && k > 1;
  },
  build(v, difficulty) {
    if (difficulty === "hard") {
      const { m, n } = v;
      // 4k² + 4nk − m² = 0: k = (−n ± √(n² + m²))/2
      const { k: root, m: rad } = simplifyRoot(n * n + m * m);
      const lo = quotient(-n, -root, rad, 2);
      const hi = quotient(-n, root, rad, 2);
      const constL = `k ${n < 0 ? "-" : "+"} ${Math.abs(n)}`;
      const value = `${quotientExpr(lo)} < k < 0 or 0 < k < ${quotientExpr(hi)}`;
      return {
        stem: `The equation \\(kx^{2} + ${m === 1 ? "" : m}x + ${constL} = 0\\), where \\(k\\) is a constant, has two distinct real roots.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the set of possible values of \\(k\\), giving the end points in simplified surd form.",
            boxes: [
              { id: "crit", label: "Working: the critical values of \\(k\\)", answer: { type: "set", items: [{ type: "exact", value: quotientExpr(lo) }, { type: "exact", value: quotientExpr(hi) }] } },
              {
                id: "k",
                label: "",
                answer: { type: "inequality", variable: "k", value },
                commonErrors: [
                  { match: { type: "inequality", variable: "k", value: `${quotientExpr(lo)} < k < ${quotientExpr(hi)}` }, feedback: "When \\(k = 0\\) the equation isn't a quadratic (it has one root), so leave \\(k = 0\\) out." },
                  { match: { type: "inequality", variable: "k", value: `k < ${quotientExpr(lo)} or k > ${quotientExpr(hi)}` }, feedback: "The quadratic in \\(k\\) has a positive \\(k^{2}\\) term, so it is negative between its roots, not outside them." }
                ]
              }
            ],
            rule: { kind: "final", final: "k", marks: 6, method: [{ box: "crit", marks: 3 }] },
            markScheme: [
              `M1 for \\(b^{2} - 4ac > 0\\): \\(${m * m} - 4k(${constL}) > 0\\)`,
              `M1 for a three-term quadratic in \\(k\\): \\(4k^{2} ${n < 0 ? "-" : "+"} ${Math.abs(4 * n)}k - ${m * m} < 0\\)`,
              `A1 for the critical values \\(${quotientLatex(lo)}\\) and \\(${quotientLatex(hi)}\\), surds simplified`,
              `M1 for choosing the inside region`,
              `B1 for \\(k \\neq 0\\)`,
              `A1 for \\(${quotientLatex(lo)} < k < 0\\) or \\(0 < k < ${quotientLatex(hi)}\\) (any equal exact values)`
            ],
            explanation: `Two distinct real roots need \\(b^{2} - 4ac > 0\\): \\(${m * m} - 4k(${constL}) > 0\\), so \\(4k^{2} ${n < 0 ? "-" : "+"} ${Math.abs(4 * n)}k - ${m * m} < 0\\). The quadratic formula gives \\(k = \\frac{${-4 * n} \\pm \\sqrt{${16 * n * n + 16 * m * m}}}{8} = ${quotientLatex(lo)}\\) or \\(${quotientLatex(hi)}\\). A positive \\(k^{2}\\) term means the quadratic is negative between the roots. Also \\(k \\neq 0\\) (otherwise there is no \\(x^{2}\\) term), and 0 lies between the roots, so \\(${quotientLatex(lo)} < k < 0\\) or \\(0 < k < ${quotientLatex(hi)}\\).`
          }
        ]
      };
    }
    const { a, c, real } = v;
    const { k: root, m: rad } = simplifyRoot(4 * a * c);
    const crit = rad === 1 ? `${root}` : sumText(0, root, rad);
    const critL = rad === 1 ? `${root}` : surdTerm(root, rad);
    const value = real ? `k < -${crit} or k > ${crit}` : `-${crit} < k < ${crit}`;
    const opposite = real ? `-${crit} < k < ${crit}` : `k < -${crit} or k > ${crit}`;
    const aL = a === 1 ? "" : `${a}`;
    const answerL = real ? `k < -${critL}\\) or \\(k > ${critL}` : `-${critL} < k < ${critL}`;
    return {
      stem: `The equation \\(${aL}x^{2} + kx + ${c} = 0\\), where \\(k\\) is a constant, has ${real ? "two distinct real roots" : "no real roots"}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the set of possible values of \\(k\\)${rad === 1 ? "" : ", giving the end points in simplified surd form"}.`,
          boxes: [
            { id: "crit", label: "Working: the critical values of \\(k\\)", answer: { type: "set", items: [{ type: "exact", value: `-${crit}` }, { type: "exact", value: crit }] } },
            {
              id: "k",
              label: "",
              answer: { type: "inequality", variable: "k", value } satisfies InequalitySpec,
              commonErrors: [{ match: { type: "inequality", variable: "k", value: opposite }, feedback: `${real ? "Two distinct real roots need \\(b^{2} - 4ac > 0\\)" : "No real roots need \\(b^{2} - 4ac < 0\\)"}: \\(k^{2} ${real ? ">" : "<"} ${4 * a * c}\\) is ${real ? "outside" : "between"} the critical values.` }]
            }
          ],
          rule: { kind: "final", final: "k", marks: 4, method: [{ box: "crit", marks: 2 }] },
          markScheme: [
            `M1 for \\(b^{2} - 4ac ${real ? ">" : "<"} 0\\): \\(k^{2} - ${4 * a * c} ${real ? ">" : "<"} 0\\)`,
            `A1 for the critical values \\(\\pm ${critL}\\)${rad === 1 ? "" : " (surd simplified)"}`,
            `M1 for choosing the ${real ? "outside" : "inside"} region`,
            `A1 for \\(${answerL}\\)`
          ],
          explanation: `${real ? "Two distinct real roots need" : "No real roots need"} \\(b^{2} - 4ac ${real ? ">" : "<"} 0\\): \\(k^{2} - 4 \\times ${a} \\times ${c} ${real ? ">" : "<"} 0\\), so \\(k^{2} ${real ? ">" : "<"} ${4 * a * c}\\). The critical values are \\(k = \\pm\\sqrt{${4 * a * c}}${rad === 1 ? "" : ` = \\pm ${critL}`}${rad === 1 ? ` = \\pm ${critL}` : ""}\\). ${real ? "\\(k^{2}\\) is bigger than this outside the critical values" : "\\(k^{2}\\) is smaller than this between the critical values"}: \\(${answerL}\\).`
        }
      ]
    };
  }
};
