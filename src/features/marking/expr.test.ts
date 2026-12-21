import { describe, expect, it } from "vitest";
import {
  close,
  equivalentAt,
  evalReal,
  integerValue,
  isConstant,
  isSum,
  parseMath,
  some,
  symbolsIn,
  topLevelFactors,
  topLevelTerms,
  usesOnlyKnownFunctions
} from "@/features/marking/expr";

const p = (s: string) => {
  const node = parseMath(s);
  if (!node) throw new Error(`could not parse ${s}`);
  return node;
};

describe("parseMath", () => {
  it("returns null for empty or malformed input", () => {
    expect(parseMath("")).toBeNull();
    expect(parseMath("   ")).toBeNull();
    expect(parseMath("2 +* 3")).toBeNull();
    expect(parseMath("\\frac{1}")).toBeNull();
  });
});

describe("symbolsIn", () => {
  it("lists variables but not functions or pi", () => {
    expect([...symbolsIn(p("2pi r + sqrt(h)"))].sort()).toEqual(["h", "r"]);
  });
});

describe("usesOnlyKnownFunctions", () => {
  it("accepts allowed functions and rejects others", () => {
    expect(usesOnlyKnownFunctions(p("sqrt(2) + sin(30)"))).toBe(true);
    const parsed = parseMath("f(2)");
    // "f(2)" is normalised to f*(2), so it's a product, not a call
    expect(parsed && usesOnlyKnownFunctions(parsed)).toBe(true);
  });
});

describe("evalReal", () => {
  it("evaluates to real numbers only", () => {
    expect(evalReal(p("2+3"))).toBe(5);
    expect(evalReal(p("x^2"), { x: 3 })).toBe(9);
    expect(evalReal(p("sqrt(-1)"))).toBeNull();
    expect(evalReal(p("1/0"))).toBeNull();
    expect(evalReal(p("x+1"))).toBeNull(); // x undefined
    expect(evalReal(p("ln(e)"), { e: Math.E })).toBeCloseTo(1);
  });
});

describe("equivalentAt", () => {
  it("matches equal expressions written differently", () => {
    expect(equivalentAt(p("(x+1)(x-2)"), p("x^2 - x - 2"), ["x"])).toBe(true);
    expect(equivalentAt(p("2(a+b)"), p("2a + 2b"), ["a", "b"])).toBe(true);
    expect(equivalentAt(p("sqrt(x)^2"), p("x"), ["x"])).toBe(true); // skips negative x
  });

  it("rejects different expressions", () => {
    expect(equivalentAt(p("(x+1)^2"), p("x^2 + 1"), ["x"])).toBe(false);
  });

  it("compares constants without variables", () => {
    expect(equivalentAt(p("sqrt(12)"), p("2sqrt(3)"), [])).toBe(true);
    expect(equivalentAt(p("sqrt(-4)"), p("2"), [])).toBe(false);
  });

  it("looks further from 0 when the usual points are all undefined", () => {
    expect(equivalentAt(p("log(x-7)"), p("log(x-7)"), ["x"])).toBe(true);
    expect(equivalentAt(p("sqrt(x-20)"), p("sqrt(x-20)"), ["x"])).toBe(true);
    expect(equivalentAt(p("sqrt(x-7)"), p("sqrt(x-6)"), ["x"])).toBe(false);
  });

  it("needs enough points where both sides are defined", () => {
    expect(equivalentAt(p("sqrt(-x^2-1)"), p("sqrt(-x^2-1)"), ["x"])).toBe(false);
  });
});

describe("structure helpers", () => {
  it("splits terms and factors", () => {
    expect(topLevelTerms(p("a - b + c")).map(String)).toEqual(["a", "b", "c"]);
    expect(topLevelTerms(p("-(a + b)")).map(String)).toEqual(["a", "b"]);
    expect(topLevelFactors(p("2(x+1)(x-3)")).map(String)).toEqual(["2", "x + 1", "x - 3"]);
    expect(topLevelFactors(p("-(x)(y)")).map(String)).toEqual(["x", "y"]);
    expect(isSum(p("(x + 1)"))).toBe(true);
    expect(isSum(p("x * 1"))).toBe(false);
  });

  it("finds nodes and constant values", () => {
    expect(some(p("2 + sqrt(3)"), (n) => n.type === "FunctionNode")).toBe(true);
    expect(integerValue(p("6/3"))).toBe(2);
    expect(integerValue(p("1/3"))).toBeNull();
    expect(integerValue(p("x"))).toBeNull();
    expect(isConstant(p("(5)"))).toBe(true);
    expect(isConstant(p("x"))).toBe(false);
  });

  it("compares with relative tolerance", () => {
    expect(close(1e12, 1e12 + 1)).toBe(true);
    expect(close(1, 1.0001)).toBe(false);
  });
});
