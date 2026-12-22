// BS1 (with PF4): (a + bx)ⁿ for rational n, and where the series is valid (pattern catalogue: binomial-series.md).
// Spec: 4D Binomial series.
import { defineTemplate } from "@/features/content/template";
import { Q, add, exactQ, expr, fracLatex, mul, polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy: (1 + bx)ⁿ up to x².
 * medium: (a + bx)ⁿ up to x², with aⁿ taken out.
 * hard: A/(1 + px) + B/(1 + qx) (from partial fractions) up to x², and the validity of both together.
 */
type R = [number, number];
type Params = { n: R; b: number; root: number; A: number; B: number; p: number; q: number };

const NS: R[] = [[1, 2], [-1, 2], [1, 3], [-1, 3], [-1, 1], [-2, 1], [-3, 1], [2, 3], [3, 2]];
const L = (r: R) => fracLatex(r[0], r[1]);
/** Coefficients of 1, x, x² in (1 + kx)ⁿ. */
const series = (n: R, k: R): R[] => [Q(1), mul(n, k), mul(mul(Q(1, 2), mul(n, add(n, Q(-1)))), mul(k, k))];
const polyV = (c: R[]) => c.map((r, i) => `(${r[0]}/${r[1]})*x^${i}`).join(" + ");
const polyL = (c: R[]) => c.map((r, i) => {
  if (r[0] === 0) return "";
  const m = L([Math.abs(r[0]), r[1]]), x = i === 0 ? "" : i === 1 ? "x" : `x^{${i}}`;
  return `${r[0] < 0 ? (i ? " - " : "-") : i ? " + " : ""}${m === "1" && i ? "" : m}${x}`;
}).join("");
const nL = (n: R) => (n[1] === 1 ? `${n[0]}` : `${n[0] < 0 ? "-" : ""}\\frac{${Math.abs(n[0])}}{${n[1]}}`);
const interval = (r: R) => ({ type: "inequality" as const, variable: "x", value: `-${r[0]}/${r[1]} < x < ${r[0]}/${r[1]}` });

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { n: rng.pick(NS), b: nz(6), root: rng.int(2, 4), A: nz(5), B: nz(5), p: nz(4), q: nz(4) };
  },
  accept: (v, difficulty) => (difficulty === "hard" ? Math.abs(v.p) !== Math.abs(v.q) && v.A + v.B !== 0 : true),
  build(v, difficulty) {
    const { n, b } = v;
    if (difficulty === "hard") {
      const { A, B, p, q } = v;
      const [s, t] = [series(Q(-1), Q(p)), series(Q(-1), Q(q))];
      const tot = s.map((c, i) => add(mul(Q(A), c), mul(Q(B), t[i])));
      const top = [A * q + B * p, A + B];
      const one = (k: number) => `1 ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x`;
      const big = Math.max(Math.abs(p), Math.abs(q)), r = Q(1, big);
      const wrong = Q(1, Math.min(Math.abs(p), Math.abs(q)));
      return {
        stem: `\\(f(x) = \\frac{${polyLatex(top)}}{(${one(p)})(${one(q)})} = \\frac{A}{${one(p)}} + \\frac{B}{${one(q)}}\\), where \\(A\\) and \\(B\\) are constants.`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the values of \\(A\\) and \\(B\\).",
            boxes: [{ id: "a", label: "\\(A =\\)", answer: { type: "number", value: A } }, { id: "b", label: "\\(B =\\)", answer: { type: "number", value: B } }],
            rule: { kind: "each", marks: { a: 2, b: 1 } }, markScheme: [`M1 A1 (2 marks) for a correct method and \\(A = ${A}\\)`, `A1 (1 mark) for \\(B = ${B}\\)`],
            explanation: `\\(${polyLatex(top)} = A(${one(q)}) + B(${one(p)})\\). Choose \\(x\\) to make each bracket zero in turn: \\(A = ${A}\\) and \\(B = ${B}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Hence expand \\(f(x)\\) in ascending powers of \\(x\\), as far as the term in \\(x^{2}\\).",
            boxes: [{ id: "e", label: "", answer: expr(polyV(tot), ["x"], { form: "expanded" }) }],
            rule: { kind: "all", marks: 4 },
            markScheme: [`M1 A1 (on the paper) for \\((${one(p)})^{-1} = ${polyL(s)} + \\ldots\\)`, `A1 (on the paper) for \\((${one(q)})^{-1} = ${polyL(t)} + \\ldots\\)`, `A1 (4 marks) for \\(${polyL(tot)}\\)`],
            explanation: `\\((${one(p)})^{-1} = ${polyL(s)} + \\ldots\\) and \\((${one(q)})^{-1} = ${polyL(t)} + \\ldots\\). Multiply the first by \\(${A}\\) and the second by \\(${B}\\), then add: \\(${polyL(tot)}\\).`
          },
          {
            id: "c", label: "(c)", stem: "Find the values of \\(x\\) for which the full expansion is valid.",
            boxes: [{ id: "v", label: "", answer: interval(r), commonErrors: [{ match: interval(wrong), feedback: "Both expansions must be valid, so use the smaller interval." }] }],
            rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(|x| < \\frac{1}{${big}}\\)`.replace("\\frac{1}{1}", "1")],
            explanation: `The two expansions need \\(|${Math.abs(p) === 1 ? "" : Math.abs(p)}x| < 1\\) and \\(|${Math.abs(q) === 1 ? "" : Math.abs(q)}x| < 1\\). Both hold when \\(|x| < ${L(r)}\\).`
          }
        ]
      };
    }
    const med = difficulty === "medium";
    // a chosen so that aⁿ is rational
    const a = med ? v.root ** n[1] : 1;
    const aN: R = med ? (n[0] > 0 ? Q(v.root ** n[0]) : Q(1, v.root ** -n[0])) : Q(1);
    const k = Q(b, a), inner = series(n, k), tot = inner.map((c) => mul(aN, c));
    const bL = `${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x`;
    const f = `(${a} ${bL})^{${nL(n)}}`;
    const r = Q(a, Math.abs(b));
    const kL = (() => { const m = L([Math.abs(k[0]), k[1]]); return `${k[0] < 0 ? "-" : "+"} ${m === "1" ? "" : m}x`; })();
    const slip = med ? [{ match: expr(polyV(inner), ["x"]), feedback: `Don't forget the factor \\(${a}^{${nL(n)}} = ${L(aN)}\\) in front.` }] : [{ match: expr(polyV([tot[0], tot[1], mul(Q(2), tot[2])]), ["x"]), feedback: "The \\(x^{2}\\) coefficient is \\(\\frac{n(n - 1)}{2}\\). Don't forget to divide by \\(2\\)." }];
    return {
      stem: `\\(f(x) = ${f}\\)`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Expand \\(f(x)\\) in ascending powers of \\(x\\), as far as the term in \\(x^{2}\\). Simplify each coefficient.",
          boxes: [...(med ? [{ id: "k", label: "The factor taken out in front:", answer: exactQ(aN) }] : []), { id: "e", label: "Expansion:", answer: expr(polyV(tot), ["x"], { form: "expanded" }), commonErrors: slip }],
          rule: med ? { kind: "final", final: "e", marks: 4, method: [{ box: "k", marks: 1 }] } : { kind: "all", marks: 3 },
          markScheme: [...(med ? [`B1 (1 mark) for \\(${a}^{${nL(n)}} = ${L(aN)}\\)`] : []), `M1 (on the paper) for the binomial coefficients with \\(n = ${nL(n)}\\)`, `A1 A1 (${med ? "4 in all" : "3 marks"}) for \\(${polyL(tot)}\\)`],
          explanation: `${med ? `Take out the \\(${a}\\): \\(${f} = ${a}^{${nL(n)}}\\left(1 ${kL}\\right)^{${nL(n)}} = ${L(aN)}\\left(1 ${kL}\\right)^{${nL(n)}}\\). ` : ""}Use \\(1 + nz + \\frac{n(n - 1)}{2}z^{2} + \\ldots\\) with \\(n = ${nL(n)}\\) and \\(z = ${kL.replace("+ ", "").replace("- ", "-")}\\): \\(${polyL(inner)}\\).${med ? ` Multiply by \\(${L(aN)}\\): \\(${polyL(tot)}\\).` : ""}`
        },
        {
          id: "b", label: "(b)", stem: "Find the values of \\(x\\) for which the full expansion is valid.",
          boxes: [{ id: "v", label: "", answer: interval(r), commonErrors: r[0] === r[1] ? [] : [{ match: interval(Q(r[1], r[0])), feedback: `You need \\(\\left|${L([Math.abs(k[0]), k[1]])}x\\right| < 1\\). Divide by the coefficient, don't multiply.` }] }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(|x| < ${L(r)}\\)`],
          explanation: `The expansion of \\((1 + z)^{n}\\) is valid when \\(|z| < 1\\). Here \\(z = ${kL.replace("+ ", "").replace("- ", "-")}\\), so \\(|x| < ${L(r)}\\), which is \\(-${L(r)} < x < ${L(r)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-binomial-series-expand",
  subject: "ial-maths", paper: 4, topic: "binomial-series", specRefs: ["4D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "BS1 + PF4: expansions and validity",
  ...pattern
});
