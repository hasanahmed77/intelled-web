// SB1: integration by a given substitution (pattern catalogue: integration-by-substitution-and-parts.md).
// Spec: 4H Integration by substitution and by parts.
import { defineTemplate } from "@/features/content/template";
import { Q, add, expr, fracLatex, mul, type Pattern } from "../../../lib/common";
import { co, konst } from "../../../lib/models";
import { lnL } from "../../../lib/piform";

/**
 * easy: ∫ a x (x + b)ⁿ dx with u = x + b, over limits: the integral in u, then its value.
 * medium: ∫ x/√(x + b) dx with u² = x + b; or ∫ a sin 2x/(b + cos x) dx, giving logs.
 * hard: ∫ 1/(1 + √x)-type or e^{2x}/(eˣ + b): an answer p + q ln r.
 */
type Params = { a: number; b: number; n: number; s: number; w: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 6), n: rng.int(2, 5), s: rng.int(1, 4), w: rng.int(1, 3), kind: rng.int(0, 1) }),
  accept: (v, difficulty) => (difficulty === "medium" && v.kind === 0 ? v.s * v.s - v.b >= 0 : true),
  build(v, difficulty) {
    const { a, b, n } = v;
    const num = (value: number) => ({ type: "number" as const, value });
    const U = (value: string) => expr(value, ["u"]);
    type Row = { I: string; lo: string; hi: string; u: string; du: string; ul: number; uh: number; g: string; gL: string; FL: string; val: string; valL: string };
    let q: Row;
    if (difficulty === "easy") {
      // ∫_{b}^{b+w} a x (x - b)^n dx = ∫_0^w a (u + b) uⁿ du
      const w = v.w, k = v.kind;
      const [ul, uh] = k === 0 ? [0, w] : [1, 1 + w];
      const F = (u: number) => mul(Q(a), add(Q(u ** (n + 2), n + 2), Q(b * u ** (n + 1), n + 1)));
      const r = add(F(uh), mul(Q(-1), F(ul)));
      q = { I: `${co(a)}x(x - ${b})^{${n}}`, lo: `${b + ul}`, hi: `${b + uh}`, u: `x - ${b}`, du: "du = dx", ul, uh, g: `${a}*(u + ${b})*u^${n}`, gL: `${co(a)}(u + ${b})u^{${n}}`, FL: `${co(a)}${a === 1 ? "" : "\\left("}\\frac{u^{${n + 2}}}{${n + 2}} + \\frac{${co(b)}u^{${n + 1}}}{${n + 1}}${a === 1 ? "" : "\\right)"}`, val: `${r[0]}/${r[1]}`, valL: fracLatex(r[0], r[1]) };
    } else if (difficulty === "medium" && v.kind === 0) {
      // u² = x + b: ∫ a x/√(x + b) dx = ∫ 2a(u² - b) du, u from s to s + w
      const [ul, uh] = [v.s, v.s + v.w];
      const F = (u: number) => mul(Q(2 * a), add(Q(u ** 3, 3), Q(-b * u)));
      const r = add(F(uh), mul(Q(-1), F(ul)));
      if (ul * ul === b) return sineCase(a, b);
      q = { I: `\\frac{${co(a)}x}{\\sqrt{x + ${b}}}`, lo: `${ul * ul - b}`, hi: `${uh * uh - b}`, u: `\\sqrt{x + ${b}}`, du: "dx = 2u\\,du", ul, uh, g: `${2 * a}*(u^2 - ${b})`, gL: `${2 * a}(u^{2} - ${b})`, FL: `${2 * a}\\left(\\frac{u^{3}}{3} - ${co(b)}u\\right)`, val: `${r[0]}/${r[1]}`, valL: fracLatex(r[0], r[1]) };
    } else if (difficulty === "medium") {
      return sineCase(a, b);
    } else if (v.kind === 0) {
      // ∫ a/(b + √x) dx, u = b + √x: dx = 2(u - b) du → 2a(1 - b/u)
      const [ul, uh] = [b + v.s - 1, b + v.s - 1 + v.w];
      const r = Q(uh, ul);
      q = { I: `\\frac{${a}}{${b} + \\sqrt{x}}`, lo: `${(ul - b) ** 2}`, hi: `${(uh - b) ** 2}`, u: `${b} + \\sqrt{x}`, du: `dx = 2(u - ${b})\\,du`, ul, uh, g: `${2 * a}*(u - ${b})/u`, gL: `\\frac{${2 * a}(u - ${b})}{u}`, FL: `${2 * a}(u - ${co(b)}\\ln u)`, val: `${2 * a * v.w} - ${2 * a * b}*ln(${r[0]}/${r[1]})`, valL: `${2 * a * v.w} - ${2 * a * b}${lnL(r)}` };
    } else {
      // ∫_0^{ln p} a e^{2x}/(eˣ + b) dx, u = eˣ + b: a(u - b)/u du
      const p = v.s + 1, [ul, uh] = [1 + b, p + b], r = Q(uh, ul);
      q = { I: `\\frac{${co(a)}e^{2x}}{e^{x} + ${b}}`, lo: "0", hi: `\\ln ${p}`, u: `e^{x} + ${b}`, du: "du = e^{x}\\,dx", ul, uh, g: `${a}*(u - ${b})/u`, gL: `\\frac{${co(a)}(u - ${b})}{u}`, FL: a === 1 ? `u - ${co(b)}\\ln u` : `${a}(u - ${co(b)}\\ln u)`, val: `${a * (p - 1)} - ${a * b}*ln(${r[0]}/${r[1]})`, valL: `${a * (p - 1)} - ${co(a * b)}${lnL(r)}` };
    }
    return make(q);

    function make(r: Row) {
      return {
        stem: `Use the substitution \\(u = ${r.u}\\) to find the exact value of \\(\\int_{${r.lo}}^{${r.hi}} ${r.I}\\,dx\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Write the integral as \\(\\int_{p}^{q} g(u)\\,du\\). Find \\(p\\), \\(q\\) and \\(g(u)\\).",
            boxes: [{ id: "p", label: "\\(p =\\)", answer: num(r.ul) }, { id: "q", label: "\\(q =\\)", answer: num(r.uh) }, { id: "g", label: "\\(g(u) =\\)", answer: U(r.g) }],
            rule: { kind: "each" as const, marks: { p: 1, q: 1, g: 2 } as Record<string, number> },
            markScheme: [`B1 B1 (1 mark each) for the limits \\(u = ${r.ul}\\) and \\(u = ${r.uh}\\)`, `M1 A1 (2 marks) for \\(g(u) = ${r.gL}\\)`],
            explanation: `Change everything to \\(u\\). When \\(x = ${r.lo}\\), \\(u = ${r.ul}\\). When \\(x = ${r.hi}\\), \\(u = ${r.uh}\\). \\(${r.du}\\), so \\(g(u) = ${r.gL}\\).`
          },
          {
            id: "b", label: "(b)", stem: "Hence find the exact value of the integral.",
            boxes: [{ id: "v", label: "", answer: konst(r.val) }],
            rule: { kind: "all" as const, marks: 3 },
            markScheme: [`M1 A1 (on the paper) for \\(${r.FL}\\)`, `A1 (3 marks) for \\(${r.valL}\\)`],
            explanation: `Integrate: \\(\\left[${r.FL}\\right]_{${r.ul}}^{${r.uh}} = ${r.valL}\\).`
          }
        ]
      };
    }
    // ∫₀^{π/2} a sin 2x/(b + cos x) dx, u = b + cos x: -2a(u - b)/u, limits b + 1 to b
    function sineCase(A: number, B: number) {
      const r = Q(B + 1, B);
      return make({ I: `\\frac{${co(A)}\\sin 2x}{${B} + \\cos x}`, lo: "0", hi: "\\frac{\\pi}{2}", u: `${B} + \\cos x`, du: "du = -\\sin x\\,dx \\text{ and } \\sin 2x = 2\\sin x\\cos x", ul: B + 1, uh: B, g: `-${2 * A}*(u - ${B})/u`, gL: `-\\frac{${2 * A}(u - ${B})}{u}`, FL: `-${2 * A}(u - ${co(B)}\\ln u)`, val: `${2 * A} - ${2 * A * B}*ln(${r[0]}/${r[1]})`, valL: `${2 * A} - ${2 * A * B}${lnL(r)}` });
    }
  }
};

export default defineTemplate<Params>({
  id: "im4-integration-substitution",
  subject: "ial-maths", paper: 4, topic: "integration-by-substitution-and-parts", specRefs: ["4H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "SB1: a given substitution with limits",
  ...pattern
});
