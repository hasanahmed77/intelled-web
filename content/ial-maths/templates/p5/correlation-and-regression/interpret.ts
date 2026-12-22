// CR3: interpreting a regression line and deciding if an estimate is reliable (pattern catalogue: correlation-and-regression.md).
// Spec: 5H Scatter diagrams and least squares regression; 5I The product moment correlation coefficient.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { PAIRS } from "../../../lib/bivariate";
import { choiceOf } from "../../../lib/choice";
import { tidy } from "../../../lib/stats";

/**
 * easy: which variable is the response, and the sign of r.
 * medium: the meaning of the gradient in context, and a change in y.
 * hard: two estimates: which one is reliable and why, and what a large r doesn't prove.
 */
type Params = { ctx: number; b: number; a: number; r: number; lo: number; w: number; out: number; step: number };

const pattern: Pattern<Params> = {
  pick(rng) {
    const ctx = rng.int(0, 4), c = PAIRS[ctx];
    return { ctx, b: tidy(c.slope + rng.int(-9, 9) / 10 * Math.min(1, Math.abs(c.slope) / 2)), a: c.y0 + rng.int(-5, 5), r: rng.int(81, 97) / 100, lo: c.x0 + rng.int(0, 3), w: Math.round(c.dx * 0.6) + rng.int(0, 4), out: rng.int(6, 12), step: rng.int(2, 6) };
  },
  accept: ({ a, b, lo, w, step }) => a + b * (lo + w) > 0 && Math.abs(b) >= 0.4 && !Number.isInteger(b) && step < w,
  build({ ctx, b, a, r, lo, w, out, step }, difficulty) {
    const c = PAIRS[ctx], R = c.up ? r : -r, line = `y = ${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}x`, hi = lo + w;
    const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1), up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
    if (difficulty === "easy") {
      const resp = [`${up(c.yName)}, because it depends on the ${c.xName}`, `${up(c.xName)}, because it depends on the ${c.yName}`, `${up(c.xName)}, because it is plotted on the \\(x\\)-axis`];
      return {
        stem: `${c.intro}. The product moment correlation coefficient is \\(${R}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Which is the response variable?", boxes: [{ id: "v", label: "", answer: choiceOf(resp) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${low(resp[0])}`], explanation: `The response variable is the one that you expect to change because of the other. The ${c.yName} may depend on the ${c.xName}, not the other way round.` },
          { id: "b", label: "(b)", stem: "Describe the correlation, and say if a straight line is a good model.", boxes: [{ id: "k", label: "Correlation:", answer: choiceOf(c.up ? ["Strong positive", "Strong negative", "Weak positive", "No correlation"] : ["Strong negative", "Strong positive", "Weak negative", "No correlation"]) }, { id: "m", label: "Straight line:", answer: choiceOf([`Suitable, because \\(r\\) is close to \\(${c.up ? 1 : -1}\\)`, `Not suitable, because \\(r\\) is close to \\(${c.up ? 1 : -1}\\)`, "Suitable, because every pair of variables fits a line", "Not suitable, because \\(r\\) isn't a whole number"]) }], rule: { kind: "each", marks: { k: 1, m: 1 } }, markScheme: [`B1 (1 mark) for: strong ${c.up ? "positive" : "negative"}`, `B1 (1 mark) for: suitable, because \\(r\\) is close to \\(${c.up ? 1 : -1}\\)`], explanation: `\\(${R}\\) is close to \\(${c.up ? 1 : -1}\\), so the points lie close to a straight line that slopes ${c.up ? "up" : "down"}.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const B = Math.abs(b), way = c.up ? "increases" : "decreases", opp = c.up ? "decreases" : "increases", unit = c.yUnit;
      const T = (w2: string, per: string, k = B) => `For ${per}, the ${c.yName} ${w2} by about ${k} ${unit}`;
      return {
        stem: `${c.intro}. The regression line of \\(y\\) on \\(x\\) is \\(${line}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "What does the gradient of the line mean here?", boxes: [{ id: "g", label: "", answer: choiceOf([T(way, c.per), T(opp, c.per), T(way, c.per, a), `When the ${c.xName} is 0, the ${c.yName} is about ${B} ${unit}`]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${low(T(way, c.per))}`], explanation: `The gradient is \\(${b}\\): the change in \\(y\\) when \\(x\\) goes up by 1. So for ${c.per}, the ${c.yName} ${way} by about ${B} ${unit}.` },
          { id: "b", label: "(b)", stem: `\\(x\\) increases by ${step}. By how much does the line predict that \\(y\\) ${way}?`, boxes: [{ id: "d", label: `${up(way.slice(0, -1))} in \\(y\\):`, answer: { type: "number", value: tidy(B * step) } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${step} \\times ${B} = ${tidy(B * step)}\\)`], explanation: `Multiply the gradient by the change in \\(x\\): \\(${step} \\times ${B} = ${tidy(B * step)}\\).` }
        ]
      };
    }
    const x1 = lo + Math.floor(w / 2), x2 = hi + out, y1 = tidy(a + b * x1);
    const why = [`\\(x = ${x1}\\) is inside the range of the data, but \\(x = ${x2}\\) is outside it`, `\\(x = ${x2}\\) is inside the range of the data, but \\(x = ${x1}\\) is outside it`, "Estimates for larger values are always closer", "Both estimates come from the same line"];
    return {
      stem: `${c.intro}. The values of \\(x\\) are from ${lo} to ${hi}, \\(r = ${R}\\), and the regression line of \\(y\\) on \\(x\\) is \\(${line}\\). It is used to estimate \\(y\\) when \\(x = ${x1}\\) and when \\(x = ${x2}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: `Find the estimate for \\(x = ${x1}\\).`, boxes: [{ id: "y", label: "\\(y =\\)", answer: { type: "number", value: y1 } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${y1}\\)`], explanation: `\\(${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${x1} = ${y1}\\).` },
        { id: "b", label: "(b)", stem: "Which estimate is more reliable, and why?", boxes: [{ id: "w", label: "More reliable:", answer: choiceOf([`The one for \\(x = ${x1}\\)`, `The one for \\(x = ${x2}\\)`]) }, { id: "y", label: "Reason:", answer: choiceOf(why) }], rule: { kind: "each", marks: { w: 1, y: 1 } }, markScheme: [`B1 (1 mark) for: the one for \\(x = ${x1}\\)`, `B1 (1 mark) for the reason: ${x1} is in the range of the data and ${x2} isn't`], explanation: `The data only cover ${lo} to ${hi}. We can't be sure that the same line still fits at \\(x = ${x2}\\), which is outside the data (extrapolation).` },
        { id: "c", label: "(c)", stem: `Someone says that \\(r = ${R}\\) proves that a change in the ${c.xName} causes a change in the ${c.yName}. Is this right?`, boxes: [{ id: "c", label: "", answer: choiceOf(["No: correlation doesn't prove that one thing causes the other", "Yes: a value this close to \\(1\\) or \\(-1\\) proves a cause", "No: \\(r\\) would need to be exactly \\(1\\) to prove a cause", "Yes: the regression line shows which one is the cause"]) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 (1 mark) for: no, correlation doesn't prove a cause"], explanation: "\\(r\\) only measures how close the points are to a straight line. Something else could affect both variables." }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-correlation-interpret",
  subject: "ial-maths", paper: 5, topic: "correlation-and-regression", specRefs: ["5H", "5I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CR3: interpretation and reliability",
  ...pattern
});
