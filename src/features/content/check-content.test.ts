import { describe, expect, it } from "vitest";
import mathsB from "../../../content/maths-b/topics.json";
import {
  checkTemplates,
  contentHash,
  latexProblems,
  longestSharedRun
} from "@/features/content/check-content";
import { defineTemplate, generateQuestion } from "@/features/content/template";
import { commonBase, fixedQuestion } from "@/features/content/test-fixtures";
import { subjectTopicsSchema } from "@/features/content/topics";

const topics = subjectTopicsSchema.parse(mathsB);
const errors = (r: ReturnType<typeof checkTemplates>) => r.findings.filter((f) => f.level === "error").map((f) => f.message);
const warnings = (r: ReturnType<typeof checkTemplates>) => r.findings.filter((f) => f.level === "warning").map((f) => f.message);

describe("checkTemplates", () => {
  it("passes valid templates and reports variety", () => {
    const report = checkTemplates(topics, [commonBase, fixedQuestion], { seedsPerDifficulty: 10 });
    expect(errors(report)).toEqual([]);
    expect(report.templates[0].variety.easy).toBeGreaterThan(1);
    expect(report.templates[1].variety).toEqual({ easy: 1 });
  });

  it("checks metadata against the topic list", () => {
    const bad = [
      defineTemplate({ ...commonBase, id: "test-bad-topic", topic: "no-such-topic" }),
      defineTemplate({ ...commonBase, id: "test-bad-ref", specRefs: ["2A"] }),
      defineTemplate({ ...commonBase, id: "test-bad-paper", paper: 3 }),
      defineTemplate({ ...commonBase, id: "test-bad-subject", subject: "physics" })
    ];
    const messages = errors(checkTemplates(topics, bad, { seedsPerDifficulty: 1 }));
    expect(messages).toContain("unknown topic no-such-topic");
    expect(messages).toContain("spec point 2A isn't part of topic indices-and-surds");
    expect(messages).toContain("topic indices-and-surds isn't listed for paper 3");
    expect(messages).toContain("subject physics isn't maths-b");
  });

  it("rejects duplicate template ids", () => {
    expect(errors(checkTemplates(topics, [commonBase, commonBase], { seedsPerDifficulty: 1 }))).toContain(
      "template id is used twice"
    );
  });

  it("reports generation failures", () => {
    const broken = defineTemplate({ ...commonBase, id: "test-broken", accept: () => false });
    expect(errors(checkTemplates(topics, [broken], { seedsPerDifficulty: 2 })).join()).toMatch(
      /easy seed 0: no acceptable parameters/
    );
    const throws = defineTemplate({
      ...commonBase,
      id: "test-throws",
      build: () => {
        throw new Error("boom");
      }
    });
    expect(errors(checkTemplates(topics, [throws], { seedsPerDifficulty: 1 })).join()).toMatch(/boom/);
  });

  it("warns when a template has little variety", () => {
    const samey = defineTemplate({ ...commonBase, id: "test-samey", pick: () => ({ base: 2, p: 1, q: 1, k: 1, x: 3 }) });
    expect(warnings(checkTemplates(topics, [samey], { seedsPerDifficulty: 10 }))).toContain(
      "easy: only 1 distinct questions from 10 seeds"
    );
  });

  it("finds LaTeX problems", () => {
    const badLatex = defineTemplate({
      ...commonBase,
      id: "test-bad-latex",
      build: (p, d) => {
        const content = commonBase.build(p, d);
        content.parts[0].explanation = "Then \\(x = {3\\).";
        return content;
      }
    });
    expect(errors(checkTemplates(topics, [badLatex], { seedsPerDifficulty: 1 })).join()).toMatch(/unbalanced braces/);
  });

  it("warns about medium-length shared wording", () => {
    const wordy = defineTemplate({
      ...commonBase,
      id: "test-wordy",
      build: (p, d) => {
        const content = commonBase.build(p, d);
        content.stem = "a group of students were asked which of three clubs they belong to before the survey";
        return content;
      }
    });
    const paper = "In the survey a group of students were asked which of three clubs they belong to at the school.";
    const report = checkTemplates(topics, [wordy], { seedsPerDifficulty: 1, pastPaperText: [paper] });
    expect(warnings(report).join()).toMatch(/shares 13 consecutive words with a past paper/);
    expect(errors(report)).toEqual([]);
  });

  it("blocks long copied passages", () => {
    const copied = defineTemplate({
      ...commonBase,
      id: "test-copied",
      build: (p, d) => {
        const content = commonBase.build(p, d);
        content.stem = "seventy children were asked which flavours of ice cream they like from chocolate vanilla and strawberry and then the results were recorded";
        return content;
      }
    });
    const paper = "Seventy children were asked which flavours of ice cream they like from chocolate, vanilla and strawberry and then the results were recorded carefully.";
    expect(errors(checkTemplates(topics, [copied], { seedsPerDifficulty: 1, pastPaperText: [paper] })).join()).toMatch(
      /consecutive words/
    );
  });
});

describe("helpers", () => {
  it("hashes content stably", () => {
    const a = generateQuestion(commonBase, { seed: 3, difficulty: "medium" }).content;
    const b = generateQuestion(commonBase, { seed: 3, difficulty: "medium" }).content;
    expect(contentHash(a)).toBe(contentHash(b));
    expect(contentHash(a)).toHaveLength(16);
  });

  it("checks LaTeX delimiters and braces", () => {
    expect(latexProblems("Work out \\(3 + 4\\).")).toEqual([]);
    expect(latexProblems("\\frac{1}{2} outside maths is fine")).toEqual([]);
    expect(latexProblems("Work out \\(3 + 4.")).toEqual(["unbalanced \\( \\) (1 open, 0 close)"]);
    expect(latexProblems("\\(x^{2\\)")).toHaveLength(1);
    expect(latexProblems("\\(x}^{2\\)")).toHaveLength(1);
    expect(latexProblems("\\(\\{1, 2\\}\\)")).toEqual([]);
  });

  it("ignores standard exam instructions when comparing", () => {
    const a = "Show all this information on the Venn diagram, giving the number of students in each appropriate subset.";
    const b = "Show all this information on the Venn diagram giving the number of people in each appropriate subset";
    expect(longestSharedRun(a, b)).toBeLessThan(3);
    expect(longestSharedRun("the cat sat on the mat", "a dog sat on the mat today")).toBe(4);
    expect(longestSharedRun("", "anything")).toBe(0);
    // shared number lists aren't copying
    expect(longestSharedRun("ℰ = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}", "ℰ = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}")).toBe(0);
    expect(longestSharedRun("the multiples of 4 are here", "the multiples of 4 are there")).toBe(4);
  });
});
