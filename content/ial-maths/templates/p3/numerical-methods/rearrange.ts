// NM3: rearranging f(x) = 0 into x = g(x), and showing a root is right to 3 d.p. (pattern catalogue: numerical-methods.md).
// Spec: 3L Locating roots; iteration.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { polyLatex, sf, type Pattern } from "../../../lib/common";
import { co, safeSf } from "../../../lib/models";
import { safeDp } from "../../../lib/trig";

/**
 * easy: x³ + a x² - b = 0 as x = √(p/(x + q)): find p and q.
 * medium: k eˣ - ax - b = 0 as x = ln(px + q), or a stationary point rearranged.
 * hard: a rearrangement, then the interval and signs that justify a root to 3 d.p.
 */
type Params = { a: number; b: number; k: number; kind: number };

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const choiceOf = (texts: string[]): ChoiceSpec => ({ type: "choice", options: texts.map((text) => ({ id: slug(text), text })), answer: slug(texts[0]) });
const num = (value: number) => ({ type: "number" as const, value });

/** The root of x³ + a x - b = 0 (one real root when a > 0). */
function rootOf(a: number, b: number): number {
  let lo = 0, hi = b;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (m ** 3 + a * m - b > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(2, 12), b: rng.int(2, 24), k: rng.int(2, 5), kind: rng.int(0, 1) }),
  accept(v, difficulty) {
    if (difficulty === "easy") return true;
    if (difficulty === "medium") return true;
    const r = rootOf(v.a, v.b), R = Number(r.toFixed(3)), f = (x: number) => x ** 3 + v.a * x - v.b;
    return r > 0.4 && Math.abs(r - Math.round(r)) > 0.01 && safeDp([r], 3) && safeSf(f(R - 0.0005), 2) && safeSf(f(R + 0.0005), 2) && f(R - 0.0005) < -1e-4 && f(R + 0.0005) > 1e-4;
  },
  build(v, difficulty) {
    const { a, b, k } = v;
    if (difficulty === "easy") {
      if (v.kind === 0) {
        return {
          stem: `The equation \\(x^{3} + ${a}x^{2} - ${b} = 0\\) has a positive root. It can be rearranged into the form \\(x = \\sqrt{\\frac{p}{x + q}}\\), where \\(p\\) and \\(q\\) are constants.`,
          parts: [{
            id: "a", label: "", stem: "Find the values of \\(p\\) and \\(q\\).",
            boxes: [{ id: "p", label: "\\(p =\\)", answer: num(b), commonErrors: [{ match: num(-b), feedback: "Move the constant to the other side: its sign changes." }] }, { id: "q", label: "\\(q =\\)", answer: num(a), commonErrors: [{ match: num(-a), feedback: `Factorise the left-hand side as \\(x^{2}(x + ${a})\\).` }] }],
            rule: { kind: "each", marks: { p: 1, q: 1 } as Record<string, number> },
            markScheme: [`M1 (1 mark) for \\(x^{2}(x + ${a}) = ${b}\\), giving \\(q = ${a}\\)`, `A1 (1 mark) for \\(p = ${b}\\)`],
            explanation: `\\(x^{3} + ${a}x^{2} = ${b}\\), so \\(x^{2}(x + ${a}) = ${b}\\). Divide by the bracket and take the positive square root: \\(x = \\sqrt{\\frac{${b}}{x + ${a}}}\\).`
          }]
        };
      }
      return {
        stem: `The equation \\(x^{3} - ${a}x - ${b} = 0\\) can be rearranged into the form \\(x = \\sqrt{p + \\frac{q}{x}}\\), where \\(p\\) and \\(q\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(p\\) and \\(q\\).",
          boxes: [{ id: "p", label: "\\(p =\\)", answer: num(a), commonErrors: [{ match: num(-a), feedback: "Its sign changes when you move the term to the other side." }] }, { id: "q", label: "\\(q =\\)", answer: num(b), commonErrors: [{ match: num(-b), feedback: "Its sign changes when you move the term to the other side." }] }],
          rule: { kind: "each", marks: { p: 1, q: 1 } as Record<string, number> },
          markScheme: [`M1 (1 mark) for dividing by \\(x\\): \\(x^{2} = ${a} + \\frac{${b}}{x}\\), giving \\(p = ${a}\\)`, `A1 (1 mark) for \\(q = ${b}\\)`],
          explanation: `\\(x^{3} = ${a}x + ${b}\\). Divide by \\(x\\): \\(x^{2} = ${a} + \\frac{${b}}{x}\\). Take the positive square root: \\(x = \\sqrt{${a} + \\frac{${b}}{x}}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      if (v.kind === 0) {
        return {
          stem: `The equation \\(e^{${k}x} - ${a}x - ${b} = 0\\) can be rearranged into the form \\(x = \\frac{1}{p}\\ln(qx + r)\\), where \\(p\\), \\(q\\) and \\(r\\) are integers.`,
          parts: [{
            id: "a", label: "", stem: "Find the values of \\(p\\), \\(q\\) and \\(r\\).",
            boxes: [{ id: "p", label: "\\(p =\\)", answer: num(k) }, { id: "q", label: "\\(q =\\)", answer: num(a) }, { id: "r", label: "\\(r =\\)", answer: num(b), commonErrors: [{ match: num(-b), feedback: "Its sign changes when you move the term to the other side." }] }],
            rule: { kind: "each", marks: { p: 1, q: 1, r: 1 } as Record<string, number> },
            markScheme: [`M1 (on the paper) for \\(e^{${k}x} = ${a}x + ${b}\\)`, `A1 A1 A1 (1 mark each) for \\(p = ${k}\\), \\(q = ${a}\\), \\(r = ${b}\\)`],
            explanation: `\\(e^{${k}x} = ${a}x + ${b}\\). Take \\(\\ln\\): \\(${k}x = \\ln(${a}x + ${b})\\), so \\(x = \\frac{1}{${k}}\\ln(${a}x + ${b})\\).`
          }]
        };
      }
      // dy/dx = k e^{kx} - 2a x - b = 0 → x = (1/k) ln((2a x + b)/k)
      return {
        stem: `The curve \\(y = e^{${k}x} - ${co(a * k)}x^{2} - ${b * k}x\\) has a stationary point with a positive \\(x\\)-coordinate. This \\(x\\)-coordinate satisfies \\(x = \\frac{1}{p}\\ln(qx + r)\\), where \\(p\\), \\(q\\) and \\(r\\) are integers.`,
        parts: [{
          id: "a", label: "", stem: "Find \\(\\frac{dy}{dx}\\), and hence find \\(p\\), \\(q\\) and \\(r\\).",
          boxes: [
            { id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: { type: "expression", value: `${k}*e^(${k}*x) - ${2 * a * k}*x - ${b * k}`, variables: ["x"] } },
            { id: "p", label: "\\(p =\\)", answer: num(k) }, { id: "q", label: "\\(q =\\)", answer: num(2 * a), commonErrors: [{ match: num(2 * a * k), feedback: `Divide every term by \\(${k}\\) before you take \\(\\ln\\).` }] }, { id: "r", label: "\\(r =\\)", answer: num(b), commonErrors: [{ match: num(b * k), feedback: `Divide every term by \\(${k}\\) before you take \\(\\ln\\).` }] }
          ],
          rule: { kind: "each", marks: { d: 2, p: 1, q: 1, r: 1 } as Record<string, number> },
          markScheme: [`M1 A1 (2 marks) for \\(\\frac{dy}{dx} = ${k}e^{${k}x} - ${2 * a * k}x - ${b * k}\\)`, `M1 (on the paper) for \\(e^{${k}x} = ${2 * a}x + ${b}\\)`, `A1 A1 A1 (1 mark each) for \\(p = ${k}\\), \\(q = ${2 * a}\\), \\(r = ${b}\\)`],
          explanation: `\\(\\frac{dy}{dx} = ${k}e^{${k}x} - ${2 * a * k}x - ${b * k} = 0\\). Divide by \\(${k}\\): \\(e^{${k}x} = ${2 * a}x + ${b}\\). Take \\(\\ln\\): \\(x = \\frac{1}{${k}}\\ln(${2 * a}x + ${b})\\).`
        }]
      };
    }
    const r = rootOf(a, b), R = Number(r.toFixed(3)), f = (x: number) => x ** 3 + a * x - b;
    const [lo, hi] = [(R - 0.0005).toFixed(4), (R + 0.0005).toFixed(4)];
    const [fl, fh] = [sf(f(Number(lo)), 2), sf(f(Number(hi)), 2)];
    return {
      stem: `\\(f(x) = ${polyLatex([1, 0, a, -b])}\\). The equation \\(f(x) = 0\\) has one real root, \\(\\alpha\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "\\(f(x) = 0\\) can be written as \\(x = \\frac{p}{x^{2} + q}\\). Find the values of \\(p\\) and \\(q\\).",
          boxes: [{ id: "p", label: "\\(p =\\)", answer: num(b) }, { id: "q", label: "\\(q =\\)", answer: num(a) }],
          rule: { kind: "each", marks: { p: 1, q: 1 } as Record<string, number> },
          markScheme: [`M1 (1 mark) for \\(x(x^{2} + ${a}) = ${b}\\), giving \\(q = ${a}\\)`, `A1 (1 mark) for \\(p = ${b}\\)`],
          explanation: `\\(x^{3} + ${a}x = ${b}\\), so \\(x(x^{2} + ${a}) = ${b}\\) and \\(x = \\frac{${b}}{x^{2} + ${a}}\\).`
        },
        {
          id: "b", label: "(b)", stem: `A student finds \\(\\alpha = ${R.toFixed(3)}\\) to 3 decimal places. Find the two ends of the widest interval of values that round to \\(${R.toFixed(3)}\\), and the value of \\(f\\) at each end to 2 significant figures.`,
          boxes: [
            { id: "l", label: "Lower end:", answer: num(Number(lo)), commonErrors: [{ match: num(Number((R - 0.001).toFixed(3))), feedback: "That interval is too wide. Go half of \\(0.001\\) each way." }] }, { id: "h", label: "Upper end:", answer: num(Number(hi)), commonErrors: [{ match: num(Number((R + 0.001).toFixed(3))), feedback: "That interval is too wide. Go half of \\(0.001\\) each way." }] },
            { id: "fl", label: "\\(f\\) at the lower end:", answer: fl }, { id: "fh", label: "\\(f\\) at the upper end:", answer: fh }
          ],
          rule: { kind: "each", marks: { l: 1, h: 1, fl: 1, fh: 1 } as Record<string, number> },
          markScheme: [`B1 B1 (1 mark each) for \\(${lo}\\) and \\(${hi}\\)`, `M1 A1 (1 mark each) for \\(${fl.value}\\) and \\(${fh.value}\\)`],
          explanation: `Values from \\(${lo}\\) up to \\(${hi}\\) round to \\(${R.toFixed(3)}\\). \\(f(${lo}) = ${fl.value}\\) and \\(f(${hi}) = ${fh.value}\\).`
        },
        {
          id: "c", label: "(c)", stem: "What do these two values show?",
          boxes: [{ id: "w", label: "", answer: choiceOf(["The sign changes and f is continuous, so the root rounds to the student's value", "Both values are close to zero, so the student's value is the exact root", "The sign changes, so there must be two roots in the interval"]) }],
          rule: { kind: "all", marks: 1 }, markScheme: ["A1 (1 mark) for: sign change, \\(f\\) continuous, so \\(\\alpha\\) is in the interval"],
          explanation: `The sign changes and \\(f\\) is continuous, so \\(\\alpha\\) is between \\(${lo}\\) and \\(${hi}\\). Every number in that interval rounds to \\(${R.toFixed(3)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-numerical-rearrange",
  subject: "ial-maths", paper: 3, topic: "numerical-methods", specRefs: ["3L"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "NM3: rearranging, and justifying a root to 3 d.p.",
  ...pattern
});
