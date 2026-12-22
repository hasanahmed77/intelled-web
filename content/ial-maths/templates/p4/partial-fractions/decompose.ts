// PF1 + PF2: partial fractions with distinct and repeated linear factors (pattern catalogue: partial-fractions.md).
// Spec: 4B Partial fractions.
import { defineTemplate } from "@/features/content/template";
import { gcd, polyAdd, polyLatex, polyMul, type Pattern } from "../../../lib/common";

/**
 * easy: two distinct factors.
 * medium: three distinct factors, or a repeated factor.
 * hard: a top-heavy fraction: a whole-number part first.
 */
type Params = { kind: number; A: number; B: number; C: number; f: number[]; g: number[]; h: number[] };

const num = (value: number) => ({ type: "number" as const, value });
const scale = (p: number[], k: number) => p.map((c) => c * k);
const F = (p: number[]) => polyLatex(p);
/** The x that makes a linear factor zero, in LaTeX. */
const rootL = (p: number[]) => { const g = gcd(p[1], p[0]), n = -p[1] / g, d = p[0] / g; return d === 1 ? `${n}` : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`; };
const term = (k: number, d: string, first = false) => `${k < 0 ? (first ? "-" : "- ") : first ? "" : "+ "}\\frac{${Math.abs(k)}}{${d}}`;

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    const lin = () => [rng.pick([1, 1, 2, 3]), nz(5)];
    return { kind: rng.int(0, 1), A: nz(6), B: nz(6), C: nz(6), f: lin(), g: lin(), h: lin() };
  },
  accept(v, difficulty) {
    const ok = (p: number[]) => gcd(p[0], p[1]) === 1;
    const diff = (p: number[], q: number[]) => p[0] * q[1] !== p[1] * q[0];
    if (!ok(v.f) || !ok(v.g) || !diff(v.f, v.g)) return false;
    if (difficulty === "medium" && v.kind === 0) return ok(v.h) && diff(v.f, v.h) && diff(v.g, v.h) && v.f[0] * v.g[0] * v.h[0] <= 4;
    return v.f[0] * v.g[0] <= 6;
  },
  build(v, difficulty) {
    const { A, B, C, f, g, h } = v;
    const [Lf, Lg, Lh] = [F(f), F(g), F(h)];
    const box = (id: string, value: number, extra: object = {}) => ({ id, label: `\\(${id.toUpperCase()} =\\)`, answer: num(value), ...extra });
    if (difficulty === "easy") {
      const top = polyAdd(scale(g, A), scale(f, B));
      return {
        stem: `\\(\\frac{${polyLatex(top)}}{(${Lf})(${Lg})} = \\frac{A}{${Lf}} + \\frac{B}{${Lg}}\\), where \\(A\\) and \\(B\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(A\\) and \\(B\\).",
          boxes: [box("a", A, A === B ? {} : { commonErrors: [{ match: num(B), feedback: `\\(A\\) goes over \\(${Lf}\\). Check which value of \\(x\\) you used.` }] }), box("b", B)],
          rule: { kind: "each", marks: { a: 2, b: 1 } },
          markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`],
          explanation: `Multiply by \\((${Lf})(${Lg})\\): \\(${polyLatex(top)} = A(${Lg}) + B(${Lf})\\). Put \\(x = ${rootL(f)}\\) to remove the \\(B\\) term: \\(A = ${A}\\). Put \\(x = ${rootL(g)}\\) to remove the \\(A\\) term: \\(B = ${B}\\).`
        }]
      };
    }
    if (difficulty === "medium" && v.kind === 0) {
      const top = polyAdd(polyAdd(scale(polyMul(g, h), A), scale(polyMul(f, h), B)), scale(polyMul(f, g), C));
      return {
        stem: `\\(\\frac{${polyLatex(top)}}{(${Lf})(${Lg})(${Lh})} = \\frac{A}{${Lf}} + \\frac{B}{${Lg}} + \\frac{C}{${Lh}}\\), where \\(A\\), \\(B\\) and \\(C\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(A\\), \\(B\\) and \\(C\\).",
          boxes: [box("a", A), box("b", B), box("c", C)],
          rule: { kind: "each", marks: { a: 2, b: 1, c: 1 } },
          markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`, `A1 (1 mark) for \\(C = ${C}\\)`],
          explanation: `Multiply by the whole denominator: \\(${polyLatex(top)} = A(${Lg})(${Lh}) + B(${Lf})(${Lh}) + C(${Lf})(${Lg})\\). Put \\(x = ${rootL(f)}\\): \\(A = ${A}\\). Put \\(x = ${rootL(g)}\\): \\(B = ${B}\\). Put \\(x = ${rootL(h)}\\): \\(C = ${C}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const top = polyAdd(polyAdd(scale(polyMul(g, g), A), scale(polyMul(f, g), B)), scale(f, C));
      return {
        stem: `\\(\\frac{${polyLatex(top)}}{(${Lf})(${Lg})^{2}} = \\frac{A}{${Lf}} + \\frac{B}{${Lg}} + \\frac{C}{(${Lg})^{2}}\\), where \\(A\\), \\(B\\) and \\(C\\) are constants.`,
        parts: [{
          id: "a", label: "", stem: "Find the values of \\(A\\), \\(B\\) and \\(C\\).",
          boxes: [box("a", A), box("b", B), box("c", C)],
          rule: { kind: "each", marks: { a: 2, b: 1, c: 1 } },
          markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(C = ${C}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`],
          explanation: `Multiply by the whole denominator: \\(${polyLatex(top)} = A(${Lg})^{2} + B(${Lf})(${Lg}) + C(${Lf})\\). Put \\(x = ${rootL(f)}\\): \\(A = ${A}\\). Put \\(x = ${rootL(g)}\\): \\(C = ${C}\\). Then compare the \\(x^{2}\\) terms: \\(${top.length === 3 ? top[0] : 0} = ${g[0] * g[0]}A + ${f[0] * g[0]}B\\), so \\(B = ${B}\\).`.replace(/ 1([AB])/g, " $1")
        }]
      };
    }
    // hard: C + A/f + B/g, or C + A/g + B/g²
    const rep = v.kind === 1;
    const den = rep ? polyMul(g, g) : polyMul(f, g);
    const top = rep ? polyAdd(polyAdd(scale(den, C), scale(g, A)), [B]) : polyAdd(polyAdd(scale(den, C), scale(g, A)), scale(f, B));
    const denL = rep ? `(${Lg})^{2}` : `(${Lf})(${Lg})`;
    const form = rep ? `A + \\frac{B}{${Lg}} + \\frac{C}{(${Lg})^{2}}` : `A + \\frac{B}{${Lf}} + \\frac{C}{${Lg}}`;
    const rest = rep ? polyAdd(scale(g, A), [B]) : polyAdd(scale(g, A), scale(f, B));
    const how = rep
      ? `Put \\(x = ${rootL(g)}\\) in \\(${polyLatex(rest)} = B(${Lg}) + C\\): \\(C = ${B}\\). Compare the \\(x\\) terms: \\(B = ${A}\\).`
      : `Put \\(x = ${rootL(f)}\\) in \\(${polyLatex(rest)} = B(${Lg}) + C(${Lf})\\): \\(B = ${A}\\). Put \\(x = ${rootL(g)}\\): \\(C = ${B}\\).`;
    return {
      stem: `\\(\\frac{${polyLatex(top)}}{${denL}} = ${form}\\), where \\(A\\), \\(B\\) and \\(C\\) are constants.`,
      parts: [{
        id: "a", label: "", stem: "Find the values of \\(A\\), \\(B\\) and \\(C\\).",
        boxes: [box("a", C), box("b", A), box("c", B)],
        rule: { kind: "each", marks: { a: 1, b: 2, c: 1 } },
        markScheme: [`B1 (1 mark) for \\(A = ${C}\\)`, `M1 A1 (2 marks) for a correct method and \\(B = ${A}\\)`, `A1 (1 mark) for \\(C = ${B}\\)`],
        explanation: `The top and bottom have the same degree, so divide first. The \\(x^{2}\\) terms give \\(A = \\frac{${top[0]}}{${den[0]}} = ${C}\\). What is left on top is \\(${polyLatex(rest)}\\). ${how} So the answer is \\(${C} ${term(A, rep ? Lg : Lf)} ${term(B, rep ? `(${Lg})^{2}` : Lg)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-partial-fractions-decompose",
  subject: "ial-maths", paper: 4, topic: "partial-fractions", specRefs: ["4B"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PF1 + PF2: distinct, repeated and top-heavy",
  ...pattern
});
