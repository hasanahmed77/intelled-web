// SF2: multiply or divide in standard form with powers too big for a calculator (pattern catalogue: standard-form.md).
// Pearson: M1 for a correct value in any form (27 × 10^204, 0.0005), A1 cao in standard form
// (Nov 2024 P1 Q11, May 2025 P1R Q19(a), May 2026 P1 Q12, May 2026 P1R Q15(a)).
// Easy: a product whose numbers in front multiply to less than 10.
// Medium: a product over 10 (power up one) or a quotient under 1 (power down one).
// Hard: x with a large negative power and y with a large positive power; xy and y ÷ x.
import { defineTemplate } from "@/features/content/template";
import { operationPart } from "../../../lib/standard-form-parts";
import { latex, tidy, type SF } from "../../../lib/standard-form";

type Params = { a: number; b: number; e1: number; e2: number; op: number };

const M = [1.2, 1.5, 1.6, 2, 2.4, 2.5, 3, 3.2, 3.5, 4, 4.5, 4.8, 5, 6, 6.4, 7.5, 8, 9];

/** A quotient short enough to write down: 0.25, 3.125. */
const neat = (n: number) => Number.isInteger(tidy(n * 1000));

export default defineTemplate<Params>({
  id: "mb1-standard-form-multiply-divide",
  subject: "maths-b",
  paper: 1,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF2: multiply or divide two numbers in standard form whose powers are too big for a calculator",
  pick: (rng) => ({
    a: rng.int(0, M.length - 1),
    b: rng.int(0, M.length - 1),
    e1: rng.int(100, 130),
    e2: rng.int(95, 125),
    op: rng.int(0, 1)
  }),
  accept: ({ a, b, op }, difficulty) => {
    if (a === b) return false;
    const p = tidy(M[a] * M[b]);
    const q = tidy(M[a] / M[b]);
    if (difficulty === "easy") return p < 10;
    if (difficulty === "medium") return op === 0 ? p >= 10 : q < 1 && neat(q);
    return neat(1 / q) && p !== 10;
  },
  build: ({ a, b, e1, e2, op }, difficulty) => {
    if (difficulty === "hard") {
      // x has a large negative power, y a large positive one (May 2026 P1 Q12 type)
      const x: SF = { m: M[a], e: -e1 };
      const y: SF = { m: M[b], e: e2 - 40 };
      return {
        stem: `\\(x = ${latex(x)}\\) and \\(y = ${latex(y)}\\)\nGive each answer in standard form.`,
        parts: [
          operationPart("a", "(a)", x, y, "×", `Work out \\(xy\\)`),
          operationPart("b", "(b)", y, x, "÷", `Work out \\(\\frac{y}{x}\\)`)
        ]
      };
    }
    const multiply = difficulty === "easy" || op === 0;
    return { stem: "", parts: [operationPart("a", "", { m: M[a], e: e1 }, { m: M[b], e: e2 }, multiply ? "×" : "÷")] };
  }
});
