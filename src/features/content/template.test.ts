import { describe, expect, it } from "vitest";
import {
  ContentError,
  checkQuestion,
  defineQuestion,
  defineTemplate,
  generateQuestion,
  shuffleOptions,
  type QuestionContent
} from "@/features/content/template";
import { canonicalAnswer } from "@/features/marking/check";
import { markQuestion } from "@/features/marking/mark";
import { commonBase } from "@/features/content/test-fixtures";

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

  it("accepts a written answer marked by points, and rejects one whose model answer misses a point", () => {
    const written = (modelAnswer: string) =>
      validContent({
        stem: "Explain why a heated gas's pressure rises.",
        boxes: [
          {
            id: "v",
            answer: {
              type: "written",
              points: [
                { id: "faster", text: "particles move faster", accept: [["particle*", "faster"]] },
                { id: "pressure", text: "pressure increases", accept: [["pressure", "increase*"]] }
              ],
              modelAnswer
            }
          }
        ],
        rule: { kind: "points", box: "v", marks: 2 },
        markScheme: ["B1 particles move faster", "B1 pressure increases"],
        explanation: "Faster particles hit the walls more often, so the pressure increases."
      });
    expect(checkQuestion(written("The particles move faster. So the pressure increases."))).toEqual([]);
    expect(checkQuestion(written("The particles move faster.")).join()).toMatch(/doesn't meet point pressure/);
  });

  it("rejects display LaTeX and bad ids", () => {
    expect(checkQuestion(validContent({ stem: "\\[3 + 4\\]" })).join()).toMatch(/inline LaTeX/);
    expect(checkQuestion(validContent({ stem: "Line one<br/>line two" })).join()).toMatch(/no HTML/);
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

describe("follow-through self-check", () => {
  const n = (value: number) => ({ type: "number" as const, value });
  const venn = {
    type: "venn" as const,
    sets: ["A", "B"],
    layout: "overlap" as const,
    regions: { A: n(3), B: n(4), AB: n(2), none: n(1) }
  };
  const content = (regions: string[]): QuestionContent => ({
    stem: "",
    parts: [
      {
        id: "a", label: "(a)", stem: "Complete the diagram.",
        boxes: [{ id: "venn", answer: venn }],
        rule: { kind: "regions", box: "venn", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
        markScheme: ["B2 all regions"], explanation: "Fill each region."
      },
      {
        id: "b", label: "(b)", stem: "Find \\(n(A)\\).",
        boxes: [{ id: "n", answer: n(5), ft: { kind: "venn-count", from: "a/venn", regions } }],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 ft"], explanation: "\\(3 + 2 = 5\\)."
      }
    ]
  });

  it("accepts a rule that reproduces the answer", () => {
    expect(checkQuestion(content(["A", "AB"]))).toEqual([]);
  });

  it("rejects a rule pointing at the wrong regions", () => {
    expect(checkQuestion(content(["A", "B"]))).toContain(
      "part b box n: follow-through doesn't reproduce the answer from correct earlier answers"
    );
  });

  it("rejects a rule pointing at a region that doesn't exist", () => {
    expect(checkQuestion(content(["A", "Z"])).join()).toMatch(/region Z isn't in a\/venn/);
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

describe("choice boxes (M-13)", () => {
  const options = ["alpha", "beta", "gamma", "delta"].map((id) => ({ id, text: `${id} radiation` }));
  const choice = (fixedOrder?: boolean): QuestionContent =>
    validContent({ boxes: [{ id: "v", answer: { type: "choice", options, answer: "gamma", ...(fixedOrder ? { fixedOrder } : {}) } }] });
  const order = (content: QuestionContent) => {
    const answer = content.parts[0].boxes[0].answer;
    return answer.type === "choice" ? answer.options.map((o) => o.id) : [];
  };

  it("shuffles options by seed, the same way every time", () => {
    const seeds = [1, 2, 3, 4, 5, 6].map((seed) => order(shuffleOptions(choice(), seed)).join());
    expect(new Set(seeds).size).toBeGreaterThan(1);
    expect(order(shuffleOptions(choice(), 3))).toEqual(order(shuffleOptions(choice(), 3)));
    expect(order(shuffleOptions(choice(true), 3))).toEqual(["alpha", "beta", "gamma", "delta"]);
    expect(shuffleOptions(validContent(), 1)).toEqual(validContent());
  });

  it("generates a question with shuffled options that still marks", () => {
    const template = defineQuestion({
      id: "t-choice", subject: "s", paper: 1, topic: "t", specRefs: ["1A"], status: "draft", difficulty: "easy", content: choice()
    });
    const generated = generateQuestion(template, { seed: 9, difficulty: "easy" });
    expect(order(generated.content).sort()).toEqual(["alpha", "beta", "delta", "gamma"]);
    expect(checkQuestion(generated.content)).toEqual([]);
  });

  it("refuses a broken choice", () => {
    const broken = validContent({ boxes: [{ id: "v", answer: { type: "choice", options, answer: "omega" } }] });
    expect(checkQuestion(broken).join()).toMatch(/omega isn't one of the options/);
  });
});

describe("shuffling select, match and order boxes (M-14)", () => {
  const items = ["one", "two", "three", "four"].map((id) => ({ id, text: id }));
  const content = (answer: QuestionContent["parts"][number]["boxes"][number]["answer"]) => validContent({ boxes: [{ id: "v", answer }] });

  it("never shows the stages in the right order", () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const shuffled = shuffleOptions(content({ type: "order", items, answer: items.map((i) => i.id) }), seed).parts[0].boxes[0].answer;
      expect(shuffled.type === "order" && shuffled.items.map((i) => i.id).join()).not.toBe("one,two,three,four");
    }
  });

  it("shuffles the right column of a matching and select options", () => {
    const orders = new Set<string>();
    for (let seed = 1; seed <= 6; seed += 1) {
      const m = shuffleOptions(content({ type: "match", left: items, right: items, answer: { one: "one", two: "two", three: "three", four: "four" } }), seed).parts[0].boxes[0].answer;
      if (m.type === "match") {
        orders.add(m.right.map((i) => i.id).join());
        expect(m.left).toEqual(items);
      }
    }
    expect(orders.size).toBeGreaterThan(1);
    const fixed = shuffleOptions(content({ type: "select", options: items, answers: ["one"], fixedOrder: true }), 3).parts[0].boxes[0].answer;
    expect(fixed.type === "select" && fixed.options).toEqual(items);
    const moved = [1, 2, 3, 4, 5].map((seed) => {
      const s = shuffleOptions(content({ type: "select", options: items, answers: ["one"] }), seed).parts[0].boxes[0].answer;
      return s.type === "select" ? s.options.map((o) => o.id).join() : "";
    });
    expect(new Set(moved).size).toBeGreaterThan(1);
  });
});
