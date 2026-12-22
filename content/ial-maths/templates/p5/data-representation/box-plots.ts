// DR2: quartiles, outliers and box plots (pattern catalogue: data-representation.md).
// Spec: 5B Box plots, 5E Outliers and skewness.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { quartiles, sorted, tidy } from "../../../lib/stats";

/**
 * easy: median, quartiles and interquartile range of ordered data.
 * medium: the outlier limits and the outliers.
 * hard: outliers, the ends of the whiskers, and how a corrected value changes the box plot.
 */
type Params = { data: number[]; top: number; ctx: number; two: boolean };

const CTX = [
  "the number of emails that a teacher received each day", "the number of points that a player scored in each game", "the number of cars that crossed a bridge each minute",
  "the marks that students got in a test", "the number of pages that a printer printed each hour", "the number of visitors to a small museum each day"
];

const pattern: Pattern<Params> = {
  pick(rng) {
    const n = rng.pick([11, 15, 19]), base = rng.int(14, 30);
    return { data: sorted(Array.from({ length: n - 1 }, () => base + rng.int(0, 14))), top: base + rng.int(26, 45), ctx: rng.int(0, 5), two: rng.bool() };
  },
  accept({ data, top }, difficulty) {
    const xs = [...data, top], [a, m, b] = quartiles(xs), i = b - a;
    if (i < 4 || a === m || m === b) return false;
    if (difficulty === "easy") return true;
    return xs.filter((x) => x > b + 1.5 * i).length === 1 && xs.every((x) => x >= a - 1.5 * i && x !== b + 1.5 * i);
  },
  build({ data, top, ctx, two }, difficulty) {
    const low = difficulty !== "easy" && two ? 1 : null;
    const xs = low === null ? [...data, top] : [low, ...data.slice(1), top], n = xs.length, [a, m, b] = quartiles(xs), iqr = b - a, lo = tidy(a - 1.5 * iqr), hi = tidy(b + 1.5 * iqr);
    const outs = xs.filter((x) => x < lo || x > hi), inside = xs.filter((x) => x >= lo && x <= hi);
    const num = (value: number) => ({ type: "number" as const, value }), pos = [(n + 1) / 4, (n + 1) / 2, (3 * (n + 1)) / 4];
    const stem = `The data show ${CTX[ctx]}, in order: \\(${xs.join(", ")}\\).`;
    if (difficulty === "easy") {
      return {
        stem,
        parts: [{
          id: "a", label: "(a)", stem: "Find the median and the quartiles.", boxes: [{ id: "a", label: "Lower quartile, \\(Q_{1}\\):", answer: num(a) }, { id: "m", label: "Median, \\(Q_{2}\\):", answer: num(m) }, { id: "b", label: "Upper quartile, \\(Q_{3}\\):", answer: num(b) }], rule: { kind: "each", marks: { a: 1, m: 1, b: 1 } },
          markScheme: [`B1 (1 mark) for \\(Q_{1} = ${a}\\)`, `B1 (1 mark) for \\(Q_{2} = ${m}\\)`, `B1 (1 mark) for \\(Q_{3} = ${b}\\)`],
          explanation: `There are ${n} values. \\(\\frac{${n}}{4} = ${n / 4}\\), which rounds up to position ${pos[0]}: \\(Q_{1} = ${a}\\). The median is at position ${pos[1]}: \\(${m}\\). \\(\\frac{3 \\times ${n}}{4} = ${(3 * n) / 4}\\) rounds up to position ${pos[2]}: \\(Q_{3} = ${b}\\).`
        }, {
          id: "b", label: "(b)", stem: "Find the interquartile range.", boxes: [{ id: "i", label: "Interquartile range:", answer: num(iqr), ft: { kind: "expression", value: "u - l", inputs: { u: "a/b", l: "a/a" } } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ft (1 mark) for \\(${iqr}\\) or their \\(Q_{3} - Q_{1}\\)`], explanation: `\\(Q_{3} - Q_{1} = ${b} - ${a} = ${iqr}\\).`
        }]
      };
    }
    const limits = {
      id: "a", label: "(a)", stem: "An outlier is a value more than \\(1.5 \\times (Q_{3} - Q_{1})\\) above \\(Q_{3}\\) or below \\(Q_{1}\\). Find the limits for outliers.",
      boxes: [{ id: "l", label: "Lower limit:", answer: num(lo) }, { id: "u", label: "Upper limit:", answer: num(hi) }], rule: { kind: "each" as const, marks: { l: 2, u: 1 } as Record<string, number> },
      markScheme: [`M1 A1 (2 marks) for the lower limit, \\(${lo}\\)`, `A1 (1 mark) for the upper limit, \\(${hi}\\)`],
      explanation: `The interquartile range is \\(${b} - ${a} = ${iqr}\\), and \\(1.5 \\times ${iqr} = ${tidy(1.5 * iqr)}\\). The limits are \\(${a} - ${tidy(1.5 * iqr)} = ${lo}\\) and \\(${b} + ${tidy(1.5 * iqr)} = ${hi}\\).`
    };
    const list = {
      id: "b", label: "(b)", stem: "List all the outliers.", boxes: [{ id: "o", label: "Outliers:", answer: { type: "set" as const, items: outs.map(num) } }], rule: { kind: "all" as const, marks: 1 },
      markScheme: [`B1 (1 mark) for \\(${outs.join(", ")}\\) only`], explanation: `Check the smallest and largest values against the limits. The outliers are \\(${outs.join(", ")}\\).`
    };
    const head = `${stem} The quartiles are \\(Q_{1} = ${a}\\), \\(Q_{2} = ${m}\\) and \\(Q_{3} = ${b}\\).`;
    if (difficulty === "medium") return { stem: head, parts: [limits, list] };
    const L = inside[0], H = inside[inside.length - 1], fixed = Math.min(H, Math.ceil(b) + 1);
    return {
      stem: head,
      parts: [limits, list, {
        id: "c", label: "(c)", stem: "A box plot of the data shows the outliers as crosses. Each whisker ends at the last value that isn't an outlier. At what values do the whiskers end?",
        boxes: [{ id: "l", label: "Lower whisker:", answer: num(L) }, { id: "u", label: "Upper whisker:", answer: num(H), commonErrors: [{ match: num(top), feedback: "That value is an outlier. The whisker stops at the largest value that isn't one." }] }], rule: { kind: "each", marks: { l: 1, u: 1 } },
        markScheme: [`B1 (1 mark) for \\(${L}\\)`, `B1 (1 mark) for \\(${H}\\)`], explanation: `Without the outliers, the smallest value is \\(${L}\\) and the largest is \\(${H}\\).`
      }, {
        id: "d", label: "(d)", stem: `The value ${top} was a mistake. It should be ${fixed}. What changes on the box plot?`,
        boxes: [{ id: "w", label: "", answer: choiceOf(["Only the cross at the top disappears", "The box gets wider", "The median line moves to the left", "The upper whisker gets longer"]) }], rule: { kind: "all", marks: 1 },
        markScheme: ["B1 (1 mark) for: only the cross at the top disappears"], explanation: `\\(${fixed}\\) is not below \\(Q_{3}\\), so the quartiles don't change, and neither does the box. It isn't above \\(${H}\\), so the whisker stays where it is. Only the cross for \\(${top}\\) goes.`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-data-box-plots",
  subject: "ial-maths", paper: 5, topic: "data-representation", specRefs: ["5B", "5E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR2: quartiles, outliers and box plots",
  ...pattern
});
