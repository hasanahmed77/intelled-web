// Solving quadratics exactly (spec 1C; the roots step of QD1/QD3 in quadratics.md): factorising,
// completing the square, the formula with surd answers.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { Q, exactQ, fracLatex, polyLatex, type Pattern } from "../../../lib/common";

/** a x² + b x + c = 0. Easy: rational roots; medium/hard: (−b ± √D)/2a with D not a square. */
type Params = { a: number; b: number; c: number };

function simplifySurd(n: number): [number, number] {
  let out = 1;
  let rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}
/** a(x − r1)(x − r2) with integer brackets: 3(x + 3)(x + 1), (3x − 7)(x + 3). */
function factored(a: number, r1: [number, number], r2: [number, number]) {
  const br = ([p, q]: [number, number]) => `(${q === 1 ? "" : q}x ${p < 0 ? "+" : "-"} ${Math.abs(p)})`;
  const k = a / (r1[1] * r2[1]);
  return `${k === 1 ? "" : k === -1 ? "-" : k}${br(r1)}${br(r2)}`;
}
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Roots as LaTeX and engine text, in the simplest form (p ± q√r)/s. */
function roots(v: Params) {
  const D = v.b * v.b - 4 * v.a * v.c;
  const s = Math.round(Math.sqrt(D));
  if (s * s === D) {
    const r1 = Q(-v.b - s, 2 * v.a);
    const r2 = Q(-v.b + s, 2 * v.a);
    return { rational: true as const, D, list: [r1, r2] };
  }
  const [q0, r] = simplifySurd(D);
  let p = -v.b;
  let q = q0;
  let den = 2 * v.a;
  const g = gcd(gcd(p, q), den);
  p /= g; q /= g; den /= g;
  if (den < 0) { p = -p; den = -den; }
  return { rational: false as const, D, p, q, r, den };
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      // (m x − n)(x − t)
      const m = rng.pick([1, 2, 3]);
      const n = rng.int(-7, 7);
      const t = rng.int(-6, 6);
      return { a: m, b: -(m * t + n), c: n * t };
    }
    if (difficulty === "medium") return { a: 1, b: rng.int(-10, 10), c: rng.int(-12, 12) };
    return { a: rng.pick([-3, -2, 2, 3, 4, 5]), b: rng.int(-9, 9), c: rng.int(-9, 9) };
  },
  accept(v) {
    if (v.c === 0 || v.b === 0) return false;
    const D = v.b * v.b - 4 * v.a * v.c;
    if (D <= 0) return false;
    const R = roots(v);
    if (R.rational) return R.list[0][0] * R.list[1][1] !== R.list[1][0] * R.list[0][1];
    // the surd must simplify (√D = q√r with q > 1), the step students lose marks on
    return simplifySurd(D)[0] > 1 && R.r > 1;
  },
  build(v) {
    const R = roots(v);
    const eqL = `${polyLatex([v.a, v.b, v.c])} = 0`;
    if (R.rational) {
      const [r1, r2] = R.list.sort((x, y) => x[0] / x[1] - y[0] / y[1]);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Solve \\(${eqL}\\).`,
            boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(r1), exactQ(r2)] } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`2 marks for \\(x = ${fracLatex(r1[0], r1[1])}\\) and \\(x = ${fracLatex(r2[0], r2[1])}\\) (M1 A1 on the paper: a method such as factorising, then both roots)`],
            explanation: `Factorise: \\(${polyLatex([v.a, v.b, v.c])} = ${factored(v.a, r1, r2)}\\). A product is zero when one of its brackets is zero, so \\(x = ${fracLatex(r1[0], r1[1])}\\) or \\(x = ${fracLatex(r2[0], r2[1])}\\).`
          }
        ]
      };
    }
    const { p, q, r, den, D } = R;
    const surd = `${q === 1 ? "" : q}\\sqrt{${r}}`;
    const L = den === 1 ? `${p === 0 ? "" : p} \\pm ${surd}` : `\\frac{${p === 0 ? "" : p} \\pm ${surd}}{${den}}`;
    const spec = (sgn: number): ExactSpec => ({ type: "exact", value: `(${p} + (${sgn * q})*sqrt(${r}))/${den}`, simplestSurd: true });
    const wrongSign = (sgn: number): ExactSpec => ({ type: "exact", value: `(${-p} + (${sgn * q})*sqrt(${r}))/${den}` });
    const how = v.a === 1 ? "completing the square" : "the quadratic formula";
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve \\(${eqL}\\), giving your answers as simplified surds.`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: [spec(-1), spec(1)] }, commonErrors: [{ match: { type: "set", items: [wrongSign(-1), wrongSign(1)] }, feedback: "The formula starts with \\(-b\\): check the sign." }] }],
          rule: { kind: "all", marks: v.a === 1 ? 2 : 3 },
          markScheme: [`${v.a === 1 ? 2 : 3} marks for \\(x = ${L}\\), both roots exact with the surd simplified (M1 ${v.a === 1 ? "A1" : "A1 A1"} on the paper: ${how}, then the roots)`],
          explanation:
            v.a === 1
              ? `Complete the square: \\(\\left(x ${v.b < 0 ? "-" : "+"} ${fracLatex(Math.abs(v.b), 2)}\\right)^{2} = ${fracLatex(D, 4)}\\), so \\(x = ${fracLatex(-v.b, 2)} \\pm \\sqrt{${fracLatex(D, 4)}}\\). In simplest form, \\(x = ${L}\\).`
              : `Use \\(x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}\\) with \\(a = ${v.a}\\), \\(b = ${v.b}\\), \\(c = ${v.c}\\): \\(b^{2} - 4ac = ${D}\\), so \\(x = \\frac{${-v.b} \\pm \\sqrt{${D}}}{${2 * v.a}}\\), which simplifies to \\(x = ${L}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-quadratics-solve",
  subject: "ial-maths",
  paper: 1,
  topic: "quadratics",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "Solving quadratics exactly (the roots step in QD1 and QD3)",
  ...pattern
});
