// EM2: growth and decay: times, rates of change, and two models compared (pattern catalogue: exponential-models.md).
// Spec: 3J Exponential growth and decay.
import { defineTemplate } from "@/features/content/template";
import { dp, sf, type Pattern } from "../../../lib/common";
import { dec, konst, safeSf } from "../../../lib/models";

/**
 * easy: N = N₀e^{kt} given: value at a time, then the time to reach a multiple.
 * medium: the value is multiplied by r after t1: exact k, then the rate of change at a time.
 * hard: two populations, one growing and one shrinking: exact time when equal, and a rate then.
 */
type Params = { N: number; k: number; r: number; t1: number; at: number; ctx: number; j: number; M: number };

const CTX = [
  { what: "The number of bacteria in a sample", t: "hours", v: "N" },
  { what: "The number of cells in a culture", t: "hours", v: "N" },
  { what: "The number of insects in a colony", t: "days", v: "N" },
  { what: "The number of plants on a hillside", t: "months", v: "N" }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ N: 50 * rng.int(2, 30), k: rng.int(3, 30), r: rng.int(2, 6), t1: rng.int(3, 20), at: rng.int(4, 25), ctx: rng.int(0, 3), j: rng.int(1, 12), M: rng.int(2, 8) }),
  accept(v, difficulty) {
    if (difficulty === "easy") {
      const t = Math.log(v.r) / (v.k / 100), y = v.N * Math.exp((v.k / 100) * v.at);
      return safeSf(y, 3) && y < 50000 && Math.abs(((t * 10) % 1) - 0.5) > 0.05;
    }
    if (difficulty === "medium") {
      const k = Math.log(v.r) / v.t1;
      return v.at !== v.t1 && k * v.at < 4 && safeSf(k * v.N * Math.exp(k * v.at), 3);
    }
    const t = Math.log(v.M) / ((v.k + v.j) / 100);
    return safeSf((v.k / 100) * v.N * Math.exp((v.k / 100) * t), 3);
  },
  build(v, difficulty) {
    const c = CTX[v.ctx], k0 = v.k / 100;
    if (difficulty === "easy") {
      const y = v.N * Math.exp(k0 * v.at), t = Math.log(v.r) / k0;
      return {
        stem: `${c.what} after \\(t\\) ${c.t} is \\(N\\), where \\(N = ${v.N}e^{${dec(k0)}t}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(N\\) when \\(t = ${v.at}\\), to 3 significant figures.`, boxes: [{ id: "n", label: "\\(N =\\)", answer: sf(y, 3) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${sf(y, 3).value}\\)`], explanation: `\\(N = ${v.N}e^{${dec(k0)} \\times ${v.at}} = ${sf(y, 3).value}\\) to 3 significant figures.` },
          { id: "b", label: "(b)", stem: `Find the time taken for the number to become ${v.r} times its starting value, in ${c.t} to 1 decimal place.`, boxes: [{ id: "t", label: `Time (${c.t}):`, answer: dp(t, 1) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(e^{${dec(k0)}t} = ${v.r}\\)`, `M1 (on the paper) for \\(${dec(k0)}t = \\ln ${v.r}\\)`, `A1 (3 marks) for \\(${t.toFixed(1)}\\)`], explanation: `The starting value is \\(${v.N}\\), so \\(${v.N}e^{${dec(k0)}t} = ${v.r * v.N}\\) and \\(e^{${dec(k0)}t} = ${v.r}\\). Then \\(t = \\frac{\\ln ${v.r}}{${dec(k0)}} = ${t.toFixed(1)}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const k = Math.log(v.r) / v.t1, y = v.N * Math.exp(k * v.at), rate = k * y;
      return {
        stem: `${c.what} after \\(t\\) ${c.t} is \\(N\\), where \\(N = Ae^{kt}\\) and \\(A\\) and \\(k\\) are constants. There are ${v.N} at the start and ${v.r * v.N} after ${v.t1} ${c.t}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the exact value of \\(k\\).", boxes: [{ id: "k", label: "\\(k =\\)", answer: konst(`ln(${v.r})/${v.t1}`) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${v.N}e^{${v.t1}k} = ${v.r * v.N}\\)`, `A1 (2 marks) for \\(k = \\frac{\\ln ${v.r}}{${v.t1}}\\)`], explanation: `\\(A = ${v.N}\\), so \\(${v.N}e^{${v.t1}k} = ${v.r * v.N}\\) and \\(e^{${v.t1}k} = ${v.r}\\). Take \\(\\ln\\): \\(k = \\frac{\\ln ${v.r}}{${v.t1}}\\).` },
          { id: "b", label: "(b)", stem: `Find the rate at which \\(N\\) is increasing when \\(t = ${v.at}\\), to 3 significant figures.`, boxes: [{ id: "r", label: `Rate (per ${c.t.slice(0, -1)}):`, answer: sf(rate, 3), commonErrors: safeSf(y, 3) ? [{ match: sf(y, 3), feedback: "That is the number itself. The rate is \\(\\frac{dN}{dt} = kAe^{kt}\\)." }] : [] }], rule: { kind: "all", marks: 3 }, markScheme: ["M1 (on the paper) for \\(\\frac{dN}{dt} = kAe^{kt}\\)", `M1 (on the paper) for substituting \\(t = ${v.at}\\)`, `A1 (3 marks) for \\(${sf(rate, 3).value}\\)`], explanation: `\\(\\frac{dN}{dt} = kAe^{kt}\\). With \\(k = \\frac{\\ln ${v.r}}{${v.t1}} = ${k.toFixed(5)}\\ldots\\) and \\(t = ${v.at}\\), the rate is \\(${sf(rate, 3).value}\\) per ${c.t.slice(0, -1)}.` }
        ]
      };
    }
    const j = v.j / 100, sum = dec(k0 + j), t = Math.log(v.M) / (k0 + j), rate = k0 * v.N * Math.exp(k0 * t);
    return {
      stem: `Two kinds of insect live in the same field. After \\(t\\) days there are \\(P = ${v.N}e^{${dec(k0)}t}\\) of the first kind and \\(Q = ${v.M * v.N}e^{-${dec(j)}t}\\) of the second kind.`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the exact value of \\(t\\) when the two numbers are equal.", boxes: [{ id: "t", label: "\\(t =\\)", answer: konst(`ln(${v.M})/${sum}`) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(e^{${sum}t} = ${v.M}\\)`, "M1 (on the paper) for taking \\(\\ln\\)", `A1 (3 marks) for \\(t = \\frac{\\ln ${v.M}}{${sum}}\\)`], explanation: `\\(${v.N}e^{${dec(k0)}t} = ${v.M * v.N}e^{-${dec(j)}t}\\). Divide by \\(${v.N}\\) and multiply by \\(e^{${dec(j)}t}\\): \\(e^{${sum}t} = ${v.M}\\). So \\(t = \\frac{\\ln ${v.M}}{${sum}}\\).` },
        { id: "b", label: "(b)", stem: "Find the rate at which \\(P\\) is increasing at that time, in insects per day to 3 significant figures.", boxes: [{ id: "r", label: "Rate (per day):", answer: sf(rate, 3) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{dP}{dt} = ${dec(k0 * v.N)}e^{${dec(k0)}t}\\)`, `A1 (2 marks) for \\(${sf(rate, 3).value}\\)`], explanation: `\\(\\frac{dP}{dt} = ${dec(k0)} \\times ${v.N}e^{${dec(k0)}t}\\). With \\(t = ${t.toFixed(4)}\\ldots\\), this is \\(${sf(rate, 3).value}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-exponential-models-growth",
  subject: "ial-maths", paper: 3, topic: "exponential-models", specRefs: ["3J"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "EM2: times, rates of change, two models",
  ...pattern
});
