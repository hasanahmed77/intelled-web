import { describe, expect, it } from "vitest";
import {
  ContentError,
  checkQuestion,
  defineQuestion,
  defineTemplate,
  generateQuestion,
  type QuestionContent
} from "@/features/content/template";
import { canonicalAnswer } from "@/features/marking/check";
import { markQuestion } from "@/features/marking/mark";

// Example template (test fixture, not real content):
// "Given that a^x × b^(x+k) = base^n, find x", where a and b are powers of the same base.
const commonBase = defineTemplate({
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

const validContent = (overrides: Partial<QuestionContent["parts"][number]> = {}): QuestionContent => ({
  stem: "",
  parts: [
    {
      id: "a",
      label: "",
      stem: "Work out \\(3 + 4\\).",
      boxes: [{ id: "v", answer: { type: "number", value: 7 } }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 for 7"],
      explanation: "\\(3 + 4 = 7\\).",
      ...overrides
    }
  ]
});

describe("generateQuestion", () => {
  it("gives the same question for the same seed", () => {
    const a = generateQuestion(commonBase, { seed: 101, difficulty: "medium" });
    const b = generateQuestion(commonBase, { seed: 101, difficulty: "medium" });
    expect(a).toEqual(b);
  });

  it("gives different questions for different seeds", () => {
    const stems = new Set(
      Array.from({ length: 20 }, (_, seed) => generateQuestion(commonBase, { seed, difficulty: "medium" }).content.parts[0].stem)
    );
    expect(stems.size).toBeGreaterThan(10);
  });

  it("produces valid, self-consistent questions for every difficulty", () => {
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      for (let seed = 0; seed < 50; seed += 1) {
        const q = generateQuestion(commonBase, { seed, difficulty });
        expect(q.marks).toBe(3);
        expect(checkQuestion(q.content)).toEqual([]);
      }
    }
  });

  it("marks its own answers as full marks", () => {
    const q = generateQuestion(commonBase, { seed: 7, difficulty: "hard" });
    const part = q.content.parts[0];
    const responses = Object.fromEntries(part.boxes.map((b) => [`a/${b.id}`, canonicalAnswer(b.answer)]));
    expect(markQuestion(q.content.parts, responses)).toMatchObject({ awarded: 3, available: 3 });
  });

  it("rejects a difficulty the template doesn't support", () => {
    const easyOnly = defineTemplate({ ...commonBase, id: "test-easy-only", difficulties: ["easy"] });
    expect(() => generateQuestion(easyOnly, { seed: 1, difficulty: "hard" })).toThrow(ContentError);
  });

  it("gives up when no parameters are acceptable", () => {
    const never = defineTemplate({ ...commonBase, id: "test-never", accept: () => false });
    expect(() => generateQuestion(never, { seed: 1, difficulty: "easy" })).toThrow(/no acceptable parameters/);
  });

  it("throws with the problems when a template builds a broken question", () => {
    const broken = defineTemplate({
      ...commonBase,
      id: "test-broken",
      build: () => validContent({ boxes: [{ id: "v", answer: { type: "exact", value: "sqrt(" } }] })
    });
    expect(() => generateQuestion(broken, { seed: 1, difficulty: "easy" })).toThrow(/answer spec is broken/);
  });
});

describe("checkQuestion", () => {
  it("accepts valid content", () => {
    expect(checkQuestion(validContent())).toEqual([]);
  });

  it("rejects display LaTeX and bad ids", () => {
    expect(checkQuestion(validContent({ stem: "\\[3 + 4\\]" })).join()).toMatch(/inline LaTeX/);
    expect(checkQuestion(validContent({ id: "A" })).join()).toMatch(/part ids/);
    expect(checkQuestion(validContent({ markScheme: [] })).join()).toMatch(/markScheme/);
  });

  it("rejects duplicate parts and bad mark rules", () => {
    const content = validContent();
    content.parts.push({ ...content.parts[0] });
    expect(checkQuestion(content)).toContain("duplicate part ids");
    expect(checkQuestion(validContent({ rule: { kind: "all", marks: 0 } }))).toContain(
      "part a: marks must be a positive whole number"
    );
  });

  it("rejects answers that don't mark as correct", () => {
    // a spec that can't accept its own canonical answer: 0 can't be written in standard form
    const problems = checkQuestion(validContent({ boxes: [{ id: "v", answer: { type: "number", value: 0, standardForm: true } }] }));
    expect(problems).toContain("part a box v: its own correct answer doesn't mark as correct");
  });

  it("rejects a common error that equals the answer, or is broken", () => {
    const same = checkQuestion(
      validContent({
        boxes: [{ id: "v", answer: { type: "number", value: 7 }, commonErrors: [{ match: { type: "number", value: 7 }, feedback: "?" }] }]
      })
    );
    expect(same).toContain("part a box v: common error 1 would be marked correct");

    const broken = checkQuestion(
      validContent({
        boxes: [
          {
            id: "v",
            answer: { type: "expression", value: "x", variables: ["x"] },
            commonErrors: [{ match: { type: "expression", value: "x+", variables: ["x"] }, feedback: "?" }]
          }
        ]
      })
    );
    expect(broken.join()).toMatch(/common error 1 is broken/);
  });
});

describe("defineTemplate and defineQuestion", () => {
  it("rejects bad metadata", () => {
    expect(() => defineTemplate({ ...commonBase, id: "Bad Id" })).toThrow(ContentError);
    expect(() => defineTemplate({ ...commonBase, specRefs: ["one"] })).toThrow(/specRefs/);
  });

  it("wraps a hand-written question", () => {
    const q = defineQuestion({
      id: "test-fixed",
      subject: "maths-b",
      paper: 1,
      topic: "number-and-factors",
      specRefs: ["1A"],
      status: "draft",
      difficulty: "easy",
      content: validContent()
    });
    expect(q.difficulties).toEqual(["easy"]);
    expect(generateQuestion(q, { seed: 1, difficulty: "easy" })).toMatchObject({ marks: 1, content: validContent() });
  });
});
