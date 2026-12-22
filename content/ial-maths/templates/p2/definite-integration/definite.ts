// DI1: evaluate a definite integral, or find an unknown limit (pattern catalogue: definite-integration.md).
// Spec: 2K Definite integrals.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, sub, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";
import { evalAt, integrate, ratL, termsL, termsV, type Term } from "../../../lib/calculus";

/**
 * easy: ∫ from a to b of a quadratic, exact.
 * medium: ∫ from 1 to s² of p√x + q/x², exact.
 * hard: ∫ from 1 to k of (2x + c) dx = V with k > 1: the quadratic in k, then k.
 */
type Params = { a: number; b: number; p: number; q: number; c: number; s: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: rng.int(-3, 2), b: rng.int(1, 5), p: nz(6), q: nz(8), c: rng.int(-9, 9), s: rng.int(2, 4) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return v.a < v.b;
    if (difficulty === "hard") {
      const K = v.s + v.b; // k from 3 to 9
      const other = -v.c - K;
      return other <= 1 && K * K + v.c * K - 1 - v.c > 0 && v.c !== 0;
    }
    return true;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const f: Term[] = [[Q(3 * v.p), Q(2)], [Q(2 * v.q), Q(1)], [Q(v.c), Q(0)]];
      const F = integrate(f);
      const val = sub(evalAt(F, Q(v.b))!, evalAt(F, Q(v.a))!);
      return {
        stem: `Find the exact value of \\(\\int_{${v.a}}^{${v.b}} (${termsL(f)})\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "f", label: "An integral (no constant):", answer: expr(termsV(F)) },
            { id: "v", label: "Value:", answer: exactQ(val) }
          ],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "f", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(${termsL(F)}\\)`, `M1 A1 (4 in all) for substituting the limits: \\(${ratL(val)}\\)`],
          explanation: `\\(\\left[${termsL(F)}\\right]_{${v.a}}^{${v.b}} = (${ratL(evalAt(F, Q(v.b))!)}) - (${ratL(evalAt(F, Q(v.a))!)}) = ${ratL(val)}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const f: Term[] = [[Q(v.p), Q(1, 2)], [Q(v.q), Q(-2)]];
      const F = integrate(f);
      const top = v.s * v.s;
      const val = sub(evalAt(F, Q(top))!, evalAt(F, Q(1))!);
      return {
        stem: `Find the exact value of \\(\\int_{1}^{${top}} \\left(${termsL(f, { negatives: "fraction" })}\\right)\\,dx\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [
            { id: "f", label: "An integral (no constant):", answer: expr(termsV(F)) },
            { id: "v", label: "Value:", answer: exactQ(val) }
          ],
          rule: { kind: "final", final: "v", marks: 5, method: [{ box: "f", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(${termsL(F, { negatives: "fraction" })}\\)`, `M1 (on the paper) for substituting both limits and subtracting`, `A1 A1 (5 in all) for \\(${ratL(val)}\\)`],
          explanation: `Raise each power by 1 and divide by the new power: \\(\\left[${termsL(F, { negatives: "fraction" })}\\right]_{1}^{${top}} = (${ratL(evalAt(F, Q(top))!)}) - (${ratL(evalAt(F, Q(1))!)}) = ${ratL(val)}\\).`
        }]
      };
    }
    const K = v.s + v.b, c = v.c;
    const V = K * K + c * K - 1 - c;
    const cL = `${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
    const other = -c - K;
    return {
      stem: `Given that \\(k > 1\\) and \\(\\int_{1}^{k} (2x ${cL})\\,dx = ${V}\\), find the value of \\(k\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "q", label: "A quadratic equation in \\(k\\):", answer: { type: "equation", value: `k^2 + ${c}*k - ${1 + c + V} = 0`, variables: ["k"] } },
          { id: "k", label: "\\(k =\\)", answer: { type: "number", value: K } }
        ],
        rule: { kind: "final", final: "k", marks: 4, method: [{ box: "q", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\([x^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}x]_{1}^{k} = k^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}k - ${1 + c}\\), so \\(k^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}k - ${1 + c + V} = 0\\)`.replace("- -", "+ "), `M1 A1 (4 in all) for \\(k = ${K}\\), rejecting \\(k = ${other}\\)`],
        explanation: `\\(\\int_{1}^{k} (2x ${cL})\\,dx = \\left[x^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}x\\right]_{1}^{k} = k^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}k - (${1 + c})\\). Setting this to \\(${V}\\): \\(k^{2} ${c < 0 ? "-" : "+"} ${Math.abs(c)}k - ${1 + c + V} = 0\\), so \\((k - ${K})(k ${other < 0 ? "+" : "-"} ${Math.abs(other)}) = 0\\). As \\(k > 1\\), \\(k = ${K}\\).`.replace(/- -(\d)/g, "+ $1").replace("(k - 0)", "k")
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im2-definite-integration-evaluate",
  subject: "ial-maths",
  paper: 2,
  topic: "definite-integration",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "DI1: evaluate, or an unknown limit",
  ...neatly(pattern)
});
