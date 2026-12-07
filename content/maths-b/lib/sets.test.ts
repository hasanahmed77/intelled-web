import { describe, expect, it } from "vitest";
import { createRng } from "@/shared/lib/rng";
import {
  PROPERTIES,
  complement,
  elementVenn,
  filter,
  intersect,
  layoutFor,
  randomProperty,
  range,
  regionsOf,
  trapSet,
  union
} from "./sets";

describe("properties", () => {
  const u = range(1, 15);
  it("picks the right members", () => {
    expect(filter(u, PROPERTIES.prime())).toEqual([2, 3, 5, 7, 11, 13]);
    expect(filter(u, PROPERTIES.square())).toEqual([1, 4, 9]);
    expect(filter(u, PROPERTIES.cube())).toEqual([1, 8]);
    expect(filter(u, PROPERTIES.factors(12))).toEqual([1, 2, 3, 4, 6, 12]);
    expect(filter(u, PROPERTIES.multiples(4))).toEqual([4, 8, 12]);
    expect(filter(u, PROPERTIES.odd())).toEqual([1, 3, 5, 7, 9, 11, 13, 15]);
    expect(filter(u, PROPERTIES.greater(12))).toEqual([13, 14, 15]);
    expect(filter(u, PROPERTIES.less(4))).toEqual([1, 2, 3]);
  });

  it("knows the usual mistakes", () => {
    expect(trapSet(u, PROPERTIES.prime())).toEqual([1, 2, 3, 5, 7, 11, 13]);
    expect(trapSet(u, PROPERTIES.factors(12))).toEqual([2, 3, 4, 6]);
    expect(trapSet(u, PROPERTIES.even())).toBeNull();
    expect(trapSet(range(2, 5), PROPERTIES.square())).toBeNull(); // 1 isn't in ℰ, so no difference
  });

  it("chooses varied properties", () => {
    const rng = createRng(1);
    const labels = new Set(Array.from({ length: 60 }, () => randomProperty(rng, 20).label));
    expect(labels.size).toBeGreaterThan(6);
    expect(randomProperty(createRng(2), 20, ["prime numbers", "even numbers", "odd numbers"]).label).not.toMatch(/^(prime|even|odd)/);
  });
});

describe("set operations and regions", () => {
  const u = range(1, 12);
  const a = [4, 8, 12];
  const b = [1, 2, 3, 4, 6, 12];
  const c = [2, 3, 5, 7, 11];
  it("combines sets", () => {
    expect(union(a, b)).toEqual([1, 2, 3, 4, 6, 8, 12]);
    expect(intersect(a, b)).toEqual([4, 12]);
    expect(complement(u, b)).toEqual([5, 7, 8, 9, 10, 11]);
  });

  it("finds regions and the layout", () => {
    expect(regionsOf(u, { A: a, B: b, C: c })).toEqual({
      A: [8], AB: [4, 12], B: [1, 6], BC: [2, 3], C: [5, 7, 11], none: [9, 10]
    });
    expect(layoutFor({ A: a, B: b, C: c })).toBe("row");
    expect(layoutFor({ A: a, B: b, C: [4, 5] })).toBe("overlap");
    expect(layoutFor({ A: a, B: b })).toBe("overlap");
  });

  it("builds an element Venn answer with every region", () => {
    const venn = elementVenn(u, { A: a, B: b }, "overlap", ["A", "B", "AB", "none"]);
    expect(Object.keys(venn.regions)).toEqual(["A", "B", "AB", "none"]);
    expect(venn.regions.AB).toEqual({ type: "set", items: [{ type: "number", value: 4 }, { type: "number", value: 12 }] });
  });
});

describe("set expressions", () => {
  const u = range(1, 10);
  const sets = { A: [2, 4, 6, 8, 10], B: [1, 2, 3, 4], C: [3, 4, 5] };
  it("evaluates, renders and finds regions", async () => {
    const { S, and, not, or, evaluate, latex, regionsIn, describe: words } = await import("./sets");
    const e = and(S("A"), not(S("B")));
    expect(evaluate(e, u, sets)).toEqual([6, 8, 10]);
    expect(latex(e)).toBe("A \\cap B'");
    expect(latex(not(or(S("A"), S("B"))))).toBe("(A \\cup B)'");
    expect(latex(and(not(S("A")), and(S("B"), S("C"))))).toBe("A' \\cap B \\cap C");
    expect(latex(and(S("A"), or(S("B"), S("C"))))).toBe("A \\cap (B \\cup C)");
    expect(regionsIn(e, ["A", "B", "AB", "none"])).toEqual(["A"]);
    expect(regionsIn(not(or(S("A"), S("B"))), ["A", "B", "AB", "none"])).toEqual(["none"]);
    expect(words(or(not(S("A")), S("B")))).toBe("outside A or in B");
    expect(words(not(and(S("A"), S("B"))))).toBe("not (in A and in B)");
    // mixed and/or is bracketed so it can't be misread
    expect(words(or(S("A"), and(S("B"), S("C"))))).toBe("in A or (in B and in C)");
    expect(words(and(not(or(S("A"), S("B"))), S("C")))).toBe("not (in A or in B) and in C");
    expect(words(and(and(S("A"), S("B")), not(S("C"))))).toBe("in A and in B and outside C");
  });

  it("gives easy listed sets an overlap of 1 to 3 members, often more than 1", async () => {
    const { pickSets } = await import("./sets");
    const rng = createRng(7);
    const overlaps = Array.from({ length: 60 }, () => {
      const { names, sets } = pickSets(rng, "easy", 2);
      return intersect(sets[names[0]], sets[names[1]]).length;
    });
    expect(overlaps.every((n) => n >= 1 && n <= 3)).toBe(true);
    expect(overlaps.filter((n) => n > 1).length).toBeGreaterThan(30);
  });

  it("generates expressions per difficulty", async () => {
    const { randomExpr, latex } = await import("./sets");
    const rng = createRng(5);
    const easy = new Set(Array.from({ length: 20 }, () => latex(randomExpr(rng, ["A", "B"], "easy"))));
    expect([...easy].every((e) => !e.includes("'"))).toBe(true);
    const hard3 = new Set(Array.from({ length: 40 }, () => latex(randomExpr(rng, ["A", "B", "C"], "hard"))));
    expect(hard3.size).toBeGreaterThan(5);
    const hard2 = latex(randomExpr(rng, ["A", "B"], "hard"));
    expect(hard2).toContain("'");
  });
});
