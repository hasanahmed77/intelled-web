// DR3: skewness and choosing a model (pattern catalogue: data-representation.md).
// Spec: 5E Skewness and outliers.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { clearSf, awrt, shown, tidy } from "../../../lib/stats";

/**
 * easy: compare Q3 - Q2 with Q2 - Q1 and name the skew.
 * medium: compare the mean with the median, then the quartiles, and name the skew.
 * hard: a given measure of skewness, then whether a Normal model is suitable.
 */
type Params = { q: number; a: number; b: number; m: number; s: number; ctx: number; kind: number };

const CTX = [
  { what: "the times, in minutes, that patients waited at a clinic", it: "waiting times" }, { what: "the daily rainfall, in mm, in a town", it: "daily rainfall" },
  { what: "the masses, in grams, of plums from a farm", it: "masses" }, { what: "the ages, in years, of people on a tour", it: "ages" },
  { what: "the scores of students in a quiz", it: "scores" }, { what: "the lengths, in seconds, of calls to a help line", it: "call lengths" }
];
const SKEW = ["Positive skew", "Negative skew", "No skew: symmetrical"];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ q: rng.int(15, 60), a: rng.int(3, 14), b: rng.int(3, 14), m: rng.int(1, 30) / 5, s: rng.int(20, 60) / 5, ctx: rng.int(0, 5), kind: rng.int(0, 2) }),
  accept({ a, b, m, s, kind }, difficulty) {
    if (difficulty === "easy") return kind === 2 ? true : Math.abs(a - b) >= 2;
    if (difficulty === "medium") return Math.abs(a - b) >= 2 && m >= 2;
    const k = (3 * m) / s;
    return kind === 2 ? m <= 0.6 && clearSf(k, 2) && m < s / 10 : k > 0.6 && k < 2.5 && clearSf(k, 2, 0.08);
  },
  build({ q, a, b, m, s, ctx, kind }, difficulty) {
    const c = CTX[ctx], num = (value: number) => ({ type: "number" as const, value: tidy(value) });
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (difficulty === "easy") {
      const [L, U] = kind === 0 ? [lo, hi] : kind === 1 ? [hi, lo] : [a, a], right = SKEW[kind];
      const cmp = kind === 0 ? ">" : kind === 1 ? "<" : "=";
      return {
        stem: `The quartiles of ${c.what} are \\(Q_{1} = ${q}\\), \\(Q_{2} = ${q + L}\\) and \\(Q_{3} = ${q + L + U}\\).`,
        parts: [{
          id: "a", label: "", stem: "Find \\(Q_{2} - Q_{1}\\) and \\(Q_{3} - Q_{2}\\), and describe the skewness.",
          boxes: [{ id: "l", label: "\\(Q_{2} - Q_{1} =\\)", answer: num(L) }, { id: "u", label: "\\(Q_{3} - Q_{2} =\\)", answer: num(U) }, { id: "w", label: "", answer: choiceOf([right, ...SKEW.filter((x) => x !== right)]) }], rule: { kind: "final", final: "w", marks: 3, method: [{ box: "l", marks: 1 }, { box: "u", marks: 1 }] },
          markScheme: [`B1 B1 (1 mark each) for \\(Q_{2} - Q_{1} = ${L}\\) and \\(Q_{3} - Q_{2} = ${U}\\)`, `B1 (3 in all) for: ${right.toLowerCase()}`],
          explanation: `\\(Q_{3} - Q_{2} = ${U}\\) and \\(Q_{2} - Q_{1} = ${L}\\), so \\(Q_{3} - Q_{2} ${cmp} Q_{2} - Q_{1}\\). ${kind === 0 ? "The upper part is more spread out, which is positive skew." : kind === 1 ? "The lower part is more spread out, which is negative skew." : "The two parts are equally spread out, so there is no skew."}`
        }]
      };
    }
    if (difficulty === "medium") {
      const pos = kind !== 1, med = q + lo + 5, mean = tidy(pos ? med + m : med - m), right = pos ? SKEW[0] : SKEW[1];
      const why = [`Because the mean is ${pos ? "greater" : "less"} than the median`, `Because the mean is ${pos ? "less" : "greater"} than the median`, "Because the mean and the median are both positive", "Because the mean and the median are both averages"];
      return {
        stem: `For ${c.what}, the mean is \\(${mean}\\) and the median is \\(${med}\\).`,
        parts: [{
          id: "a", label: "(a)", stem: "Describe the skewness, and choose the reason.", boxes: [{ id: "w", label: "Skewness:", answer: choiceOf([right, ...SKEW.filter((x) => x !== right)]) }, { id: "y", label: "Reason:", answer: choiceOf(why) }], rule: { kind: "each", marks: { w: 1, y: 1 } },
          markScheme: [`B1 (1 mark) for: ${right.toLowerCase()}`, `B1 (1 mark) for the reason: mean ${pos ? "greater" : "less"} than median`], explanation: `\\(${mean} ${pos ? ">" : "<"} ${med}\\). A few very ${pos ? "large" : "small"} values pull the mean ${pos ? "up" : "down"} but hardly change the median. That is ${right.toLowerCase()}.`
        }, {
          id: "b", label: "(b)", stem: `Which average is better for describing these ${c.it}?`, boxes: [{ id: "v", label: "", answer: choiceOf(["The median, because extreme values hardly change it", "The mean, because it uses every single value", "The median, because it's always smaller", "The mean, because the data are skewed"]) }], rule: { kind: "all", marks: 1 },
          markScheme: ["B1 (1 mark) for: the median, because extreme values hardly change it"], explanation: "The data are skewed, so extreme values pull the mean away from the middle. The median hardly changes."
        }]
      };
    }
    const neg = kind === 1, med = q, mean = tidy(neg ? med - m : med + m), k = (3 * (mean - med)) / s, small = kind === 2;
    const yes = "Yes: the skewness is close to 0", no = "No: the data are clearly skewed";
    return {
      stem: `For ${c.what}, the mean is \\(${mean}\\), the median is \\(${med}\\) and the standard deviation is \\(${s}\\). One measure of skewness is \\(\\frac{3(\\text{mean} - \\text{median})}{\\text{standard deviation}}\\).`,
      parts: [{
        id: "a", label: "(a)", stem: "Work out this measure, to 2 significant figures.", boxes: [{ id: "k", label: "Skewness:", answer: awrt(k, 2), commonErrors: [{ match: awrt(-k, 2), feedback: "Work out the mean minus the median, in that order." }] }], rule: { kind: "all", marks: 2 },
        markScheme: [`M1 (on the paper) for \\(\\frac{3(${mean} - ${med})}{${s}}\\)`, `A1 (2 marks) for \\(${shown(k, 2)}\\)`], explanation: `\\(\\frac{3(${mean} - ${med})}{${s}} = ${shown(k, 2)}\\).`
      }, {
        id: "b", label: "(b)", stem: `A Normal distribution is suggested as a model for the ${c.it}. Is it suitable?`, boxes: [{ id: "w", label: "", answer: choiceOf([small ? yes : no, small ? no : yes, "Yes: every set of data is roughly Normal", "No: the mean and the median aren't exactly equal"]) }], rule: { kind: "all", marks: 1 },
        markScheme: [`B1 (1 mark) for: ${(small ? yes : no).toLowerCase()}`], explanation: `A Normal distribution is symmetrical, so its skewness is \\(0\\). Here it is \\(${shown(k, 2)}\\), which ${small ? "is close to \\(0\\), so the model is suitable" : "isn't close to \\(0\\), so the model isn't suitable"}.`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-data-skewness",
  subject: "ial-maths", paper: 5, topic: "data-representation", specRefs: ["5E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR3: skewness and choosing a model",
  ...pattern
});
