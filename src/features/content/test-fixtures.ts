/**
 * Test fixtures: example templates used by unit and integration tests.
 * Not real content; never published (ids start with "test-").
 */
import { defineQuestion, defineTemplate } from "@/features/content/template";

// Example template (test fixture, not real content):
// "Given that a^x × b^(x+k) = base^n, find x", where a and b are powers of the same base.
export const commonBase = defineTemplate({
  id: "test-indices-common-base",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "draft",
  modelledOn: "pattern: solve exponential equation by writing both sides with a common base",
  pick: (rng, difficulty) => {
    const base = rng.pick([2, 3, 5]);
    const p = difficulty === "easy" ? 1 : rng.int(2, 3); // a = base^p
    const q = difficulty === "hard" ? rng.int(2, 3) : 1; // b = base^q
    const k = rng.int(1, 4);
    const x = rng.int(2, 6);
    return { base, p, q, k, x };
  },
  // keep the right-hand power small enough to write
  accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 20,
  build: ({ base, p, q, k, x }) => {
    const a = base ** p;
    const b = base ** q;
    const n = p * x + q * (x + k);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Given that \\(${a}^{x} \\times ${b}^{x+${k}} = ${base}^{${n}}\\), find the value of \\(x\\).`,
          boxes: [
            {
              id: "power",
              label: `Power of ${base} on the left`,
              answer: { type: "expression", value: `${p}x + ${q}(x + ${k})`, variables: ["x"] }
            },
            {
              id: "x",
              label: "x =",
              answer: { type: "number", value: x },
              // Treating a^x as base^x only gives a different answer when a isn't the base itself.
              commonErrors:
                p > 1
                  ? [
                      {
                        match: { type: "number", value: (n - q * k) / (1 + q) },
                        feedback: `${a} is ${base} to the power ${p}, so ${a}^x becomes ${base}^(${p}x).`
                      }
                    ]
                  : undefined
            }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "power", marks: 2 }] },
          markScheme: [
            `M1 for writing both sides as powers of ${base}`,
            `M1 for ${p}x + ${q}(x + ${k}) = ${n}`,
            `A1 for x = ${x} cao`
          ],
          explanation: `Write everything as a power of ${base}: \\(${base}^{${p}x} \\times ${base}^{${q}(x+${k})} = ${base}^{${n}}\\). Add the powers: \\(${p}x + ${q}(x+${k}) = ${n}\\), so \\(x = ${x}\\).`
        }
      ]
    };
  }
});

/** A hand-written one-mark question. */
export const fixedQuestion = defineQuestion({
  id: "test-fixed-sum",
  subject: "maths-b",
  paper: 1,
  topic: "number-and-factors",
  specRefs: ["1A"],
  status: "approved",
  difficulty: "easy",
  content: {
    stem: "",
    parts: [
      {
        id: "a",
        label: "",
        stem: "Work out \\(3 + 4\\).",
        boxes: [{ id: "v", answer: { type: "number", value: 7 } }],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 for 7"],
        explanation: "\\(3 + 4 = 7\\)."
      }
    ]
  }
});
