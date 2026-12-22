// EM1 + EM3: models that approach a limit: T = A + Be^{-kt} and N = a/(1 + be^{-kt}) (pattern catalogue: exponential-models.md).
// Spec: 3J Exponential growth and decay.
import { defineTemplate } from "@/features/content/template";
import { Q, dp, fracLatex, sf, type Pattern } from "../../../lib/common";
import { dec, konst, safeSf } from "../../../lib/models";

/**
 * easy: T = A + Be^{-kt} given: starting value, limit, time to reach a value.
 * medium: A and the start given, and one reading: B, exact k, the rate of change at a time.
 * hard: N = a/(1 + be^{-kt}): starting value, limit, exact time for a value.
 */
type Params = { A: number; B: number; k: number; r: number; t1: number; at: number; ctx: number; b: number; d: number };

const HOT = [
  { what: "A cup of tea cools in a room", T: "temperature" },
  { what: "A baked cake cools on a rack", T: "temperature" },
  { what: "A metal part cools after leaving a furnace", T: "temperature" },
  { what: "A hot drink cools on a table outside", T: "temperature" }
];
const POP = [
  { what: "The number of deer in a forest", v: "N" }, { what: "The number of fish in a lake", v: "N" },
  { what: "The number of seals on an island", v: "N" }, { what: "The number of people who have heard a rumour", v: "N" }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ A: rng.int(8, 28), B: 5 * rng.int(8, 16), k: rng.int(2, 15), r: rng.int(2, 7), t1: rng.int(3, 15), at: rng.int(5, 30), ctx: rng.int(0, 3), b: rng.int(3, 19), d: rng.int(2, 9) }),
  accept(v, difficulty) {
    if (difficulty === "easy") {
      // value reached: A + B r/10
      const t = Math.log(10 / v.r) / (v.k / 100);
      return (v.B * v.r) % 10 === 0 && t < 60 && Math.abs(((t * 10) % 1) - 0.5) > 0.05;
    }
    if (difficulty === "medium") {
      if ((v.B * v.r) % 10 !== 0) return false;
      const k = Math.log(10 / v.r) / v.t1;
      return safeSf(v.B * k * Math.exp(-k * v.at), 3) && v.at !== v.t1;
    }
    // the value reached is a·d/(d + 1): 1 + b e^{-kt} = (d + 1)/d, e^{kt} = b d
    return v.b * v.d > v.b;
  },
  build(v, difficulty) {
    if (difficulty === "hard") {
      const c = POP[v.ctx], a = 20 * (v.b + 1) * (v.d + 1), start = a / (v.b + 1), target = (a * v.d) / (v.d + 1);
      const kk = v.k / 20;
      return {
        stem: `${c.what} is modelled by \\(${c.v} = \\frac{${a}}{1 + ${v.b}e^{-${dec(kk)}t}}\\), where \\(t\\) is the time in weeks after counting began.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Find the value of \\(${c.v}\\) when counting began, and the value that \\(${c.v}\\) approaches in the long term.`,
            boxes: [
              { id: "s", label: "When counting began:", answer: { type: "number", value: start }, commonErrors: [{ match: { type: "number", value: a }, feedback: "At \\(t = 0\\), \\(e^{0} = 1\\), so the denominator is not \\(1\\)." }] },
              { id: "l", label: "In the long term:", answer: { type: "number", value: a } }
            ],
            rule: { kind: "each", marks: { s: 1, l: 1 } }, markScheme: [`B1 (1 mark) for \\(${start}\\)`, `B1 (1 mark) for \\(${a}\\)`],
            explanation: `At \\(t = 0\\), \\(e^{0} = 1\\), so \\(${c.v} = \\frac{${a}}{${v.b + 1}} = ${start}\\). As \\(t \\to \\infty\\), \\(e^{-${dec(kk)}t} \\to 0\\), so \\(${c.v} \\to ${a}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Find the exact value of \\(t\\) when \\(${c.v} = ${target}\\).`,
            boxes: [
              { id: "e", label: `The value of \\(e^{-${dec(kk)}t}\\), as a fraction:`, answer: { type: "exact", value: `1/${v.b * v.d}` } },
              { id: "t", label: "\\(t =\\)", answer: konst(`ln(${v.b * v.d})/${dec(kk)}`) }
            ],
            rule: { kind: "final", final: "t", marks: 4, method: [{ box: "e", marks: 2 }] },
            markScheme: [`M1 A1 (2 marks) for \\(e^{-${dec(kk)}t} = \\frac{1}{${v.b * v.d}}\\)`, `M1 A1 (4 in all) for \\(t = \\frac{\\ln ${v.b * v.d}}{${dec(kk)}}\\)`],
            explanation: `\\(1 + ${v.b}e^{-${dec(kk)}t} = \\frac{${a}}{${target}} = ${fracLatex(v.d + 1, v.d)}\\), so \\(${v.b}e^{-${dec(kk)}t} = \\frac{1}{${v.d}}\\) and \\(e^{-${dec(kk)}t} = \\frac{1}{${v.b * v.d}}\\). Take \\(\\ln\\): \\(${dec(kk)}t = \\ln ${v.b * v.d}\\), so \\(t = \\frac{\\ln ${v.b * v.d}}{${dec(kk)}}\\).`
          }
        ]
      };
    }
    const c = HOT[v.ctx], reach = v.A + (v.B * v.r) / 10, ratio = Q(10, v.r), rL = fracLatex(ratio[0], ratio[1]);
    if (difficulty === "easy") {
      const k = v.k / 100, t = Math.log(10 / v.r) / k;
      return {
        stem: `${c.what}. After \\(t\\) minutes its temperature is \\(T\\)°C, where \\(T = ${v.A} + ${v.B}e^{-${dec(k)}t}\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the temperature at the start, and the temperature that \\(T\\) approaches in the long term.",
            boxes: [
              { id: "s", label: "At the start (°C):", answer: { type: "number", value: v.A + v.B }, commonErrors: [{ match: { type: "number", value: v.B }, feedback: `Don't forget to add the \\(${v.A}\\).` }] },
              { id: "l", label: "In the long term (°C):", answer: { type: "number", value: v.A }, commonErrors: [{ match: { type: "number", value: v.A + v.B }, feedback: `As \\(t\\) gets large, \\(e^{-${dec(k)}t}\\) gets close to \\(0\\), not \\(1\\).` }] }
            ],
            rule: { kind: "each", marks: { s: 1, l: 1 } }, markScheme: [`B1 (1 mark) for \\(${v.A + v.B}\\)`, `B1 (1 mark) for \\(${v.A}\\)`],
            explanation: `At \\(t = 0\\), \\(e^{0} = 1\\), so \\(T = ${v.A} + ${v.B} = ${v.A + v.B}\\). As \\(t \\to \\infty\\), \\(e^{-${dec(k)}t} \\to 0\\), so \\(T \\to ${v.A}\\).`
          },
          {
            id: "b", label: "(b)", stem: `How many minutes does it take to reach ${reach}°C? Give your answer to 1 decimal place.`,
            boxes: [{ id: "t", label: "Time (minutes):", answer: dp(t, 1) }], rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(e^{-${dec(k)}t} = \\frac{${reach - v.A}}{${v.B}}\\)`, "M1 (on the paper) for taking \\(\\ln\\)", `A1 (3 marks) for \\(${t.toFixed(1)}\\)`],
            explanation: `\\(${v.B}e^{-${dec(k)}t} = ${reach} - ${v.A} = ${reach - v.A}\\), so \\(e^{${dec(k)}t} = ${rL}\\). Then \\(t = \\frac{1}{${dec(k)}}\\ln\\left(${rL}\\right) = ${t.toFixed(1)}\\) minutes.`
          }
        ]
      };
    }
    const k = Math.log(10 / v.r) / v.t1, rate = v.B * k * Math.exp(-k * v.at);
    return {
      stem: `${c.what}. After \\(t\\) minutes its temperature is \\(T\\)°C, where \\(T = ${v.A} + Be^{-kt}\\) and \\(B\\) and \\(k\\) are positive constants. The temperature is ${v.A + v.B}°C at the start and ${reach}°C after ${v.t1} minutes.`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Find the value of \\(B\\) and the exact value of \\(k\\).",
          boxes: [
            { id: "b", label: "\\(B =\\)", answer: { type: "number", value: v.B }, commonErrors: [{ match: { type: "number", value: v.A + v.B }, feedback: `At \\(t = 0\\), \\(T = ${v.A} + B\\). Subtract the \\(${v.A}\\).` }] },
            { id: "k", label: "\\(k =\\)", answer: konst(`ln(${ratio[0]}/${ratio[1]})/${v.t1}`) }
          ],
          rule: { kind: "each", marks: { b: 1, k: 3 } },
          markScheme: [`B1 (1 mark) for \\(B = ${v.B}\\)`, `M1 (on the paper) for \\(${v.B}e^{-${v.t1}k} = ${reach - v.A}\\)`, `M1 A1 (3 marks) for \\(k = \\frac{1}{${v.t1}}\\ln\\left(${rL}\\right)\\)`],
          explanation: `At \\(t = 0\\): \\(${v.A} + B = ${v.A + v.B}\\), so \\(B = ${v.B}\\). At \\(t = ${v.t1}\\): \\(${v.B}e^{-${v.t1}k} = ${reach - v.A}\\), so \\(e^{${v.t1}k} = ${rL}\\) and \\(k = \\frac{1}{${v.t1}}\\ln\\left(${rL}\\right)\\).`
        },
        {
          id: "b", label: "(b)", stem: `Find the rate, in °C per minute, at which the temperature is falling when \\(t = ${v.at}\\). Give your answer to 3 significant figures.`,
          boxes: [{ id: "r", label: "Rate (°C per minute):", answer: sf(rate, 3) }], rule: { kind: "all", marks: 2 },
          markScheme: [`M1 (on the paper) for \\(\\frac{dT}{dt} = -kBe^{-kt}\\)`, `A1 (2 marks) for \\(${sf(rate, 3).value}\\)`],
          explanation: `\\(\\frac{dT}{dt} = -kBe^{-kt}\\). With \\(k = ${k.toFixed(5)}\\ldots\\) and \\(t = ${v.at}\\), \\(\\frac{dT}{dt} = -${sf(rate, 3).value}\\). So the temperature is falling at ${sf(rate, 3).value}°C per minute.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-exponential-models-limits",
  subject: "ial-maths", paper: 3, topic: "exponential-models", specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "EM1 + EM3: constants, starting values and limits",
  ...pattern
});
