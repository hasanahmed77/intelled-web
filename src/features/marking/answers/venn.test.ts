import { describe, expect, it } from "vitest";
import { validateVenn, vennRegionKeys } from "@/features/marking/answers/venn";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markPart, validatePart, type MarkablePart } from "@/features/marking/mark";
import type { NumberSpec, VennSpec } from "@/features/marking/types";

const nums = (...values: number[]) => ({ type: "set" as const, items: values.map((value): NumberSpec => ({ type: "number", value })) });
const count = (value: number): NumberSpec => ({ type: "number", value });

// ℰ = {1..12}; A = multiples of 4, B = factors of 12, C = primes.
// A and C never meet, so the diagram is three circles in a row.
const elements: VennSpec = {
  type: "venn",
  sets: ["A", "B", "C"],
  layout: "row",
  regions: {
    A: nums(8),
    AB: nums(4, 12),
    B: nums(1, 6),
    BC: nums(2, 3),
    C: nums(5, 7, 11),
    none: nums(9, 10)
  }
};

// 70 people, three overlapping groups, counts per region.
const counts: VennSpec = {
  type: "venn",
  sets: ["C", "S", "V"],
  layout: "overlap",
  regions: {
    C: count(12), S: count(15), V: count(23),
    CS: count(0), CV: count(6), SV: count(1),
    CSV: count(5), none: count(8)
  }
};

describe("vennRegionKeys", () => {
  it("lists every region for each layout", () => {
    expect(vennRegionKeys(["A", "B"], "overlap")).toEqual(["A", "B", "AB", "none"]);
    expect(vennRegionKeys(["A", "B", "C"], "overlap")).toEqual(["A", "B", "C", "AB", "AC", "BC", "ABC", "none"]);
    expect(vennRegionKeys(["A", "B", "C"], "row")).toEqual(["A", "AB", "B", "BC", "C", "none"]);
    expect(vennRegionKeys(["A", "B"], "nested")).toEqual(["A", "AB", "none"]);
    expect(vennRegionKeys(["A", "B"], "row")).toEqual([]);
    expect(vennRegionKeys(["A", "B", "C"], "nested")).toEqual([]);
    expect(vennRegionKeys(["A"], "overlap")).toEqual([]);
  });
});

describe("validateVenn", () => {
  it("accepts well-formed specs", () => {
    expect(validateVenn(elements)).toEqual([]);
    expect(validateVenn(counts)).toEqual([]);
  });

  it("reports shape problems", () => {
    expect(validateVenn({ ...elements, sets: ["A", "b", "A", "D"] })).toEqual(
      expect.arrayContaining([
        "a Venn diagram needs 2 or 3 sets",
        "set labels must be single capital letters",
        "set labels must be different",
        "a row layout needs 3 sets"
      ])
    );
    expect(validateVenn({ ...elements, layout: "nested" })).toContain("a nested layout needs 2 sets");
    const missing = { ...counts, regions: { ...counts.regions, extra: count(1) } } as VennSpec;
    delete (missing.regions as Record<string, unknown>).none;
    expect(validateVenn(missing)).toEqual(["missing region none", "region extra isn't in this layout"]);
  });

  it("is part of validateSpec, including region values", () => {
    expect(validateSpec({ ...counts, regions: { ...counts.regions, none: { type: "expression", value: "x+", variables: ["x"] } } })).toEqual([
      'can\'t parse "x+"'
    ]);
  });
});

describe("checkAnswer with Venn diagrams", () => {
  const right = { A: "8", AB: "4, 12", B: "1, 6", BC: "{2, 3}", C: "11, 5, 7", none: "9 10".replace(" ", ", ") };

  it("accepts a correct element diagram in any order and notation", () => {
    expect(checkAnswer(elements, right)).toMatchObject({ correct: true });
  });

  it("marks each region", () => {
    const result = checkAnswer(elements, { ...right, B: "1, 6, 12", none: "9" });
    expect(result).toMatchObject({ correct: false, reason: "wrong" });
    expect(result.regions).toEqual({ A: true, AB: true, B: false, BC: true, C: true, none: false });
  });

  it("treats a blank element region as empty", () => {
    const withEmpty: VennSpec = { ...elements, regions: { ...elements.regions, A: nums() } };
    expect(checkAnswer(withEmpty, { ...right, A: "" })).toMatchObject({ correct: true });
    expect(checkAnswer(withEmpty, { ...right, A: "∅" })).toMatchObject({ correct: true });
    expect(checkAnswer(elements, { ...right, A: "" }).regions?.A).toBe(false);
  });

  it("needs every count, including 0 (blank isn't zero)", () => {
    const all = { C: "12", S: "15", V: "23", CS: "0", CV: "6", SV: "1", CSV: "5", none: "8" };
    expect(checkAnswer(counts, all)).toMatchObject({ correct: true });
    const blank = checkAnswer(counts, { ...all, CS: "" });
    expect(blank).toMatchObject({ correct: false, reason: "wrong" });
    expect(blank.regions?.CS).toBe(false);
    // the most common mistake: a set's total in its "only" region
    expect(checkAnswer(counts, { ...all, V: "35" }).regions?.V).toBe(false);
  });

  it("accepts expressions in x where the region is unknown", () => {
    const withX: VennSpec = {
      type: "venn",
      sets: ["C", "D", "H"],
      layout: "overlap",
      regions: {
        C: { type: "expression", value: "x", variables: ["x"] },
        D: count(26), H: count(2), CD: count(10), CH: count(3),
        DH: { type: "expression", value: "39 - x", variables: ["x"] },
        CDH: count(4), none: count(6)
      }
    };
    const answer = { C: "x", D: "26", H: "2", CD: "10", CH: "3", DH: "-x + 39", CDH: "4", none: "6" };
    expect(checkAnswer(withX, answer)).toMatchObject({ correct: true });
    expect(checkAnswer(withX, { ...answer, DH: "39 - y" }).regions?.DH).toBe(false);
  });

  it("reports an empty diagram and bad input", () => {
    expect(checkAnswer(counts, {})).toMatchObject({ correct: false, reason: "empty" });
    expect(checkAnswer(counts, "")).toMatchObject({ correct: false, reason: "empty" });
    expect(checkAnswer(counts, "not a diagram")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkAnswer(counts, ["1"])).toEqual({ correct: false, reason: "unreadable" });
    const empty: VennSpec = { type: "venn", sets: ["A", "B"], layout: "overlap", regions: { A: nums(), B: nums(), AB: nums(), none: nums() } };
    expect(checkAnswer(empty, {})).toMatchObject({ correct: true });
  });

  it("reads a diagram written as JSON", () => {
    const all = { C: "12", S: "15", V: "23", CS: "0", CV: "6", SV: "1", CSV: "5", none: "8" };
    expect(checkAnswer(counts, JSON.stringify(all))).toMatchObject({ correct: true });
  });

  it("canonical answers mark as correct", () => {
    expect(checkAnswer(elements, canonicalAnswer(elements))).toMatchObject({ correct: true });
    expect(checkAnswer(counts, canonicalAnswer(counts))).toMatchObject({ correct: true });
  });
});

describe("regions mark rule", () => {
  // Pearson: B3 all 8 regions, B2 for 5–7, B1 for 2–4
  const part: MarkablePart = {
    id: "b",
    boxes: [{ id: "venn", answer: counts }],
    rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 5, marks: 2 }, { minCorrect: 2, marks: 1 }] }
  };
  const all = { C: "12", S: "15", V: "23", CS: "0", CV: "6", SV: "1", CSV: "5", none: "8" };
  const withWrong = (n: number) => {
    const keys = Object.keys(all).slice(0, n);
    return Object.fromEntries(Object.entries(all).map(([k, v]) => [k, keys.includes(k) ? "99" : v]));
  };

  it.each([
    [0, 3],
    [1, 2],
    [3, 2],
    [4, 1],
    [6, 1],
    [7, 0],
    [8, 0]
  ])("%i wrong regions -> %i marks", (wrongCount, marks) => {
    expect(markPart(part, { venn: withWrong(wrongCount) }).awarded).toBe(marks);
  });

  it("returns region results for showing which were wrong", () => {
    const result = markPart(part, { venn: withWrong(1) });
    expect(result.boxes[0].regions?.C).toBe(false);
    expect(result.boxes[0].regions?.none).toBe(true);
  });

  it("validates the rule", () => {
    expect(validatePart(part)).toEqual([]);
    expect(
      validatePart({
        id: "c",
        boxes: [{ id: "x", answer: count(1) }, { id: "y", answer: count(2) }],
        rule: { kind: "regions", box: "z", marks: 0, partial: [] }
      })
    ).toEqual([
      "part c: marks must be a positive whole number",
      "part c: regions box z doesn't exist",
      "part c: a regions part has exactly one box"
    ]);
    expect(validatePart({ ...part, boxes: [{ id: "venn", answer: count(1) }] })).toContain("part b: regions box venn isn't marked item by item");
    expect(
      validatePart({ ...part, rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 2, marks: 1 }, { minCorrect: 5, marks: 2 }] } })
    ).toContain("part b: partial steps must go down in both regions and marks");
    expect(
      validatePart({ ...part, rule: { kind: "regions", box: "venn", marks: 3, partial: [{ minCorrect: 0, marks: 0 }] } })
    ).toContain("part b: partial steps need positive whole numbers");
  });
});
