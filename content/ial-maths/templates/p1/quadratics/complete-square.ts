// QD1 + QD2: complete the square, then read off the turning point (pattern catalogue: quadratics.md).
// Spec: 1C Quadratic functions, completing the square (1.3).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { Q, add, exactQ, fracLatex, mul, neg, polyLatex, sub, type Pattern } from "../../../lib/common";
import { neatly } from "../../../lib/neat";

type Rat = [number, number];
/** f(x) = a x² + b x + c = a(x + p)² + q */
type Params = { a: number; b: number; c: number; ask: "point" | "value" };

const rl = (r: Rat) => fracLatex(r[0], r[1]);
function square(v: Params): { p: Rat; q: Rat } {
  const p = Q(v.b, 2 * v.a);
  const q = sub(Q(v.c), mul(Q(v.a), mul(p, p)));
  return { p, q };
}
/** a(x + p)² + q in LaTeX */
function formL(a: number, p: Rat, q: Rat) {
  const aL = a === 1 ? "" : a === -1 ? "-" : `${a}`;
  const inner = p[0] === 0 ? "x" : `x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])}`;
  const tail = q[0] === 0 ? "" : ` ${q[0] < 0 ? "-" : "+"} ${rl([Math.abs(q[0]), q[1]])}`;
  return `${aL}(${inner})^{2}${tail}`;
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const ask = rng.pick(["point", "value"] as const);
    if (difficulty === "easy") return { a: 1, b: 2 * rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), c: rng.int(-12, 15), ask };
    if (difficulty === "medium") {
      const a = rng.pick([2, 3]);
      return { a, b: a * rng.pick([-6, -4, -3, -2, 2, 3, 4, 6]), c: rng.int(-10, 12), ask };
    }
    const a = rng.pick([-1, -2, -3, -4]);
    return { a, b: rng.pick([-1, 1]) * rng.int(2, 12), c: rng.int(-9, 9), ask };
  },
  accept(v) {
    const { p, q } = square(v);
    if (v.c === 0 || q[0] === 0) return false;
    // hard: b/2a must be a fraction, so the square has fractions in it
    if (v.a < 0) return p[1] !== 1 && p[1] <= 4 && q[1] <= 16;
    return true;
  },
  build(v) {
    const { p, q } = square(v);
    const fL = polyLatex([v.a, v.b, v.c]);
    const max = v.a < 0;
    const tp: Rat = neg(p);
    const wrongC = add(Q(v.c), mul(Q(v.a), mul(p, p)));
    const steps =
      v.a === 1
        ? `Halve the coefficient of \\(x\\): \\(${fL} = (x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2} - ${rl(mul(p, p))} ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\)`
        : `Take out \\(${v.a}\\) from the \\(x^{2}\\) and \\(x\\) terms: \\(${v.a}\\left(x^{2} ${v.b / v.a < 0 ? "-" : "+"} ${rl([Math.abs(v.b), Math.abs(v.a)])}x\\right) ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\), then complete the square inside the bracket: \\(${v.a}\\left((x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2} - ${rl(mul(p, p))}\\right) ${v.c < 0 ? "-" : "+"} ${Math.abs(v.c)}\\)`;
    const partB: QuestionPart =
      v.ask === "point"
        ? {
            id: "b",
            label: "(b)",
            stem: `Using your answer to (a), give the coordinates of the turning point on the graph of \\(y = f(x)\\).`,
            boxes: [
              { id: "x", label: "\\(x\\)-coordinate:", answer: exactQ(tp), ft: { kind: "expression" as const, value: "-b", inputs: { b: "a/p" } }, commonErrors: [{ match: exactQ(p), feedback: "The turning point is where the bracket is zero, so the sign changes: \\(x = -b\\)." }] },
              { id: "y", label: "\\(y\\)-coordinate:", answer: exactQ(q), ft: { kind: "expression" as const, value: "c", inputs: { c: "a/q" } } }
            ],
            rule: { kind: "each" as const, marks: { x: 1, y: 1 } },
            markScheme: [`B1 ft for \\(x = ${rl(tp)}\\) (ft their \\(b\\))`, `B1 ft for \\(y = ${rl(q)}\\) (ft their \\(c\\))`],
            explanation: `The square \\((x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2}\\) is never negative and is zero when \\(x = ${rl(tp)}\\), so the turning point is \\(\\left(${rl(tp)}, ${rl(q)}\\right)\\).`
          }
        : {
            id: "b",
            label: "(b)",
            stem: `Using your answer to (a), give the ${max ? "greatest" : "least"} value of \\(f(x)\\) and the value of \\(x\\) that gives it.`,
            boxes: [
              { id: "value", label: `${max ? "Maximum" : "Minimum"} value:`, answer: exactQ(q), ft: { kind: "expression" as const, value: "c", inputs: { c: "a/q" } } },
              { id: "x", label: "\\(x =\\)", answer: exactQ(tp), ft: { kind: "expression" as const, value: "-b", inputs: { b: "a/p" } }, commonErrors: [{ match: exactQ(p), feedback: "The square is zero when the bracket is zero, so \\(x = -b\\), not \\(b\\)." }] }
            ],
            rule: { kind: "each" as const, marks: { value: 1, x: 1 } },
            markScheme: [`B1 ft for the ${max ? "maximum" : "minimum"} value \\(${rl(q)}\\) (ft their \\(c\\))`, `B1 ft for \\(x = ${rl(tp)}\\) (ft their \\(b\\))`],
            explanation: `${max ? `Since \\(a < 0\\), \\(${v.a}(x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2} \\le 0\\), so \\(f(x) \\le ${rl(q)}\\)` : `\\((x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2} \\ge 0\\), so \\(f(x) \\ge ${rl(q)}\\)`}, with equality when the bracket is zero: \\(x = ${rl(tp)}\\).`
          };
    return {
      stem: `\\(f(x) = ${fL}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write \\(f(x)\\) as \\(a(x + b)^{2} + c\\), giving the values of the constants \\(a\\), \\(b\\) and \\(c\\).`,
          boxes: [
            { id: "a", label: "\\(a =\\)", answer: exactQ(Q(v.a)) },
            { id: "p", label: "\\(b =\\)", answer: exactQ(p), commonErrors: [{ match: exactQ(neg(p)), feedback: "Expand \\((x + b)^{2}\\) to check: the \\(x\\) term is \\(2bx\\), so \\(b\\) has the same sign as the \\(x\\) coefficient." }] },
            { id: "q", label: "\\(c =\\)", answer: exactQ(q), commonErrors: wrongC[0] * q[1] !== q[0] * wrongC[1] ? [{ match: exactQ(wrongC), feedback: `Completing the square subtracts \\(${v.a === 1 ? "" : `${v.a} \\times `}${rl(mul(p, p))}\\); check the sign when you multiply out.` }] : [] }
          ],
          rule: { kind: "each", marks: { a: 1, p: 1, q: 1 } },
          markScheme: [`B1 for \\(a = ${v.a}\\)`, `M1 for \\((x ${p[0] < 0 ? "-" : "+"} ${rl([Math.abs(p[0]), p[1]])})^{2}\\), i.e. \\(b = ${rl(p)}\\)`, `A1 for \\(c = ${rl(q)}\\)`],
          explanation: `${steps}. So \\(f(x) = ${formL(v.a, p, q)}\\): \\(a = ${v.a}\\), \\(b = ${rl(p)}\\), \\(c = ${rl(q)}\\).`
        },
        partB
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-quadratics-complete-square",
  subject: "ial-maths",
  paper: 1,
  topic: "quadratics",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "QD1, QD2: complete the square and read off the turning point",
  ...neatly(pattern)
});
