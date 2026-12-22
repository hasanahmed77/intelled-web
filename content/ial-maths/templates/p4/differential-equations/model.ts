// DE2: solving and interpreting a model (pattern catalogue: differential-equations.md).
// Spec: 4I Differential equations.
import { defineTemplate } from "@/features/content/template";
import { dp, expr, Q, fracLatex, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { dec, konst } from "../../../lib/models";
import { lnL } from "../../../lib/piform";

/**
 * easy: dN/dt = kN with k given: N in terms of t, then the time to a multiple.
 * medium: a tank: dh/dt = -k√h: √h in terms of t, then the time to empty.
 * hard: a tank filling and leaking: dV/dt = a - kV: V in terms of t, the limit, and whether it fills.
 */
type Params = { N: number; k: number; r: number; s: number; m: number; a: number; cap: number; ctx: number };

const EASY = [
  { what: "The number of bees in a colony", v: "N", t: "weeks" }, { what: "The number of weeds in a garden", v: "N", t: "days" },
  { what: "The number of yeast cells in a jar", v: "N", t: "hours" }, { what: "The number of people who own a new phone", v: "N", t: "months" }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ N: 20 * rng.int(2, 40), k: rng.int(2, 20), r: rng.int(2, 9), s: rng.int(3, 12), m: rng.pick([5, 10, 20, 25, 40, 50]), a: rng.int(2, 12), cap: rng.int(1, 9), ctx: rng.int(0, 3) }),
  accept(v, difficulty) {
    if (difficulty === "easy") return Math.abs((((Math.log(v.r) / (v.k / 100)) * 10) % 1) - 0.5) > 0.05;
    return true;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const c = EASY[v.ctx], k = v.k / 100, T = Math.log(v.r) / k;
      return {
        stem: `${c.what}, \\(N\\), after \\(t\\) ${c.t} satisfies \\(\\frac{dN}{dt} = ${dec(k)}N\\). At the start there are ${v.N}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Solve the differential equation to find \\(N\\) in terms of \\(t\\).", boxes: [{ id: "n", label: "\\(N =\\)", answer: expr(`${v.N}*e^(${dec(k)}*t)`, ["t"]) }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 (on the paper) for \\(\\int \\frac{1}{N}\\,dN = \\int ${dec(k)}\\,dt\\)`, `A1 M1 (on the paper) for \\(\\ln N = ${dec(k)}t + c\\) with \\(c = \\ln ${v.N}\\)`, `A1 (4 marks) for \\(N = ${v.N}e^{${dec(k)}t}\\)`], explanation: `\\(\\int \\frac{1}{N}\\,dN = \\int ${dec(k)}\\,dt\\) gives \\(\\ln N = ${dec(k)}t + c\\). At \\(t = 0\\), \\(c = \\ln ${v.N}\\). So \\(N = ${v.N}e^{${dec(k)}t}\\).` },
          { id: "b", label: "(b)", stem: `Find the time taken for the number to reach ${v.r * v.N}, in ${c.t} to 1 decimal place.`, boxes: [{ id: "t", label: `Time (${c.t}):`, answer: dp(T, 1) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(e^{${dec(k)}t} = ${v.r}\\)`, `A1 (2 marks) for \\(${T.toFixed(1)}\\)`], explanation: `\\(e^{${dec(k)}t} = \\frac{${v.r * v.N}}{${v.N}} = ${v.r}\\), so \\(t = \\frac{\\ln ${v.r}}{${dec(k)}} = ${T.toFixed(1)}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      // dh/dt = -(1/m)·√h... : 2√h = -t/m + 2s, √h = s - t/(2m); empty at t = 2 m s
      const { s, m } = v, liquid = ["water", "oil", "paint", "petrol"][v.ctx];
      const T = 2 * m * s, half = v.r % 2 === 0;
      const at = half ? m : 2 * m, root = Q(2 * m * s - at, 2 * m), h = Q(root[0] ** 2, root[1] ** 2);
      return {
        stem: `A tank of ${liquid} is leaking. After \\(t\\) minutes the depth is \\(h\\) cm, where \\(\\frac{dh}{dt} = -\\frac{\\sqrt{h}}{${m}}\\). At the start the depth is ${s * s} cm.`,
        parts: [
          { id: "a", label: "(a)", stem: "Solve the differential equation to find \\(\\sqrt{h}\\) in terms of \\(t\\).", boxes: [{ id: "h", label: "\\(\\sqrt{h} =\\)", answer: expr(`${s} - t/${2 * m}`, ["t"]), commonErrors: [{ match: expr(`${s} - t/${m}`, ["t"]), feedback: "\\(\\int h^{-\\frac{1}{2}}\\,dh = 2h^{\\frac{1}{2}}\\). Don't lose the \\(2\\)." }] }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 (on the paper) for \\(\\int h^{-\\frac{1}{2}}\\,dh = \\int -\\frac{1}{${m}}\\,dt\\)`, `A1 M1 (on the paper) for \\(2\\sqrt{h} = -\\frac{t}{${m}} + c\\) with \\(c = ${2 * s}\\)`, `A1 (4 marks) for \\(\\sqrt{h} = ${s} - \\frac{t}{${2 * m}}\\)`], explanation: `\\(\\int h^{-\\frac{1}{2}}\\,dh = \\int -\\frac{1}{${m}}\\,dt\\) gives \\(2\\sqrt{h} = -\\frac{t}{${m}} + c\\). At \\(t = 0\\), \\(\\sqrt{h} = ${s}\\), so \\(c = ${2 * s}\\). So \\(\\sqrt{h} = ${s} - \\frac{t}{${2 * m}}\\).` },
          { id: "b", label: "(b)", stem: `Find the depth when \\(t = ${at}\\), and the time taken for the tank to empty.`, boxes: [{ id: "d", label: "Depth (cm):", answer: { type: "exact", value: `${h[0]}/${h[1]}`, decimalOk: true } }, { id: "t", label: "Time to empty (minutes):", answer: { type: "number", value: T } }], rule: { kind: "each", marks: { d: 1, t: 1 } }, markScheme: [`A1 (1 mark) for \\(${fracLatex(h[0], h[1])}\\)`, `A1 (1 mark) for \\(${T}\\)`], explanation: `At \\(t = ${at}\\), \\(\\sqrt{h} = ${fracLatex(root[0], root[1])}\\), so \\(h = ${fracLatex(h[0], h[1])}\\). The tank is empty when \\(\\sqrt{h} = 0\\): \\(t = ${2 * m} \\times ${s} = ${T}\\).` }
        ]
      };
    }
    // dV/dt = a - V/m, V(0) = 0: V = a m (1 - e^{-t/m}); limit am; capacity am ± 
    const { a, m } = v, L = a * m, up = v.cap % 2 === 0, cap = up ? L + 5 * v.cap : Math.max(L - 5 * v.cap, Math.ceil(L / 2));
    // part (c): V = L/r, at or below half the limit, so the tank can always hold it
    const r = L % v.r === 0 ? v.r : 5, X = L / r, q = Q(r, r - 1);
    const yes = "It overflows, because V would go above the capacity", no = "It never fills, because V stays below the capacity";
    const why = up ? [no, yes, "It never fills, because V decreases", "It overflows, because the rate of filling is always positive"] : [yes, no, "It never fills, because V decreases", "It never fills, because the leak is faster than the tap"];
    const P1 = { id: "a", label: "(a)", stem: "Solve the differential equation to find \\(V\\) in terms of \\(t\\).", boxes: [{ id: "v", label: "\\(V =\\)", answer: expr(`${L}*(1 - e^(-t/${m}))`, ["t"]), commonErrors: [{ match: expr(`${L}*(1 + e^(-t/${m}))`, ["t"]), feedback: "Use \\(V = 0\\) at \\(t = 0\\) to check the sign of the exponential term." }] }], rule: { kind: "all" as const, marks: 6 }, markScheme: [`M1 (on the paper) for \\(\\int \\frac{1}{${L} - V}\\,dV = \\int \\frac{1}{${m}}\\,dt\\)`, `M1 A1 (on the paper) for \\(-\\ln(${L} - V) = \\frac{t}{${m}} + c\\)`, `M1 (on the paper) for \\(c = -\\ln ${L}\\)`, `M1 A1 (6 marks) for \\(V = ${L}\\left(1 - e^{-\\frac{t}{${m}}}\\right)\\)`], explanation: `\\(\\frac{dV}{dt} = \\frac{${L} - V}{${m}}\\), so \\(\\int \\frac{1}{${L} - V}\\,dV = \\int \\frac{1}{${m}}\\,dt\\) and \\(-\\ln(${L} - V) = \\frac{t}{${m}} + c\\). At \\(t = 0\\), \\(V = 0\\), so \\(c = -\\ln ${L}\\). Then \\(\\ln\\left(\\frac{${L} - V}{${L}}\\right) = -\\frac{t}{${m}}\\), so \\(V = ${L}\\left(1 - e^{-\\frac{t}{${m}}}\\right)\\).` };
    return {
      stem: `Water runs into an empty tank and also leaks out of it. After \\(t\\) minutes the tank holds \\(V\\) litres, where \\(\\frac{dV}{dt} = ${a} - \\frac{V}{${m}}\\). The tank can hold ${cap} litres.`,
      parts: [
        P1,
        { id: "b", label: "(b)", stem: "Find the value that your formula for \\(V\\) approaches as \\(t\\) gets large, and say what happens to the tank.", boxes: [{ id: "l", label: "\\(V\\) approaches:", answer: { type: "number", value: L } }, { id: "w", label: "", answer: choiceOf(why) }], rule: { kind: "each", marks: { l: 1, w: 1 } }, markScheme: [`B1 (1 mark) for \\(${L}\\)`, `B1 (1 mark) for: ${why[0].charAt(0).toLowerCase()}${why[0].slice(1)}`], explanation: `As \\(t \\to \\infty\\), \\(e^{-\\frac{t}{${m}}} \\to 0\\), so \\(V \\to ${L}\\). The capacity is ${cap} litres, which is ${up ? "more" : "less"} than this. So the tank ${up ? "never fills" : "fills and then overflows"}.` },
        { id: "c", label: "(c)", stem: `Find the exact time at which the tank holds ${X} litres.`, boxes: [{ id: "t", label: "\\(t =\\)", answer: konst(`${m}*ln(${q[0]}/${q[1]})`) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(e^{-\\frac{t}{${m}}} = ${fracLatex(q[1], q[0])}\\)`, `A1 (2 marks) for \\(t = ${m}${lnL(q)}\\)`], explanation: `\\(${L}\\left(1 - e^{-\\frac{t}{${m}}}\\right) = ${X}\\), so \\(e^{-\\frac{t}{${m}}} = ${fracLatex(q[1], q[0])}\\) and \\(t = ${m}${lnL(q)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-differential-equations-model",
  subject: "ial-maths", paper: 4, topic: "differential-equations", specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DE2: solving and interpreting a model",
  ...pattern
});
