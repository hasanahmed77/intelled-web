// LG2: y = kbᵗ from a straight line of log y against t, and what the constants mean (pattern catalogue: logarithmic-graphs.md).
// Spec: 3H Logarithmic graphs for y = axⁿ and y = kbˣ.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { dp, sf, type Pattern } from "../../../lib/common";
import { dec, safeSf } from "../../../lib/models";

/**
 * easy: the equation of the line is given: k and b.
 * medium: two points on the line: k and b, and what b means.
 * hard: the equation is given: k and b, what k means, and the time to reach a value.
 */
type Params = { m: number; c: number; t1: number; w: number; ctx: number; up: boolean; f: number };

const CTX = [
  { what: "The value of an old coin", y: "V", unit: "pounds", t: "years after 2010", per: "year", thing: "value of the coin" },
  { what: "The number of bacteria in a dish", y: "N", unit: "thousand", t: "hours after noon", per: "hour", thing: "number of bacteria" },
  { what: "The number of followers of a new channel", y: "F", unit: "hundred", t: "weeks after it opened", per: "week", thing: "number of followers" },
  { what: "The mass of a chemical left in a tank", y: "M", unit: "grams", t: "days after a leak", per: "day", thing: "mass of the chemical" },
  { what: "The price of a laptop", y: "P", unit: "pounds", t: "months after its launch", per: "month", thing: "price of the laptop" }
];
const choice = (texts: string[]): ChoiceSpec => {
  const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return { type: "choice", options: texts.map((text) => ({ id: id(text), text })), answer: id(texts[0]) };
};
const T_OF = (v: Params) => Math.log10(v.f) / Math.abs(v.m / 1000);

const pattern: Pattern<Params> = {
  // log10 y = (m/1000) t + c/100
  pick: (rng) => ({ m: rng.int(8, 95), c: rng.int(60, 290), t1: rng.pick([2, 4, 5]), w: rng.pick([5, 10, 20]), ctx: rng.int(0, CTX.length - 1), up: rng.bool(), f: rng.int(2, 5) }),
  accept(v, difficulty) {
    const growing = v.ctx < 3;
    if (v.up !== growing) return false;
    const m = (v.up ? 1 : -1) * v.m / 1000;
    if (!safeSf(10 ** (v.c / 100), 3) || !safeSf(10 ** m, 3)) return false;
    if (difficulty !== "hard") return v.m % 2 === 0;
    const T = T_OF(v);
    return Math.abs(((T * 10) % 1) - 0.5) > 0.05 && T < 60 && T > 2;
  },
  build(v, difficulty) {
    const x = CTX[v.ctx], m = (v.up ? 1 : -1) * v.m / 1000, c = v.c / 100;
    const k = 10 ** c, b = 10 ** m;
    const lineL = `\\log_{10} ${x.y} = ${m < 0 ? `${dec(c)} - ${dec(-m)}t` : `${dec(m)}t + ${dec(c)}`}`;
    const intro = `${x.what}, \\(${x.y}\\) ${x.unit}, is modelled by \\(${x.y} = kb^{t}\\), where \\(t\\) is the number of ${x.t} and \\(k\\) and \\(b\\) are constants.`;
    const kb = (label: string, id: string) => ({
      id, label, stem: "Find the values of \\(k\\) and \\(b\\), each to 3 significant figures.",
      boxes: [
        { id: "k", label: "\\(k =\\)", answer: sf(k, 3) },
        { id: "b", label: "\\(b =\\)", answer: sf(b, 3), commonErrors: [{ match: { type: "number" as const, value: m }, feedback: `The gradient is \\(\\log_{10} b\\), so \\(b = 10^{${dec(m)}}\\).` }] }
      ],
      rule: { kind: "each" as const, marks: { k: 2, b: 2 } },
      markScheme: [`M1 A1 (2 marks) for \\(k = 10^{${dec(c)}} = ${sf(k, 3).value}\\)`, `M1 A1 (2 marks) for \\(b = 10^{${dec(m)}} = ${sf(b, 3).value}\\)`],
      explanation: `Take logs of the model: \\(\\log_{10} ${x.y} = \\log_{10} k + t\\log_{10} b\\). Compare with the line: \\(\\log_{10} k = ${dec(c)}\\), so \\(k = ${sf(k, 3).value}\\), and \\(\\log_{10} b = ${dec(m)}\\), so \\(b = ${sf(b, 3).value}\\).`
    });
    if (difficulty === "easy") {
      return { stem: `${intro} The graph of \\(\\log_{10} ${x.y}\\) against \\(t\\) is the straight line \\(${lineL}\\).`, parts: [kb("", "a")] };
    }
    if (difficulty === "medium") {
      const [T1, T2] = [v.t1, v.t1 + v.w];
      const y = (t: number) => dec(m * t + c);
      const right = `The ${x.thing} is multiplied by about ${sf(b, 3).value} each ${x.per}`;
      return {
        stem: `${intro} The graph of \\(\\log_{10} ${x.y}\\) against \\(t\\) is a straight line through \\((${T1}, ${y(T1)})\\) and \\((${T2}, ${y(T2)})\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Find the gradient of the line and its intercept with the vertical axis.",
            boxes: [{ id: "m", label: "Gradient:", answer: { type: "number", value: Number(dec(m)) } }, { id: "c", label: "Intercept:", answer: { type: "number", value: c } }],
            rule: { kind: "each", marks: { m: 1, c: 1 } },
            markScheme: [`M1 (1 mark) for \\(${dec(m)}\\)`, `A1 (1 mark) for \\(${dec(c)}\\)`],
            explanation: `Gradient \\(= \\frac{${y(T2)} - ${y(T1)}}{${T2} - ${T1}} = ${dec(m)}\\). Intercept \\(= ${y(T1)} - (${dec(m)}) \\times ${T1} = ${dec(c)}\\).`
          },
          kb("(b)", "b"),
          {
            id: "c", label: "(c)", stem: "What does the value of \\(b\\) tell you?",
            boxes: [{ id: "i", label: "", answer: choice([right, `The ${x.thing} ${v.up ? "goes up" : "goes down"} by about ${sf(b, 3).value} ${x.unit} each ${x.per}`, `The ${x.thing} was about ${sf(b, 3).value} ${x.unit} at the start`]) }],
            rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${right.toLowerCase()}`],
            explanation: `Each time \\(t\\) goes up by 1, \\(${x.y}\\) is multiplied by \\(b\\). So \\(b\\) is the multiplier for each ${x.per}, not an amount added or taken away.`
          }
        ]
      };
    }
    const T = T_OF(v), word = v.up ? `${v.f} times` : `\\(\\frac{1}{${v.f}}\\) of`;
    const right = `The ${x.thing} when t = 0, in ${x.unit}`;
    return {
      stem: `${intro} The graph of \\(\\log_{10} ${x.y}\\) against \\(t\\) is the straight line \\(${lineL}\\).`,
      parts: [
        kb("(a)", "a"),
        {
          id: "b", label: "(b)", stem: "What does the value of \\(k\\) represent?",
          boxes: [{ id: "i", label: "", answer: choice([right, `The change in the ${x.thing} each ${x.per}`, `The ${x.thing} in the long term`]) }],
          rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for the ${x.thing} at the start`],
          explanation: `When \\(t = 0\\), \\(b^{0} = 1\\), so \\(${x.y} = k\\). It is the ${x.thing} at the start of the model.`
        },
        {
          id: "c", label: "(c)", stem: `Find the value of \\(t\\) when \\(${x.y}\\) is ${word} its value at \\(t = 0\\). Use the equation of the line and give your answer to 1 decimal place.`,
          boxes: [{ id: "t", label: "\\(t =\\)", answer: dp(T, 1) }], rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(b^{t} = ${v.up ? v.f : `\\frac{1}{${v.f}}`}\\)`, `M1 (on the paper) for \\(${dec(m)}t = \\log_{10} ${v.up ? v.f : `\\frac{1}{${v.f}}`}\\)`, `A1 (3 marks) for \\(t = ${T.toFixed(1)}\\)`],
          explanation: `\\(b^{t} = ${v.up ? v.f : `\\frac{1}{${v.f}}`}\\), so \\(t\\log_{10} b = ${v.up ? "" : "-"}\\log_{10} ${v.f}\\). \\(\\log_{10} b = ${dec(m)}\\), so \\(t = \\frac{\\log_{10} ${v.f}}{${dec(Math.abs(m))}} = ${T.toFixed(1)}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-log-graphs-growth-law",
  subject: "ial-maths", paper: 3, topic: "logarithmic-graphs", specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LG2: y = kbᵗ from a log–linear line, interpreting k and b",
  ...pattern
});
