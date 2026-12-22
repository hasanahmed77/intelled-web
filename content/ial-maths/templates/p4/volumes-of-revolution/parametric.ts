// VR2: volumes from parametric equations (pattern catalogue: volumes-of-revolution.md).
// Spec: 4G Volumes of revolution, including parametric equations.
import { defineTemplate } from "@/features/content/template";
import { Q, add, expr, mul, type Pattern } from "../../../lib/common";
import { co, konst } from "../../../lib/models";
import { piL } from "../../../lib/piform";

/**
 * easy: x = a t², y = b t (or b t²), t limits given.
 * medium: x = a t² + c, y = t + b, x limits given, so change them; or x = a sin t, y = b cos t.
 * hard: x = a eᵗ (or ln), y = b e^{-..}+..: exact with e; or x = tan t, y = b cos t … trigonometric.
 */
type Params = { a: number; b: number; c: number; lo: number; w: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 5), b: rng.int(1, 6), c: rng.int(1, 9), lo: rng.int(0, 2), w: rng.int(1, 3), kind: rng.int(0, 1) }),
  build(v, difficulty) {
    const { a, b, c, lo } = v, hi = lo + v.w;
    let X: string, Y: string, range: string, limits: string, lims: Array<{ id: string; label: string; answer: { type: "number"; value: number } }> = [];
    let g: string, gL: string, FL: string, val: string, valL: string, loL = `${lo}`, hiL = `${hi}`, tip = "";
    if (difficulty === "easy") {
      const n = v.kind + 1; // y = b tⁿ: y² dx/dt = 2ab² t^{2n+1}
      const F = Q(2 * a * b * b * (hi ** (2 * n + 2) - lo ** (2 * n + 2)), 2 * n + 2);
      X = `${co(a)}t^{2}`; Y = `${co(b)}t${n === 1 ? "" : "^{2}"}`; range = "\\(t \\ge 0\\)"; limits = `from the point where \\(t = ${lo}\\) to the point where \\(t = ${hi}\\)`;
      g = `${2 * a * b * b}*t^${2 * n + 1}`; gL = `${2 * a * b * b}t^{${2 * n + 1}}`;
      const kF = Q(2 * a * b * b, 2 * n + 2);
      FL = `${kF[1] === 1 ? co(kF[0]) : `\\frac{${kF[0]}}{${kF[1]}}`}t^{${2 * n + 2}}`; val = `${F[0]}*pi/${F[1]}`; valL = piL(F);
    } else if (difficulty === "medium") {
      const at = (t: number) => a * t * t + c;
      // y² dx/dt = 2a t (t + b)² = 2a(t³ + 2b t² + b² t)
      const F = (t: number) => mul(Q(2 * a), add(add(Q(t ** 4, 4), Q(2 * b * t ** 3, 3)), Q(b * b * t * t, 2)));
      const r = add(F(hi), mul(Q(-1), F(lo)));
      X = `${co(a)}t^{2} + ${c}`; Y = `t + ${b}`; range = "\\(t \\ge 0\\)"; limits = `between the lines \\(x = ${at(lo)}\\) and \\(x = ${at(hi)}\\)`;
      lims = [{ id: "l", label: `Value of \\(t\\) at \\(x = ${at(lo)}\\):`, answer: { type: "number", value: lo } }, { id: "h", label: `Value of \\(t\\) at \\(x = ${at(hi)}\\):`, answer: { type: "number", value: hi } }];
      g = `${2 * a}*t*(t + ${b})^2`; gL = `${2 * a}t(t + ${b})^{2}`;
      FL = `${2 * a}\\left(\\frac{t^{4}}{4} + \\frac{${2 * b}t^{3}}{3} + ${b % 2 === 0 ? `${(b * b) / 2 === 1 ? "" : (b * b) / 2}t^{2}` : `\\frac{${b === 1 ? "" : b * b}t^{2}}{2}`}\\right)`; val = `${r[0]}*pi/${r[1]}`; valL = piL(r);
      tip = `Change the limits: \\(t = ${lo}\\) and \\(t = ${hi}\\). `;
    } else if (v.kind === 0) {
      // x = a eᵗ, y = b + c e^{-t}…: use y = b eᵗ + c: y² dx/dt = a(b² e^{3t} + 2bc e^{2t} + c² eᵗ), t = ln p to ln q → rational
      const p = lo + 1, q = hi + 1, C = (c % 4) + 1;
      const F = (u: number) => mul(Q(a), add(add(Q(b * b * u ** 3, 3), Q(b * C * u * u)), Q(C * C * u)));
      const r = add(F(q), mul(Q(-1), F(p)));
      X = `${co(a)}e^{t}`; Y = `${co(b)}e^{t} + ${C}`; range = "\\(t \\ge 0\\)"; loL = p === 1 ? "0" : `\\ln ${p}`; hiL = `\\ln ${q}`;
      limits = `from the point where \\(t = ${loL}\\) to the point where \\(t = ${hiL}\\)`;
      g = `${a}*e^t*(${b}*e^t + ${C})^2`; gL = `${co(a)}e^{t}(${co(b)}e^{t} + ${C})^{2}`;
      FL = `${co(a)}${a === 1 ? "" : "\\left("}${Q(b * b, 3)[1] === 1 ? co((b * b) / 3) : `\\frac{${b * b}}{3}`}e^{3t} + ${co(b * C)}e^{2t} + ${co(C * C)}e^{t}${a === 1 ? "" : "\\right)"}`; val = `${r[0]}*pi/${r[1]}`; valL = piL(r);
      tip = `Expand the bracket first. `;
    } else {
      // x = a sin t, y = b cos t: ab² cos³ t = ab²(1 - s²)cos t: from 0 to π/2 or π/6
      const u = c % 2 ? { L: "\\frac{\\pi}{2}", r: Q(2, 3) } : { L: "\\frac{\\pi}{6}", r: Q(11, 24) };
      const r = mul(Q(a * b * b), u.r);
      X = `${co(a)}\\sin t`; Y = `${co(b)}\\cos t`; range = "\\(0 \\le t \\le \\frac{\\pi}{2}\\)"; loL = "0"; hiL = u.L;
      limits = `from the point where \\(t = 0\\) to the point where \\(t = ${u.L}\\)`;
      g = `${a * b * b}*cos(t)^3`; gL = `${co(a * b * b)}\\cos^{3} t`;
      FL = `${co(a * b * b)}\\left(\\sin t - \\frac{1}{3}\\sin^{3} t\\right)`; val = `${r[0]}*pi/${r[1]}`; valL = piL(r);
      tip = "Write \\(\\cos^{3} t = (1 - \\sin^{2} t)\\cos t\\). ";
    }
    const extra = lims.length;
    return {
      stem: `A curve has parametric equations \\(x = ${X}\\), \\(y = ${Y}\\), ${range}. The region between the curve and the \\(x\\)-axis, ${limits}, is rotated through \\(2\\pi\\) radians about the \\(x\\)-axis.`,
      parts: [{
        id: "a", label: "", stem: "The volume of the solid is \\(\\pi\\int g(t)\\,dt\\). Find \\(g(t)\\), and then the exact volume.",
        boxes: [...lims, { id: "g", label: "\\(g(t) =\\)", answer: expr(g, ["t"]) }, { id: "v", label: "Volume:", answer: konst(val), commonErrors: [{ match: konst(`(${val})/pi`), feedback: "Don't forget the \\(\\pi\\)." }] }],
        rule: { kind: "final", final: "v", marks: 5 + (extra ? 1 : 0), method: [...lims.map((l) => ({ box: l.id, marks: 1 })), { box: "g", marks: 2 }] },
        markScheme: [...(extra ? [`B1 B1 (1 mark each) for the limits \\(t = ${lo}\\) and \\(t = ${hi}\\)`] : []), `M1 A1 (2 marks) for \\(y^{2}\\frac{dx}{dt} = ${gL}\\)`, `M1 (on the paper) for \\(${FL}\\)`, `${extra ? "A1 (6" : "M1 A1 (5"} in all) for \\(${valL}\\)`],
        explanation: `The volume is \\(\\pi\\int y^{2}\\,dx = \\pi\\int y^{2}\\frac{dx}{dt}\\,dt\\), so \\(g(t) = ${gL}\\). ${tip}The volume is \\(\\pi\\left[${FL}\\right]_{${loL}}^{${hiL}} = ${valL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-volumes-parametric",
  subject: "ial-maths", paper: 4, topic: "volumes-of-revolution", specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VR2: volume from parametric equations",
  ...pattern
});
