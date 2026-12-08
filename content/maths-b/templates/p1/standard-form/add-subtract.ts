// SF3: add or subtract in standard form with powers too big for a calculator (pattern catalogue: standard-form.md).
// Pearson: M1 for both numbers with the same power or a correct value in any form (43 × 10^99), A1 cao
// (May 2025 P2 Q3(c)(ii), Nov 2025 P2 Q1(d), May 2026 P1R Q15(b)).
// Easy: the same power. Medium: powers one apart, the answer stays between 1 and 10 times the larger power.
// Hard: powers two apart, or a sum or difference that moves the power (over 10 or under 1).
import { defineTemplate } from "@/features/content/template";
import { combine, operationPart } from "../../../lib/standard-form-parts";
import { normal, tidy, type SF } from "../../../lib/standard-form";

type Params = { a: number; b: number; e: number; gap: number; sub: number };

export default defineTemplate<Params>({
  id: "mb1-standard-form-add-subtract",
  subject: "maths-b",
  paper: 1,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF3: add or subtract two numbers in standard form whose powers are too big for a calculator",
  pick: (rng, difficulty) => ({
    a: rng.int(11, 99), // tenths: 1.1 to 9.9
    b: rng.int(11, 99),
    e: rng.int(100, 140),
    gap: difficulty === "easy" ? 0 : difficulty === "medium" ? 1 : rng.int(1, 2),
    sub: rng.int(0, 1)
  }),
  accept: ({ a, b, gap, sub }, difficulty) => {
    if (a % 10 === 0 || b % 10 === 0) return false;
    const raw = combine({ m: a / 10, e: gap }, { m: b / 10, e: 0 }, sub ? "−" : "+");
    if (raw.m <= 0) return false;
    const moved = normal(raw).e !== gap;
    if (difficulty === "easy") return sub ? a > b + 10 : a + b < 100;
    if (difficulty === "medium") return !moved;
    return gap === 2 || moved;
  },
  build: ({ a, b, e, gap, sub }) => {
    const x: SF = { m: tidy(a / 10), e: e + gap };
    const y: SF = { m: tidy(b / 10), e };
    return { stem: "", parts: [operationPart("a", "", x, y, sub ? "−" : "+")] };
  }
});
