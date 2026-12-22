// LD3: the effect of a change on the mean and the standard deviation (pattern catalogue: location-and-dispersion.md).
// Spec: 5C Measures of location; 5D Measures of dispersion.
import { defineTemplate } from "@/features/content/template";
import type { ChoiceSpec } from "@/features/marking/types";
import { sf, type Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { clearSf, shown, tidy } from "../../../lib/stats";

/**
 * easy: a value equal to the mean is added.
 * medium: an extreme value is added: the new mean, then the effects.
 * hard: a wrong value is corrected, or removed: the new mean, then the effect on the standard deviation.
 */
type Params = { n: number; m: number; s: number; k: number; up: boolean; ctx: number; kind: number };

const CTX = [["students", "marks in a test", "marks"], ["dogs", "masses", "kg"], ["workers", "journey times", "minutes"], ["towns", "midday temperatures", "°C"], ["shops", "numbers of customers in an hour", "customers"]] as const;
const effect = (answer: "increases" | "decreases" | "stays-the-same"): ChoiceSpec => ({ type: "choice", fixedOrder: true, options: [{ id: "increases", text: "Increases" }, { id: "decreases", text: "Decreases" }, { id: "stays-the-same", text: "Stays the same" }], answer });

const pattern: Pattern<Params> = {
  pick: (rng) => ({ n: rng.int(9, 40), m: rng.int(24, 60), s: rng.int(3, 7), k: rng.int(4, 6), up: rng.bool(), ctx: rng.int(0, 4), kind: rng.int(0, 1) }),
  accept(v, difficulty) {
    const x = v.m + (v.up ? 1 : -1) * v.k * v.s;
    if (x <= 0) return false;
    if (difficulty === "easy") return true;
    if (difficulty === "medium") return clearSf((v.n * v.m + x) / (v.n + 1), 3);
    return clearSf(v.kind === 0 ? (v.n * v.m - x) / (v.n - 1) : (v.n * v.m - x + v.m) / v.n, 3);
  },
  build({ n, m, s, k, up, ctx, kind }, difficulty) {
    const [who, what, unit] = CTX[ctx], x = m + (up ? 1 : -1) * k * s, one = who.slice(0, -1);
    const stem = `The ${what} of ${n} ${who} have mean ${m} ${unit} and standard deviation ${s} ${unit}.`;
    if (difficulty === "easy") {
      const why = ["The new value is at the mean, so the average squared distance falls", "The new value adds to the total, so everything gets bigger", "There is one more value, so the spread must get bigger", "The mean doesn't change, so nothing else changes"];
      return {
        stem: `${stem} Another ${one} is added, whose value is exactly ${m} ${unit}.`,
        parts: [
          { id: "a", label: "(a)", stem: "What happens to the mean and the standard deviation?", boxes: [{ id: "m", label: "Mean:", answer: effect("stays-the-same") }, { id: "s", label: "Standard deviation:", answer: effect("decreases") }], rule: { kind: "each", marks: { m: 1, s: 1 } }, markScheme: ["B1 (1 mark) for: the mean stays the same", "B1 (1 mark) for: the standard deviation decreases"], explanation: `The new total is \\(${n} \\times ${m} + ${m} = ${n + 1} \\times ${m}\\), so the mean is still ${m}. The new value is no distance from the mean, so the values are less spread out on average.` },
          { id: "b", label: "(b)", stem: "Why does the standard deviation change in this way?", boxes: [{ id: "w", label: "", answer: choiceOf(why) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 (1 mark) for: the new value is at the mean, so the average squared distance falls"], explanation: `The standard deviation measures the average squared distance from the mean. The new value adds \\(0\\) to the total of the squared distances, but there is one more value to share it between.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const M = (n * m + x) / (n + 1);
      return {
        stem: `${stem} Another ${one} is added, whose value is ${x} ${unit}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the new mean, to 3 significant figures.", boxes: [{ id: "m", label: `New mean (${unit}):`, answer: sf(M, 3) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${n} \\times ${m} + ${x}}{${n + 1}}\\)`, `A1 (2 marks) for \\(${shown(M, 3)}\\)`], explanation: `The new total is \\(${n} \\times ${m} + ${x} = ${n * m + x}\\), and there are now ${n + 1} values. The mean is \\(\\frac{${n * m + x}}{${n + 1}} = ${shown(M, 3)}\\).` },
          { id: "b", label: "(b)", stem: "What happens to the standard deviation?", boxes: [{ id: "s", label: "Standard deviation:", answer: effect("increases") }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 (1 mark) for: it increases"], explanation: `\\(${x}\\) is ${k} standard deviations from the mean, much further than most values. So the values are more spread out.` }
        ]
      };
    }
    const M = kind === 0 ? (n * m - x) / (n - 1) : (n * m - x + m) / n, dir = up ? "decreases" : "increases";
    return {
      stem: `${stem} One value, ${x} ${unit}, was recorded wrongly. ${kind === 0 ? `It is removed, which leaves ${n - 1} values.` : `The right value is ${m} ${unit}.`}`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the new mean, to 3 significant figures.", boxes: [{ id: "t", label: "New total:", answer: { type: "number", value: tidy(kind === 0 ? n * m - x : n * m - x + m) } }, { id: "m", label: `New mean (${unit}):`, answer: sf(M, 3) }], rule: { kind: "final", final: "m", marks: 3, method: [{ box: "t", marks: 2 }] }, markScheme: [`M1 A1 (2 marks) for the new total, \\(${n} \\times ${m} - ${x}${kind === 0 ? "" : ` + ${m}`} = ${kind === 0 ? n * m - x : n * m - x + m}\\)`, `A1 (3 in all) for \\(${shown(M, 3)}\\)`], explanation: `The old total is \\(${n} \\times ${m} = ${n * m}\\). The new total is \\(${n * m} - ${x}${kind === 0 ? "" : ` + ${m}`} = ${kind === 0 ? n * m - x : n * m - x + m}\\). Divide by ${kind === 0 ? n - 1 : n}: the mean is \\(${shown(M, 3)}\\).` },
        { id: "b", label: "(b)", stem: "What happens to the mean and the standard deviation?", boxes: [{ id: "e", label: "Mean:", answer: effect(dir) }, { id: "s", label: "Standard deviation:", answer: effect("decreases") }], rule: { kind: "each", marks: { e: 1, s: 1 } }, markScheme: [`B1 (1 mark) for: the mean ${dir}`, "B1 (1 mark) for: the standard deviation decreases"], explanation: `The wrong value was far ${up ? "above" : "below"} the mean, so the mean ${dir}. ${kind === 0 ? "Without it" : "With the right value, which is close to the mean"}, the values are less spread out, so the standard deviation decreases.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-dispersion-changes",
  subject: "ial-maths", paper: 5, topic: "location-and-dispersion", specRefs: ["5C", "5D"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "LD3: effect of a change on the mean and standard deviation",
  ...pattern
});
