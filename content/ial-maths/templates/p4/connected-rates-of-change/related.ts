// CR1: related rates with the chain rule (pattern catalogue: connected-rates-of-change.md).
// Spec: 4F Connected rates of change.
import { defineTemplate } from "@/features/content/template";
import { Q, expr, fracLatex, sf, type Pattern } from "../../../lib/common";
import { konst } from "../../../lib/models";

/**
 * easy: a sphere, circle or cube growing: the rate of the radius or side from the rate of the volume or area.
 * medium: a cone filling (radius a fixed fraction of the depth): V in terms of h, then dh/dt.
 * hard: a sphere or cube: from the rate of one measure, the rate of the surface area when the volume is given.
 */
type Params = { kind: number; r: number; rate: number; m: number; n: number; grow: boolean };

const piFrac = (n: number, d: number) => { const q = Q(n, d); return q[1] === 1 ? `${q[0]}` : fracLatex(q[0], q[1]); };
/** n/(dπ) */
const overPi = (n: number, d: number) => { const q = Q(n, d); return `\\frac{${q[0]}}{${q[1] === 1 ? "" : q[1]}\\pi}`; };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ kind: rng.int(0, 2), r: rng.int(2, 12), rate: rng.int(1, 30), m: rng.int(1, 4), n: rng.int(2, 5), grow: rng.bool() }),
  accept(v, difficulty) {
    if (difficulty === "medium") return v.m < v.n && !(v.m === 2 && v.n === 4);
    return difficulty === "easy" || v.kind < 2 || v.rate <= 9;
  },
  build(v, difficulty) {
    const { r, rate } = v;
    const s = v.grow ? 1 : -1, word = v.grow ? "increasing" : "decreasing";
    if (difficulty === "easy") {
      const q = [
        { stem: `A spherical balloon of radius \\(r\\) cm has volume \\(V = \\frac{4}{3}\\pi r^{3}\\). ${v.grow ? "Air is pumped in" : "Air leaks out"}, so that its volume is ${word} at ${rate} cm³ per second.`, L: "r", big: "V", d: "4*pi*r^2", dL: "4\\pi r^{2}", ans: `${s * rate}/(4*pi*${r * r})`, aL: `${v.grow ? "" : "-"}${overPi(rate, 4 * r * r)}`, at: `the radius is ${r} cm` },
        { stem: `A circular patch of oil of radius \\(r\\) m has area \\(A = \\pi r^{2}\\). Its area is ${word} at ${rate} m² per minute.`, L: "r", big: "A", d: "2*pi*r", dL: "2\\pi r", ans: `${s * rate}/(2*pi*${r})`, aL: `${v.grow ? "" : "-"}${overPi(rate, 2 * r)}`, at: `the radius is ${r} m` },
        { stem: `A metal cube of side \\(x\\) cm has volume \\(V = x^{3}\\). ${v.grow ? "It is heated" : "It is cooled"}, and its volume is ${word} at ${rate} cm³ per minute.`, L: "x", big: "V", d: "3*x^2", dL: "3x^{2}", ans: `${s * rate}/${3 * r * r}`, aL: piFrac(s * rate, 3 * r * r), at: `the side is ${r} cm` }
      ][v.kind];
      return {
        stem: q.stem,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(\\frac{d${q.big}}{d${q.L}}\\).`, boxes: [{ id: "d", label: "", answer: expr(q.d, [q.L]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${q.dL}\\)`], explanation: `Differentiate: \\(\\frac{d${q.big}}{d${q.L}} = ${q.dL}\\).` },
          {
            id: "b", label: "(b)", stem: `Find the exact value of \\(\\frac{d${q.L}}{dt}\\) when ${q.at}.`,
            boxes: [{ id: "v", label: `\\(\\frac{d${q.L}}{dt} =\\)`, answer: konst(q.ans), commonErrors: v.grow ? [] : [{ match: konst(q.ans.replace("-", "")), feedback: "The quantity is decreasing, so its rate of change is negative." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(\\frac{d${q.L}}{dt} = \\frac{d${q.big}}{dt} \\div \\frac{d${q.big}}{d${q.L}}\\)`, `A1 (2 marks) for \\(${q.aL}\\)`],
            explanation: `\\(\\frac{d${q.big}}{dt} = ${s * rate}\\). By the chain rule, \\(\\frac{d${q.L}}{dt} = \\frac{d${q.big}}{dt} \\div \\frac{d${q.big}}{d${q.L}} = \\frac{${s * rate}}{${q.dL}}\\). When ${q.at}, this is \\(${q.aL}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      // radius = (m/n) h: V = (π/3)(m/n)² h³
      const { m, n } = v, h = r;
      const k = Q(m * m, 3 * n * n), dk = Q(m * m, n * n), ans = Q(rate * n * n, m * m * h * h);
      const pi = (q: [number, number]) => `\\frac{${q[0] === 1 ? "" : q[0]}\\pi}{${q[1]}}`;
      const liquid = ["Water", "Oil", "Sand"][v.kind], cone = v.grow ? "a hollow cone with its point at the bottom" : "a conical tank with its point at the bottom";
      return {
        stem: `${liquid} is poured into ${cone} at ${rate} cm³ per second. When the depth is \\(h\\) cm, the radius of the surface is \\(${fracLatex(m, n)}h\\) cm.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Find the volume \\(V\\) cm³ in the cone in terms of \\(h\\). The volume of a cone is \\(\\frac{1}{3}\\pi r^{2}h\\).`,
            boxes: [{ id: "v", label: "\\(V =\\)", answer: expr(`${k[0]}*pi*h^3/${k[1]}`, ["h"]) }], rule: { kind: "all", marks: 2 },
            markScheme: [`M1 (on the paper) for \\(\\frac{1}{3}\\pi\\left(${fracLatex(m, n)}h\\right)^{2}h\\)`, `A1 (2 marks) for \\(${pi(k)}h^{3}\\)`],
            explanation: `\\(V = \\frac{1}{3}\\pi\\left(${fracLatex(m, n)}h\\right)^{2}h = ${pi(k)}h^{3}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the exact rate, in cm per second, at which the depth is increasing when the depth is ${h} cm.`,
            boxes: [{ id: "d", label: "\\(\\frac{dV}{dh} =\\)", answer: expr(`${dk[0]}*pi*h^2/${dk[1]}`, ["h"]) }, { id: "r", label: "Rate (cm per second):", answer: konst(`${ans[0]}/(${ans[1]}*pi)`) }],
            rule: { kind: "final", final: "r", marks: 4, method: [{ box: "d", marks: 1 }] },
            markScheme: [`B1 (1 mark) for \\(\\frac{dV}{dh} = ${pi(dk)}h^{2}\\)`, "M1 (on the paper) for \\(\\frac{dh}{dt} = \\frac{dV}{dt} \\div \\frac{dV}{dh}\\)", `M1 A1 (4 in all) for \\(${overPi(ans[0], ans[1])}\\)`],
            explanation: `\\(\\frac{dV}{dh} = ${pi(dk)}h^{2}\\) and \\(\\frac{dV}{dt} = ${rate}\\). So \\(\\frac{dh}{dt} = ${rate} \\div ${pi(dk)}h^{2}\\). At \\(h = ${h}\\) this is \\(${overPi(ans[0], ans[1])}\\).`
          }
        ]
      };
    }
    // hard: dV/dt = rate, find dS/dt when r known through V
    if (v.kind === 0) {
      // sphere: dS/dt = 2/r · dV/dt
      const V = Q(4 * r ** 3, 3), a = Q(2 * s * rate, r);
      return {
        stem: `The volume of a sphere is ${word} at ${rate} cm³ per second. For radius \\(r\\) cm, the volume is \\(V = \\frac{4}{3}\\pi r^{3}\\) and the surface area is \\(S = 4\\pi r^{2}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(r\\) when the volume is \\(${piFrac(V[0], V[1])}\\pi\\) cm³.`, boxes: [{ id: "r", label: "\\(r =\\)", answer: { type: "number", value: r } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(r = ${r}\\)`], explanation: `\\(\\frac{4}{3}r^{3} = ${piFrac(V[0], V[1])}\\), so \\(r^{3} = ${r ** 3}\\) and \\(r = ${r}\\).` },
          {
            id: "b", label: "(b)", stem: "Find the rate of change of the surface area at that moment.",
            boxes: [{ id: "d", label: "\\(\\frac{dr}{dt} =\\) (exact)", answer: konst(`${s * rate}/(4*pi*${r * r})`) }, { id: "s", label: "\\(\\frac{dS}{dt} =\\) (cm² per second)", answer: { type: "exact", value: `${a[0]}/${a[1]}`, decimalOk: true } }],
            rule: { kind: "final", final: "s", marks: 5, method: [{ box: "d", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(\\frac{dr}{dt} = ${s * rate} \\div 4\\pi r^{2} = ${v.grow ? "" : "-"}${overPi(rate, 4 * r * r)}\\)`, "M1 (on the paper) for \\(\\frac{dS}{dt} = 8\\pi r \\times \\frac{dr}{dt}\\)", `M1 A1 (5 in all) for \\(${fracLatex(a[0], a[1])}\\)`],
            explanation: `\\(\\frac{dV}{dr} = 4\\pi r^{2}\\), so \\(\\frac{dr}{dt} = \\frac{${s * rate}}{4\\pi \\times ${r}^{2}} = ${v.grow ? "" : "-"}${overPi(rate, 4 * r * r)}\\). \\(\\frac{dS}{dr} = 8\\pi r = ${8 * r}\\pi\\), so \\(\\frac{dS}{dt} = ${8 * r}\\pi \\times \\frac{dr}{dt} = ${fracLatex(a[0], a[1])}\\).`
          }
        ]
      };
    }
    if (v.kind === 1) {
      // cube: V = x³, S = 6x²: dS/dt = 4/x dV/dt
      const a = Q(4 * s * rate, r), dx = Q(s * rate, 3 * r * r);
      return {
        stem: `The volume of a cube is ${word} at ${rate} cm³ per second. Its side is \\(x\\) cm.`,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(\\frac{dx}{dt}\\) when the volume is ${r ** 3} cm³.`, boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: r } }, { id: "d", label: "\\(\\frac{dx}{dt} =\\)", answer: { type: "exact", value: `${dx[0]}/${dx[1]}`, decimalOk: true } }], rule: { kind: "each", marks: { x: 1, d: 2 } }, markScheme: [`B1 (1 mark) for \\(x = ${r}\\)`, `M1 A1 (2 marks) for \\(\\frac{${s * rate}}{3x^{2}} = ${fracLatex(dx[0], dx[1])}\\)`], explanation: `\\(x^{3} = ${r ** 3}\\), so \\(x = ${r}\\). \\(\\frac{dV}{dx} = 3x^{2} = ${3 * r * r}\\), so \\(\\frac{dx}{dt} = ${s * rate} \\div ${3 * r * r} = ${fracLatex(dx[0], dx[1])}\\).` },
          { id: "b", label: "(b)", stem: "Find the rate of change of the total surface area at that moment.", boxes: [{ id: "s", label: "Rate (cm² per second):", answer: { type: "exact", value: `${a[0]}/${a[1]}`, decimalOk: true } }], rule: { kind: "all", marks: 3 }, markScheme: ["M1 (on the paper) for \\(S = 6x^{2}\\), \\(\\frac{dS}{dx} = 12x\\)", `M1 A1 (3 marks) for \\(${fracLatex(a[0], a[1])}\\)`], explanation: `\\(S = 6x^{2}\\), so \\(\\frac{dS}{dx} = 12x = ${12 * r}\\). Then \\(\\frac{dS}{dt} = ${12 * r} \\times \\left(${fracLatex(dx[0], dx[1])}\\right) = ${fracLatex(a[0], a[1])}\\).` }
        ]
      };
    }
    // sphere with dr/dt: dV/dt numerically
    const dr = rate / 100, vv = s * 4 * Math.PI * r * r * dr;
    return {
      stem: `The radius of a snowball is ${v.grow ? "increasing" : "decreasing"} at ${dr} cm per minute. For radius \\(r\\) cm, the volume is \\(V = \\frac{4}{3}\\pi r^{3}\\) and the surface area is \\(S = 4\\pi r^{2}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: `Find \\(r\\) when the surface area is \\(${4 * r * r}\\pi\\) cm².`, boxes: [{ id: "r", label: "\\(r =\\)", answer: { type: "number", value: r } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(r = ${r}\\)`], explanation: `\\(4r^{2} = ${4 * r * r}\\), so \\(r = ${r}\\).` },
        { id: "b", label: "(b)", stem: "Find the rate of change of the volume at that moment, in cm³ per minute to 3 significant figures.", boxes: [{ id: "v", label: "\\(\\frac{dV}{dt} =\\)", answer: sf(vv, 3), commonErrors: v.grow ? [] : [{ match: sf(-vv, 3), feedback: "The volume is decreasing, so its rate of change is negative." }] }], rule: { kind: "all", marks: 3 }, markScheme: ["M1 (on the paper) for \\(\\frac{dV}{dr} = 4\\pi r^{2}\\)", `M1 A1 (3 marks) for \\(4\\pi \\times ${r}^{2} \\times ${s * dr} = ${sf(vv, 3).value}\\)`], explanation: `\\(\\frac{dV}{dt} = \\frac{dV}{dr} \\times \\frac{dr}{dt} = 4\\pi \\times ${r}^{2} \\times ${s < 0 ? `(${s * dr})` : dr} = ${sf(vv, 3).value}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-connected-rates-related",
  subject: "ial-maths", paper: 4, topic: "connected-rates-of-change", specRefs: ["4F"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CR1: chain rule for related rates",
  ...pattern
});
