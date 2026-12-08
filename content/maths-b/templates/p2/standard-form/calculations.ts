// SF1 + SF2 + SF3 on Paper 2: the 6-mark standard form question (pattern catalogue: standard-form.md).
// May 2025 P2 Q3, Nov 2025 P2 Q1: (a) B1 to standard form, (b) B1 to an ordinary number,
// (c) with x and y given, (i) a product or quotient M1 A1, (ii) a sum or difference M1 A1.
// Easy: large numbers, a product under 10, a sum that stays put.
// Medium: small numbers, a product over 10, a difference with powers one apart.
// Hard: a × 10^n with a outside 1 to 10, a product over 10, a sum or difference that moves the power.
import { defineTemplate } from "@/features/content/template";
import { combine, operationPart, toOrdinaryPart, toStandardFormPart } from "../../../lib/standard-form-parts";
import { latex, normal, tidy, type SF } from "../../../lib/standard-form";

type Params = { d: number[]; e1: number; e2: number; xm: number; ym: number; e: number; gap: number; sub: number };

const mantissa = (a: number, b: number, c: number) => tidy(a + b / 10 + c / 100);

export default defineTemplate<Params>({
  id: "mb2-standard-form-calculations",
  subject: "maths-b",
  paper: 2,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SF1–SF3: convert both ways, then a product or quotient and a sum or difference of x and y in standard form",
  pick: (rng, difficulty) => ({
    d: [rng.int(1, 9), rng.int(0, 9), rng.int(1, 9), rng.int(1, 9), rng.int(0, 9), rng.int(0, 9)],
    e1: difficulty === "easy" ? rng.int(5, 8) : -rng.int(4, 7),
    e2: difficulty === "easy" ? rng.int(3, 5) : -rng.int(2, 4),
    xm: rng.int(11, 99), // tenths
    ym: rng.int(2, 9),
    e: rng.int(100, 140),
    gap: difficulty === "hard" ? rng.int(1, 2) : 1,
    sub: difficulty === "easy" ? 0 : difficulty === "medium" ? 1 : rng.int(0, 1)
  }),
  accept: ({ xm, ym, gap, sub }, difficulty) => {
    if (xm % 10 === 0) return false;
    const x: SF = { m: xm / 10, e: gap };
    const y: SF = { m: ym, e: 0 };
    const p = tidy(x.m * y.m);
    const s = combine(x, y, sub ? "−" : "+");
    if (s.m <= 0) return false;
    const moved = normal(s).e !== gap;
    if (difficulty === "easy") return p < 10 && !moved;
    if (difficulty === "medium") return p >= 10 && !moved;
    return p >= 10 && (moved || gap === 2);
  },
  build: ({ d, e1, e2, xm, ym, e, gap, sub }, difficulty) => {
    const hard = difficulty === "hard";
    const a: SF = { m: mantissa(d[0], d[1], d[2]), e: e1 };
    const b: SF = { m: mantissa(d[3], d[4], d[5]), e: e2 };
    const x: SF = { m: tidy(xm / 10), e: e + gap };
    const y: SF = { m: ym, e };
    const given = `\\(x = ${latex(x)}\\) and \\(y = ${latex(y)}\\)\n`;
    const first = operationPart("c-i", "(c)(i)", x, y, "×", `${given}Work out \\(xy\\)\nGive your answer in standard form.`);
    return {
      stem: "",
      parts: [
        hard ? toStandardFormPart("a", "(a)", { m: tidy(a.m * 100), e: a.e - 2 }, "latex") : toStandardFormPart("a", "(a)", a, "ordinary"),
        toOrdinaryPart("b", "(b)", b),
        first,
        operationPart("c-ii", "(c)(ii)", x, y, sub ? "−" : "+", `Work out \\(x ${sub ? "-" : "+"} y\\)\nGive your answer in standard form.`)
      ]
    };
  }
});
