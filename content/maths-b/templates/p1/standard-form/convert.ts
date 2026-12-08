// SF1: convert between ordinary numbers and standard form (pattern catalogue: standard-form.md).
// Pearson: B1 each, cao (Nov 2026 P1 Q3; May 2025 P2 Q3(a)(b); Nov 2025 P2 Q1(a)(b)).
// Easy: a large whole number to standard form, and a positive power back to an ordinary number.
// Medium: a small decimal to standard form, and a negative power back.
// Hard: numbers written as a × 10^n with a outside 1 to 10, put into standard form.
import { defineTemplate } from "@/features/content/template";
import { toOrdinaryPart, toStandardFormPart } from "../../../lib/standard-form-parts";
import { tidy, type SF } from "../../../lib/standard-form";

type Params = { d: number[]; e1: number; e2: number; shift1: number; shift2: number };

/** A mantissa from digits: 3.47, 6.05, 9.8. */
const mantissa = (a: number, b: number, c: number) => tidy(a + b / 10 + c / 100);

export default defineTemplate<Params>({
  id: "mb1-standard-form-convert",
  subject: "maths-b",
  paper: 1,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF1: write an ordinary number in standard form and a number in standard form as an ordinary number",
  pick: (rng, difficulty) => ({
    d: [rng.int(1, 9), rng.int(0, 9), rng.int(0, 9), rng.int(1, 9), rng.int(0, 9), rng.int(1, 9)],
    e1: difficulty === "easy" ? rng.int(4, 8) : difficulty === "medium" ? -rng.int(3, 7) : rng.int(3, 7),
    e2: difficulty === "easy" ? rng.int(3, 6) : difficulty === "medium" ? -rng.int(2, 5) : -rng.int(3, 7),
    shift1: rng.int(1, 2),
    shift2: rng.int(1, 2)
  }),
  accept: ({ d }) => d[2] !== 0 || d[1] !== 0,
  build: ({ d, e1, e2, shift1, shift2 }, difficulty) => {
    const x: SF = { m: mantissa(d[0], d[1], d[2]), e: e1 };
    const y: SF = { m: mantissa(d[3], d[4], d[5]), e: e2 };
    if (difficulty === "hard") {
      // (a) a big number in front: 347 × 10^5; (b) a small one: 0.605 × 10^-4
      return {
        stem: `Standard form is \\(a \\times 10^{n}\\) where \\(1 \\leqslant a < 10\\) and \\(n\\) is an integer.`,
        parts: [
          toStandardFormPart("a", "(a)", { m: tidy(x.m * 10 ** shift1), e: x.e - shift1 }, "latex"),
          toStandardFormPart("b", "(b)", { m: tidy(y.m / 10 ** shift2), e: y.e + shift2 }, "latex")
        ]
      };
    }
    return { stem: "", parts: [toStandardFormPart("a", "(a)", x, "ordinary"), toOrdinaryPart("b", "(b)", y)] };
  }
});
