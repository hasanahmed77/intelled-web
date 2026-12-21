// SP1: find and classify stationary points (pattern catalogue: stationary-points.md).
// Spec: 2J Stationary points; maxima and minima; the second derivative.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { Q, exactQ, expr, fracLatex, type Pattern } from "../../../lib/common";
import { diff, evalAt, ratL, termsL, termsV, type Term } from "../../../lib/calculus";

/**
 * easy: y = x³ + b x² + c x + d with f′ = 3(x − r)(x − s): both points and the nature of the one at x = r.
 * medium: y = a x^{3/2} − b x (or the negative): the stationary point and its nature.
 * hard: y = x³ + k x² + c x has a stationary point at x = p: find k, then the other stationary x.
 */
type Params = { r: number; s: number; d: number; a: number; m: number; sg: number };

const nature = (answer: "max" | "min"): ChoiceSpec => ({ type: "choice", options: [{ id: "max", text: "Maximum" }, { id: "min", text: "Minimum" }], answer, fixedOrder: true });

const pattern: Pattern<Params> = {
  pick(rng) {
    return { r: rng.int(-5, 5), s: rng.int(-5, 5), d: rng.int(-9, 9), a: rng.int(1, 4), m: rng.int(1, 5), sg: rng.pick([-1, 1]) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.r !== v.s && v.r * v.s !== 0 && (v.r + v.s) % 2 === 0;
    if (difficulty === "hard") return v.r !== 0 && v.s !== 0 && v.s !== v.r * 3 * v.r * -1 && 3 * v.r * v.r !== -v.s * 3 && v.s * v.r !== 0 && v.s !== 3 * v.r * v.r;
    return true;
  },
  build(v, difficulty) {
    const T = (k: Rat2, n: number): Term => [typeof k === "number" ? Q(k) : k, Q(n)];
    if (difficulty === "easy") {
      // f′ = 3x² − 3(r + s)x + 3rs → f = x³ − (3/2)(r + s)x² + 3rs x + d
      const y: Term[] = [T(1, 3), T(Q(-3 * (v.r + v.s), 2), 2), T(3 * v.r * v.s, 1), T(v.d, 0)];
      const yr = evalAt(y, Q(v.r))!, ys = evalAt(y, Q(v.s))!;
      const lo = Math.min(v.r, v.s);
      const at = v.r;
      const nat: "max" | "min" = at === lo ? "max" : "min";
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(y)}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the coordinates of the stationary points of \\(C\\).",
            boxes: [
              { id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(termsV(diff(y))) },
              { id: "p", label: "Stationary point with the smaller \\(x\\):", answer: { type: "tuple", items: lo === v.r ? [exactQ(Q(v.r)), exactQ(yr)] : [exactQ(Q(v.s)), exactQ(ys)] } },
              { id: "q", label: "Stationary point with the larger \\(x\\):", answer: { type: "tuple", items: lo === v.r ? [exactQ(Q(v.s)), exactQ(ys)] : [exactQ(Q(v.r)), exactQ(yr)] } }
            ],
            rule: { kind: "final", final: ["p", "q"], marks: 5, method: [{ box: "d", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{dy}{dx} = ${termsL(diff(y))}\\)`, `M1 (on the paper) for setting it to 0 and solving: \\(x = ${v.r}, ${v.s}\\)`, `A1 A1 (5 in all) for \\((${v.r}, ${ratL(yr)})\\) and \\((${v.s}, ${ratL(ys)})\\)`],
            explanation: `\\(\\frac{dy}{dx} = ${termsL(diff(y))} = 3(x ${v.r < 0 ? "+" : "-"} ${Math.abs(v.r)})(x ${v.s < 0 ? "+" : "-"} ${Math.abs(v.s)})\\), which is 0 at \\(x = ${v.r}\\) and \\(x = ${v.s}\\). Substituting: \\(y = ${ratL(yr)}\\) and \\(y = ${ratL(ys)}\\).`.replace(/x - 0\)/g, "x)").replace(/x \+ 0\)/g, "x)")
          },
          {
            id: "b", label: "(b)", stem: `Use the second derivative to decide the nature of the stationary point where \\(x = ${at}\\).`,
            boxes: [
              { id: "dd", label: `\\(\\frac{d^{2}y}{dx^{2}}\\) at \\(x = ${at}\\):`, answer: exactQ(evalAt(diff(diff(y)), Q(at))!) },
              { id: "n", label: "Nature:", answer: nature(nat) }
            ],
            rule: { kind: "final", final: "n", marks: 2, method: [{ box: "dd", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\frac{d^{2}y}{dx^{2}} = ${termsL(diff(diff(y)))} = ${ratL(evalAt(diff(diff(y)), Q(at))!)}\\)`, `A1 (2 in all) for ${nat === "max" ? "negative, so a maximum" : "positive, so a minimum"}`],
            explanation: `\\(\\frac{d^{2}y}{dx^{2}} = ${termsL(diff(diff(y)))}\\), which is \\(${ratL(evalAt(diff(diff(y)), Q(at))!)}\\) at \\(x = ${at}\\): ${nat === "max" ? "negative, so a maximum" : "positive, so a minimum"}.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // y = sg (2a x^{3/2} − 3a m x): y′ = sg·3a (x^{1/2} − m) = 0 at x = m²; y = sg(2a m³ − 3a m³) = −sg a m³
      const y: Term[] = [[Q(2 * v.a * v.sg), Q(3, 2)], T(-3 * v.a * v.m * v.sg, 1)];
      const X = v.m * v.m, Y = -v.sg * v.a * v.m ** 3;
      const dd = evalAt(diff(diff(y)), Q(X))!;
      const nat: "max" | "min" = v.sg > 0 ? "min" : "max";
      return {
        stem: `The curve \\(C\\) has equation \\(y = ${termsL(y)}\\), \\(x > 0\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the coordinates of the stationary point of \\(C\\).",
            boxes: [
              { id: "d", label: "\\(\\frac{dy}{dx} =\\)", answer: expr(termsV(diff(y))) },
              { id: "p", label: "Stationary point:", answer: { type: "tuple", items: [exactQ(Q(X)), exactQ(Q(Y))] } }
            ],
            rule: { kind: "final", final: "p", marks: 5, method: [{ box: "d", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{dy}{dx} = ${termsL(diff(y))}\\)`, `M1 (on the paper) for \\(\\sqrt{x} = ${v.m}\\)`, `A1 A1 (5 in all) for \\((${X}, ${Y})\\)`],
            explanation: `\\(\\frac{dy}{dx} = ${termsL(diff(y))} = 0\\) when \\(x^{\\frac{1}{2}} = ${v.m}\\), so \\(x = ${X}\\) and \\(y = ${2 * v.a * v.sg}(${X})^{\\frac{3}{2}} ${-3 * v.a * v.m * v.sg < 0 ? "-" : "+"} ${Math.abs(3 * v.a * v.m)}(${X}) = ${Y}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Determine the nature of this stationary point.",
            boxes: [
              { id: "dd", label: "\\(\\frac{d^{2}y}{dx^{2}}\\) there:", answer: exactQ(dd) },
              { id: "n", label: "Nature:", answer: nature(nat) }
            ],
            rule: { kind: "final", final: "n", marks: 2, method: [{ box: "dd", marks: 1 }] },
            markScheme: [`M1 (1 mark) for \\(\\frac{d^{2}y}{dx^{2}} = ${termsL(diff(diff(y)))} = ${ratL(dd)}\\)`, `A1 (2 in all) for a ${nat === "max" ? "maximum" : "minimum"}`],
            explanation: `\\(\\frac{d^{2}y}{dx^{2}} = ${termsL(diff(diff(y)))} = ${ratL(dd)}\\) at \\(x = ${X}\\): ${nat === "max" ? "negative, so a maximum" : "positive, so a minimum"}.`
          }
        ]
      };
    }
    // y = x³ + k x² + c x, c = s, stationary at x = p = r: 3p² + 2kp + c = 0 → k = −(3p² + c)/(2p). Other root: c/(3p).
    const p = v.r, c = v.s;
    const k = Q(-(3 * p * p + c), 2 * p);
    const other = Q(c, 3 * p);
    const cL = `${c < 0 ? "-" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}x`;
    return {
      stem: `The curve \\(C\\) has equation \\(y = x^{3} + kx^{2} ${cL}\\), where \\(k\\) is a constant. \\(C\\) has a stationary point where \\(x = ${p}\\).`,
      parts: [
        {
          id: "a", label: "", stem: "Find \\(k\\), and the \\(x\\)-coordinate of the other stationary point.",
          boxes: [
            { id: "k", label: "\\(k =\\)", answer: exactQ(k) },
            { id: "x", label: "Other stationary point: \\(x =\\)", answer: exactQ(other) }
          ],
          rule: { kind: "each", marks: { k: 3, x: 2 } },
          markScheme: [`M1 (on the paper) for \\(\\frac{dy}{dx} = 3x^{2} + 2kx ${c < 0 ? "-" : "+"} ${Math.abs(c)}\\)`, `M1 A1 (3 marks) for \\(${3 * p * p} ${2 * p < 0 ? "-" : "+"} ${Math.abs(2 * p)}k ${c < 0 ? "-" : "+"} ${Math.abs(c)} = 0\\), \\(k = ${fracLatex(k[0], k[1])}\\)`, `M1 A1 (2 marks) for \\(x = ${fracLatex(other[0], other[1])}\\)`],
          explanation: `\\(\\frac{dy}{dx} = 3x^{2} + 2kx ${c < 0 ? "-" : "+"} ${Math.abs(c)}\\). At \\(x = ${p}\\): \\(${3 * p * p} ${2 * p < 0 ? "-" : "+"} ${Math.abs(2 * p)}k ${c < 0 ? "-" : "+"} ${Math.abs(c)} = 0\\), so \\(k = ${fracLatex(k[0], k[1])}\\). The roots of \\(3x^{2} + 2kx ${c < 0 ? "-" : "+"} ${Math.abs(c)} = 0\\) multiply to \\(${fracLatex(c, 3)}\\), so the other is \\(x = \\frac{${c}}{3 \\times ${p}} = ${fracLatex(other[0], other[1])}\\).`.replace("3 \\times -", "3 \\times (-").replace(/(\\times \(-\d+)\}/, "$1)}")
        }
      ]
    };
  }
};
type Rat2 = number | [number, number];

export default defineTemplate<Params>({
  id: "im2-stationary-points-classify",
  subject: "ial-maths",
  paper: 2,
  topic: "stationary-points",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SP1: find and classify stationary points",
  ...pattern
});
