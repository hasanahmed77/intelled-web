// PC1: find a cubic from where its graph meets the axes (pattern catalogue: polynomials-and-curve-sketching.md).
// Spec: 1F Polynomials, factorised cubics; 1G curve sketching.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, expr, fracLatex, polyLatex, polyMul, type Pattern } from "../../../lib/common";

/** f(x) = k (x − a)² (x − b): touches the x-axis at a, crosses at b; a point (p, f(p)) fixes k. */
type Params = { k: number; a: number; b: number; p: number };

const br = (r: number) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : "-"} ${Math.abs(r)})`);
/** The factors: x²(x − b), x(x − a)² or (x − a)²(x − b). */
const factorsL = (v: Params) => (v.a === 0 ? `x^{2}${br(v.b)}` : v.b === 0 ? `x${br(v.a)}^{2}` : `${br(v.a)}^{2}${br(v.b)}`);
const f = (v: Params, x: number) => v.k * (x - v.a) ** 2 * (x - v.b);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      // touches at the origin, or crosses at the origin and touches elsewhere; x³ coefficient ±1
      const r = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
      return rng.bool() ? { k: rng.pick([1, -1]), a: 0, b: r, p: 0 } : { k: rng.pick([1, -1]), a: r, b: 0, p: 0 };
    }
    if (difficulty === "medium") return { k: rng.pick([2, 3, 4, 5]), a: 0, b: rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), p: rng.pick([-2, -1, 1, 2, 3]) };
    return { k: rng.pick([-3, -2, -1]) * rng.pick([1, 2]), a: rng.pick([-3, -2, -1, 1, 2, 3]), b: rng.int(-5, 5), p: 0 };
  },
  accept(v, difficulty) {
    if (v.a === v.b) return false;
    if (difficulty === "medium") return v.p !== v.b && v.p !== v.a;
    if (difficulty === "hard") return v.b !== 0 && Math.abs(f(v, 0)) <= 120;
    return true;
  },
  build(v, difficulty) {
    const poly = polyMul(polyMul([1, -v.a], [1, -v.a]), [v.k, -v.k * v.b]);
    const formL = `${v.k === 1 ? "" : v.k === -1 ? "-" : v.k}${factorsL(v)}`;
    const point: [number, number] = [v.p, f(v, v.p)];
    const facts =
      difficulty === "easy"
        ? `touches the \\(x\\)-axis at ${v.a === 0 ? "the origin" : `\\((${v.a}, 0)\\)`} and crosses it at ${v.b === 0 ? "the origin" : `\\((${v.b}, 0)\\)`}. The coefficient of \\(x^{3}\\) in \\(f(x)\\) is \\(${v.k}\\).`
        : difficulty === "medium"
          ? `touches the \\(x\\)-axis at the origin, crosses it at \\((${v.b}, 0)\\) and passes through the point \\((${point[0]}, ${point[1]})\\).`
          : `touches the \\(x\\)-axis at \\((${v.a}, 0)\\), crosses it at \\((${v.b}, 0)\\) and crosses the \\(y\\)-axis at \\((0, ${point[1]})\\).`;
    const unsquared = polyMul([1, -v.a], [v.k, -v.k * v.b]);
    return {
      stem: `A cubic curve \\(y = f(x)\\) meets the \\(x\\)-axis at exactly two points: it ${facts}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(f(x)\\). You may leave it in factorised form.`,
          boxes: [
            { id: "k", label: `\\(f(x) = k${factorsL(v)}\\) with \\(k =\\)`, answer: exactQ(Q(v.k)) },
            { id: "f", label: "\\(f(x) =\\)", answer: expr(`${v.k}*(x - (${v.a}))^2*(x - (${v.b}))`), commonErrors: [{ match: expr(`(${unsquared[0]})*x^2 + (${unsquared[1]})*x + (${unsquared[2]})`), feedback: "Where the curve touches the axis the root is repeated, so its factor is squared." }] }
          ],
          rule: { kind: "final", final: "f", marks: 3, method: [{ box: "k", marks: 2 }] },
          markScheme: [
            `M1 for the form \\(k${factorsL(v)}\\) (the touching root squared), M1 for using the ${difficulty === "easy" ? "\\(x^{3}\\) coefficient" : "given point"} to find \\(k = ${v.k}\\) (2 marks with the \\(k\\) box)`,
            `A1 (3 in all) for \\(f(x) = ${formL}\\) or \\(${polyLatex(poly)}\\)`
          ],
          explanation: `A root where the curve touches the axis is repeated, so \\(f(x) = k${factorsL(v)}\\). ${difficulty === "easy" ? `The \\(x^{3}\\) coefficient is \\(k\\), so \\(k = ${v.k}\\)` : `Substitute \\(x = ${point[0]}\\): \\(k \\times ${((n) => (n < 0 ? `(${n})` : `${n}`))((point[0] - v.a) ** 2 * (point[0] - v.b))} = ${point[1]}\\), so \\(k = ${fracLatex(v.k, 1)}\\)`}. So \\(f(x) = ${formL} = ${polyLatex(poly)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-polynomials-and-curve-sketching-cubic-from-graph",
  subject: "ial-maths",
  paper: 1,
  topic: "polynomials-and-curve-sketching",
  specRefs: ["1F", "1G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PC1: find a cubic from where its graph meets the axes",
  ...pattern
});
