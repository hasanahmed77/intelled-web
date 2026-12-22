// LG1: y = axⁿ from a straight line of log y against log x (pattern catalogue: logarithmic-graphs.md).
// Spec: 3H Logarithmic graphs for y = axⁿ and y = kbˣ.
import { defineTemplate } from "@/features/content/template";
import { exactQ, Q, sf, type Pattern } from "../../../lib/common";
import { dec, safeSf } from "../../../lib/models";

/**
 * easy: gradient and vertical intercept given: n and a, then y at a value of x.
 * medium: two points on the line: gradient, intercept, n and a.
 * hard: ln y against ln x from two points: n and a, then x for a value of y.
 */
type Params = { n2: number; c10: number; x1: number; w: number; ctx: number; at: number };

const CTX = [
  { stem: "A scientist measures the mass \\(y\\) grams of a plant when its stem is \\(x\\) cm wide." },
  { stem: "An engineer measures the power \\(y\\) watts that a machine needs at speed \\(x\\) m/s." },
  { stem: "A student records the readings \\(x\\) and \\(y\\) in an experiment." },
  { stem: "A biologist compares the daily energy use \\(y\\) units of animals with their mass \\(x\\) kg." }
];

/** Medium and hard: logs up to 7, too large for a real context. */
const PLAIN = [
  "A student records the readings \\(x\\) and \\(y\\) in an experiment.", "A scientist measures two quantities, \\(x\\) and \\(y\\).",
  "A computer model gives pairs of values of \\(x\\) and \\(y\\).", "An engineer collects data for two variables, \\(x\\) and \\(y\\)."
];

const pattern: Pattern<Params> = {
  // n = n2/4 , log a = c10/10
  pick: (rng) => ({ n2: rng.pick([1, 2, 3, 5, 6, 7, 8, 9, 10, 12]), c10: rng.pick([-1, 1]) * rng.int(1, 19), x1: rng.int(0, 3), w: rng.pick([2, 4]), ctx: rng.int(0, CTX.length - 1), at: rng.int(2, 9) }),
  accept(v, difficulty) {
    const n = v.n2 / 4, c = v.c10 / 10;
    const a = difficulty === "hard" ? Math.exp(c) : 10 ** c;
    if (!safeSf(a, 3)) return false;
    if (difficulty === "easy") return safeSf(10 ** (c + n * Math.log10(v.at)), 3);
    if (difficulty === "hard") return safeSf(Math.exp((Math.log(10 * v.at) - c) / n), 3) && (Math.log(10 * v.at) - c) / n < 9;
    return true;
  },
  build(v, difficulty) {
    const n = v.n2 / 4, c = v.c10 / 10, ln = difficulty === "hard";
    const LOG = ln ? "\\ln" : "\\log_{10}", B = ln ? "e" : "10";
    const a = ln ? Math.exp(c) : 10 ** c;
    const sgn = c < 0 ? `- ${dec(-c)}` : `+ ${dec(c)}`;
    const model = "They use the model \\(y = ax^{n}\\), where \\(a\\) and \\(n\\) are constants.";
    const why = `Take logs of \\(y = ax^{n}\\): \\(${LOG} y = n${LOG} x + ${LOG} a\\). So the gradient is \\(n\\) and the vertical intercept is \\(${LOG} a\\).`;
    const boxes = [
      { id: "n", label: "\\(n =\\)", answer: exactQ(Q(v.n2, 4)) },
      { id: "a", label: "\\(a =\\) (3 significant figures)", answer: sf(a, 3), commonErrors: [{ match: { type: "number" as const, value: c }, feedback: `The intercept is \\(${LOG} a\\), not \\(a\\). So \\(a = ${B}^{${dec(c)}}\\).` }] }
    ];
    const aLine = `\\(a = ${B}^{${dec(c)}} = ${sf(a, 3).value}\\)`;
    if (difficulty === "easy") {
      const y = 10 ** (c + n * Math.log10(v.at));
      return {
        stem: `${CTX[v.ctx].stem} ${model} The graph of \\(\\log_{10} y\\) against \\(\\log_{10} x\\) is a straight line with gradient \\(${dec(n)}\\) that meets the vertical axis at \\((0, ${dec(c)})\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the values of \\(n\\) and \\(a\\).", boxes, rule: { kind: "each", marks: { n: 1, a: 2 } }, markScheme: [`B1 (1 mark) for \\(n = ${dec(n)}\\)`, `M1 A1 (2 marks) for ${aLine}`], explanation: `${why} \\(n = ${dec(n)}\\) and ${aLine}.` },
          { id: "b", label: "(b)", stem: `Use the equation of the line to estimate \\(y\\) when \\(x = ${v.at}\\), to 3 significant figures.`, boxes: [{ id: "y", label: "\\(y =\\)", answer: sf(y, 3) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\log_{10} y = ${dec(n)}\\log_{10} ${v.at} ${sgn}\\)`, `A1 (2 marks) for \\(${sf(y, 3).value}\\)`], explanation: `\\(\\log_{10} y = ${dec(n)}\\log_{10} ${v.at} ${sgn} = ${Math.log10(y).toFixed(4)}\\), so \\(y = 10^{${Math.log10(y).toFixed(4)}} = ${sf(y, 3).value}\\).` }
        ]
      };
    }
    const [X1, X2] = [v.x1 + 1, v.x1 + 1 + v.w];
    const [Y1, Y2] = [n * X1 + c, n * X2 + c];
    const pts = `\\((${X1}, ${dec(Y1)})\\) and \\((${X2}, ${dec(Y2)})\\)`;
    const grad = `gradient is \\(\\frac{${dec(Y2)} - ${Y1 < 0 ? `(${dec(Y1)})` : dec(Y1)}}{${X2} - ${X1}} = ${dec(n)}\\)`;
    const first = {
      id: "a", label: "(a)", stem: `Find the equation of the line, giving \\(${LOG} y\\) in terms of \\(${LOG} x\\).`,
      boxes: [
        { id: "m", label: "Gradient:", answer: exactQ(Q(v.n2, 4)) },
        { id: "c", label: "Vertical intercept:", answer: exactQ(Q(v.c10, 10)) }
      ],
      rule: { kind: "each" as const, marks: { m: 1, c: 1 } },
      markScheme: [`M1 (1 mark) for: the ${grad}`, `A1 (1 mark) for \\(${LOG} y = ${dec(n)}${LOG} x ${sgn}\\)`],
      explanation: `The ${grad}. Then \\(${dec(Y1)} - ${dec(n)} \\times ${X1} = ${dec(c)}\\) is the intercept. So \\(${LOG} y = ${dec(n)}${LOG} x ${sgn}\\).`
    };
    const second = { id: "b", label: "(b)", stem: "Hence find the values of \\(n\\) and \\(a\\).", boxes, rule: { kind: "each" as const, marks: { n: 1, a: 2 } }, markScheme: [`B1 (1 mark) for \\(n = ${dec(n)}\\)`, `M1 A1 (2 marks) for ${aLine}`], explanation: `${why} \\(n = ${dec(n)}\\) and ${aLine}.` };
    const stem = `${PLAIN[v.ctx]} ${model} The graph of \\(${LOG} y\\) against \\(${LOG} x\\) is a straight line through ${pts}.`;
    if (difficulty === "medium") return { stem, parts: [first, second] };
    const y = 10 * v.at, lx = (Math.log(y) - c) / n;
    return {
      stem,
      parts: [first, second, {
        id: "c", label: "(c)", stem: `Use the equation of the line to find \\(x\\) when \\(y = ${y}\\), to 3 significant figures.`,
        boxes: [{ id: "x", label: "\\(x =\\)", answer: sf(Math.exp(lx), 3) }], rule: { kind: "all", marks: 2 },
        markScheme: [`M1 (on the paper) for \\(\\ln x = \\frac{\\ln ${y} ${c < 0 ? "+" : "-"} ${dec(Math.abs(c))}}{${dec(n)}}\\)`, `A1 (2 marks) for \\(x = ${sf(Math.exp(lx), 3).value}\\)`],
        explanation: `\\(\\ln ${y} = ${dec(n)}\\ln x ${sgn}\\), so \\(\\ln x = \\frac{\\ln ${y} ${c < 0 ? "+" : "-"} ${dec(Math.abs(c))}}{${dec(n)}} = ${lx.toFixed(4)}\\) and \\(x = ${sf(Math.exp(lx), 3).value}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-log-graphs-power-law",
  subject: "ial-maths", paper: 3, topic: "logarithmic-graphs", specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LG1: y = axⁿ from a log–log line",
  ...pattern
});
