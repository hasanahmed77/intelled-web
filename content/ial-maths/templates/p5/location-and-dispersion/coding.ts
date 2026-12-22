// LD4: coding (pattern catalogue: location-and-dispersion.md).
// Spec: 5C Measures of location and coding; 5D Measures of dispersion.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { clearSf, shown, sum, tidy } from "../../../lib/stats";

/**
 * easy: y = x - a or y = x/b...: the mean and standard deviation of y given: those of x (one step each).
 * medium: y = (x - a)/b: the mean and standard deviation of x from those of y.
 * hard: Σy and Σy² of coded data: the mean and standard deviation of x.
 */
type Params = { a: number; b: number; ys: number[]; ym: number; ys10: number; ctx: number; kind: number };

const CTX = ["the heights, \\(x\\) metres, of mountains", "the salaries, \\(x\\) dollars a month, of workers", "the lengths, \\(x\\) metres, of roads", "the prices, \\(x\\) dollars, of laptops", "the volumes, \\(x\\) litres, of tanks"];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: 50 * rng.int(6, 40), b: rng.pick([5, 10, 20, 25, 50]), ys: Array.from({ length: rng.pick([8, 12, 15, 20, 25]) }, () => rng.int(-4, 14)), ym: rng.int(21, 99) / 10, ys10: rng.int(11, 45) / 10, ctx: rng.int(0, 4), kind: rng.int(0, 1) }),
  accept(v, difficulty) {
    if (difficulty !== "hard") return !Number.isInteger(v.ym);
    const n = v.ys.length, m = sum(v.ys) / n, sd = Math.sqrt(sum(v.ys.map((y) => y * y)) / n - m * m);
    return m > 0.5 && sd > 1 && clearSf(v.b * sd, 3) && clearSf(v.a + v.b * m, 4);
  },
  build(v, difficulty) {
    const { a, b, ym } = v, sy = v.ys10, num = (x: number) => ({ type: "number" as const, value: tidy(x) }), c = CTX[v.ctx];
    if (difficulty === "easy") {
      const shift = v.kind === 0, X = shift ? ym + a : ym * b, SD = shift ? sy : sy * b;
      return {
        stem: `A student records ${shift ? c : "values of \\(x\\)"}, and codes them with \\(y = ${shift ? `x - ${a}` : `\\frac{x}{${b}}`}\\). The coded values have mean \\(\\bar{y} = ${ym}\\) and standard deviation \\(\\sigma_{y} = ${sy}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the mean and the standard deviation of \\(x\\).", boxes: [{ id: "m", label: "\\(\\bar{x} =\\)", answer: num(X) }, { id: "s", label: "\\(\\sigma_{x} =\\)", answer: num(SD), commonErrors: shift ? [{ match: num(sy + a), feedback: "Taking the same number from every value doesn't change how spread out they are." }] : [] }], rule: { kind: "each", marks: { m: 1, s: 1 } },
          markScheme: [`B1 (1 mark) for \\(\\bar{x} = ${tidy(X)}\\)`, `B1 (1 mark) for \\(\\sigma_{x} = ${tidy(SD)}\\)`], explanation: shift ? `\\(x = y + ${a}\\), so \\(\\bar{x} = ${ym} + ${a} = ${tidy(X)}\\). Adding a number moves every value by the same amount, so the standard deviation is still \\(${sy}\\).` : `\\(x = ${b}y\\), so the mean and the standard deviation are both multiplied by ${b}: \\(\\bar{x} = ${tidy(X)}\\) and \\(\\sigma_{x} = ${tidy(SD)}\\).`
        }]
      };
    }
    const code = `y = \\frac{x - ${a}}{${b}}`;
    if (difficulty === "medium") {
      const X = a + b * ym, V = (b * sy) ** 2;
      return {
        stem: `A student records ${c}, and codes them with \\(${code}\\). The coded values have mean \\(\\bar{y} = ${ym}\\) and variance \\(${tidy(sy * sy)}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find the mean and the variance of \\(x\\).", boxes: [{ id: "m", label: "Mean of \\(x\\):", answer: num(X) }, { id: "v", label: "Variance of \\(x\\):", answer: num(V), commonErrors: [{ match: num(b * sy * sy), feedback: `The variance is multiplied by \\(${b}^{2}\\), not \\(${b}\\).` }, { match: num(V + a), feedback: "Adding a number to every value doesn't change the variance." }] }], rule: { kind: "each", marks: { m: 2, v: 2 } },
          markScheme: [`M1 A1 (2 marks) for \\(${b} \\times ${ym} + ${a} = ${tidy(X)}\\)`, `M1 A1 (2 marks) for \\(${b}^{2} \\times ${tidy(sy * sy)} = ${tidy(V)}\\)`], explanation: `\\(x = ${b}y + ${a}\\). So the mean is \\(${b} \\times ${ym} + ${a} = ${tidy(X)}\\). The variance is multiplied by \\(${b}^{2}\\), and adding ${a} doesn't change it: \\(${b ** 2} \\times ${tidy(sy * sy)} = ${tidy(V)}\\).`
        }]
      };
    }
    const n = v.ys.length, S = sum(v.ys), SQ = sum(v.ys.map((y) => y * y)), m = S / n, sd = Math.sqrt(SQ / n - m * m), X = a + b * m, SD = b * sd;
    return {
      stem: `A student records ${c}, for ${n} values, and codes them with \\(${code}\\). For the coded values, \\(\\sum y = ${S}\\) and \\(\\sum y^{2} = ${SQ}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the mean of \\(x\\), to 4 significant figures if it isn't exact.", boxes: [{ id: "y", label: "\\(\\bar{y} =\\)", answer: { type: "exact", value: `${S}/${n}`, decimalOk: true } }, { id: "m", label: "\\(\\bar{x} =\\)", answer: sf(X, 4) }], rule: { kind: "final", final: "m", marks: 3, method: [{ box: "y", marks: 1 }] }, markScheme: [`B1 (1 mark) for \\(\\bar{y} = \\frac{${S}}{${n}}\\)`, `M1 A1 (3 in all) for \\(${b} \\times \\frac{${S}}{${n}} + ${a} = ${shown(X, 4)}\\)`], explanation: `\\(\\bar{y} = \\frac{${S}}{${n}} = ${shown(m, 4)}\\). \\(x = ${b}y + ${a}\\), so \\(\\bar{x} = ${b} \\times \\frac{${S}}{${n}} + ${a} = ${shown(X, 4)}\\).` },
        { id: "b", label: "(b)", stem: "Find the standard deviation of \\(x\\), to 3 significant figures.", boxes: [{ id: "s", label: "\\(\\sigma_{x} =\\)", answer: sf(SD, 3) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(\\sigma_{y} = \\sqrt{\\frac{${SQ}}{${n}} - \\left(\\frac{${S}}{${n}}\\right)^{2}}\\)`, `M1 (on the paper) for multiplying by ${b}`, `A1 (3 marks) for \\(${shown(SD, 3)}\\)`], explanation: `\\(\\sigma_{y} = \\sqrt{\\frac{${SQ}}{${n}} - \\left(\\frac{${S}}{${n}}\\right)^{2}} = ${shown(sd, 4)}\\). Subtracting ${a} doesn't change the spread, so \\(\\sigma_{x} = ${b} \\times ${shown(sd, 4)} = ${shown(SD, 3)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-dispersion-coding",
  subject: "ial-maths", paper: 5, topic: "location-and-dispersion", specRefs: ["5C", "5D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LD4: coding",
  ...pattern
});
