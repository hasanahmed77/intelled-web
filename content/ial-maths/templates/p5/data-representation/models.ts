// DR4: statistical models (pattern catalogue: data-representation.md).
// Spec: 5A Mathematical models in probability and statistics.
import { defineTemplate } from "@/features/content/template";
import type { Pattern } from "../../../lib/common";
import { choiceOf } from "../../../lib/choice";
import { pickSome } from "../../../lib/stats";

/**
 * easy: a reason for using a model.
 * medium: a limitation of a model.
 * hard: the stages of modelling, in order, and what to do when a model doesn't fit.
 */
type Params = { ctx: number; right: number; wrong: string[]; drop: number };

const CTX = ["the number of people who use a new train line", "the spread of a disease in a city", "the number of fish in a lake", "the time that customers wait in a queue", "the number of accidents on a road", "the sales of a new drink", "the height of the tide in a harbour", "the number of visitors to a park"];
const WHY = ["It is quicker and cheaper than studying the real thing", "It can be used to predict what may happen", "It makes a complicated situation simpler", "Its values can be changed to see their effect"];
const NOTWHY = ["It always gives exactly the right answer", "It includes every detail of the real situation", "It never needs to be tested or changed", "It means that no real data are needed", "It shows the cause of every result"];
const LIMIT = ["It leaves out some features of the real situation", "It may only work for some values", "It depends on assumptions that may be wrong", "Its predictions may not match the real data"];
const NOTLIMIT = ["It can be used to make predictions", "It is simpler than the real situation to work with", "It can be improved by using more data", "It costs less than a full study", "It can be tested against real data"];
const STAGES = ["Look at the real problem", "Make a model", "Use the model to predict", "Collect real data", "Compare the predictions with the data", "Improve the model"];

const pattern: Pattern<Params> = {
  pick: (rng, difficulty) => ({ ctx: rng.int(0, 7), right: rng.int(0, 3), wrong: pickSome(rng, difficulty === "easy" ? NOTWHY : NOTLIMIT, 3), drop: rng.int(1, 3) }),
  build({ ctx, right, wrong, drop }, difficulty) {
    const c = CTX[ctx];
    if (difficulty !== "hard") {
      const easy = difficulty === "easy", R = (easy ? WHY : LIMIT)[right];
      return {
        stem: `A council uses a statistical model of ${c}.`,
        parts: [{
          id: "a", label: "", stem: easy ? "Which of these is a good reason for using a statistical model?" : "Which of these is a limitation of a statistical model?", boxes: [{ id: "w", label: "", answer: choiceOf([R, ...wrong]) }], rule: { kind: "all", marks: 1 },
          markScheme: [`B1 (1 mark) for: ${R.charAt(0).toLowerCase()}${R.slice(1)}`],
          explanation: easy ? `A model is a simpler version of a real situation. It is quick, cheap and useful for predictions, but it is never exact or complete. So the reason is: ${R.charAt(0).toLowerCase()}${R.slice(1)}.` : `A limitation is something that makes the model less accurate or less useful. The others are good points. So the limitation is: ${R.charAt(0).toLowerCase()}${R.slice(1)}.`
        }]
      };
    }
    const items = STAGES.filter((_, i) => i !== (drop === 1 ? 5 : drop === 2 ? 0 : -1)).map((text) => ({ id: text.toLowerCase().replace(/[^a-z]+/g, "-"), text }));
    const fix = ["Change the assumptions and test the model again", "Keep the model and change the data to fit", "Stop collecting data about the situation", "Use the model anyway, because models are exact"];
    return {
      stem: `A council wants a statistical model of ${c}.`,
      parts: [{
        id: "a", label: "(a)", stem: "Put these stages in order.", boxes: [{ id: "o", label: "", answer: { type: "order", items, answer: items.map((x) => x.id) } }], rule: { kind: "all", marks: 2 },
        markScheme: ["B1 B1 (2 marks) for all the stages in the right order"], explanation: `The order is: ${items.map((x) => x.text.toLowerCase()).join("; ")}.`
      }, {
        id: "b", label: "(b)", stem: "The predictions don't match the real data. What should the council do next?", boxes: [{ id: "w", label: "", answer: choiceOf([fix[0], ...fix.slice(1)]) }], rule: { kind: "all", marks: 1 },
        markScheme: ["B1 (1 mark) for: change the assumptions and test the model again"], explanation: "A model that doesn't fit the data needs refining: change it, then compare it with real data again."
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-data-models",
  subject: "ial-maths", paper: 5, topic: "data-representation", specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "DR4: statistical models",
  ...pattern
});
