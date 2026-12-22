// DF2: points where a curve has a given gradient, or a constant from a gradient (pattern catalogue: differentiation.md).
// Spec: 1M Differentiation; gradients.
import { defineTemplate } from "@/features/content/template";
import { Q, div, exactQ, expr, fracLatex, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { diff, termsL, termsV, type Term } from "../../../lib/calculus";

/**
 * easy: y = a x² + b x + c: the point where the gradient is m.
 * medium: a cubic: the two x where the gradient is m.
 * hard: y = x³ + k x² + c x + d with gradient m at x = p: find k, then the other x with gradient m.
 */
type Params = { a: number; b: number; c: number; d: number; p: number; q: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(4), b: rng.int(-8, 8), c: rng.int(-9, 9), d: rng.int(-9, 9), p: rng.int(-4, 4), q: rng.int(-4, 4) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.p < v.q && (v.p + v.q) % 2 === 0;
    if (difficulty === "hard") return v.b !== 0 && v.p !== 0 && (-2 * v.b - 3 * v.p) !== 3 * v.p;
    return v.p !== 0;
  },
  build(v, difficulty) {
    const T = (k: number, n: number): Term => [Q(k), Q(n)];
    if (difficulty === "easy") {
      const y: Term[] = [T(v.a, 2), T(v.b, 1), T(v.c, 0)];
      const m = 2 * v.a * v.p + v.b;
      const Y = v.a * v.p * v.p + v.b * v.p + v.c;
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(y)}\\). The point \\(P\\) on \\(C\\) is where the gradient of \\(C\\) is \\(${m}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the coordinates of \\(P\\).",
            boxes: [
              { id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(termsV(diff(y))) },
              { id: "p", label: "\\(P =\\)", answer: { type: "tuple", items: [exactQ(Q(v.p)), exactQ(Q(Y))] } }
            ],
            rule: { kind: "final", final: "p", marks: 4, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\frac{dy}{dx} = ${termsL(diff(y))}\\)`, `M1 A1 (3 marks) for \\(${termsL(diff(y))} = ${m}\\), \\(x = ${v.p}\\)`, `A1 (4 in all) for \\(P(${v.p}, ${Y})\\)`],
            explanation: `\\(\\frac{dy}{dx} = ${termsL(diff(y))}\\). Set it equal to \\(${m}\\): \\(x = ${v.p}\\). Then \\(y = ${Y}\\), so \\(P(${v.p}, ${Y})\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // dy/dx = 3(x − p)(x − q) + m  →  y = x³ − (3/2)(p + q)x² + (3pq + m)x + d
      const m = v.b;
      const y: Term[] = [T(1, 3), T((-3 * (v.p + v.q)) / 2, 2), T(3 * v.p * v.q + m, 1), T(v.d, 0)];
      const dy = diff(y);
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(y)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the \\(x\\)-coordinates of the points on \\(C\\) where the gradient is \\(${m}\\).`,
            boxes: [
              { id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(termsV(dy)) },
              { id: "xs", label: "\\(x =\\)", answer: { type: "set", items: [exactQ(Q(v.p)), exactQ(Q(v.q))] } }
            ],
            rule: { kind: "final", final: "xs", marks: 4, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\frac{dy}{dx} = ${termsL(dy)}\\)`, `M1 (on the paper) for setting \\(\\frac{dy}{dx} = ${m}\\) and solving the quadratic`, `A1 A1 (4 in all) for \\(x = ${v.p}\\) and \\(x = ${v.q}\\)`],
            explanation: `\\(\\frac{dy}{dx} = ${termsL(dy)}\\). Setting it equal to \\(${m}\\): \\(${termsL(dy.map(([k, n]) => (n[0] === 0 ? [[k[0] - m * k[1], k[1]], n] : [k, n]) as Term))} = 0\\), which is \\(3(x ${v.p < 0 ? "+" : "-"} ${Math.abs(v.p)})(x ${v.q < 0 ? "+" : "-"} ${Math.abs(v.q)}) = 0\\). So \\(x = ${v.p}\\) or \\(x = ${v.q}\\).`
          }
        ]
      };
    }
    // y = x³ + k x² + c x + d; m = 3p² + 2kp + c; other root x2 = −2k/3 − p
    const k = v.b;
    const m = 3 * v.p * v.p + 2 * k * v.p + v.c;
    const x2 = div(Q(-2 * k - 3 * v.p), Q(3));
    const y: Term[] = [T(1, 3), T(v.c, 1), T(v.d, 0)];
    const shown = `x^{3} + kx^{2}${termsL(y.slice(1)).startsWith("-") ? " " : " + "}${termsL(y.slice(1))}`.replace("+ -", "- ");
    return {
      stem: `The curve \\(C\\) has equation \\(y = ${shown}\\), with \\(k\\) constant. At \\(x = ${v.p}\\), \\(C\\) has gradient \\(${m}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the value of \\(k\\).",
          boxes: [{ id: "k", label: "\\(k =\\)", answer: exactQ(Q(k)) }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(\\frac{dy}{dx} = 3x^{2} + 2kx ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\)`, `M1 A1 (3 marks) for \\(${3 * v.p * v.p} ${2 * v.p < 0 ? "-" : "+"} ${Math.abs(2 * v.p)}k ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)} = ${m}\\), \\(k = ${k}\\)`],
          explanation: `\\(\\frac{dy}{dx} = 3x^{2} + 2kx ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\). At \\(x = ${v.p}\\): \\(${3 * v.p * v.p} ${2 * v.p < 0 ? "-" : "+"} ${Math.abs(2 * v.p)}k ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)} = ${m}\\), so \\(k = ${k}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the \\(x\\)-coordinate of the other point on \\(C\\) where the gradient is \\(${m}\\).`,
          boxes: [{ id: "x", label: "\\(x =\\)", answer: exactQ(x2) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 A1 (2 marks) for solving \\(3x^{2} ${2 * k < 0 ? "-" : "+"} ${Math.abs(2 * k)}x ${v.c - m < 0 ? "-" : "+"} ${Math.abs(v.c - m)} = 0\\): \\(x = ${fracLatex(x2[0], x2[1])}\\)`],
          explanation: `\\(3x^{2} ${2 * k < 0 ? "-" : "+"} ${Math.abs(2 * k)}x ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)} = ${m}\\) gives \\(3x^{2} ${2 * k < 0 ? "-" : "+"} ${Math.abs(2 * k)}x ${v.c - m < 0 ? "-" : "+"} ${Math.abs(v.c - m)} = 0\\). One root is \\(x = ${v.p}\\), so it factorises as \\((x ${v.p < 0 ? "+" : "-"} ${Math.abs(v.p)})(3x ${-3 * x2[0] / x2[1] < 0 ? "-" : "+"} ${Math.abs((3 * x2[0]) / x2[1])}) = 0\\): the other is \\(x = ${fracLatex(x2[0], x2[1])}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-differentiation-gradient-point",
  subject: "ial-maths",
  paper: 1,
  topic: "differentiation",
  specRefs: ["1M"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DF2: a point with a given gradient",
  ...neatly(pattern)
});
