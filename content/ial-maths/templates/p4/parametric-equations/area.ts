// PE3: the area under a parametric curve (pattern catalogue: parametric-equations.md).
// Spec: 4C Parametric equations; area under a curve given parametrically.
import { defineTemplate } from "@/features/content/template";
import { Q, add, exactQ, expr, fracLatex, mul, polyLatex, type Pattern } from "../../../lib/common";
import { co, konst, sg } from "../../../lib/models";

/**
 * easy: x = a t², y = t² + bt + c: polynomial, t limits given.
 * medium: x = a t² + d, y = t + b; x limits given, so change them; or y = eᵏᵗ with x linear.
 * hard: x = a sin t, y = b sin 2t (or b cos t): a trigonometric integral.
 */
type Params = { a: number; b: number; c: number; d: number; lo: number; w: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 8), c: rng.int(1, 9), d: rng.pick([-1, 1]) * rng.int(1, 9), lo: rng.int(0, 2), w: rng.int(1, 3), kind: rng.int(0, 1) }),
  build(v, difficulty) {
    const { a, b, c, d, lo } = v, hi = lo + v.w;
    const T = (value: string) => expr(value, ["t"]);
    const integrandBox = (value: string) => ({ id: "i", label: "\\(y\\frac{dx}{dt} =\\)", answer: T(value) });
    if (difficulty === "easy") {
      // y dx/dt = 2a t (t² + b t + c)
      const F = (t: number) => add(add(Q(a * t ** 4, 2), Q(2 * a * b * t ** 3, 3)), Q(a * c * t * t));
      const val = add(F(hi), mul(Q(-1), F(lo)));
      const yL = polyLatex([1, b, c], "t"), intL = polyLatex([2 * a, 2 * a * b, 2 * a * c, 0], "t");
      const slip = (t: number) => add(add(Q(t ** 3, 3), Q(b * t * t, 2)), Q(c * t));
      return {
        stem: `A curve has parametric equations \\(x = ${co(a)}t^{2}\\), \\(y = ${yL}\\), \\(t \\ge 0\\).`,
        parts: [{
          id: "a", label: "", stem: `Find the area between the curve and the \\(x\\)-axis from the point where \\(t = ${lo}\\) to the point where \\(t = ${hi}\\).`,
          boxes: [integrandBox(`${2 * a}*t*(t^2 + ${b}*t + ${c})`), { id: "v", label: "Area:", answer: exactQ(val), commonErrors: [{ match: exactQ(add(slip(hi), mul(Q(-1), slip(lo)))), feedback: "Don't forget \\(\\frac{dx}{dt}\\): the area is \\(\\int y\\frac{dx}{dt}\\,dt\\)." }] }],
          rule: { kind: "final", final: "v", marks: 5, method: [{ box: "i", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(y\\frac{dx}{dt} = (${yL}) \\times ${2 * a}t\\)`, "M1 A1 (on the paper) for integrating", `A1 (5 in all) for \\(${fracLatex(val[0], val[1])}\\)`],
          explanation: `\\(\\frac{dx}{dt} = ${2 * a}t\\), so the area is \\(\\int_{${lo}}^{${hi}} (${yL}) \\times ${2 * a}t\\,dt = \\int_{${lo}}^{${hi}} (${intL})\\,dt = ${fracLatex(val[0], val[1])}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      if (v.kind === 0) {
        const X = (t: number) => a * t * t + d;
        const F = (t: number) => add(Q(2 * a * t ** 3, 3), Q(a * b * t * t));
        const val = add(F(hi), mul(Q(-1), F(lo)));
        return {
          stem: `A curve has parametric equations \\(x = ${co(a)}t^{2} ${sg(d)}\\), \\(y = t + ${b}\\), \\(t \\ge 0\\).`,
          parts: [{
            id: "a", label: "", stem: `Find the area between the curve, the \\(x\\)-axis and the lines \\(x = ${X(lo)}\\) and \\(x = ${X(hi)}\\).`,
            boxes: [{ id: "l", label: `Value of \\(t\\) at \\(x = ${X(lo)}\\):`, answer: { type: "number", value: lo } }, { id: "h", label: `Value of \\(t\\) at \\(x = ${X(hi)}\\):`, answer: { type: "number", value: hi } }, integrandBox(`${2 * a}*t*(t + ${b})`), { id: "v", label: "Area:", answer: exactQ(val) }],
            rule: { kind: "final", final: "v", marks: 5, method: [{ box: "l", marks: 1 }, { box: "h", marks: 1 }, { box: "i", marks: 1 }] },
            markScheme: [`B1 B1 (1 mark each) for the limits \\(t = ${lo}\\) and \\(t = ${hi}\\)`, `M1 (1 mark) for \\(y\\frac{dx}{dt} = ${2 * a}t(t + ${b})\\)`, `M1 A1 (5 in all) for \\(${fracLatex(val[0], val[1])}\\)`],
            explanation: `Change the limits: \\(x = ${X(lo)}\\) gives \\(t = ${lo}\\) and \\(x = ${X(hi)}\\) gives \\(t = ${hi}\\). \\(\\frac{dx}{dt} = ${2 * a}t\\), so the area is \\(\\int_{${lo}}^{${hi}} ${2 * a}t(t + ${b})\\,dt = \\left[${polyLatexQ([Q(2 * a, 3), Q(a * b)])}\\right]_{${lo}}^{${hi}} = ${fracLatex(val[0], val[1])}\\).`
          }]
        };
      }
      // x = a t + d, y = e^{k t} + c with k = 2 or 3: area = a[(e^{k hi} - e^{k lo})/k + c(hi - lo)]
      const k = (b % 2) + 2, X = (t: number) => a * t + d;
      const r = Q(a, k), con = a * c * (hi - lo);
      const rL = r[0] === 1 && r[1] === 1 ? "" : fracLatex(r[0], r[1]);
      const low = lo === 0 ? "1" : `e^{${k * lo}}`;
      const ansL = `${rL}(e^{${k * hi}} - ${low}) + ${con}`;
      return {
        stem: `A curve has parametric equations \\(x = ${co(a)}t ${sg(d)}\\), \\(y = e^{${k}t} + ${c}\\).`,
        parts: [{
          id: "a", label: "", stem: `Find the exact area between the curve, the \\(x\\)-axis and the lines \\(x = ${X(lo)}\\) and \\(x = ${X(hi)}\\).`,
          boxes: [{ id: "l", label: `Value of \\(t\\) at \\(x = ${X(lo)}\\):`, answer: { type: "number", value: lo } }, { id: "h", label: `Value of \\(t\\) at \\(x = ${X(hi)}\\):`, answer: { type: "number", value: hi } }, integrandBox(`${a}*(e^(${k}*t) + ${c})`), { id: "v", label: "Area:", answer: konst(`(${a}/${k})*(e^${k * hi} - ${lo === 0 ? "1" : `e^${k * lo}`}) + ${con}`) }],
          rule: { kind: "final", final: "v", marks: 5, method: [{ box: "l", marks: 1 }, { box: "h", marks: 1 }, { box: "i", marks: 1 }] },
          markScheme: [`B1 B1 (1 mark each) for the limits \\(t = ${lo}\\) and \\(t = ${hi}\\)`, `M1 (1 mark) for \\(y\\frac{dx}{dt} = ${co(a)}(e^{${k}t} + ${c})\\)`, `M1 A1 (5 in all) for \\(${ansL}\\)`],
          explanation: `Change the limits: \\(t = ${lo}\\) and \\(t = ${hi}\\). \\(\\frac{dx}{dt} = ${a}\\), so the area is \\(\\int_{${lo}}^{${hi}} ${co(a)}(e^{${k}t} + ${c})\\,dt = \\left[${rL}e^{${k}t} + ${co(a * c)}t\\right]_{${lo}}^{${hi}} = ${ansL}\\).`
        }]
      };
    }
    // hard
    const A = a, B = b;
    if (v.kind === 0) {
      // x = A sin t, y = B cos t: ∫₀^{π/2} AB cos² t dt = ABπ/4; use up = π/2, π/4 or π/6 for variety
      const up = [{ L: "\\frac{\\pi}{2}", f: 4, s: 0 }, { L: "\\frac{\\pi}{4}", f: 8, s: 1 }][c % 2];
      const m = A * B, piQ = Q(m, up.f), ex = Q(m * up.s, 4);
      const ansL = `\\frac{${piQ[0] === 1 ? "" : piQ[0]}\\pi}{${piQ[1]}}`.replace(/\\frac\{(\d*)\\pi\}\{1\}/, "$1\\pi") + (up.s ? ` + ${fracLatex(ex[0], ex[1])}` : "");
      return {
        stem: `A curve has parametric equations \\(x = ${co(A)}\\sin t\\), \\(y = ${co(B)}\\cos t\\), \\(0 \\le t \\le \\frac{\\pi}{2}\\).`,
        parts: [{
          id: "a", label: "", stem: `Find the exact area between the curve and the \\(x\\)-axis from \\(t = 0\\) to \\(t = ${up.L}\\).`,
          boxes: [integrandBox(`${m}*cos(t)^2`), { id: "v", label: "Area:", answer: konst(`${m}*pi/${up.f} + ${m * up.s}/4`) }],
          rule: { kind: "final", final: "v", marks: 5, method: [{ box: "i", marks: 2 }] },
          markScheme: [`M1 A1 (2 marks) for \\(y\\frac{dx}{dt} = ${co(m)}\\cos^{2} t\\)`, "M1 (on the paper) for \\(\\cos^{2} t = \\frac{1}{2}(1 + \\cos 2t)\\)", `M1 A1 (5 in all) for \\(${ansL}\\)`],
          explanation: `\\(\\frac{dx}{dt} = ${co(A)}\\cos t\\), so \\(y\\frac{dx}{dt} = ${co(m)}\\cos^{2} t = ${co2(m)}(1 + \\cos 2t)\\). The area is \\(\\left[${co2(m)}\\left(t + \\frac{1}{2}\\sin 2t\\right)\\right]_{0}^{${up.L}} = ${ansL}\\).`
        }]
      };
    }
    // x = A sin t, y = B sin 2t: ∫ 2AB sin t cos² t = 2AB/3 (1 - cos³ up)
    const ups = [{ L: "\\frac{\\pi}{2}", r: Q(1) }, { L: "\\frac{\\pi}{3}", r: Q(7, 8) }][c % 2];
    const val = mul(Q(2 * A * B, 3), ups.r);
    return {
      stem: `A curve has parametric equations \\(x = ${co(A)}\\sin t\\), \\(y = ${co(B)}\\sin 2t\\), \\(0 \\le t \\le \\frac{\\pi}{2}\\).`,
      parts: [{
        id: "a", label: "", stem: `Find the exact area between the curve and the \\(x\\)-axis from \\(t = 0\\) to \\(t = ${ups.L}\\).`,
        boxes: [integrandBox(`${2 * A * B}*sin(t)*cos(t)^2`), { id: "v", label: "Area:", answer: exactQ(val), commonErrors: [{ match: exactQ(mul(Q(-1), val)), feedback: "\\(\\int \\sin t\\cos^{2} t\\,dt = -\\frac{1}{3}\\cos^{3} t\\). Check the signs when you use the limits." }] }],
        rule: { kind: "final", final: "v", marks: 5, method: [{ box: "i", marks: 2 }] },
        markScheme: [`M1 A1 (2 marks) for \\(y\\frac{dx}{dt} = ${2 * A * B}\\sin t\\cos^{2} t\\) (or \\(${co(A * B)}\\sin 2t\\cos t\\))`, "M1 (on the paper) for a multiple of \\(\\cos^{3} t\\)", `M1 A1 (5 in all) for \\(${fracLatex(val[0], val[1])}\\)`],
        explanation: `\\(\\frac{dx}{dt} = ${co(A)}\\cos t\\) and \\(\\sin 2t = 2\\sin t\\cos t\\), so \\(y\\frac{dx}{dt} = ${2 * A * B}\\sin t\\cos^{2} t\\). This integrates to \\(-${fracLatex(...Q(2 * A * B, 3))}\\cos^{3} t\\). From \\(0\\) to \\(${ups.L}\\) the area is \\(${fracLatex(val[0], val[1])}\\).`
      }]
    };
  }
};

const co2 = (m: number) => { const r = Q(m, 2); return r[0] === 1 && r[1] === 1 ? "" : fracLatex(r[0], r[1]); };
/** p t³ + q t² with fractions. */
const polyLatexQ = ([p, q]: Array<[number, number]>) => `${p[0] === 1 && p[1] === 1 ? "" : fracLatex(p[0], p[1])}t^{3} + ${q[0] === 1 && q[1] === 1 ? "" : fracLatex(q[0], q[1])}t^{2}`;

export default defineTemplate<Params>({
  id: "im4-parametric-area",
  subject: "ial-maths", paper: 4, topic: "parametric-equations", specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PE3: area under a parametric curve",
  ...pattern
});
