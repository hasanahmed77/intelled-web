// CR2: least squares regression lines (pattern catalogue: correlation-and-regression.md).
// Spec: 5H Scatter diagrams and least squares regression.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { PAIRS, pickPairs, shortDecimal, summary, type Pair } from "../../../lib/bivariate";
import { neatly } from "../../../lib/neat";
import { clearSf, shown, tidy } from "../../../lib/stats";

/**
 * easy: the line from Sxy, Sxx and the means.
 * medium: the line from the sums, then an estimate.
 * hard: a line for coded data turned into a line for the real variables, then an estimate.
 */
type Params = { d: Pair; ctx: number; A: number; k: number; a: number; b: number; m: number; at: number };

const pattern: Pattern<Params> = {
  pick(rng) { const ctx = rng.int(0, 4); return { d: pickPairs(rng, PAIRS[ctx], rng.pick([8, 10])), ctx, A: 10 * rng.int(1, 12), k: rng.pick([2, 4, 5, 10]), a: rng.int(5, 60) / 10, b: (rng.bool() ? 1 : -1) * rng.int(4, 45) / 20, m: rng.pick([10, 20, 50]), at: rng.int(1, 9) }; },
  accept(v, difficulty) {
    const s = summary(v.d);
    if (difficulty === "hard") return v.a + (v.b * v.at) !== 0;
    const x0 = mid(v.d), y0 = s.a + s.b * x0;
    return Math.abs(s.r) > 0.6 && [s.Sxx, s.Sxy].every((t) => shortDecimal(t, 3)) && clearSf(s.a, 3) && clearSf(s.b, 3) && Math.abs(s.a) > 1 && y0 > 0 && s.Sxx > 20;
  },
  build(v, difficulty) {
    const s = summary(v.d), num = (x: number) => ({ type: "number" as const, value: tidy(x) }), sgn = (t: number, body = "") => `${t < 0 ? "-" : "+"} ${shown(Math.abs(t), 3)}${body}`;
    if (difficulty !== "hard") {
      const c = PAIRS[v.ctx], x0 = mid(v.d), y0 = s.a + s.b * x0, lineL = `y = ${shown(s.a, 3)} ${sgn(s.b, "x")}`;
      const boxes = [{ id: "b", label: "\\(b =\\)", answer: sf(s.b, 3) }, { id: "a", label: "\\(a =\\)", answer: sf(s.a, 3) }];
      const how = `\\(b = \\frac{S_{xy}}{S_{xx}} = \\frac{${tidy(s.Sxy)}}{${tidy(s.Sxx)}} = ${shown(s.b, 4)}\\). \\(a = \\bar{y} - b\\bar{x} = ${shown(s.ybar, 5)} - ${s.b < 0 ? `(${shown(s.b, 4)})` : shown(s.b, 4)} \\times ${shown(s.xbar, 5)} = ${shown(s.a, 3)}\\). The line is \\(${lineL}\\).`;
      const est = { id: "b", label: "(b)", stem: `Use the line to estimate \\(y\\) when \\(x = ${x0}\\). Give your answer to the nearest whole number.`, boxes: [{ id: "y", label: `\\(y =\\)`, answer: { type: "number" as const, value: Math.round(y0), accuracy: { kind: "range" as const, min: tidy(y0 - Math.max(1, Math.abs(y0) * 0.03)), max: tidy(y0 + Math.max(1, Math.abs(y0) * 0.03)) } } }], rule: { kind: "all" as const, marks: 2 }, markScheme: ["M1 (on the paper) for putting the value into the line", `A1 (2 marks) for about \\(${Math.round(y0)}\\) (an answer within 1 or 3% is accepted, because of rounding)`], explanation: `\\(${shown(s.a, 3)} ${sgn(s.b)} \\times ${x0} = ${shown(y0, 4)}\\), which is about \\(${Math.round(y0)}\\).` };
      if (difficulty === "easy") {
        return {
          stem: `${c.intro}. For the data, \\(\\bar{x} = ${tidy(s.xbar)}\\), \\(\\bar{y} = ${tidy(s.ybar)}\\), \\(S_{xx} = ${tidy(s.Sxx)}\\) and \\(S_{xy} = ${tidy(s.Sxy)}\\).`,
          parts: [{ id: "a", label: "", stem: "The regression line of \\(y\\) on \\(x\\) is \\(y = a + bx\\). Find \\(b\\) and \\(a\\), each to 3 significant figures.", boxes, rule: { kind: "each", marks: { b: 2, a: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(b = ${shown(s.b, 3)}\\)`, `M1 A1 (2 marks) for \\(a = ${shown(s.a, 3)}\\)`], explanation: how }]
        };
      }
      return {
        stem: `${c.intro}. For ${s.n} pairs of values, \\(\\sum x = ${s.sx}\\), \\(\\sum y = ${s.sy}\\), \\(\\sum x^{2} = ${s.sxx}\\) and \\(\\sum xy = ${s.sxy}\\).`,
        parts: [{ id: "a", label: "(a)", stem: "The regression line of \\(y\\) on \\(x\\) is \\(y = a + bx\\). Find \\(S_{xx}\\) and \\(S_{xy}\\), and then \\(b\\) and \\(a\\) to 3 significant figures.", boxes: [{ id: "sx", label: "\\(S_{xx} =\\)", answer: num(s.Sxx) }, { id: "sy", label: "\\(S_{xy} =\\)", answer: num(s.Sxy) }, ...boxes], rule: { kind: "each", marks: { sx: 1, sy: 1, b: 2, a: 2 } }, markScheme: [`B1 (1 mark) for \\(S_{xx} = ${tidy(s.Sxx)}\\)`, `B1 (1 mark) for \\(S_{xy} = ${tidy(s.Sxy)}\\)`, `M1 A1 (2 marks) for \\(b = ${shown(s.b, 3)}\\)`, `M1 A1 (2 marks) for \\(a = ${shown(s.a, 3)}\\)`], explanation: `\\(S_{xx} = ${s.sxx} - \\frac{${s.sx}^{2}}{${s.n}} = ${tidy(s.Sxx)}\\) and \\(S_{xy} = ${s.sxy} - \\frac{${s.sx} \\times ${s.sy}}{${s.n}} = ${tidy(s.Sxy)}\\). ${how}` }, est]
      };
    }
    // coded line v = a + b u with u = (x - A)/k, v = y/m → y = m a - m b A/k + (m b/k) x
    const { A, k, a, b, m, at } = v, B = tidy((m * b) / k), C = tidy(m * a - (m * b * A) / k), x1 = A + k * at, y1 = tidy(m * (a + b * at));
    const lin = `v = ${a} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}u`;
    return {
      stem: `Two variables \\(x\\) and \\(y\\) are coded with \\(u = \\frac{x - ${A}}{${k}}\\) and \\(v = \\frac{y}{${m}}\\). The regression line of \\(v\\) on \\(u\\) is \\(${lin}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the regression line of \\(y\\) on \\(x\\), in the form \\(y = c + dx\\).", boxes: [{ id: "d", label: "\\(d =\\)", answer: num(B), commonErrors: tidy(b * m) === B ? [] : [{ match: num(b * m), feedback: `\\(u\\) contains \\(\\frac{x}{${k}}\\), so divide by \\(${k}\\) as well.` }] }, { id: "c", label: "\\(c =\\)", answer: num(C) }], rule: { kind: "each", marks: { d: 2, c: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(d = \\frac{${m} \\times ${b < 0 ? `(${b})` : b}}{${k}} = ${B}\\)`, `M1 A1 (2 marks) for \\(c = ${C}\\)`], explanation: `Replace \\(u\\) and \\(v\\): \\(\\frac{y}{${m}} = ${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}\\left(\\frac{x - ${A}}{${k}}\\right)\\). Multiply by \\(${m}\\) and expand: \\(y = ${C} ${B < 0 ? "-" : "+"} ${Math.abs(B)}x\\).` },
        { id: "b", label: "(b)", stem: `Estimate \\(y\\) when \\(x = ${x1}\\).`, boxes: [{ id: "y", label: "\\(y =\\)", answer: num(y1) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${y1}\\)`], explanation: `\\(u = \\frac{${x1} - ${A}}{${k}} = ${at}\\), so \\(v = ${tidy(a + b * at)}\\) and \\(y = ${m} \\times ${tidy(a + b * at)} = ${y1}\\). The line from part (a) gives the same answer.` }
      ]
    };
  }
};
/** A whole number inside the range of x that isn't in the data. */
function mid({ x }: Pair): number { let v = Math.round((x[0] + x[x.length - 1]) / 2); while (x.includes(v)) v++; return v; }

export default defineTemplate<Params>({
  id: "is1-correlation-regression",
  subject: "ial-maths", paper: 5, topic: "correlation-and-regression", specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CR2: least squares regression line, coded data",
  ...neatly(pattern)
});
