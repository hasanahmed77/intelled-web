// NPF7: write down an irrational number between two values (pattern catalogue:
// number-and-factors.md). B1 for any exact irrational strictly inside the range.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";

type Params = { min: number; max: number };

function pickRange(rng: Rng, difficulty: Difficulty): Params {
  if (difficulty === "easy") {
    const a = rng.int(1, 19);
    return { min: a, max: a + 1 };
  }
  if (difficulty === "medium") {
    // a negative range, or a gap of a half
    if (rng.bool()) {
      const a = rng.int(2, 8);
      return { min: -a - 1, max: -a };
    }
    const a = rng.int(2, 9);
    return rng.bool() ? { min: a, max: a + 0.5 } : { min: a + 0.5, max: a + 1 };
  }
  // a gap of a tenth
  const a = rng.int(40, 99) / 10;
  return { min: a, max: Math.round((a + 0.1) * 10) / 10 };
}

/** A square root that fits: √n with min < √n < max (negative ranges: −√n). */
function exampleRoot({ min, max }: Params): number | null {
  const negative = max <= 0;
  const [lo, hi] = negative ? [-max, -min] : [min, max];
  for (let n = Math.floor(lo * lo) + 1; n * 1 < hi * hi; n += 1) {
    if (!Number.isInteger(Math.sqrt(n)) && Math.sqrt(n) > lo && Math.sqrt(n) < hi) return n;
  }
  return null;
}

const show = (x: number) => (x < 0 ? `-${Math.abs(x)}` : `${x}`);

export default defineTemplate<Params>({
  id: "mb1-number-and-factors-irrational-between",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "NPF7: write down an irrational number between two values",
  pick: (rng, difficulty) => pickRange(rng, difficulty),
  accept: (range) => exampleRoot(range) !== null,
  build: (range) => {
    const n = exampleRoot(range) as number;
    const negative = range.max <= 0;
    const [lo, hi] = negative ? [-range.max, -range.min] : [range.min, range.max];
    const root = `${negative ? "-" : ""}\\sqrt{${n}}`;
    const squares = `\\(${show(Math.round(lo * lo * 100) / 100)} < ${n} < ${show(Math.round(hi * hi * 100) / 100)}\\), so \\(${lo} < \\sqrt{${n}} < ${hi}\\)`;
    const piNote = range.min < Math.PI && Math.PI < range.max ? " \\(\\pi\\) would also do." : "";
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write down an irrational number between \\(${show(range.min)}\\) and \\(${show(range.max)}\\).`,
          boxes: [{ id: "answer", label: "Answer:", answer: { type: "irrational", min: range.min, max: range.max } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [
            `B1 for any irrational number between ${show(range.min)} and ${show(range.max)}, e.g. \\(${root}\\) (a root of a number that isn't a square, or a multiple of \\(\\pi\\) or \\(e\\))`
          ],
          explanation: `An irrational number can't be written as a fraction, so fractions and decimals that end or recur won't do. Square roots of numbers that aren't square numbers are irrational. ${squares}${negative ? `, and so \\(${root}\\) lies between \\(${show(range.min)}\\) and \\(${show(range.max)}\\)` : ""}. So \\(${root}\\) is one answer.${piNote}`
        }
      ]
    };
  }
});
