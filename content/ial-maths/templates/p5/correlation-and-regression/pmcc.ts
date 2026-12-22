// CR1: summary statistics and the product moment correlation coefficient (pattern catalogue: correlation-and-regression.md).
// Spec: 5I The product moment correlation coefficient.
import { defineTemplate } from "@/features/content/template";
import { sf, type Pattern } from "../../../lib/common";
import { PAIRS, pickPairs, shortDecimal, summary, type Pair } from "../../../lib/bivariate";
import { choiceOf } from "../../../lib/choice";
import { clearSf, shown, tidy } from "../../../lib/stats";

/**
 * easy: r from Sxx, Syy and Sxy.
 * medium: Sxx, Syy and Sxy from the sums, then r.
 * hard: coded data: Sxy for the coded values, r, and the effect of the coding.
 */
type Params = { d: Pair; ctx: number; a: number; k: number };

const pattern: Pattern<Params> = {
  pick(rng) { const ctx = rng.int(0, 4); return { d: pickPairs(rng, PAIRS[ctx], rng.pick([8, 10])), ctx, a: 10 * rng.int(1, 9), k: rng.pick([2, 5, 10]) }; },
  accept({ d }) { const s = summary(d); return Math.abs(s.r) < 0.985 && Math.abs(s.r) > 0.55 && s.Sxx > 20 && s.Syy > 20 && clearSf(s.r, 3) && [s.Sxx, s.Syy, s.Sxy].every((v) => shortDecimal(v, 3)); },
  build({ d, ctx, a, k }, difficulty) {
    const c = PAIRS[ctx], s = summary(d), num = (v: number) => ({ type: "number" as const, value: tidy(v) });
    const rBox = { id: "r", label: "\\(r =\\)", answer: sf(s.r, 3), commonErrors: [{ match: sf(-s.r, 3), feedback: `\\(r\\) has the same sign as \\(S_{xy}\\).` }] };
    const rHow = `r = \\frac{S_{xy}}{\\sqrt{S_{xx}S_{yy}}} = \\frac{${tidy(s.Sxy)}}{\\sqrt{${tidy(s.Sxx)} \\times ${tidy(s.Syy)}}} = ${shown(s.r, 3)}`;
    if (difficulty === "easy") {
      const strength = Math.abs(s.r) > 0.8 ? "strong" : "fairly strong";
      const right = `As the ${c.xName} increases, the ${c.yName} tends to ${c.up ? "increase" : "decrease"}`, wrong = `As the ${c.xName} increases, the ${c.yName} tends to ${c.up ? "decrease" : "increase"}`;
      return {
        stem: `${c.intro}. For ${s.n} pairs of values, \\(S_{xx} = ${tidy(s.Sxx)}\\), \\(S_{yy} = ${tidy(s.Syy)}\\) and \\(S_{xy} = ${tidy(s.Sxy)}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the product moment correlation coefficient, \\(r\\), to 3 significant figures.", boxes: [rBox], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${tidy(s.Sxy)}}{\\sqrt{${tidy(s.Sxx)} \\times ${tidy(s.Syy)}}}\\)`, `A1 (2 marks) for \\(${shown(s.r, 3)}\\)`], explanation: `\\(${rHow}\\).` },
          { id: "b", label: "(b)", stem: "What does this value show?", boxes: [{ id: "w", label: "", answer: choiceOf([right, wrong, `The ${c.xName} and the ${c.yName} aren't related`, `A change in the ${c.xName} never changes the ${c.yName}`]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for: ${right.charAt(0).toLowerCase()}${right.slice(1)}`], explanation: `\\(${shown(s.r, 3)}\\) is ${strength} ${c.up ? "positive" : "negative"} correlation, so the ${c.yName} tends to go ${c.up ? "up" : "down"} when the ${c.xName} goes up.` }
        ]
      };
    }
    const sums = `\\(\\sum x = ${s.sx}\\), \\(\\sum y = ${s.sy}\\), \\(\\sum x^{2} = ${s.sxx}\\), \\(\\sum y^{2} = ${s.syy}\\) and \\(\\sum xy = ${s.sxy}\\)`;
    const Sbox = (id: string, tex: string, v: number, raw: number) => ({ id, label: `\\(${tex} =\\)`, answer: num(v), commonErrors: [{ match: num(raw), feedback: `Divide the product of the sums by \\(n = ${s.n}\\) before you subtract.` }] });
    if (difficulty === "medium") {
      return {
        stem: `${c.intro}. For ${s.n} pairs of values, ${sums}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find \\(S_{xx}\\) and \\(S_{xy}\\).", boxes: [Sbox("x", "S_{xx}", s.Sxx, s.sxx - s.sx ** 2), Sbox("p", "S_{xy}", s.Sxy, s.sxy - s.sx * s.sy)], rule: { kind: "each", marks: { x: 2, p: 1 } }, markScheme: [`M1 A1 (2 marks) for \\(S_{xx} = ${s.sxx} - \\frac{${s.sx}^{2}}{${s.n}} = ${tidy(s.Sxx)}\\)`, `A1 (1 mark) for \\(S_{xy} = ${s.sxy} - \\frac{${s.sx} \\times ${s.sy}}{${s.n}} = ${tidy(s.Sxy)}\\)`], explanation: `\\(S_{xx} = \\sum x^{2} - \\frac{(\\sum x)^{2}}{n} = ${s.sxx} - \\frac{${s.sx}^{2}}{${s.n}} = ${tidy(s.Sxx)}\\). \\(S_{xy} = \\sum xy - \\frac{\\sum x \\sum y}{n} = ${s.sxy} - \\frac{${s.sx} \\times ${s.sy}}{${s.n}} = ${tidy(s.Sxy)}\\).` },
          { id: "b", label: "(b)", stem: `Given that \\(S_{yy} = ${tidy(s.Syy)}\\), find the product moment correlation coefficient, to 3 significant figures.`, boxes: [rBox], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${tidy(s.Sxy)}}{\\sqrt{${tidy(s.Sxx)} \\times ${tidy(s.Syy)}}}\\)`, `A1 (2 marks) for \\(${shown(s.r, 3)}\\)`], explanation: `\\(${rHow}\\).` }
        ]
      };
    }
    // coded: u = x, v = (y - a)/k is given by sums; Suv = Sxy/k
    const Suv = s.Sxy / k, Svv = s.Syy / (k * k);
    return {
      stem: `${c.intro}. The values of \\(y\\) are coded with \\(v = \\frac{y - ${a}}{${k}}\\). For ${s.n} pairs of values, \\(S_{xx} = ${tidy(s.Sxx)}\\), \\(S_{vv} = ${tidy(Svv)}\\) and \\(S_{xv} = ${tidy(Suv)}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the product moment correlation coefficient of \\(x\\) and \\(v\\), to 3 significant figures.", boxes: [rBox], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${tidy(Suv)}}{\\sqrt{${tidy(s.Sxx)} \\times ${tidy(Svv)}}}\\)`, `A1 (2 marks) for \\(${shown(s.r, 3)}\\)`], explanation: `\\(\\frac{S_{xv}}{\\sqrt{S_{xx}S_{vv}}} = \\frac{${tidy(Suv)}}{\\sqrt{${tidy(s.Sxx)} \\times ${tidy(Svv)}}} = ${shown(s.r, 3)}\\).` },
        { id: "b", label: "(b)", stem: "Write down the product moment correlation coefficient of \\(x\\) and \\(y\\).", boxes: [{ id: "r", label: "\\(r =\\)", answer: sf(s.r, 3) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${shown(s.r, 3)}\\), the same as in part (a)`], explanation: `Subtracting ${a} and dividing by ${k} doesn't change how close the points are to a straight line, so \\(r\\) is the same: \\(${shown(s.r, 3)}\\).` },
        { id: "c", label: "(c)", stem: "Find \\(S_{yy}\\) and \\(S_{xy}\\).", boxes: [{ id: "y", label: "\\(S_{yy} =\\)", answer: num(s.Syy), commonErrors: [{ match: num(Svv * k), feedback: `\\(S_{yy}\\) uses squares, so multiply by \\(${k}^{2}\\).` }] }, { id: "p", label: "\\(S_{xy} =\\)", answer: num(s.Sxy) }], rule: { kind: "each", marks: { y: 2, p: 1 } }, markScheme: [`M1 A1 (2 marks) for \\(${k}^{2} \\times ${tidy(Svv)} = ${tidy(s.Syy)}\\)`, `B1 (1 mark) for \\(${k} \\times ${tidy(Suv)} = ${tidy(s.Sxy)}\\)`], explanation: `\\(y = ${k}v + ${a}\\). \\(S_{yy}\\) is multiplied by \\(${k}^{2}\\): \\(${k * k} \\times ${tidy(Svv)} = ${tidy(s.Syy)}\\). Only one of the two variables in \\(S_{xy}\\) is coded, so it is multiplied by \\(${k}\\): \\(${tidy(s.Sxy)}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-correlation-pmcc",
  subject: "ial-maths", paper: 5, topic: "correlation-and-regression", specRefs: ["5I"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "CR1: summary statistics and the PMCC, with coding",
  ...pattern
});
