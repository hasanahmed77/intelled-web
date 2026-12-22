// EN1: exact solutions of equations with eˣ and ln x (pattern catalogue: exponentials-and-natural-logarithms.md).
// Spec: 3G The functions eˣ and ln x.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, gcd, polyLatex, type Pattern } from "../../../lib/common";
import { co, konst, sg } from "../../../lib/models";

/**
 * easy: e^{ax + b} = p.
 * medium: ln(ax + b) = q, then ln(x + p) - ln x = q.
 * hard: A e^{nx} + B e^{-nx} = C: a quadratic in e^{nx} with two positive roots.
 */
type Params = { a: number; b: number; p: number; q: number; r: number; m: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    return { a: rng.int(2, 6), b: rng.pick([-1, 1]) * rng.int(1, 9), p: rng.int(2, 20), q: rng.int(1, 4), r: rng.int(2, 12), m: rng.int(1, 4) };
  },
  accept(v, difficulty) {
    // roots p/m and r of e^{nx}; neither is 1, and they differ
    return difficulty !== "hard" || (gcd(v.p, v.m) === 1 && v.p !== v.m * v.r && v.p !== v.m);
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const inner = polyLatex([v.a, v.b]);
      return {
        stem: `Solve \\(e^{${inner}} = ${v.p}\\), giving \\(x\\) exactly.`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: konst(`(ln(${v.p}) - (${v.b}))/${v.a}`), commonErrors: [{ match: konst(`ln(${v.p})/${v.a} - (${v.b})`), feedback: `Divide the whole of \\(\\ln ${v.p} ${sg(-v.b)}\\) by \\(${v.a}\\).` }] }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(${inner} = \\ln ${v.p}\\)`, `A1 (2 marks) for \\(x = \\frac{\\ln ${v.p} ${sg(-v.b)}}{${v.a}}\\)`],
          explanation: `Take \\(\\ln\\) of both sides: \\(${inner} = \\ln ${v.p}\\), so \\(x = \\frac{\\ln ${v.p} ${sg(-v.b)}}{${v.a}}\\).`
        }]
      };
    }
    const eq = `e^{${v.q}}`.replace("e^{1}", "e");
    if (difficulty === "medium") {
      const inner = polyLatex([v.a, v.b]);
      return {
        stem: "Solve each equation, giving \\(x\\) exactly in terms of \\(e\\).",
        parts: [
          {
            id: "a", label: "(a)", stem: `\\(\\ln(${inner}) = ${v.q}\\)`,
            boxes: [{ id: "x", label: "\\(x =\\)", answer: konst(`(e^${v.q} - (${v.b}))/${v.a}`) }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(${inner} = ${eq}\\)`, `A1 (2 marks) for \\(x = \\frac{${eq} ${sg(-v.b)}}{${v.a}}\\)`],
            explanation: `\\(\\ln(${inner}) = ${v.q}\\) means \\(${inner} = ${eq}\\), so \\(x = \\frac{${eq} ${sg(-v.b)}}{${v.a}}\\).`
          },
          {
            id: "b", label: "(b)", stem: `\\(\\ln(x + ${v.p}) - \\ln x = ${v.q}\\)`,
            boxes: [
              { id: "x", label: "\\(x =\\)", answer: konst(`${v.p}/(e^${v.q} - 1)`) }
            ],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(\\ln\\left(\\frac{x + ${v.p}}{x}\\right) = ${v.q}\\)`, `M1 (on the paper) for \\(x + ${v.p} = ${eq}x\\)`, `A1 (3 marks) for \\(x = \\frac{${v.p}}{${eq} - 1}\\)`],
            explanation: `\\(\\ln(x + ${v.p}) - \\ln x = \\ln\\left(\\frac{x + ${v.p}}{x}\\right)\\), so \\(\\frac{x + ${v.p}}{x} = ${eq}\\) and \\(x + ${v.p} = ${eq}x\\). Collect the \\(x\\) terms: \\(x(${eq} - 1) = ${v.p}\\), so \\(x = \\frac{${v.p}}{${eq} - 1}\\).`
          }
        ]
      };
    }
    // (m u - p)(u - r) = m u² - (m r + p) u + p r, u = e^{nx}
    const n = v.q, N = n === 1 ? "x" : `${n}x`;
    const [A, B, C] = [v.m, v.m * v.r + v.p, v.p * v.r];
    const pm = v.p / v.m, roots = [{ v: pm, t: v.m === 1 ? `${v.p}` : `${v.p}/${v.m}`, L: fracLatex(v.p, v.m) }, { v: v.r, t: `${v.r}`, L: `${v.r}` }].sort((x, y) => x.v - y.v);
    const lnL = (L: string) => `${n === 1 ? "" : `\\frac{1}{${n}}`}\\ln ${L.includes("frac") ? `\\left(${L}\\right)` : L}`;
    return {
      stem: `Solve \\(${co(A)}e^{${N}} + ${C}e^{-${N}} = ${B}\\), giving each value of \\(x\\) exactly.`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [
          { id: "u", label: `The two values of \\(e^{${N}}\\):`, answer: { type: "set", items: [exactQ(Q(v.p, v.m)), exactQ(Q(v.r))] } },
          { id: "x1", label: "Smaller value of \\(x\\):", answer: konst(`ln(${roots[0].t})/${n}`) },
          { id: "x2", label: "Larger value of \\(x\\):", answer: konst(`ln(${roots[1].t})/${n}`) }
        ],
        rule: { kind: "final", final: ["x1", "x2"], marks: 5, method: [{ box: "u", marks: 3 }] },
        markScheme: [`M1 (on the paper) for multiplying by \\(e^{${N}}\\): \\(${polyLatex([A, -B, C], "u")} = 0\\) with \\(u = e^{${N}}\\)`, `M1 A1 (3 marks) for \\(u = ${roots[0].L}\\) and \\(u = ${roots[1].L}\\)`, `M1 A1 (5 in all) for \\(x = ${lnL(roots[0].L)}\\) and \\(x = ${lnL(roots[1].L)}\\)`],
        explanation: `Multiply by \\(e^{${N}}\\) and write \\(u = e^{${N}}\\): \\(${polyLatex([A, -B, C], "u")} = 0\\), so \\((${polyLatex([v.m, -v.p], "u")})(${polyLatex([1, -v.r], "u")}) = 0\\). \\(u = ${roots[0].L}\\) or \\(u = ${roots[1].L}\\). Take \\(\\ln\\)${n === 1 ? "" : ` and divide by \\(${n}\\)`}: \\(x = ${lnL(roots[0].L)}\\) or \\(x = ${lnL(roots[1].L)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-e-and-ln-equations",
  subject: "ial-maths", paper: 3, topic: "exponentials-and-natural-logarithms", specRefs: ["3G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "EN1: exact solutions with e and ln",
  ...pattern
});
